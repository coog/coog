# OpenHands VS Code Extension

AI-powered coding assistant integrated with OpenHands for seamless development workflow.

## Features

- 🤖 **AI Assistant Integration**: Direct communication with OpenHands AI agent
- 💬 **Interactive Chat Panel**: Dedicated webview panel for conversations
- 🔄 **Real-time Communication**: WebSocket support for instant responses
- 📁 **Session Management**: Start, stop, and manage OpenHands sessions
- 📝 **Message History**: Persistent chat history across VS Code sessions
- 🎯 **Context-aware**: Send selected code or files directly to OpenHands
- 📊 **Tree View**: Quick access to sessions and recent messages
- ⚙️ **Configurable**: Customizable API endpoints and settings
- 📤 **Export Sessions**: Save conversation history as JSON files

## Installation

1. Install the extension from VS Code Marketplace
2. Configure OpenHands API settings in VS Code settings
3. Start using OpenHands directly in your editor!

## Configuration

Open VS Code settings and configure the following options:

- `openhands.apiUrl`: OpenHands API URL (default: http://localhost:3000)
- `openhands.apiKey`: Optional API key for authentication
- `openhands.autoStart`: Automatically start session when VS Code opens
- `openhands.maxHistorySize`: Maximum number of messages to keep in history
- `openhands.enableLogging`: Enable detailed logging for debugging

## Usage

### Starting a Session

1. Press `Ctrl+Shift+O` (or `Cmd+Shift+O` on Mac) to open the OpenHands panel
2. Click "Start Session" or use the command palette: `OpenHands: Start New Session`
3. Begin chatting with your AI assistant!

### Sending Messages

- **From Panel**: Type your message in the chat input and press Enter or click Send
- **From Editor**: Select code and use `OpenHands: Send Message to OpenHands`
- **Quick Send**: Press `Ctrl+Enter` in the message input to send quickly

### Commands

- `OpenHands: Open Panel` - Open the chat panel
- `OpenHands: Start New Session` - Start a new OpenHands session
- `OpenHands: Stop Current Session` - Stop the active session
- `OpenHands: Send Message to OpenHands` - Send a message (with selected text if available)
- `OpenHands: Clear Chat History` - Clear the conversation history
- `OpenHands: Export Session` - Export session data to JSON file

### Keyboard Shortcuts

- `Ctrl+Shift+O` / `Cmd+Shift+O`: Open OpenHands panel
- `Ctrl+Enter`: Send message (when chat input is focused)

## API Integration

The extension communicates with OpenHands through:

- **HTTP API**: For session management and message sending
- **WebSocket**: For real-time message streaming
- **REST Endpoints**: Standard CRUD operations for sessions

### Expected API Endpoints

- `GET /api/health` - Health check
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/messages` - Send message
- `GET /api/sessions/:id/messages` - Get message history
- `POST /api/sessions/:id/stop` - Stop session
- `WS /ws` - WebSocket connection for real-time updates

## Development

### Prerequisites

- Node.js 16+
- VS Code 1.74+
- TypeScript 4.9+

### Setup

```bash
# Clone the repository
git clone https://github.com/All-Hands-AI/OpenHands-VSCode-Extension.git
cd OpenHands-VSCode-Extension

# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch for changes during development
npm run watch
```

### Testing

```bash
# Run linting
npm run lint

# Run tests
npm test

# Package extension
npm run package
```

### Project Structure

```
├── src/
│   ├── extension.ts          # Main extension entry point
│   ├── openHandsAPI.ts       # API communication layer
│   ├── openHandsPanel.ts     # Webview panel implementation
│   ├── sessionManager.ts     # Session state management
│   └── chatProvider.ts       # Tree view data provider
├── media/
│   ├── webview.css          # Webview styling
│   ├── webview.js           # Webview JavaScript
│   └── icons/               # Extension icons
├── package.json             # Extension manifest
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## Troubleshooting

### Common Issues

**Extension not connecting to OpenHands**
- Check that OpenHands is running on the configured URL
- Verify API key if authentication is required
- Check VS Code Developer Console for error messages

**Messages not appearing**
- Ensure WebSocket connection is established
- Check network connectivity
- Verify OpenHands API is responding correctly

**Session not starting**
- Check OpenHands server status
- Verify configuration settings
- Look for error messages in the status bar

### Debug Mode

Enable detailed logging by setting `openhands.enableLogging` to `true` in VS Code settings. Check the Output panel (OpenHands channel) for detailed logs.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

- 🐛 [Report Issues](https://github.com/All-Hands-AI/OpenHands-VSCode-Extension/issues)
- 💬 [Discussions](https://github.com/All-Hands-AI/OpenHands-VSCode-Extension/discussions)
- 📖 [Documentation](https://docs.all-hands.dev)

---

Made with ❤️ by the All-Hands AI team