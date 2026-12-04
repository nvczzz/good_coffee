import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import cartService from '../services/cartService.js';
import orderService from '../services/orderService.js';

const CartContext = createContext(null);
const LOCAL_STORAGE_KEY = 'cafe_cart';
const PROMO_STORAGE_KEY = 'cafe_promo';

// Tính số tiền giảm giá dựa trên mã khuyến mãi và tạm tính hiện tại
function computePromoDiscount(promo, currentSubtotal) {
  if (!promo || currentSubtotal <= 0) return 0;
  const minSub = Number(promo.min_subtotal || 0);
  if (currentSubtotal < minSub) return 0;

  if (promo.type === 'percent') {
    const raw = Math.round((currentSubtotal * Number(promo.value || 0)) / 100);
    const maxDisc = Number(promo.max_discount || raw);
    return Math.min(raw, maxDisc, currentSubtotal);
  }
  return Math.min(Number(promo.value || promo.discount_amount || 0), currentSubtotal);
}

// Provider quản lý giỏ hàng (đồng bộ backend khi đã đăng nhập hoặc localStorage khi là khách)
export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);
  const [appliedPromo, setAppliedPromo] = useState(() => {
    try {
      const saved = localStorage.getItem(PROMO_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Helper for guest local storage
  const getLocalItems = () => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveLocalItems = (newItems) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newItems));
    } catch (e) {
      console.error("Local storage error:", e);
    }
  };

  // Show toast notification
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Load cart data (from Backend if authenticated, or localStorage if guest)
  const fetchCart = useCallback(async () => {
    setLoading(true);

    if (isAuthenticated) {
      // First check if there are guest items in localStorage to merge
      const guestItems = getLocalItems();
      if (guestItems.length > 0) {
        await Promise.all(
          guestItems.map((gItem) => cartService.addItem(gItem.product_id, gItem.quantity))
        );
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      }

      const res = await cartService.getCart();
      if (res.success && res.data && res.data.items) {
        setItems(res.data.items);
      } else {
        setItems([]);
      }
    } else {
      // Guest user
      setItems(getLocalItems());
    }

    setLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Add product to cart
  const addToCart = async (product, addQty = 1) => {
    const qty = Math.max(1, Number(addQty) || 1);

    if (isAuthenticated) {
      const res = await cartService.addItem(product.id, qty);
      if (res.success && res.data) {
        if (res.data.cart && res.data.cart.items) {
          setItems(res.data.cart.items);
        } else {
          await fetchCart();
        }
        showToast(`Đã thêm ${qty} x "${product.name}" vào giỏ hàng!`);
      }
    } else {
      // Local state for guest
      const current = getLocalItems();
      const existingIdx = current.findIndex(i => String(i.product_id) === String(product.id));

      let updated;
      if (existingIdx >= 0) {
        updated = [...current];
        updated[existingIdx].quantity += qty;
        updated[existingIdx].subtotal = Number(product.price) * updated[existingIdx].quantity;
      } else {
        const newItem = {
          id: `local_${product.id}`,
          product_id: product.id,
          product: product,
          quantity: qty,
          subtotal: Number(product.price) * qty
        };
        updated = [...current, newItem];
      }

      saveLocalItems(updated);
      setItems(updated);
      showToast(`Đã thêm ${qty} x "${product.name}" vào giỏ hàng!`);
    }
  };

  // Update item quantity
  const updateQuantity = async (itemIdOrProductId, newQty) => {
    const targetQty = Math.max(0, Number(newQty));

    if (isAuthenticated) {
      // Search for item
      const item = items.find(i => String(i.id) === String(itemIdOrProductId) || String(i.product_id) === String(itemIdOrProductId));
      if (!item) return;

      const res = await cartService.updateItemQuantity(item.id, targetQty);
      if (res.success && res.data && res.data.cart) {
        setItems(res.data.cart.items || []);
      }
    } else {
      let updated = getLocalItems();
      if (targetQty === 0) {
        updated = updated.filter(i => String(i.id) !== String(itemIdOrProductId) && String(i.product_id) !== String(itemIdOrProductId));
      } else {
        updated = updated.map(i => {
          if (String(i.id) === String(itemIdOrProductId) || String(i.product_id) === String(itemIdOrProductId)) {
            const updatedQty = targetQty;
            return {
              ...i,
              quantity: updatedQty,
              subtotal: Number(i.product.price) * updatedQty
            };
          }
          return i;
        });
      }
      saveLocalItems(updated);
      setItems(updated);
    }
  };

  // Remove item
  const removeFromCart = async (itemIdOrProductId) => {
    await updateQuantity(itemIdOrProductId, 0);
    showToast("Đã xóa sản phẩm khỏi giỏ hàng.");
  };

  // Clear cart
  const clearCart = async () => {
    if (isAuthenticated) {
      await Promise.all(items.map((item) => cartService.removeItem(item.id)));
      setItems([]);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setItems([]);
    }
    localStorage.removeItem(PROMO_STORAGE_KEY);
    setAppliedPromo(null);
  };

  // Calculated totals
  const cartCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);
  const discountAmount = computePromoDiscount(appliedPromo, subtotal);
  const finalTotal = Math.max(0, subtotal - discountAmount);

  // Kiểm tra và áp dụng mã khuyến mãi qua API
  const applyPromo = async (rawCode) => {
    const code = (rawCode || '').trim();
    if (!code) {
      return { success: false, message: 'Vui lòng nhập mã giảm giá.' };
    }
    const res = await orderService.validatePromo(code, subtotal);
    if (res.success && res.data) {
      setAppliedPromo(res.data);
      try {
        localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(res.data));
      } catch {
        // ignore storage errors
      }
      return { success: true, data: res.data, message: res.message || `Đã áp dụng mã ${res.data.code}.` };
    }
    return {
      success: false,
      message: res.error?.message || 'Mã khuyến mãi không hợp lệ.',
    };
  };

  // Xóa mã khuyến mãi đang áp dụng khỏi state và localStorage
  const removePromo = () => {
    setAppliedPromo(null);
    localStorage.removeItem(PROMO_STORAGE_KEY);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        subtotal,
        discountAmount,
        finalTotal,
        appliedPromo,
        applyPromo,
        removePromo,
        loading,
        toastMessage,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Hook truy cập nhanh state và các hàm thao tác giỏ hàng
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
