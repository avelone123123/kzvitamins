export type StockStatus = 'in_stock' | 'on_order' | 'out_of_stock';
export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  stock: number;
}
export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}
export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  goal: string;
  category: string;
  description: string;
  dosage: string;
  composition: string;
  contraindications: string;
  packing: string;
  variants: ProductVariant[];
  price: number;
  oldPrice?: number;
  stock: number;
  stockStatus: StockStatus;
  isVisible: boolean;
  imageUrl: string;
  images: string[];
  isHit: boolean;
  isNew: boolean;
  rating: number;
  reviews: ProductReview[];
  sortOrder: number;
}
export interface Combo {
  id: string;
  name: string;
  description: string;
  productIds: string[];
  discountPrice: number;
  imageUrl: string;
}
export interface CartItem {
  key: string;
  product: Product;
  variantId?: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
}
export interface SocialLink {
  id: string;
  name: string;
  url: string;
  iconUrl: string;
}
export interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  description: string;
}
export interface UtmParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
}
export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroBadge: string;
  promoBannerText: string;
  promoBannerActive: boolean;
  footerText: string;
  telegramUsername: string;
  telegramChannelUrl: string;
  telegramBotUrl: string;
  instagramHandle: string;
  forumUrl: string;
  forumDo4aUrl: string;
  email: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  socialLinks: SocialLink[];
  donationAlertsUrl: string;
  ga4Id: string;
  ymId: string;
  metaPixelId: string;
}
export interface BridgeContactItem {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  kind: 'telegram' | 'channel' | 'bot' | 'instagram' | 'forum' | 'email' | 'link';
}
export interface BridgeSettings {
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
  contactsJson: BridgeContactItem[];
}
export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  deliveryMethod: string;
  address: string;
  paymentMethod: string;
  comment: string;
  items: Array<{ id: string; name: string; variantLabel?: string; price: number; quantity: number }>;
  subtotal: number;
  discountAmount: number;
  deliveryCost: number;
  total: number;
  promoCode: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  status: string;
  createdAt: string;
}
export interface StockAlertRecord {
  id: string;
  productId?: string;
  productName: string;
  contact: string;
  kind: 'restock' | 'first_order_discount';
  processed: boolean;
  notifiedAt?: string;
  createdAt: string;
}
export interface ClickEventRecord {
  id: string;
  sourcePage: string;
  targetType: string;
  targetUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  createdAt: string;
}
export interface CustomerReviewItem {
  id: string;
  author: string;
  caption: string;
  imageUrl: string;
  sourceLabel: string;
  sortOrder: number;
  createdAt: string;
}
export interface LabTestItem {
  id: string;
  title: string;
  brand: string;
  productName: string;
  resultSummary: string;
  imageUrl: string;
  testDate: string;
  sortOrder: number;
  createdAt: string;
}