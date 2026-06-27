import { ShoppingBag, Settings, Phone, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import CartDrawer from './CartDrawer';
export default function Layout() {
  const { fetchData, settings } = useStore();
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = useStore((state) => state.cart.reduce((count, item) => count + item.quantity, 0));
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <header className="sticky top-0 z-40 bg-[rgba(247,248,246,0.85)] backdrop-blur-lg border-b border-[var(--color-border)] pt-[env(safe-area-inset-top)]">
        <div className="container-shell">
          <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 py-3 sm:h-[72px] sm:flex-nowrap sm:gap-6 sm:py-0">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.png"
                alt="KZVitamins"
                className="h-11 w-11 rounded-xl object-cover border border-[var(--color-border)] bg-white shadow-sm"
              />
              <div>
                <p className="text-[15px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">kzvitamins</p>
                <p className="text-[11px] text-[var(--color-muted)] tracking-wide">спортивное питание</p>
              </div>
            </Link>
            <nav className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-start sm:gap-2">
              <Link
                to="/"
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                  !isAdmin
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[rgba(0,0,0,0.03)]'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Магазин</span>
              </Link>
              <Link
                to="/admin"
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                  isAdmin
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[rgba(0,0,0,0.03)]'
                }`}
              >
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Админка</span>
              </Link>
              <button
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--color-muted)] transition-all hover:text-[var(--color-ink)] hover:bg-[rgba(0,0,0,0.03)]"
              >
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Корзина</span>
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </button>
              <a
                href="https://wa.me/77479513923"
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp ml-1 text-sm py-2 px-3 sm:px-4"
              >
                <Phone className="h-4 w-4" />
                <span className="hidden sm:inline">WhatsApp</span>
                <span className="sm:hidden">WA</span>
              </a>
            </nav>
          </div>
        </div>
      </header>
      <main className="py-10 sm:py-14">
        <div className="container-shell">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-[var(--color-border)] bg-white py-12 pb-[max(3rem,env(safe-area-inset-bottom))]">
        <div className="container-shell">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-md">
              <p className="text-[15px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-ink)]">kzvitamins</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">{settings.footerText}</p>
              {settings.socialLinks.length > 0 && (
                <div className="flex gap-3 mt-5">
                  {settings.socialLinks.map(link => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] transition-all"
                      title={link.name}
                    >
                      {link.iconUrl ? (
                        <img src={link.iconUrl} alt={link.name} className="h-4 w-4 object-contain" />
                      ) : (
                        <span className="text-xs font-bold text-[var(--color-muted)]">{link.name[0]}</span>
                      )}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="text-sm text-[var(--color-muted)] sm:text-right space-y-1">
              <p>WhatsApp: +7 747 951 3923</p>
              <p>Казахстан</p>
              <p className="mt-3 text-xs">© {new Date().getFullYear()} kzvitamins</p>
            </div>
          </div>
        </div>
      </footer>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
