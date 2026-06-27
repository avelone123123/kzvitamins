export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock?: number;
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
  product: Product;
  quantity: number;
}
export interface SocialLink {
  id: string;
  name: string;
  url: string;
  iconUrl: string;
}
export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  footerText: string;
  socialLinks: SocialLink[];
  donationAlertsUrl: string;
}
