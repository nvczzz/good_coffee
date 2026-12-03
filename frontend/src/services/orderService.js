import api from './api.js';

export const orderService = {
  /**
   * Submit a new order to backend API
   * @param {Object} orderData - { customer_name, customer_phone, customer_address, note, items }
   */
  async createOrder(orderData) {
    return await api.post('/orders', orderData);
  },

  /**
   * Fetch current user's order history
   */
  async getMyOrders() {
    return await api.get('/orders');
  },

  /**
   * Fetch single order detail by ID
   * @param {number|string} orderId
   */
  async getOrderById(orderId) {
    return await api.get(`/orders/${orderId}`);
  },

  /**
   * Alias for getOrderById — preferred in pages
   * @param {number|string} orderId
   */
  async getOrder(orderId) {
    return await api.get(`/orders/${orderId}`);
  },

  /**
   * Cancel an order (Allowed for PENDING and CONFIRMED orders)
   * @param {number|string} orderId
   */
  async cancelOrder(orderId) {
    return await api.post(`/orders/${orderId}/cancel`);
  },

  /**
   * List available promo codes
   */
  async getPromos() {
    return await api.get('/promos');
  },

  /**
   * Validate a promo code against current subtotal
   */
  async validatePromo(code, subtotal) {
    return await api.post('/promos/validate', { code, subtotal });
  },
};

export default orderService;
