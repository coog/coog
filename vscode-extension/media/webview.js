// OpenHands VS Code Extension Webview Script

(function() {
    const vscode = acquireVsCodeApi();
    
    // DOM Elements
    const chatMessages = document.getElementById('chatMessages');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendMessage');
    const startSessionButton = document.getElementById('startSession');
    const stopSessionButton = document.getElementById('stopSession');
    const clearHistoryButton = document.getElementById('clearHistory');
    const exportSessionButton = document.getElementById('exportSession');
    const sessionStatus = document.getElementById('sessionStatus');
    const messageCount = document.getElementById('messageCount');

    // State
    let currentSession = null;
    let messages = [];
    let isActive = false;

    // Initialize
    document.addEventListener('DOMContentLoaded', () => {
        setupEventListeners();
        vscode.postMessage({ type: 'ready' });
        showEmptyState();
    });

    function setupEventListeners() {
        // Send message
        sendButton.addEventListener('click', sendMessage);
        messageInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
            }
        });

        // Session controls
        startSessionButton.addEventListener('click', () => {
            vscode.postMessage({ type: 'startSession' });
            setLoading(startSessionButton, true);
        });

        stopSessionButton.addEventListener('click', () => {
            vscode.postMessage({ type: 'stopSession' });
            setLoading(stopSessionButton, true);
        });

        clearHistoryButton.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear the chat history?')) {
                vscode.postMessage({ type: 'clearHistory' });
            }
        });

        exportSessionButton.addEventListener('click', () => {
            vscode.postMessage({ type: 'exportSession' });
            setLoading(exportSessionButton, true);
        });

        // Auto-resize textarea
        messageInput.addEventListener('input', autoResizeTextarea);
    }

    function sendMessage() {
        const content = messageInput.value.trim();
        if (!content) return;

        if (!isActive) {
            showError('No active session. Starting a new session...');
            vscode.postMessage({ type: 'startSession' });
            return;
        }

        vscode.postMessage({
            type: 'sendMessage',
            content: content
        });

        // Add user message immediately for better UX
        addMessage({
            id: 'temp-' + Date.now(),
            type: 'user',
            content: content,
            timestamp: new Date()
        });

        messageInput.value = '';
        autoResizeTextarea();
        setLoading(sendButton, true);
    }

    function addMessage(message, animate = true) {
        const messageElement = createMessageElement(message);
        
        if (animate) {
            messageElement.classList.add('new');
        }
        
        chatMessages.appendChild(messageElement);
        scrollToBottom();
        
        // Remove animation class after animation completes
        if (animate) {
            setTimeout(() => {
                messageElement.classList.remove('new');
            }, 300);
        }
    }

    function createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.type}`;
        messageDiv.setAttribute('data-message-id', message.id);

        const headerDiv = document.createElement('div');
        headerDiv.className = 'message-header';
        
        const typeSpan = document.createElement('span');
        typeSpan.className = 'message-type';
        typeSpan.textContent = getMessageTypeDisplay(message.type);
        
        const timeSpan = document.createElement('span');
        timeSpan.className = 'message-time';
        timeSpan.textContent = formatTime(message.timestamp);
        
        headerDiv.appendChild(typeSpan);
        headerDiv.appendChild(timeSpan);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = formatMessageContent(message.content);

        messageDiv.appendChild(headerDiv);
        messageDiv.appendChild(contentDiv);

        return messageDiv;
    }

    function getMessageTypeDisplay(type) {
        switch (type) {
            case 'user': return '👤 You';
            case 'assistant': return '🤖 OpenHands';
            case 'system': return '⚙️ System';
            default: return type;
        }
    }

    function formatMessageContent(content) {
        // Basic markdown-like formatting
        let formatted = content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');

        // Handle code blocks
        formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre><code class="language-${lang || 'text'}">${escapeHtml(code.trim())}</code></pre>`;
        });

        return formatted;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function updateUI() {
        // Update session status
        if (isActive) {
            sessionStatus.textContent = 'Active';
            sessionStatus.classList.add('active');
            startSessionButton.disabled = true;
            stopSessionButton.disabled = false;
        } else {
            sessionStatus.textContent = 'Inactive';
            sessionStatus.classList.remove('active');
            startSessionButton.disabled = false;
            stopSessionButton.disabled = true;
        }

        // Update message count
        messageCount.textContent = `${messages.length} message${messages.length !== 1 ? 's' : ''}`;

        // Update input state
        messageInput.disabled = !isActive;
        sendButton.disabled = !isActive;

        // Show/hide empty state
        if (messages.length === 0) {
            showEmptyState();
        } else {
            hideEmptyState();
        }
    }

    function showEmptyState() {
        if (document.querySelector('.empty-state')) return;

        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <div class="icon">🤖</div>
            <h3>Welcome to OpenHands</h3>
            <p>Start a new session to begin chatting with your AI assistant.<br>
            OpenHands can help you with coding, debugging, and project management.</p>
            <button class="btn btn-primary" onclick="document.getElementById('startSession').click()">
                <span class="icon">▶️</span> Start Session
            </button>
        `;
        
        chatMessages.appendChild(emptyState);
    }

    function hideEmptyState() {
        const emptyState = document.querySelector('.empty-state');
        if (emptyState) {
            emptyState.remove();
        }
    }

    function clearMessages() {
        chatMessages.innerHTML = '';
        messages = [];
        updateUI();
    }

    function setLoading(button, loading) {
        if (loading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    function showError(message) {
        addMessage({
            id: 'error-' + Date.now(),
            type: 'system',
            content: `❌ ${message}`,
            timestamp: new Date()
        });
    }

    function showSuccess(message) {
        addMessage({
            id: 'success-' + Date.now(),
            type: 'system',
            content: `✅ ${message}`,
            timestamp: new Date()
        });
    }

    function autoResizeTextarea() {
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
    }

    function downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { 
            type: 'application/json' 
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Handle messages from extension
    window.addEventListener('message', event => {
        const message = event.data;
        
        switch (message.type) {
            case 'initialState':
                currentSession = message.session;
                messages = message.messages || [];
                isActive = message.isActive;
                
                // Clear and rebuild messages
                clearMessages();
                messages.forEach(msg => addMessage(msg, false));
                updateUI();
                break;

            case 'newMessage':
                messages.push(message.message);
                addMessage(message.message);
                updateUI();
                setLoading(sendButton, false);
                break;

            case 'sessionStarted':
                currentSession = message.session;
                isActive = true;
                showSuccess('Session started successfully!');
                updateUI();
                setLoading(startSessionButton, false);
                break;

            case 'sessionStopped':
                currentSession = null;
                isActive = false;
                showSuccess('Session stopped.');
                updateUI();
                setLoading(stopSessionButton, false);
                break;

            case 'historyCleared':
                clearMessages();
                showSuccess('Chat history cleared.');
                break;

            case 'sessionExported':
                const filename = `openhands-session-${Date.now()}.json`;
                downloadJSON(message.data, filename);
                showSuccess('Session exported successfully!');
                setLoading(exportSessionButton, false);
                break;

            case 'error':
                showError(message.message);
                setLoading(sendButton, false);
                setLoading(startSessionButton, false);
                setLoading(stopSessionButton, false);
                setLoading(exportSessionButton, false);
                break;
        }
    });

    // Focus input when panel is opened
    setTimeout(() => {
        if (messageInput && !messageInput.disabled) {
            messageInput.focus();
        }
    }, 100);

})();