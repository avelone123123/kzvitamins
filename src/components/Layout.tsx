import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShoppingBag, Settings, Phone, ShoppingCart } from 'lucide-react';
import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import CartDrawer from './CartDrawer';
export default function Layout() {
  const { fetchData, getCartCount, settings } = useStore();
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = useStore(s => s.cart.reduce((c, i) => c + i.quantity, 0));
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 font-sans flex flex-col">
      <header className="sticky top-0 z-50 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center gap-3 group">
              <img src="/logo.png" alt="kzvitamins" className="h-12 w-12 object-contain group-hover:scale-105 transition-transform" />
              <span className="text-2xl font-black tracking-tight text-white uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-400">
                kzvitamins
              </span>
            </Link>
            <nav className="flex items-center gap-4 sm:gap-6">
              <Link to="/" className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors font-medium">
                <ShoppingBag className="w-5 h-5" />
                <span className="hidden sm:inline">Магазин</span>
              </Link>
              <Link to="/admin" className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors font-medium">
                <Settings className="w-5 h-5" />
                <span className="hidden sm:inline">CRM Админка</span>
              </Link>
              <button
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 text-neutral-400 hover:text-white transition-colors font-medium"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden sm:inline">Корзина</span>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 sm:-top-1 sm:-right-6 bg-green-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
              <a
                href="https://wa.me/77479513923"
                target="_blank"
                rel="noreferrer"
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-full font-semibold transition-all shadow-lg shadow-green-900/20 flex items-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span className="hidden sm:inline">Связаться</span>
              </a>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <Outlet />
      </main>
      <footer className="bg-neutral-950 border-t border-neutral-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-neutral-500">
          <p className="font-medium text-lg text-white mb-2">kzvitamins</p>
          {settings.socialLinks.length > 0 && (
            <div className="flex justify-center gap-4 mb-6">
              {settings.socialLinks.map(link => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col items-center gap-2 hover:text-white transition-colors"
                >
                  {link.iconUrl ? (
                    <img src={link.iconUrl} alt={link.name} className="w-10 h-10 object-contain rounded-xl bg-neutral-900 p-1.5 border border-neutral-800 group-hover:border-neutral-600 transition-colors" />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 group-hover:border-neutral-600 flex items-center justify-center text-xs font-bold text-neutral-400 transition-colors">
                      {link.name.charAt(0)}
                    </div>
                  )}
                  <span className="text-xs">{link.name}</span>
                </a>
              ))}
            </div>
          )}
          <p>© {new Date().getFullYear()} Все права защищены. {settings.footerText}</p>
        </div>
      </footer>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
