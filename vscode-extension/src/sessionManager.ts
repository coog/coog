import * as vscode from 'vscode';
import { OpenHandsAPI, OpenHandsSession, OpenHandsMessage } from './openHandsAPI';

export class SessionManager {
    private currentSession: OpenHandsSession | null = null;
    private messageHistory: OpenHandsMessage[] = [];
    private eventEmitter = new vscode.EventEmitter<OpenHandsMessage>();
    private statusBarItem: vscode.StatusBarItem;

    public readonly onMessage = this.eventEmitter.event;

    constructor(
        private context: vscode.ExtensionContext,
        private api: OpenHandsAPI
    ) {
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Left,
            100
        );
        this.statusBarItem.command = 'openhands.openPanel';
        this.updateStatusBar();
        this.statusBarItem.show();

        // Listen to API messages
        this.api.onMessage(message => {
            this.addMessage(message);
            this.eventEmitter.fire(message);
        });

        // Restore session on startup
        this.restoreSession();
    }

    public async startSession(): Promise<void> {
        try {
            // Test connection first
            const isConnected = await this.api.testConnection();
            if (!isConnected) {
                throw new Error('Cannot connect to OpenHands API. Please check your configuration.');
            }

            // Stop existing session if any
            if (this.currentSession) {
                await this.stopSession();
            }

            // Create new session
            this.currentSession = await this.api.createSession();
            this.messageHistory = [];

            // Save session info
            await this.context.globalState.update('currentSessionId', this.currentSession.id);
            
            this.updateStatusBar();

            // Add welcome message
            this.addMessage({
                id: 'welcome',
                type: 'system',
                content: 'OpenHands session started. How can I help you today?',
                timestamp: new Date()
            });

        } catch (error) {
            this.currentSession = null;
            this.updateStatusBar();
            throw error;
        }
    }

    public async stopSession(): Promise<void> {
        if (this.currentSession) {
            try {
                await this.api.stopSession(this.currentSession.id);
            } catch (error) {
                console.error('Error stopping session:', error);
            }

            this.currentSession = null;
            await this.context.globalState.update('currentSessionId', undefined);
            this.updateStatusBar();

            this.addMessage({
                id: 'goodbye',
                type: 'system',
                content: 'OpenHands session ended.',
                timestamp: new Date()
            });
        }
    }

    public async sendMessage(content: string): Promise<void> {
        if (!this.currentSession) {
            throw new Error('No active session. Please start a session first.');
        }

        try {
            const message = await this.api.sendMessage(this.currentSession.id, content);
            this.addMessage(message);
        } catch (error) {
            this.addMessage({
                id: 'error-' + Date.now(),
                type: 'system',
                content: `Error sending message: ${error}`,
                timestamp: new Date()
            });
            throw error;
        }
    }

    public isActive(): boolean {
        return this.currentSession !== null && this.currentSession.status === 'active';
    }

    public getCurrentSession(): OpenHandsSession | null {
        return this.currentSession;
    }

    public getMessageHistory(): OpenHandsMessage[] {
        return [...this.messageHistory];
    }

    public clearHistory(): void {
        this.messageHistory = [];
        this.saveMessageHistory();
    }

    public exportSession(): any {
        return {
            session: this.currentSession,
            messages: this.messageHistory,
            exportedAt: new Date().toISOString(),
            workspace: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath
        };
    }

    private addMessage(message: OpenHandsMessage): void {
        this.messageHistory.push(message);

        // Limit history size
        const maxSize = vscode.workspace.getConfiguration('openhands').get<number>('maxHistorySize', 100);
        if (this.messageHistory.length > maxSize) {
            this.messageHistory = this.messageHistory.slice(-maxSize);
        }

        this.saveMessageHistory();
    }

    private async saveMessageHistory(): Promise<void> {
        try {
            await this.context.globalState.update('messageHistory', this.messageHistory);
        } catch (error) {
            console.error('Failed to save message history:', error);
        }
    }

    private async restoreSession(): Promise<void> {
        try {
            // Restore message history
            const savedHistory = this.context.globalState.get<OpenHandsMessage[]>('messageHistory', []);
            this.messageHistory = savedHistory.map(msg => ({
                ...msg,
                timestamp: new Date(msg.timestamp)
            }));

            // Try to restore active session
            const sessionId = this.context.globalState.get<string>('currentSessionId');
            if (sessionId) {
                try {
                    this.currentSession = await this.api.getSession(sessionId);
                    if (this.currentSession.status !== 'active') {
                        this.currentSession = null;
                        await this.context.globalState.update('currentSessionId', undefined);
                    }
                } catch (error) {
                    console.log('Could not restore previous session:', error);
                    await this.context.globalState.update('currentSessionId', undefined);
                }
            }

            this.updateStatusBar();
        } catch (error) {
            console.error('Failed to restore session:', error);
        }
    }

    private updateStatusBar(): void {
        if (this.isActive()) {
            this.statusBarItem.text = '$(robot) OpenHands: Active';
            this.statusBarItem.tooltip = `OpenHands session is active (ID: ${this.currentSession?.id})`;
            this.statusBarItem.backgroundColor = undefined;
        } else {
            this.statusBarItem.text = '$(robot) OpenHands: Inactive';
            this.statusBarItem.tooltip = 'Click to open OpenHands panel';
            this.statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
        }
    }

    public dispose(): void {
        this.statusBarItem.dispose();
        this.eventEmitter.dispose();
        if (this.currentSession) {
            this.stopSession().catch(console.error);
        }
    }
}