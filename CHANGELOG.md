# Журнал изменений проекта KZVitamins

## [2026-12-17] Обновление логотипа (KZVitamins Labs) и публикация

### Бэкап перед выкладкой
- **Бэкап-ветка в GitHub**: `backup-before-logo-20261217` (коммит `394cb34554d0eeff72fcf2293a9be238549f0817`)
- **Команда отката `main`**:
  ```bash
  git checkout main && git reset --hard 394cb34554d0eeff72fcf2293a9be238549f0817 && git push --force-with-lease origin main
  ```

### Изменённые файлы
- `public/logo.png`, `bridge/public/logo.png` — новый фирменный логотип KZVitamins Labs (`512x512` PNG, сбалансированный для круглого и квадратного отображения).
- `public/favicon.svg`, `bridge/public/favicon.svg` — обновлённый векторный favicon в фирменных цветах нового логотипа.

## [2026-12-17] Выкладка обновления на GitHub и Vercel (`kzvitamins.com`)

### Бэкап перед деплоем
- **Бэкап-ветка в GitHub**: `backup-before-deploy-20261217` (коммит `d50428aca9b4462896d6148096a39bbca236d272`)
- **Команда отката `main` на предыдущую версию**:
  ```bash
  git checkout main && git reset --hard d50428aca9b4462896d6148096a39bbca236d272 && git push --force-with-lease origin main
  ```
- **Основной production-домен Vercel**: `https://kzvitamins.vercel.app` (визитка: `/go`)

## [2026-12-17] Обновление по ТЗ клиента (навигация, категории, контакты, оплата, учёт заказов и загрузка скринов)

### 1. База данных и Edge Functions (Supabase `ajfdeuqwuwrrtclmkdlj`)
- Применена миграция `upgrade_kzvitamins_v2`:
  - `products`: добавлены `is_visible` (вкл/выкл видимости товара на витрине) и `sku` (артикул), категория `Тирзепатид 15мг` перенесена в `ГР и пептиды`.
  - `stock_alerts`: добавлены `processed` и `notified_at` для отслеживания заявок «Уведомить о поступлении».
  - `site_settings` и `bridge_settings`: добавлены `telegram_channel_url` (`https://t.me/kzvitamins_lab`) и `forum_do4a_url` (`https://ca.do4a.pro/threads/37745/`), обновлены контакты (`kzvitamins_pro`, `@kzvitamins_pro_bot`, Instagram), очищены поля WhatsApp, единый домен `https://kzvitamins.com`.
  - Созданы таблицы `customer_reviews` (скриншоты отзывов) и `lab_tests` (протоколы и тесты препаратов) с RLS-политиками, а также публичный Storage bucket `uploads`.
- Обновлены и развёрнуты Edge Functions:
  - `submit-order`: убрана логика самовывоза, способ оплаты по умолчанию «Менеджер выставит счёт».
  - `submit-alert`: сохраняет заявки «Уведомить о поступлении» и отправляет мгновенное оповещение в Telegram при настроенном боте.
  - `admin-api`: загрузка изображений в Storage (`upload_image`), управление отзывами (`upsert_review` / `delete_review`), тестами (`upsert_lab_test` / `delete_lab_test`), заявками (`update_alert_status` / `delete_alert`), удаление заказов (`delete_order`) и автопроверка ожидающих при возврате товара в наличие (`dispatchRestockAlerts` + опциональная email-рассылка через `RESEND_API_KEY`).

