import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  MessageSquareQuote,
  Bell,
  Paintbrush,
  Lock,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { isOrderCompleted } from '../lib/mappers';
import { formatKzt } from '../lib/utils';
import AdminProducts from '../components/admin/AdminProducts';
import AdminOrders from '../components/admin/AdminOrders';
import AdminMedia from '../components/admin/AdminMedia';
import AdminPromosAlerts from '../components/admin/AdminPromosAlerts';
import AdminSettings from '../components/admin/AdminSettings';
type AdminTab = 'dashboard' | 'products' | 'orders' | 'media' | 'alerts' | 'settings';
export default function Admin() {
  const {
    products,
    orders,
    stockAlerts,
    customerReviews,
    labTests,
    clickEvents,
    isAuthenticated,
    login,
    logout,
    fetchAdminDashboard,
  } = useStore();
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [statusNotice, setStatusNotice] = useState('');
  useEffect(() => {
    document.title = 'Админка — KZVitamins';
  }, []);
  useEffect(() => {
    if (isAuthenticated) fetchAdminDashboard();
  }, [isAuthenticated, fetchAdminDashboard]);
  const notify = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 3000);
  };
  const handleLogin = async () => {
    setLoggingIn(true);
    setLoginError(false);
    const ok = await login(password);
    setLoggingIn(false);
    if (!ok) setLoginError(true);
  };
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="surface-card p-8 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-[#f5f5f4] rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-[var(--color-muted)]" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-2">Вход в админ-панель</h1>
          <p className="text-[var(--color-muted)] mb-8">Введите пароль администратора KZVitamins</p>
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setLoginError(false);
              }}
              placeholder="Пароль"
              className={`input-field ${loginError ? '!border-[var(--color-danger)]' : ''}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLogin();
              }}
            />
            {loginError && <p className="text-[var(--color-danger)] text-sm text-left">Неверный пароль</p>}
            <button type="button" onClick={handleLogin} disabled={loggingIn} className="btn btn-primary w-full py-3">
              {loggingIn ? 'Проверка...' : 'Войти'}
            </button>
          </div>
        </div>
      </div>
    );
  }
  const pendingOrders = orders.filter((o) => !isOrderCompleted(o.status)).length;
  const completedOrders = orders.filter((o) => isOrderCompleted(o.status)).length;
  const waitingAlerts = stockAlerts.filter((a) => !a.processed).length;
  const outProducts = products.filter((p) => p.stockStatus === 'out_of_stock').length;
  const navItems: Array<{ id: AdminTab; label: string; badge?: number; icon: typeof Package }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Товары', badge: products.length, icon: Package },
    { id: 'orders', label: 'Заказы', badge: pendingOrders > 0 ? pendingOrders : orders.length, icon: ShoppingBag },
    { id: 'media', label: 'Отзывы и Тесты', badge: customerReviews.length + labTests.length, icon: MessageSquareQuote },
    { id: 'alerts', label: 'Заявки и промо', badge: waitingAlerts, icon: Bell },
    { id: 'settings', label: 'Настройки', icon: Paintbrush },
  ];
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--color-ink)]">Панель управления KZVitamins</h1>
          <p className="text-sm text-[var(--color-muted)]">
            Учёт заказов, управление каталогом, наличием, отзывами и тестами препаратов
          </p>
        </div>
        <div className="flex items-center gap-2">
          {statusNotice && (
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              {statusNotice}
            </span>
          )}
          <button type="button" onClick={fetchAdminDashboard} className="btn btn-secondary py-2 px-3" title="Обновить данные">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button type="button" onClick={logout} className="btn btn-secondary py-2">
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 surface-card p-2.5 flex lg:flex-col gap-1 overflow-x-auto custom-scrollbar">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:bg-[#f8fafc] hover:text-[var(--color-ink)]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] price ${active ? 'bg-white text-[var(--color-accent)]' : 'bg-[#f1f5f9] text-[var(--color-ink)]'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>
        <div className="lg:col-span-9 xl:col-span-10 min-w-0">
          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="surface-card p-5">
                  <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Всего заказов</p>
                  <p className="price text-3xl mt-1">{orders.length}</p>
                </div>
                <div className="surface-card p-5 bg-amber-50/40 border-amber-200">
                  <p className="text-xs font-bold uppercase text-amber-800">Не исполнены</p>
                  <p className="price text-3xl mt-1 text-amber-900">{pendingOrders}</p>
                </div>
                <div className="surface-card p-5 bg-emerald-50/40 border-emerald-200">
                  <p className="text-xs font-bold uppercase text-emerald-800">Исполнены</p>
                  <p className="price text-3xl mt-1 text-emerald-900">{completedOrders}</p>
                </div>
                <div className="surface-card p-5">
                  <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Общая сумма заказов</p>
                  <p className="price text-2xl mt-1">{formatKzt(orders.reduce((s, o) => s + o.total, 0))}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button type="button" onClick={() => setActiveTab('products')} className="surface-card p-5 text-left hover:border-[var(--color-accent)]">
                  <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Каталог</p>
                  <p className="font-bold text-lg mt-1">{products.length} товаров</p>
                  <p className="text-xs text-[var(--color-muted)] mt-1">Нет в наличии: {outProducts}</p>
                </button>
                <button type="button" onClick={() => setActiveTab('alerts')} className="surface-card p-5 text-left hover:border-[var(--color-accent)]">
                  <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Лист ожидания («Уведомить»)</p>
                  <p className="font-bold text-lg mt-1">{waitingAlerts} ожидают</p>
                  <p className="text-xs text-[var(--color-muted)] mt-1">Всего заявок: {stockAlerts.length}</p>
                </button>
                <button type="button" onClick={() => setActiveTab('media')} className="surface-card p-5 text-left hover:border-[var(--color-accent)]">
                  <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Отзывы и Тесты</p>
                  <p className="font-bold text-lg mt-1">{customerReviews.length} отзывов · {labTests.length} тестов</p>
                  <p className="text-xs text-[var(--color-muted)] mt-1">Кликов с визитки: {clickEvents.length}</p>
                </button>
              </div>
            </div>
          )}
          {activeTab === 'products' && <AdminProducts onNotify={notify} />}
          {activeTab === 'orders' && <AdminOrders onNotify={notify} />}
          {activeTab === 'media' && <AdminMedia onNotify={notify} />}
          {activeTab === 'alerts' && <AdminPromosAlerts onNotify={notify} />}
          {activeTab === 'settings' && <AdminSettings onNotify={notify} />}
        </div>
      </div>
    </div>
  );
}