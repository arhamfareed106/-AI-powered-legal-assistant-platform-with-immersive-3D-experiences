import { API_CONFIG, WS_EVENTS } from '../utils/constants';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect(token) {
    return new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(`${API_CONFIG.wsUrl}/ws?token=${token}`);

        this.socket.onopen = () => {
          console.log('WebSocket connected');
          this.reconnectAttempts = 0;
          this.emit(WS_EVENTS.CONNECT);
          resolve(this.socket);
        };

        this.socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.emit(WS_EVENTS.MESSAGE, data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.socket.onclose = (event) => {
          console.log('WebSocket disconnected', event.code, event.reason);
          this.emit(WS_EVENTS.DISCONNECT, event);
          
          // Don't reconnect if connection was rejected due to authentication
          if (event.code === 1008 || event.reason?.includes('Authentication')) {
            console.log('WebSocket authentication failed. Not reconnecting.');
            return;
          }
          
          this.attemptReconnect(token);
        };

        this.socket.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.emit(WS_EVENTS.ERROR, error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  send(data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket not connected');
    }
  }

  sendMessage(conversationId, content) {
    this.send({
      type: 'message',
      conversation_id: conversationId,
      content,
    });
  }

  sendTyping(conversationId, isTyping) {
    this.send({
      type: isTyping ? WS_EVENTS.TYPING : WS_EVENTS.STOP_TYPING,
      conversation_id: conversationId,
    });
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index !== -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in WebSocket listener:', error);
        }
      });
    }
  }

  attemptReconnect(token) {
    // Don't reconnect if there's no token (user not authenticated)
    if (!token) {
      console.log('No auth token. Skipping reconnection.');
      return;
    }
    
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`);
      
      setTimeout(() => {
        this.connect(token).catch(console.error);
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  isConnected() {
    return this.socket && this.socket.readyState === WebSocket.OPEN;
  }
}

// Singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;