### 2. Изменённые и добавленные файлы интерфейса
- `src/types/index.ts`, `src/lib/mappers.ts`, `src/store/useStore.ts`: типы и мапперы для `isVisible`, `sku`, `customerReviews`, `labTests`, единый список контактов `buildOfficialContacts` и канонические категории `CANONICAL_CATEGORIES` (`Инъекционные`, `Оральные`, `ГР и пептиды`), сжатие и загрузка файлов в Storage.
- `src/pages/ReviewsPage.tsx`, `src/pages/TestsPage.tsx`, `src/main.tsx`: новые разделы «Отзывы» (`/reviews`) и «Тесты препаратов» (`/tests`) с галереей скриншотов и модальным увеличением изображений.
- `src/components/Layout.tsx`: главное меню (`Главная`, `О нас`, `Каталог`, `Оплата и доставка`, `Отзывы`, `Тесты препаратов`), удаление WhatsApp, все 6 актуальных контактов в футере.
- `src/pages/Home.tsx`, `src/pages/Catalog.tsx`, `src/pages/ProductPage.tsx`, `src/components/ProductCard.tsx`, `src/components/ProductModal.tsx`: вывод категорий `Инъекционные`, `Оральные`, `ГР и пептиды`, удаление WhatsApp, превью разделов отзывов и тестов, доработка блока «Уведомить».
- `src/components/CartDrawer.tsx`, `src/components/QuickBuyModal.tsx`, `src/pages/Checkout.tsx`, `src/pages/InfoPage.tsx`, `src/index.css`: удаление «Самовывоз», «Наличные при получении», «Kaspi Pay/Kaspi QR» и всех упоминаний WhatsApp; добавление варианта оплаты «Менеджер выставит счёт»; 6 кликабельных контактов на `/contacts`.
- `src/pages/BridgePage.tsx`, `bridge/src/App.tsx`, `bridge/public/bridge-config.json`, `bridge/index.html`, `scripts/prerender.mjs`: актуальный домен `https://kzvitamins.com`, удаление WhatsApp и Kaspi, добавление `/reviews` и `/tests` в пререндер и `sitemap.xml`.
- `src/pages/Admin.tsx`, `src/components/admin/AdminProducts.tsx`, `src/components/admin/AdminOrders.tsx`, `src/components/admin/AdminMedia.tsx`, `src/components/admin/AdminPromosAlerts.tsx`, `src/components/admin/AdminSettings.tsx`: боковая панель CRM (`Dashboard`, `Товары`, `Заказы`, `Отзывы и Тесты`, `Заявки и промо`, `Настройки`), быстрые переключатели `Хит`, `Новинка`, `Наличие` и `Видимость` в таблице товаров, упрощённый учёт заказов (`Все`, `Не исполнен`, `Исполнен`), загрузка скриншотов отзывов и тестов.

## [2026-12-14 17:26 UTC] Деплой на GitHub и Vercel + конфиг маршрутизации

### 1. Бэкап перед деплоем
- **Репозиторий**: `https://github.com/avelone123123/kzvitamins`
- **Бэкап-ветка (состояние до деплоя)**: `backup-before-deploy-20261214` (коммит `360891d64925bd12b0203eed1c958f3c9a9d8c90`)
- **Команда отката `main` на GitHub**:
  ```bash
  git checkout main && git reset --hard 360891d64925bd12b0203eed1c958f3c9a9d8c90 && git push --force-with-lease origin main
  ```

### 2. Деплой и файлы конфигурации
- `vercel.json` — добавлены `buildCommand` (`npm run build`), `outputDirectory` (`dist`) и SPA rewrite `/(.*) -> /index.html` для корректной работы пререндера и клиентских маршрутов (`/go`, `/catalog`, `/product/:slug`, `/checkout`, `/admin`).
- **Задеплоенный коммит**: `cd2ee63bbcd577820dabf595d6415e4fb8aa47b0` (`main`).
- **Светлый клинический дизайн и исправления до деплоя**: убраны тёмные секции в пользу светлой медицинской палитры (`#F7F8F6`, `#FFFFFF`, `#0F766E`), добавлены логотипы `src/assets/pharma_labs.jpeg` и `src/assets/hilma.svg`, исправлен скролл колесом мыши в Chrome/Edge (`overflow-x: clip`, `pointer-events-none` для закрытой корзины), обновлена шапка и отступы.

### 3. Проверенные ссылки на Vercel
- **Production alias**: `https://kzvitamins.vercel.app` (HTTP 200 OK; проверены `/`, `/catalog`, `/go`, `/admin`, `/robots.txt`, `/sitemap.xml`, `/products/...`, бандл `assets/index-T4rkUCeQ.js` подключён к `https://ajfdeuqwuwrrtclmkdlj.supabase.co`).
- **Deployment URL**: `https://kzvitamins-69vl3mum3-avelones-projects-07ef8e1f.vercel.app` (статус `success`).

