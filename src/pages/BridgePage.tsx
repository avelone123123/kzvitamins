import { useEffect, useState } from 'react';
import { ArrowUpRight, Send, ExternalLink, ShieldCheck, Radio, Mail, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';
export default function BridgePage() {
  const { bridgeSettings, trackBridgeClick, submitStockAlert } = useStore();
  const [targetUrl, setTargetUrl] = useState(bridgeSettings.primaryShopUrl);
  const [usingBackup, setUsingBackup] = useState(false);
  const [subContact, setSubContact] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  useEffect(() => {
    document.title = `${bridgeSettings.brandName} — актуальная ссылка и контакты`;
    setTargetUrl(bridgeSettings.primaryShopUrl);
    setUsingBackup(false);
  }, [bridgeSettings.brandName, bridgeSettings.primaryShopUrl]);
  const appendUtm = (rawUrl: string) => {
    try {
      const url = new URL(rawUrl);
      const current = new URLSearchParams(window.location.search);
      current.forEach((value, key) => {
        if (!url.searchParams.has(key)) url.searchParams.set(key, value);
      });
      return url.toString();
    } catch {
      return rawUrl;
    }
  };
  const handleVisit = (type: string, url: string) => {
    trackBridgeClick(type, url, 'bridge-route');
  };
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subContact.trim()) return;
    const ok = await submitStockAlert({
      productName: 'Подписка на обновление домена',
      contact: subContact.trim(),
      kind: 'first_order_discount',
    });
    if (ok) {
      setSubscribed(true);
      setSubContact('');
    }
  };
  const activeUrl = usingBackup && bridgeSettings.backupShopUrl ? bridgeSettings.backupShopUrl : targetUrl;
  const nowLabel = new Date().toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)] px-4 py-8 sm:py-12">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="surface-card p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-4">
            <img src="/logo.png" alt={bridgeSettings.brandName} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[var(--color-border)] shrink-0" />
            <div>
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-[var(--color-ink)]">
                {bridgeSettings.brandName} — актуальная информация
              </h1>
              <p className="text-xs sm:text-sm text-[var(--color-muted)] mt-1">{bridgeSettings.tagline}</p>
            </div>
          </div>
          {bridgeSettings.noticeText && (
            <div className="rounded-2xl bg-[#fffbeb] border border-[#fde68a] px-4 py-3 text-sm text-[#92400e] font-medium">
              {bridgeSettings.noticeText}
            </div>
          )}
          <div className="rounded-2xl bg-[#f1f7f6] border border-[#d9e6e4] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                Рабочий адрес магазина
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)]">
                <ShieldCheck className="w-4 h-4" />
                Актуально на {nowLabel}
              </span>
            </div>
            <a
              href={appendUtm(activeUrl)}
              onClick={() => handleVisit('primary_shop', activeUrl)}
              className="btn btn-primary w-full py-4 text-base sm:text-lg rounded-2xl justify-between px-6"
            >
              <span>Перейти в магазин ({activeUrl.replace(/^https?:\/\//, '')})</span>
              <ArrowUpRight className="w-5 h-5" />
            </a>
            {bridgeSettings.backupShopUrl && bridgeSettings.backupShopUrl !== activeUrl && (
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)] flex-wrap">
                <span>Если основной адрес не открывается:</span>
                <a
                  href={appendUtm(bridgeSettings.backupShopUrl)}
                  onClick={() => {
                    setUsingBackup(true);
                    handleVisit('backup_shop', bridgeSettings.backupShopUrl);
                  }}
                  className="text-[var(--color-accent)] hover:underline font-semibold"
                >
                  Запасное зеркало: {bridgeSettings.backupShopUrl.replace(/^https?:\/\//, '')}
                </a>
              </div>
            )}
          </div>
          <form onSubmit={handleSubscribe} className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
              Получать актуальный адрес и скидку 10%
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm text-emerald-700 font-semibold py-2">
                <CheckCircle2 className="w-4 h-4" />
                Контакт сохранён. Мы пришлём резервный адрес при обновлении.
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={subContact}
                  onChange={(e) => setSubContact(e.target.value)}
                  placeholder="Ваш Email или Telegram @username"
                  className="input-field flex-1"
                  required
                />
                <button type="submit" className="btn btn-soft px-5 rounded-xl">
                  Подписаться
                </button>
              </div>
            )}
          </form>
          <div className="space-y-3 pt-2">
            <h2 className="text-lg font-extrabold tracking-tight text-[var(--color-ink)]">Официальные контакты</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bridgeSettings.telegramShopUrl && (
                <a
                  href={bridgeSettings.telegramShopUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleVisit('telegram_shop', bridgeSettings.telegramShopUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-sky-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Telegram (магазин)</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">@kzvitamins_pro</p>
                  </div>
                </a>
              )}
              {bridgeSettings.telegramChannelUrl && (
                <a
                  href={bridgeSettings.telegramChannelUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleVisit('telegram_channel', bridgeSettings.telegramChannelUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-sky-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Telegram-канал</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">@kzvitamins_lab</p>
                  </div>
                </a>
              )}
              {bridgeSettings.telegramBotUrl && (
                <a
                  href={bridgeSettings.telegramBotUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleVisit('telegram_bot', bridgeSettings.telegramBotUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-sky-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Бот с актуальными контактами</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">@kzvitamins_pro_bot</p>
                  </div>
                </a>
              )}
              {bridgeSettings.instagramUrl && (
                <a
                  href={bridgeSettings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleVisit('instagram', bridgeSettings.instagramUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-amber-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Instagram</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">{bridgeSettings.instagramHandle}</p>
                  </div>
                </a>
              )}
              {bridgeSettings.forumUrl && (
                <a
                  href={bridgeSettings.forumUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleVisit('forum_ashops', bridgeSettings.forumUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Форум Ashops</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">chat.ashops.net</p>
                  </div>
                </a>
              )}
              {bridgeSettings.forumDo4aUrl && (
                <a
                  href={bridgeSettings.forumDo4aUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleVisit('forum_do4a', bridgeSettings.forumDo4aUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Форум Do4a</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">ca.do4a.pro</p>
                  </div>
                </a>
              )}
              {bridgeSettings.email && (
                <a
                  href={`mailto:${bridgeSettings.email}`}
                  onClick={() => handleVisit('email', bridgeSettings.email)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[var(--color-border)] hover:border-slate-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Email</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">{bridgeSettings.email}</p>
                  </div>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}