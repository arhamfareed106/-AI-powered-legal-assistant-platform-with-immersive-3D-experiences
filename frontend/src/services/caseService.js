// Real Case Service - Replaces mock implementation
import api from './api';

export const caseService = {
  // Get all cases for current user
  async getCases(params = {}) {
    const { skip = 0, limit = 100, status, search } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('skip', skip);
    queryParams.append('limit', limit);
    if (status) queryParams.append('status', status);
    if (search) queryParams.append('search', search);
    
    const response = await api.get(`/api/v1/cases?${queryParams.toString()}`);
    return response.data;
  },

  // Get single case
  async getCase(caseId) {
    const response = await api.get(`/api/v1/cases/${caseId}`);
    return response.data;
  },

  // Create new case
  async createCase(caseData) {
    const response = await api.post('/api/v1/cases', {
      title: caseData.title,
      case_number: caseData.caseNumber,
      court: caseData.court,
      judge: caseData.judge,
      status: caseData.status || 'pending',
      filing_date: caseData.filingDate,
      next_hearing: caseData.nextHearing,
      jurisdiction: caseData.jurisdiction,
      practice_area: caseData.practiceArea,
      metadata_: caseData.metadata || {},
    });
    return response.data;
  },

  // Update case
  async updateCase(caseId, updates) {
    const response = await api.put(`/api/v1/cases/${caseId}`, updates);
    return response.data;
  },

  // Delete case
  async deleteCase(caseId) {
    const response = await api.delete(`/api/v1/cases/${caseId}`);
    return response.data;
  },

  // Get case timeline
  async getCaseTimeline(caseId) {
    const response = await api.get(`/api/v1/cases/${caseId}/timeline`);
    return response.data;
  },

  // Add case note
  async addCaseNote(caseId, note) {
    const response = await api.post(`/api/v1/cases/${caseId}/notes`, { note });
    return response.data;
  },

  // Get case documents
  async getCaseDocuments(caseId) {
    const response = await api.get(`/api/v1/cases/${caseId}/documents`);
    return response.data;
  },

  // Associate document with case
  async associateDocument(caseId, documentId) {
    const response = await api.post(`/api/v1/cases/${caseId}/documents`, {
      document_id: documentId,
    });
    return response.data;
  },
};

export default caseService;
