import { useEffect, useState } from 'react';
import { X, Percent, Send, CheckCircle2, Copy } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatPhoneInput } from '../lib/utils';
export default function DiscountPopup() {
  const { discountModalDismissed, dismissDiscountModal, submitStockAlert, settings, applyPromoCode } = useStore();
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (discountModalDismissed) return;
    const timer = setTimeout(() => setOpen(true), 12000);
    return () => clearTimeout(timer);
  }, [discountModalDismissed]);
  if (!open || discountModalDismissed) return null;
  const close = () => {
    setOpen(false);
    dismissDiscountModal();
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    await submitStockAlert({
      productName: 'Скидка 10% на первый заказ (DEC10)',
      contact: contact.trim(),
      kind: 'first_order_discount',
    });
    applyPromoCode('DEC10');
    setSubmitted(true);
  };
  const copyPromo = () => {
    navigator.clipboard?.writeText('DEC10');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="fixed inset-0 z-[105] flex items-end sm:items-center justify-center p-4" onClick={close}>
      <div className="overlay-backdrop" />
      <div
        className="relative bg-white text-[var(--color-ink)] w-full max-w-md rounded-3xl p-6 sm:p-7 border border-[var(--color-border)] shadow-[var(--shadow-elevated)] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          className="absolute top-4 right-4 h-10 w-10 rounded-full bg-[#f1f5f9] hover:bg-[#e2e8f0] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
          aria-label="Закрыть окно скидки"
        >
          <X className="w-5 h-5" />
        </button>
        {submitted ? (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-xl font-bold">Промокод DEC10 активирован</h3>
            <p className="text-sm text-[var(--color-muted)]">
              Скидка 10% автоматически добавлена в вашу корзину. Также вы можете подписаться на бота с контактами.
            </p>
            <div className="flex items-center justify-center gap-2 bg-[#f8fafc] border border-[var(--color-border)] rounded-xl p-3">
              <span className="price text-lg tracking-widest text-[var(--color-accent)]">DEC10</span>
              <button type="button" onClick={copyPromo} className="btn btn-primary !py-1.5 !px-3 !min-h-[36px] text-xs">
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
            <a href={settings.telegramBotUrl} target="_blank" rel="noreferrer" className="btn btn-telegram w-full">
              <Send className="w-4 h-4" />
              Перейти в Telegram-бота
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pr-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fef3c7] text-[#92400e] text-xs font-bold uppercase tracking-wider">
              <Percent className="w-3.5 h-3.5" />
              Акция декабря
            </div>
            <h3 className="text-2xl font-extrabold leading-tight">
              Скидка 10% на всю линейку препаратов
            </h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Оставьте телефон или Telegram для активации промокода <span className="text-[var(--color-accent)] font-bold">DEC10</span>, либо подпишитесь на нашего бота с актуальными контактами.
            </p>
            <input
              type="text"
              value={contact}
              onChange={(e) => {
                const v = e.target.value;
                setContact(v.startsWith('+') || /^\d/.test(v) ? formatPhoneInput(v) : v);
              }}
              placeholder="+7 (7XX) XXX-XX-XX или @username"
              className="input-field"
              required
            />
            <button type="submit" className="btn btn-primary w-full py-3.5 text-base">
              Получить скидку 10%
            </button>
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
              <a href={settings.telegramBotUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--color-accent)] underline">
                Открыть бота @kzvitamins_pro_bot
              </a>
              <button type="button" onClick={close} className="hover:text-[var(--color-ink)]">
                Не сейчас
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
