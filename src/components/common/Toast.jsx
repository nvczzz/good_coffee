import React from 'react';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

export const Toast = () => {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-20 md:bottom-8 right-4 left-4 md:left-auto md:max-w-md z-50 animate-bounce transition-all">
      <div className="bg-[#4A3022] text-white px-4 py-3 rounded-2xl shadow-2xl border border-amber-950/40 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="flex-1 text-sm font-medium">
          {toastMessage}
        </div>
        <ShoppingBag className="w-4 h-4 text-amber-200 shrink-0 opacity-80" />
      </div>
    </div>
  );
};
