import type {
  BridgeSettings,
  ClickEventRecord,
  Combo,
  CustomerReviewItem,
  LabTestItem,
  OrderRecord,
  Product,
  PromoCode,
  SiteSettings,
  StockAlertRecord,
} from '../types';
import { slugify } from './utils';
export const CANONICAL_CATEGORIES = ['Инъекционные', 'Оральные', 'ГР и пептиды'] as const;
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Топливо для твоих побед',
  heroSubtitle: 'Оригинальная спортивная фармакология PHARMACOM LABS и HILMA BIOCARE, витамины и добавки с лабораторным контролем качества. Доставка по Казахстану.',
  heroBadge: 'PHARMACOM LABS · HILMA BIOCARE · ЛАБОРАТОРНЫЙ КОНТРОЛЬ',
  promoBannerText: 'Весь декабрь действует скидка 10% на всю линейку препаратов. Финальный расчёт вы получите у менеджера после оформления заказа.',
  promoBannerActive: true,
  footerText: 'Качественные, проверенные и работающие препараты для спортсменов. Лабораторный контроль сырья и стабильная дозировка. Доставка по всему Казахстану.',
  telegramUsername: 'kzvitamins_pro',
  telegramChannelUrl: 'https://t.me/kzvitamins_lab',
  telegramBotUrl: 'https://t.me/kzvitamins_pro_bot',
  instagramHandle: 'kzvitamins',
  forumUrl: 'https://chat.ashops.net/threads/13728/',
  forumDo4aUrl: 'https://ca.do4a.pro/threads/37745/',
  email: '',
  freeDeliveryThreshold: 50000,
  deliveryFee: 2000,
  socialLinks: [
    { id: 'tg-shop', name: 'Telegram (магазин)', url: 'https://t.me/kzvitamins_pro', iconUrl: '' },
    { id: 'tg-channel', name: 'Telegram-канал', url: 'https://t.me/kzvitamins_lab', iconUrl: '' },
    { id: 'tg-bot', name: 'Бот с актуальными контактами', url: 'https://t.me/kzvitamins_pro_bot', iconUrl: '' },
    { id: 'ig', name: 'Instagram', url: 'https://www.instagram.com/kzvitamins', iconUrl: '' },
    { id: 'ashops', name: 'Форум Ashops', url: 'https://chat.ashops.net/threads/13728/', iconUrl: '' },
    { id: 'do4a', name: 'Форум Do4a', url: 'https://ca.do4a.pro/threads/37745/', iconUrl: '' },
  ],
  donationAlertsUrl: '',
  ga4Id: '',
  ymId: '',
  metaPixelId: '',
};
export const DEFAULT_BRIDGE_SETTINGS: BridgeSettings = {
  brandName: 'KZVitamins',
  tagline: 'Оригинальные препараты PHARMACOM LABS и HILMA BIOCARE. Проверка сырья методом хроматографии. Доставка по Казахстану.',
  noticeText: 'Весь декабрь действует 10% скидка на всю линейку препаратов. Актуальный адрес магазина и все официальные контакты — на этой странице.',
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
  contactsJson: [],
};
export function buildOfficialContacts(s: SiteSettings) {
  const tgUser = (s.telegramUsername || 'kzvitamins_pro').replace(/^@/, '');
  const igUser = (s.instagramHandle || 'kzvitamins').replace(/^@/, '');
  return [
    {
      id: 'tg-shop',
      label: 'Telegram (магазин)',
      value: `@${tgUser}`,
      url: `https://t.me/${tgUser}`,
      kind: 'telegram' as const,
    },
    {
      id: 'tg-channel',
      label: 'Telegram-канал',
      value: '@kzvitamins_lab',
      url: s.telegramChannelUrl || 'https://t.me/kzvitamins_lab',
      kind: 'channel' as const,
    },
    {
      id: 'tg-bot',
      label: 'Бот с актуальными контактами',
      value: '@kzvitamins_pro_bot',
      url: s.telegramBotUrl || 'https://t.me/kzvitamins_pro_bot',
      kind: 'bot' as const,
    },
    {
      id: 'ig',
      label: 'Instagram',
      value: `@${igUser}`,
      url: `https://www.instagram.com/${igUser}`,
      kind: 'instagram' as const,
    },
    {
      id: 'ashops',
      label: 'Форум Ashops',
      value: 'chat.ashops.net',
      url: s.forumUrl || 'https://chat.ashops.net/threads/13728/',
      kind: 'forum' as const,
    },
    {
      id: 'do4a',
      label: 'Форум Do4a',
      value: 'ca.do4a.pro',
      url: s.forumDo4aUrl || 'https://ca.do4a.pro/threads/37745/',
      kind: 'forum' as const,
    },
  ];
}
export function isOrderCompleted(status: string): boolean {
  return status === 'completed';
}
export function mapProductFromDb(row: Record<string, unknown>): Product {
  const name = String(row.name || '');
  const imageUrl = String(row.image_url ?? row.imageUrl ?? '');
  const rawImages = Array.isArray(row.images) ? row.images.map(String).filter(Boolean) : [];
  const images = rawImages.length > 0 ? rawImages : imageUrl ? [imageUrl] : [];
  const stock = Number(row.stock ?? 1);
  const rawStatus = String(row.stock_status ?? row.stockStatus ?? (stock > 0 ? 'in_stock' : 'out_of_stock'));
  const stockStatus =
    rawStatus === 'on_order' || rawStatus === 'out_of_stock' ? rawStatus : 'in_stock';
  return {
    id: String(row.id || ''),
    sku: String(row.sku || ''),
    slug: String(row.slug || slugify(name)),
    name,
    brand: String(row.brand || ''),
    goal: String(row.goal || ''),
    category: String(row.category || ''),
    description: String(row.description || ''),
    dosage: String(row.dosage || ''),
    composition: String(row.composition || ''),
    contraindications: String(row.contraindications || ''),
    packing: String(row.packing || ''),
    variants: Array.isArray(row.variants) ? row.variants : [],
    price: Number(row.price || 0),
    oldPrice: row.old_price != null ? Number(row.old_price) : undefined,
    stock,
    stockStatus,
    isVisible: row.is_visible !== undefined ? Boolean(row.is_visible) : true,
    imageUrl: imageUrl || images[0] || '',
    images,
    isHit: Boolean(row.is_hit),
    isNew: Boolean(row.is_new),
    rating: Number(row.rating ?? 5),
    reviews: Array.isArray(row.reviews) ? row.reviews : [],
    sortOrder: Number(row.sort_order ?? 0),
  };
}
export function mapProductToDb(p: Product): Record<string, unknown> {
  return {
    id: p.id,
    sku: p.sku || '',
    slug: p.slug || slugify(p.name),
    name: p.name,
    brand: p.brand,
    goal: p.goal,
    category: p.category,
    description: p.description,
    dosage: p.dosage,
    composition: p.composition,
    contraindications: p.contraindications,
    packing: p.packing,
    variants: p.variants,
    price: p.price,
    old_price: p.oldPrice ?? null,
    stock: p.stock,
    stock_status: p.stockStatus,
    is_visible: p.isVisible,
    image_url: p.imageUrl || p.images[0] || '',
    images: p.images.length > 0 ? p.images : p.imageUrl ? [p.imageUrl] : [],
    is_hit: p.isHit,
    is_new: p.isNew,
    rating: p.rating,
    reviews: p.reviews,
    sort_order: p.sortOrder,
  };
}
export function mapComboFromDb(row: Record<string, unknown>): Combo {
  return {
    id: String(row.id || ''),
    name: String(row.name || ''),
    description: String(row.description || ''),
    productIds: Array.isArray(row.product_ids ?? row.productIds)
      ? ((row.product_ids ?? row.productIds) as string[])
      : [],
    discountPrice: Number(row.discount_price ?? row.discountPrice ?? 0),
    imageUrl: String(row.image_url ?? row.imageUrl ?? ''),
  };
}
export function mapComboToDb(c: Combo): Record<string, unknown> {
  return {
    id: c.id,
    name: c.name,
    description: c.description,
    product_ids: c.productIds,
    discount_price: c.discountPrice,
    image_url: c.imageUrl,
  };
}
export function mapSiteSettingsFromDb(row: Record<string, unknown>): SiteSettings {
  const tgRaw = String(row.telegram_username ?? row.telegramUsername ?? '');
  const telegramUsername = tgRaw || DEFAULT_SITE_SETTINGS.telegramUsername;
  return {
    heroTitle: String(row.hero_title ?? row.heroTitle ?? DEFAULT_SITE_SETTINGS.heroTitle),
    heroSubtitle: String(row.hero_subtitle ?? row.heroSubtitle ?? DEFAULT_SITE_SETTINGS.heroSubtitle),
    heroBadge: String(row.hero_badge ?? DEFAULT_SITE_SETTINGS.heroBadge),
    promoBannerText: String(row.promo_banner_text ?? DEFAULT_SITE_SETTINGS.promoBannerText),
    promoBannerActive: row.promo_banner_active !== undefined ? Boolean(row.promo_banner_active) : true,
    footerText: String(row.footer_text ?? row.footerText ?? DEFAULT_SITE_SETTINGS.footerText),
    telegramUsername,
    telegramChannelUrl: String(row.telegram_channel_url ?? DEFAULT_SITE_SETTINGS.telegramChannelUrl),
    telegramBotUrl: String(row.telegram_bot_url ?? DEFAULT_SITE_SETTINGS.telegramBotUrl),
    instagramHandle: String(row.instagram_handle ?? DEFAULT_SITE_SETTINGS.instagramHandle),
    forumUrl: String(row.forum_url ?? DEFAULT_SITE_SETTINGS.forumUrl),
    forumDo4aUrl: String(row.forum_do4a_url ?? DEFAULT_SITE_SETTINGS.forumDo4aUrl),
    email: String(row.email ?? ''),
    freeDeliveryThreshold: Number(row.free_delivery_threshold ?? DEFAULT_SITE_SETTINGS.freeDeliveryThreshold),
    deliveryFee: Number(row.delivery_fee ?? DEFAULT_SITE_SETTINGS.deliveryFee),
    socialLinks: Array.isArray(row.social_links ?? row.socialLinks)
      ? ((row.social_links ?? row.socialLinks) as SiteSettings['socialLinks'])
      : DEFAULT_SITE_SETTINGS.socialLinks,
    donationAlertsUrl: String(row.donation_alerts_url ?? row.donationAlertsUrl ?? ''),
    ga4Id: String(row.ga4_id ?? ''),
    ymId: String(row.ym_id ?? ''),
    metaPixelId: String(row.meta_pixel_id ?? ''),
  };
}
export function mapSiteSettingsToDb(s: SiteSettings): Record<string, unknown> {
  return {
    id: 'main',
    hero_title: s.heroTitle,
    hero_subtitle: s.heroSubtitle,
    hero_badge: s.heroBadge,
    promo_banner_text: s.promoBannerText,
    promo_banner_active: s.promoBannerActive,
    footer_text: s.footerText,
    telegram_username: s.telegramUsername,
    telegram_channel_url: s.telegramChannelUrl,
    telegram_bot_url: s.telegramBotUrl,
    instagram_handle: s.instagramHandle,
    forum_url: s.forumUrl,
    forum_do4a_url: s.forumDo4aUrl,
    email: s.email,
    free_delivery_threshold: s.freeDeliveryThreshold,
    delivery_fee: s.deliveryFee,
    social_links: s.socialLinks,
    donation_alerts_url: s.donationAlertsUrl,
    ga4_id: s.ga4Id,
    ym_id: s.ymId,
    meta_pixel_id: s.metaPixelId,
  };
}
export function mapBridgeSettingsFromDb(row: Record<string, unknown>): BridgeSettings {
  return {
    brandName: String(row.brand_name ?? DEFAULT_BRIDGE_SETTINGS.brandName),
    tagline: String(row.tagline ?? DEFAULT_BRIDGE_SETTINGS.tagline),
    noticeText: String(row.notice_text ?? DEFAULT_BRIDGE_SETTINGS.noticeText),
    primaryShopUrl: String(row.primary_shop_url ?? DEFAULT_BRIDGE_SETTINGS.primaryShopUrl),
    backupShopUrl: String(row.backup_shop_url ?? DEFAULT_BRIDGE_SETTINGS.backupShopUrl),
    autoFallback: row.auto_fallback !== undefined ? Boolean(row.auto_fallback) : true,
    telegramShopUrl: String(row.telegram_shop_url ?? DEFAULT_BRIDGE_SETTINGS.telegramShopUrl),
    telegramChannelUrl: String(row.telegram_channel_url ?? DEFAULT_BRIDGE_SETTINGS.telegramChannelUrl),
    telegramBotUrl: String(row.telegram_bot_url ?? DEFAULT_BRIDGE_SETTINGS.telegramBotUrl),
    instagramUrl: String(row.instagram_url ?? DEFAULT_BRIDGE_SETTINGS.instagramUrl),
    instagramHandle: String(row.instagram_handle ?? DEFAULT_BRIDGE_SETTINGS.instagramHandle),
    forumUrl: String(row.forum_url ?? DEFAULT_BRIDGE_SETTINGS.forumUrl),
    forumDo4aUrl: String(row.forum_do4a_url ?? DEFAULT_BRIDGE_SETTINGS.forumDo4aUrl),
    email: String(row.email ?? ''),
    contactsJson: Array.isArray(row.contacts_json) ? row.contacts_json : [],
  };
}
export function mapBridgeSettingsToDb(b: BridgeSettings): Record<string, unknown> {
  return {
    id: 'main',
    brand_name: b.brandName,
    tagline: b.tagline,
    notice_text: b.noticeText,
    primary_shop_url: b.primaryShopUrl,
    backup_shop_url: b.backupShopUrl,
    auto_fallback: b.autoFallback,
    telegram_shop_url: b.telegramShopUrl,
    telegram_channel_url: b.telegramChannelUrl,
    telegram_bot_url: b.telegramBotUrl,
    instagram_url: b.instagramUrl,
    instagram_handle: b.instagramHandle,
    forum_url: b.forumUrl,
    forum_do4a_url: b.forumDo4aUrl,
    phone: '',
    email: b.email,
    contacts_json: b.contactsJson,
  };
}
export function mapPromoFromDb(row: Record<string, unknown>): PromoCode {
  return {
    id: String(row.id || ''),
    code: String(row.code || '').toUpperCase(),
    discountPercent: Number(row.discount_percent ?? 0),
    active: Boolean(row.active),
    description: String(row.description || ''),
  };
}
export function mapOrderFromDb(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id || ''),
    orderNumber: String(row.order_number || ''),
    customerName: String(row.customer_name || ''),
    phone: String(row.phone || ''),
    city: String(row.city || ''),
    deliveryMethod: String(row.delivery_method || ''),
    address: String(row.address || ''),
    paymentMethod: String(row.payment_method || ''),
    comment: String(row.comment || ''),
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal || 0),
    discountAmount: Number(row.discount_amount || 0),
    deliveryCost: Number(row.delivery_cost || 0),
    total: Number(row.total || 0),
    promoCode: String(row.promo_code || ''),
    utmSource: String(row.utm_source || ''),
    utmMedium: String(row.utm_medium || ''),
    utmCampaign: String(row.utm_campaign || ''),
    status: String(row.status || 'new'),
    createdAt: String(row.created_at || ''),
  };
}
export function mapStockAlertFromDb(row: Record<string, unknown>): StockAlertRecord {
  return {
    id: String(row.id || ''),
    productId: row.product_id ? String(row.product_id) : undefined,
    productName: String(row.product_name || ''),
    contact: String(row.contact || ''),
    kind: row.kind === 'first_order_discount' ? 'first_order_discount' : 'restock',
    processed: Boolean(row.processed),
    notifiedAt: row.notified_at ? String(row.notified_at) : undefined,
    createdAt: String(row.created_at || ''),
  };
}
export function mapClickEventFromDb(row: Record<string, unknown>): ClickEventRecord {
  return {
    id: String(row.id || ''),
    sourcePage: String(row.source_page || ''),
    targetType: String(row.target_type || ''),
    targetUrl: String(row.target_url || ''),
    utmSource: String(row.utm_source || ''),
    utmMedium: String(row.utm_medium || ''),
    utmCampaign: String(row.utm_campaign || ''),
    createdAt: String(row.created_at || ''),
  };
}
export function mapCustomerReviewFromDb(row: Record<string, unknown>): CustomerReviewItem {
  return {
    id: String(row.id || ''),
    author: String(row.author || ''),
    caption: String(row.caption || ''),
    imageUrl: String(row.image_url ?? row.imageUrl ?? ''),
    sourceLabel: String(row.source_label ?? row.sourceLabel ?? 'Telegram'),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at || ''),
  };
}
export function mapCustomerReviewToDb(item: CustomerReviewItem): Record<string, unknown> {
  return {
    id: item.id,
    author: item.author,
    caption: item.caption,
    image_url: item.imageUrl,
    source_label: item.sourceLabel,
    sort_order: item.sortOrder,
  };
}
export function mapLabTestFromDb(row: Record<string, unknown>): LabTestItem {
  return {
    id: String(row.id || ''),
    title: String(row.title || ''),
    brand: String(row.brand || ''),
    productName: String(row.product_name ?? row.productName ?? ''),
    resultSummary: String(row.result_summary ?? row.resultSummary ?? ''),
    imageUrl: String(row.image_url ?? row.imageUrl ?? ''),
    testDate: String(row.test_date ?? row.testDate ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at || ''),
  };
}
export function mapLabTestToDb(item: LabTestItem): Record<string, unknown> {
  return {
    id: item.id,
    title: item.title,
    brand: item.brand,
    product_name: item.productName,
    result_summary: item.resultSummary,
    image_url: item.imageUrl,
    test_date: item.testDate,
    sort_order: item.sortOrder,
  };
}