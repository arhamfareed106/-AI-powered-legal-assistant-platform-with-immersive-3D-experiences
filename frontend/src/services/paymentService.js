// Real Payment Service
import api from './api';

export const paymentService = {
  async getPayments(params = {}) {
    const { skip = 0, limit = 100 } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('skip', skip);
    queryParams.append('limit', limit);
    
    const response = await api.get(`/api/v1/payments?${queryParams.toString()}`);
    return response.data;
  },

  async getPayment(paymentId) {
    const response = await api.get(`/api/v1/payments/${paymentId}`);
    return response.data;
  },

  async createCheckoutSession(priceId, successUrl, cancelUrl) {
    const response = await api.post('/api/v1/payments/create-checkout-session', {
      price_id: priceId,
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
    return response.data;
  },

  async getSubscription() {
    const response = await api.get('/api/v1/payments/subscription');
    return response.data;
  },

  async cancelSubscription() {
    const response = await api.post('/api/v1/payments/cancel-subscription');
    return response.data;
  },

  async updatePaymentMethod(paymentMethodId) {
    const response = await api.post('/api/v1/payments/update-payment-method', {
      payment_method_id: paymentMethodId,
    });
    return response.data;
  },
};

export default paymentService;
