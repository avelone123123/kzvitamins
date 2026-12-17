import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Download, ExternalLink, CreditCard } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { BridgeSettings, SiteSettings } from '../../types';
interface AdminSettingsProps {
  onNotify: (msg: string) => void;
}
export default function AdminSettings({ onNotify }: AdminSettingsProps) {
  const { settings, bridgeSettings, updateSettings, updateBridgeSettings } = useStore();
  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  const [bridgeForm, setBridgeForm] = useState<BridgeSettings>(bridgeSettings);
  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);
  useEffect(() => {
    setBridgeForm(bridgeSettings);
  }, [bridgeSettings]);
  const handleSaveSiteSettings = async () => {
    await updateSettings(siteForm);
    onNotify('Настройки сайта сохранены');
  };
  const handleSaveBridgeSettings = async () => {
    await updateBridgeSettings(bridgeForm);
    onNotify('Настройки визитки сохранены');
  };
  const handleDownloadBridgeConfig = () => {
    const payload = JSON.stringify(
      {
        ...bridgeForm,
        useSupabase: true,
        updatedAt: new Date().toISOString(),
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bridge-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <div className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold">Магазин, контакты и объявление</h2>
        <input
          type="text"
          value={siteForm.heroTitle}
          onChange={(e) => setSiteForm({ ...siteForm, heroTitle: e.target.value })}
          className="input-field"
          placeholder="Hero заголовок"
        />
        <textarea
          value={siteForm.heroSubtitle}
          onChange={(e) => setSiteForm({ ...siteForm, heroSubtitle: e.target.value })}
          className="input-field min-h-[70px]"
          placeholder="Hero подзаголовок"
        />
        <input
          type="text"
          value={siteForm.promoBannerText}
          onChange={(e) => setSiteForm({ ...siteForm, promoBannerText: e.target.value })}
          className="input-field"
          placeholder="Текст верхнего промо-баннера"
        />
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={siteForm.promoBannerActive}
            onChange={(e) => setSiteForm({ ...siteForm, promoBannerActive: e.target.checked })}
            className="accent-[var(--color-accent)]"
          />
          Показывать верхнюю плашку акции
        </label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Доставка (₸)</label>
            <input
              type="number"
              value={siteForm.deliveryFee}
              onChange={(e) => setSiteForm({ ...siteForm, deliveryFee: Number(e.target.value) })}
              className="input-field price"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">Бесплатно от (₸)</label>
            <input
              type="number"
              value={siteForm.freeDeliveryThreshold}
              onChange={(e) => setSiteForm({ ...siteForm, freeDeliveryThreshold: Number(e.target.value) })}
              className="input-field price"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={siteForm.telegramUsername}
            onChange={(e) => setSiteForm({ ...siteForm, telegramUsername: e.target.value })}
            className="input-field"
            placeholder="Telegram магазин (kzvitamins_pro)"
          />
          <input
            type="text"
            value={siteForm.telegramChannelUrl}
            onChange={(e) => setSiteForm({ ...siteForm, telegramChannelUrl: e.target.value })}
            className="input-field"
            placeholder="Telegram канал URL"
          />
          <input
            type="text"
            value={siteForm.telegramBotUrl}
            onChange={(e) => setSiteForm({ ...siteForm, telegramBotUrl: e.target.value })}
            className="input-field"
            placeholder="Telegram бот URL"
          />
          <input
            type="text"
            value={siteForm.instagramHandle}
            onChange={(e) => setSiteForm({ ...siteForm, instagramHandle: e.target.value })}
            className="input-field"
            placeholder="Instagram (kzvitamins)"
          />
          <input
            type="text"
            value={siteForm.forumUrl}
            onChange={(e) => setSiteForm({ ...siteForm, forumUrl: e.target.value })}
            className="input-field"
            placeholder="Форум Ashops URL"
          />
          <input
            type="text"
            value={siteForm.forumDo4aUrl}
            onChange={(e) => setSiteForm({ ...siteForm, forumDo4aUrl: e.target.value })}
            className="input-field"
            placeholder="Форум Do4a URL"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            value={siteForm.ga4Id}
            onChange={(e) => setSiteForm({ ...siteForm, ga4Id: e.target.value })}
            className="input-field text-xs"
            placeholder="GA4 G-XXXX"
          />
          <input
            type="text"
            value={siteForm.ymId}
            onChange={(e) => setSiteForm({ ...siteForm, ymId: e.target.value })}
            className="input-field text-xs"
            placeholder="Я.Метрика ID"
          />
          <input
            type="text"
            value={siteForm.metaPixelId}
            onChange={(e) => setSiteForm({ ...siteForm, metaPixelId: e.target.value })}
            className="input-field text-xs"
            placeholder="Meta Pixel ID"
          />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <CreditCard className="w-4 h-4 text-orange-500" />
          <input
            type="url"
            value={siteForm.donationAlertsUrl}
            onChange={(e) => setSiteForm({ ...siteForm, donationAlertsUrl: e.target.value })}
            className="input-field"
            placeholder="Платёжная ссылка (опционально)"
          />
        </div>
        <button type="button" onClick={handleSaveSiteSettings} className="btn btn-primary w-full">
          <Save className="w-4 h-4" />
          Сохранить настройки магазина
        </button>
      </div>
      <div className="surface-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-lg font-bold">Страница-визитка (/go)</h2>
          <Link to="/go" target="_blank" className="btn btn-secondary py-2 px-3 text-xs">
            <ExternalLink className="w-3.5 h-3.5" />
            Открыть /go
          </Link>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">
            Основной адрес магазина
          </label>
          <input
            type="url"
            value={bridgeForm.primaryShopUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, primaryShopUrl: e.target.value })}
            className="input-field"
            placeholder="https://kzvitamins.com"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-[var(--color-muted)] mb-1">
            Запасное зеркало
          </label>
          <input
            type="url"
            value={bridgeForm.backupShopUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, backupShopUrl: e.target.value })}
            className="input-field"
            placeholder="https://kzvitamins.com"
          />
        </div>
        <textarea
          value={bridgeForm.tagline}
          onChange={(e) => setBridgeForm({ ...bridgeForm, tagline: e.target.value })}
          className="input-field min-h-[70px]"
          placeholder="Короткий слоган"
        />
        <textarea
          value={bridgeForm.noticeText}
          onChange={(e) => setBridgeForm({ ...bridgeForm, noticeText: e.target.value })}
          className="input-field min-h-[70px]"
          placeholder="Уведомление об акции"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="url"
            value={bridgeForm.telegramShopUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, telegramShopUrl: e.target.value })}
            className="input-field text-xs"
            placeholder="Telegram магазин URL"
          />
          <input
            type="url"
            value={bridgeForm.telegramChannelUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, telegramChannelUrl: e.target.value })}
            className="input-field text-xs"
            placeholder="Telegram канал URL"
          />
          <input
            type="url"
            value={bridgeForm.telegramBotUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, telegramBotUrl: e.target.value })}
            className="input-field text-xs"
            placeholder="Telegram бот URL"
          />
          <input
            type="url"
            value={bridgeForm.instagramUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, instagramUrl: e.target.value })}
            className="input-field text-xs"
            placeholder="Instagram URL"
          />
          <input
            type="url"
            value={bridgeForm.forumUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, forumUrl: e.target.value })}
            className="input-field text-xs"
            placeholder="Форум Ashops URL"
          />
          <input
            type="url"
            value={bridgeForm.forumDo4aUrl}
            onChange={(e) => setBridgeForm({ ...bridgeForm, forumDo4aUrl: e.target.value })}
            className="input-field text-xs"
            placeholder="Форум Do4a URL"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="button" onClick={handleSaveBridgeSettings} className="btn btn-primary flex-1">
            <Save className="w-4 h-4" />
            Сохранить визитку
          </button>
          <button type="button" onClick={handleDownloadBridgeConfig} className="btn btn-secondary">
            <Download className="w-4 h-4" />
            bridge-config.json
          </button>
        </div>
      </div>
    </div>
  );
}