import api from './api.js';

// Service gọi API quản trị (thống kê, danh mục, sản phẩm, đơn hàng)
export const adminService = {
  /**
   * Fetch overview stats (Total revenue, order counts, product counts)
   */
  async getStats() {
    return await api.get('/admin/stats');
  },

  /**
   * Categories CRUD
   */
  async getCategories(params = { status: 'ALL' }) {
    return await api.get('/categories', { params });
  },

  async createCategory(data) {
    return await api.post('/admin/categories', data);
  },

  async updateCategory(id, data) {
    return await api.patch(`/admin/categories/${id}`, data);
  },

  async deleteCategory(id) {
    return await api.delete(`/admin/categories/${id}`);
  },

  /**
   * Products CRUD
   */
  async getProducts(params = { status: 'ALL', limit: 50 }) {
    return await api.get('/products', { params });
  },

  async createProduct(data) {
    return await api.post('/admin/products', data);
  },

  async updateProduct(id, data) {
    return await api.patch(`/admin/products/${id}`, data);
  },

  async deleteProduct(id) {
    return await api.delete(`/admin/products/${id}`);
  },

  /**
   * Orders Management
   */
  async getOrders(params = { limit: 50 }) {
    return await api.get('/admin/orders', { params });
  },

  async updateOrderStatus(id, status) {
    return await api.patch(`/admin/orders/${id}/status`, { status });
  },
};

export default adminService;
