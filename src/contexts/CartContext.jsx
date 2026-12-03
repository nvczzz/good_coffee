import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const CART_STORAGE_KEY = 'coffee_shop_cart_v1';

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to persist cart:', e);
    }
  }, [cart]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  /**
   * item structure:
   * {
   *   product_id,
   *   name,
   *   price, // base product price
   *   image_url,
   *   size: 'S' | 'M' | 'L',
   *   size_price_adjustment: 0 | 5000 | 10000,
   *   toppings: [{ name, price }],
   *   quantity: number,
   *   unit_price: calculated price per item unit
   * }
   */
  const addToCart = (product, size = 'M', sizeAdjustment = 5000, toppings = [], quantity = 1) => {
    const toppingsCost = toppings.reduce((sum, t) => sum + Number(t.price || 0), 0);
    const unitPrice = Number(product.price) + sizeAdjustment + toppingsCost;

    // Create unique key for item customization variant
    const toppingIds = toppings.map((t) => t.name).sort().join(',');
    const cartItemId = `${product.id}_${size}_${toppingIds}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.cartItemId === cartItemId);

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [
          ...prevCart,
          {
            cartItemId,
            product_id: product.id,
            name: product.name,
            image_url: product.image_url,
            size,
            sizeAdjustment,
            toppings,
            unit_price: unitPrice,
            quantity,
          },
        ];
      }
    });

    showToast(`Đã thêm "${product.name}" (${size}) vào giỏ hàng!`);
  };

  const updateQuantity = (cartItemId, delta) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.cartItemId === cartItemId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      });
    });
  };

  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
    showToast('Đã xóa món khỏi giỏ hàng.');
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce((total, item) => total + item.unit_price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
