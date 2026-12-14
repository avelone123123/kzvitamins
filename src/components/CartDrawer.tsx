import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, MessageCircle, ShoppingBag, CreditCard, ArrowRight, Tag, Truck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatKzt } from '../lib/utils';
interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}
export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    getCartSubtotal,
    getCartDiscount,
    getCartTotal,
    appliedPromoCode,
    applyPromoCode,
    clearPromoCode,
    settings,
  } = useStore();
  const [promoInput, setPromoInput] = useState(appliedPromoCode);
  const [promoStatus, setPromoStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const subtotal = getCartSubtotal();
  const discount = getCartDiscount();
  const afterDiscount = Math.max(0, subtotal - discount);
  const threshold = settings.freeDeliveryThreshold;
  const remaining = Math.max(0, threshold - afterDiscount);
  const progress = threshold > 0 ? Math.min(100, Math.round((afterDiscount / threshold) * 100)) : 100;
  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoStatus({ ok: res.ok, text: res.message });
  };
  const handleCheckoutWA = () => {
    if (cart.length === 0) return;
    const itemsList = cart
      .map(
        (item) =>
          `• ${item.product.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} x${item.quantity} = ${formatKzt(item.unitPrice * item.quantity)}`,
      )
      .join('\n');
    const promoLine = appliedPromoCode ? `\nПромокод: ${appliedPromoCode} (-${formatKzt(discount)})` : '';
    const text = `Здравствуйте! Хочу заказать:\n\n${itemsList}${promoLine}\n\nИтого: ${formatKzt(getCartTotal())}`;
    const url = `https://wa.me/${settings.whatsappPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  return (
    <>
      <div
        className={`overlay-backdrop z-[90] ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 right-0 z-[95] h-full h-dvh w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-[var(--color-border)]">
          <h2 className="text-xl font-bold flex items-center gap-2 text-[var(--color-ink)]">
            <ShoppingBag className="w-5 h-5 text-[var(--color-accent)]" />
            Корзина
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[var(--color-muted)] hover:bg-[#f5f5f4] hover:text-[var(--color-ink)] rounded-xl transition-colors"
            aria-label="Закрыть корзину"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {cart.length > 0 && threshold > 0 && (
          <div className="px-5 py-3 bg-[#f7f8f6] border-b border-[var(--color-border)]">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-ink)] mb-1.5">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[var(--color-accent)]" />
                {remaining > 0
                  ? `До бесплатной доставки: ${formatKzt(remaining)}`
                  : 'Бесплатная доставка активирована'}
              </span>
              <span className="price text-[var(--color-accent)]">{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#e5e7eb] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--color-accent)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-[var(--color-muted)] gap-4 py-12">
              <div className="w-16 h-16 rounded-full bg-[#f5f5f4] flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-[#d6d3d1]" />
              </div>
              <p className="text-lg font-medium text-[var(--color-ink)]">Корзина пуста</p>
              <p className="text-sm text-center max-w-xs">
                Добавьте товары из каталога. В декабре действует скидка 10% по промокоду DEC10.
              </p>
              <Link to="/catalog" onClick={onClose} className="btn btn-primary">
                Перейти в каталог
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="bg-white border border-[var(--color-border)] rounded-2xl p-3 flex gap-3 shadow-sm"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#f5f5f4] shrink-0">
                  {item.product.imageUrl ? (
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-xs">
                      Нет фото
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[var(--color-ink)] truncate">
                      {item.product.name}
                    </h3>
                    {item.variantLabel && (
                      <p className="text-xs text-[var(--color-muted)] truncate">{item.variantLabel}</p>
                    )}
                    <p className="price text-[var(--color-muted)] text-xs mt-0.5">
                      {formatKzt(item.unitPrice)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 bg-[#f5f5f4] rounded-lg p-1">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-[var(--color-ink)]"
                        aria-label="Уменьшить количество"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-bold w-6 text-center text-[var(--color-ink)]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-[var(--color-ink)]"
                        aria-label="Увеличить количество"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="price text-sm text-[var(--color-ink)]">
                        {formatKzt(item.unitPrice * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="p-1.5 text-[var(--color-muted)] hover:bg-[#fef2f2] hover:text-[var(--color-danger)] rounded-lg transition-colors"
                        aria-label="Удалить товар"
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
          <div className="p-5 border-t border-[var(--color-border)] bg-[#fafaf9] space-y-3">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Промокод (DEC10)"
                  className="input-field !pl-9 !py-2 !min-h-[42px] text-sm uppercase"
                />
              </div>
              {appliedPromoCode ? (
                <button
                  type="button"
                  onClick={() => {
                    clearPromoCode();
                    setPromoInput('');
                    setPromoStatus(null);
                  }}
                  className="btn btn-secondary px-3 !min-h-[42px] text-xs"
                >
                  Сбросить
                </button>
              ) : (
                <button type="submit" className="btn btn-soft px-4 !min-h-[42px] text-xs">
                  Применить
                </button>
              )}
            </form>
            {promoStatus && (
              <p className={`text-xs font-medium ${promoStatus.ok ? 'text-emerald-700' : 'text-[var(--color-danger)]'}`}>
                {promoStatus.text}
              </p>
            )}
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[var(--color-muted)]">
                <span>Товары</span>
                <span className="price">{formatKzt(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Скидка ({appliedPromoCode})</span>
                  <span className="price">-{formatKzt(discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-end pt-1">
                <span className="text-[var(--color-ink)] font-semibold">Итого без доставки</span>
                <span className="price text-2xl text-[var(--color-ink)]">{formatKzt(afterDiscount)}</span>
              </div>
            </div>
            <div className="space-y-2 pt-1">
              <Link
                to="/checkout"
                onClick={onClose}
                className="btn btn-primary w-full py-3.5 text-base"
              >
                Оформить заказ
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button type="button" onClick={handleCheckoutWA} className="btn btn-whatsapp w-full py-3">
                <MessageCircle className="w-4 h-4" />
                Оформить через WhatsApp
              </button>
              {settings.donationAlertsUrl && (
                <button
                  type="button"
                  onClick={() => window.open(settings.donationAlertsUrl, '_blank')}
                  className="btn btn-donate w-full py-3"
                >
                  <CreditCard className="w-4 h-4" />
                  Оплатить онлайн (Карта/Crypto)
                </button>
              )}
            </div>
            <button type="button" onClick={clearCart} className="btn btn-ghost w-full text-xs">
              Очистить корзину
            </button>
          </div>
        )}
      </div>
    </>
  );
}
