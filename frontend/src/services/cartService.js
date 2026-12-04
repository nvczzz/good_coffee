import api from './api.js';

// Service gọi API giỏ hàng cho người dùng đã đăng nhập
export const cartService = {
  /**
   * Fetch current user cart from backend REST API
   */
  async getCart() {
    return await api.get('/cart');
  },

  /**
   * Add item to backend cart
   * @param {number|string} productId
   * @param {number} quantity
   */
  async addItem(productId, quantity = 1) {
    return await api.post('/cart/items', {
      product_id: Number(productId),
      quantity: Number(quantity),
    });
  },

  /**
   * Update cart item quantity
   * @param {number|string} itemId
   * @param {number} quantity
   */
  async updateItemQuantity(itemId, quantity) {
    return await api.patch(`/cart/items/${itemId}`, {
      quantity: Number(quantity),
    });
  },

  /**
   * Remove item from backend cart
   * @param {number|string} itemId
   */
  async removeItem(itemId) {
    return await api.delete(`/cart/items/${itemId}`);
  },
};

export default cartService;
