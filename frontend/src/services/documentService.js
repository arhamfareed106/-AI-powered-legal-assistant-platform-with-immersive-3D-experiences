import api from './api';

export const documentService = {
  // Upload document
  upload: async (token, file, title, type, folderId = null) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('type', type);
    if (folderId) {
      formData.append('folder_id', folderId);
    }

    const response = await api.post('/api/v1/documents/upload', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get all documents
  getAll: async (token, { folderId, type, page, limit }) => {
    const params = new URLSearchParams();
    if (folderId) params.append('folder_id', folderId);
    if (type) params.append('type', type);
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);

    const response = await api.get(`/api/v1/documents?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get single document
  get: async (token, documentId) => {
    const response = await api.get(`/api/v1/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Update document
  update: async (token, documentId, data) => {
    const response = await api.put(`/api/v1/documents/${documentId}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Delete document
  delete: async (token, documentId) => {
    const response = await api.delete(`/api/v1/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Analyze document
  analyze: async (token, documentId) => {
    const response = await api.post(
      `/api/v1/documents/${documentId}/analyze`,
      null,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Sign document
  sign: async (token, documentId, signatureData) => {
    const response = await api.post(
      `/api/v1/documents/${documentId}/sign`,
      signatureData,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Share document
  share: async (token, documentId, email, permissions) => {
    const response = await api.post(
      `/api/v1/documents/${documentId}/share`,
      { email, permissions },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Download document
  download: async (token, documentId) => {
    const response = await api.get(`/api/v1/documents/${documentId}/download`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: 'blob',
    });
    return response.data;
  },

  // Get shared documents
  getShared: async (token) => {
    const response = await api.get('/api/v1/documents/shared', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
};
