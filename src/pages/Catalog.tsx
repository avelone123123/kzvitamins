import { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CANONICAL_CATEGORIES } from '../lib/mappers';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
type SortKey = 'popular' | 'price_asc' | 'price_desc' | 'newest';
const PRESET_GOALS = ['Масса', 'Сушка', 'Выносливость', 'Иммунитет', 'ПКТ', 'Здоровье'];
export default function Catalog() {
  const { category: routeCategory } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    routeCategory ? decodeURIComponent(routeCategory) : searchParams.get('category') || '',
  );
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [selectedGoal, setSelectedGoal] = useState(searchParams.get('goal') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  useEffect(() => {
    setSelectedCategory(routeCategory ? decodeURIComponent(routeCategory) : searchParams.get('category') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    setSelectedGoal(searchParams.get('goal') || '');
    setSearch(searchParams.get('q') || '');
  }, [routeCategory, searchParams]);
  useEffect(() => {
    document.title = selectedCategory
      ? `${selectedCategory} — Каталог KZVitamins`
      : 'Каталог спортивного питания и витаминов — KZVitamins';
  }, [selectedCategory]);
  const visibleProducts = useMemo(
    () => products.filter((p) => p.isVisible !== false),
    [products],
  );
  const categories = useMemo(
    () => [
      ...new Set([
        ...CANONICAL_CATEGORIES,
        ...visibleProducts.map((p) => p.category).filter(Boolean),
      ]),
    ],
    [visibleProducts],
  );
  const brands = useMemo(
    () => [...new Set(visibleProducts.map((p) => p.brand).filter(Boolean))],
    [visibleProducts],
  );
  const goals = useMemo(() => {
    const fromDb = visibleProducts.map((p) => p.goal).filter(Boolean);
    return [...new Set([...fromDb, ...PRESET_GOALS])];
  }, [visibleProducts]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    const list = visibleProducts.filter((p) => {
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (selectedGoal && p.goal.toLowerCase() !== selectedGoal.toLowerCase()) return false;
      if (onlyInStock && p.stockStatus !== 'in_stock') return false;
      const effectivePrice = p.variants[0]?.price ?? p.price;
      if (effectivePrice < min || effectivePrice > max) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.brand} ${p.category} ${p.goal} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => (a.variants[0]?.price ?? a.price) - (b.variants[0]?.price ?? b.price));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => (b.variants[0]?.price ?? b.price) - (a.variants[0]?.price ?? a.price));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.sortOrder - b.sortOrder);
    } else {
      sorted.sort((a, b) => Number(b.isHit) - Number(a.isHit) || a.sortOrder - b.sortOrder);
    }
    return sorted;
  }, [visibleProducts, search, selectedCategory, selectedBrand, selectedGoal, minPrice, maxPrice, onlyInStock, sortBy]);
  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedGoal('');
    setMinPrice('');
    setMaxPrice('');
    setOnlyInStock(false);
    setSortBy('popular');
    setSearchParams({});
  };
  const FilterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black uppercase tracking-wider text-[var(--color-ink)]">Фильтры</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-accent)]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Сбросить
        </button>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Категория</p>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              !selectedCategory
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold'
                : 'text-[var(--color-ink)] hover:bg-[#f3f4f6]'
            }`}
          >
            Все категории
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold'
                  : 'text-[var(--color-ink)] hover:bg-[#f3f4f6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      {brands.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Бренд</p>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="input-field !min-h-[42px] text-sm"
          >
            <option value="">Все бренды</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Цель</p>
        <div className="flex flex-wrap gap-1.5">
          {goals.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGoal(selectedGoal === g ? '' : g)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                selectedGoal === g
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-zinc-400'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">Цена (₸)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="От"
            className="input-field !min-h-[40px] text-sm price"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="До"
            className="input-field !min-h-[40px] text-sm price"
          />
        </div>
      </div>
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={onlyInStock}
          onChange={(e) => setOnlyInStock(e.target.checked)}
          className="w-4 h-4 accent-[var(--color-accent)] rounded"
        />
        <span className="text-sm font-medium text-[var(--color-ink)]">Только в наличии</span>
      </label>
    </div>
  );
  return (
    <div className="space-y-6">
      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[var(--color-ink)]">Главная</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-[var(--color-ink)]">Каталог</Link>
        {selectedCategory && (
          <>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-semibold">{selectedCategory}</span>
          </>
        )}
      </div>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[var(--color-ink)]">
            {selectedCategory || 'Каталог продукции'}
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">Найдено товаров: {filtered.length}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[var(--color-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию, бренду..."
              className="input-field !pl-10 rounded-full text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden btn btn-secondary rounded-full flex-1"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Фильтры
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="input-field !w-auto rounded-full text-sm font-semibold pr-8"
              aria-label="Сортировка"
            >
              <option value="popular">Популярные</option>
              <option value="price_asc">Дешевле</option>
              <option value="price_desc">Дороже</option>
              <option value="newest">Новинки</option>
            </select>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 surface-card p-5 sticky top-24">
          {FilterContent}
        </aside>
        <div className="lg:col-span-9">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} onQuickOpen={setSelectedProduct} />
              ))}
            </div>
          ) : (
            <div className="surface-card p-10 text-center space-y-3">
              <p className="text-lg font-bold text-[var(--color-ink)]">По вашему запросу ничего не найдено</p>
              <p className="text-sm text-[var(--color-muted)]">Попробуйте изменить параметры фильтра или сбросить поиск.</p>
              <button type="button" onClick={resetFilters} className="btn btn-primary rounded-full">
                Сбросить фильтры
              </button>
            </div>
          )}
        </div>
      </div>
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden" onClick={() => setMobileFiltersOpen(false)}>
          <div className="overlay-backdrop" />
          <div
            className="fixed bottom-0 left-0 right-0 max-h-[85dvh] bg-white rounded-t-3xl p-5 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--color-border)]">
              <span className="font-bold text-base">Фильтры каталога</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-9 w-9 rounded-full border border-[var(--color-border)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn btn-primary w-full mt-6 rounded-full"
            >
              Показать товары ({filtered.length})
            </button>
          </div>
        </div>
      )}
      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}