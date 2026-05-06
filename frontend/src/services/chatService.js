import api from './api';

export const chatService = {
  // Create conversation
  createConversation: async (token, title) => {
    const response = await api.post('/api/v1/chat/conversations', { title }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get all conversations
  getConversations: async (token) => {
    const response = await api.get('/api/v1/chat/conversations', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get messages for a conversation
  getMessages: async (token, conversationId) => {
    const response = await api.get(`/api/v1/chat/conversations/${conversationId}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Send message
  sendMessage: async (token, conversationId, content, attachments = []) => {
    const response = await api.post(
      `/api/v1/chat/conversations/${conversationId}/messages`,
      { content, attachments },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Analyze legal text
  analyzeLegalText: async (token, text, type = 'general') => {
    const response = await api.post(
      '/api/v1/chat/analyze',
      { text, type },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Generate document
  generateDocument: async (token, prompt, template, metadata = {}) => {
    const response = await api.post(
      '/api/v1/chat/generate',
      { prompt, template, metadata },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Delete conversation
  deleteConversation: async (token, conversationId) => {
    const response = await api.delete(`/api/v1/chat/conversations/${conversationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Archive conversation
  archiveConversation: async (token, conversationId) => {
    const response = await api.put(
      `/api/v1/chat/conversations/${conversationId}/archive`,
      null,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },
};
