# Change Log

All notable changes to the OpenHands VS Code Extension will be documented in this file.

## [1.0.0] - 2025-09-01

### Added
- Initial release of OpenHands VS Code Extension
- Interactive chat panel with webview interface
- Real-time communication with OpenHands API via WebSocket
- Session management (start, stop, restore sessions)
- Message history with persistent storage
- Tree view provider for quick access to sessions and messages
- Context menu integration for sending selected code
- Configurable API settings (URL, API key, auto-start)
- Export session functionality to JSON files
- Status bar indicator for session status
- Keyboard shortcuts for common actions
- Comprehensive error handling and user feedback
- Responsive UI design with VS Code theme integration
- Markdown support in chat messages
- Code syntax highlighting in messages
- Auto-resize message input textarea
- Loading states and animations
- Empty state with welcome message

### Features
- **Chat Interface**: Clean, modern chat UI with message bubbles
- **Session Persistence**: Automatically restore sessions on VS Code restart
- **Real-time Updates**: Instant message delivery via WebSocket
- **Code Integration**: Send selected code directly to OpenHands
- **History Management**: Configurable message history limits
- **Export Capability**: Save conversations as JSON files
- **Status Monitoring**: Visual indicators for connection status
- **Keyboard Navigation**: Full keyboard support for accessibility
- **Theme Support**: Adapts to VS Code light/dark themes
- **Error Recovery**: Graceful handling of connection issues

### Commands
- `openhands.openPanel` - Open OpenHands Panel
- `openhands.startSession` - Start New Session
- `openhands.stopSession` - Stop Current Session
- `openhands.sendMessage` - Send Message to OpenHands
- `openhands.clearHistory` - Clear Chat History
- `openhands.exportSession` - Export Session

### Configuration Options
- `openhands.apiUrl` - OpenHands API URL
- `openhands.apiKey` - API authentication key
- `openhands.autoStart` - Auto-start session on VS Code launch
- `openhands.maxHistorySize` - Maximum messages in history
- `openhands.enableLogging` - Enable detailed logging

### Technical Details
- Built with TypeScript for type safety
- WebSocket integration for real-time communication
- Axios for HTTP API calls
- VS Code Webview API for chat interface
- Tree Data Provider for sidebar integration
- Event-driven architecture for loose coupling
- Comprehensive error handling and logging
- Memory-efficient message storage
- Responsive design for various screen sizes

## [Unreleased]

### Planned Features
- Multi-session support
- Message search functionality
- Custom themes and styling options
- Integration with VS Code's built-in terminal
- File attachment support
- Voice message support
- Collaborative sessions
- Plugin system for custom commands
- Advanced code analysis features
- Integration with Git workflows