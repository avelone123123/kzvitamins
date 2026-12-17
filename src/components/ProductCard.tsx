import { Link } from 'react-router-dom';
import { ShoppingCart, Check, Bell } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types';
import { useStore } from '../store/useStore';
import { formatKzt } from '../lib/utils';
interface ProductCardProps {
  product: Product;
  onQuickOpen?: (product: Product) => void;
  eager?: boolean;
}
export default function ProductCard({ product, onQuickOpen, eager }: ProductCardProps) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);
  const isOut = product.stockStatus === 'out_of_stock';
  const hasVariants = product.variants.length > 0;
  const displayPrice = hasVariants ? product.variants[0].price : product.price;
  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOut) {
      if (onQuickOpen) onQuickOpen(product);
      return;
    }
    if (hasVariants && onQuickOpen) {
      onQuickOpen(product);
      return;
    }
    addToCart(product, product.variants[0]);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };
  return (
    <div className={`surface-card overflow-hidden flex flex-col group ${isOut ? 'opacity-90' : ''}`}>
      <Link to={`/product/${product.slug}`} className="block relative aspect-square bg-[#f3f4f6] overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading={eager ? 'eager' : 'lazy'}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isOut ? 'grayscale-[25%]' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-sm">
            Нет фото
          </div>
        )}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {product.isHit && <span className="tag tag-promo">Хит</span>}
          {product.isNew && <span className="tag tag-accent">Новинка</span>}
          {product.oldPrice && product.oldPrice > displayPrice && (
            <span className="tag tag-gold">
              -{Math.round(((product.oldPrice - displayPrice) / product.oldPrice) * 100)}%
            </span>
          )}
        </div>
        {product.stockStatus !== 'in_stock' && (
          <div className="absolute bottom-2.5 left-2.5">
            <span
              className={`tag ${
                product.stockStatus === 'out_of_stock'
                  ? 'bg-slate-800/85 text-white'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {product.stockStatus === 'out_of_stock' ? 'Нет в наличии' : 'Под заказ'}
            </span>
          </div>
        )}
      </Link>
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] mb-1">
          <span className="truncate">{product.brand || product.category || 'KZVitamins'}</span>
          {product.packing && <span className="shrink-0">{product.packing}</span>}
        </div>
        <Link
          to={`/product/${product.slug}`}
          className="text-sm sm:text-base font-bold text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors line-clamp-2 leading-snug mb-2"
        >
          {product.name}
        </Link>
        <div className="mt-auto pt-2 flex flex-col gap-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="price text-lg sm:text-xl text-[var(--color-ink)]">
              {formatKzt(displayPrice)}
            </span>
            {product.oldPrice && product.oldPrice > displayPrice && (
              <span className="price text-xs text-[var(--color-muted)] line-through">
                {formatKzt(product.oldPrice)}
              </span>
            )}
          </div>
          {isOut ? (
            onQuickOpen ? (
              <button
                type="button"
                onClick={handleAdd}
                className="btn btn-secondary w-full py-2.5 px-3 text-xs sm:text-sm rounded-full"
              >
                <Bell className="w-4 h-4 text-[var(--color-accent)]" />
                Уведомить
              </button>
            ) : (
              <Link
                to={`/product/${product.slug}`}
                className="btn btn-secondary w-full py-2.5 px-3 text-xs sm:text-sm rounded-full"
              >
                <Bell className="w-4 h-4 text-[var(--color-accent)]" />
                Уведомить
              </Link>
            )
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`btn w-full py-2.5 px-3 text-xs sm:text-sm rounded-full ${
                added ? 'bg-emerald-600 text-white' : 'btn-primary'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  Добавлено
                </>
              ) : hasVariants ? (
                'Выбрать вариант'
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  В корзину
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}