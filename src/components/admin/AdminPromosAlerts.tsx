import { useState } from 'react';
import { Bell, CheckCircle2, Edit2, Mail, Send, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { Combo, PromoCode } from '../../types';
import { formatKzt } from '../../lib/utils';
interface AdminPromosAlertsProps {
  onNotify: (msg: string) => void;
}
export default function AdminPromosAlerts({ onNotify }: AdminPromosAlertsProps) {
  const {
    products,
    combos,
    promoCodes,
    stockAlerts,
    addCombo,
    updateCombo,
    deleteCombo,
    upsertPromo,
    deletePromo,
    updateAlertStatus,
    deleteAlert,
    uploadImage,
  } = useStore();
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoPercentInput, setPromoPercentInput] = useState('10');
  const [promoDescInput, setPromoDescInput] = useState('');
  const [editingComboId, setEditingComboId] = useState<string | null>(null);
  const [comboForm, setComboForm] = useState<Partial<Combo>>({
    name: '',
    description: '',
    discountPrice: 0,
    imageUrl: '',
    productIds: [],
  });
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
    onNotify('Промокод сохранён');
  };
  const handleSaveCombo = async () => {
    if (!comboForm.name || !comboForm.discountPrice || !comboForm.productIds?.length) return;
    if (editingComboId) {
      await updateCombo(editingComboId, comboForm);
      onNotify('Комбо обновлено');
    } else {
      await addCombo(comboForm as Omit<Combo, 'id'>);
      onNotify('Комбо создано');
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
  const handleComboUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, 'combos');
    setComboForm({ ...comboForm, imageUrl: url });
    onNotify('Фото комбо загружено');
  };
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Bell className="w-5 h-5 text-[var(--color-accent)]" />
              Заявки «Уведомить о поступлении» и подписки ({stockAlerts.length})
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Когда вы переводите препарат обратно в статус «В наличии», система отправляет Email (если настроен RESEND_API_KEY) и список в Telegram. Либо отметьте контакт вручную ниже.
            </p>
          </div>
        </div>
        <div className="surface-card divide-y divide-[var(--color-border)]">
          {stockAlerts.length === 0 ? (
            <p className="p-6 text-center text-sm text-[var(--color-muted)]">Заявок пока нет</p>
          ) : (
            stockAlerts.map((a) => {
              const isEmail = a.contact.includes('@') && a.contact.includes('.');
              const isTg = a.contact.startsWith('@') || a.contact.toLowerCase().includes('t.me');
              const tgHref = a.contact.startsWith('@')
                ? `https://t.me/${a.contact.slice(1)}`
                : a.contact.includes('t.me')
                  ? a.contact
                  : '';
              return (
                <div key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[var(--color-ink)]">{a.contact}</span>
                      <span className={`tag ${a.processed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                        {a.processed ? 'Уведомлён' : 'Ожидает'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)]">
                      {a.productName} · {new Date(a.createdAt).toLocaleString('ru-RU')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isEmail && (
                      <a href={`mailto:${a.contact}`} className="btn btn-secondary !min-h-[34px] px-3 text-xs">
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </a>
                    )}
                    {isTg && tgHref && (
                      <a href={tgHref} target="_blank" rel="noreferrer" className="btn btn-telegram !min-h-[34px] px-3 text-xs">
                        <Send className="w-3.5 h-3.5" />
                        Telegram
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => updateAlertStatus(a.id, !a.processed)}
                      className="btn btn-soft !min-h-[34px] px-3 text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {a.processed ? 'Вернуть' : 'Отметить'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAlert(a.id)}
                      className="p-2 bg-[#fef2f2] text-[var(--color-danger)] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleCreatePromo} className="surface-card p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold">Промокоды</h2>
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
          <button type="submit" className="btn btn-primary w-full">Сохранить промокод</button>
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
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
          <label className="btn btn-soft !min-h-[38px] text-xs cursor-pointer w-full">
            <Upload className="w-3.5 h-3.5" />
            Загрузить фото комбо
            <input type="file" accept="image/*" onChange={handleComboUpload} className="hidden" />
          </label>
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
      </section>
    </div>
  );
}