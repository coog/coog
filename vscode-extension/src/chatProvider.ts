import * as vscode from 'vscode';
import { OpenHandsAPI, OpenHandsMessage } from './openHandsAPI';
import { SessionManager } from './sessionManager';

export class ChatProvider implements vscode.TreeDataProvider<ChatItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<ChatItem | undefined | null | void> = new vscode.EventEmitter<ChatItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<ChatItem | undefined | null | void> = this._onDidChangeTreeData.event;

    constructor(
        private context: vscode.ExtensionContext,
        private api: OpenHandsAPI,
        private sessionManager: SessionManager
    ) {
        // Listen to session changes
        this.sessionManager.onMessage(() => {
            this.refresh();
        });
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: ChatItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: ChatItem): Thenable<ChatItem[]> {
        if (!element) {
            // Root level - show session info and recent messages
            return Promise.resolve(this.getRootItems());
        } else if (element.contextValue === 'sessionInfo') {
            // Session info children
            return Promise.resolve(this.getSessionInfoItems());
        } else if (element.contextValue === 'recentMessages') {
            // Recent messages children
            return Promise.resolve(this.getRecentMessageItems());
        } else if (element.contextValue === 'quickActions') {
            // Quick actions children
            return Promise.resolve(this.getQuickActionItems());
        }
        return Promise.resolve([]);
    }

    private getRootItems(): ChatItem[] {
        const items: ChatItem[] = [];

        // Session status
        const session = this.sessionManager.getCurrentSession();
        const isActive = this.sessionManager.isActive();
        
        items.push(new ChatItem(
            isActive ? 'Session Active' : 'No Active Session',
            isActive ? `ID: ${session?.id}` : 'Click to start a new session',
            isActive ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None,
            'sessionInfo',
            isActive ? 'check' : 'x',
            isActive ? undefined : 'openhands.startSession'
        ));

        // Recent messages
        const messages = this.sessionManager.getMessageHistory();
        if (messages.length > 0) {
            items.push(new ChatItem(
                'Recent Messages',
                `${messages.length} messages`,
                vscode.TreeItemCollapsibleState.Collapsed,
                'recentMessages',
                'comment-discussion'
            ));
        }

        // Quick actions
        items.push(new ChatItem(
            'Quick Actions',
            'Common OpenHands commands',
            vscode.TreeItemCollapsibleState.Collapsed,
            'quickActions',
            'zap'
        ));

        return items;
    }

    private getSessionInfoItems(): ChatItem[] {
        const session = this.sessionManager.getCurrentSession();
        if (!session) {
            return [];
        }

        const items: ChatItem[] = [];

        items.push(new ChatItem(
            `Status: ${session.status}`,
            '',
            vscode.TreeItemCollapsibleState.None,
            'sessionDetail',
            session.status === 'active' ? 'check' : 'x'
        ));

        items.push(new ChatItem(
            `Created: ${session.createdAt.toLocaleString()}`,
            '',
            vscode.TreeItemCollapsibleState.None,
            'sessionDetail',
            'calendar'
        ));

        const messageCount = this.sessionManager.getMessageHistory().length;
        items.push(new ChatItem(
            `Messages: ${messageCount}`,
            '',
            vscode.TreeItemCollapsibleState.None,
            'sessionDetail',
            'comment'
        ));

        return items;
    }

    private getRecentMessageItems(): ChatItem[] {
        const messages = this.sessionManager.getMessageHistory();
        const recentMessages = messages.slice(-10).reverse(); // Show last 10 messages

        return recentMessages.map(message => {
            const preview = message.content.length > 50 
                ? message.content.substring(0, 50) + '...'
                : message.content;

            const icon = message.type === 'user' ? 'person' : 
                        message.type === 'assistant' ? 'robot' : 'info';

            return new ChatItem(
                `${message.type}: ${preview}`,
                message.timestamp.toLocaleTimeString(),
                vscode.TreeItemCollapsibleState.None,
                'message',
                icon
            );
        });
    }

    private getQuickActionItems(): ChatItem[] {
        return [
            new ChatItem(
                'Start New Session',
                'Begin a new OpenHands session',
                vscode.TreeItemCollapsibleState.None,
                'quickAction',
                'play',
                'openhands.startSession'
            ),
            new ChatItem(
                'Send Message',
                'Send a message to OpenHands',
                vscode.TreeItemCollapsibleState.None,
                'quickAction',
                'comment',
                'openhands.sendMessage'
            ),
            new ChatItem(
                'Open Panel',
                'Open the OpenHands chat panel',
                vscode.TreeItemCollapsibleState.None,
                'quickAction',
                'window',
                'openhands.openPanel'
            ),
            new ChatItem(
                'Clear History',
                'Clear the chat history',
                vscode.TreeItemCollapsibleState.None,
                'quickAction',
                'trash',
                'openhands.clearHistory'
            ),
            new ChatItem(
                'Export Session',
                'Export the current session',
                vscode.TreeItemCollapsibleState.None,
                'quickAction',
                'save',
                'openhands.exportSession'
            )
        ];
    }
}

class ChatItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly description: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly contextValue: string,
        public readonly iconName?: string,
        public readonly commandId?: string
    ) {
        super(label, collapsibleState);

        this.description = description;
        this.contextValue = contextValue;

        if (iconName) {
            this.iconPath = new vscode.ThemeIcon(iconName);
        }

        if (commandId) {
            this.command = {
                command: commandId,
                title: label
            };
        }

        // Add tooltips
        switch (contextValue) {
            case 'sessionInfo':
                this.tooltip = 'Current OpenHands session information';
                break;
            case 'recentMessages':
                this.tooltip = 'Recent chat messages with OpenHands';
                break;
            case 'message':
                this.tooltip = `${label}\nTime: ${description}`;
                break;
            case 'quickAction':
                this.tooltip = description;
                break;
            default:
                this.tooltip = label;
        }
    }
}