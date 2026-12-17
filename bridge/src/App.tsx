import { useEffect, useState } from 'react';
import { ArrowUpRight, Send, ExternalLink, ShieldCheck, Radio, Mail, CheckCircle2 } from 'lucide-react';
interface BridgeConfig {
  brandName: string;
  tagline: string;
  noticeText: string;
  primaryShopUrl: string;
  backupShopUrl: string;
  autoFallback: boolean;
  telegramShopUrl: string;
  telegramChannelUrl: string;
  telegramBotUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  forumUrl: string;
  forumDo4aUrl: string;
  email: string;
  useSupabase?: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}
const FALLBACK_CONFIG: BridgeConfig = {
  brandName: 'KZVitamins',
  tagline: 'Оригинальные препараты PHARMACOM LABS и HILMA BIOCARE. Доставка по Казахстану.',
  noticeText: 'Весь декабрь действует 10% скидка на всю линейку препаратов.',
  primaryShopUrl: 'https://kzvitamins.com',
  backupShopUrl: 'https://kzvitamins.com',
  autoFallback: true,
  telegramShopUrl: 'https://t.me/kzvitamins_pro',
  telegramChannelUrl: 'https://t.me/kzvitamins_lab',
  telegramBotUrl: 'https://t.me/kzvitamins_pro_bot',
  instagramUrl: 'https://www.instagram.com/kzvitamins',
  instagramHandle: '@kzvitamins',
  forumUrl: 'https://chat.ashops.net/threads/13728/',
  forumDo4aUrl: 'https://ca.do4a.pro/threads/37745/',
  email: '',
};
export default function App() {
  const [config, setConfig] = useState<BridgeConfig>(FALLBACK_CONFIG);
  const [usingBackup, setUsingBackup] = useState(false);
  const [subContact, setSubContact] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      let localCfg = FALLBACK_CONFIG;
      try {
        const res = await fetch('/bridge-config.json', { cache: 'no-store' });
        if (res.ok) {
          localCfg = { ...FALLBACK_CONFIG, ...(await res.json()) };
          if (!cancelled) setConfig(localCfg);
        }
      } catch {
        localCfg = FALLBACK_CONFIG;
      }
      if (localCfg.useSupabase && localCfg.supabaseUrl && localCfg.supabaseAnonKey) {
        try {
          const sbRes = await fetch(`${localCfg.supabaseUrl}/rest/v1/bridge_settings?id=eq.main&select=*`, {
            headers: {
              apikey: localCfg.supabaseAnonKey,
              Authorization: `Bearer ${localCfg.supabaseAnonKey}`,
            },
          });
          if (sbRes.ok) {
            const rows = await sbRes.json();
            const row = rows?.[0];
            if (row && !cancelled) {
              localCfg = {
                ...localCfg,
                brandName: row.brand_name || localCfg.brandName,
                tagline: row.tagline || localCfg.tagline,
                noticeText: row.notice_text ?? localCfg.noticeText,
                primaryShopUrl: row.primary_shop_url || localCfg.primaryShopUrl,
                backupShopUrl: row.backup_shop_url ?? localCfg.backupShopUrl,
                autoFallback: row.auto_fallback ?? localCfg.autoFallback,
                telegramShopUrl: row.telegram_shop_url ?? localCfg.telegramShopUrl,
                telegramChannelUrl: row.telegram_channel_url ?? localCfg.telegramChannelUrl,
                telegramBotUrl: row.telegram_bot_url ?? localCfg.telegramBotUrl,
                instagramUrl: row.instagram_url ?? localCfg.instagramUrl,
                instagramHandle: row.instagram_handle ?? localCfg.instagramHandle,
                forumUrl: row.forum_url ?? localCfg.forumUrl,
                forumDo4aUrl: row.forum_do4a_url ?? localCfg.forumDo4aUrl,
                email: row.email ?? localCfg.email,
              };
              setConfig(localCfg);
            }
          }
        } catch {
          return;
        }
      }
      if (localCfg.autoFallback && localCfg.primaryShopUrl && localCfg.backupShopUrl && localCfg.backupShopUrl !== localCfg.primaryShopUrl) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3500);
        try {
          await fetch(localCfg.primaryShopUrl, { method: 'HEAD', mode: 'no-cors', signal: ctrl.signal });
        } catch {
          if (!cancelled) setUsingBackup(true);
        } finally {
          clearTimeout(timer);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);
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
  const trackClick = (targetType: string, targetUrl: string) => {
    if (!config.supabaseUrl || !config.supabaseAnonKey) return;
    const params = new URLSearchParams(window.location.search);
    fetch(`${config.supabaseUrl}/rest/v1/click_events`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: config.supabaseAnonKey,
        Authorization: `Bearer ${config.supabaseAnonKey}`,
      },
      body: JSON.stringify([
        {
          id: crypto.randomUUID(),
          source_page: 'standalone-bridge',
          target_type: targetType,
          target_url: targetUrl,
          utm_source: params.get('utm_source') || '',
          utm_medium: params.get('utm_medium') || '',
          utm_campaign: params.get('utm_campaign') || '',
        },
      ]),
    }).catch(() => undefined);
  };
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subContact.trim()) return;
    if (config.supabaseUrl && config.supabaseAnonKey) {
      await fetch(`${config.supabaseUrl}/rest/v1/stock_alerts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: config.supabaseAnonKey,
          Authorization: `Bearer ${config.supabaseAnonKey}`,
        },
        body: JSON.stringify([
          {
            id: crypto.randomUUID(),
            product_name: 'Подписка на обновление домена (визитка)',
            contact: subContact.trim(),
            kind: 'first_order_discount',
          },
        ]),
      }).catch(() => undefined);
    }
    setSubscribed(true);
    setSubContact('');
  };
  const activeUrl = usingBackup && config.backupShopUrl ? config.backupShopUrl : config.primaryShopUrl;
  const nowLabel = new Date().toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#18181b] px-4 py-8 sm:py-12">
      <div className="max-w-3xl mx-auto">
        <div className="rounded-3xl bg-white border border-[#e2e8f0] p-6 sm:p-10 space-y-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-4">
            <img src="/logo.png" alt={config.brandName} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#e2e8f0] shrink-0" />
            <div>
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-[#18181b]">
                {config.brandName} — актуальная информация
              </h1>
              <p className="text-xs sm:text-sm text-[#64748b] mt-1">{config.tagline}</p>
            </div>
          </div>
          {config.noticeText && (
            <div className="rounded-2xl bg-[#fffbeb] border border-[#fde68a] px-4 py-3 text-sm text-[#92400e] font-medium">
              {config.noticeText}
            </div>
          )}
          <div className="rounded-2xl bg-[#f1f7f6] border border-[#d9e6e4] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                {usingBackup ? 'Активировано запасное зеркало' : 'Рабочий адрес магазина'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f766e]">
                <ShieldCheck className="w-4 h-4" />
                Актуально на {nowLabel}
              </span>
            </div>
            <a
              href={appendUtm(activeUrl)}
              onClick={() => trackClick(usingBackup ? 'backup_shop' : 'primary_shop', activeUrl)}
              className="flex items-center justify-between w-full min-h-[54px] px-6 py-4 rounded-2xl bg-[#0f766e] hover:bg-[#115e59] text-white font-bold text-base sm:text-lg transition-colors"
            >
              <span>Перейти в магазин ({activeUrl.replace(/^https?:\/\//, '')})</span>
              <ArrowUpRight className="w-5 h-5 shrink-0" />
            </a>
            {config.backupShopUrl && config.backupShopUrl !== activeUrl && !usingBackup && (
              <div className="flex items-center justify-between gap-2 text-xs text-[#64748b] flex-wrap">
                <span>Если основной сайт не открывается:</span>
                <a
                  href={appendUtm(config.backupShopUrl)}
                  onClick={() => trackClick('backup_shop', config.backupShopUrl)}
                  className="text-[#0f766e] hover:underline font-semibold"
                >
                  Запасной адрес: {config.backupShopUrl.replace(/^https?:\/\//, '')}
                </a>
              </div>
            )}
          </div>
          <form onSubmit={handleSubscribe} className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
              Подписка на актуальный адрес и скидку 10%
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm text-emerald-700 font-semibold py-2">
                <CheckCircle2 className="w-4 h-4" />
                Контакт сохранён.
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="bridge-subscribe"
                  name="contact"
                  type="text"
                  value={subContact}
                  onChange={(e) => setSubContact(e.target.value)}
                  placeholder="Ваш Email или Telegram @username"
                  aria-label="Ваш Email или Telegram"
                  className="flex-1 min-h-[44px] rounded-xl bg-white border border-[#e2e8f0] px-4 text-sm text-[#18181b] placeholder:text-[#94a3b8] outline-none focus:border-[#0f766e]"
                  required
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-[#e6f6f4] hover:bg-[#d5f0ec] text-[#0f766e] font-bold text-sm border border-[#bce3de] transition-colors"
                >
                  Подписаться
                </button>
              </div>
            )}
          </form>
          <div className="space-y-3 pt-2">
            <h2 className="text-lg font-extrabold tracking-tight text-[#18181b]">Официальные контакты</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.telegramShopUrl && (
                <a
                  href={config.telegramShopUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackClick('telegram_shop', config.telegramShopUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-sky-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Telegram (магазин)</p>
                    <p className="text-xs text-[#64748b] truncate">@kzvitamins_pro</p>
                  </div>
                </a>
              )}
              {config.telegramChannelUrl && (
                <a
                  href={config.telegramChannelUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackClick('telegram_channel', config.telegramChannelUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-sky-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Telegram-канал</p>
                    <p className="text-xs text-[#64748b] truncate">@kzvitamins_lab</p>
                  </div>
                </a>
              )}
              {config.telegramBotUrl && (
                <a
                  href={config.telegramBotUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackClick('telegram_bot', config.telegramBotUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-sky-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Бот с актуальными контактами</p>
                    <p className="text-xs text-[#64748b] truncate">@kzvitamins_pro_bot</p>
                  </div>
                </a>
              )}
              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackClick('instagram', config.instagramUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-amber-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Instagram</p>
                    <p className="text-xs text-[#64748b] truncate">{config.instagramHandle}</p>
                  </div>
                </a>
              )}
              {config.forumUrl && (
                <a
                  href={config.forumUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackClick('forum_ashops', config.forumUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-[#0f766e] transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#e6f6f4] text-[#0f766e] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Форум Ashops</p>
                    <p className="text-xs text-[#64748b] truncate">chat.ashops.net</p>
                  </div>
                </a>
              )}
              {config.forumDo4aUrl && (
                <a
                  href={config.forumDo4aUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackClick('forum_do4a', config.forumDo4aUrl)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-[#0f766e] transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#e6f6f4] text-[#0f766e] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Форум Do4a</p>
                    <p className="text-xs text-[#64748b] truncate">ca.do4a.pro</p>
                  </div>
                </a>
              )}
              {config.email && (
                <a
                  href={`mailto:${config.email}`}
                  onClick={() => trackClick('email', config.email)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-slate-400 transition-colors shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">Email</p>
                    <p className="text-xs text-[#64748b] truncate">{config.email}</p>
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