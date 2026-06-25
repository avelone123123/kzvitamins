import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Product, Combo, SocialLink } from '../types';
import { Plus, Trash2, Edit2, Package, Tag, Save, Lock, LogOut, Paintbrush, Link as LinkIcon } from 'lucide-react';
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
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-neutral-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Вход в CRM</h1>
          <p className="text-neutral-400 mb-8">Введите пароль администратора для доступа</p>
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setLoginError(false); }}
              placeholder="Пароль"
              className={`w-full bg-neutral-950 border ${loginError ? 'border-red-500' : 'border-neutral-800'} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors`}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  if (!login(password)) setLoginError(true);
                }
              }}
            />
            {loginError && <p className="text-red-500 text-sm text-left">Неверный пароль</p>}
            <button
              onClick={() => {
                if (!login(password)) setLoginError(true);
              }}
              className="w-full bg-white text-black hover:bg-neutral-200 py-3 rounded-xl font-bold transition-colors"
            >
              Войти
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Управление магазином</h1>
          <p className="text-neutral-400">Добавляйте товары и создавайте комбо-наборы</p>
        </div>
        <button onClick={logout} className="flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-4 py-2 rounded-xl text-neutral-400 hover:text-white transition-colors font-medium">
          <LogOut className="w-4 h-4" />
          Выйти
        </button>
      </div>
      <div className="flex gap-4 border-b border-neutral-800 pb-px overflow-x-auto">
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'products' ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-neutral-300'}`}
        >
          <Package className="w-5 h-5" />
          Товары
        </button>
        <button
          onClick={() => setActiveTab('combos')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'combos' ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-neutral-300'}`}
        >
          <Tag className="w-5 h-5" />
          Комбо наборы
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'settings' ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-neutral-300'}`}
        >
          <Paintbrush className="w-5 h-5" />
          Настройки сайта
        </button>
      </div>
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 h-fit">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              {editingProductId ? 'Редактировать товар' : 'Новый товар'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Название</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={e => setProductForm({...productForm, name: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                  placeholder="Протеин Whey..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Категория</label>
                <input
                  type="text"
                  value={productForm.category}
                  onChange={e => setProductForm({...productForm, category: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                  placeholder="Протеин, Креатин..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Цена (тг)</label>
                <input
                  type="number"
                  value={productForm.price || ''}
                  onChange={e => setProductForm({...productForm, price: Number(e.target.value)})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Фото товара (загрузить с устройства)</label>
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
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2 text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 focus:outline-none focus:border-white transition-colors cursor-pointer"
                />
                {productForm.imageUrl && <img src={productForm.imageUrl} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded-xl border border-neutral-800" />}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Описание</label>
                <textarea
                  value={productForm.description}
                  onChange={e => setProductForm({...productForm, description: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors min-h-[100px]"
                ></textarea>
              </div>
              <button
                onClick={handleSaveProduct}
                className="w-full bg-white text-black hover:bg-neutral-200 py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors mt-6"
              >
                {editingProductId ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {editingProductId ? 'Сохранить' : 'Добавить'}
              </button>
              {editingProductId && (
                <button
                  onClick={() => { setEditingProductId(null); setProductForm({ name: '', description: '', price: 0, imageUrl: '', category: '' }); }}
                  className="w-full bg-neutral-800 text-white hover:bg-neutral-700 py-3 rounded-xl font-medium transition-colors"
                >
                  Отмена
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {products.map(p => (
              <div key={p.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">Нет</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold truncate">{p.name}</h3>
                  <p className="text-neutral-400 text-sm truncate">{p.category} • {p.price} тг</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editProduct(p)} className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteProduct(p.id)} className="p-2 bg-red-900/30 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div className="text-center py-12 text-neutral-500 border border-dashed border-neutral-800 rounded-3xl">
                Нет товаров
              </div>
            )}
          </div>
        </div>
      )}
      {activeTab === 'combos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 h-fit">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              {editingComboId ? 'Редактировать комбо' : 'Новое комбо'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Название комбо</label>
                <input
                  type="text"
                  value={comboForm.name}
                  onChange={e => setComboForm({...comboForm, name: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Цена со скидкой (тг)</label>
                <input
                  type="number"
                  value={comboForm.discountPrice || ''}
                  onChange={e => setComboForm({...comboForm, discountPrice: Number(e.target.value)})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Фото комбо (загрузить с устройства)</label>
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
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2 text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 focus:outline-none focus:border-white transition-colors cursor-pointer"
                />
                {comboForm.imageUrl && <img src={comboForm.imageUrl} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded-xl border border-neutral-800" />}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Выберите товары для комбо</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {products.map(p => (
                    <label key={p.id} className="flex items-center gap-3 p-2 hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={comboForm.productIds?.includes(p.id) || false}
                        onChange={() => toggleProductInCombo(p.id)}
                        className="w-4 h-4 rounded border-neutral-700 text-white bg-neutral-900 focus:ring-0 focus:ring-offset-0 accent-white"
                      />
                      <span className="text-sm">{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Описание</label>
                <textarea
                  value={comboForm.description}
                  onChange={e => setComboForm({...comboForm, description: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors min-h-[80px]"
                ></textarea>
              </div>
              <button
                onClick={handleSaveCombo}
                className="w-full bg-white text-black hover:bg-neutral-200 py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors mt-6"
              >
                {editingComboId ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {editingComboId ? 'Сохранить' : 'Создать комбо'}
              </button>
              {editingComboId && (
                <button
                  onClick={() => { setEditingComboId(null); setComboForm({ name: '', description: '', discountPrice: 0, imageUrl: '', productIds: [] }); }}
                  className="w-full bg-neutral-800 text-white hover:bg-neutral-700 py-3 rounded-xl font-medium transition-colors"
                >
                  Отмена
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {combos.map(c => (
              <div key={c.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex gap-4 items-center">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                  {c.imageUrl ? (
                    <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">Нет</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate">{c.name}</h3>
                  <p className="text-neutral-400 text-sm mb-1">{c.discountPrice} тг</p>
                  <div className="flex gap-1 flex-wrap">
                    {c.productIds.map(id => {
                      const product = products.find(p => p.id === id);
                      return product ? (
                        <span key={id} className="text-xs bg-neutral-800 text-neutral-300 px-2 py-1 rounded-md">
                          {product.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editCombo(c)} className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteCombo(c.id)} className="p-2 bg-red-900/30 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {combos.length === 0 && (
              <div className="text-center py-12 text-neutral-500 border border-dashed border-neutral-800 rounded-3xl">
                Нет комбо-наборов
              </div>
            )}
          </div>
        </div>
      )}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
            <h2 className="text-xl font-bold mb-6">Тексты на главной</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Заголовок (Hero)</label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={e => setHeroTitle(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Подзаголовок</label>
                <textarea
                  value={heroSubtitle}
                  onChange={e => setHeroSubtitle(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors min-h-[80px]"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Текст в футере</label>
                <input
                  type="text"
                  value={footerText}
                  onChange={e => setFooterText(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <button
                onClick={handleSaveSettings}
                className="w-full bg-white text-black hover:bg-neutral-200 py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors mt-4"
              >
                <Save className="w-5 h-5" />
                Сохранить настройки
              </button>
            </div>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <LinkIcon className="w-5 h-5" />
              Соцсети в футере
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Название (Telegram, Instagram...)</label>
                <input
                  type="text"
                  value={newSocialName}
                  onChange={e => setNewSocialName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                  placeholder="Telegram"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Ссылка</label>
                <input
                  type="text"
                  value={newSocialUrl}
                  onChange={e => setNewSocialUrl(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white transition-colors"
                  placeholder="https://t.me/kzvitamins"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Иконка (загрузить с устройства)</label>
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
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2 text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 focus:outline-none focus:border-white transition-colors cursor-pointer"
                />
                {newSocialIcon && <img src={newSocialIcon} alt="Preview" className="mt-2 h-10 w-10 object-contain rounded-lg border border-neutral-800" />}
              </div>
              <button
                onClick={addSocialLink}
                className="w-full bg-neutral-800 hover:bg-neutral-700 text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Добавить соцсеть
              </button>
              <div className="space-y-3 mt-4">
                {socialLinks.map(link => (
                  <div key={link.id} className="flex items-center gap-3 bg-neutral-950 border border-neutral-800 rounded-xl p-3">
                    {link.iconUrl && (
                      <img src={link.iconUrl} alt={link.name} className="w-8 h-8 object-contain rounded-lg" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{link.name}</p>
                      <p className="text-neutral-500 text-xs truncate">{link.url}</p>
                    </div>
                    <button
                      onClick={() => removeSocialLink(link.id)}
                      className="p-1.5 text-red-500 hover:bg-red-900/30 rounded-lg transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              {socialLinks.length > 0 && (
                <button
                  onClick={handleSaveSettings}
                  className="w-full bg-white text-black hover:bg-neutral-200 py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors mt-4"
                >
                  <Save className="w-5 h-5" />
                  Сохранить всё
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
