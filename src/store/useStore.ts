import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BridgeSettings,
  CartItem,
  ClickEventRecord,
  Combo,
  OrderRecord,
  Product,
  ProductVariant,
  PromoCode,
  SiteSettings,
  StockAlertRecord,
  UtmParams,
} from '../types';
import { getEdgeFunctionUrl, SUPABASE_ANON_KEY, supabase } from '../lib/supabase';
import {
  DEFAULT_BRIDGE_SETTINGS,
  DEFAULT_SITE_SETTINGS,
  mapBridgeSettingsFromDb,
  mapBridgeSettingsToDb,
  mapClickEventFromDb,
  mapComboFromDb,
  mapComboToDb,
  mapOrderFromDb,
  mapProductFromDb,
  mapProductToDb,
  mapPromoFromDb,
  mapSiteSettingsFromDb,
  mapSiteSettingsToDb,
  mapStockAlertFromDb,
} from '../lib/mappers';
import { captureUtmFromUrl, slugify, trackAnalyticsEvent } from '../lib/utils';
interface SubmitOrderInput {
  customerName: string;
  phone: string;
  city: string;
  deliveryMethod: string;
  address: string;
  paymentMethod: string;
  comment: string;
}
interface SubmitOrderResult {
  ok: boolean;
  orderNumber?: string;
  total?: number;
  discountAmount?: number;
  deliveryCost?: number;
  telegramSent?: boolean;
  error?: string;
}
interface StoreState {
  products: Product[];
  combos: Combo[];
  promoCodes: PromoCode[];
  appliedPromoCode: string;
  cart: CartItem[];
  settings: SiteSettings;
  bridgeSettings: BridgeSettings;
  utm: UtmParams;
  isLoading: boolean;
  hasFetched: boolean;
  isAuthenticated: boolean;
  adminPassword: string;
  orders: OrderRecord[];
  stockAlerts: StockAlertRecord[];
  clickEvents: ClickEventRecord[];
  lastOrderResult: SubmitOrderResult | null;
  discountModalDismissed: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  fetchData: () => Promise<void>;
  fetchAdminDashboard: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCombo: (combo: Omit<Combo, 'id'>) => Promise<void>;
  updateCombo: (id: string, combo: Partial<Combo>) => Promise<void>;
  deleteCombo: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  updateBridgeSettings: (settings: Partial<BridgeSettings>) => Promise<void>;
  upsertPromo: (promo: PromoCode) => Promise<void>;
  deletePromo: (id: string) => Promise<void>;
  updateOrderStatus: (id: string, status: string) => Promise<void>;
  addToCart: (product: Product, variant?: ProductVariant) => void;
  removeFromCart: (key: string) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  getCartSubtotal: () => number;
  getCartDiscount: () => number;
  getDeliveryCost: (deliveryMethod?: string) => number;
  getCartTotal: (deliveryMethod?: string) => number;
  getCartCount: () => number;
  submitOrder: (input: SubmitOrderInput) => Promise<SubmitOrderResult>;
  submitStockAlert: (payload: {
    productId?: string;
    productName: string;
    contact: string;
    kind: 'restock' | 'first_order_discount';
  }) => Promise<boolean>;
  trackBridgeClick: (targetType: string, targetUrl: string, sourcePage?: string) => Promise<void>;
  dismissDiscountModal: () => void;
  clearLastOrderResult: () => void;
}
async function callAdminApi<T>(password: string, action: string, payload: unknown = {}): Promise<T> {
  const response = await fetch(getEdgeFunctionUrl('admin-api'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'x-admin-password': password,
    },
    body: JSON.stringify({ action, payload }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Admin request failed');
  return data as T;
}
export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: [],
      combos: [],
      promoCodes: [],
      appliedPromoCode: '',
      cart: [],
      settings: DEFAULT_SITE_SETTINGS,
      bridgeSettings: DEFAULT_BRIDGE_SETTINGS,
      utm: captureUtmFromUrl(),
      isLoading: false,
      hasFetched: false,
      isAuthenticated: false,
      adminPassword: '',
      orders: [],
      stockAlerts: [],
      clickEvents: [],
      lastOrderResult: null,
      discountModalDismissed: false,
      login: async (password) => {
        try {
          await callAdminApi<{ ok: boolean }>(password, 'verify');
          set({ isAuthenticated: true, adminPassword: password });
          await get().fetchAdminDashboard();
          return true;
        } catch {
          return false;
        }
      },
      logout: () => set({ isAuthenticated: false, adminPassword: '', orders: [], stockAlerts: [], clickEvents: [] }),
      fetchData: async () => {
        set({ isLoading: true, utm: captureUtmFromUrl() });
        try {
          const [productsRes, combosRes, settingsRes, bridgeRes, promosRes] = await Promise.all([
            supabase.from('products').select('*').order('sort_order', { ascending: true }),
            supabase.from('combos').select('*'),
            supabase.from('site_settings').select('*').eq('id', 'main').maybeSingle(),
            supabase.from('bridge_settings').select('*').eq('id', 'main').maybeSingle(),
            supabase.from('promo_codes').select('*').eq('active', true),
          ]);
          if (!productsRes.error && productsRes.data) {
            set({ products: productsRes.data.map((r) => mapProductFromDb(r as Record<string, unknown>)) });
          }
          if (!combosRes.error && combosRes.data) {
            set({ combos: combosRes.data.map((r) => mapComboFromDb(r as Record<string, unknown>)) });
          }
          if (!settingsRes.error && settingsRes.data) {
            set({ settings: mapSiteSettingsFromDb(settingsRes.data as Record<string, unknown>) });
          }
          if (!bridgeRes.error && bridgeRes.data) {
            set({ bridgeSettings: mapBridgeSettingsFromDb(bridgeRes.data as Record<string, unknown>) });
          }
          if (!promosRes.error && promosRes.data) {
            set({ promoCodes: promosRes.data.map((r) => mapPromoFromDb(r as Record<string, unknown>)) });
          }
        } finally {
          set({ isLoading: false, hasFetched: true });
        }
      },
      fetchAdminDashboard: async () => {
        const pw = get().adminPassword;
        if (!pw) return;
        try {
          const res = await callAdminApi<{
            orders: Record<string, unknown>[];
            stockAlerts: Record<string, unknown>[];
            clickEvents: Record<string, unknown>[];
            promoCodes: Record<string, unknown>[];
          }>(pw, 'list_dashboard');
          set({
            orders: res.orders.map(mapOrderFromDb),
            stockAlerts: res.stockAlerts.map(mapStockAlertFromDb),
            clickEvents: res.clickEvents.map(mapClickEventFromDb),
            promoCodes: res.promoCodes.map(mapPromoFromDb),
          });
        } catch {
          return;
        }
      },
      addProduct: async (product) => {
        const id = Date.now().toString();
        const newProduct: Product = {
          ...product,
          id,
          slug: product.slug || `${slugify(product.name)}-${id.slice(-4)}`,
        };
        set((state) => ({ products: [...state.products, newProduct] }));
        await callAdminApi(get().adminPassword, 'upsert_product', mapProductToDb(newProduct));
      },
      updateProduct: async (id, patch) => {
        let updated: Product | undefined;
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== id) return p;
            updated = { ...p, ...patch };
            return updated;
          }),
        }));
        if (updated) await callAdminApi(get().adminPassword, 'upsert_product', mapProductToDb(updated));
      },
      deleteProduct: async (id) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
          combos: state.combos.map((c) => ({
            ...c,
            productIds: c.productIds.filter((pid) => pid !== id),
          })),
        }));
        await callAdminApi(get().adminPassword, 'delete_product', { id });
      },
      addCombo: async (combo) => {
        const id = Date.now().toString();
        const newCombo: Combo = { ...combo, id };
        set((state) => ({ combos: [...state.combos, newCombo] }));
        await callAdminApi(get().adminPassword, 'upsert_combo', mapComboToDb(newCombo));
      },
      updateCombo: async (id, patch) => {
        let updated: Combo | undefined;
        set((state) => ({
          combos: state.combos.map((c) => {
            if (c.id !== id) return c;
            updated = { ...c, ...patch };
            return updated;
          }),
        }));
        if (updated) await callAdminApi(get().adminPassword, 'upsert_combo', mapComboToDb(updated));
      },
      deleteCombo: async (id) => {
        set((state) => ({ combos: state.combos.filter((c) => c.id !== id) }));
        await callAdminApi(get().adminPassword, 'delete_combo', { id });
      },
      updateSettings: async (patch) => {
        const merged = { ...get().settings, ...patch };
        set({ settings: merged });
        await callAdminApi(get().adminPassword, 'update_site_settings', mapSiteSettingsToDb(merged));
      },
      updateBridgeSettings: async (patch) => {
        const merged = { ...get().bridgeSettings, ...patch };
        set({ bridgeSettings: merged });
        await callAdminApi(get().adminPassword, 'update_bridge_settings', mapBridgeSettingsToDb(merged));
      },
      upsertPromo: async (promo) => {
        const normalized = { ...promo, code: promo.code.trim().toUpperCase() };
        set((state) => {
          const exists = state.promoCodes.some((p) => p.id === normalized.id);
          return {
            promoCodes: exists
              ? state.promoCodes.map((p) => (p.id === normalized.id ? normalized : p))
              : [normalized, ...state.promoCodes],
          };
        });
        await callAdminApi(get().adminPassword, 'upsert_promo', {
          id: normalized.id,
          code: normalized.code,
          discount_percent: normalized.discountPercent,
          active: normalized.active,
          description: normalized.description,
        });
      },
      deletePromo: async (id) => {
        set((state) => ({ promoCodes: state.promoCodes.filter((p) => p.id !== id) }));
        await callAdminApi(get().adminPassword, 'delete_promo', { id });
      },
      updateOrderStatus: async (id, status) => {
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        }));
        await callAdminApi(get().adminPassword, 'update_order_status', { id, status });
      },
      addToCart: (product, variant) => {
        const key = variant ? `${product.id}:${variant.id}` : product.id;
        const unitPrice = variant ? variant.price : product.price;
        const cart = get().cart;
        const existing = cart.find((item) => item.key === key);
        if (existing) {
          set({
            cart: cart.map((item) =>
              item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
            ),
          });
        } else {
          set({
            cart: [
              ...cart,
              {
                key,
                product,
                variantId: variant?.id,
                variantLabel: variant?.label,
                unitPrice,
                quantity: 1,
              },
            ],
          });
        }
        trackAnalyticsEvent(
          'AddToCart',
          {
            content_ids: [product.id],
            content_name: product.name,
            value: unitPrice,
            currency: 'KZT',
          },
          get().settings.ymId,
        );
      },
      removeFromCart: (key) => {
        set({ cart: get().cart.filter((item) => item.key !== key) });
      },
      updateCartQuantity: (key, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(key);
          return;
        }
        set({
          cart: get().cart.map((item) => (item.key === key ? { ...item, quantity } : item)),
        });
      },
      clearCart: () => set({ cart: [], appliedPromoCode: '' }),
      applyPromoCode: (raw) => {
        const code = raw.trim().toUpperCase();
        if (!code) return { ok: false, message: 'Введите промокод' };
        const found = get().promoCodes.find((p) => p.code === code && p.active);
        if (!found) return { ok: false, message: 'Промокод не найден или неактивен' };
        set({ appliedPromoCode: found.code });
        return { ok: true, message: `Промокод ${found.code} применён (-${found.discountPercent}%)` };
      },
      clearPromoCode: () => set({ appliedPromoCode: '' }),
      getCartSubtotal: () =>
        get().cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
      getCartDiscount: () => {
        const subtotal = get().getCartSubtotal();
        const code = get().appliedPromoCode;
        if (!code) return 0;
        const found = get().promoCodes.find((p) => p.code === code && p.active);
        if (!found) return 0;
        return Math.round((subtotal * found.discountPercent) / 100);
      },
      getDeliveryCost: (deliveryMethod = 'Курьер по городу / РК') => {
        const afterDiscount = Math.max(0, get().getCartSubtotal() - get().getCartDiscount());
        if (afterDiscount === 0) return 0;
        if (deliveryMethod.toLowerCase().includes('самовывоз')) return 0;
        const { freeDeliveryThreshold, deliveryFee } = get().settings;
        if (freeDeliveryThreshold > 0 && afterDiscount >= freeDeliveryThreshold) return 0;
        return deliveryFee;
      },
      getCartTotal: (deliveryMethod = 'Курьер по городу / РК') =>
        Math.max(0, get().getCartSubtotal() - get().getCartDiscount()) +
        get().getDeliveryCost(deliveryMethod),
      getCartCount: () => get().cart.reduce((count, item) => count + item.quantity, 0),
      submitOrder: async (input) => {
        const { cart, appliedPromoCode, utm, settings } = get();
        if (cart.length === 0) return { ok: false, error: 'Корзина пуста' };
        const itemsPayload = cart.map((item) => ({
          id: item.product.id,
          name: item.product.name,
          variantLabel: item.variantLabel || item.product.packing || '',
          price: item.unitPrice,
          quantity: item.quantity,
        }));
        try {
          const response = await fetch(getEdgeFunctionUrl('submit-order'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              customer_name: input.customerName,
              phone: input.phone,
              city: input.city,
              delivery_method: input.deliveryMethod,
              address: input.address,
              payment_method: input.paymentMethod,
              comment: input.comment,
              items: itemsPayload,
              promo_code: appliedPromoCode,
              ...utm,
            }),
          });
          const data = (await response.json()) as SubmitOrderResult;
          if (!response.ok || !data.ok) {
            return { ok: false, error: data.error || 'Не удалось оформить заказ' };
          }
          trackAnalyticsEvent(
            'Purchase',
            {
              transaction_id: data.orderNumber,
              value: data.total ?? get().getCartTotal(input.deliveryMethod),
              currency: 'KZT',
              num_items: get().getCartCount(),
            },
            settings.ymId,
          );
          set({ cart: [], appliedPromoCode: '', lastOrderResult: data });
          return data;
        } catch (err) {
          return {
            ok: false,
            error: err instanceof Error ? err.message : 'Ошибка соединения с сервером',
          };
        }
      },
      submitStockAlert: async (payload) => {
        const { error } = await supabase.from('stock_alerts').insert([
          {
            id: crypto.randomUUID(),
            product_id: payload.productId || null,
            product_name: payload.productName,
            contact: payload.contact,
            kind: payload.kind,
          },
        ]);
        return !error;
      },
      trackBridgeClick: async (targetType, targetUrl, sourcePage = 'bridge') => {
        const utm = get().utm;
        await supabase.from('click_events').insert([
          {
            id: crypto.randomUUID(),
            source_page: sourcePage,
            target_type: targetType,
            target_url: targetUrl,
            utm_source: utm.utm_source,
            utm_medium: utm.utm_medium,
            utm_campaign: utm.utm_campaign,
          },
        ]);
      },
      dismissDiscountModal: () => set({ discountModalDismissed: true }),
      clearLastOrderResult: () => set({ lastOrderResult: null }),
    }),
    {
      name: 'kzvitamins-storage',
      partialize: (state) => ({
        cart: state.cart,
        promoCodes: state.promoCodes,
        appliedPromoCode: state.appliedPromoCode,
        isAuthenticated: state.isAuthenticated,
        adminPassword: state.adminPassword,
        settings: state.settings,
        bridgeSettings: state.bridgeSettings,
        discountModalDismissed: state.discountModalDismissed,
      }),
    },
  ),
);