## [2026-12-14] Редизайн магазина, перенос на новый Supabase, SEO-пререндер и отдельная страничка-прокладка

### 1. Новая база данных и Edge Functions (Supabase `ajfdeuqwuwrrtclmkdlj`)
- Создан новый проект Supabase `kzvitamins` (`https://ajfdeuqwuwrrtclmkdlj.supabase.co`).
- Применена миграция `init_kzvitamins_schema`:
  - `products` (каталог с полями `slug`, `brand`, `goal`, `packing`, `dosage`, `composition`, `contraindications`, `variants`, `images`, `stock_status`, `is_hit`, `is_new`, `old_price`, `rating`, `reviews`)
  - `combos`, `promo_codes` (добавлен промокод `DEC10` на -10%), `orders`, `stock_alerts`, `site_settings`, `bridge_settings`, `click_events`
  - Настроены политики RLS (публичное чтение витрины, закрытый доступ к `orders` и изменению каталога).
- Задеплоены две Edge Functions:
  - `submit-order` — серверная проверка промокода и стоимости доставки, запись заказа с UTM-метками в `orders`, отправка уведомления в Telegram при наличии секретов `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`.
  - `admin-api` — защищённый паролем (`x-admin-password` / `ADMIN_PASSWORD`) CRUD для товаров, комбо, промокодов, заказов, настроек сайта и прокладки.
- Перенесены и сохранены локально в `public/products/` все 25 актуальных товаров и их изображения с `api.kzvitamins.com` (для независимости от сторонних хранилищ).

### 2. Основной магазин (`src/`)
- `src/lib/supabase.ts` — переключен на проект `ajfdeuqwuwrrtclmkdlj`.
- `src/types/index.ts`, `src/lib/mappers.ts`, `src/lib/utils.ts` — модели, мапперы БД, маска телефона `+7`, транслитерация slug, захват и сохранение UTM-меток, отправка событий аналитики (GA4 / Яндекс Метрика / Meta Pixel).
- `src/store/useStore.ts` — расширенное хранилище: варианты товаров, промокоды, расчёт доставки, оформление заказа через Edge Function, подписка на поступление/скидку, учёт переходов.
- `src/index.css` & `index.html` — обновлённая система стилей (тёмный Hero и блок доверия + светлые карточки каталога с акцентом `#0f766e`), мета-теги Open Graph на собственном домене, шрифт `Geist >= 16px`, цели нажатия `>= 44px`.
- `src/components/Layout.tsx`, `CartDrawer.tsx`, `ProductCard.tsx`, `ProductModal.tsx`, `QuickBuyModal.tsx`, `DiscountPopup.tsx`:
  - Верхняя акционная плашка (скидка 10% весь декабрь).
  - Закреплённая шапка с логотипом, поиском, кнопкой Telegram (`@kzvitamins_pro_bot` / `t.me/kzvitamins_shop`), корзиной со счётчиком и мобильным меню.
  - Боковая корзина с прогресс-баром бесплатной доставки, промокодом и кнопками оформления.
  - Модальное окно быстрого заказа «в 1 клик» и окно промокода `DEC10`.
- `src/pages/Home.tsx` — Hero с УТП, лента преимуществ, плитки категорий, вкладки «Хиты / Новинки / Весь выбор» (2 колонки на телефоне, 4 на ПК), блок комбо, тёмный блок доверия («Четыре аргумента»: PHARMACOM LABS, HILMA BIOCARE, хроматография, AnabolicShops), блок доставки.
- `src/pages/Catalog.tsx` — поиск, сортировка и фильтры (категория, бренд, цель, цена, только в наличии) с мобильной шторкой.
- `src/pages/ProductPage.tsx` — отдельные SEO-страницы `/product/:slug` с галереей до 5 фото, выбором варианта, статусом наличия и формой уведомления, вкладками описания/приёма/состава/отзывов, блоком «С этим покупают», JSON-LD `Schema.org/Product` и закреплённой нижней панелью на телефоне.
- `src/pages/Checkout.tsx` — одностраничное оформление заказа без регистрации, маска `+7`, выбор доставки и оплаты (Kaspi / Карта / Crypto / Наличные), промокод, UTM-метки и страница «Спасибо».
- `src/pages/InfoPage.tsx` — обязательные страницы `/delivery`, `/about`, `/contacts`, `/returns`, `/privacy`, `/offer`.
- `src/pages/BridgePage.tsx` — встроенный маршрут `/go` (предпросмотр визитки).
- `src/pages/Admin.tsx` — расширенная CRM: управление товарами, заказами и заявками (с UTM), промокодами, комбо, настройками сайта и вкладкой «Прокладка (Визитка)» со скачиванием `bridge-config.json`.

