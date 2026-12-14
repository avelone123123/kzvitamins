import type { UtmParams } from '../types';
const UTM_STORAGE_KEY = 'kzvitamins_utm_params';
const CYRILLIC_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .split('')
    .map((ch) => CYRILLIC_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'product';
}
export function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const normalized = digits.startsWith('8')
    ? '7' + digits.slice(1)
    : digits.startsWith('7')
      ? digits
      : digits.length > 0
        ? '7' + digits
        : '';
  const sliced = normalized.slice(0, 11);
  if (!sliced) return '';
  let result = '+7';
  if (sliced.length > 1) result += ' (' + sliced.slice(1, 4);
  if (sliced.length >= 4) result += ') ';
  if (sliced.length > 4) result += sliced.slice(4, 7);
  if (sliced.length > 7) result += '-' + sliced.slice(7, 9);
  if (sliced.length > 9) result += '-' + sliced.slice(9, 11);
  return result;
}
export function isValidKzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'));
}
export function captureUtmFromUrl(): UtmParams {
  const empty: UtmParams = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
  };
  try {
    const params = new URLSearchParams(window.location.search);
    const hasUtm =
      params.has('utm_source') ||
      params.has('utm_medium') ||
      params.has('utm_campaign') ||
      params.has('utm_content') ||
      params.has('utm_term');
    if (hasUtm) {
      const next: UtmParams = {
        utm_source: params.get('utm_source') || '',
        utm_medium: params.get('utm_medium') || '',
        utm_campaign: params.get('utm_campaign') || '',
        utm_content: params.get('utm_content') || '',
        utm_term: params.get('utm_term') || '',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(next));
      return next;
    }
    const stored = localStorage.getItem(UTM_STORAGE_KEY);
    if (stored) return { ...empty, ...JSON.parse(stored) };
  } catch {
    return empty;
  }
  return empty;
}
export function formatKzt(value: number): string {
  return `${Math.round(value).toLocaleString('ru-RU')} ₸`;
}
export function trackAnalyticsEvent(
  eventName: 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase',
  payload: Record<string, unknown>,
  ymId?: string,
) {
  try {
    const w = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      fbq?: (...args: unknown[]) => void;
      ym?: (id: number, action: string, goal: string, params?: Record<string, unknown>) => void;
    };
    const gaMap: Record<string, string> = {
      ViewContent: 'view_item',
      AddToCart: 'add_to_cart',
      InitiateCheckout: 'begin_checkout',
      Purchase: 'purchase',
    };
    if (typeof w.gtag === 'function') w.gtag('event', gaMap[eventName] || eventName, payload);
    if (typeof w.fbq === 'function') w.fbq('track', eventName, payload);
    if (typeof w.ym === 'function' && ymId && Number(ymId)) {
      w.ym(Number(ymId), 'reachGoal', eventName, payload);
    }
  } catch {
    return;
  }
}
export function injectAnalyticsScripts(ga4Id: string, ymId: string, metaPixelId: string) {
  if (typeof document === 'undefined') return;
  if (ga4Id && !document.getElementById('kzv-ga4')) {
    const s1 = document.createElement('script');
    s1.id = 'kzv-ga4';
    s1.async = true;
    s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
    document.head.appendChild(s1);
    const s2 = document.createElement('script');
    s2.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`;
    document.head.appendChild(s2);
  }
  if (ymId && !document.getElementById('kzv-ym')) {
    const s = document.createElement('script');
    s.id = 'kzv-ym';
    s.textContent = `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${Number(ymId)},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`;
    document.head.appendChild(s);
  }
  if (metaPixelId && !document.getElementById('kzv-fbq')) {
    const s = document.createElement('script');
    s.id = 'kzv-fbq';
    s.textContent = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`;
    document.head.appendChild(s);
  }
}
