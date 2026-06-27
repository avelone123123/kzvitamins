import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, Combo, CartItem, SiteSettings } from '../types';
import { supabase } from '../lib/supabase';
const defaultSettings: SiteSettings = {
  heroTitle: 'Топливо для твоих побед',
  heroSubtitle: 'Оригинальное спортивное питание и фармакология. Протеин, креатин, витамины для максимальных результатов.',
  footerText: 'Спортивное питание и фармакология высшего качества. Доставка по Казахстану.',
  socialLinks: [],
  donationAlertsUrl: '',
};
interface StoreState {
  products: Product[];
  combos: Combo[];
  cart: CartItem[];
  settings: SiteSettings;
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  fetchData: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCombo: (combo: Omit<Combo, 'id'>) => Promise<void>;
  updateCombo: (id: string, combo: Partial<Combo>) => Promise<void>;
  deleteCombo: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}
export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: [],
      combos: [],
      cart: [],
      settings: defaultSettings,
      isAuthenticated: false,
      login: (password) => {
        if (password === 'admin123') {
          set({ isAuthenticated: true });
          return true;
        }
        return false;
      },
      logout: () => set({ isAuthenticated: false }),
      fetchData: async () => {
        try {
          const { data: productsData, error: productsError } = await supabase.from('products').select('*');
          const { data: combosData, error: combosError } = await supabase.from('combos').select('*');
          const { data: settingsData, error: settingsError } = await supabase.from('site_settings').select('*').eq('id', 'main').single();
          if (!productsError && productsData) set({ products: productsData });
          if (!combosError && combosData) set({ combos: combosData });
          if (!settingsError && settingsData) {
            set({
              settings: {
                heroTitle: settingsData.heroTitle || defaultSettings.heroTitle,
                heroSubtitle: settingsData.heroSubtitle || defaultSettings.heroSubtitle,
                footerText: settingsData.footerText || defaultSettings.footerText,
                socialLinks: settingsData.socialLinks || [],
                donationAlertsUrl: settingsData.donationAlertsUrl || '',
              }
            });
          }
        } catch (error) {
          console.error("Supabase fetch error:", error);
        }
      },
      addProduct: async (product) => {
        const id = Date.now().toString();
        const newProduct = { ...product, id };
        set((state) => ({ products: [...state.products, newProduct] }));
        try {
          await supabase.from('products').insert([newProduct]);
        } catch (error) {
          console.error("Failed to insert product", error);
        }
      },
      updateProduct: async (id, product) => {
        set((state) => ({
          products: state.products.map(p => p.id === id ? { ...p, ...product } : p)
        }));
        try {
          await supabase.from('products').update(product).eq('id', id);
        } catch (error) {
          console.error("Failed to update product", error);
        }
      },
      deleteProduct: async (id) => {
        set((state) => ({
          products: state.products.filter(p => p.id !== id),
          combos: state.combos.map(c => ({
            ...c,
            productIds: c.productIds.filter(pid => pid !== id)
          }))
        }));
        try {
          await supabase.from('products').delete().eq('id', id);
        } catch (error) {
          console.error("Failed to delete product", error);
        }
      },
      addCombo: async (combo) => {
        const id = Date.now().toString();
        const newCombo = { ...combo, id };
        set((state) => ({ combos: [...state.combos, newCombo] }));
        try {
          await supabase.from('combos').insert([newCombo]);
        } catch (error) {
          console.error("Failed to insert combo", error);
        }
      },
      updateCombo: async (id, combo) => {
        set((state) => ({
          combos: state.combos.map(c => c.id === id ? { ...c, ...combo } : c)
        }));
        try {
          await supabase.from('combos').update(combo).eq('id', id);
        } catch (error) {
          console.error("Failed to update combo", error);
        }
      },
      deleteCombo: async (id) => {
        set((state) => ({ combos: state.combos.filter(c => c.id !== id) }));
        try {
          await supabase.from('combos').delete().eq('id', id);
        } catch (error) {
          console.error("Failed to delete combo", error);
        }
      },
      updateSettings: async (newSettings) => {
        const merged = { ...get().settings, ...newSettings };
        set({ settings: merged });
        try {
          await supabase.from('site_settings').upsert({
            id: 'main',
            heroTitle: merged.heroTitle,
            heroSubtitle: merged.heroSubtitle,
            footerText: merged.footerText,
            socialLinks: merged.socialLinks,
            donationAlertsUrl: merged.donationAlertsUrl,
          });
        } catch (error) {
          console.error("Failed to update settings", error);
        }
      },
      addToCart: (product) => {
        const cart = get().cart;
        const existing = cart.find(item => item.product.id === product.id);
        if (existing) {
          set({
            cart: cart.map(item =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          });
        } else {
          set({ cart: [...cart, { product, quantity: 1 }] });
        }
      },
      removeFromCart: (productId) => {
        set({ cart: get().cart.filter(item => item.product.id !== productId) });
      },
      updateCartQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set({
          cart: get().cart.map(item =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        });
      },
      clearCart: () => set({ cart: [] }),
      getCartTotal: () => {
        return get().cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
      },
      getCartCount: () => {
        return get().cart.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'kzvitamins-storage',
      partialize: (state) => ({ cart: state.cart, isAuthenticated: state.isAuthenticated, settings: state.settings }),
    }
  )
);
