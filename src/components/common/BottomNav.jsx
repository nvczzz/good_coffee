import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Coffee, ShoppingBag, Clock, User } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';

export const BottomNav = () => {
  const { cartCount } = useCart();
  const { isAdmin } = useAuth();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-[#E8E0D7] shadow-lg px-2 py-1">
      <div className="grid grid-cols-5 items-center">
        {/* 1. Home */}
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center min-h-[48px] py-1 rounded-xl transition-colors ${
              isActive ? 'text-[#6F4E37] font-bold' : 'text-[#806F63] hover:text-[#241A14]'
            }`
          }
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">Home</span>
        </NavLink>

        {/* 2. Menu */}
        <NavLink
          to="/menu"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center min-h-[48px] py-1 rounded-xl transition-colors ${
              isActive ? 'text-[#6F4E37] font-bold' : 'text-[#806F63] hover:text-[#241A14]'
            }`
          }
        >
          <Coffee className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">Menu</span>
        </NavLink>

        {/* 3. Cart */}
        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center min-h-[48px] py-1 rounded-xl transition-colors relative ${
              isActive ? 'text-[#6F4E37] font-bold' : 'text-[#806F63] hover:text-[#241A14]'
            }`
          }
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#6F4E37] text-white text-[10px] font-bold px-1 py-0.2 rounded-full min-w-4 text-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] leading-none">Cart</span>
        </NavLink>

        {/* 4. Orders */}
        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center min-h-[48px] py-1 rounded-xl transition-colors ${
              isActive ? 'text-[#6F4E37] font-bold' : 'text-[#806F63] hover:text-[#241A14]'
            }`
          }
        >
          <Clock className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">Orders</span>
        </NavLink>

        {/* 5. Account */}
        <NavLink
          to={isAdmin ? '/admin' : '/admin/login'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center min-h-[48px] py-1 rounded-xl transition-colors ${
              isActive ? 'text-[#6F4E37] font-bold' : 'text-[#806F63] hover:text-[#241A14]'
            }`
          }
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-none">Account</span>
        </NavLink>
      </div>
    </nav>
  );
};
