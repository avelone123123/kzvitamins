import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Product, Combo, SocialLink } from '../types';
import { Plus, Trash2, Edit2, Package, Tag, Save, Lock, LogOut, Paintbrush, Link as LinkIcon, CreditCard } from 'lucide-react';

export default function Admin() {
  const { products, combos, addProduct, updateProduct, deleteProduct, addCombo, updateCombo, deleteCombo, isAuthenticated, login, logout, settings, updateSettings } = useStore();
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'combos' | 'settings'>('products');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '', description: '', price: 0, imageUrl: '', category: ''
  });
  const [editingComboId, setEditingComboId] = useState<string | null>(null);
  const [comboForm, setComboForm] = useState<Partial<Combo>>({
    name: '', description: '', discountPrice: 0, imageUrl: '', productIds: []
  });
  const [heroTitle, setHeroTitle] = useState(settings.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle);
  const [footerText, setFooterText] = useState(settings.footerText);
  const [donationAlertsUrl, setDonationAlertsUrl] = useState(settings.donationAlertsUrl || '');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(settings.socialLinks);
  const [newSocialName, setNewSocialName] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');
  const [newSocialIcon, setNewSocialIcon] = useState('');

  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price) return;
    if (editingProductId) {
      updateProduct(editingProductId, productForm);
    } else {
      addProduct(productForm as Omit<Product, 'id'>);
    }
    setProductForm({ name: '', description: '', price: 0, imageUrl: '', category: '' });
    setEditingProductId(null);
  };
  const editProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm(p);
  };
  const handleSaveCombo = () => {
    if (!comboForm.name || !comboForm.discountPrice || !comboForm.productIds?.length) return;
    if (editingComboId) {
      updateCombo(editingComboId, comboForm);
    } else {
      addCombo(comboForm as Omit<Combo, 'id'>);
    }
    setComboForm({ name: '', description: '', discountPrice: 0, imageUrl: '', productIds: [] });
    setEditingComboId(null);
  };
  const editCombo = (c: Combo) => {
    setEditingComboId(c.id);
    setComboForm(c);
  };
  const toggleProductInCombo = (productId: string) => {
    const currentIds = comboForm.productIds || [];
    if (currentIds.includes(productId)) {
      setComboForm({ ...comboForm, productIds: currentIds.filter(id => id !== productId) });
    } else {
      setComboForm({ ...comboForm, productIds: [...currentIds, productId] });
    }
  };
  const handleSaveSettings = () => {
    updateSettings({
      heroTitle,
      heroSubtitle,
      footerText,
      socialLinks,
      donationAlertsUrl,
    });
  };
  const addSocialLink = () => {
    if (!newSocialName || !newSocialUrl) return;
    const link: SocialLink = {
      id: Date.now().toString(),
      name: newSocialName,
      url: newSocialUrl,
      iconUrl: newSocialIcon,
    };
    setSocialLinks([...socialLinks, link]);
    setNewSocialName('');
    setNewSocialUrl('');
    setNewSocialIcon('');
  };
  const removeSocialLink = (id: string) => {
    setSocialLinks(socialLinks.filter(l => l.id !== id));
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
              onChange={e => { setPassword(e.target.value); setLoginError(false); }}
              placeholder="Пароль (admin123)"
              className={`input-field ${loginError ? '!border-[var(--color-danger)]' : ''}`}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  if (!login(password)) setLoginError(true);
                }
              }}
            />
            {loginError && <p className="text-[var(--color-danger)] text-sm text-left">Неверный пароль</p>}
            <button
              onClick={() => {
                if (!login(password)) setLoginError(true);
              }}
              className="btn btn-primary w-full py-3"
            >
              Войти
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-ink)] mb-2">Панель управления</h1>
          <p className="text-[var(--color-muted)]">Управление товарами, комбо-наборами и настройками</p>
        </div>
        <button onClick={logout} className="btn btn-secondary py-2">
          <LogOut className="w-4 h-4" />
          Выйти
        </button>
      </div>
      <div className="flex gap-2 border-b border-[var(--color-border)] overflow-x-auto custom-scrollbar pb-px">
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 px-3 font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'products' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'}`}
        >
          <Package className="w-4 h-4" />
          Товары
        </button>
        <button
          onClick={() => setActiveTab('combos')}
          className={`pb-4 px-3 font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'combos' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'}`}
        >
          <Tag className="w-4 h-4" />
          Комбо наборы
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-4 px-3 font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'settings' ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'}`}
        >
          <Paintbrush className="w-4 h-4" />
          Настройки сайта
        </button>
      </div>
      
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 surface-card p-6 h-fit">
            <h2 className="text-lg font-bold text-[var(--color-ink)] mb-5">
              {editingProductId ? 'Редактировать товар' : 'Новый товар'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Название</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={e => setProductForm({...productForm, name: e.target.value})}
                  className="input-field"
                  placeholder="Протеин Whey..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Категория</label>
                <input
                  type="text"
                  value={productForm.category}
                  onChange={e => setProductForm({...productForm, category: e.target.value})}
                  className="input-field"
                  placeholder="Протеин, Витамины..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Цена (₸)</label>
                <input
                  type="number"
                  value={productForm.price || ''}
                  onChange={e => setProductForm({...productForm, price: Number(e.target.value)})}
                  className="input-field price"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Фото товара</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setProductForm({...productForm, imageUrl: reader.result as string});
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-sm text-[var(--color-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-accent-soft)] file:text-[var(--color-accent)] hover:file:bg-[#bbf7d0] cursor-pointer"
                />
                {productForm.imageUrl && <img src={productForm.imageUrl} alt="Preview" className="mt-3 h-20 w-20 object-cover rounded-xl border border-[var(--color-border)]" />}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Описание</label>
                <textarea
                  value={productForm.description}
                  onChange={e => setProductForm({...productForm, description: e.target.value})}
                  className="input-field min-h-[100px] resize-y"
                ></textarea>
              </div>
              <button
                onClick={handleSaveProduct}
                className="btn btn-primary w-full"
              >
                {editingProductId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingProductId ? 'Сохранить' : 'Добавить'}
              </button>
              {editingProductId && (
                <button
                  onClick={() => { setEditingProductId(null); setProductForm({ name: '', description: '', price: 0, imageUrl: '', category: '' }); }}
                  className="btn btn-secondary w-full"
                >
                  Отмена
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-2 space-y-3">
            {products.map(p => (
              <div key={p.id} className="surface-card p-4 flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#f5f5f4] flex-shrink-0">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-xs">Нет</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[var(--color-ink)] truncate">{p.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-[var(--color-muted)]">{p.category}</span>
                    <span className="w-1 h-1 rounded-full bg-[var(--color-border)]"></span>
                    <span className="price text-sm font-bold">{p.price.toLocaleString()} ₸</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editProduct(p)} className="p-2 bg-[#f5f5f4] hover:bg-[#e7e5e4] text-[var(--color-ink)] rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteProduct(p.id)} className="p-2 bg-[#fef2f2] hover:bg-[#fee2e2] text-[var(--color-danger)] rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div className="text-center py-12 text-[var(--color-muted)] border border-dashed border-[var(--color-border)] rounded-[var(--radius-card)]">
                Нет добавленных товаров
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'combos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 surface-card p-6 h-fit">
            <h2 className="text-lg font-bold text-[var(--color-ink)] mb-5">
              {editingComboId ? 'Редактировать комбо' : 'Новое комбо'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Название комбо</label>
                <input
                  type="text"
                  value={comboForm.name}
                  onChange={e => setComboForm({...comboForm, name: e.target.value})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Цена со скидкой (₸)</label>
                <input
                  type="number"
                  value={comboForm.discountPrice || ''}
                  onChange={e => setComboForm({...comboForm, discountPrice: Number(e.target.value)})}
                  className="input-field price"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Фото комбо</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setComboForm({...comboForm, imageUrl: reader.result as string});
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-sm text-[var(--color-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-accent-soft)] file:text-[var(--color-accent)] hover:file:bg-[#bbf7d0] cursor-pointer"
                />
                {comboForm.imageUrl && <img src={comboForm.imageUrl} alt="Preview" className="mt-3 h-20 w-20 object-cover rounded-xl border border-[var(--color-border)]" />}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-2">Выберите товары для комбо</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar bg-[#fafaf9] p-3 rounded-[var(--radius-button)] border border-[var(--color-border)]">
                  {products.map(p => (
                    <label key={p.id} className="flex items-center gap-3 p-2 hover:bg-[#f5f5f4] rounded-lg cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={comboForm.productIds?.includes(p.id) || false}
                        onChange={() => toggleProductInCombo(p.id)}
                        className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-accent)] focus:ring-[var(--color-accent)]"
                      />
                      <span className="text-sm font-medium text-[var(--color-ink)]">{p.name}</span>
                    </label>
                  ))}
                  {products.length === 0 && <p className="text-sm text-[var(--color-muted)]">Нет товаров в каталоге</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Описание</label>
                <textarea
                  value={comboForm.description}
                  onChange={e => setComboForm({...comboForm, description: e.target.value})}
                  className="input-field min-h-[80px]"
                ></textarea>
              </div>
              <button
                onClick={handleSaveCombo}
                className="btn btn-primary w-full"
              >
                {editingComboId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingComboId ? 'Сохранить' : 'Создать комбо'}
              </button>
              {editingComboId && (
                <button
                  onClick={() => { setEditingComboId(null); setComboForm({ name: '', description: '', discountPrice: 0, imageUrl: '', productIds: [] }); }}
                  className="btn btn-secondary w-full"
                >
                  Отмена
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-2 space-y-3">
            {combos.map(c => (
              <div key={c.id} className="surface-card p-4 flex gap-4 items-center">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#f5f5f4] flex-shrink-0">
                  {c.imageUrl ? (
                    <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-xs">Нет</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[var(--color-ink)] text-base truncate mb-1">{c.name}</h3>
                  <p className="price text-[var(--color-ink)] text-sm mb-2 font-bold">{c.discountPrice.toLocaleString()} ₸</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {c.productIds.map(id => {
                      const product = products.find(p => p.id === id);
                      return product ? (
                        <span key={id} className="text-[10px] font-bold uppercase tracking-wider bg-[#f5f5f4] text-[var(--color-muted)] px-2 py-1 rounded-md">
                          {product.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editCombo(c)} className="p-2 bg-[#f5f5f4] hover:bg-[#e7e5e4] text-[var(--color-ink)] rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteCombo(c.id)} className="p-2 bg-[#fef2f2] hover:bg-[#fee2e2] text-[var(--color-danger)] rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {combos.length === 0 && (
              <div className="text-center py-12 text-[var(--color-muted)] border border-dashed border-[var(--color-border)] rounded-[var(--radius-card)]">
                Нет комбо-наборов
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-6">
            <h2 className="text-lg font-bold text-[var(--color-ink)] mb-5">Тексты на главной</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Заголовок (Hero)</label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={e => setHeroTitle(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Подзаголовок</label>
                <textarea
                  value={heroSubtitle}
                  onChange={e => setHeroSubtitle(e.target.value)}
                  className="input-field min-h-[80px]"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Текст в футере</label>
                <input
                  type="text"
                  value={footerText}
                  onChange={e => setFooterText(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
            
            <h2 className="text-lg font-bold text-[var(--color-ink)] mb-5 mt-8 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#f97316]" />
              Оплата DonationAlerts
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Ссылка на донат (DonationAlerts)</label>
                <input
                  type="url"
                  value={donationAlertsUrl}
                  onChange={e => setDonationAlertsUrl(e.target.value)}
                  className="input-field"
                  placeholder="https://www.donationalerts.com/r/kzvitamins"
                />
                <p className="text-xs text-[var(--color-muted)] mt-1.5">Если заполнено, в корзине появится кнопка онлайн-оплаты через DonationAlerts (карты, крипта).</p>
              </div>
              <button
                onClick={handleSaveSettings}
                className="btn btn-primary w-full mt-2"
              >
                <Save className="w-4 h-4" />
                Сохранить настройки
              </button>
            </div>
          </div>
          
          <div className="surface-card p-6">
            <h2 className="text-lg font-bold text-[var(--color-ink)] mb-5 flex items-center gap-2">
              <LinkIcon className="w-5 h-5" />
              Соцсети в футере
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Название (Telegram, Instagram...)</label>
                <input
                  type="text"
                  value={newSocialName}
                  onChange={e => setNewSocialName(e.target.value)}
                  className="input-field"
                  placeholder="Telegram"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Ссылка</label>
                <input
                  type="text"
                  value={newSocialUrl}
                  onChange={e => setNewSocialUrl(e.target.value)}
                  className="input-field"
                  placeholder="https://t.me/kzvitamins"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Иконка</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setNewSocialIcon(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-sm text-[var(--color-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-accent-soft)] file:text-[var(--color-accent)] hover:file:bg-[#bbf7d0] cursor-pointer"
                />
                {newSocialIcon && <img src={newSocialIcon} alt="Preview" className="mt-2 h-10 w-10 object-contain rounded-lg border border-[var(--color-border)] bg-[#f5f5f4]" />}
              </div>
              <button
                onClick={addSocialLink}
                className="btn btn-secondary w-full"
              >
                <Plus className="w-4 h-4" />
                Добавить соцсеть
              </button>
              
              <div className="space-y-2 mt-6">
                {socialLinks.map(link => (
                  <div key={link.id} className="flex items-center gap-3 bg-[#fafaf9] border border-[var(--color-border)] rounded-xl p-3">
                    {link.iconUrl ? (
                      <img src={link.iconUrl} alt={link.name} className="w-8 h-8 object-contain rounded-lg" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-[#f5f5f4] flex items-center justify-center text-xs font-bold text-[var(--color-muted)]">
                        {link.name[0]}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-[var(--color-ink)] truncate">{link.name}</p>
                      <p className="text-[var(--color-muted)] text-xs truncate">{link.url}</p>
                    </div>
                    <button
                      onClick={() => removeSocialLink(link.id)}
                      className="p-1.5 text-[var(--color-muted)] hover:bg-[#fef2f2] hover:text-[var(--color-danger)] rounded-lg transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {socialLinks.length === 0 && (
                  <p className="text-sm text-[var(--color-muted)] text-center py-4">Нет добавленных соцсетей</p>
                )}
              </div>
              
              {socialLinks.length > 0 && (
                <button
                  onClick={handleSaveSettings}
                  className="btn btn-primary w-full mt-4"
                >
                  <Save className="w-4 h-4" />
                  Сохранить соцсети
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
