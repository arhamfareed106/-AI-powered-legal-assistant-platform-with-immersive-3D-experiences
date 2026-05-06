import api from './api';

export const caseService = {
  // Create case
  create: async (token, caseData) => {
    const response = await api.post('/api/v1/cases', caseData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get all cases
  getAll: async (token, { status, page, limit }) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);

    const response = await api.get(`/api/v1/cases?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get single case
  get: async (token, caseId) => {
    const response = await api.get(`/api/v1/cases/${caseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Update case
  update: async (token, caseId, data) => {
    const response = await api.put(`/api/v1/cases/${caseId}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Delete case
  delete: async (token, caseId) => {
    const response = await api.delete(`/api/v1/cases/${caseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Get case timeline
  getTimeline: async (token, caseId) => {
    const response = await api.get(`/api/v1/cases/${caseId}/timeline`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Add evidence
  addEvidence: async (token, caseId, evidenceData) => {
    const response = await api.post(
      `/api/v1/cases/${caseId}/evidence`,
      evidenceData,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Get prediction
  getPrediction: async (token, caseId) => {
    const response = await api.post(
      `/api/v1/cases/${caseId}/predict`,
      null,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  },

  // Get statistics
  getStatistics: async (token) => {
    const response = await api.get('/api/v1/cases/statistics', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
};
