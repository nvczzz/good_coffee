import api from './api.js';

// Service gọi API lấy danh sách danh mục sản phẩm
export const categoryService = {
  /**
   * Fetch active categories list from backend
   * @param {Object} params - Optional query filters (e.g. { status: 'ACTIVE' })
   */
  async getCategories(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.status) searchParams.append('status', params.status);
    
    const queryStr = searchParams.toString();
    const endpoint = queryStr ? `/categories?${queryStr}` : '/categories';
    return await api.get(endpoint);
  },
};

export default categoryService;
