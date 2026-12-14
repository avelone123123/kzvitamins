import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Send, ExternalLink, ShieldCheck, Truck, RefreshCw, FileText } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatKzt } from '../lib/utils';
export type InfoPageKind = 'delivery' | 'about' | 'contacts' | 'returns' | 'privacy' | 'offer';
interface InfoPageProps {
  kind: InfoPageKind;
}
const INFO_TITLES: Record<InfoPageKind, string> = {
  delivery: 'Доставка и оплата',
  about: 'О магазине KZVitamins',
  contacts: 'Контакты',
  returns: 'Возврат и обмен',
  privacy: 'Политика конфиденциальности',
  offer: 'Публичная оферта',
};
export default function InfoPage({ kind }: InfoPageProps) {
  const { settings } = useStore();
  useEffect(() => {
    document.title = `${INFO_TITLES[kind]} — KZVitamins`;
  }, [kind]);
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
        <Link to="/" className="hover:text-[var(--color-ink)]">Главная</Link>
        <span>/</span>
        <span className="text-[var(--color-ink)] font-semibold">{INFO_TITLES[kind]}</span>
      </div>
      <div className="surface-card p-6 sm:p-10 space-y-6">
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[var(--color-ink)]">{INFO_TITLES[kind]}</h1>
        {kind === 'about' && (
          <div className="space-y-5 text-base text-[var(--color-ink)] leading-relaxed">
            <p className="font-semibold text-lg">
              Наша цель — дать спортсменам доступ к качественным, проверенным и работающим препаратам.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#f7f8f6] border border-[var(--color-border)] space-y-1.5">
                <p className="font-bold">1. PHARMACOM LABS и HILMA BIOCARE</p>
                <p className="text-sm text-[var(--color-muted)]">
                  Известные бренды, поддерживающие крупные соревнования по бодибилдингу.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f7f8f6] border border-[var(--color-border)] space-y-1.5">
                <p className="font-bold">2. Ветка на AnabolicShops</p>
                <p className="text-sm text-[var(--color-muted)]">
                  Подтверждённая репутация и живые отзывы:{' '}
                  <a href={settings.forumUrl} target="_blank" rel="noreferrer" className="text-[var(--color-accent)] underline">
                    chat.ashops.net/threads/13728
                  </a>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f7f8f6] border border-[var(--color-border)] space-y-1.5">
                <p className="font-bold">3. Хроматография и контроль</p>
                <p className="text-sm text-[var(--color-muted)]">
                  Всё сырьё проверяется методом хроматографии до запуска в производство, готовые препараты регулярно проходят лабораторный контроль. Состав на 100% соответствует заявленному. Никаких недоливов или сниженной концентрации.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f7f8f6] border border-[var(--color-border)] space-y-1.5">
                <p className="font-bold">4. Сотни постоянных покупателей</p>
                <p className="text-sm text-[var(--color-muted)]">
                  С нами работают сотни постоянных покупателей — от любителей до профессиональных атлетов. Вы платите не только за премиальный продукт, но и за контроль его качества.
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 font-semibold">
              ВНИМАНИЕ! Весь декабрь действует 10% скидка на всю линейку препаратов (промокод DEC10). Финальный расчёт вы получите у менеджера после оформления заказа.
            </div>
          </div>
        )}
        {kind === 'delivery' && (
          <div className="space-y-5 text-base leading-relaxed text-[var(--color-ink)]">
            <div className="flex items-start gap-3">
              <Truck className="w-6 h-6 text-[var(--color-accent)] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-lg">Способы доставки по Казахстану</h2>
                <p className="text-[var(--color-muted)] mt-1">
                  Отправляем заказы курьером, через пункты выдачи и Казпочтой по всему Казахстану. Стандартная стоимость доставки — {formatKzt(settings.deliveryFee)}. При заказе от {formatKzt(settings.freeDeliveryThreshold)} доставка бесплатная.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-[var(--color-accent)] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-lg">Способы оплаты</h2>
                <ul className="list-disc pl-5 text-[var(--color-muted)] mt-1 space-y-1">
                  <li>Kaspi Pay / Kaspi QR (реквизиты или счёт выставляет менеджер после подтверждения)</li>
                  <li>Оплата банковской картой или криптовалютой</li>
                  <li>Наличные при получении (по согласованию в городе отправки)</li>
                </ul>
              </div>
            </div>
          </div>
        )}
        {kind === 'contacts' && (
          <div className="space-y-5">
            <p className="text-[var(--color-muted)]">
              Свяжитесь с нами удобным способом для консультации, подбора препаратов или проверки актуального адреса сайта:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={`https://wa.me/${settings.whatsappPhone}`}
                target="_blank"
                rel="noreferrer"
                className="surface-card p-4 flex items-center gap-3 hover:border-emerald-500"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">WhatsApp</p>
                  <p className="text-sm text-[var(--color-muted)]">+7 747 951 3923</p>
                </div>
              </a>
              <a
                href={`https://t.me/${settings.telegramUsername}`}
                target="_blank"
                rel="noreferrer"
                className="surface-card p-4 flex items-center gap-3 hover:border-sky-500"
              >
                <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Telegram (магазин)</p>
                  <p className="text-sm text-[var(--color-muted)]">t.me/{settings.telegramUsername}</p>
                </div>
              </a>
              <a
                href={settings.telegramBotUrl}
                target="_blank"
                rel="noreferrer"
                className="surface-card p-4 flex items-center gap-3 hover:border-sky-500"
              >
                <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Бот с новыми контактами и поддержкой</p>
                  <p className="text-sm text-[var(--color-muted)]">@kzvitamins_pro_bot</p>
                </div>
              </a>
              <a
                href={`https://instagram.com/${settings.instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="surface-card p-4 flex items-center gap-3 hover:border-amber-500"
              >
                <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Instagram</p>
                  <p className="text-sm text-[var(--color-muted)]">@{settings.instagramHandle}</p>
                </div>
              </a>
              {settings.forumUrl && (
                <a
                  href={settings.forumUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="surface-card p-4 flex items-center gap-3 sm:col-span-2 hover:border-[var(--color-accent)]"
                >
                  <div className="w-10 h-10 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Ветка на форуме AnabolicShops</p>
                    <p className="text-sm text-[var(--color-muted)]">{settings.forumUrl}</p>
                  </div>
                </a>
              )}
            </div>
          </div>
        )}
        {kind === 'returns' && (
          <div className="space-y-4 text-base text-[var(--color-muted)] leading-relaxed">
            <div className="flex items-start gap-3 text-[var(--color-ink)]">
              <RefreshCw className="w-6 h-6 text-[var(--color-accent)] shrink-0 mt-0.5" />
              <p className="font-semibold">
                Мы тщательно проверяем сохранность упаковки и сроки годности перед каждой отправкой.
              </p>
            </div>
            <p>
              При получении посылки рекомендуем снять видео распаковки. Если обнаружен брак упаковки, пересорт или повреждение при транспортировке, свяжитесь с менеджером в течение 24 часов через Telegram или WhatsApp для оперативной замены или возврата.
            </p>
            <p>
              Вскрытая или повреждённая покупателем продукция надлежащего качества возврату и обмену не подлежит.
            </p>
          </div>
        )}
        {kind === 'privacy' && (
          <div className="space-y-4 text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
            <div className="flex items-start gap-3 text-[var(--color-ink)]">
              <FileText className="w-5 h-5 text-[var(--color-accent)] shrink-0 mt-1" />
              <p className="font-semibold">Конфиденциальность данных покупателей</p>
            </div>
            <p>
              Мы собираем только данные, необходимые для оформления и доставки вашего заказа: имя, номер телефона, город и адрес доставки, а также технические UTM-метки для оценки качества рекламы.
            </p>
            <p>
              Персональные данные не передаются третьим лицам, за исключением служб доставки в объёме, необходимом для вручения посылки. По запросу в мессенджер ваши контактные данные могут быть удалены из истории заказов.
            </p>
          </div>
        )}
        {kind === 'offer' && (
          <div className="space-y-4 text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
            <p>
              Настоящая публичная оферта определяет условия дистанционного оформления заказов на сайте KZVitamins.
            </p>
            <p>
              Оформляя заказ через корзину или быстрый заказ, покупатель подтверждает актуальность указанных контактных данных и согласие с условиями доставки, оплаты и возврата, опубликованными на сайте.
            </p>
            <p>
              Итоговая стоимость заказа с учётом действующих скидок, акций и тарифов доставки подтверждается менеджером перед оплатой.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
