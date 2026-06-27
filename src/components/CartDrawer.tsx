import { X, Trash2, Plus, Minus, MessageCircle, ShoppingBag, CreditCard } from 'lucide-react';
import { useStore } from '../store/useStore';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, removeFromCart, updateCartQuantity, clearCart, getCartTotal, settings } = useStore();

  const handleCheckoutWA = () => {
    if (cart.length === 0) return;
    const itemsList = cart
      .map(item => `• ${item.product.name} x${item.quantity} = ${(item.product.price * item.quantity).toLocaleString()} тг`)
      .join('\n');
    const total = getCartTotal();
    const text = `Здравствуйте! Хочу заказать:\n\n${itemsList}\n\nИтого: ${total.toLocaleString()} тг`;
    const url = `https://wa.me/77479513923?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleCheckoutDonate = () => {
    if (cart.length === 0 || !settings.donationAlertsUrl) return;
    // We just redirect to DA. Ideally they mention what they buy in the comment.
    window.open(settings.donationAlertsUrl, '_blank');
  };

  return (
    <>
      <div
        className={`overlay-backdrop ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div className={`fixed top-0 right-0 z-[95] h-full h-dvh w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-spring pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-[var(--color-border)]">
          <h2 className="text-xl font-bold flex items-center gap-2 text-[var(--color-ink)]">
            <ShoppingBag className="w-5 h-5 text-[var(--color-accent)]" />
            Корзина
          </h2>
          <button onClick={onClose} className="p-2 text-[var(--color-muted)] hover:bg-[#f5f5f4] hover:text-[var(--color-ink)] rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-[var(--color-muted)] gap-4">
              <div className="w-16 h-16 rounded-full bg-[#f5f5f4] flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-[#d6d3d1]" />
              </div>
              <p className="text-lg font-medium text-[var(--color-ink)]">Корзина пуста</p>
              <p className="text-sm text-center">Добавьте товары из каталога</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="bg-white border border-[var(--color-border)] rounded-2xl p-3 flex gap-3 sm:gap-4 shadow-sm">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#f5f5f4] flex-shrink-0">
                  {item.product.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-xs">Нет фото</div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[var(--color-ink)] truncate">{item.product.name}</h3>
                    <p className="price text-[var(--color-muted)] text-xs mt-1">{item.product.price.toLocaleString()} ₸</p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 bg-[#f5f5f4] rounded-lg p-1">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center bg-white hover:bg-white/80 rounded shadow-sm transition-colors text-[var(--color-ink)]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-bold w-6 text-center text-[var(--color-ink)]">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center bg-white hover:bg-white/80 rounded shadow-sm transition-colors text-[var(--color-ink)]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className="price text-sm text-[var(--color-ink)]">{(item.product.price * item.quantity).toLocaleString()} ₸</span>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1.5 text-[var(--color-muted)] hover:bg-[#fef2f2] hover:text-[var(--color-danger)] rounded-lg transition-colors"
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
          <div className="p-5 sm:p-6 border-t border-[var(--color-border)] bg-[#fafaf9]">
            <div className="flex justify-between items-end mb-4">
              <span className="text-sm text-[var(--color-muted)] font-medium">Итого к оплате</span>
              <span className="price text-2xl text-[var(--color-ink)]">{getCartTotal().toLocaleString()} ₸</span>
            </div>
            
            <div className="space-y-2">
              <button
                onClick={handleCheckoutWA}
                className="btn btn-whatsapp w-full py-3"
              >
                <MessageCircle className="w-5 h-5" />
                Оформить через WhatsApp
              </button>
              
              {settings.donationAlertsUrl && (
                <button
                  onClick={handleCheckoutDonate}
                  className="btn btn-donate w-full py-3"
                >
                  <CreditCard className="w-5 h-5" />
                  Оплатить онлайн (Карта/Crypto)
                </button>
              )}
            </div>

            <button
              onClick={clearCart}
              className="btn btn-ghost w-full mt-3 text-sm"
            >
              Очистить корзину
            </button>
          </div>
        )}
      </div>
    </>
  );
}
