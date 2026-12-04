import api from './api.js';

// Service gọi API sản phẩm và đánh giá/bình luận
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
    if (params.min_price !== undefined && params.min_price !== '') {
      searchParams.append('min_price', params.min_price);
    }
    if (params.max_price !== undefined && params.max_price !== '') {
      searchParams.append('max_price', params.max_price);
    }
    if (params.is_bestseller) searchParams.append('is_bestseller', 'true');
    if (params.is_new) searchParams.append('is_new', 'true');
    if (params.on_sale) searchParams.append('on_sale', 'true');
    if (params.sort && params.sort !== 'default') searchParams.append('sort', params.sort);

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

  /**
   * Fetch product reviews & real-time summary
   * @param {string|number} productId
   * @param {Object} params - { sort, rating }
   */
  async getProductReviews(productId, params = {}) {
    const searchParams = new URLSearchParams();
    if (params.sort) searchParams.append('sort', params.sort);
    if (params.rating) searchParams.append('rating', params.rating);
    const qs = searchParams.toString();
    return await api.get(`/products/${productId}/reviews${qs ? `?${qs}` : ''}`);
  },

  /**
   * Submit a new review for a product
   * @param {string|number} productId
   * @param {Object} payload
   */
  async createProductReview(productId, payload) {
    return await api.post(`/products/${productId}/reviews`, payload);
  },

  /**
   * Submit a reply to an existing product review
   * @param {string|number} productId
   * @param {string|number} reviewId
   * @param {Object} payload
   */
  async createReviewReply(productId, reviewId, payload) {
    return await api.post(`/products/${productId}/reviews/${reviewId}/replies`, payload);
  },
};

export default productService;
