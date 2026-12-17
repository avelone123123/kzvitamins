import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingCart, Zap, Send, Star, Bell, CheckCircle2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatKzt, formatPhoneInput, trackAnalyticsEvent } from '../lib/utils';
import ProductCard from '../components/ProductCard';
import QuickBuyModal from '../components/QuickBuyModal';
export default function ProductPage() {
  const { slug } = useParams();
  const { products, isLoading, hasFetched, addToCart, settings, submitStockAlert } = useStore();
  const product = useMemo(
    () => products.find((p) => (p.slug === slug || p.id === slug) && p.isVisible !== false),
    [products, slug],
  );
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [activeTab, setActiveTab] = useState<'about' | 'dosage' | 'composition' | 'reviews'>('about');
  const [quickBuyOpen, setQuickBuyOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [restockContact, setRestockContact] = useState('');
  const [restockSent, setRestockSent] = useState(false);
  useEffect(() => {
    if (!product) return;
    setActivePhoto(0);
    setSelectedVariantId(product.variants[0]?.id || '');
    document.title = `${product.name} — купить в KZVitamins`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `${product.name}${product.brand ? ` (${product.brand})` : ''} — ${product.description.slice(0, 140)}`);
    }
    trackAnalyticsEvent(
      'ViewContent',
      {
        content_ids: [product.id],
        content_name: product.name,
        value: product.variants[0]?.price ?? product.price,
        currency: 'KZT',
      },
      settings.ymId,
    );
  }, [product, settings.ymId]);
  if (!product && (isLoading || !hasFetched)) {
    return (
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="surface-card aspect-square animate-pulse bg-white" />
          <div className="space-y-4">
            <div className="h-6 w-32 bg-zinc-200 rounded animate-pulse" />
            <div className="h-10 w-3/4 bg-zinc-200 rounded animate-pulse" />
            <div className="h-8 w-40 bg-zinc-200 rounded animate-pulse" />
            <div className="h-24 w-full bg-zinc-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="surface-card p-10 text-center space-y-4 max-w-lg mx-auto my-8">
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">Товар не найден</h1>
        <p className="text-sm text-[var(--color-muted)]">
          Возможно, ссылка устарела или товар временно снят с витрины.
        </p>
        <Link to="/catalog" className="btn btn-primary rounded-full">
          <ArrowLeft className="w-4 h-4" />
          Вернуться в каталог
        </Link>
      </div>
    );
  }
  const photos = product.images.length > 0 ? product.images : product.imageUrl ? [product.imageUrl] : [];
  const shortSummary = (() => {
    const parts = product.description.split('\n').map((s) => s.trim()).filter(Boolean);
    const chosen = parts.length > 1 && parts[0].length < 80 ? parts[1] : parts[0] || '';
    return chosen.length > 220 ? `${chosen.slice(0, 217)}...` : chosen;
  })();
  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const isOut = product.stockStatus === 'out_of_stock';
  const related = products
    .filter((p) => p.isVisible !== false && p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);
  const schemaJson = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: photos,
    description: product.description,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'KZT',
      price: displayPrice,
      availability:
        product.stockStatus === 'in_stock'
          ? 'https://schema.org/InStock'
          : product.stockStatus === 'on_order'
            ? 'https://schema.org/PreOrder'
            : 'https://schema.org/OutOfStock',
    },
  };
  const handleAdd = () => {
    addToCart(product, activeVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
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
  const tgText = `Здравствуйте! Интересует ${product.name}${activeVariant ? ` (${activeVariant.label})` : ''} за ${formatKzt(displayPrice)}.`;
  return (
    <div className="space-y-10 pb-24 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }} />
      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[var(--color-ink)]">Главная</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-[var(--color-ink)]">Каталог</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/catalog/${encodeURIComponent(product.category)}`} className="hover:text-[var(--color-ink)]">
              {product.category}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[var(--color-ink)] font-semibold truncate">{product.name}</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div className="surface-card overflow-hidden aspect-square bg-[#f3f4f6] relative">
            {photos[activePhoto] ? (
              <img src={photos[activePhoto]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)]">Нет фото</div>
            )}
            <div className="absolute top-4 left-4 flex gap-1.5">
              {product.isHit && <span className="tag tag-promo">Хит</span>}
              {product.isNew && <span className="tag tag-accent">Новинка</span>}
            </div>
          </div>
          {photos.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {photos.slice(0, 5).map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setActivePhoto(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    activePhoto === i ? 'border-[var(--color-accent)]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt={`${product.name} фото ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-center gap-2 flex-wrap">
            {product.brand && <span className="tag tag-neutral">{product.brand}</span>}
            {product.category && <span className="tag tag-accent">{product.category}</span>}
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
          </div>
          <div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[var(--color-ink)] leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-[var(--color-muted)] flex-wrap">
              {product.sku && <span className="price">Арт. {product.sku}</span>}
              {product.packing && <span>Фасовка: {product.packing}</span>}
              {product.goal && <span>Цель: {product.goal}</span>}
              <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="price text-3xl sm:text-4xl text-[var(--color-ink)]">{formatKzt(displayPrice)}</span>
            {product.oldPrice && product.oldPrice > displayPrice && (
              <span className="price text-lg text-[var(--color-muted)] line-through">{formatKzt(product.oldPrice)}</span>
            )}
          </div>
          {product.variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                Вкус / фасовка / дозировка
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                      activeVariant?.id === v.id
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                        : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-zinc-400'
                    }`}
                  >
                    {v.label} · {formatKzt(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="text-base text-[var(--color-muted)] leading-relaxed">{shortSummary}</p>
          {isOut ? (
            restockSent ? (
              <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Заявка сохранена! Когда препарат появится в наличии, мы отправим уведомление на ваш контакт.
              </div>
            ) : (
              <form onSubmit={handleRestock} className="surface-card p-5 space-y-3">
                <p className="font-bold text-sm flex items-center gap-2 text-[var(--color-ink)]">
                  <Bell className="w-4 h-4 text-[var(--color-accent)]" />
                  Товар временно закончился — уведомить о поступлении
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Оставьте Email или Telegram @username: ваша заявка попадает менеджеру и в список автоматической рассылки при пополнении склада.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={restockContact}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRestockContact(v.startsWith('+') || /^\d/.test(v) ? formatPhoneInput(v) : v);
                    }}
                    placeholder="Email (name@mail.kz) или Telegram @username"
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
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="button" onClick={handleAdd} className="btn btn-primary py-3.5 text-base rounded-full">
                  <ShoppingCart className="w-5 h-5" />
                  {added ? 'Добавлено в корзину' : 'В корзину'}
                </button>
                <button type="button" onClick={() => setQuickBuyOpen(true)} className="btn btn-soft py-3.5 text-base rounded-full">
                  <Zap className="w-5 h-5" />
                  Купить в 1 клик
                </button>
              </div>
              <a
                href={`https://t.me/${settings.telegramUsername}?text=${encodeURIComponent(tgText)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-telegram w-full rounded-full"
              >
                <Send className="w-4 h-4" />
                Задать вопрос в Telegram (@{settings.telegramUsername})
              </a>
            </div>
          )}
          <div className="surface-card p-4 bg-[#f7f8f6] flex items-center gap-3 text-sm text-[var(--color-ink)]">
            <ShieldCheck className="w-5 h-5 text-[var(--color-accent)] shrink-0" />
            <span>Оригинальная продукция с проверкой сырья методом хроматографии. Скидка 10% весь декабрь по промокоду DEC10.</span>
          </div>
        </div>
      </div>
      <section className="surface-card p-5 sm:p-7 space-y-5">
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-[var(--color-border)]">
          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${
              activeTab === 'about' ? 'bg-[var(--color-accent)] text-white' : 'bg-[#f1f5f9] text-[var(--color-ink)]'
            }`}
          >
            Для чего
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dosage')}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${
              activeTab === 'dosage' ? 'bg-[var(--color-accent)] text-white' : 'bg-[#f1f5f9] text-[var(--color-ink)]'
            }`}
          >
            Как принимать
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('composition')}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${
              activeTab === 'composition' ? 'bg-[var(--color-accent)] text-white' : 'bg-[#f1f5f9] text-[var(--color-ink)]'
            }`}
          >
            Состав и противопоказания
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${
              activeTab === 'reviews' ? 'bg-[var(--color-accent)] text-white' : 'bg-[#f1f5f9] text-[var(--color-ink)]'
            }`}
          >
            Отзывы ({product.reviews.length})
          </button>
        </div>
        {activeTab === 'about' && (
          <div className="text-base text-[var(--color-ink)] leading-relaxed whitespace-pre-line">
            {product.description || 'Подробное описание уточняйте у менеджера в Telegram.'}
          </div>
        )}
        {activeTab === 'dosage' && (
          <div className="text-base text-[var(--color-ink)] leading-relaxed whitespace-pre-line">
            {product.dosage || 'Рекомендации по приёму зависят от ваших целей и опыта. Напишите нашему специалисту в Telegram для подбора схемы.'}
          </div>
        )}
        {activeTab === 'composition' && (
          <div className="space-y-4 text-base text-[var(--color-ink)] leading-relaxed">
            <div>
              <h3 className="font-bold mb-1">Состав</h3>
              <p className="text-[var(--color-muted)] whitespace-pre-line">
                {product.composition || '100% соответствие заявленной производителем формуле и дозировке.'}
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-1">Противопоказания</h3>
              <p className="text-[var(--color-muted)] whitespace-pre-line">
                {product.contraindications || 'Индивидуальная непереносимость компонентов. Перед применением проконсультируйтесь со специалистом.'}
              </p>
            </div>
          </div>
        )}
        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl bg-[#f7f8f6] border border-[var(--color-border)]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm">{rev.author}</span>
                    <span className="text-xs text-[var(--color-muted)]">{rev.date}</span>
                  </div>
                  <p className="text-sm text-[var(--color-ink)]">{rev.text}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--color-muted)]">
                Реальные скриншоты отзывов покупателей собраны в разделе{' '}
                <Link to="/reviews" className="text-[var(--color-accent)] underline font-semibold">
                  Отзывы
                </Link>
                , а также на форумах{' '}
                <a href={settings.forumUrl} target="_blank" rel="noreferrer" className="text-[var(--color-accent)] underline">
                  Ashops
                </a>{' '}
                и{' '}
                <a href={settings.forumDo4aUrl} target="_blank" rel="noreferrer" className="text-[var(--color-accent)] underline">
                  Do4a
                </a>.
              </p>
            )}
          </div>
        )}
      </section>
      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[var(--color-ink)]">
            С этим товаром покупают
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} eager />
            ))}
          </div>
        </section>
      )}
      {!isOut && (
        <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-[var(--color-border)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-2.5 shadow-xl">
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--color-muted)] truncate">{product.name}</p>
            <p className="price text-lg text-[var(--color-ink)]">{formatKzt(displayPrice)}</p>
          </div>
          <button type="button" onClick={() => setQuickBuyOpen(true)} className="btn btn-soft !px-3.5 rounded-full text-xs shrink-0">
            1 клик
          </button>
          <button type="button" onClick={handleAdd} className="btn btn-primary flex-1 rounded-full text-sm">
            {added ? 'В корзине' : 'В корзину'}
          </button>
        </div>
      )}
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
    </div>
  );
}