import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Send,
  ShieldCheck,
  FlaskConical,
  Award,
  Users,
  Zap,
  Truck,
  ExternalLink,
  Layers,
  MessageSquareQuote,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { CANONICAL_CATEGORIES, buildOfficialContacts } from '../lib/mappers';
import type { Product } from '../types';
import { formatKzt } from '../lib/utils';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import pharmaLabsLogo from '../assets/pharma_labs.jpeg';
import hilmaLogo from '../assets/hilma.svg';
export default function Home() {
  const { products, combos, customerReviews, labTests, settings, isLoading } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showcaseTab, setShowcaseTab] = useState<'hits' | 'new' | 'all'>('hits');
  useEffect(() => {
    document.title = 'KZVitamins — спортивное питание и витамины в Казахстане';
  }, []);
  const visibleProducts = products.filter((p) => p.isVisible !== false);
  const categoryNames = [
    ...new Set([
      ...CANONICAL_CATEGORIES,
      ...visibleProducts.map((p) => p.category).filter(Boolean),
    ]),
  ];
  const categories = categoryNames.map((name) => {
    const items = visibleProducts.filter((p) => p.category === name);
    return {
      name,
      count: items.length,
      image: items.find((p) => p.imageUrl)?.imageUrl || '',
    };
  });
  const brands = [...new Set(visibleProducts.map((p) => p.brand).filter(Boolean))].slice(0, 2);
  const hits = visibleProducts.filter((p) => p.isHit);
  const news = visibleProducts.filter((p) => p.isNew);
  const displayedProducts =
    showcaseTab === 'hits'
      ? (hits.length > 0 ? hits : visibleProducts).slice(0, 8)
      : showcaseTab === 'new'
        ? (news.length > 0 ? news : visibleProducts).slice(0, 8)
        : visibleProducts.slice(0, 8);
  const officialContacts = buildOfficialContacts(settings);
  const handleBuyCombo = (name: string, price: number) => {
    const text = `Здравствуйте! Хочу купить комбо: ${name} за ${formatKzt(price)}.`;
    window.open(`https://t.me/${settings.telegramUsername}?text=${encodeURIComponent(text)}`, '_blank');
  };
  const getBrandArtwork = (brandName: string) => {
    const low = brandName.toLowerCase();
    if (low.includes('pharmacom')) {
      return (
        <div className="w-full aspect-[16/9] rounded-xl bg-[#e9ecef] overflow-hidden flex items-center justify-center p-4">
          <img
            src={pharmaLabsLogo}
            alt="Pharmacom Labs"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      );
    }
    if (low.includes('hilma')) {
      return (
        <div className="w-full aspect-[16/9] rounded-xl bg-[#f1f7f9] border border-[#dcecf2] overflow-hidden flex items-center justify-center p-5">
          <img
            src={hilmaLogo}
            alt="Hilma Biocare"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      );
    }
    return (
      <div className="w-full aspect-[16/9] rounded-xl bg-[#eef6f5] border border-[#cde5e1] flex flex-col items-center justify-center p-3 text-center">
        <Award className="w-6 h-6 text-[var(--color-accent)] mb-1.5" />
        <span className="font-black text-xs sm:text-sm uppercase tracking-wider text-[var(--color-ink)]">{brandName}</span>
      </div>
    );
  };
  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="clinical-panel relative overflow-hidden p-6 sm:p-10 lg:p-14">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-55"
          style={{ background: 'radial-gradient(circle, #ccfbf1 0%, transparent 70%)' }}
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-accent-soft)] border border-[#bce3de] text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {settings.heroBadge}
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] text-[var(--color-ink)]">
              {settings.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[var(--color-muted)] leading-relaxed max-w-2xl">
              {settings.heroSubtitle}
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-xs sm:text-sm font-semibold">
              <Zap className="w-4 h-4 shrink-0 text-[#d97706]" />
              Весь декабрь: скидка 10% на всю линейку препаратов (промокод DEC10)
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/catalog" className="btn btn-primary text-base py-3.5 px-7 rounded-full shadow-sm">
                Перейти в каталог
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`https://t.me/${settings.telegramUsername}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-telegram text-base py-3.5 px-6 rounded-full"
              >
                <Send className="w-4 h-4" />
                Telegram магазин
              </a>
              <a
                href={settings.telegramChannelUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary text-base py-3.5 px-6 rounded-full"
              >
                <Send className="w-4 h-4 text-sky-600" />
                Telegram-канал
              </a>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col items-center lg:items-end gap-4">
            <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-white border border-[var(--color-border)] p-3 flex items-center justify-center shadow-[var(--shadow-card)]">
              <img
                src="/logo.png"
                alt="KZVitamins — оригинальное спортивное питание"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="flex items-center gap-3 bg-white border border-[var(--color-border)] rounded-2xl px-4 py-2.5 shadow-xs">
              <img src={pharmaLabsLogo} alt="Pharmacom Labs" className="h-6 w-auto object-contain rounded" />
              <span className="w-px h-5 bg-[var(--color-border)]" />
              <img src={hilmaLogo} alt="Hilma Biocare" className="h-6 w-auto object-contain" />
            </div>
          </div>
        </div>
      </section>
      <div className="overflow-hidden rounded-2xl bg-white text-[var(--color-ink)] py-3 border border-[var(--color-border)] shadow-xs">
        <div className="marquee-track text-xs sm:text-sm font-bold uppercase tracking-wider">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 px-4">
              <span className="text-[var(--color-accent)]">PHARMACOM LABS &amp; HILMA BIOCARE</span>
              <span className="text-slate-300">/</span>
              <span>ХРОМАТОГРАФИЯ И ЛАБОРАТОРНЫЙ КОНТРОЛЬ</span>
              <span className="text-slate-300">/</span>
              <span className="text-[#b45309]">СКИДКА 10% ВЕСЬ ДЕКАБРЬ</span>
              <span className="text-slate-300">/</span>
              <span>БЫСТРАЯ ДОСТАВКА ПО КАЗАХСТАНУ</span>
              <span className="text-slate-300">/</span>
              <span>ОРИГИНАЛЬНАЯ ДОЗИРОВКА БЕЗ НЕДОЛИВОВ</span>
              <span className="text-slate-300">/</span>
            </div>
          ))}
        </div>
      </div>
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[var(--color-ink)]">
            Категории каталога
          </h2>
          <Link to="/catalog" className="text-sm font-bold text-[var(--color-accent)] hover:underline inline-flex items-center gap-1">
            Весь каталог
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/catalog/${encodeURIComponent(cat.name)}`}
              className="surface-card p-4 flex items-center gap-4 hover:border-[var(--color-accent)] group"
            >
              <div className="w-20 h-20 rounded-xl bg-[#f1f5f9] overflow-hidden flex items-center justify-center shrink-0">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="eager"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Layers className="w-7 h-7 text-[var(--color-accent)]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-base text-[var(--color-ink)] truncate">{cat.name}</p>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">
                  {cat.count > 0 ? `${cat.count} позиций` : 'Перейти в раздел'}
                </p>
              </div>
            </Link>
          ))}
        </div>
        {brands.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {brands.map((brand) => (
              <Link
                key={brand}
                to={`/catalog?brand=${encodeURIComponent(brand)}`}
                className="surface-card p-4 flex items-center justify-between gap-4 hover:border-[var(--color-accent)] group"
              >
                <div className="w-40 shrink-0">{getBrandArtwork(brand)}</div>
                <div className="flex-1 min-w-0 text-right">
                  <p className="font-extrabold text-base text-[var(--color-ink)] truncate">{brand}</p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {visibleProducts.filter((p) => p.brand === brand).length} позиций
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      <section id="catalog" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <button
              type="button"
              onClick={() => setShowcaseTab('hits')}
              className={`text-lg sm:text-2xl font-black uppercase tracking-tight transition-colors ${
                showcaseTab === 'hits' ? 'text-[var(--color-ink)] border-b-2 border-[var(--color-accent)] pb-1' : 'text-slate-400 hover:text-slate-600 pb-1'
              }`}
            >
              Хиты продаж
            </button>
            <button
              type="button"
              onClick={() => setShowcaseTab('new')}
              className={`text-lg sm:text-2xl font-black uppercase tracking-tight transition-colors ${
                showcaseTab === 'new' ? 'text-[var(--color-ink)] border-b-2 border-[var(--color-accent)] pb-1' : 'text-slate-400 hover:text-slate-600 pb-1'
              }`}
            >
              Новинки
            </button>
            <button
              type="button"
              onClick={() => setShowcaseTab('all')}
              className={`text-lg sm:text-2xl font-black uppercase tracking-tight transition-colors ${
                showcaseTab === 'all' ? 'text-[var(--color-ink)] border-b-2 border-[var(--color-accent)] pb-1' : 'text-slate-400 hover:text-slate-600 pb-1'
              }`}
            >
              Весь выбор
            </button>
          </div>
          <Link to="/catalog" className="btn btn-secondary rounded-full px-5 text-xs sm:text-sm self-start sm:self-auto">
            Открыть каталог с фильтрами
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {isLoading && visibleProducts.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="surface-card p-4 h-72 animate-pulse bg-white" />
            ))}
          </div>
        ) : displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} onQuickOpen={setSelectedProduct} eager />
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-3">
            <p className="text-lg font-bold text-[var(--color-ink)]">Каталог готовится к наполнению</p>
            <p className="text-sm text-[var(--color-muted)]">
              Добавьте товары в админке или свяжитесь с менеджером для подбора препаратов PHARMACOM LABS и HILMA BIOCARE.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <a href={`https://t.me/${settings.telegramUsername}`} target="_blank" rel="noreferrer" className="btn btn-telegram">
                <Send className="w-4 h-4" />
                Написать в Telegram
              </a>
              <Link to="/admin" className="btn btn-secondary">
                Открыть админку
              </Link>
            </div>
          </div>
        )}
      </section>
      {combos.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white">
              <Zap className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[var(--color-ink)]">
              Выгодные комбо-наборы
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {combos.map((combo) => (
              <div key={combo.id} className="surface-card overflow-hidden flex flex-col sm:flex-row group">
                <div className="w-full sm:w-2/5 relative overflow-hidden bg-[#f1f5f9]">
                  {combo.imageUrl ? (
                    <img
                      src={combo.imageUrl}
                      alt={combo.name}
                      loading="lazy"
                      className="w-full h-full min-h-[190px] object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[190px] flex items-center justify-center text-[var(--color-muted)]">
                      Нет фото
                    </div>
                  )}
                  <span className="tag tag-promo absolute top-3 left-3">Комбо</span>
                </div>
                <div className="w-full sm:w-3/5 p-5 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--color-ink)] mb-1.5">{combo.name}</h3>
                    <p className="text-sm text-[var(--color-muted)] leading-relaxed">{combo.description}</p>
                  </div>
                  <div className="space-y-2.5">
                    <p className="price text-2xl text-[var(--color-ink)]">{formatKzt(combo.discountPrice)}</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => handleBuyCombo(combo.name, combo.discountPrice)}
                        className="btn btn-telegram flex-1"
                      >
                        <Send className="w-4 h-4" />
                        Заказать в Telegram
                      </button>
                      {settings.donationAlertsUrl && (
                        <button
                          type="button"
                          onClick={() => window.open(settings.donationAlertsUrl, '_blank')}
                          className="btn btn-donate flex-1"
                        >
                          Оплатить онлайн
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
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link to="/reviews" className="surface-card p-6 sm:p-7 flex flex-col justify-between gap-4 hover:border-[var(--color-accent)] group">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-[var(--color-ink)]">Отзывы покупателей</h2>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Скриншоты реальных переписок, фото доставленных посылок и ветки на профильных форумах Ashops и Do4a.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-accent)] group-hover:underline">
            Смотреть отзывы ({customerReviews.length})
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
        <Link to="/tests" className="surface-card p-6 sm:p-7 flex flex-col justify-between gap-4 hover:border-[var(--color-accent)] group">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-[var(--color-ink)]">Тесты препаратов</h2>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Результаты хроматографии сырья и независимые лабораторные анализы продукции PHARMACOM LABS и HILMA BIOCARE.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-accent)] group-hover:underline">
            Смотреть тесты ({labTests.length})
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </section>
      <section className="clinical-panel p-6 sm:p-10 lg:p-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#dce7e5] pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-accent)] mb-2">
              О нас · Качество · Доверие
            </p>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-tight text-[var(--color-ink)]">
              Четыре аргумента <span className="text-[var(--color-accent)]">в пользу KZVitamins</span>
            </h2>
          </div>
          <p className="text-sm text-[var(--color-muted)] max-w-md">
            Наша цель — дать спортсменам доступ к качественным, проверенным и работающим препаратам.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-2.5 bg-white rounded-2xl p-5 border border-[var(--color-border)] shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[var(--color-ink)]">PHARMACOM &amp; HILMA</h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Работаем с известными брендами PHARMACOM LABS и HILMA BIOCARE, поддерживающими крупные соревнования по бодибилдингу.
            </p>
          </div>
          <div className="space-y-2.5 bg-white rounded-2xl p-5 border border-[var(--color-border)] shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[var(--color-ink)]">Хроматография сырья</h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Всё сырьё проверяется до запуска в производство. Готовые препараты регулярно проходят лабораторный контроль без недоливов.
            </p>
          </div>
          <div className="space-y-2.5 bg-white rounded-2xl p-5 border border-[var(--color-border)] shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ExternalLink className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[var(--color-ink)]">Ветки Ashops и Do4a</h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Открытая репутация на профильных форумах:{' '}
              <a href={settings.forumUrl} target="_blank" rel="noreferrer" className="text-[var(--color-accent)] font-semibold underline">
                Ashops
              </a>{' '}
              и{' '}
              <a href={settings.forumDo4aUrl} target="_blank" rel="noreferrer" className="text-[var(--color-accent)] font-semibold underline">
                Do4a
              </a>.
            </p>
          </div>
          <div className="space-y-2.5 bg-white rounded-2xl p-5 border border-[var(--color-border)] shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[var(--color-ink)]">Сотни постоянных атлетов</h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              От любителей до профессиональных спортсменов. Вы платите не только за премиальный продукт, но и за реальный контроль качества.
            </p>
          </div>
        </div>
      </section>
      <section className="surface-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
              <Truck className="w-4 h-4" />
              Оплата и доставка по Казахстану
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--color-ink)]">
              Быстрая отправка по РК · Счёт выставляет менеджер
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
              Курьерская доставка, пункты выдачи и Казпочта по всему Казахстану. При заказе от {formatKzt(settings.freeDeliveryThreshold)} доставка бесплатная. Менеджер выставляет счёт после оформления; доступна оплата картой и криптовалютой.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/delivery" className="btn btn-secondary rounded-full">
              Оплата и доставка
            </Link>
            <Link to="/about" className="btn btn-primary rounded-full">
              О нас
            </Link>
          </div>
        </div>
        <div className="border-t border-[var(--color-border)] pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-3">
            Актуальные контакты и площадки
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {officialContacts.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#f7f8f6] border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-colors text-sm"
              >
                <span className="font-bold text-[var(--color-ink)] truncate">{item.label}</span>
                <span className="text-xs font-semibold text-[var(--color-accent)] shrink-0">{item.value}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}