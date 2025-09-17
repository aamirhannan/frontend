import axios from 'axios';
import io from 'socket.io-client';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';

// Create axios instance
const api = axios.create({
    baseURL: `${API_BASE_URL}/api`,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Socket.io connection
let socket = null;

/**
 * Initialize socket connection
 * @returns {Object} Socket instance
 */
export function initializeSocket() {
    if (!socket) {
        socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            timeout: 20000,
        });

        // Connection event handlers
        socket.on('connect', () => {
            console.log('✅ Connected to server');
        });

        socket.on('disconnect', () => {
            console.log('❌ Disconnected from server');
        });

        socket.on('connect_error', (error) => {
            console.error('❌ Connection error:', error);
        });
    }
    return socket;
}

/**
 * Get socket instance
 * @returns {Object} Socket instance
 */
export function getSocket() {
    if (!socket) {
        return initializeSocket();
    }
    return socket;
}

/**
 * Disconnect socket
 */
export function disconnectSocket() {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

// REST API Functions

/**
 * Create a new session
 * @returns {Promise<Object>} Session data
 */
export async function createSession() {
    try {
        const response = await api.post('/session');
        return response.data;
    } catch (error) {
        console.error('Error creating session:', error);
        throw new Error('Failed to create session');
    }
}

/**
 * Get session history
 * @param {string} sessionId - Session ID
 * @returns {Promise<Object>} Session history
 */
export async function getSessionHistory(sessionId) {
    try {
        const response = await api.get(`/session/${sessionId}/history`);
        return response.data;
    } catch (error) {
        console.error('Error getting session history:', error);
        throw new Error('Failed to get session history');
    }
}

/**
 * Reset session
 * @param {string} sessionId - Session ID
 * @returns {Promise<Object>} Reset result
 */
export async function resetSession(sessionId) {
    try {
        const response = await api.post(`/session/${sessionId}/reset`);
        return response.data;
    } catch (error) {
        console.error('Error resetting session:', error);
        throw new Error('Failed to reset session');
    }
}

/**
 * Health check
 * @returns {Promise<Object>} Health status
 */
export async function healthCheck() {
    try {
        const response = await api.get('/health');
        return response.data;
    } catch (error) {
        console.error('Health check failed:', error);
        throw new Error('Health check failed');
    }
}

/**
 * Get cache statistics
 * @returns {Promise<Object>} Cache stats
 */
export async function getCacheStats() {
    try {
        const response = await api.get('/stats');
        return response.data;
    } catch (error) {
        console.error('Error getting cache stats:', error);
        throw new Error('Failed to get cache statistics');
    }
}

// Socket Event Handlers

/**
 * Join a session
 * @param {string} sessionId - Session ID
 * @param {Function} onJoined - Callback for join success
 * @param {Function} onError - Callback for errors
 */
export function joinSession(sessionId, onJoined, onError) {
    const socket = getSocket();

    socket.emit('join-session', { sessionId });

    socket.on('session:joined', (data) => {
        onJoined(data);
    });

    socket.on('error', (error) => {
        onError(error);
    });
}

/**
 * Send user message
 * @param {string} sessionId - Session ID
 * @param {string} message - Message text
 * @param {Function} onMessage - Callback for bot messages
 * @param {Function} onTyping - Callback for typing indicators
 * @param {Function} onError - Callback for errors
 */
export function sendMessage(sessionId, message, onMessage, onTyping, onError) {
    const socket = getSocket();

    socket.emit('user:message', { sessionId, text: message });

    socket.on('bot:message', (data) => {
        onMessage(data);
    });

    socket.on('bot:typing', (data) => {
        onTyping(data);
    });

    socket.on('error', (error) => {
        onError(error);
    });
}

/**
 * Reset session via socket
 * @param {string} sessionId - Session ID
 * @param {Function} onReset - Callback for reset success
 * @param {Function} onError - Callback for errors
 */
export function resetSessionSocket(sessionId, onReset, onError) {
    const socket = getSocket();

    socket.emit('session:reset', { sessionId });

    socket.on('session:reset', (data) => {
        onReset(data);
    });

    socket.on('error', (error) => {
        onError(error);
    });
}

/**
 * Listen for new session events
 * @param {Function} onNewSession - Callback for new session
 */
export function listenForNewSession(onNewSession) {
    const socket = getSocket();

    socket.on('session:new', (data) => {
        onNewSession(data);
    });
}

// Utility Functions

/**
 * Format timestamp for display
 * @param {string} timestamp - ISO timestamp
 * @returns {string} Formatted time
 */
export function formatTimestamp(timestamp) {
    try {
        const date = new Date(timestamp);
        return date.toLocaleTimeString();
    } catch (error) {
        return '';
    }
}

/**
 * Check if message is from user
 * @param {Object} message - Message object
 * @returns {boolean} True if user message
 */
export function isUserMessage(message) {
    return message.role === 'user';
}

/**
 * Check if message is from assistant
 * @param {Object} message - Message object
 * @returns {boolean} True if assistant message
 */
export function isAssistantMessage(message) {
    return message.role === 'assistant';
}

export default {
    initializeSocket,
    getSocket,
    disconnectSocket,
    createSession,
    getSessionHistory,
    resetSession,
    healthCheck,
    getCacheStats,
    joinSession,
    sendMessage,
    resetSessionSocket,
    listenForNewSession,
    formatTimestamp,
    isUserMessage,
    isAssistantMessage,
};
