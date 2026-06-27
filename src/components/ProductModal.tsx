import type { Product } from '../types';
import { X, ShoppingCart, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
interface ProductModalProps {
  product: Product;
  onClose: () => void;
}
export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { addToCart } = useStore();
  const handleBuyNow = () => {
    const text = `Здравствуйте! Хочу купить: ${product.name} за ${product.price} тг.`;
    const url = `https://wa.me/77479513923?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  const handleAddToCart = () => {
    addToCart(product);
    onClose();
  };
  const { settings } = useStore();
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div className="overlay-backdrop" />
      <div
        className="relative bg-white w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-[var(--radius-card)] shadow-[var(--shadow-elevated)] animate-scale-in custom-scrollbar sm:max-h-[90vh] sm:rounded-[var(--radius-card)]"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[#d6d3d1] transition-all"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="relative w-full aspect-[4/3] bg-[#f5f5f4] overflow-hidden rounded-t-[var(--radius-card)]">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-lg">Нет фото</div>
          )}
          {product.category && (
            <div className="absolute top-4 left-4">
              <span className="tag tag-accent">{product.category}</span>
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] leading-tight">{product.name}</h2>
            <p className="mt-3 text-[var(--color-muted)] text-base leading-relaxed">{product.description}</p>
          </div>
          <div className="price text-3xl text-[var(--color-ink)]">{product.price.toLocaleString()} ₸</div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleAddToCart}
                className="btn btn-primary flex-1 py-3.5 text-base"
              >
                <ShoppingCart className="w-5 h-5" />
                В корзину
              </button>
              <button
                onClick={handleBuyNow}
                className="btn btn-whatsapp flex-1 py-3.5 text-base"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </button>
            </div>
            {settings.donationAlertsUrl && (
              <button
                onClick={() => window.open(settings.donationAlertsUrl, '_blank')}
                className="btn btn-donate w-full py-3.5 text-base"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-credit-card"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                Оплатить онлайн (Карта/Crypto)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
