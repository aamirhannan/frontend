# RAG Chatbot Frontend

React frontend for the RAG-based chatbot with real-time messaging, session management, and modern UI.

## Features

- **Real-time Chat**: Socket.io integration for instant messaging
- **Session Management**: Automatic session creation and history loading
- **Streaming Responses**: Live typing indicators and token streaming
- **Responsive Design**: Mobile-friendly interface
- **Error Handling**: Graceful error states and reconnection
- **Modern UI**: Clean, intuitive chat interface

## Installation

```bash
npm install
```

## Running

### Development
```bash
npm start
```

Opens [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build
```bash
npm run build
```

Builds the app for production to the `build` folder.

## Environment Variables

Create a `.env` file in the frontend directory (optional):

```bash
# Backend API URL (default: http://localhost:4000)
REACT_APP_API_URL=http://localhost:4000

# Socket.io URL (default: http://localhost:4000)
REACT_APP_SOCKET_URL=http://localhost:4000
```

## Project Structure

```
src/
├── App.jsx              # Main app component
├── index.jsx            # React entry point
├── api.js               # API client and socket management
├── styles.scss          # Global styles and components
└── components/
    └── Chat.jsx         # Main chat component
```

## Components

### App.jsx
- Main application wrapper
- Header with title and description
- Footer with attribution

### Chat.jsx
- Core chat functionality
- Socket.io connection management
- Message handling and display
- Session management
- Input controls and error handling

### api.js
- REST API client functions
- Socket.io connection management
- Event handlers and utilities
- Error handling and reconnection logic

## Socket Events

### Client → Server
- `join-session` - Join a session
- `user:message` - Send user message
- `session:reset` - Reset session

### Server → Client
- `session:new` - New session created
- `session:joined` - Successfully joined session
- `bot:typing` - Bot typing indicator (with streaming tokens)
- `bot:message` - Complete bot response
- `session:reset` - Session reset confirmation
- `error` - Error messages

## REST API Integration

- `POST /api/session` - Create new session
- `GET /api/session/:id/history` - Get session history
- `POST /api/session/:id/reset` - Reset session
- `GET /api/health` - Health check
- `GET /api/stats` - Cache statistics

## Features

### Real-time Messaging
- Instant message delivery via Socket.io
- Live typing indicators
- Streaming response tokens
- Connection status monitoring

### Session Management
- Automatic session creation
- Session history loading
- Session reset functionality
- Session ID display

### User Experience
- Responsive design for all devices
- Smooth scrolling to new messages
- Loading states and indicators
- Error handling with retry options

### Message Display
- User messages (right-aligned, blue)
- Bot messages (left-aligned, white)
- Timestamps for all messages
- Typing indicators during responses

## Styling

- **SCSS**: Modular styling with variables and mixins
- **Responsive**: Mobile-first design approach
- **Modern**: Clean, professional appearance
- **Accessible**: Good contrast and readable fonts

## Error Handling

- Connection status monitoring
- Automatic reconnection attempts
- User-friendly error messages
- Graceful degradation when offline

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Available Scripts

- `npm start` - Development server
- `npm run build` - Production build
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Proxy Configuration

The app proxies API requests to `http://localhost:4000` by default. This can be configured in `package.json`:

```json
{
  "proxy": "http://localhost:4000"
}
```

## Deployment

### Build for Production

```bash
npm run build
```

### Serve Static Files

The `build` folder contains static files that can be served by any web server:

- **Nginx**: Serve the `build` directory
- **Apache**: Configure DocumentRoot to `build`
- **CDN**: Upload `build` contents to your CDN
- **Docker**: Use nginx image to serve static files

### Environment Configuration

For production deployment, set environment variables:

```bash
REACT_APP_API_URL=https://your-api-domain.com
REACT_APP_SOCKET_URL=https://your-api-domain.com
```

## Troubleshooting

### Common Issues

1. **Connection Failed**
   - Ensure backend server is running on port 4000
   - Check CORS configuration
   - Verify network connectivity

2. **Messages Not Sending**
   - Check socket connection status
   - Verify session ID is present
   - Check browser console for errors

3. **Styling Issues**
   - Clear browser cache
   - Check SCSS compilation
   - Verify CSS imports

### Debug Mode

Enable debug logging by opening browser console. The app logs:
- Socket connection events
- API request/response details
- Error messages and stack traces
