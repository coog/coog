import * as vscode from 'vscode';
import { OpenHandsAPI, OpenHandsMessage } from './openHandsAPI';
import { SessionManager } from './sessionManager';

export class OpenHandsPanel {
    public static currentPanel: OpenHandsPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];

    public static readonly viewType = 'openHandsPanel';

    constructor(
        private readonly extensionUri: vscode.Uri,
        private readonly api: OpenHandsAPI,
        private readonly sessionManager: SessionManager
    ) {
        this.panel = vscode.window.createWebviewPanel(
            OpenHandsPanel.viewType,
            'OpenHands Assistant',
            vscode.ViewColumn.Beside,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(this.extensionUri, 'media'),
                    vscode.Uri.joinPath(this.extensionUri, 'out')
                ]
            }
        );

        this.panel.iconPath = {
            light: vscode.Uri.joinPath(this.extensionUri, 'media', 'robot-light.svg'),
            dark: vscode.Uri.joinPath(this.extensionUri, 'media', 'robot-dark.svg')
        };

        this.panel.webview.html = this.getWebviewContent();

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);

        // Handle messages from webview
        this.panel.webview.onDidReceiveMessage(
            async (message) => {
                switch (message.type) {
                    case 'sendMessage':
                        await this.handleSendMessage(message.content);
                        break;
                    case 'startSession':
                        await this.handleStartSession();
                        break;
                    case 'stopSession':
                        await this.handleStopSession();
                        break;
                    case 'clearHistory':
                        await this.handleClearHistory();
                        break;
                    case 'exportSession':
                        await this.handleExportSession();
                        break;
                    case 'ready':
                        await this.handleWebviewReady();
                        break;
                }
            },
            null,
            this.disposables
        );

        // Listen to session manager events
        this.sessionManager.onMessage(message => {
            this.panel.webview.postMessage({
                type: 'newMessage',
                message: message
            });
        });

        OpenHandsPanel.currentPanel = this;
    }

    public reveal(): void {
        this.panel.reveal();
    }

    public dispose(): void {
        OpenHandsPanel.currentPanel = undefined;
        this.panel.dispose();

        while (this.disposables.length) {
            const disposable = this.disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }

    private async handleSendMessage(content: string): Promise<void> {
        try {
            if (!this.sessionManager.isActive()) {
                await this.sessionManager.startSession();
            }
            await this.sessionManager.sendMessage(content);
        } catch (error) {
            this.panel.webview.postMessage({
                type: 'error',
                message: `Failed to send message: ${error}`
            });
        }
    }

    private async handleStartSession(): Promise<void> {
        try {
            await this.sessionManager.startSession();
            this.panel.webview.postMessage({
                type: 'sessionStarted',
                session: this.sessionManager.getCurrentSession()
            });
        } catch (error) {
            this.panel.webview.postMessage({
                type: 'error',
                message: `Failed to start session: ${error}`
            });
        }
    }

    private async handleStopSession(): Promise<void> {
        try {
            await this.sessionManager.stopSession();
            this.panel.webview.postMessage({
                type: 'sessionStopped'
            });
        } catch (error) {
            this.panel.webview.postMessage({
                type: 'error',
                message: `Failed to stop session: ${error}`
            });
        }
    }

    private async handleClearHistory(): Promise<void> {
        this.sessionManager.clearHistory();
        this.panel.webview.postMessage({
            type: 'historyCleared'
        });
    }

    private async handleExportSession(): Promise<void> {
        try {
            const sessionData = this.sessionManager.exportSession();
            this.panel.webview.postMessage({
                type: 'sessionExported',
                data: sessionData
            });
        } catch (error) {
            this.panel.webview.postMessage({
                type: 'error',
                message: `Failed to export session: ${error}`
            });
        }
    }

    private async handleWebviewReady(): Promise<void> {
        // Send initial state to webview
        this.panel.webview.postMessage({
            type: 'initialState',
            session: this.sessionManager.getCurrentSession(),
            messages: this.sessionManager.getMessageHistory(),
            isActive: this.sessionManager.isActive()
        });
    }

    private getWebviewContent(): string {
        const scriptUri = this.panel.webview.asWebviewUri(
            vscode.Uri.joinPath(this.extensionUri, 'media', 'webview.js')
        );
        const styleUri = this.panel.webview.asWebviewUri(
            vscode.Uri.joinPath(this.extensionUri, 'media', 'webview.css')
        );

        const nonce = this.getNonce();

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${this.panel.webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
    <link href="${styleUri}" rel="stylesheet">
    <title>OpenHands Assistant</title>
</head>
<body>
    <div class="container">
        <header class="header">
            <div class="header-title">
                <span class="robot-icon">🤖</span>
                <h1>OpenHands Assistant</h1>
            </div>
            <div class="header-controls">
                <button id="startSession" class="btn btn-primary" title="Start Session">
                    <span class="icon">▶️</span> Start
                </button>
                <button id="stopSession" class="btn btn-secondary" title="Stop Session">
                    <span class="icon">⏹️</span> Stop
                </button>
                <button id="clearHistory" class="btn btn-warning" title="Clear History">
                    <span class="icon">🗑️</span> Clear
                </button>
                <button id="exportSession" class="btn btn-info" title="Export Session">
                    <span class="icon">💾</span> Export
                </button>
            </div>
        </header>

        <div class="status-bar">
            <span id="sessionStatus" class="status-indicator">Inactive</span>
            <span id="messageCount" class="message-count">0 messages</span>
        </div>

        <div class="chat-container">
            <div id="chatMessages" class="chat-messages"></div>
        </div>

        <div class="input-container">
            <div class="input-wrapper">
                <textarea 
                    id="messageInput" 
                    placeholder="Type your message to OpenHands..." 
                    rows="3"
                    maxlength="10000"
                ></textarea>
                <button id="sendMessage" class="btn btn-primary send-btn" title="Send Message (Ctrl+Enter)">
                    <span class="icon">📤</span> Send
                </button>
            </div>
            <div class="input-help">
                <small>Press Ctrl+Enter to send • Supports markdown formatting</small>
            </div>
        </div>
    </div>

    <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
    }

    private getNonce(): string {
        let text = '';
        const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        for (let i = 0; i < 32; i++) {
            text += possible.charAt(Math.floor(Math.random() * possible.length));
        }
        return text;
    }
}