// Real Chat/AI Service
import api from './api';

export const chatService = {
  // Get all conversations
  async getConversations(params = {}) {
    const { skip = 0, limit = 100, status = 'active' } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('skip', skip);
    queryParams.append('limit', limit);
    queryParams.append('status', status);
    
    const response = await api.get(`/api/v1/conversations?${queryParams.toString()}`);
    return response.data;
  },

  // Get single conversation
  async getConversation(conversationId) {
    const response = await api.get(`/api/v1/conversations/${conversationId}`);
    return response.data;
  },

  // Create conversation
  async createConversation(title, context = {}) {
    const response = await api.post('/api/v1/conversations', {
      title,
      context,
    });
    return response.data;
  },

  // Get messages in conversation
  async getMessages(conversationId, params = {}) {
    const { skip = 0, limit = 100 } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('skip', skip);
    queryParams.append('limit', limit);
    
    const response = await api.get(
      `/api/v1/conversations/${conversationId}/messages?${queryParams.toString()}`
    );
    return response.data;
  },

  // Send message (get AI response)
  async sendMessage(conversationId, content, context = {}) {
    const response = await api.post(
      `/api/v1/conversations/${conversationId}/messages`,
      {
        content,
        context,
      }
    );
    return response.data;
  },

  // Archive conversation
  async archiveConversation(conversationId) {
    const response = await api.patch(`/api/v1/conversations/${conversationId}`, {
      status: 'archived',
    });
    return response.data;
  },

  // Delete conversation
  async deleteConversation(conversationId) {
    const response = await api.delete(`/api/v1/conversations/${conversationId}`);
    return response.data;
  },

  // Update conversation title
  async updateConversationTitle(conversationId, title) {
    const response = await api.patch(`/api/v1/conversations/${conversationId}`, {
      title,
    });
    return response.data;
  },

  // Search conversations
  async searchConversations(query) {
    const response = await api.get('/api/v1/conversations/search', {
      params: { q: query },
    });
    return response.data;
  },
};

export default chatService;
