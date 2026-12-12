// Real Consultation Service
import api from './api';

export const consultationService = {
  async getConsultations(params = {}) {
    const { skip = 0, limit = 100, status } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('skip', skip);
    queryParams.append('limit', limit);
    if (status) queryParams.append('status', status);
    
    const response = await api.get(`/api/v1/consultations?${queryParams.toString()}`);
    return response.data;
  },

  async getConsultation(consultationId) {
    const response = await api.get(`/api/v1/consultations/${consultationId}`);
    return response.data;
  },

  async scheduleConsultation(data) {
    const response = await api.post('/api/v1/consultations', {
      scheduled_at: data.scheduledAt,
      duration_minutes: data.duration,
      consultation_type: data.type,
      notes: data.notes,
    });
    return response.data;
  },

  async updateConsultation(consultationId, updates) {
    const response = await api.put(`/api/v1/consultations/${consultationId}`, updates);
    return response.data;
  },

  async cancelConsultation(consultationId) {
    const response = await api.patch(`/api/v1/consultations/${consultationId}`, {
      status: 'cancelled',
    });
    return response.data;
  },
};

export default consultationService;
