// Real Document Service
import api from './api';

export const documentService = {
  // Get all documents
  async getDocuments(params = {}) {
    const { skip = 0, limit = 100, type, search } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('skip', skip);
    queryParams.append('limit', limit);
    if (type) queryParams.append('type', type);
    if (search) queryParams.append('search', search);
    
    const response = await api.get(`/api/v1/documents?${queryParams.toString()}`);
    return response.data;
  },

  // Get single document
  async getDocument(documentId) {
    const response = await api.get(`/api/v1/documents/${documentId}`);
    return response.data;
  },

  // Upload document
  async uploadDocument(file, metadata = {}) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', metadata.title || file.name);
    formData.append('type', metadata.type || 'contract');
    if (metadata.case_id) formData.append('case_id', metadata.case_id);
    
    const response = await api.post('/api/v1/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: metadata.onProgress,
    });
    return response.data;
  },

  // Delete document
  async deleteDocument(documentId) {
    const response = await api.delete(`/api/v1/documents/${documentId}`);
    return response.data;
  },

  // Analyze document
  async analyzeDocument(documentId) {
    const response = await api.post(`/api/v1/documents/${documentId}/analyze`);
    return response.data;
  },

  // Get document analysis
  async getDocumentAnalysis(documentId) {
    const response = await api.get(`/api/v1/documents/${documentId}/analysis`);
    return response.data;
  },

  // Download document
  async downloadDocument(documentId) {
    const response = await api.get(`/api/v1/documents/${documentId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Share document
  async shareDocument(documentId, email) {
    const response = await api.post(`/api/v1/documents/${documentId}/share`, {
      email,
    });
    return response.data;
  },
};

export default documentService;
