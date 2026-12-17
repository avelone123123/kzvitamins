import fs from 'node:fs';
import path from 'node:path';
const distDir = path.resolve(process.cwd(), 'dist');
const siteOrigin = (process.env.VITE_SITE_URL || 'https://kzvitamins.com').replace(/\/+$/, '');
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://ajfdeuqwuwrrtclmkdlj.supabase.co';
const supabaseAnonKey =
  process.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFqZmRldXF3dXdycnRjbG1rZGxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjA1OTIsImV4cCI6MjExMjgzNjU5Mn0.14vvj4blp5Yi7syGZHEl4pV9nIIugRaPrPBF51EES_o';
const esc = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
async function fetchProducts() {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/products?select=*&is_visible=eq.true&order=sort_order.asc`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
function injectMetaAndBody(template, { title, description, image, url, bodyHtml, schema }) {
  let html = template;
  html = html.replace(/<title>.*?<\/title>/is, `<title>${esc(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${esc(description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${esc(title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${esc(description)}" />`,
  );
  const fullImage = image?.startsWith('http') ? image : `${siteOrigin}${image || '/logo.png'}`;
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${esc(fullImage)}" />`,
  );
  const extraHead = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : '',
  ]
    .filter(Boolean)
    .join('');
  html = html.replace('</head>', `${extraHead}</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}
function writeRouteHtml(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  const target = clean ? path.join(distDir, clean, 'index.html') : path.join(distDir, 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, 'utf-8');
}
async function run() {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) return;
  const template = fs.readFileSync(templatePath, 'utf-8');
  const products = await fetchProducts();
  const categories = [...new Set(['Инъекционные', 'Оральные', 'ГР и пептиды', ...products.map((p) => p.category).filter(Boolean)])];
  const catalogHtml = products
    .map(
      (p) =>
        `<article><a href="/product/${esc(p.slug || p.id)}"><h2>${esc(p.name)}</h2></a><p>${esc(p.brand)} · ${esc(p.category)}</p><p>${Number(p.price || 0).toLocaleString('ru-RU')} ₸</p></article>`,
    )
    .join('');
  writeRouteHtml(
    '/',
    injectMetaAndBody(template, {
      title: 'KZVitamins — спортивное питание и витамины в Казахстане',
      description: 'Оригинальная продукция PHARMACOM LABS и HILMA BIOCARE с проверкой качества. Доставка по Казахстану. Скидка 10% весь декабрь.',
      image: '/logo.png',
      url: `${siteOrigin}/`,
      bodyHtml: `<main><h1>KZVitamins — спортивное питание и витамины в Казахстане</h1><p>Оригинальные препараты PHARMACOM LABS и HILMA BIOCARE. Проверка сырья методом хроматографии.</p><nav><a href="/about">О нас</a> <a href="/catalog">Каталог</a> <a href="/delivery">Оплата и доставка</a> <a href="/reviews">Отзывы</a> <a href="/tests">Тесты препаратов</a> <a href="/contacts">Контакты</a></nav><section>${catalogHtml}</section></main>`,
    }),
  );
  const staticPages = [
    {
      route: '/catalog',
      title: 'Каталог продукции — KZVitamins',
      description: 'Инъекционные, Оральные, ГР и пептиды PHARMACOM LABS и HILMA BIOCARE с ценами в тенге.',
      h1: 'Каталог KZVitamins',
      body: `<section>${catalogHtml}</section>`,
    },
    {
      route: '/about',
      title: 'О нас — KZVitamins',
      description: 'PHARMACOM LABS, HILMA BIOCARE, лабораторный контроль хроматографией, ветки на Ashops и Do4a.',
      h1: 'О магазине KZVitamins',
      body: '<p>Наша цель — дать спортсменам доступ к качественным, проверенным и работающим препаратам.</p>',
    },
    {
      route: '/delivery',
      title: 'Оплата и доставка — KZVitamins',
      description: 'Быстрая доставка по Казахстану, бесплатная доставка от 50 000 ₸, счёт выставляет менеджер.',
      h1: 'Оплата и доставка',
      body: '<p>Курьерская доставка, пункты выдачи и Казпочта по всему Казахстану. Счёт выставляет менеджер; оплата картой или криптовалютой.</p>',
    },
    {
      route: '/reviews',
      title: 'Отзывы покупателей — KZVitamins',
      description: 'Реальные скриншоты отзывов клиентов, обсуждения на форумах Ashops и Do4a.',
      h1: 'Отзывы покупателей',
      body: '<p>Скриншоты отзывов клиентов и ветки на Ashops и Do4a.</p>',
    },
    {
      route: '/tests',
      title: 'Тесты препаратов и хроматография — KZVitamins',
      description: 'Лабораторные анализы и хроматография препаратов PHARMACOM LABS и HILMA BIOCARE.',
      h1: 'Тесты препаратов',
      body: '<p>Результаты хроматографии сырья и лабораторного контроля препаратов.</p>',
    },
    {
      route: '/contacts',
      title: 'Контакты — KZVitamins',
      description: 'Telegram t.me/kzvitamins_pro, канал t.me/kzvitamins_lab, бот @kzvitamins_pro_bot, Instagram @kzvitamins, Ashops и Do4a.',
      h1: 'Контакты KZVitamins',
      body: '<p>Telegram: @kzvitamins_pro · Канал: @kzvitamins_lab · Бот: @kzvitamins_pro_bot · Instagram: @kzvitamins · Форумы: Ashops, Do4a</p>',
    },
    {
      route: '/returns',
      title: 'Возврат и обмен — KZVitamins',
      description: 'Условия возврата и обмена заказов в магазине KZVitamins.',
      h1: 'Возврат и обмен',
      body: '<p>Условия проверки посылки при получении и обмена при повреждении упаковки.</p>',
    },
    {
      route: '/privacy',
      title: 'Политика конфиденциальности — KZVitamins',
      description: 'Политика обработки персональных данных магазина KZVitamins.',
      h1: 'Политика конфиденциальности',
      body: '<p>Персональные данные используются только для выполнения заказов.</p>',
    },
    {
      route: '/offer',
      title: 'Публичная оферта — KZVitamins',
      description: 'Публичная оферта интернет-магазина KZVitamins.',
      h1: 'Публичная оферта',
      body: '<p>Условия дистанционного оформления заказов в магазине KZVitamins.</p>',
    },
    {
      route: '/go',
      title: 'KZVitamins — актуальная ссылка и контакты',
      description: 'Переход на домен kzvitamins.com и все официальные контакты в Telegram, Instagram и на форумах.',
      h1: 'KZVitamins — актуальная информация',
      body: '<p>Переход в магазин kzvitamins.com, Telegram, Instagram, Ashops и Do4a.</p>',
    },
  ];
  for (const page of staticPages) {
    writeRouteHtml(
      page.route,
      injectMetaAndBody(template, {
        title: page.title,
        description: page.description,
        image: '/logo.png',
        url: `${siteOrigin}${page.route}`,
        bodyHtml: `<main><h1>${esc(page.h1)}</h1>${page.body}</main>`,
      }),
    );
  }
  const urls = staticPages.map((p) => `${siteOrigin}${p.route}`);
  urls.unshift(`${siteOrigin}/`);
  for (const cat of categories) {
    urls.push(`${siteOrigin}/catalog/${encodeURIComponent(cat)}`);
  }
  for (const p of products) {
    const slug = p.slug || p.id;
    const route = `/product/${slug}`;
    urls.push(`${siteOrigin}${route}`);
    const desc = String(p.description || `${p.name} — ${p.brand}`).slice(0, 180);
    const img = p.image_url || '/logo.png';
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      image: [img.startsWith('http') ? img : `${siteOrigin}${img}`],
      description: desc,
      brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'KZT',
        price: Number(p.price || 0),
        availability:
          p.stock_status === 'in_stock'
            ? 'https://schema.org/InStock'
            : p.stock_status === 'on_order'
              ? 'https://schema.org/PreOrder'
              : 'https://schema.org/OutOfStock',
      },
    };
    writeRouteHtml(
      route,
      injectMetaAndBody(template, {
        title: `${p.name} — купить в KZVitamins`,
        description: desc,
        image: img,
        url: `${siteOrigin}${route}`,
        schema,
        bodyHtml: `<main><h1>${esc(p.name)}</h1><p>${esc(p.brand)} · ${esc(p.category)}</p><p>${Number(p.price || 0).toLocaleString('ru-RU')} ₸</p><p>${esc(p.description || '')}</p></main>`,
      }),
    );
  }
  const today = new Date().toISOString().slice(0, 10);
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((loc) => `<url><loc>${esc(loc)}</loc><lastmod>${today}</lastmod></url>`),
    '</urlset>',
  ].join('');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf-8');
  fs.writeFileSync(
    path.join(distDir, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`,
    'utf-8',
  );
  console.log(`Prerendered ${products.length} products and ${staticPages.length + 1} core pages.`);
}
run();