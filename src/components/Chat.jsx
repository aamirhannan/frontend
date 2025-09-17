import React, { useState, useEffect, useRef } from 'react';
import {
    initializeSocket,
    getSocket,
    createSession,
    getSessionHistory,
    resetSession,
    joinSession,
    sendMessage,
    resetSessionSocket,
    listenForNewSession,
    formatTimestamp,
    isUserMessage,
    isAssistantMessage,
} from '../api';

const Chat = () => {
    // State management
    const [sessionId, setSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [currentBotMessage, setCurrentBotMessage] = useState('');
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [error, setError] = useState(null);

    // Refs
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, currentBotMessage]);

    // Initialize socket and session on component mount
    useEffect(() => {
        const initializeChat = async () => {
            try {
                // Initialize socket connection
                const socket = initializeSocket();

                // Set up connection status handlers
                socket.on('connect', () => {
                    setIsConnected(true);
                    setError(null);
                });

                socket.on('disconnect', () => {
                    setIsConnected(false);
                });

                socket.on('connect_error', (error) => {
                    setError('Connection failed. Please check if the backend server is running.');
                    setIsConnected(false);
                });

                // Listen for new session events
                listenForNewSession((data) => {
                    if (!sessionId) {
                        setSessionId(data.sessionId);
                        joinExistingSession(data.sessionId);
                    }
                });

                // Create initial session
                const sessionData = await createSession();
                setSessionId(sessionData.sessionId);
                await joinExistingSession(sessionData.sessionId);

            } catch (error) {
                console.error('Failed to initialize chat:', error);
                setError('Failed to initialize chat. Please refresh the page.');
            }
        };

        initializeChat();

        // Cleanup on unmount
        return () => {
            const socket = getSocket();
            if (socket) {
                socket.removeAllListeners();
            }
        };
    }, []);

    // Join existing session and load history
    const joinExistingSession = async (sessionId) => {
        try {
            // Join session via socket
            joinSession(
                sessionId,
                (data) => {
                    console.log('Joined session:', data);
                },
                (error) => {
                    console.error('Error joining session:', error);
                    setError('Failed to join session');
                }
            );

            // Load session history
            const historyData = await getSessionHistory(sessionId);
            setMessages(historyData.messages || []);

        } catch (error) {
            console.error('Error loading session history:', error);
            setError('Failed to load chat history');
        }
    };

    // Handle sending messages
    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!inputMessage.trim() || isLoading || !isConnected) {
            return;
        }

        const messageText = inputMessage.trim();
        setInputMessage('');
        setIsLoading(true);
        setIsBotTyping(true);
        setCurrentBotMessage('');

        // Add user message to UI immediately
        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: messageText,
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMessage]);

        try {
            // Send message via socket
            sendMessage(
                sessionId,
                messageText,
                (data) => {
                    // Handle complete bot message
                    const botMessage = {
                        id: Date.now() + 1,
                        role: 'assistant',
                        content: data.message.content,
                        timestamp: data.message.timestamp,
                    };
                    setMessages(prev => [...prev, botMessage]);
                    setCurrentBotMessage('');
                    setIsBotTyping(false);
                    setIsLoading(false);
                },
                (data) => {
                    // Handle typing/streaming tokens
                    if (data.token) {
                        setCurrentBotMessage(prev => prev + data.token);
                    }
                },
                (error) => {
                    console.error('Error sending message:', error);
                    setError('Failed to send message');
                    setIsBotTyping(false);
                    setIsLoading(false);
                }
            );
        } catch (error) {
            console.error('Error sending message:', error);
            setError('Failed to send message');
            setIsBotTyping(false);
            setIsLoading(false);
        }
    };

    // Handle session reset
    const handleResetSession = async () => {
        if (!sessionId) return;

        try {
            setIsLoading(true);

            // Reset via socket
            resetSessionSocket(
                sessionId,
                (data) => {
                    console.log('Session reset:', data);
                    setMessages([]);
                    setCurrentBotMessage('');
                    setIsBotTyping(false);
                    setIsLoading(false);
                },
                (error) => {
                    console.error('Error resetting session:', error);
                    setError('Failed to reset session');
                    setIsLoading(false);
                }
            );
        } catch (error) {
            console.error('Error resetting session:', error);
            setError('Failed to reset session');
            setIsLoading(false);
        }
    };

    // Handle input key press
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    };

    return (
        <div className="chat-container">
            {/* Connection Status */}
            <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
                <div className="status-indicator"></div>
                <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
                {sessionId && (
                    <span className="session-id">Session: {sessionId.substring(0, 8)}...</span>
                )}
            </div>

            {/* Error Display */}
            {error && (
                <div className="error-message">
                    <span>⚠️ {error}</span>
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            {/* Messages Area */}
            <div className="messages-container">
                {messages.length === 0 && !isBotTyping && (
                    <div className="welcome-message">
                        <h3>👋 Welcome to RAG Chatbot!</h3>
                        <p>Ask me anything and I'll provide AI-powered responses using retrieved context.</p>
                        <p>Try asking about artificial intelligence, machine learning, or any other topic!</p>
                    </div>
                )}

                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`message ${isUserMessage(message) ? 'user-message' : 'bot-message'}`}
                    >
                        <div className="message-content">
                            <div className="message-text">{message.content}</div>
                            <div className="message-time">
                                {formatTimestamp(message.timestamp)}
                            </div>
                        </div>
                    </div>
                ))}

                {/* Current bot message being typed */}
                {isBotTyping && currentBotMessage && (
                    <div className="message bot-message typing">
                        <div className="message-content">
                            <div className="message-text">{currentBotMessage}</div>
                            <div className="typing-indicator">...</div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form className="input-form" onSubmit={handleSendMessage}>
                <div className="input-container">
                    <textarea
                        ref={inputRef}
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={isConnected ? "Type your message..." : "Connecting..."}
                        disabled={!isConnected || isLoading}
                        rows="1"
                        className="message-input"
                    />
                    <button
                        type="submit"
                        disabled={!inputMessage.trim() || !isConnected || isLoading}
                        className="send-button"
                    >
                        {isLoading ? '⏳' : '📤'}
                    </button>
                </div>
            </form>

            {/* Controls */}
            <div className="chat-controls">
                <button
                    onClick={handleResetSession}
                    disabled={!sessionId || isLoading}
                    className="reset-button"
                >
                    🔄 Reset Session
                </button>
                <div className="message-count">
                    {messages.length} messages
                </div>
            </div>
        </div>
    );
};

export default Chat;