### 3. Отдельная страничка-прокладка (`bridge/` и `vite.bridge.config.ts`)
- Выделен автономный облегчённый пакет (`npm run build:bridge` -> `dist-bridge/`) без каталога и цен для деплоя на отдельный домен/хостинг.
- Поддерживает управление как через Supabase (`bridge_settings` из админки), так и автономно через файл `bridge-config.json` + автоматический переход на запасное зеркало (`backupShopUrl`), проброс UTM-меток и учёт кликов.
- Подготовлена одностраничная инструкция для заказчика: `BRIDGE_GUIDE.md`.

### 4. SEO-пререндер (`scripts/prerender.mjs`)
- При сборке (`npm run build`) автоматически генерирует `dist/sitemap.xml`, `dist/robots.txt` и статический HTML с мета-тегами, Open Graph и `Schema.org/Product` для главной, инфо-страниц и всех карточек товаров.

### 5. Исправления после локального тестирования в Chrome
- Перенесены базовые и компонентные классы (`btn`, `surface-card`, `input-field`, `tag`) в `@layer components` в `src/index.css`, чтобы Tailwind-утилиты (`lg:hidden`) работали корректно.
- Уплотнена мобильная шапка в `src/components/Layout.tsx` для экранов 320–390 px без обрезки кнопок справа.
- На `Home.tsx` добавлены плитки брендов (`Pharmacom Labs`, `Hilma Biocare`) для ровной сетки, а в `ProductPage.tsx` верхнее описание сокращено до краткого резюме, чтобы кнопки покупки были видны на первом экране.
- Добавлен флаг `hasFetched` в `useStore.ts` и скелетон загрузки в `ProductPage.tsx`, чтобы при прямом открытии страницы товара не мигало «Товар не найден».
- Промокоды (`promoCodes`) добавлены в `partialize` в `useStore.ts`, чтобы при перезагрузке страницы оформления заказа применённая скидка сразу отображалась без задержки.
- В `vite.config.ts` включены `skipWaiting`, `clientsClaim`, `cleanupOutdatedCaches` и `navigateFallbackDenylist` для `/products/`, чтобы после обновления сайта сервис-воркер не кэшировал старую сборку.
- Исправлена блокировка прокрутки колесом мыши в Chromium/Edge (`src/index.css`, `bridge/src/index.css`, `src/components/CartDrawer.tsx`): убраны `height: 100%` и `overflow-x: hidden` на `html`/`body` (оставлен только `overflow-x: clip` на `body` и добавлен `pointer-events-none` закрытой шторке корзины).

### 6. Светлая клиническая палитра и логотипы брендов (без чёрных блоков)
- Удалены все тяжёлые чёрные фоны (`#111214`, `obsidian-card`, `btn-dark`) в `src/index.css`, `Layout.tsx`, `Home.tsx`, `ProductCard.tsx`, `ProductModal.tsx`, `CartDrawer.tsx`, `DiscountPopup.tsx`, `ProductPage.tsx`, `Checkout.tsx`, `Admin.tsx`, `BridgePage.tsx` и `bridge/`.
- Внедрена светлая чистая палитра (`#F7F8F6`, `#FFFFFF`, `#F1F7F6`, акцент `#0F766E` и тёплая акционная плашка) в соответствии с `DESIGN.md`.
- В `Home.tsx` (Hero и плитки брендов) добавлены реальные логотипы производителей `src/assets/pharma_labs.jpeg` (Pharmacom Labs) и `src/assets/hilma.svg` (Hilma Biocare).
