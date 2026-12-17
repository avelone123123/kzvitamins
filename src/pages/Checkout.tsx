import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Send, ShoppingBag, Tag, Truck, ArrowLeft, CreditCard, ShieldCheck, Copy } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatKzt, formatPhoneInput, isValidKzPhone, trackAnalyticsEvent } from '../lib/utils';
const DELIVERY_OPTIONS = [
  'Курьер по городу / РК',
  'Пункт выдачи (СДЭК / InDrive)',
  'Казпочта по Казахстану',
];
const PAYMENT_OPTIONS = [
  'Менеджер выставит счёт',
  'Банковская карта',
  'Криптовалюта (USDT)',
];
export default function Checkout() {
  const {
    cart,
    appliedPromoCode,
    applyPromoCode,
    clearPromoCode,
    getCartSubtotal,
    getCartDiscount,
    getDeliveryCost,
    getCartTotal,
    submitOrder,
    settings,
    lastOrderResult,
  } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('+7 ');
  const [city, setCity] = useState('Алматы');
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_OPTIONS[0]);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);
  const [comment, setComment] = useState('');
  const [promoInput, setPromoInput] = useState(appliedPromoCode || '');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [completedSnapshot, setCompletedSnapshot] = useState<{
    orderNumber: string;
    total: number;
    summaryText: string;
  } | null>(null);
  useEffect(() => {
    document.title = 'Оформление заказа — KZVitamins';
    const state = useStore.getState();
    if (state.cart.length > 0) {
      trackAnalyticsEvent(
        'InitiateCheckout',
        { value: state.getCartTotal(), currency: 'KZT', num_items: state.cart.length },
        state.settings.ymId,
      );
    }
    return () => {
      useStore.getState().clearLastOrderResult();
    };
  }, []);
  const subtotal = getCartSubtotal();
  const discount = getCartDiscount();
  const deliveryCost = getDeliveryCost(deliveryMethod);
  const total = getCartTotal(deliveryMethod);
  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim()) {
      setError('Укажите ваше имя');
      return;
    }
    if (!isValidKzPhone(phone)) {
      setError('Введите корректный телефон в формате +7 (7XX) XXX-XX-XX');
      return;
    }
    if (!address.trim()) {
      setError('Укажите адрес доставки или пункт выдачи');
      return;
    }
    const itemsText = cart
      .map(
        (item) =>
          `• ${item.product.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} x${item.quantity} = ${formatKzt(item.unitPrice * item.quantity)}`,
      )
      .join('\n');
    setSubmitting(true);
    const result = await submitOrder({
      customerName: customerName.trim(),
      phone,
      city: city.trim(),
      deliveryMethod,
      address: address.trim(),
      paymentMethod,
      comment: comment.trim(),
    });
    setSubmitting(false);
    if (!result.ok || !result.orderNumber) {
      setError(result.error || 'Не удалось оформить заказ. Попробуйте ещё раз.');
      return;
    }
    const summaryText = `Здравствуйте! Оформил заказ ${result.orderNumber}:\nИмя: ${customerName}\nТел: ${phone}\nГород: ${city}\nДоставка: ${deliveryMethod} (${address})\nОплата: ${paymentMethod}\n\n${itemsText}\n\nИтого: ${formatKzt(result.total ?? total)}`;
    setCompletedSnapshot({
      orderNumber: result.orderNumber,
      total: result.total ?? total,
      summaryText,
    });
  };
  if (completedSnapshot || lastOrderResult?.ok) {
    const orderNo = completedSnapshot?.orderNumber || lastOrderResult?.orderNumber || '';
    const finalTotal = completedSnapshot?.total ?? lastOrderResult?.total ?? 0;
    const msg = completedSnapshot?.summaryText || `Здравствуйте! Номер моего заказа: ${orderNo}`;
    return (
      <div className="surface-card p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-5 my-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--color-ink)]">Спасибо за заказ!</h1>
        <p className="text-base text-[var(--color-muted)]">
          Номер вашего заказа: <span className="price text-[var(--color-ink)] text-lg">{orderNo}</span>
        </p>
        <p className="text-sm text-[var(--color-muted)] max-w-md mx-auto leading-relaxed">
          Предварительная сумма: <span className="price text-[var(--color-ink)]">{formatKzt(finalTotal)}</span>. Менеджер выставит счёт с учётом акций и подтвердит отправку в Telegram.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <a
            href={`https://t.me/${settings.telegramUsername}?text=${encodeURIComponent(msg)}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-telegram px-6 py-3.5 rounded-full"
          >
            <Send className="w-4 h-4" />
            Написать в Telegram (@{settings.telegramUsername})
          </a>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(orderNo);
              setCopiedOrder(true);
              setTimeout(() => setCopiedOrder(false), 1800);
            }}
            className="btn btn-secondary px-5 py-3.5 rounded-full"
          >
            <Copy className="w-4 h-4" />
            {copiedOrder ? 'Скопировано' : 'Скопировать номер'}
          </button>
        </div>
        {settings.donationAlertsUrl && paymentMethod.includes('Крипто') && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => window.open(settings.donationAlertsUrl, '_blank')}
              className="btn btn-donate px-6 rounded-full"
            >
              <CreditCard className="w-4 h-4" />
              Перейти к онлайн-оплате (Карта/Crypto)
            </button>
          </div>
        )}
        <div className="pt-4">
          <Link to="/catalog" className="text-sm font-bold text-[var(--color-accent)] hover:underline">
            Вернуться в каталог
          </Link>
        </div>
      </div>
    );
  }
  if (cart.length === 0) {
    return (
      <div className="surface-card p-10 text-center space-y-4 max-w-lg mx-auto my-6">
        <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto" />
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">Корзина пуста</h1>
        <p className="text-sm text-[var(--color-muted)]">Добавьте товары из каталога перед оформлением заказа.</p>
        <Link to="/catalog" className="btn btn-primary rounded-full">
          <ArrowLeft className="w-4 h-4" />
          Перейти в каталог
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
        <Link to="/" className="hover:text-[var(--color-ink)]">Главная</Link>
        <span>/</span>
        <span className="text-[var(--color-ink)] font-semibold">Оформление заказа</span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[var(--color-ink)]">
        Оформление заказа
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 surface-card p-5 sm:p-7 space-y-6">
          <div className="space-y-4">
            <h2 className="text-base font-extrabold uppercase tracking-wider text-[var(--color-ink)] border-b border-[var(--color-border)] pb-2.5">
              1. Контактные данные и доставка
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-name" className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Имя *</label>
                <input
                  id="checkout-name"
                  name="customerName"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-field"
                  placeholder="Азамат"
                  required
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Телефон (+7) *</label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                  className="input-field price"
                  placeholder="+7 (7XX) XXX-XX-XX"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-city" className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Город *</label>
                <input
                  id="checkout-city"
                  name="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input-field"
                  placeholder="Алматы, Астана, Караганда..."
                  required
                />
              </div>
              <div>
                <label htmlFor="checkout-delivery" className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Способ доставки</label>
                <select
                  id="checkout-delivery"
                  name="deliveryMethod"
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  className="input-field"
                >
                  {DELIVERY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="checkout-address" className="block text-sm font-semibold text-[var(--color-ink)] mb-1">
                Адрес или пункт выдачи *
              </label>
              <input
                id="checkout-address"
                name="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="input-field"
                placeholder="Улица, дом, квартира или адрес ПВЗ"
              />
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="text-base font-extrabold uppercase tracking-wider text-[var(--color-ink)] border-b border-[var(--color-border)] pb-2.5">
              2. Способ оплаты
            </h2>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === opt
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50'
                      : 'border-[var(--color-border)] hover:border-zinc-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={opt}
                    checked={paymentMethod === opt}
                    onChange={() => setPaymentMethod(opt)}
                    className="accent-[var(--color-accent)] w-4 h-4"
                  />
                  <span className="text-sm font-semibold text-[var(--color-ink)]">{opt}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="checkout-comment" className="block text-sm font-semibold text-[var(--color-ink)] mb-1">Комментарий к заказу (или @telegram для связи)</label>
            <textarea
              id="checkout-comment"
              name="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="input-field min-h-[84px]"
              placeholder="Ваш @telegram, удобное время доставки или вопрос менеджеру"
            />
          </div>
          {error && <p className="text-sm font-semibold text-[var(--color-danger)]">{error}</p>}
          <button type="submit" disabled={submitting} className="btn btn-primary w-full py-4 text-base rounded-full">
            {submitting ? 'Оформляем заказ...' : `Подтвердить заказ · ${formatKzt(total)}`}
          </button>
          <p className="text-xs text-[var(--color-muted)] text-center">
            Нажимая кнопку, вы соглашаетесь с{' '}
            <Link to="/privacy" className="underline">политикой конфиденциальности</Link> и{' '}
            <Link to="/offer" className="underline">публичной офертой</Link>.
          </p>
        </form>
        <aside className="lg:col-span-5 surface-card p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[var(--color-ink)]">
            Ваш заказ ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {cart.map((item) => (
              <div key={item.key} className="flex items-center gap-3 pb-3 border-b border-[var(--color-border)] last:border-none last:pb-0">
                <div className="w-14 h-14 rounded-xl bg-[#f3f4f6] overflow-hidden shrink-0">
                  {item.product.imageUrl && (
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[var(--color-ink)] truncate">{item.product.name}</p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {item.variantLabel ? `${item.variantLabel} · ` : ''}
                    {item.quantity} шт.
                  </p>
                </div>
                <span className="price text-sm text-[var(--color-ink)] shrink-0">
                  {formatKzt(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={handlePromo} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Промокод (DEC10)"
                className="input-field !pl-9 !min-h-[42px] text-sm uppercase"
              />
            </div>
            {appliedPromoCode ? (
              <button
                type="button"
                onClick={() => {
                  clearPromoCode();
                  setPromoInput('');
                  setPromoMsg(null);
                }}
                className="btn btn-secondary !min-h-[42px] px-3 text-xs"
              >
                Убрать
              </button>
            ) : (
              <button type="submit" className="btn btn-soft !min-h-[42px] px-4 text-xs">
                Ок
              </button>
            )}
          </form>
          {promoMsg && (
            <p className={`text-xs font-semibold ${promoMsg.ok ? 'text-emerald-700' : 'text-[var(--color-danger)]'}`}>
              {promoMsg.text}
            </p>
          )}
          <div className="space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--color-muted)]">
              <span>Товары</span>
              <span className="price">{formatKzt(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Скидка ({appliedPromoCode})</span>
                <span className="price">-{formatKzt(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[var(--color-muted)]">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-4 h-4" />
                Доставка
              </span>
              <span className="price">{deliveryCost === 0 ? 'Бесплатно' : formatKzt(deliveryCost)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-[var(--color-border)]">
              <span className="font-bold text-base text-[var(--color-ink)]">К оплате</span>
              <span className="price text-2xl text-[var(--color-ink)]">{formatKzt(total)}</span>
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>Весь декабрь действует скидка 10% на всю линейку препаратов. Финальный расчёт подтверждает менеджер.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}