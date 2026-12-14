import { ShoppingBag, Settings, Send, ShoppingCart, Search, Menu, X, Phone, ShieldCheck, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { injectAnalyticsScripts } from '../lib/utils';
import CartDrawer from './CartDrawer';
import DiscountPopup from './DiscountPopup';
export default function Layout() {
  const { fetchData, settings, products } = useStore();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const cartCount = useStore((state) => state.cart.reduce((count, item) => count + item.quantity, 0));
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith('/admin');
  const isBridgeRoute = location.pathname === '/go';
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  useEffect(() => {
    injectAnalyticsScripts(settings.ga4Id, settings.ymId, settings.metaPixelId);
  }, [settings.ga4Id, settings.ymId, settings.metaPixelId]);
  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))].slice(0, 6);
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };
  if (isBridgeRoute) {
    return <Outlet />;
  }
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      {settings.promoBannerActive && settings.promoBannerText && (
        <div className="bg-[#eef6f5] text-[#0f766e] border-b border-[#cde5e1] text-xs sm:text-sm py-2 px-4">
          <div className="container-shell flex items-center justify-center gap-2 text-center font-semibold">
            <span className="inline-block w-2 h-2 rounded-full bg-[#0f766e] shrink-0" />
            <span>{settings.promoBannerText}</span>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-white/95 border-b border-[var(--color-border)] pt-[env(safe-area-inset-top)] shadow-xs">
        <div className="container-shell">
          <div className="flex h-[62px] sm:h-[68px] items-center justify-between gap-1.5 sm:gap-4">
            <Link to="/" className="flex items-center gap-2 shrink-0 group min-w-0">
              <img
                src="/logo.png"
                alt="KZVitamins"
                className="h-8 w-8 sm:h-10 sm:w-10 rounded-full object-cover border border-[var(--color-border)] bg-white shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[11px] sm:text-[15px] font-black uppercase tracking-[0.04em] sm:tracking-[0.12em] text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors truncate">
                  kzvitamins
                </p>
                <p className="text-[11px] text-[var(--color-muted)] leading-none hidden sm:block">
                  спортивное питание
                </p>
              </div>
            </Link>
            <form onSubmit={handleSearchSubmit} className="hidden lg:flex flex-1 max-w-xs relative mx-2">
              <Search className="w-4 h-4 text-[var(--color-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="header-search-desktop"
                name="q"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск препаратов..."
                aria-label="Поиск препаратов"
                className="w-full h-10 rounded-full bg-[#f1f5f9] border border-transparent focus:border-[var(--color-accent)] focus:bg-white pl-10 pr-4 text-sm outline-none transition-all"
              />
            </form>
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/catalog"
                className={`px-3 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname.startsWith('/catalog')
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-ink)] hover:bg-[#f1f5f9]'
                }`}
              >
                Каталог
              </Link>
              <Link
                to="/delivery"
                className={`px-3 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname === '/delivery'
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[#f1f5f9]'
                }`}
              >
                Доставка
              </Link>
              <Link
                to="/about"
                className={`px-3 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname === '/about'
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[#f1f5f9]'
                }`}
              >
                О нас
              </Link>
              <Link
                to="/contacts"
                className={`px-3 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname === '/contacts'
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[#f1f5f9]'
                }`}
              >
                Контакты
              </Link>
            </nav>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="lg:hidden flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-ink)]"
                aria-label="Поиск"
              >
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <a
                href={settings.telegramBotUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 sm:gap-1.5 h-8 px-2 sm:h-10 sm:px-3.5 rounded-full bg-[#0284c7] hover:bg-[#0369a1] text-white text-[11px] sm:text-xs font-bold transition-colors"
                title="Связь в Telegram"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Telegram</span>
                <span className="sm:hidden">TG</span>
              </a>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative inline-flex items-center gap-1 sm:gap-2 h-8 px-2 sm:h-10 sm:px-3.5 rounded-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-[11px] sm:text-xs font-bold transition-colors"
                aria-label="Корзина"
              >
                <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Корзина</span>
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-5 px-1 sm:px-1.5 rounded-full bg-white text-[var(--color-accent)] text-[10px] sm:text-[11px] font-extrabold price">
                  {cartCount}
                </span>
              </button>
              <Link
                to="/admin"
                className={`hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                  isAdmin
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
                title="Админка"
              >
                <Settings className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-ink)]"
                aria-label="Меню"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {searchOpen && (
            <form onSubmit={handleSearchSubmit} className="pb-3 lg:hidden flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по названию, бренду, цели..."
                className="input-field !min-h-[42px] !py-2 text-sm"
                autoFocus
              />
              <button type="submit" className="btn btn-primary !min-h-[42px] px-4 text-sm">
                Найти
              </button>
            </form>
          )}
        </div>
      </header>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[95] md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="overlay-backdrop" />
          <div
            className="fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl p-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                <span className="font-black uppercase tracking-wider text-sm">Меню KZVitamins</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-9 w-9 rounded-full border border-[var(--color-border)] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <Link to="/" className="flex items-center gap-2.5 p-3 rounded-xl hover:bg-[#f1f5f9] font-semibold">
                  <ShoppingBag className="w-4 h-4 text-[var(--color-accent)]" />
                  Главная
                </Link>
                <Link to="/catalog" className="flex items-center gap-2.5 p-3 rounded-xl hover:bg-[#f1f5f9] font-semibold">
                  <Search className="w-4 h-4 text-[var(--color-accent)]" />
                  Весь каталог
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/catalog/${encodeURIComponent(cat)}`}
                    className="block pl-9 pr-3 py-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
              <div className="border-t border-[var(--color-border)] pt-4 space-y-1 text-sm font-medium">
                <Link to="/delivery" className="block px-3 py-2 rounded-lg hover:bg-[#f1f5f9]">Доставка и оплата</Link>
                <Link to="/about" className="block px-3 py-2 rounded-lg hover:bg-[#f1f5f9]">О магазине</Link>
                <Link to="/contacts" className="block px-3 py-2 rounded-lg hover:bg-[#f1f5f9]">Контакты</Link>
                <Link to="/returns" className="block px-3 py-2 rounded-lg hover:bg-[#f1f5f9]">Возврат и обмен</Link>
                <Link to="/go" className="block px-3 py-2 rounded-lg hover:bg-[#f1f5f9] text-[var(--color-accent)] font-semibold">
                  Страница-визитка (зеркало)
                </Link>
                <Link to="/admin" className="block px-3 py-2 rounded-lg hover:bg-[#f1f5f9] text-[var(--color-muted)]">
                  Админка
                </Link>
              </div>
            </div>
            <div className="border-t border-[var(--color-border)] pt-4 space-y-2">
              <a
                href={`https://wa.me/${settings.whatsappPhone}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp w-full"
              >
                <Phone className="w-4 h-4" />
                WhatsApp +7 747 951 3923
              </a>
              <a href={settings.telegramBotUrl} target="_blank" rel="noreferrer" className="btn btn-telegram w-full">
                <Send className="w-4 h-4" />
                Бот @kzvitamins_pro_bot
              </a>
            </div>
          </div>
        </div>
      )}
      <main className="flex-1 py-6 sm:py-10">
        <div className="container-shell">
          <Outlet />
        </div>
      </main>
      <footer className="bg-white text-[var(--color-ink)] border-t border-[var(--color-border)] pt-12 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="container-shell space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3 lg:col-span-2">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="KZVitamins" className="w-10 h-10 rounded-full border border-[var(--color-border)]" />
                <div>
                  <p className="text-base font-black uppercase tracking-[0.14em]">kzvitamins</p>
                  <p className="text-xs text-[var(--color-muted)]">PHARMACOM LABS · HILMA BIOCARE</p>
                </div>
              </div>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed max-w-md">{settings.footerText}</p>
              <div className="inline-flex items-center gap-2 text-xs text-[var(--color-accent)] font-semibold pt-1 bg-[var(--color-accent-soft)] px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Проверка сырья методом хроматографии и лабораторный контроль
              </div>
            </div>
            <div className="space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-3">Информация</p>
              <Link to="/catalog" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">Каталог</Link>
              <Link to="/delivery" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">Доставка и оплата</Link>
              <Link to="/about" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">О магазине</Link>
              <Link to="/contacts" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">Контакты</Link>
              <Link to="/returns" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">Возврат и обмен</Link>
              <Link to="/privacy" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">Политика конфиденциальности</Link>
              <Link to="/offer" className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">Публичная оферта</Link>
            </div>
            <div className="space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-3">Связь с нами</p>
              <a
                href={`https://wa.me/${settings.whatsappPhone}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[var(--color-ink)] hover:text-emerald-700"
              >
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                WhatsApp: +7 747 951 3923
              </a>
              <a
                href={`https://t.me/${settings.telegramUsername}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[var(--color-ink)] hover:text-sky-700"
              >
                <Send className="w-4 h-4 text-sky-600 shrink-0" />
                t.me/{settings.telegramUsername}
              </a>
              <a
                href={settings.telegramBotUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[var(--color-ink)] hover:text-sky-700"
              >
                <Send className="w-4 h-4 text-sky-600 shrink-0" />
                Бот контактов @kzvitamins_pro_bot
              </a>
              <a
                href={`https://instagram.com/${settings.instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[var(--color-ink)] hover:text-amber-700"
              >
                <ExternalLink className="w-4 h-4 text-amber-600 shrink-0" />
                Instagram: @{settings.instagramHandle}
              </a>
              {settings.forumUrl && (
                <a
                  href={settings.forumUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                >
                  <ExternalLink className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                  Ветка на AnabolicShops
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="block text-[var(--color-ink)] hover:text-[var(--color-accent)]">
                  Email: {settings.email}
                </a>
              )}
            </div>
          </div>
          <div className="border-t border-[var(--color-border)] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
            <p>© {new Date().getFullYear()} KZVitamins · Спортивное питание и витамины в Казахстане</p>
            <div className="flex items-center gap-4">
              <Link to="/go" className="hover:text-[var(--color-ink)]">Визитка-переход</Link>
              <Link to="/admin" className="hover:text-[var(--color-ink)]">Панель управления</Link>
            </div>
          </div>
        </div>
      </footer>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <DiscountPopup />
    </div>
  );
}
