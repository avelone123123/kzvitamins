import { X, Trash2, Plus, Minus, MessageCircle, ShoppingBag } from 'lucide-react';
import { useStore } from '../store/useStore';
interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}
export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, removeFromCart, updateCartQuantity, clearCart, getCartTotal } = useStore();
  const handleCheckout = () => {
    if (cart.length === 0) return;
    const itemsList = cart
      .map(item => `• ${item.product.name} x${item.quantity} = ${(item.product.price * item.quantity).toLocaleString()} тг`)
      .join('\n');
    const total = getCartTotal();
    const text = `Здравствуйте! Хочу заказать:\n\n${itemsList}\n\nИтого: ${total.toLocaleString()} тг`;
    const url = `https://wa.me/77479513923?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  return (
    <>
      <div
        className={`fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div className={`fixed top-0 right-0 z-[95] h-full w-full max-w-md bg-neutral-950 border-l border-neutral-800 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Корзина
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-neutral-800 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-500 gap-4">
              <ShoppingBag className="w-16 h-16 text-neutral-700" />
              <p className="text-lg font-medium">Корзина пуста</p>
              <p className="text-sm text-center">Добавьте товары из каталога</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                  {item.product.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">Нет фото</div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm truncate">{item.product.name}</h3>
                    <p className="text-neutral-400 text-xs">{item.product.price.toLocaleString()} тг</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold">{(item.product.price * item.quantity).toLocaleString()} тг</span>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1.5 text-red-500 hover:bg-red-900/30 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {cart.length > 0 && (
          <div className="p-6 border-t border-neutral-800 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">Итого:</span>
              <span className="text-2xl font-black">{getCartTotal().toLocaleString()} тг</span>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Оформить через WhatsApp
            </button>
            <button
              onClick={clearCart}
              className="w-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 py-3 rounded-2xl font-medium transition-colors text-sm"
            >
              Очистить корзину
            </button>
          </div>
        )}
      </div>
    </>
  );
}
