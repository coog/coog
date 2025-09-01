import * as vscode from 'vscode';
import axios, { AxiosInstance } from 'axios';
import WebSocket from 'ws';

export interface OpenHandsMessage {
    id: string;
    type: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    metadata?: any;
}

export interface OpenHandsSession {
    id: string;
    status: 'active' | 'inactive' | 'error';
    messages: OpenHandsMessage[];
    createdAt: Date;
    updatedAt: Date;
}

export class OpenHandsAPI {
    private httpClient: AxiosInstance;
    private wsClient: WebSocket | null = null;
    private config: vscode.WorkspaceConfiguration;
    private eventEmitter = new vscode.EventEmitter<OpenHandsMessage>();

    public readonly onMessage = this.eventEmitter.event;

    constructor() {
        this.config = vscode.workspace.getConfiguration('openhands');
        this.httpClient = this.createHttpClient();
    }

    private createHttpClient(): AxiosInstance {
        const apiUrl = this.config.get<string>('apiUrl', 'http://localhost:3000');
        const apiKey = this.config.get<string>('apiKey', '');

        const client = axios.create({
            baseURL: apiUrl,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
                ...(apiKey && { 'Authorization': `Bearer ${apiKey}` })
            }
        });

        // Add request interceptor for logging
        client.interceptors.request.use(
            (config) => {
                if (this.config.get<boolean>('enableLogging', true)) {
                    console.log(`OpenHands API Request: ${config.method?.toUpperCase()} ${config.url}`);
                }
                return config;
            },
            (error) => {
                console.error('OpenHands API Request Error:', error);
                return Promise.reject(error);
            }
        );

        // Add response interceptor for logging
        client.interceptors.response.use(
            (response) => {
                if (this.config.get<boolean>('enableLogging', true)) {
                    console.log(`OpenHands API Response: ${response.status} ${response.config.url}`);
                }
                return response;
            },
            (error) => {
                console.error('OpenHands API Response Error:', error.response?.data || error.message);
                return Promise.reject(error);
            }
        );

        return client;
    }

    public updateConfiguration(): void {
        this.config = vscode.workspace.getConfiguration('openhands');
        this.httpClient = this.createHttpClient();
        
        // Reconnect WebSocket if configuration changed
        if (this.wsClient) {
            this.disconnectWebSocket();
            this.connectWebSocket();
        }
    }

    public async createSession(): Promise<OpenHandsSession> {
        try {
            const response = await this.httpClient.post('/api/sessions', {
                workspace: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath,
                settings: {
                    maxHistorySize: this.config.get<number>('maxHistorySize', 100)
                }
            });

            const session: OpenHandsSession = {
                id: response.data.id,
                status: 'active',
                messages: [],
                createdAt: new Date(response.data.createdAt),
                updatedAt: new Date(response.data.updatedAt)
            };

            // Connect WebSocket for real-time communication
            await this.connectWebSocket(session.id);

            return session;
        } catch (error) {
            throw new Error(`Failed to create session: ${error}`);
        }
    }

    public async getSession(sessionId: string): Promise<OpenHandsSession> {
        try {
            const response = await this.httpClient.get(`/api/sessions/${sessionId}`);
            
            return {
                id: response.data.id,
                status: response.data.status,
                messages: response.data.messages.map((msg: any) => ({
                    ...msg,
                    timestamp: new Date(msg.timestamp)
                })),
                createdAt: new Date(response.data.createdAt),
                updatedAt: new Date(response.data.updatedAt)
            };
        } catch (error) {
            throw new Error(`Failed to get session: ${error}`);
        }
    }

    public async sendMessage(sessionId: string, message: string): Promise<OpenHandsMessage> {
        try {
            const userMessage: OpenHandsMessage = {
                id: this.generateId(),
                type: 'user',
                content: message,
                timestamp: new Date()
            };

            // Send via WebSocket if connected, otherwise use HTTP
            if (this.wsClient && this.wsClient.readyState === WebSocket.OPEN) {
                this.wsClient.send(JSON.stringify({
                    type: 'message',
                    sessionId,
                    message: userMessage
                }));
            } else {
                await this.httpClient.post(`/api/sessions/${sessionId}/messages`, {
                    message: userMessage
                });
            }

            return userMessage;
        } catch (error) {
            throw new Error(`Failed to send message: ${error}`);
        }
    }

    public async stopSession(sessionId: string): Promise<void> {
        try {
            await this.httpClient.post(`/api/sessions/${sessionId}/stop`);
            this.disconnectWebSocket();
        } catch (error) {
            throw new Error(`Failed to stop session: ${error}`);
        }
    }

    public async getSessionHistory(sessionId: string): Promise<OpenHandsMessage[]> {
        try {
            const response = await this.httpClient.get(`/api/sessions/${sessionId}/messages`);
            return response.data.map((msg: any) => ({
                ...msg,
                timestamp: new Date(msg.timestamp)
            }));
        } catch (error) {
            throw new Error(`Failed to get session history: ${error}`);
        }
    }

    private async connectWebSocket(sessionId?: string): Promise<void> {
        try {
            const apiUrl = this.config.get<string>('apiUrl', 'http://localhost:3000');
            const wsUrl = apiUrl.replace(/^http/, 'ws') + '/ws';
            const apiKey = this.config.get<string>('apiKey', '');

            const headers: any = {};
            if (apiKey) {
                headers.Authorization = `Bearer ${apiKey}`;
            }

            this.wsClient = new WebSocket(wsUrl, { headers });

            const wsClient = this.wsClient;

            wsClient.on('open', () => {
                console.log('OpenHands WebSocket connected');
                if (sessionId) {
                    wsClient.send(JSON.stringify({
                        type: 'join',
                        sessionId
                    }));
                }
            });

            wsClient.on('message', (data: WebSocket.Data) => {
                try {
                    const message = JSON.parse(data.toString());
                    if (message.type === 'message') {
                        const openHandsMessage: OpenHandsMessage = {
                            ...message.data,
                            timestamp: new Date(message.data.timestamp)
                        };
                        this.eventEmitter.fire(openHandsMessage);
                    }
                } catch (error) {
                    console.error('Failed to parse WebSocket message:', error);
                }
            });

            wsClient.on('error', (error: Error) => {
                console.error('OpenHands WebSocket error:', error);
            });

            wsClient.on('close', () => {
                console.log('OpenHands WebSocket disconnected');
                this.wsClient = null;
            });

        } catch (error) {
            console.error('Failed to connect WebSocket:', error);
        }
    }

    private disconnectWebSocket(): void {
        if (this.wsClient) {
            this.wsClient.close();
            this.wsClient = null;
        }
    }

    public async testConnection(): Promise<boolean> {
        try {
            const response = await this.httpClient.get('/api/health');
            return response.status === 200;
        } catch (error) {
            return false;
        }
    }

    private generateId(): string {
        return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    }

    public dispose(): void {
        this.disconnectWebSocket();
        this.eventEmitter.dispose();
    }
}