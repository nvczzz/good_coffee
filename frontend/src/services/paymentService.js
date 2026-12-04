import api from './api.js';

// Service gọi API tạo và xử lý thanh toán đơn hàng
export const paymentService = {
  /**
   * Create or initialize a payment for an order
   * @param {Object} data - { order_id: number, method: 'COD' | 'BANK_TRANSFER' | 'ONLINE' }
   */
  async createPayment(data) {
    return await api.post('/payments', data);
  },

  /**
   * Fetch all payments related to a specific order
   * @param {number|string} orderId
   */
  async getOrderPayments(orderId) {
    return await api.get(`/orders/${orderId}/payments`);
  },

  /**
   * Process / Simulate payment state transition (PAY, FAIL, CANCEL)
   * @param {number|string} paymentId
   * @param {Object} data - { action: 'PAY' | 'FAIL' | 'CANCEL', transaction_reference?: string }
   */
  async processPayment(paymentId, data) {
    return await api.post(`/payments/${paymentId}/process`, data);
  },
};

export default paymentService;
