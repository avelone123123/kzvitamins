import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit2,
  Package,
  Tag,
  Save,
  Lock,
  LogOut,
  Paintbrush,
  Link as LinkIcon,
  CreditCard,
  ShoppingBag,
  Percent,
  Globe,
  Download,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import type { BridgeSettings, Combo, Product, ProductVariant, PromoCode, SiteSettings, SocialLink, StockStatus } from '../types';
import { formatKzt, slugify } from '../lib/utils';
type AdminTab = 'products' | 'combos' | 'orders' | 'promos' | 'settings' | 'bridge';
const emptyProductForm = (): Omit<Product, 'id'> => ({
  slug: '',
  name: '',
  brand: '',
  goal: '',
  category: '',
  description: '',
  dosage: '',
  composition: '',
  contraindications: '',
  packing: '',
  variants: [],
  price: 0,
  oldPrice: undefined,
  stock: 10,
  stockStatus: 'in_stock',
  imageUrl: '',
  images: [],
  isHit: false,
  isNew: false,
  rating: 5,
  reviews: [],
  sortOrder: 0,
});
export default function Admin() {
  const {
    products,
    combos,
    orders,
    stockAlerts,
    clickEvents,
    promoCodes,
    settings,
    bridgeSettings,
    isAuthenticated,
    login,
    logout,
    fetchAdminDashboard,
    addProduct,
    updateProduct,
    deleteProduct,
    addCombo,
    updateCombo,
    deleteCombo,
    updateSettings,
    updateBridgeSettings,
    upsertPromo,
    deletePromo,
    updateOrderStatus,
  } = useStore();
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [statusNotice, setStatusNotice] = useState('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<Omit<Product, 'id'>>(emptyProductForm());
  const [newImageUrl, setNewImageUrl] = useState('');
  const [variantLabel, setVariantLabel] = useState('');
  const [variantPrice, setVariantPrice] = useState('');
  const [editingComboId, setEditingComboId] = useState<string | null>(null);
  const [comboForm, setComboForm] = useState<Partial<Combo>>({
    name: '',
    description: '',
    discountPrice: 0,
    imageUrl: '',
    productIds: [],
  });
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoPercentInput, setPromoPercentInput] = useState('10');
  const [promoDescInput, setPromoDescInput] = useState('');
  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  const [bridgeForm, setBridgeForm] = useState<BridgeSettings>(bridgeSettings);
  const [newSocialName, setNewSocialName] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');
  const [newSocialIcon, setNewSocialIcon] = useState('');
  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);
  useEffect(() => {
    setBridgeForm(bridgeSettings);
  }, [bridgeSettings]);
  useEffect(() => {
    if (isAuthenticated) fetchAdminDashboard();
  }, [isAuthenticated, fetchAdminDashboard]);
  const notify = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 2500);
  };
  const handleLogin = async () => {
    setLoggingIn(true);
    setLoginError(false);
    const ok = await login(password);
    setLoggingIn(false);
    if (!ok) setLoginError(true);
  };
  const handleSaveProduct = async () => {
    if (!productForm.name.trim() || !productForm.price) return;
    const prepared: Omit<Product, 'id'> = {
      ...productForm,
      slug: productForm.slug.trim() || slugify(productForm.name),
      images:
        productForm.images.length > 0
          ? productForm.images
          : productForm.imageUrl
            ? [productForm.imageUrl]
            : [],
      imageUrl: productForm.imageUrl || productForm.images[0] || '',
    };
    if (editingProductId) {
      await updateProduct(editingProductId, prepared);
      notify('Товар обновлён');
    } else {
      await addProduct(prepared);
      notify('Товар добавлен');
    }
    setProductForm(emptyProductForm());
    setEditingProductId(null);
  };
  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    const { id: _ignored, ...rest } = p;
    setProductForm(rest);
  };
  const appendProductImage = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    const next = [...productForm.images, trimmed].slice(0, 5);
    setProductForm({
      ...productForm,
      imageUrl: productForm.imageUrl || trimmed,
      images: next,
    });
    setNewImageUrl('');
  };
  const removeProductImage = (idx: number) => {
    const next = productForm.images.filter((_, i) => i !== idx);
    setProductForm({
      ...productForm,
      images: next,
      imageUrl: next[0] || '',
    });
  };
  const addVariant = () => {
    if (!variantLabel.trim() || !Number(variantPrice)) return;
    const next: ProductVariant = {
      id: Date.now().toString(),
      label: variantLabel.trim(),
      price: Number(variantPrice),
      stock: 10,
    };
    setProductForm({ ...productForm, variants: [...productForm.variants, next] });
    setVariantLabel('');
    setVariantPrice('');
  };
  const removeVariant = (id: string) => {
    setProductForm({
      ...productForm,
      variants: productForm.variants.filter((v) => v.id !== id),
    });
  };
  const handleSaveCombo = async () => {
    if (!comboForm.name || !comboForm.discountPrice || !comboForm.productIds?.length) return;
    if (editingComboId) {
      await updateCombo(editingComboId, comboForm);
      notify('Комбо обновлено');
    } else {
      await addCombo(comboForm as Omit<Combo, 'id'>);
      notify('Комбо создано');
    }
    setComboForm({ name: '', description: '', discountPrice: 0, imageUrl: '', productIds: [] });
    setEditingComboId(null);
  };
  const toggleProductInCombo = (productId: string) => {
    const currentIds = comboForm.productIds || [];
    setComboForm({
      ...comboForm,
      productIds: currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId],
    });
  };
  const handleSaveSiteSettings = async () => {
    await updateSettings(siteForm);
    notify('Настройки сайта сохранены');
  };
  const handleSaveBridgeSettings = async () => {
    await updateBridgeSettings(bridgeForm);
    notify('Настройки прокладки сохранены');
  };
  const handleDownloadBridgeConfig = () => {
    const payload = JSON.stringify(
      {
        ...bridgeForm,
        useSupabase: true,
        updatedAt: new Date().toISOString(),
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bridge-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };
  const addSocialLink = () => {
    if (!newSocialName || !newSocialUrl) return;
    const link: SocialLink = {
      id: Date.now().toString(),
      name: newSocialName,
      url: newSocialUrl,
      iconUrl: newSocialIcon,
    };
    setSiteForm({ ...siteForm, socialLinks: [...siteForm.socialLinks, link] });
    setNewSocialName('');
    setNewSocialUrl('');
    setNewSocialIcon('');
  };
  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;
    const promo: PromoCode = {
      id: promoCodeInput.trim().toLowerCase(),
      code: promoCodeInput.trim().toUpperCase(),
      discountPercent: Math.min(90, Math.max(1, Number(promoPercentInput) || 10)),
      active: true,
      description: promoDescInput.trim(),
    };
    await upsertPromo(promo);
    setPromoCodeInput('');
    setPromoDescInput('');
    notify('Промокод сохранён');
  };
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="surface-card p-8 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-[#f5f5f4] rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-[var(--color-muted)]" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-2">Вход в CRM</h1>
          <p className="text-[var(--color-muted)] mb-8">Введите пароль администратора</p>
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
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--color-ink)]">Панель управления KZVitamins</h1>
          <p className="text-sm text-[var(--color-muted)]">
            Каталог, заказы с UTM, промокоды, настройки магазина и странички-прокладки
          </p>
        </div>
        <div className="flex items-center gap-2">
          {statusNotice && (
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              {statusNotice}
            </span>
          )}
          <button type="button" onClick={fetchAdminDashboard} className="btn btn-secondary py-2 px-3">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button type="button" onClick={logout} className="btn btn-secondary py-2">
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </div>
      <div className="flex gap-2 border-b border-[var(--color-border)] overflow-x-auto custom-scrollbar pb-px">
        {[
          { id: 'products', label: `Товары (${products.length})`, icon: Package },
          { id: 'orders', label: `Заказы и заявки (${orders.length})`, icon: ShoppingBag },
          { id: 'combos', label: `Комбо (${combos.length})`, icon: Tag },
          { id: 'promos', label: `Промокоды (${promoCodes.length})`, icon: Percent },
          { id: 'settings', label: 'Настройки сайта', icon: Paintbrush },
          { id: 'bridge', label: 'Прокладка (Визитка)', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`pb-3.5 px-3 font-semibold text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[var(--color-accent)] text-[var(--color-accent)]'
                  : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 surface-card p-5 space-y-4">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              {editingProductId ? 'Редактировать товар' : 'Новый товар'}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Название *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="input-field"
                  placeholder="Тестостерон Энантат 300мг"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Бренд</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="input-field"
                    placeholder="Pharmacom Labs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Категория</label>
                  <input
                    type="text"
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="input-field"
                    placeholder="Инъекционные"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Цель</label>
                  <input
                    type="text"
                    value={productForm.goal}
                    onChange={(e) => setProductForm({ ...productForm, goal: e.target.value })}
                    className="input-field"
                    placeholder="Масса / Сушка / ПКТ"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Фасовка</label>
                  <input
                    type="text"
                    value={productForm.packing}
                    onChange={(e) => setProductForm({ ...productForm, packing: e.target.value })}
                    className="input-field"
                    placeholder="10 ампул / 100 табл"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Цена (₸) *</label>
                  <input
                    type="number"
                    value={productForm.price || ''}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    className="input-field price"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Старая цена</label>
                  <input
                    type="number"
                    value={productForm.oldPrice || ''}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        oldPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="input-field price"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Наличие</label>
                  <select
                    value={productForm.stockStatus}
                    onChange={(e) => setProductForm({ ...productForm, stockStatus: e.target.value as StockStatus })}
                    className="input-field text-sm"
                  >
                    <option value="in_stock">В наличии</option>
                    <option value="on_order">Под заказ</option>
                    <option value="out_of_stock">Нет в наличии</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isHit}
                    onChange={(e) => setProductForm({ ...productForm, isHit: e.target.checked })}
                    className="accent-[var(--color-accent)] w-4 h-4"
                  />
                  Хит продаж
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isNew}
                    onChange={(e) => setProductForm({ ...productForm, isNew: e.target.checked })}
                    className="accent-[var(--color-accent)] w-4 h-4"
                  />
                  Новинка
                </label>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)]">
                  Фотографии (до 5 шт.)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => appendProductImage(reader.result as string);
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-xs text-[var(--color-muted)] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-[var(--color-accent-soft)] file:text-[var(--color-accent)] cursor-pointer"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Или вставьте URL фото"
                    className="input-field !min-h-[38px] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => appendProductImage(newImageUrl)}
                    className="btn btn-secondary !min-h-[38px] px-3 text-xs"
                  >
                    + Фото
                  </button>
                </div>
                {productForm.images.length > 0 && (
                  <div className="flex gap-2 flex-wrap pt-1">
                    {productForm.images.map((src, i) => (
                      <div key={`${src}-${i}`} className="relative w-14 h-14 rounded-lg overflow-hidden border border-[var(--color-border)]">
                        <img src={src} alt="Фото" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeProductImage(i)}
                          className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/70 text-white text-[10px] rounded-full flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)]">
                  Варианты (вкус / фасовка)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={variantLabel}
                    onChange={(e) => setVariantLabel(e.target.value)}
                    placeholder="10 ампул / Ваниль"
                    className="input-field !min-h-[38px] text-xs"
                  />
                  <input
                    type="number"
                    value={variantPrice}
                    onChange={(e) => setVariantPrice(e.target.value)}
                    placeholder="Цена ₸"
                    className="input-field !min-h-[38px] w-28 text-xs price"
                  />
                  <button type="button" onClick={addVariant} className="btn btn-secondary !min-h-[38px] px-3 text-xs">
                    +
                  </button>
                </div>
                {productForm.variants.map((v) => (
                  <div key={v.id} className="flex items-center justify-between text-xs bg-[#f7f8f6] px-3 py-1.5 rounded-lg">
                    <span>{v.label} — {formatKzt(v.price)}</span>
                    <button type="button" onClick={() => removeVariant(v.id)} className="text-[var(--color-danger)]">
                      Удалить
                    </button>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Описание</label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="input-field min-h-[80px]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Как принимать</label>
                <textarea
                  value={productForm.dosage}
                  onChange={(e) => setProductForm({ ...productForm, dosage: e.target.value })}
                  className="input-field min-h-[60px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Состав</label>
                  <textarea
                    value={productForm.composition}
                    onChange={(e) => setProductForm({ ...productForm, composition: e.target.value })}
                    className="input-field min-h-[60px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Противопоказания</label>
                  <textarea
                    value={productForm.contraindications}
                    onChange={(e) => setProductForm({ ...productForm, contraindications: e.target.value })}
                    className="input-field min-h-[60px]"
                  />
                </div>
              </div>
              <button type="button" onClick={handleSaveProduct} className="btn btn-primary w-full">
                {editingProductId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingProductId ? 'Сохранить изменения' : 'Добавить товар'}
              </button>
              {editingProductId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProductId(null);
                    setProductForm(emptyProductForm());
                  }}
                  className="btn btn-secondary w-full"
                >
                  Отмена
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-7 space-y-2.5">
            {products.map((p) => (
              <div key={p.id} className="surface-card p-3.5 flex gap-3.5 items-center">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#f5f5f4] shrink-0">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-xs">Нет</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-[var(--color-ink)] truncate">{p.name}</h3>
                    {p.isHit && <span className="tag tag-promo !py-0.5 !px-1.5 !text-[9px]">Хит</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-[var(--color-muted)] flex-wrap">
                    <span>{p.brand}</span>
                    <span>·</span>
                    <span>{p.category}</span>
                    <span>·</span>
                    <span className="price text-[var(--color-ink)]">{formatKzt(p.price)}</span>
                    <span>·</span>
                    <span>{p.stockStatus === 'in_stock' ? 'В наличии' : p.stockStatus === 'on_order' ? 'Под заказ' : 'Нет'}</span>
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditProduct(p)}
                    className="p-2 bg-[#f5f5f4] hover:bg-[#e7e5e4] rounded-lg"
                    title="Редактировать"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="p-2 bg-[#fef2f2] hover:bg-[#fee2e2] text-[var(--color-danger)] rounded-lg"
                    title="Удалить"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="surface-card p-4">
              <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Заказов</p>
              <p className="price text-2xl mt-1">{orders.length}</p>
            </div>
            <div className="surface-card p-4">
              <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Заявок на скидку / наличие</p>
              <p className="price text-2xl mt-1">{stockAlerts.length}</p>
            </div>
            <div className="surface-card p-4">
              <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Переходов с прокладки</p>
              <p className="price text-2xl mt-1">{clickEvents.length}</p>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="text-lg font-bold">Заказы клиентов</h2>
            {orders.length === 0 ? (
              <div className="surface-card p-8 text-center text-sm text-[var(--color-muted)]">Заказов пока нет</div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="surface-card p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="price font-bold text-base">{order.orderNumber}</span>
                      <span className="text-xs text-[var(--color-muted)]">
                        {new Date(order.createdAt).toLocaleString('ru-RU')}
                      </span>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="input-field !w-auto !min-h-[36px] !py-1 text-xs font-bold"
                    >
                      <option value="new">Новый</option>
                      <option value="processing">В работе</option>
                      <option value="shipped">Отправлен</option>
                      <option value="completed">Выполнен</option>
                      <option value="cancelled">Отменён</option>
                    </select>
                  </div>
                  <div className="text-sm grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--color-ink)]">
                    <p><span className="text-[var(--color-muted)]">Клиент:</span> {order.customerName} ({order.phone})</p>
                    <p><span className="text-[var(--color-muted)]">Доставка:</span> {order.city} · {order.deliveryMethod} {order.address}</p>
                    <p><span className="text-[var(--color-muted)]">Оплата:</span> {order.paymentMethod}</p>
                    <p><span className="text-[var(--color-muted)]">Сумма:</span> <span className="price">{formatKzt(order.total)}</span> {order.promoCode && `(промо: ${order.promoCode})`}</p>
                  </div>
                  {(order.utmSource || order.utmCampaign) && (
                    <p className="text-xs text-[var(--color-accent)] font-semibold">
                      UTM: {[order.utmSource, order.utmMedium, order.utmCampaign].filter(Boolean).join(' / ')}
                    </p>
                  )}
                  <div className="bg-[#f7f8f6] rounded-xl p-3 text-xs space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.name} {item.variantLabel ? `(${item.variantLabel})` : ''} × {item.quantity}</span>
                        <span className="price">{formatKzt(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
          {stockAlerts.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-lg font-bold">Запросы на наличие и скидки</h2>
              <div className="surface-card divide-y divide-[var(--color-border)]">
                {stockAlerts.slice(0, 30).map((a) => (
                  <div key={a.id} className="p-3.5 flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-semibold">{a.contact}</span>
                    <span className="text-[var(--color-muted)]">{a.productName}</span>
                    <span className="text-xs text-[var(--color-muted)]">
                      {new Date(a.createdAt).toLocaleString('ru-RU')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {activeTab === 'combos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 surface-card p-6 h-fit space-y-4">
            <h2 className="text-lg font-bold">{editingComboId ? 'Редактировать комбо' : 'Новое комбо'}</h2>
            <input
              type="text"
              value={comboForm.name}
              onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
              className="input-field"
              placeholder="Название комбо"
            />
            <input
              type="number"
              value={comboForm.discountPrice || ''}
              onChange={(e) => setComboForm({ ...comboForm, discountPrice: Number(e.target.value) })}
              className="input-field price"
              placeholder="Цена со скидкой (₸)"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => setComboForm({ ...comboForm, imageUrl: reader.result as string });
                  reader.readAsDataURL(file);
                }
              }}
              className="w-full text-xs text-[var(--color-muted)]"
            />
            <div className="space-y-2 max-h-44 overflow-y-auto p-2.5 bg-[#f7f8f6] rounded-xl border border-[var(--color-border)]">
              {products.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={comboForm.productIds?.includes(p.id) || false}
                    onChange={() => toggleProductInCombo(p.id)}
                    className="accent-[var(--color-accent)]"
                  />
                  <span className="truncate">{p.name}</span>
                </label>
              ))}
            </div>
            <textarea
              value={comboForm.description}
              onChange={(e) => setComboForm({ ...comboForm, description: e.target.value })}
              className="input-field min-h-[80px]"
              placeholder="Описание набора"
            />
            <button type="button" onClick={handleSaveCombo} className="btn btn-primary w-full">
              {editingComboId ? 'Сохранить' : 'Создать комбо'}
            </button>
          </div>
          <div className="lg:col-span-2 space-y-3">
            {combos.map((c) => (
              <div key={c.id} className="surface-card p-4 flex gap-4 items-center">
                <div className="flex-1">
                  <h3 className="font-bold text-base">{c.name}</h3>
                  <p className="price text-sm text-[var(--color-accent)]">{formatKzt(c.discountPrice)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingComboId(c.id);
                    setComboForm(c);
                  }}
                  className="p-2 bg-[#f5f5f4] rounded-lg"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => deleteCombo(c.id)} className="p-2 bg-[#fef2f2] text-[var(--color-danger)] rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'promos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreatePromo} className="surface-card p-6 space-y-4 h-fit">
            <h2 className="text-lg font-bold">Создать или обновить промокод</h2>
            <input
              type="text"
              value={promoCodeInput}
              onChange={(e) => setPromoCodeInput(e.target.value)}
              placeholder="Код (например DEC10)"
              className="input-field uppercase"
              required
            />
            <input
              type="number"
              value={promoPercentInput}
              onChange={(e) => setPromoPercentInput(e.target.value)}
              placeholder="Скидка (%)"
              className="input-field price"
              required
            />
            <input
              type="text"
              value={promoDescInput}
              onChange={(e) => setPromoDescInput(e.target.value)}
              placeholder="Описание акции"
              className="input-field"
            />
            <button type="submit" className="btn btn-primary w-full">
              Сохранить промокод
            </button>
          </form>
          <div className="space-y-3">
            {promoCodes.map((p) => (
              <div key={p.id} className="surface-card p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="price font-bold text-base">{p.code} — -{p.discountPercent}%</p>
                  <p className="text-xs text-[var(--color-muted)]">{p.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => upsertPromo({ ...p, active: !p.active })}
                    className={`tag cursor-pointer ${p.active ? 'tag-accent' : 'tag-neutral'}`}
                  >
                    {p.active ? 'Активен' : 'Выкл'}
                  </button>
                  <button type="button" onClick={() => deletePromo(p.id)} className="p-2 text-[var(--color-danger)]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-lg font-bold">Контент, доставка и аналитика</h2>
            <input
              type="text"
              value={siteForm.heroTitle}
              onChange={(e) => setSiteForm({ ...siteForm, heroTitle: e.target.value })}
              className="input-field"
              placeholder="Hero заголовок"
            />
            <textarea
              value={siteForm.heroSubtitle}
              onChange={(e) => setSiteForm({ ...siteForm, heroSubtitle: e.target.value })}
              className="input-field min-h-[70px]"
              placeholder="Hero подзаголовок"
            />
            <input
              type="text"
              value={siteForm.promoBannerText}
              onChange={(e) => setSiteForm({ ...siteForm, promoBannerText: e.target.value })}
              className="input-field"
              placeholder="Текст верхнего промо-баннера"
            />
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={siteForm.promoBannerActive}
                onChange={(e) => setSiteForm({ ...siteForm, promoBannerActive: e.target.checked })}
                className="accent-[var(--color-accent)]"
              />
              Показывать верхнюю плашку акции
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Доставка (₸)</label>
                <input
                  type="number"
                  value={siteForm.deliveryFee}
                  onChange={(e) => setSiteForm({ ...siteForm, deliveryFee: Number(e.target.value) })}
                  className="input-field price"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Бесплатно от (₸)</label>
                <input
                  type="number"
                  value={siteForm.freeDeliveryThreshold}
                  onChange={(e) => setSiteForm({ ...siteForm, freeDeliveryThreshold: Number(e.target.value) })}
                  className="input-field price"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={siteForm.whatsappPhone}
                onChange={(e) => setSiteForm({ ...siteForm, whatsappPhone: e.target.value })}
                className="input-field"
                placeholder="WhatsApp (77479513923)"
              />
              <input
                type="text"
                value={siteForm.telegramUsername}
                onChange={(e) => setSiteForm({ ...siteForm, telegramUsername: e.target.value })}
                className="input-field"
                placeholder="TG (kzvitamins_shop)"
              />
            </div>
            <input
              type="text"
              value={siteForm.telegramBotUrl}
              onChange={(e) => setSiteForm({ ...siteForm, telegramBotUrl: e.target.value })}
              className="input-field"
              placeholder="Telegram бот URL"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={siteForm.ga4Id}
                onChange={(e) => setSiteForm({ ...siteForm, ga4Id: e.target.value })}
                className="input-field text-xs"
                placeholder="GA4 G-XXXX"
              />
              <input
                type="text"
                value={siteForm.ymId}
                onChange={(e) => setSiteForm({ ...siteForm, ymId: e.target.value })}
                className="input-field text-xs"
                placeholder="Я.Метрика ID"
              />
              <input
                type="text"
                value={siteForm.metaPixelId}
                onChange={(e) => setSiteForm({ ...siteForm, metaPixelId: e.target.value })}
                className="input-field text-xs"
                placeholder="Meta Pixel ID"
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <CreditCard className="w-4 h-4 text-orange-500" />
              <input
                type="url"
                value={siteForm.donationAlertsUrl}
                onChange={(e) => setSiteForm({ ...siteForm, donationAlertsUrl: e.target.value })}
                className="input-field"
                placeholder="DonationAlerts URL"
              />
            </div>
            <button type="button" onClick={handleSaveSiteSettings} className="btn btn-primary w-full">
              <Save className="w-4 h-4" />
              Сохранить настройки сайта
            </button>
          </div>
          <div className="surface-card p-6 space-y-4 h-fit">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <LinkIcon className="w-5 h-5" />
              Соцсети в футере
            </h2>
            <input
              type="text"
              value={newSocialName}
              onChange={(e) => setNewSocialName(e.target.value)}
              className="input-field"
              placeholder="Название (Telegram, Instagram...)"
            />
            <input
              type="text"
              value={newSocialUrl}
              onChange={(e) => setNewSocialUrl(e.target.value)}
              className="input-field"
              placeholder="Ссылка"
            />
            <button type="button" onClick={addSocialLink} className="btn btn-secondary w-full">
              Добавить ссылку
            </button>
            <div className="space-y-2">
              {siteForm.socialLinks.map((link) => (
                <div key={link.id} className="flex items-center justify-between bg-[#f7f8f6] px-3 py-2 rounded-xl text-sm">
                  <span className="truncate font-semibold">{link.name}: {link.url}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteForm({
                        ...siteForm,
                        socialLinks: siteForm.socialLinks.filter((l) => l.id !== link.id),
                      })
                    }
                    className="text-[var(--color-danger)] ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={handleSaveSiteSettings} className="btn btn-primary w-full">
              Сохранить соцсети
            </button>
          </div>
        </div>
      )}
      {activeTab === 'bridge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="text-lg font-bold">Управление страничкой-прокладкой</h2>
              <Link to="/go" target="_blank" className="btn btn-secondary py-2 px-3 text-xs">
                <ExternalLink className="w-3.5 h-3.5" />
                Открыть /go
              </Link>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">
                Основной адрес магазина (куда ведёт кнопка)
              </label>
              <input
                type="url"
                value={bridgeForm.primaryShopUrl}
                onChange={(e) => setBridgeForm({ ...bridgeForm, primaryShopUrl: e.target.value })}
                className="input-field"
                placeholder="https://kzvitamins.com"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">
                Запасное зеркало (если основной недоступен)
              </label>
              <input
                type="url"
                value={bridgeForm.backupShopUrl}
                onChange={(e) => setBridgeForm({ ...bridgeForm, backupShopUrl: e.target.value })}
                className="input-field"
                placeholder="https://kzvitamins.shop"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={bridgeForm.brandName}
                onChange={(e) => setBridgeForm({ ...bridgeForm, brandName: e.target.value })}
                className="input-field"
                placeholder="Название бренда"
              />
              <input
                type="text"
                value={bridgeForm.phone}
                onChange={(e) => setBridgeForm({ ...bridgeForm, phone: e.target.value })}
                className="input-field"
                placeholder="Телефон"
              />
            </div>
            <textarea
              value={bridgeForm.tagline}
              onChange={(e) => setBridgeForm({ ...bridgeForm, tagline: e.target.value })}
              className="input-field min-h-[70px]"
              placeholder="Короткий слоган"
            />
            <textarea
              value={bridgeForm.noticeText}
              onChange={(e) => setBridgeForm({ ...bridgeForm, noticeText: e.target.value })}
              className="input-field min-h-[70px]"
              placeholder="Уведомление об акции"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                value={bridgeForm.telegramShopUrl}
                onChange={(e) => setBridgeForm({ ...bridgeForm, telegramShopUrl: e.target.value })}
                className="input-field"
                placeholder="Telegram для заказов URL"
              />
              <input
                type="url"
                value={bridgeForm.telegramBotUrl}
                onChange={(e) => setBridgeForm({ ...bridgeForm, telegramBotUrl: e.target.value })}
                className="input-field"
                placeholder="Telegram бот URL"
              />
              <input
                type="url"
                value={bridgeForm.whatsappUrl}
                onChange={(e) => setBridgeForm({ ...bridgeForm, whatsappUrl: e.target.value })}
                className="input-field"
                placeholder="WhatsApp URL"
              />
              <input
                type="url"
                value={bridgeForm.instagramUrl}
                onChange={(e) => setBridgeForm({ ...bridgeForm, instagramUrl: e.target.value })}
                className="input-field"
                placeholder="Instagram URL"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="button" onClick={handleSaveBridgeSettings} className="btn btn-primary flex-1">
                <Save className="w-4 h-4" />
                Сохранить прокладку в Supabase
              </button>
              <button type="button" onClick={handleDownloadBridgeConfig} className="btn btn-secondary">
                <Download className="w-4 h-4" />
                Скачать bridge-config.json
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 surface-card p-6 space-y-4">
            <h3 className="text-base font-bold">Инструкция по смене адреса за 1 минуту</h3>
            <ol className="list-decimal pl-5 text-sm text-[var(--color-muted)] space-y-2 leading-relaxed">
              <li>Если основной домен магазина сменился, откройте эту вкладку в админке.</li>
              <li>Впишите новый адрес в поле «Основной адрес магазина» и нажмите «Сохранить прокладку в Supabase».</li>
              <li>Отдельная прокладка на втором домене автоматически подтянет новую ссылку из базы.</li>
              <li>Для полностью автономного режима без базы нажмите «Скачать bridge-config.json» и замените этот файл в корне папки прокладки на хостинге.</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
