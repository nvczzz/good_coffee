import api from './api.js';

export const productService = {
  /**
   * Fetch paginated list of products from backend
   * @param {Object} params - { page, limit, search, category_id, status }
   */
  async getProducts(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.append('page', params.page);
    if (params.limit) searchParams.append('limit', params.limit);
    if (params.search) searchParams.append('search', params.search);
    if (params.category_id) searchParams.append('category_id', params.category_id);
    if (params.status) searchParams.append('status', params.status);

    const queryStr = searchParams.toString();
    const endpoint = queryStr ? `/products?${queryStr}` : '/products';
    return await api.get(endpoint);
  },

  /**
   * Fetch single product detail by ID
   * @param {string|number} id
   */
  async getProductById(id) {
    return await api.get(`/products/${id}`);
  },
};

export default productService;
