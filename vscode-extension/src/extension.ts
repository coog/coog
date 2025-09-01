import * as vscode from 'vscode';
import { OpenHandsPanel } from './openHandsPanel';
import { OpenHandsAPI } from './openHandsAPI';
import { SessionManager } from './sessionManager';
import { ChatProvider } from './chatProvider';

let openHandsPanel: OpenHandsPanel | undefined;
let openHandsAPI: OpenHandsAPI;
let sessionManager: SessionManager;
let chatProvider: ChatProvider;

export function activate(context: vscode.ExtensionContext) {
    console.log('OpenHands extension is now active!');

    // Initialize components
    openHandsAPI = new OpenHandsAPI();
    sessionManager = new SessionManager(context, openHandsAPI);
    chatProvider = new ChatProvider(context, openHandsAPI, sessionManager);

    // Register tree data provider
    vscode.window.registerTreeDataProvider('openhandsChat', chatProvider);

    // Register commands
    registerCommands(context);

    // Auto-start session if configured
    const config = vscode.workspace.getConfiguration('openhands');
    if (config.get('autoStart')) {
        vscode.commands.executeCommand('openhands.startSession');
    }

    // Show welcome message on first activation
    const hasShownWelcome = context.globalState.get('hasShownWelcome', false);
    if (!hasShownWelcome) {
        showWelcomeMessage(context);
    }
}

function registerCommands(context: vscode.ExtensionContext) {
    // Open Panel Command
    const openPanelCommand = vscode.commands.registerCommand('openhands.openPanel', () => {
        if (openHandsPanel) {
            openHandsPanel.reveal();
        } else {
            openHandsPanel = new OpenHandsPanel(context.extensionUri, openHandsAPI, sessionManager);
        }
    });

    // Start Session Command
    const startSessionCommand = vscode.commands.registerCommand('openhands.startSession', async () => {
        try {
            await sessionManager.startSession();
            vscode.window.showInformationMessage('OpenHands session started successfully!');
            chatProvider.refresh();
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to start OpenHands session: ${error}`);
        }
    });

    // Stop Session Command
    const stopSessionCommand = vscode.commands.registerCommand('openhands.stopSession', async () => {
        try {
            await sessionManager.stopSession();
            vscode.window.showInformationMessage('OpenHands session stopped.');
            chatProvider.refresh();
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to stop OpenHands session: ${error}`);
        }
    });

    // Send Message Command
    const sendMessageCommand = vscode.commands.registerCommand('openhands.sendMessage', async (message?: string) => {
        if (!sessionManager.isActive()) {
            const startSession = await vscode.window.showWarningMessage(
                'No active OpenHands session. Would you like to start one?',
                'Start Session',
                'Cancel'
            );
            if (startSession === 'Start Session') {
                await vscode.commands.executeCommand('openhands.startSession');
            } else {
                return;
            }
        }

        let messageToSend = message;
        if (!messageToSend) {
            // Get selected text or prompt user
            const editor = vscode.window.activeTextEditor;
            if (editor && !editor.selection.isEmpty) {
                const selectedText = editor.document.getText(editor.selection);
                messageToSend = await vscode.window.showInputBox({
                    prompt: 'Enter your message to OpenHands',
                    value: `Please help me with this code:\n\n${selectedText}`
                });
            } else {
                messageToSend = await vscode.window.showInputBox({
                    prompt: 'Enter your message to OpenHands'
                });
            }
        }

        if (messageToSend) {
            try {
                await sessionManager.sendMessage(messageToSend);
                chatProvider.refresh();
                
                // Open panel if not already open
                if (!openHandsPanel) {
                    vscode.commands.executeCommand('openhands.openPanel');
                }
            } catch (error) {
                vscode.window.showErrorMessage(`Failed to send message: ${error}`);
            }
        }
    });

    // Clear History Command
    const clearHistoryCommand = vscode.commands.registerCommand('openhands.clearHistory', async () => {
        const confirm = await vscode.window.showWarningMessage(
            'Are you sure you want to clear the chat history?',
            'Clear',
            'Cancel'
        );
        if (confirm === 'Clear') {
            sessionManager.clearHistory();
            chatProvider.refresh();
            vscode.window.showInformationMessage('Chat history cleared.');
        }
    });

    // Export Session Command
    const exportSessionCommand = vscode.commands.registerCommand('openhands.exportSession', async () => {
        try {
            const sessionData = sessionManager.exportSession();
            const uri = await vscode.window.showSaveDialog({
                defaultUri: vscode.Uri.file(`openhands-session-${Date.now()}.json`),
                filters: {
                    'JSON Files': ['json']
                }
            });

            if (uri) {
                await vscode.workspace.fs.writeFile(uri, Buffer.from(JSON.stringify(sessionData, null, 2)));
                vscode.window.showInformationMessage('Session exported successfully!');
            }
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to export session: ${error}`);
        }
    });

    // Register all commands
    context.subscriptions.push(
        openPanelCommand,
        startSessionCommand,
        stopSessionCommand,
        sendMessageCommand,
        clearHistoryCommand,
        exportSessionCommand
    );

    // Register configuration change listener
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration(event => {
            if (event.affectsConfiguration('openhands')) {
                openHandsAPI.updateConfiguration();
            }
        })
    );
}

async function showWelcomeMessage(context: vscode.ExtensionContext) {
    const action = await vscode.window.showInformationMessage(
        'Welcome to OpenHands! Get started by opening the OpenHands panel.',
        'Open Panel',
        'Configure Settings',
        'Don\'t show again'
    );

    switch (action) {
        case 'Open Panel':
            vscode.commands.executeCommand('openhands.openPanel');
            break;
        case 'Configure Settings':
            vscode.commands.executeCommand('workbench.action.openSettings', 'openhands');
            break;
        case 'Don\'t show again':
            context.globalState.update('hasShownWelcome', true);
            break;
    }
}

export function deactivate() {
    if (openHandsPanel) {
        openHandsPanel.dispose();
    }
    if (sessionManager) {
        sessionManager.dispose();
    }
}