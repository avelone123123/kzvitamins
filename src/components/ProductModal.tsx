import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { X, ShoppingCart, Send, Zap, ExternalLink, Bell, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatKzt, formatPhoneInput } from '../lib/utils';
import QuickBuyModal from './QuickBuyModal';
interface ProductModalProps {
  product: Product;
  onClose: () => void;
}
export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { addToCart, settings, submitStockAlert } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id || '');
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [quickBuyOpen, setQuickBuyOpen] = useState(false);
  const [restockContact, setRestockContact] = useState('');
  const [restockSent, setRestockSent] = useState(false);
  const photos = product.images.length > 0 ? product.images : product.imageUrl ? [product.imageUrl] : [];
  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const isOut = product.stockStatus === 'out_of_stock';
  const handleAskTelegram = () => {
    const label = activeVariant ? ` (${activeVariant.label})` : '';
    const text = `Здравствуйте! Хочу заказать: ${product.name}${label} за ${formatKzt(displayPrice)}.`;
    window.open(`https://t.me/${settings.telegramUsername}?text=${encodeURIComponent(text)}`, '_blank');
  };
  const handleAddToCart = () => {
    addToCart(product, activeVariant);
    onClose();
  };
  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockContact.trim()) return;
    const ok = await submitStockAlert({
      productId: product.id,
      productName: product.name,
      contact: restockContact.trim(),
      kind: 'restock',
    });
    if (ok) setRestockSent(true);
  };
  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4" onClick={onClose}>
        <div className="overlay-backdrop" />
        <div
          className="relative bg-white w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-[var(--radius-card)] shadow-[var(--shadow-elevated)] animate-scale-in custom-scrollbar sm:max-h-[90vh] sm:rounded-[var(--radius-card)]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-all"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="relative w-full aspect-square sm:aspect-[4/3] bg-[#f5f5f4] overflow-hidden rounded-t-[var(--radius-card)]">
            {photos[activePhotoIndex] ? (
              <img src={photos[activePhotoIndex]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-lg">Нет фото</div>
            )}
            <div className="absolute top-4 left-4 flex gap-2">
              {product.category && <span className="tag tag-accent">{product.category}</span>}
              {product.brand && <span className="tag tag-neutral">{product.brand}</span>}
            </div>
          </div>
          {photos.length > 1 && (
            <div className="flex gap-2 px-6 pt-3 overflow-x-auto">
              {photos.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 ${
                    idx === activePhotoIndex ? 'border-[var(--color-accent)]' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={src} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className={`tag ${
                  product.stockStatus === 'in_stock'
                    ? 'bg-emerald-50 text-emerald-700'
                    : product.stockStatus === 'on_order'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-zinc-100 text-zinc-700'
                }`}
              >
                {product.stockStatus === 'in_stock'
                  ? 'В наличии'
                  : product.stockStatus === 'on_order'
                    ? 'Под заказ'
                    : 'Нет в наличии'}
              </span>
              {product.packing && <span className="text-xs font-semibold text-[var(--color-muted)]">{product.packing}</span>}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[var(--color-ink)] leading-tight">{product.name}</h2>
              <p className="mt-2 text-[var(--color-muted)] text-sm sm:text-base leading-relaxed">{product.description}</p>
            </div>
            {product.variants.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-2">
                  Выберите вариант / фасовку
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
                        activeVariant?.id === v.id
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                          : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-zinc-400'
                      }`}
                    >
                      {v.label} — {formatKzt(v.price)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-baseline gap-3">
              <div className="price text-3xl text-[var(--color-ink)]">{formatKzt(displayPrice)}</div>
              {product.oldPrice && product.oldPrice > displayPrice && (
                <div className="price text-base text-[var(--color-muted)] line-through">{formatKzt(product.oldPrice)}</div>
              )}
            </div>
            {isOut ? (
              restockSent ? (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-semibold">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  Заявка принята! Как только препарат поступит, мы отправим уведомление на ваш контакт.
                </div>
              ) : (
                <form onSubmit={handleRestock} className="space-y-2.5 bg-[#f7f8f6] p-4 rounded-xl border border-[var(--color-border)]">
                  <p className="text-sm font-semibold text-[var(--color-ink)] flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-[var(--color-accent)]" />
                    Уведомить о поступлении
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    Оставьте Email или Telegram — менеджер и система уведомлений сообщат о появлении товара.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={restockContact}
                      onChange={(e) => {
                        const v = e.target.value;
                        setRestockContact(v.startsWith('+') || /^\d/.test(v) ? formatPhoneInput(v) : v);
                      }}
                      placeholder="Email или Telegram @username"
                      className="input-field"
                      required
                    />
                    <button type="submit" className="btn btn-primary shrink-0">
                      Уведомить
                    </button>
                  </div>
                </form>
              )
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button type="button" onClick={handleAddToCart} className="btn btn-primary w-full py-3.5 text-base">
                    <ShoppingCart className="w-5 h-5" />
                    В корзину
                  </button>
                  <button type="button" onClick={() => setQuickBuyOpen(true)} className="btn btn-soft w-full py-3.5 text-base">
                    <Zap className="w-5 h-5" />
                    Купить в 1 клик
                  </button>
                </div>
                <button type="button" onClick={handleAskTelegram} className="btn btn-telegram w-full py-3">
                  <Send className="w-4 h-4" />
                  Написать в Telegram
                </button>
                {settings.donationAlertsUrl && (
                  <button
                    type="button"
                    onClick={() => window.open(settings.donationAlertsUrl, '_blank')}
                    className="btn btn-donate w-full py-3"
                  >
                    Оплатить онлайн (Карта/Crypto)
                  </button>
                )}
              </div>
            )}
            <div className="pt-2 border-t border-[var(--color-border)] flex justify-end">
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] hover:underline"
              >
                Открыть полную страницу товара (состав, приём, отзывы)
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <QuickBuyModal
        isOpen={quickBuyOpen}
        onClose={() => setQuickBuyOpen(false)}
        item={{
          id: product.id,
          name: product.name,
          variantLabel: activeVariant?.label || product.packing,
          price: displayPrice,
        }}
      />
    </>
  );
}