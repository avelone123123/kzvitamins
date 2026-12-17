import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit2, Save, Search, ExternalLink, Bell, Upload, X, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CANONICAL_CATEGORIES } from '../../lib/mappers';
import type { Product, ProductVariant, StockStatus } from '../../types';
import { formatKzt, slugify } from '../../lib/utils';
interface AdminProductsProps {
  onNotify: (msg: string) => void;
}
const emptyProductForm = (): Omit<Product, 'id'> => ({
  sku: String(Math.floor(10000 + Math.random() * 90000)),
  slug: '',
  name: '',
  brand: 'Pharmacom Labs',
  goal: '',
  category: 'Инъекционные',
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
  isVisible: true,
  imageUrl: '',
  images: [],
  isHit: false,
  isNew: false,
  rating: 5,
  reviews: [],
  sortOrder: 0,
});
export default function AdminProducts({ onNotify }: AdminProductsProps) {
  const { products, stockAlerts, addProduct, updateProduct, deleteProduct, uploadImage, notifyProductSubscribers } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [flagFilter, setFlagFilter] = useState<'all' | 'hit' | 'new' | 'out' | 'hidden' | 'discount'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<Omit<Product, 'id'>>(emptyProductForm());
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [variantLabel, setVariantLabel] = useState('');
  const [variantPrice, setVariantPrice] = useState('');
  const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))];
  const categories = [...new Set([...CANONICAL_CATEGORIES, ...products.map((p) => p.category).filter(Boolean)])];
  const pendingAlertsByProduct = stockAlerts.reduce<Record<string, number>>((acc, a) => {
    if (a.kind === 'restock' && !a.processed && a.productId) {
      acc[a.productId] = (acc[a.productId] || 0) + 1;
    }
    return acc;
  }, {});
  const filtered = products.filter((p) => {
    if (catFilter && p.category !== catFilter) return false;
    if (brandFilter && p.brand !== brandFilter) return false;
    if (flagFilter === 'hit' && !p.isHit) return false;
    if (flagFilter === 'new' && !p.isNew) return false;
    if (flagFilter === 'out' && p.stockStatus !== 'out_of_stock') return false;
    if (flagFilter === 'hidden' && p.isVisible !== false) return false;
    if (flagFilter === 'discount' && !(p.oldPrice && p.oldPrice > p.price)) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${p.name} ${p.sku} ${p.brand} ${p.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const openCreateModal = () => {
    setEditingProductId(null);
    setProductForm(emptyProductForm());
    setModalOpen(true);
  };
  const openEditModal = (p: Product) => {
    setEditingProductId(p.id);
    const { id: _id, ...rest } = p;
    setProductForm(rest);
    setModalOpen(true);
  };
  const handleSaveProduct = async () => {
    if (!productForm.name.trim() || !productForm.price) {
      onNotify('Укажите название и цену');
      return;
    }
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
      const info = await updateProduct(editingProductId, prepared);
      if (info && info.waitingCount > 0) {
        onNotify(`Товар обновлён · Ожидают уведомления: ${info.waitingCount} (Email: ${info.emailSentCount})`);
      } else {
        onNotify('Товар обновлён');
      }
    } else {
      await addProduct(prepared);
      onNotify('Товар добавлен');
    }
    setModalOpen(false);
    setEditingProductId(null);
    setProductForm(emptyProductForm());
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
  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadImage(file, 'products');
      appendProductImage(url);
      onNotify('Фото загружено');
    } catch {
      onNotify('Не удалось загрузить фото');
    } finally {
      setUploadingPhoto(false);
    }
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
  const handleQuickStockChange = async (p: Product, stockStatus: StockStatus) => {
    const info = await updateProduct(p.id, { stockStatus });
    if (info && info.waitingCount > 0) {
      onNotify(`${p.name}: в наличии · Ожидают: ${info.waitingCount} (Email отправлено: ${info.emailSentCount})`);
    } else {
      onNotify('Наличие обновлено');
    }
  };
  return (
    <div className="space-y-4">
      <div className="surface-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-[var(--color-ink)]">Товары ({filtered.length})</h2>
            <p className="text-xs text-[var(--color-muted)]">Управление каталогом, наличием, видимостью и маркерами Хит / Новинка</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="input-field !w-auto !min-h-[40px] !py-1.5 text-xs font-semibold"
            >
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="input-field !w-auto !min-h-[40px] !py-1.5 text-xs font-semibold"
            >
              <option value="">Все бренды</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <button type="button" onClick={openCreateModal} className="btn btn-primary !min-h-[40px] px-4 text-xs sm:text-sm">
              <Plus className="w-4 h-4" />
              Добавить
            </button>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--color-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию или артикулу..."
              className="input-field !pl-10 !min-h-[42px] text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Все' },
              { id: 'hit', label: 'Хит' },
              { id: 'new', label: 'Новинка' },
              { id: 'discount', label: 'Скидка' },
              { id: 'out', label: 'Нет в наличии' },
              { id: 'hidden', label: 'Скрытые' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFlagFilter(item.id as typeof flagFilter)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  flagFilter === item.id
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[#f8fafc] text-[11px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
                <th className="py-3 px-3">Артикул</th>
                <th className="py-3 px-3">Товар</th>
                <th className="py-3 px-3">Категория</th>
                <th className="py-3 px-3">Цена</th>
                <th className="py-3 px-3">Маркеры</th>
                <th className="py-3 px-3">Наличие</th>
                <th className="py-3 px-3 text-center">Видимость</th>
                <th className="py-3 px-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-sm">
              {filtered.map((p) => {
                const waitingCount = pendingAlertsByProduct[p.id] || 0;
                return (
                  <tr key={p.id} className={p.isVisible === false ? 'bg-slate-50/70 opacity-75' : 'hover:bg-[#fafafa]'}>
                    <td className="py-3 px-3 price text-xs text-[var(--color-muted)] whitespace-nowrap">
                      {p.sku || '—'}
                    </td>
                    <td className="py-3 px-3 min-w-[230px]">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#f1f5f9] shrink-0">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-[var(--color-muted)]">Нет</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[var(--color-ink)] truncate max-w-[240px]">{p.name}</p>
                          <p className="text-xs text-[var(--color-muted)] truncate">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-xs font-medium text-[var(--color-muted)]">
                      {p.category}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="price text-sm text-[var(--color-ink)]">{formatKzt(p.price)}</span>
                      {p.oldPrice && p.oldPrice > p.price && (
                        <span className="block price text-[11px] text-[var(--color-muted)] line-through">
                          {formatKzt(p.oldPrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await updateProduct(p.id, { isHit: !p.isHit });
                            onNotify(p.isHit ? 'Снята метка Хит' : 'Установлена метка Хит');
                          }}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                            p.isHit
                              ? 'bg-[var(--color-accent)] text-white'
                              : 'bg-[#f1f5f9] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                          }`}
                        >
                          Хит
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateProduct(p.id, { isNew: !p.isNew });
                            onNotify(p.isNew ? 'Снята метка Новинка' : 'Установлена метка Новинка');
                          }}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                            p.isNew
                              ? 'bg-[#0284c7] text-white'
                              : 'bg-[#f1f5f9] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                          }`}
                        >
                          Новинка
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={p.stockStatus}
                          onChange={(e) => handleQuickStockChange(p, e.target.value as StockStatus)}
                          className={`rounded-lg px-2 py-1 text-xs font-bold border outline-none ${
                            p.stockStatus === 'in_stock'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : p.stockStatus === 'on_order'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          <option value="in_stock">В наличии</option>
                          <option value="on_order">Под заказ</option>
                          <option value="out_of_stock">Нет в наличии</option>
                        </select>
                        {waitingCount > 0 && p.stockStatus === 'in_stock' && (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await notifyProductSubscribers(p.id, p.name, p.slug);
                              onNotify(`Уведомлений: ${res?.waitingCount || waitingCount}, Email отправлено: ${res?.emailSentCount || 0}`);
                            }}
                            className="px-2 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold inline-flex items-center gap-1"
                            title="Отправить уведомление ожидающим"
                          >
                            <Bell className="w-3 h-3" />
                            {waitingCount}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateProduct(p.id, { isVisible: p.isVisible === false });
                          onNotify(p.isVisible === false ? 'Товар показан на сайте' : 'Товар скрыт с витрины');
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                          p.isVisible !== false
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-200 text-slate-600 border border-slate-300'
                        }`}
                        title="Включить или скрыть товар на сайте"
                      >
                        {p.isVisible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {p.isVisible !== false ? 'Вкл' : 'Скрыт'}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="p-2 bg-[#f5f5f4] hover:bg-[#e7e5e4] rounded-lg"
                          title="Редактировать"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/product/${p.slug}`}
                          target="_blank"
                          className="p-2 bg-[#f5f5f4] hover:bg-[#e7e5e4] rounded-lg"
                          title="Открыть на сайте"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Удалить «${p.name}»?`)) return;
                            await deleteProduct(p.id);
                            onNotify('Товар удалён');
                          }}
                          className="p-2 bg-[#fef2f2] hover:bg-[#fee2e2] text-[var(--color-danger)] rounded-lg"
                          title="Удалить"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-[var(--color-muted)]">
                    Товары не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="overlay-backdrop" />
          <div
            className="relative bg-white w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-2xl p-6 shadow-[var(--shadow-elevated)] space-y-4 custom-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <h3 className="text-lg font-bold text-[var(--color-ink)]">
                {editingProductId ? 'Редактировать товар' : 'Новый товар'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 w-9 rounded-full border border-[var(--color-border)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Название *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="input-field"
                  placeholder="Тестостерон Энантат 300мг"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Артикул</label>
                <input
                  type="text"
                  value={productForm.sku}
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                  className="input-field price"
                  placeholder="72313"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Бренд</label>
                <input
                  type="text"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  className="input-field"
                  placeholder="Pharmacom Labs / Hilma Biocare"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Категория</label>
                <select
                  value={CANONICAL_CATEGORIES.includes(productForm.category as (typeof CANONICAL_CATEGORIES)[number]) ? productForm.category : '__custom'}
                  onChange={(e) => {
                    if (e.target.value !== '__custom') setProductForm({ ...productForm, category: e.target.value });
                  }}
                  className="input-field text-sm"
                >
                  {CANONICAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  {!CANONICAL_CATEGORIES.includes(productForm.category as (typeof CANONICAL_CATEGORIES)[number]) && (
                    <option value="__custom">{productForm.category || 'Другая'}</option>
                  )}
                </select>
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
                  placeholder="10 мл / 100 табл"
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
            <div className="flex flex-wrap gap-5 pt-1">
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
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isVisible !== false}
                  onChange={(e) => setProductForm({ ...productForm, isVisible: e.target.checked })}
                  className="accent-[var(--color-accent)] w-4 h-4"
                />
                Показывать на сайте
              </label>
            </div>
            <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
              <label className="block text-xs font-bold uppercase text-[var(--color-muted)]">
                Фотографии (до 5 шт.)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="btn btn-soft !min-h-[38px] px-3 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingPhoto ? 'Загрузка...' : 'Загрузить файл'}
                  <input type="file" accept="image/*" onChange={handleUploadFile} className="hidden" />
                </label>
                <div className="flex flex-1 gap-2">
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
                    + URL
                  </button>
                </div>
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
              <label className="block text-xs font-bold uppercase text-[var(--color-muted)]">Варианты / фасовка</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                  placeholder="10 ампул / 100 табл"
                  className="input-field !min-h-[38px] text-xs"
                />
                <input
                  type="number"
                  value={variantPrice}
                  onChange={(e) => setVariantPrice(e.target.value)}
                  placeholder="Цена ₸"
                  className="input-field !min-h-[38px] w-28 text-xs price"
                />
                <button type="button" onClick={addVariant} className="btn btn-secondary !min-h-[38px] px-3 text-xs">+</button>
              </div>
              {productForm.variants.map((v) => (
                <div key={v.id} className="flex items-center justify-between text-xs bg-[#f7f8f6] px-3 py-1.5 rounded-lg">
                  <span>{v.label} — {formatKzt(v.price)}</span>
                  <button type="button" onClick={() => removeVariant(v.id)} className="text-[var(--color-danger)]">Удалить</button>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={handleSaveProduct} className="btn btn-primary flex-1">
                <Save className="w-4 h-4" />
                {editingProductId ? 'Сохранить изменения' : 'Добавить товар'}
              </button>
              <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}