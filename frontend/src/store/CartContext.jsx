import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import cartService from '../services/cartService.js';

const CartContext = createContext(null);
const LOCAL_STORAGE_KEY = 'cafe_cart';

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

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
        for (const gItem of guestItems) {
          await cartService.addItem(gItem.product_id, gItem.quantity);
        }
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
      for (const item of items) {
        await cartService.removeItem(item.id);
      }
      setItems([]);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setItems([]);
    }
  };

  // Calculated totals
  const cartCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        subtotal,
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

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
