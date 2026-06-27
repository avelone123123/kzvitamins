import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Product } from '../types';
import { MessageCircle, ShoppingCart, ArrowRight, Zap } from 'lucide-react';
import ProductModal from '../components/ProductModal';
export default function Home() {
  const { products, combos, addToCart, settings } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const handleBuy = (name: string, price: number) => {
    const text = `Здравствуйте! Хочу купить: ${name} за ${price} тг.`;
    const url = `https://wa.me/77479513923?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const filtered = activeCategory
    ? products.filter(p => p.category === activeCategory)
    : products;
  return (
    <div className="space-y-14">
      <section className="py-10 sm:py-16">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-[var(--color-ink)] leading-[1.08]">
            {settings.heroTitle}
          </h1>
          <p className="mt-5 text-lg text-[var(--color-muted)] leading-relaxed max-w-lg">
            {settings.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="#catalog" className="btn btn-primary text-base py-3.5 px-7">
              Каталог
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="https://wa.me/77479513923"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary text-base py-3.5 px-7"
            >
              <MessageCircle className="w-4 h-4" />
              Написать нам
            </a>
          </div>
        </div>
      </section>
      {combos.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent)]">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-[var(--color-ink)]">Выгодные комбо</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {combos.map((combo) => (
              <div key={combo.id} className="surface-card overflow-hidden flex flex-col md:flex-row group">
                <div className="w-full md:w-2/5 relative overflow-hidden bg-[#f5f5f4]">
                  {combo.imageUrl ? (
                    <img
                      src={combo.imageUrl}
                      alt={combo.name}
                      className="w-full h-full min-h-[200px] object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[200px] flex items-center justify-center text-[var(--color-muted)]">Нет фото</div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="tag tag-promo">Комбо</span>
                  </div>
                </div>
                <div className="w-full md:w-3/5 p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[var(--color-ink)] mb-2">{combo.name}</h3>
                    <p className="text-sm text-[var(--color-muted)] leading-relaxed">{combo.description}</p>
                  </div>
                  <div className="mt-5">
                    <p className="price text-2xl text-[var(--color-ink)] mb-3">{combo.discountPrice.toLocaleString()} ₸</p>
                    <div className="space-y-2">
                      <button
                        onClick={() => handleBuy(combo.name, combo.discountPrice)}
                        className="btn btn-primary w-full py-3"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Купить
                      </button>
                      {settings.donationAlertsUrl && (
                        <button
                          onClick={() => window.open(settings.donationAlertsUrl, '_blank')}
                          className="btn btn-donate w-full py-3"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-credit-card"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                          Оплатить онлайн (Карта/Crypto)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <section id="catalog">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <h2 className="text-2xl font-bold text-[var(--color-ink)]">Каталог</h2>
          {categories.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setActiveCategory(null)}
                className={`tag transition-all cursor-pointer ${!activeCategory ? 'tag-accent' : 'tag-neutral hover:bg-[#eeeeec]'}`}
              >
                Все
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`tag transition-all cursor-pointer ${activeCategory === cat ? 'tag-accent' : 'tag-neutral hover:bg-[#eeeeec]'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="surface-card overflow-hidden flex flex-col group cursor-pointer"
              onClick={() => setSelectedProduct(product)}
            >
              <div className="aspect-square overflow-hidden bg-[#f5f5f4] relative">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)]">Нет фото</div>
                )}
                {product.category && (
                  <div className="absolute top-3 left-3">
                    <span className="tag tag-accent">{product.category}</span>
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-base font-bold text-[var(--color-ink)] mb-1 line-clamp-2 leading-snug">{product.name}</h3>
                <p className="text-sm text-[var(--color-muted)] mb-4 flex-1 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mt-auto gap-3">
                  <span className="price text-xl text-[var(--color-ink)]">{product.price.toLocaleString()} ₸</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                    className="btn btn-primary py-2.5 px-4"
                    title="В корзину"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-20 text-[var(--color-muted)]">
            <p className="text-lg font-medium">Товары не найдены</p>
          </div>
        )}
      </section>
      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}
