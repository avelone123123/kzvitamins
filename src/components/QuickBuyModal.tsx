import { useState } from 'react';
import { X, Zap, CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getEdgeFunctionUrl, SUPABASE_ANON_KEY } from '../lib/supabase';
import { formatKzt, formatPhoneInput, isValidKzPhone, trackAnalyticsEvent } from '../lib/utils';
interface QuickBuyModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: {
    id: string;
    name: string;
    variantLabel?: string;
    price: number;
  } | null;
}
export default function QuickBuyModal({ isOpen, onClose, item }: QuickBuyModalProps) {
  const { settings, utm } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+7 ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  if (!isOpen || !item) return null;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Укажите ваше имя');
      return;
    }
    if (!isValidKzPhone(phone)) {
      setError('Введите корректный номер телефона в формате +7');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const resp = await fetch(getEdgeFunctionUrl('submit-order'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          customer_name: name.trim(),
          phone,
          city: 'Уточнить у клиента',
          delivery_method: 'Быстрый заказ (1 клик)',
          payment_method: 'Уточнить у менеджера',
          items: [
            {
              id: item.id,
              name: item.name,
              variantLabel: item.variantLabel || '',
              price: item.price,
              quantity: 1,
            },
          ],
          ...utm,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || 'Ошибка оформления');
      setOrderNumber(data.orderNumber);
      trackAnalyticsEvent(
        'Purchase',
        { transaction_id: data.orderNumber, value: item.price, currency: 'KZT' },
        settings.ymId,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить заказ');
    } finally {
      setLoading(false);
    }
  };
  const waText = `Здравствуйте! Быстрый заказ: ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} за ${formatKzt(item.price)}.${orderNumber ? ` Номер: ${orderNumber}.` : ''} Имя: ${name || 'не указано'}, тел: ${phone}`;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4" onClick={onClose}>
      <div className="overlay-backdrop" />
      <div
        className="relative bg-white w-full max-w-md rounded-2xl p-6 shadow-[var(--shadow-elevated)] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 h-9 w-9 rounded-full border border-[var(--color-border)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          aria-label="Закрыть"
        >
          <X className="w-4 h-4" />
        </button>
        {orderNumber ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-ink)]">Заявка принята</h3>
            <p className="text-sm text-[var(--color-muted)]">
              Номер заказа: <span className="price text-[var(--color-ink)]">{orderNumber}</span>
            </p>
            <p className="text-sm text-[var(--color-muted)]">
              Менеджер свяжется с вами в ближайшее время и рассчитает финальную стоимость с учётом скидки.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <a
                href={`https://wa.me/${settings.whatsappPhone}?text=${encodeURIComponent(waText)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp w-full"
              >
                <MessageCircle className="w-4 h-4" />
                Написать в WhatsApp
              </a>
              <button type="button" onClick={onClose} className="btn btn-secondary w-full">
                Закрыть
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-[var(--color-accent)] font-bold text-sm uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              Купить в 1 клик
            </div>
            <div className="bg-[#f7f8f6] border border-[var(--color-border)] rounded-xl p-3">
              <p className="font-bold text-sm text-[var(--color-ink)]">{item.name}</p>
              {item.variantLabel && <p className="text-xs text-[var(--color-muted)] mt-0.5">{item.variantLabel}</p>}
              <p className="price text-lg text-[var(--color-ink)] mt-1">{formatKzt(item.price)}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Ваше имя</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="Алексей"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Телефон</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                className="input-field price"
                placeholder="+7 (700) 000-00-00"
                required
              />
            </div>
            {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}
            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3.5">
              {loading ? 'Отправляем...' : 'Оформить быстрый заказ'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
