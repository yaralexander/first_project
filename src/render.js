const { categories: defaultCategories } = require('./categories');
const { siteStyles, brandMark, themeScript } = require('./siteDesign');
const { contextualSummary, contextualTitle, peopleForArticle } = require('./peopleContext');
const { hasLowValueSummary } = require('./articleQuality');
const {
  DEFAULT_TELEGRAM_CHANNEL_TEMPLATE,
  TELEGRAM_CHANNEL_TEMPLATE_VARIABLES,
} = require('./telegramDelivery');

const SITE_NAME = 'Финские Новости';
const SITE_NAME_LATIN = 'Finskie Novosti';
const DEFAULT_SEO_KEYWORDS = 'Финские Новости, Finskie Novosti, новости Финляндии, новости Финляндии на русском, Финляндия сегодня';
const ADSENSE_PUBLISHER_ID = process.env.ADSENSE_PUBLISHER_ID || 'ca-pub-7517908564247131';
const DEFAULT_GOOGLE_ANALYTICS_ID = 'G-LFJJ0SY6CP';
const GOOGLE_ANALYTICS_ID = /^G-[A-Z0-9]{6,}$/i.test(process.env.GOOGLE_ANALYTICS_ID || '')
  ? process.env.GOOGLE_ANALYTICS_ID
  : DEFAULT_GOOGLE_ANALYTICS_ID;

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '#';
  } catch {
    return '#';
  }
}

function truncateText(value, maxLength = 160) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
}

function renderTextParagraphs(value, className = '') {
  const paragraphs = String(value || '').split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
  return paragraphs.map((paragraph) => `<p${className ? ` class="${escapeHtml(className)}"` : ''}>${escapeHtml(paragraph)}</p>`).join('');
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Helsinki' }).format(date);
}

function shortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'Europe/Helsinki' }).format(date);
}

function documentPage({ title, description, canonicalPath, siteUrl, content, robots, breakingArticle, searchQuery = '', showInterestModal = false, structuredData = null }) {
  const canonical = `${siteUrl}${canonicalPath}`;
  const cleanTitle = String(title || SITE_NAME)
    .replace(/\bFinskiye Novosti\b/gi, SITE_NAME_LATIN)
    .trim();
  const seoTitle = cleanTitle.includes(SITE_NAME)
    ? cleanTitle
    : `${cleanTitle} | ${SITE_NAME}`;
  const seoDescription = String(description || '')
    .replace(/\bFinskiye Novosti\b/gi, SITE_NAME_LATIN)
    .trim();
  // AdSense code belongs only on public content pages. Do not load it on
  // login, account, admin, and error pages marked noindex.
  const adsenseScript = robots && String(robots).toLowerCase().includes('noindex')
    ? ''
    : `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_PUBLISHER_ID)}" crossorigin="anonymous"></script>`;
  const trackable = !robots || !String(robots).toLowerCase().includes('noindex');
  const analyticsConsent = trackable && GOOGLE_ANALYTICS_ID
    ? `<style>.analytics-consent{position:fixed;z-index:100;right:18px;bottom:18px;left:18px;display:flex;align-items:center;justify-content:space-between;gap:22px;max-width:980px;margin:0 auto;padding:18px 20px;border:1px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);box-shadow:0 12px 40px rgba(8,25,42,.24)}.analytics-consent[hidden]{display:none}.analytics-consent strong{font:700 15px "Unbounded",sans-serif}.analytics-consent p{margin:6px 0 0;color:var(--muted);font-size:13px;line-height:1.5}.analytics-consent a{color:var(--aurora-deep);font-weight:700}.analytics-consent-options{display:grid;gap:7px;margin-top:10px;font-size:13px}.analytics-consent-options label{display:flex;align-items:center;gap:8px}.analytics-consent-options input{width:17px;height:17px;accent-color:var(--aurora-deep)}.analytics-consent-actions{display:flex;flex:0 0 auto;gap:9px}.analytics-consent-actions button{min-height:42px;padding:9px 13px;border:1px solid var(--line);border-radius:10px;background:var(--card-2);color:var(--ink);font:600 12px sans-serif;cursor:pointer}.analytics-consent-actions button[data-consent-save]{border-color:var(--navy);background:var(--navy);color:#fff}@media(max-width:760px){.analytics-consent{right:10px;bottom:10px;left:10px;display:grid;gap:13px;padding:15px}.analytics-consent-actions{display:grid;grid-template-columns:1fr 1fr}.analytics-consent-actions button{padding:9px 7px;font-size:11px}}</style><aside class="analytics-consent" data-analytics-consent hidden role="dialog" aria-labelledby="analytics-consent-title" aria-describedby="analytics-consent-copy"><div><strong id="analytics-consent-title">Статистика и реклама</strong><p id="analytics-consent-copy">Выберите, какие сторонние инструменты разрешить. Google Analytics считает посещения, Infolinks показывает и измеряет контекстную рекламу. Они включаются только по вашему выбору. <a href="/privacy">Подробнее</a>.</p><div class="analytics-consent-options"><label><input type="checkbox" data-consent-analytics> Google Analytics — статистика посещений</label><label><input type="checkbox" data-consent-infolinks> Infolinks — контекстная реклама</label></div></div><div class="analytics-consent-actions"><button type="button" data-consent-reject>Только необходимые</button><button type="button" data-consent-save>Сохранить выбор</button></div></aside><script>(function(){var id=${JSON.stringify(GOOGLE_ANALYTICS_ID)},key='fn-third-party-consent-v2',banner=document.querySelector('[data-analytics-consent]'),analyticsBox=document.querySelector('[data-consent-analytics]'),infolinksBox=document.querySelector('[data-consent-infolinks]'),analyticsLoaded=false,infolinksLoaded=false;function save(choice){try{localStorage.setItem(key,JSON.stringify(choice))}catch(e){}}function read(){try{var value=localStorage.getItem(key);if(value)return JSON.parse(value);var previous=localStorage.getItem('fn-google-analytics-consent-v1');if(previous==='accepted'){var migrated={analytics:true,infolinks:false};save(migrated);return migrated}if(previous==='rejected'){var rejected={analytics:false,infolinks:false};save(rejected);return rejected}}catch(e){}return null}function loadAnalytics(){if(analyticsLoaded)return;analyticsLoaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('consent','update',{analytics_storage:'granted'});gtag('js',new Date());gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});var script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(script)}function loadInfolinks(){if(infolinksLoaded)return;infolinksLoaded=true;window.infolinks_pid=3450557;window.infolinks_wsid=0;var script=document.createElement('script');script.async=true;script.src='https://resources.infolinks.com/js/infolinks_main.js';document.body.appendChild(script)}function apply(choice){if(choice&&choice.analytics)loadAnalytics();if(choice&&choice.infolinks)loadInfolinks()}function show(){var choice=read();if(analyticsBox)analyticsBox.checked=Boolean(choice&&choice.analytics);if(infolinksBox)infolinksBox.checked=Boolean(choice&&choice.infolinks);if(banner)banner.hidden=false}function hide(){if(banner)banner.hidden=true}function choose(choice){save(choice);hide();if(choice.analytics)loadAnalytics();else if(analyticsLoaded&&window.gtag)gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});if(choice.infolinks)loadInfolinks()}var footer=document.querySelector('.site-footer .footer-bottom');if(footer){var settings=document.createElement('a');settings.href='#privacy-settings';settings.textContent='Настройки конфиденциальности';settings.setAttribute('data-consent-settings','');footer.appendChild(settings)}var hasCurrentChoice=false;try{hasCurrentChoice=Boolean(localStorage.getItem(key))}catch(e){}var existing=read();if(existing){apply(existing);if(!hasCurrentChoice)show()}else show();document.addEventListener('click',function(event){var target=event.target.closest('[data-consent-save],[data-consent-reject],[data-consent-settings]');if(!target)return;if(target.hasAttribute('data-consent-settings')){event.preventDefault();show();return}if(target.hasAttribute('data-consent-reject')){choose({analytics:false,infolinks:false});return}choose({analytics:Boolean(analyticsBox&&analyticsBox.checked),infolinks:Boolean(infolinksBox&&infolinksBox.checked)})})})();</script>`
    : '';
  const baseGraph = [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_NAME_LATIN,
      url: siteUrl,
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: SITE_NAME,
      alternateName: SITE_NAME_LATIN,
      inLanguage: 'ru',
      publisher: { '@id': `${siteUrl}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
  const extraStructuredData = structuredData
    ? (Array.isArray(structuredData) ? structuredData : [structuredData])
    : [];
  const seoGraph = { '@context': 'https://schema.org', '@graph': [...baseGraph, ...extraStructuredData.map((item) => {
    const { '@context': _context, ...entry } = item;
    return entry;
  })] };
  const breakingTitle = breakingArticle
    ? breakingArticle.titleRu || breakingArticle.titleFi
    : 'Свежие новости Финляндии для русскоязычных читателей';
  const breakingHref = breakingArticle ? articleUrl(breakingArticle) : '/';
  const breakingLabel = breakingArticle?.editorialStatus === 'urgent' ? 'СРОЧНО ⚡' : 'BREAKING ⚡';
  const breaking = `<section class="breaking" aria-label="Важная новость"><div class="wrap"><span class="breaking-label">${breakingLabel}</span><a class="breaking-link" href="${breakingHref}">${escapeHtml(breakingTitle)}</a><button class="breaking-close" type="button" data-breaking-close aria-label="Закрыть">×</button></div></section>`;
  const categoryIcons = { Политика: '🏛️', Экономика: '💰', Иммиграция: '✈️', Работа: '💼', Происшествия: '🚨', Общество: '👥', Образование: '🎓', Россия: '🇷🇺', Мир: '🌍' };
  const nav = defaultCategories.map((category) => `<a href="/category/${encodeURIComponent(categoryToStaticSlug(category))}">${categoryIcons[category]} ${escapeHtml(category)}</a>`).join('');
  const interestButtons = defaultCategories.map((category) => `<button type="button" class="interest-chip" data-interest="${escapeHtml(category)}" aria-pressed="false">${categoryIcons[category]} ${escapeHtml(category)}</button>`).join('');
  const interestControl = showInterestModal ? '<button class="icon-btn" type="button" data-interests-open aria-label="Настроить интересы">✦</button>' : '';
  const interestModal = showInterestModal ? `<div class="interest-modal" data-interest-modal hidden><div class="interest-dialog" role="dialog" aria-modal="true" aria-labelledby="interest-title"><h2 id="interest-title">Что вам интереснее всего?</h2><p>Выберите 2–3 темы — соберём для вас персональную ленту. Можно изменить в любой момент.</p><div class="interest-options">${interestButtons}</div><p class="interest-status" data-interest-status aria-live="polite"></p><div class="interest-actions"><button type="button" class="interest-skip" data-interest-skip>Пропустить</button><button type="button" class="interest-save" data-interest-save>Готово</button></div></div></div>` : '';
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="description" content="${escapeHtml(seoDescription)}">
  <meta name="keywords" content="${escapeHtml(DEFAULT_SEO_KEYWORDS)}">
  <meta name="author" content="${SITE_NAME}">
  <meta property="og:type" content="${canonicalPath.startsWith('/news/') ? 'article' : 'website'}">
  <meta property="og:title" content="${escapeHtml(seoTitle)}">
  <meta property="og:description" content="${escapeHtml(seoDescription)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:locale" content="ru_RU">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(seoTitle)}">
  <meta name="twitter:description" content="${escapeHtml(seoDescription)}">
  ${robots ? `<meta name="robots" content="${escapeHtml(robots)}">` : ''}
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="alternate" hreflang="ru" href="${escapeHtml(canonical)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(canonical)}">
  <link rel="alternate" type="application/rss+xml" title="Финские Новости — общая лента" href="${escapeHtml(`${siteUrl}/rss.xml`)}">
  ${adsenseScript}
  <script type="application/ld+json">${JSON.stringify(seoGraph).replace(/</g, '\\u003c')}</script>
  <style>${siteStyles}</style>
</head>
<body>
  <a class="skip-link" href="#content">К содержанию</a>
<div class="util-bar"><div class="wrap"><div class="util-left translation-status" data-translation-status data-mode="loading"><span class="translation-status-dot" aria-hidden="true"></span><span data-translation-label>Проверяем режим перевода…</span></div><div class="util-right"><button class="utility-button" type="button" data-font-step="-0.10" aria-label="Уменьшить текст">A−</button><button class="utility-button utility-button--scale" type="button" data-font-reset aria-label="Обычный размер текста">100%</button><button class="utility-button" type="button" data-font-step="0.10" aria-label="Увеличить текст">A+</button><button class="utility-button utility-theme-status" type="button" data-theme-toggle aria-label="Переключить цветовую тему">🌙 Тёмная</button></div></div></div>
  ${breaking}
  <header class="masthead"><div class="wrap"><div class="topbar"><a class="brand" href="/"><span class="brand-mark">${brandMark}</span><span><strong class="brand-name">Финские Новости</strong><small class="brand-tagline">Свежие новости Финляндии на русском языке</small></span></a><form class="search-box" action="/search" method="get" role="search"><label class="skip-link" for="site-search">Поиск по новостям</label><span aria-hidden="true">⌕</span><input id="site-search" name="q" type="search" value="${escapeHtml(searchQuery)}" placeholder="Поиск новостей…" minlength="2" maxlength="120" required><button type="submit">Найти</button></form><div class="top-actions">${interestControl}<a class="account-link" href="/account" aria-label="Личный кабинет">👤 Личный кабинет</a><a class="icon-btn" href="/about" aria-label="О проекте">i</a><a class="icon-btn" href="/page/2" aria-label="Архив">☰</a></div></div><nav class="catnav" id="category-nav" aria-label="Категории"><a class="active" href="/">🏠 Главная</a>${nav}</nav></div></header>
  <aside class="telegram-promo" aria-label="Новости и расписание HSL в Telegram"><a class="wrap telegram-promo-inner" href="/telegram"><span class="telegram-promo-icon" aria-hidden="true">✈</span><span class="telegram-promo-copy"><strong>Ваша личная лента новостей в Telegram</strong><small>Выберите темы, источники и удобное время — расписание HSL тоже доступно в боте.</small></span><span class="telegram-promo-hsl"><img src="/assets/hsl-logo.png" alt="HSL"><span><b>Расписание HSL</b><small>Номер остановки · геопозиция</small></span></span><span class="telegram-promo-action">Как это работает →</span></a></aside>
  <main class="wrap" id="content">${content}</main>
  <footer class="site-footer" id="contact"><div class="wrap footer-grid"><div class="footer-brand"><span class="footer-mark">${brandMark}</span><div><strong>${SITE_NAME}</strong><p>${SITE_NAME_LATIN} — новости Финляндии на русском языке</p></div><p class="footer-copy">Понятные пересказы, проверенные источники и уважение к читателю.</p></div><div><h2>Категории</h2><a href="/category/politika">Политика</a><a href="/category/ekonomika">Экономика</a><a href="/category/obshchestvo">Общество</a><a href="/page/2">Архив новостей</a></div><div><h2>Информация</h2><a href="/about">О проекте</a><a href="/contact">Контакты</a><a href="/telegram">Новости в Telegram</a><a href="/account">Личный кабинет</a><a href="/rss.xml">RSS-лента</a><a href="/privacy">Конфиденциальность</a><a href="/terms">Условия использования</a></div></div><div class="footer-bottom"><span>© 2026 ${SITE_NAME} · ${SITE_NAME_LATIN}</span><span>Все материалы принадлежат оригинальным источникам.</span></div></footer>
  ${analyticsConsent}
  ${interestModal}
<nav class="mobile-bottom-nav" aria-label="Мобильная навигация"><a href="/"><i>⌂</i><span>Главная</span></a><a href="/search"><i>⌕</i><span>Поиск</span></a><a href="/#feed-heading"><i>♧</i><span>Лента</span></a><a href="#category-nav"><i>⊞</i><span>Разделы</span></a><button class="mobile-theme-status" type="button" data-theme-toggle aria-label="Переключить цветовую тему"><i>🌙</i><span>Тёмная</span></button></nav>
  ${themeScript}
  <script>(function(){var box=document.querySelector('[data-translation-status]'),label=document.querySelector('[data-translation-label]');if(!box||!label)return;function show(mode){box.dataset.mode=mode;if(mode==='ai'){label.textContent='🇫🇮 → 🇷🇺 Режим: GPT-пересказ'}else if(mode==='google'){label.textContent='🇫🇮 → 🇷🇺 Режим: Google-перевод'}else{label.textContent='Режим перевода не определён'}}function update(){fetch('/api/translation-status',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error();return r.json()}).then(function(data){show(data.selectedMode||'unknown')}).catch(function(){show('unknown')})}update();setInterval(update,60000)})();</script>
</body>
</html>`;
}

function categoryToStaticSlug(category) {
  const values = { Политика: 'politika', Экономика: 'ekonomika', Иммиграция: 'immigratsiya', Работа: 'rabota', Происшествия: 'proisshestviya', Общество: 'obshchestvo', Образование: 'obrazovanie', Россия: 'rossiya', Мир: 'mir' };
  return values[category] || 'obshchestvo';
}

function articleUrl(article) {
  return `/news/${encodeURIComponent(article.slug)}`;
}

function categoryMarkup(article, categoryToSlug) {
  const slug = categoryToSlug(article.category);
  return slug ? `<a href="/category/${encodeURIComponent(slug)}">${escapeHtml(article.category)}</a>` : escapeHtml(article.category || 'Новости');
}

function articleMeta(article, categoryToSlug) {
  return `<p class="meta">${categoryMarkup(article, categoryToSlug)}<span class="meta-separator">·</span><span>${escapeHtml(article.sourceName || 'Финские Новости')}</span><span class="meta-separator">·</span><time datetime="${escapeHtml(article.publishedAt || '')}">${escapeHtml(shortDate(article.publishedAt))}</time></p>`;
}

function isPinned(article) {
  const date = new Date(article.pinnedUntil);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
}

function editorialBadges(article) {
  const badges = [];
  if (isPinned(article)) badges.push('<span class="badge badge--pinned">Главное</span>');
  if (article.editorialStatus === 'urgent') badges.push('<span class="badge badge--urgent">Срочно</span>');
  if (article.editorialStatus === 'important') badges.push('<span class="badge badge--important">Важно</span>');
  return badges.length ? `<div class="badge-row" aria-label="Редакционные метки">${badges.join('')}</div>` : '';
}

function reactionTotalsMarkup(article) {
  const totals = article.reactionTotals || { like: 0, important: 0, sad: 0 };
  return `<p class="reaction-totals" aria-label="Реакции"><span>👍 ${totals.like || 0}</span><span>❗ ${totals.important || 0}</span><span>😔 ${totals.sad || 0}</span></p>`;
}

function sourceLine(article) {
  return article.sourceName === 'Редакция Финские Новости'
    ? '<p class="source-name">Материал подготовлен редакцией</p>'
    : `<p class="source-name">Источник: ${escapeHtml(article.sourceName || '')}</p>`;
}

function renderCardTools(article) {
  const title = article.titleRu || article.titleFi || '';
  const summary = article.summaryRu || article.summaryFi || '';
  const original = article.sourceName === 'Редакция Финские Новости'
    ? '<span class="card-tool card-tool--disabled" aria-disabled="true">↗ Без оригинала</span>'
    : `<a class="card-tool" href="${escapeHtml(safeExternalUrl(article.originalUrl))}" rel="noopener noreferrer" target="_blank">↗ Читать оригинал</a>`;
  return `<div class="card-tools" aria-label="Действия с новостью">${original}<button class="card-tool" type="button" data-listen-title="${escapeHtml(title)}" data-listen-text="${escapeHtml(summary)}">🔊 Слушать</button><button class="card-tool" type="button" data-share-title="${escapeHtml(title)}" data-share-url="${escapeHtml(articleUrl(article))}">↗ Поделиться</button><a class="card-tool card-tool--comment" href="${articleUrl(article)}#comment-form">Оставить комментарий</a></div>`;
}

function renderArticleCard(article, categoryToSlug) {
  return `<article class="card" data-category="${escapeHtml(article.category || 'Новости')}">${editorialBadges(article)}${articleMeta(article, categoryToSlug)}<h3><a href="${articleUrl(article)}">${escapeHtml(contextualTitle(article))}</a></h3><p class="summary">${escapeHtml(article.summaryRu || article.summaryFi || '')}</p>${sourceLine(article)}${reactionTotalsMarkup(article)}${renderCardTools(article)}</article>`;
}

function renderMiniCard(article, categoryToSlug, teal = false) {
  return `<article class="mini-card${teal ? ' mini-card--teal' : ''}">${editorialBadges(article)}${articleMeta(article, categoryToSlug)}<h3><a href="${articleUrl(article)}">${escapeHtml(contextualTitle(article))}</a></h3></article>`;
}

function renderHeroCard(article, categoryToSlug) {
  return `<article class="lead-card">${editorialBadges(article)}${articleMeta(article, categoryToSlug)}<h2><a href="${articleUrl(article)}">${escapeHtml(contextualTitle(article))}</a></h2><p>${escapeHtml(article.summaryRu || article.summaryFi || '')}</p><div class="lead-meta"><span>${escapeHtml(article.sourceName || 'Финские Новости')} · ${escapeHtml(shortDate(article.publishedAt))}</span><a href="${articleUrl(article)}#comment-form">Комментировать</a></div></article>`;
}

function renderCategoryNavigation(articles, categoryToSlug) {
  const used = new Map(articles.map((article) => [categoryToSlug(article.category), article.category]).filter(([slug]) => slug));
  return used.size ? `<nav class="category-pills" aria-label="Категории страницы">${[...used.entries()].map(([slug, category]) => `<a class="category-pill" href="/category/${encodeURIComponent(slug)}">${escapeHtml(category)}</a>`).join('')}</nav>` : '';
}

function renderDigest(articles) {
  const points = articles.slice(0, 3).map((article) => `<li>${escapeHtml(article.summaryRu || article.titleRu || article.titleFi || '')}</li>`).join('');
  return `<section aria-labelledby="digest-heading"><div class="section-head"><span>✦</span><h2 id="digest-heading">AI-дайджест дня</h2><span class="sub">— главное за 40 секунд</span></div><div class="digest-card"><div class="digest-mark">AI</div><div><h2>Главное за день</h2><p>Короткая выжимка из свежих русскоязычных пересказов.</p>${points ? `<ul class="digest-list">${points}</ul>` : ''}</div></div></section>`;
}

function renderCommentTicker(comments = []) {
  const renderItems = (hidden = false) => comments.map((comment) => `<a class="comment-ticker-item" href="/news/${encodeURIComponent(comment.articleSlug)}#comments-heading"${hidden ? ' aria-hidden="true" tabindex="-1"' : ''}><strong>${escapeHtml(comment.authorName)}</strong><span>“${escapeHtml(truncateText(comment.body, 150))}”</span><em>${escapeHtml(truncateText(comment.articleTitle, 70))}</em></a>`).join('');
  const items = comments.length
    ? `${renderItems()}${renderItems(true)}`
    : '<span class="comment-ticker-empty">После модерации здесь появятся последние комментарии читателей.</span>';
  return `<section class="comment-ticker" aria-labelledby="comment-ticker-heading"><div class="section-head"><span>💬</span><h2 id="comment-ticker-heading">Последние комментарии</h2><span class="sub">— обсуждают читатели</span></div><div class="comment-ticker-window"><div class="comment-ticker-track${comments.length ? ' is-moving' : ''}">${items}</div></div></section>`;
}

function renderRail(articles) {
  const entries = articles.slice(0, 3).map((article) => `<article class="foryou-card" data-category="${escapeHtml(article.category || 'Новости')}"><p class="card-label">${escapeHtml(article.category || 'Новости')}</p><h3><a href="${articleUrl(article)}">${escapeHtml(article.titleRu || article.titleFi)}</a></h3></article>`).join('');
  return entries ? `<section class="foryou-section" aria-labelledby="rail-heading"><div class="section-head"><h2 id="rail-heading">Не пропустите</h2></div><div class="foryou-rail">${entries}</div></section>` : '';
}

function renderSidebar(articles) {
  const links = articles.slice(0, 4).map((article) => `<li><a href="${articleUrl(article)}">${escapeHtml(article.titleRu || article.titleFi)}</a><small>${escapeHtml(article.category || 'Новости')} · ${escapeHtml(shortDate(article.publishedAt))}</small></li>`).join('');
  return `<aside class="sidebar" aria-label="Дополнительные материалы"><section class="side-card side-card--navy"><p class="sidebar-kicker">Еженедельная подборка</p><h2>Финляндия — главное за неделю</h2><p>Подписка на редакционную подборку появится перед публичным запуском.</p><form class="newsletter-form"><input type="email" placeholder="Ваш e-mail" disabled><button type="button">Скоро будет доступно</button></form></section><section class="side-card"><p class="sidebar-kicker">В фокусе</p><h2>Сейчас в ленте</h2><ul class="side-list">${links || '<li>Свежие материалы скоро появятся здесь.</li>'}</ul></section><section class="side-card side-card--teal"><p class="sidebar-kicker">Финское слово</p><p class="word">sisu</p><p class="word-translation">стойкость, характер</p><p class="side-note">Слово дня — небольшой культурный контекст рядом с новостями.</p></section></aside>`;
}

function renderListPage({ title, description, canonicalPath, siteUrl, articles, page, total, pagePath, categoryToSlug, selectedSource = '', sort = 'newest', recentComments = [], searchQuery = null, robots }) {
  const isHome = canonicalPath === '/';
  const isSearch = searchQuery !== null;
  const [hero, miniOne, miniTwo, ...rest] = articles;
  const featured = [hero, miniOne, miniTwo].filter(Boolean);
  const emptyMessage = isSearch
    ? (searchQuery.length >= 2 ? 'По вашему запросу ничего не найдено.' : 'Введите не менее двух символов, чтобы найти статью.')
    : 'Новостей пока нет.';
  const cards = (isHome ? rest : articles).map((article) => renderArticleCard(article, categoryToSlug)).join('') || `<div class="empty-state">${emptyMessage}</div>`;
  const previousPath = page > 1 ? pagePath(page - 1) : null;
  const nextPath = page * 50 < total ? pagePath(page + 1) : null;
  const pagination = previousPath || nextPath ? `<nav class="pagination" aria-label="Страницы">${previousPath ? `<a href="${previousPath}">← Новее</a>` : '<span></span>'}${nextPath ? `<a href="${nextPath}">Старее →</a>` : '<span></span>'}</nav>` : '';
  const headline = isHome ? 'Новости Финляндии на русском' : title;
  const bento = isHome && hero ? `<section class="bento" aria-label="Главные новости">${renderHeroCard(hero, categoryToSlug)}<div class="bento-side">${miniOne ? renderMiniCard(miniOne, categoryToSlug) : ''}${miniTwo ? renderMiniCard(miniTwo, categoryToSlug, true) : ''}</div></section>` : '';
  const appPurpose = isHome ? `<section class="app-purpose" aria-labelledby="app-purpose-title"><div class="app-purpose-mark">${brandMark}</div><div><p class="eyebrow">О приложении</p><h2 id="app-purpose-title">Персональные новости Финляндии и транспорт HSL в одном сервисе</h2><p>«Финские Новости» переводят и кратко пересказывают новости финских источников на русском языке. После входа через Google пользователь может выбрать темы и источники, подключить личную доставку в Telegram, обсуждать материалы с новостным помощником и смотреть ближайшие отправления HSL по номеру остановки или геопозиции.</p><div class="app-purpose-links"><a class="app-purpose-primary" href="/account/login">Войти и настроить приложение</a><a href="/privacy">Политика конфиденциальности</a><a href="/terms">Условия использования</a></div></div></section>` : '';
  const searchLead = `<section class="page-top search-page-head"><p class="eyebrow">Архив и поиск</p><h1 class="page-heading">Поиск по статьям</h1><p class="page-intro">Ищем в русских и финских заголовках и текстах всех опубликованных материалов.</p><form class="search-page-form" action="/search" method="get" role="search"><label for="archive-search">Запрос</label><div><input id="archive-search" name="q" type="search" value="${escapeHtml(searchQuery || '')}" placeholder="Например: Хельсинки" minlength="2" maxlength="120" required><button type="submit">Найти</button></div></form>${searchQuery ? `<p class="search-result-note">По запросу «${escapeHtml(searchQuery)}» найдено: ${total}</p>` : ''}</section>`;
  const homeLead = isHome ? '' : isSearch ? searchLead : `<section class="page-top"><p class="eyebrow">Лента новостей</p><h1 class="page-heading">${escapeHtml(headline)}</h1><p class="page-intro">${escapeHtml(description)}</p></section>${renderCategoryNavigation(articles, categoryToSlug)}`;
  const sourceOptions = [['', 'Все'], ['yle', 'YLE'], ['hs', 'HS'], ['il', 'Iltalehti'], ['is', 'Ilta-Sanomat']];
  const sourceToolbar = isHome ? `<div class="feed-controls"><nav class="source-toolbar" aria-label="Источники"><span>Источники:</span>${sourceOptions.map(([value, label]) => {
    const params = new URLSearchParams();
    if (value) params.set('source', value);
    if (sort !== 'newest') params.set('sort', sort);
    const href = params.toString() ? `/?${params.toString()}#feed-heading` : '/#feed-heading';
    return `<a class="source-chip${selectedSource === value ? ' active' : ''}" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
  }).join('')}</nav><form class="sort-form" action="/" method="get">${selectedSource ? `<input type="hidden" name="source" value="${escapeHtml(selectedSource)}">` : ''}<label for="feed-sort">Сортировка</label><select id="feed-sort" name="sort" data-sort-select><option value="newest"${sort === 'newest' ? ' selected' : ''}>Сначала новые</option><option value="oldest"${sort === 'oldest' ? ' selected' : ''}>Сначала старые</option></select><button type="submit">Применить</button></form></div>` : '';
  const feedContent = `${sourceToolbar}<div class="feed-count"><h2 id="feed-heading">${isHome ? 'Свежие новости' : 'Материалы'}</h2><p>${total} материалов · ${sort === 'oldest' ? 'Старые сначала' : 'Новые сначала'}</p></div><section class="grid" aria-labelledby="feed-heading">${cards}</section>${pagination}<p class="footer-note">Материалы пересказываются на русском. Для полного контекста открывайте первоисточник.</p>`;
  const content = isHome
    ? `${bento}${appPurpose}${renderCommentTicker(recentComments)}${renderDigest(featured)}${renderRail(rest)}<div class="layout"><div>${feedContent}</div>${renderSidebar(rest)}</div>`
    : `<div class="listing-layout"><div>${homeLead}${feedContent}</div>${renderSidebar(articles)}</div>`;
  const itemList = {
    '@type': 'ItemList',
    '@id': `${siteUrl}${canonicalPath}#items`,
    name: title,
    numberOfItems: articles.length,
    itemListElement: articles.slice(0, 50).map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${siteUrl}${articleUrl(article)}`,
      name: article.titleRu || article.titleFi,
    })),
  };
  const structuredData = {
    '@type': 'CollectionPage',
    '@id': `${siteUrl}${canonicalPath}#collection`,
    name: title,
    description,
    inLanguage: 'ru',
    url: `${siteUrl}${canonicalPath}`,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: itemList,
  };
  return documentPage({ title, description, canonicalPath, siteUrl, content, robots, searchQuery: searchQuery || '', breakingArticle: articles.find((article) => article.editorialStatus === 'urgent') || (isHome ? featured[0] : null), showInterestModal: isHome, structuredData });
}

function reactionForm(article, reactionMessage) {
  return `<section class="reactions" aria-labelledby="reactions-heading"><h2 id="reactions-heading">Реакции читателей</h2>${reactionTotalsMarkup(article)}${reactionMessage ? `<p class="form-message" role="status">${escapeHtml(reactionMessage)}</p>` : ''}<form action="/news/${encodeURIComponent(article.slug)}/reactions" method="post"><button type="submit" name="reaction" value="like" aria-label="Нравится">👍</button><button type="submit" name="reaction" value="important" aria-label="Важно">❗</button><button type="submit" name="reaction" value="sad" aria-label="Грустно">😔</button></form></section>`;
}

function renderComments({ article, comments, commentMessage }) {
  const list = comments.length ? comments.map((comment) => `<article class="comment"><p class="comment-author">${escapeHtml(comment.authorName)}</p><time class="comment-date" datetime="${escapeHtml(comment.createdAt || '')}">${escapeHtml(formatDate(comment.createdAt))}</time><p class="comment-body">${escapeHtml(comment.body)}</p></article>`).join('') : '<p class="summary">Пока нет одобренных комментариев.</p>';
  return `<section class="comments" aria-labelledby="comments-heading"><h2 id="comments-heading">Комментарии</h2>${list}<form class="comment-form" id="comment-form" action="/news/${encodeURIComponent(article.slug)}/comments" method="post"><h3>Оставить комментарий</h3>${commentMessage ? `<p class="form-message" role="status">${escapeHtml(commentMessage)}</p>` : ''}<label class="honeypot" for="website">Сайт</label><input class="honeypot" id="website" name="website" type="text" autocomplete="off" tabindex="-1" aria-hidden="true"><label for="author_name">Имя</label><input id="author_name" name="author_name" type="text" maxlength="80" required><label for="body">Комментарий</label><textarea id="body" name="body" maxlength="1500" required></textarea><button type="submit">Отправить на модерацию</button></form></section>`;
}

function renderArticlePage({ article, siteUrl, categoryToSlug, comments = [], commentMessage = '', reactionMessage = '', relatedArticles = [], adjacent = {} }) {
  const title = contextualTitle(article);
  const articleSummary = contextualSummary(article);
  const description = article.seoDescription || articleSummary || title;
  const classification = article.classification || {};
  const classificationItems = [
    classification.region ? `<a href="/region/${encodeURIComponent(classification.region.code)}">📍 ${escapeHtml(classification.region.name)}</a>` : '',
    ...(classification.tags || []).map((tag) => `<a href="/tag/${encodeURIComponent(tag.slug)}">#${escapeHtml(tag.name)}</a>`),
    ...(classification.audiences || [])
      .filter((audience) => audience.code !== 'all')
      .map((audience) => `<span>Для: ${escapeHtml(audience.name)}</span>`),
  ].filter(Boolean);
  const classificationMarkup = classificationItems.length
    ? `<div class="article-classification" aria-label="Темы и география">${classificationItems.join('')}</div>`
    : '';
  const people = peopleForArticle(article);
  const peopleMarkup = people.length
    ? `<section class="side-card"><p class="sidebar-kicker">Кто упоминается</p>${people.map((person) => `<h2>${escapeHtml(person.nameRu)}</h2><p><strong>${escapeHtml(person.shortRoleRu)}</strong></p><p>${escapeHtml(person.descriptionRu)}</p><a href="${escapeHtml(person.sourceUrl)}" rel="noopener noreferrer" target="_blank">Официальная справка ↗</a>`).join('')}</section>`
    : '';
  const original = article.sourceName === 'Редакция Финские Новости'
    ? '<p class="editorial-note">Материал подготовлен редакцией «Финские Новости».</p>'
    : `<div class="original-box"><p>Полный текст опубликован у первоисточника. Мы рекомендуем открыть его для подробностей и контекста.</p><a href="${escapeHtml(safeExternalUrl(article.originalUrl))}" rel="noopener noreferrer" target="_blank">Открыть оригинал ↗</a></div>`;
  const adjacentMarkup = adjacent.older || adjacent.newer
    ? `<nav class="article-navigation" aria-label="Соседние статьи">${adjacent.older ? `<a href="${articleUrl(adjacent.older)}">← Предыдущая<br><strong>${escapeHtml(truncateText(adjacent.older.titleRu || adjacent.older.titleFi, 75))}</strong></a>` : '<span></span>'}${adjacent.newer ? `<a href="${articleUrl(adjacent.newer)}">Следующая →<br><strong>${escapeHtml(truncateText(adjacent.newer.titleRu || adjacent.newer.titleFi, 75))}</strong></a>` : '<span></span>'}</nav>`
    : '';
  const relatedMarkup = relatedArticles.length
    ? `<section class="related-articles" aria-labelledby="related-heading"><h2 id="related-heading">Похожие материалы</h2><div class="related-grid">${relatedArticles.map((item) => `<article><p>${escapeHtml(item.category || 'Новости')}</p><h3><a href="${articleUrl(item)}">${escapeHtml(item.titleRu || item.titleFi)}</a></h3></article>`).join('')}</div></section>`
    : '';
  const content = `<div class="article-wrap"><article><header class="article-head"><p class="eyebrow">Новость Финляндии</p>${editorialBadges(article)}${articleMeta(article, categoryToSlug)}<h1 class="article-title">${escapeHtml(title)}</h1><div class="article-facts"><span class="fact">${escapeHtml(article.category || 'Новости')}</span><span class="fact">${escapeHtml(article.sourceName || '')}</span><span class="fact">${escapeHtml(formatDate(article.publishedAt))}</span></div>${classificationMarkup}<div class="article-lead">${renderTextParagraphs(articleSummary)}</div></header><div class="article-body-grid"><div>${reactionForm(article, reactionMessage)}${renderComments({ article, comments, commentMessage })}</div><aside class="article-aside">${peopleMarkup}${original}<section class="side-card"><p class="sidebar-kicker">Поделиться</p><h2>Читайте и обсуждайте</h2><p>Сохраните постоянную ссылку на материал и оставьте комментарий после модерации.</p></section></aside></div>${adjacentMarkup}${relatedMarkup}</article></div>`;
  const structuredData = {
    '@type': 'NewsArticle',
    '@id': `${siteUrl}/news/${encodeURIComponent(article.slug)}#article`,
    headline: title,
    description: truncateText(description, 300),
    datePublished: article.publishedAt || undefined,
    dateModified: article.createdAt || article.publishedAt || undefined,
    mainEntityOfPage: `${siteUrl}/news/${encodeURIComponent(article.slug)}`,
    url: `${siteUrl}/news/${encodeURIComponent(article.slug)}`,
    inLanguage: 'ru',
    isAccessibleForFree: true,
    author: { '@type': 'Organization', name: article.sourceName || SITE_NAME },
    publisher: { '@id': `${siteUrl}/#organization` },
    isBasedOn: safeExternalUrl(article.originalUrl) === '#' ? undefined : safeExternalUrl(article.originalUrl),
  };
  const shouldNoindex = article.qualityStatus === 'manual_review'
    || article.qualityStatus === 'rejected'
    || (article.sourceId && article.translationMethod !== 'editorial' && hasLowValueSummary(articleSummary));
  return documentPage({
    title,
    description,
    canonicalPath: `/news/${encodeURIComponent(article.slug)}`,
    siteUrl,
    content,
    robots: shouldNoindex ? 'noindex,follow' : undefined,
    breakingArticle: article.editorialStatus === 'urgent' ? article : null,
    structuredData,
  });
}

function optionMarkup(value, label, selected) {
  return `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`;
}

function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function renderTelegramControl(article, telegramConfigured) {
  if (article.telegramPublication) return `<p class="form-message" role="status">✓ Опубликовано в Telegram: ${escapeHtml(formatDate(article.telegramPublication.sentAt))}.</p>`;
  if (!telegramConfigured) return '<p class="summary">Telegram не настроен: укажите переменные на сервере.</p>';
  return `<form class="telegram-publish-form" action="/admin/articles/${article.id}/telegram" method="post"><button class="telegram-publish-button" type="submit">✈ Запостить в Telegram</button></form>`;
}

function renderAdminArticleForm(article, categories, telegramConfigured, canDelete) {
  const categoryOptions = categories.map((category) => optionMarkup(category, category, article.category)).join('');
  const statusOptions = ['normal', 'important', 'urgent'].map((value) => optionMarkup(value, { normal: 'Обычная', important: 'Важная', urgent: 'Срочная' }[value], article.editorialStatus)).join('');
  const scheduleField = article.publicationStatus === 'draft'
    ? `<label for="scheduled-${article.id}">Отложенная публикация</label><input id="scheduled-${article.id}" name="scheduled_publish_at" type="datetime-local" value="${escapeHtml(toDateTimeLocal(article.scheduledPublishAt))}"><p class="field-hint">Оставьте пустым, чтобы сохранить без расписания.</p>`
    : '';
  const publication = article.publicationStatus === 'draft'
    ? `<p class="form-message">${article.scheduledPublishAt ? `Запланировано на ${escapeHtml(formatDate(article.scheduledPublishAt))}.` : 'Черновик: статья ещё не видна публично.'}</p><form action="/admin/articles/${article.id}/publish" method="post"><button type="submit">Опубликовать сейчас</button></form>`
    : renderTelegramControl(article, telegramConfigured);
  const deleteControl = canDelete
    ? `<a class="admin-delete-link" href="/admin/articles/${article.id}/delete">Удалить статью</a>`
    : '';
  const discussionMarkup = article.publicationStatus === 'published' ? `<section class="editorial-discussion"><h3>Editorial Discussion</h3><p class="summary">ИИ подготовит варианты заметки и вопроса. Ничего не публикуется автоматически.</p><form action="/admin/articles/${article.id}/discussions/generate" method="post"><button type="submit">✨ Сгенерировать обсуждение</button></form>${(article.editorialDiscussions || []).map((d) => `<form class="editorial-discussion-card" action="/admin/discussions/${d.id}" method="post"><span class="editorial-label">Редакционная дискуссия · создано ИИ</span><textarea name="note" maxlength="3000" required>${escapeHtml(d.note)}</textarea><input name="question" maxlength="500" required value="${escapeHtml(d.question)}"><select name="status"><option value="draft" ${d.status === 'draft' ? 'selected' : ''}>Черновик</option><option value="approved" ${d.status === 'approved' ? 'selected' : ''}>Одобрено</option><option value="published" ${d.status === 'published' ? 'selected' : ''}>Опубликовано</option><option value="deleted">Удалить</option></select><button type="submit">Сохранить</button></form>`).join('')}</section>` : '';
  const classification = article.classification || {};
  const classificationSummary = [
    classification.region ? `Регион: ${classification.region.name}` : '',
    classification.tags?.length ? `Теги: ${classification.tags.map((tag) => tag.name).join(', ')}` : '',
    classification.audiences?.length ? `Аудитории: ${classification.audiences.map((audience) => audience.name).join(', ')}` : '',
    Number.isFinite(classification.confidence) ? `Уверенность: ${Math.round(classification.confidence * 100)}%` : '',
  ].filter(Boolean).join(' · ');
  const classificationControl = `<section class="admin-classification"><div><h3>Автоматическая классификация</h3><p>${escapeHtml(classificationSummary || 'Статья ещё не классифицирована.')}</p></div><form action="/admin/articles/${article.id}/classify" method="post"><button type="submit">Переклассифицировать</button></form></section>`;
  const ranking = article.ranking || {};
  const rankingControl = `<section class="admin-classification"><div><h3>Рейтинг новости: ${escapeHtml(String(ranking.score ?? 0))}/100</h3><p>${escapeHtml(ranking.explanation || 'Рейтинг ещё не рассчитан.')}</p></div><span class="editorial-label">${ranking.eligible ? 'Допущена к автоматическому отбору' : 'Не допущена к автоматическому отбору'}</span></section>`;
  return `<article class="admin-comment"><h2>${article.publicationStatus === 'draft' ? 'Черновик: ' : ''}${article.publicationStatus === 'published' ? `<a href="/news/${encodeURIComponent(article.slug)}">${escapeHtml(article.titleRu || article.titleFi)}</a>` : escapeHtml(article.titleRu || article.titleFi)}</h2><form class="admin-form" action="/admin/articles/${article.id}" method="post"><label for="title-${article.id}">Заголовок</label><input id="title-${article.id}" name="title" maxlength="300" required value="${escapeHtml(article.titleRu || article.titleFi || '')}"><label for="text-${article.id}">Текст</label><textarea id="text-${article.id}" name="text" maxlength="20000" required>${escapeHtml(article.summaryRu || article.summaryFi || '')}</textarea><label for="category-${article.id}">Категория</label><select id="category-${article.id}" name="category" required>${categoryOptions}</select><label for="status-${article.id}">Редакционная метка</label><select id="status-${article.id}" name="editorial_status">${statusOptions}</select><label for="pinned-${article.id}">Закрепить до</label><input id="pinned-${article.id}" name="pinned_until" type="datetime-local" value="${escapeHtml(toDateTimeLocal(article.pinnedUntil))}">${scheduleField}<div class="admin-actions"><button type="submit">Сохранить</button>${deleteControl}</div></form>${classificationControl}${rankingControl}<div class="admin-actions">${publication}</div>${discussionMarkup}</article>`;
}

function statusMessage(kind, status) {
  const values = {
    telegram: { sent: 'Новость отправлена в Telegram.', 'already-sent': 'Эта новость уже была отправлена в Telegram.', error: 'Не удалось отправить новость в Telegram. Попробуйте позже.' },
    import: { 'draft-created': 'Черновик импортированной статьи создан.', published: 'Черновик опубликован.', duplicate: 'Статья с этим источником уже существует.', similar: 'Импорт не выполнен: за этот день уже найдена очень похожая новость. Решение записано в журнал повторов.', error: 'Не удалось импортировать страницу. Проверьте ссылку и попробуйте позже.' },
    article: { scheduled: 'Новость сохранена и будет опубликована автоматически в указанное время.' },
    duplicate: { published: 'Материал опубликован несмотря на совпадение.', 'already-published': 'Этот материал уже был опубликован.', error: 'Не удалось опубликовать материал из журнала повторов.' },
    taxonomy: {
      created: 'Запись справочника создана.',
      updated: 'Изменения сохранены.',
      hidden: 'Запись скрыта из публичного выбора.',
      shown: 'Запись снова доступна.',
      deleted: 'Неиспользуемая запись удалена.',
      duplicate: 'Название, код или slug уже используются.',
      invalid: 'Проверьте обязательные поля и латинский код.',
      system: 'Системную категорию нельзя удалить — её можно скрыть.',
      'in-use': 'Удаление запрещено: запись используется статьями или подписками.',
      'not-found': 'Запись уже удалена или не найдена.',
      merged: 'Категории объединены. Статьи и подписки перенесены, старый URL перенаправляется на новую категорию.',
      'merge-invalid': 'Не удалось объединить категории. Проверьте категорию назначения.',
      'merged-hidden': 'Эта категория уже объединена с другой. Её старый адрес сохранён как перенаправление, поэтому снова показывать её отдельно нельзя.',
    },
    classification: {
      completed: 'Старые статьи без классификации обработаны.',
      empty: 'Все статьи уже классифицированы.',
      'article-updated': 'Классификация статьи обновлена.',
    },
    quality: {
      approved: 'Статья проверена, одобрена и опубликована редактором.',
      'approved-draft': 'Качество статьи одобрено. Редакционный черновик сохранён и ожидает отдельной публикации.',
      rejected: 'Статья скрыта с публичных страниц после проверки.',
    },
  };
  return values[kind][status] || '';
}

function renderTaxonomyManagement(taxonomy, canDelete, classificationCount = 0) {
  const definitions = {
    categories: {
      title: 'Категории',
      description: 'Основные разделы сайта и правила автоматической классификации.',
      newFields: '<label>Название<input name="name" maxlength="120" required></label><label>Slug латиницей<input name="slug" maxlength="100" placeholder="novaya-kategoriya" required></label><label>Код<input name="code" maxlength="80" placeholder="new-category"></label><label>Эмодзи<input name="emoji" maxlength="16"></label><label>Цвет<input name="color" type="color" value="#0f766e"></label><label>Порядок<input name="sort_order" type="number" min="0" max="10000" value="100"></label><label class="taxonomy-wide">Описание<textarea name="description" maxlength="1000"></textarea></label><label class="taxonomy-wide">Синонимы<textarea name="synonyms" maxlength="1000" placeholder="через запятую"></textarea></label><label class="taxonomy-wide">Ключевые слова<textarea name="keywords" maxlength="1000" placeholder="через запятую"></textarea></label>',
    },
    tags: {
      title: 'Теги',
      description: 'Гибкие тематические метки для статей и персональных подписок.',
      newFields: '<label>Название<input name="name" maxlength="120" required></label><label>Slug латиницей<input name="slug" maxlength="100" required></label><label class="taxonomy-wide">Описание<textarea name="description" maxlength="1000"></textarea></label><label class="taxonomy-wide">Альтернативные названия<textarea name="aliases" maxlength="1000" placeholder="через запятую"></textarea></label>',
    },
    regions: {
      title: 'Регионы',
      description: 'География новостей: страна, область, город или международная повестка.',
      newFields: '<label>Название<input name="name" maxlength="120" required></label><label>Код латиницей<input name="code" maxlength="80" required></label><label>Тип<input name="region_type" maxlength="80" value="region" required></label><label>Родительский код<input name="parent_code" maxlength="80"></label><label>Порядок<input name="sort_order" type="number" min="0" max="10000" value="100"></label>',
    },
    audiences: {
      title: 'Аудитории',
      description: 'Группы читателей для рекомендаций и персональных Telegram-рассылок.',
      newFields: '<label>Название<input name="name" maxlength="120" required></label><label>Код латиницей<input name="code" maxlength="80" required></label><label>Порядок<input name="sort_order" type="number" min="0" max="10000" value="100"></label><label class="taxonomy-wide">Описание<textarea name="description" maxlength="1000"></textarea></label>',
    },
  };
  const rowFields = (type, item) => {
    if (type === 'categories') {
      const locked = item.isSystem || item.usage?.total > 0;
      return `<label>Название<input name="name" maxlength="120" value="${escapeHtml(item.name)}" ${locked ? 'readonly' : ''} required></label><label>Slug<input name="slug" maxlength="100" value="${escapeHtml(item.slug)}" ${locked ? 'readonly' : ''} required></label><label>Эмодзи<input name="emoji" maxlength="16" value="${escapeHtml(item.emoji)}"></label><label>Цвет<input name="color" type="color" value="${escapeHtml(item.color || '#0f766e')}"></label><label>Порядок<input name="sort_order" type="number" min="0" max="10000" value="${item.sortOrder}"></label><label class="taxonomy-wide">Описание<textarea name="description" maxlength="1000">${escapeHtml(item.description)}</textarea></label><label class="taxonomy-wide">Синонимы<textarea name="synonyms" maxlength="1000">${escapeHtml(item.synonyms)}</textarea></label><label class="taxonomy-wide">Ключевые слова<textarea name="keywords" maxlength="1000">${escapeHtml(item.keywords)}</textarea></label><label class="taxonomy-wide">Правила классификации<textarea name="classification_rules" maxlength="2000">${escapeHtml(item.classificationRules)}</textarea></label>`;
    }
    if (type === 'tags') {
      const locked = item.usage?.total > 0;
      return `<label>Название<input name="name" maxlength="120" value="${escapeHtml(item.name)}" required></label><label>Slug<input name="slug" maxlength="100" value="${escapeHtml(item.slug)}" ${locked ? 'readonly' : ''} required></label><label class="taxonomy-wide">Описание<textarea name="description" maxlength="1000">${escapeHtml(item.description)}</textarea></label><label class="taxonomy-wide">Альтернативные названия<textarea name="aliases" maxlength="1000">${escapeHtml(item.aliases)}</textarea></label>`;
    }
    if (type === 'regions') {
      return `<label>Название<input name="name" maxlength="120" value="${escapeHtml(item.name)}" required></label><label>Тип<input name="region_type" maxlength="80" value="${escapeHtml(item.regionType)}" required></label><label>Родительский код<input name="parent_code" maxlength="80" value="${escapeHtml(item.parentCode)}"></label><label>Порядок<input name="sort_order" type="number" min="0" max="10000" value="${item.sortOrder}"></label>`;
    }
    return `<label>Название<input name="name" maxlength="120" value="${escapeHtml(item.name)}" required></label><label>Порядок<input name="sort_order" type="number" min="0" max="10000" value="${item.sortOrder}"></label><label class="taxonomy-wide">Описание<textarea name="description" maxlength="1000">${escapeHtml(item.description)}</textarea></label>`;
  };
  const sections = Object.entries(definitions).map(([type, definition]) => {
    const items = taxonomy[type] || [];
    const rows = items.map((item) => {
      const identity = item.code || item.slug;
      const usage = item.usage || { total: 0, articles: 0, subscriptions: 0 };
      const visibility = item.isVisible ? 'Скрыть' : 'Показать';
      const deleteControl = canDelete && !(type === 'categories' && item.isSystem)
        ? `<form action="/admin/taxonomy/${type}/${item.id}/delete" method="post" onsubmit="return confirm('Удалить запись? Операция будет отклонена, если запись используется.')"><button class="delete" type="submit">Удалить</button></form>`
        : '';
      const protection = type === 'categories' && item.isSystem
        ? 'Системная категория: постоянные имя и URL защищены.'
        : usage.total > 0
          ? `Используется: статьи — ${usage.articles}, подписки — ${usage.subscriptions}. Удаление защищено.`
          : 'Запись пока не используется и может быть удалена администратором.';
      const mergeOptions = type === 'categories'
        ? (taxonomy.categories || [])
          .filter((category) => category.id !== item.id && category.isVisible)
          .map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`)
          .join('')
        : '';
      const mergeControl = canDelete && type === 'categories' && mergeOptions
        ? `<details class="taxonomy-merge"><summary>Объединить с другой категорией</summary><p class="field-hint">Все статьи и персональные подписки перейдут в выбранную категорию. «${escapeHtml(item.name)}» будет скрыта, а её прежний URL навсегда перенаправится на новый раздел.</p><form class="admin-actions" action="/admin/taxonomy/categories/${item.id}/merge" method="post" onsubmit="return confirm('Объединить категории? Статьи и подписки будут перенесены, а старая категория скрыта.')"><input type="hidden" name="confirm" value="MERGE"><label>Категория назначения<select name="target_id" required><option value="">Выберите категорию</option>${mergeOptions}</select></label><button class="reject" type="submit">Объединить безопасно</button></form></details>`
        : '';
      return `<details class="taxonomy-row"><summary><span>${escapeHtml(item.name)}</span><code>${escapeHtml(identity || '')}</code><span class="admin-status ${item.isVisible ? 'admin-status--approved' : 'admin-status--rejected'}">${item.isVisible ? 'Видна' : 'Скрыта'}</span><span>Изменить →</span></summary><form class="taxonomy-form" action="/admin/taxonomy/${type}/${item.id}" method="post">${rowFields(type, item)}<div class="taxonomy-wide admin-actions"><button type="submit">Сохранить</button></div></form><div class="admin-actions"><form action="/admin/taxonomy/${type}/${item.id}/visibility" method="post"><input type="hidden" name="visible" value="${item.isVisible ? '0' : '1'}"><button class="${item.isVisible ? 'reject' : ''}" type="submit">${visibility}</button></form>${deleteControl}<span class="field-hint">${escapeHtml(protection)}</span></div>${mergeControl}</details>`;
    }).join('') || '<p class="summary">Записей пока нет.</p>';
    return `<section class="admin-panel admin-panel--wide taxonomy-section" id="taxonomy-${type}"><div class="taxonomy-heading"><div><p class="eyebrow">Справочник</p><h2>${definition.title}</h2><p class="summary">${definition.description}</p></div><span class="taxonomy-count">${items.length}</span></div><details class="taxonomy-create"><summary>＋ Добавить запись</summary><form class="taxonomy-form" action="/admin/taxonomy/${type}" method="post">${definition.newFields}<div class="taxonomy-wide"><button type="submit">Создать</button></div></form></details><div class="taxonomy-list">${rows}</div></section>`;
  }).join('');
  const classifiedResult = classificationCount > 0
    ? `<p class="form-message" role="status">Обработано статей: ${classificationCount}.</p>`
    : '';
  return `<div class="taxonomy-intro"><div><p class="eyebrow">Структура контента</p><h2>Категории, теги, регионы и аудитории</h2><p>Скрытие безопасно убирает запись из нового выбора. Удаление разрешено только для неиспользуемых записей; системные категории защищены.</p></div><div class="taxonomy-links">${Object.entries(definitions).map(([type, item]) => `<a href="#taxonomy-${type}">${item.title}</a>`).join('')}</div></div><section class="admin-panel admin-panel--wide classifier-panel"><div><p class="eyebrow">Автоматизация</p><h2>Классификация статей</h2><p class="summary">Новые RSS, импортированные и ручные статьи классифицируются при сохранении. Обработайте старые записи без результата или примените изменённые правила заново к последним 500 статьям. Claude API не вызывается.</p>${classifiedResult}</div><div class="classifier-actions"><form action="/admin/articles/reclassify" method="post"><input type="hidden" name="scope" value="unclassified"><button type="submit">Обработать без классификации</button></form><form action="/admin/articles/reclassify" method="post"><input type="hidden" name="scope" value="all"><button class="secondary" type="submit">Применить правила заново</button></form></div></section>${sections}`;
}

function renderAdminLoginPage({ siteUrl, googleEnabled, basicEnabled, error = '' }) {
  const errors = {
    'not-configured': 'Вход через Google пока не настроен.',
    'invalid-state': 'Сеанс входа истёк или был отклонён. Попробуйте ещё раз.',
    'not-allowed': 'Этот Google-аккаунт не включён в список редакторов.',
    'google-failed': 'Google не подтвердил вход. Попробуйте ещё раз.',
  };
  const googleControl = googleEnabled
    ? '<a class="google-login-button account-google-button" href="/admin/auth/google"><svg class="google-g" viewBox="0 0 18 18" aria-hidden="true"><path fill="#EA4335" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.797 2.716v2.258h2.909c1.702-1.567 2.684-3.874 2.684-6.615Z"/><path fill="#4285F4" d="M9 18c2.43 0 4.468-.806 5.956-2.18l-2.91-2.258c-.805.54-1.835.859-3.046.859-2.344 0-4.328-1.585-5.037-3.714H.956v2.333A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.963 10.707A5.42 5.42 0 0 1 3.681 9c0-.592.102-1.168.282-1.707V4.96H.956A9 9 0 0 0 0 9c0 1.452.347 2.827.956 4.04l3.007-2.333Z"/><path fill="#34A853" d="M9 3.579c1.321 0 2.507.454 3.441 1.346l2.581-2.581C13.464.892 11.426 0 9 0A9 9 0 0 0 .956 4.96l3.007 2.333C4.672 5.164 6.656 3.579 9 3.579Z"/></svg><span>Продолжить с Google</span></a>'
    : '<p class="summary">Google-вход появится после настройки Client ID, Client Secret и списка разрешённых адресов.</p>';
  const basicControl = basicEnabled
    ? '<p class="admin-login-fallback"><a href="/admin/basic">Аварийный вход по старому паролю</a></p>'
    : '';
  const content = `<section class="admin-login"><div class="admin-login-card"><p class="eyebrow">Закрытая зона</p><h1>Вход в редакцию</h1><p>Используйте только разрешённый Google-аккаунт. Сайт не получает пароль Gmail и не запрашивает доступ к письмам.</p>${errors[error] ? `<p class="form-message" role="alert">${escapeHtml(errors[error])}</p>` : ''}${googleControl}${basicControl}<p class="admin-login-note">После входа защищённая сессия автоматически завершится. Все редакционные действия записываются в журнал.</p></div></section>`;
  return documentPage({
    title: 'Вход в редакцию — Финские Новости',
    description: 'Закрытая авторизация редакции.',
    canonicalPath: '/admin/login',
    siteUrl,
    robots: 'noindex,nofollow',
    content,
  });
}

function renderAdminPage({
  comments,
  articles,
  query,
  statistics,
  userStatistics = { totals: {}, users: [], topics: [] },
  botStatistics = { totals: {}, commands: [], frequency: [], daily: [] },
  statisticsSources = [],
  newsSources = [],
  newsSourceStatus = '',
  duplicateArticles,
  auditLog = [],
  currentAccount = { username: 'admin', role: 'admin' },
  categories,
  telegramConfigured,
  telegramStatus,
  telegramChannelConfigured = false,
  telegramChannelSettings = {
    enabled: false,
    chatId: '@finskienovosti',
    categories: [],
    importance: 'all',
    minimumScore: 65,
    intervalMinutes: 0,
    maxPostsPerDay: 20,
    quietHoursEnabled: false,
    quietStart: '22:00',
    quietEnd: '07:00',
    includeOriginal: false,
    template: '',
  },
  rssDailyLimit = 50,
  rssImportedToday = 0,
  rssAvailableNow = 50,
  rssLimitStatus = '',
  translationProvider = 'openai',
  translationProviderStatus = '',
  telegramChannelStatus = '',
  personalTelegramDeliveryEnabled = true,
  telegramDeliveryStatus = '',
  importProviderConfigured,
  importStatus,
  rssStatus = '',
  articleStatus = '',
  duplicateStatus = '',
  siteUrl,
  tab = 'stats',
  contactMessages = [],
  unreadContactMessages = 0,
  adminNotifications = [],
  unreadAdminNotifications = 0,
  adminTelegramNotificationSettings = {},
  adminTelegramNotificationStatus = '',
  untranslatedArticleCount = 0,
  taxonomy = { categories: [], tags: [], regions: [], audiences: [] },
  taxonomyStatus = '',
  classificationStatus = '',
  classificationCount = 0,
  qualityQueue = [],
  qualityQueueCount = 0,
  qualityStatus = '',
}) {
  const canDelete = currentAccount && currentAccount.role === 'admin';
  const statusLabels = { pending: 'На модерации', approved: 'Опубликован', rejected: 'Отклонён' };
  const commentMarkup = comments.length ? comments.map((comment) => {
    const approve = comment.status === 'approved' ? '' : `<form action="/admin/comments/${comment.id}/approve" method="post"><button type="submit">Одобрить</button></form>`;
    const reject = comment.status === 'rejected' ? '' : `<form action="/admin/comments/${comment.id}/reject" method="post"><button class="reject" type="submit">Отклонить</button></form>`;
    const deleteControl = canDelete
      ? `<form action="/admin/comments/${comment.id}/delete" method="post"><button class="delete" type="submit">Удалить</button></form>`
      : '';
    return `<article class="admin-comment"><div class="admin-comment-head"><h2><a href="/news/${encodeURIComponent(comment.articleSlug)}">${escapeHtml(comment.articleTitle)}</a></h2><span class="admin-status admin-status--${escapeHtml(comment.status)}">${escapeHtml(statusLabels[comment.status] || comment.status)}</span></div><time class="comment-date" datetime="${escapeHtml(comment.createdAt || '')}">${escapeHtml(formatDate(comment.createdAt))}</time><form class="admin-form" action="/admin/comments/${comment.id}" method="post"><label for="comment-author-${comment.id}">Имя</label><input id="comment-author-${comment.id}" name="author_name" maxlength="80" required value="${escapeHtml(comment.authorName)}"><label for="comment-body-${comment.id}">Комментарий</label><textarea id="comment-body-${comment.id}" name="body" maxlength="1500" required>${escapeHtml(comment.body)}</textarea><button type="submit">Сохранить правки</button></form><div class="admin-actions">${approve}${reject}${deleteControl}</div></article>`;
  }).join('') : '<div class="empty-state">Комментариев пока нет.</div>';
  const articleForms = articles.length ? articles.map((article) => `<details class="admin-article-row"><summary><span class="admin-article-title">${escapeHtml(article.titleRu || article.titleFi)}</span><span class="admin-article-meta">${escapeHtml(article.category || 'Без категории')} · ${escapeHtml(formatDate(article.publishedAt))}</span><span class="admin-article-edit">Редактировать →</span></summary>${renderAdminArticleForm(article, categories, telegramConfigured, canDelete)}</details>`).join('') : '<div class="empty-state">Статьи не найдены.</div>';
  const top = (list, empty) => list.length ? `<ol>${list.map((item) => `<li><a href="/news/${encodeURIComponent(item.slug)}">${escapeHtml(item.title)}</a> <span class="admin-count">${item.count}</span></li>`).join('')}</ol>` : `<p class="summary">${empty}</p>`;
  const categoryOptions = categories.map((category) => optionMarkup(category, category, '')).join('');
  const channelStatusLabels = {
    saved: 'Настройки общего Telegram-канала сохранены.',
    'template-error': 'Шаблон не сохранён: проверьте переменные, ссылки и разрешённые HTML-теги.',
    'test-sent': 'Тестовое сообщение отправлено в общий Telegram-канал.',
    'test-error': 'Telegram не принял тестовое сообщение. Проверьте имя канала и права бота.',
    'not-configured': 'Сначала добавьте TELEGRAM_BOT_TOKEN на сервере.',
  };
  const rssStatusLabels = {
    started: 'Обновление RSS запущено. Новые статьи появятся через несколько минут.',
    'already-running': 'Обновление RSS уже выполняется. Дождитесь его завершения.',
  };
  const notices = [
    statusMessage('telegram', telegramStatus),
    telegramChannelStatus === 'saved' ? '' : channelStatusLabels[telegramChannelStatus] || '',
    statusMessage('import', importStatus),
    rssStatusLabels[rssStatus] || '',
    statusMessage('article', articleStatus),
    statusMessage('duplicate', duplicateStatus),
    statusMessage('taxonomy', taxonomyStatus),
    statusMessage('classification', classificationStatus),
    statusMessage('quality', qualityStatus),
  ].filter(Boolean).map((message) => `<p class="form-message" role="status">${escapeHtml(message)}</p>`).join('');
  const telegramChannelNotice = telegramChannelStatus === 'saved'
    ? '<p class="account-notice" role="status">Настройки сохранены.</p>'
    : '';
  const dailyRows = statistics.daily.map((day) => `<tr><th scope="row">${escapeHtml(day.day)}</th><td>${day.articles}</td><td>${day.visitors}</td><td>${day.articleViews}</td><td>${day.comments}</td><td>${day.reactions}</td><td>${day.duplicates}</td></tr>`).join('');
  const breakdownTable = (items, empty) => items?.length
    ? `<div class="admin-table-scroll"><table class="admin-table"><thead><tr><th>Название</th><th>Статьи</th><th>Доля</th></tr></thead><tbody>${items.map((item) => `<tr><th scope="row">${escapeHtml(item.name)}</th><td>${item.articles}</td><td>${statistics.report.articles ? Math.round(item.articles / statistics.report.articles * 100) : 0}%</td></tr>`).join('')}</tbody></table></div>`
    : `<p class="summary">${escapeHtml(empty)}</p>`;
  const articleBreakdowns = `<div class="admin-grid"><section class="admin-panel"><h2>Статьи по источникам</h2><p class="summary">Распределение публикаций за выбранный период.</p>${breakdownTable(statistics.bySource, 'Нет статей по источникам.')}</section><section class="admin-panel"><h2>Статьи по темам</h2><p class="summary">Какие разделы формируют новостной поток.</p>${breakdownTable(statistics.byCategory, 'Нет статей по темам.')}</section></div>`;
  const visits = statistics.visits || { months: [], daily: [], last30Days: 0, today: '', firstDay: '' };
  const formatVisits = (value) => Number(value || 0).toLocaleString('ru-RU');
  const visitDate = (day) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
  const monthName = (month) => new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
  const maxVisitors = Math.max(1, ...visits.daily.map((day) => day.visits));
  const visitorChart = `<div class="admin-table-scroll"><div class="visitor-chart" style="min-width:720px" aria-label="Посещения сайта за последние 30 дней">${visits.daily.map((day) => `<div class="visitor-bar-wrap" title="${escapeHtml(day.day)}: ${day.visits} посещений"><div class="visitor-bar" style="height:${day.visits ? Math.max(2, Math.round((day.visits / maxVisitors) * 100)) : 0}%;min-height:0"></div><span>${escapeHtml(day.day.slice(5))}</span></div>`).join('')}</div></div>`;
  const monthlyRows = visits.months.map((month) => {
    const current = month.month === visits.today.slice(0, 7);
    const firstPartial = month.month === visits.firstDay.slice(0, 7) && !visits.firstDay.endsWith('-01');
    const status = [current ? `По ${visitDate(visits.today)} · месяц ещё идёт` : 'Завершённый месяц', firstPartial ? `Доступны данные с ${visitDate(visits.firstDay)}` : ''].filter(Boolean).join('. ');
    return `<tr><th scope="row">${escapeHtml(monthName(month.month))}<small class="monthly-period">${escapeHtml(status)}</small></th><td><strong>${formatVisits(month.visits)}</strong></td></tr>`;
  }).join('');
  const monthlyVisitorMarkup = `<section class="admin-panel admin-panel--wide visitor-overview"><div class="admin-panel-heading"><div><p class="eyebrow">Посещаемость всего сайта</p><h2>Посещения по месяцам</h2></div><dl class="admin-stats admin-stats--monthly"><div class="stat-card"><dt>Посещений за последние 30 дней</dt><dd>${formatVisits(visits.last30Days)}</dd></div></dl></div><p class="summary">Один посетитель учитывается один раз в день. Если он заходил каждый день сентября — это 30 посещений. Повторные открытия в тот же день не увеличивают счётчик. Это сумма дневных посетителей, а не число разных людей за месяц.</p><div class="admin-table-scroll"><table class="admin-table monthly-visits-table"><thead><tr><th>Месяц</th><th>Посещения сайта</th></tr></thead><tbody>${monthlyRows || '<tr><td colspan="2">Посещений пока нет.</td></tr>'}</tbody></table></div><details><summary>Как считается посещаемость и сохраняется история</summary><p class="summary">Месячные итоги сохраняются после очистки подробной статистики. Даты считаются по UTC. Посетитель определяется приблизительно по адресу сети и браузеру. ${visits.filteredSince ? `Фильтрация известных роботов включена ${escapeHtml(visitDate(visits.filteredSince))}; в более ранних данных роботы не исключались. В день включения фильтра данные смешанные.` : ''} Полностью исключить автоматический трафик нельзя. Фильтры категорий и источников ниже не меняют посещаемость всего сайта.</p></details><h3>Последние 30 дней</h3>${visitorChart}</section>${articleBreakdowns}`;
  const operational = statistics.operational || { queue: {}, delivery: {}, searches: [] };
  const operationalMarkup = `<div class="admin-grid"><section class="admin-panel"><h2>Доставка Telegram за 24 часа</h2><dl class="admin-stats admin-stats--delivery"><div class="stat-card"><dt>Отправлено</dt><dd>${operational.delivery.sent || 0}</dd></div><div class="stat-card"><dt>Ошибок</dt><dd>${operational.delivery.failed || 0}</dd></div><div class="stat-card"><dt>В очереди</dt><dd>${(operational.queue.queued || 0) + (operational.queue.retry || 0)}</dd></div><div class="stat-card"><dt>Исчерпано попыток</dt><dd>${operational.queue.dead || 0}</dd></div></dl></section><section class="admin-panel"><h2>Популярные запросы за 7 дней</h2>${operational.searches.length ? `<ol>${operational.searches.map((item) => `<li>${escapeHtml(item.query)} <span class="admin-count">${item.searches}</span></li>`).join('')}</ol>` : '<p class="summary">Поисковых запросов пока нет.</p>'}</section></div>`;
  const resolutionLabels = { skipped: 'Пропущено', published: 'Опубликовано редактором', dismissed: 'Отклонено редактором' };
  const duplicateMarkup = duplicateArticles.length ? `<ol class="duplicate-list">${duplicateArticles.map((item) => `<li><div><a href="${escapeHtml(safeExternalUrl(item.originalUrl))}" rel="noopener noreferrer">${escapeHtml(item.titleFi)}</a><span class="summary">${escapeHtml(item.sourceName)} · совпадение ${Math.round(item.similarity * 100)}% · ${escapeHtml(resolutionLabels[item.resolution] || item.resolution)}</span>${item.resolution === 'skipped' ? `<form action="/admin/duplicates/${item.id}/publish" method="post"><button type="submit">Опубликовать всё равно</button></form>` : `<span class="summary">${item.resolvedBy ? `Решение: ${escapeHtml(item.resolvedBy)}` : ''}</span>`}</div><span>→</span><div>${item.matchedSlug ? `<a href="/news/${encodeURIComponent(item.matchedSlug)}">${escapeHtml(item.matchedTitle)}</a>` : escapeHtml(item.matchedTitle || 'Исходная статья удалена')}<span class="summary">${escapeHtml(item.matchedSourceName || '')}</span></div></li>`).join('')}</ol>` : '<p class="summary">Похожие материалы пока не пропускались.</p>';
  const statsCategoryOptions = categories.map((category) => optionMarkup(category, category, statistics.filters.category)).join('');
  const sourceOptions = statisticsSources.map((source) => optionMarkup(source.sourceId, `${source.sourceName} (${source.count})`, statistics.filters.sourceId)).join('');
  const statsParams = new URLSearchParams();
  statsParams.set('from', statistics.filters.from);
  statsParams.set('to', statistics.filters.to);
  if (statistics.filters.category) statsParams.set('category', statistics.filters.category);
  if (statistics.filters.sourceId) statsParams.set('source', statistics.filters.sourceId);
  const statisticsFilter = `<form class="admin-filter" action="/admin" method="get"><div><label for="stats-from">С даты</label><input id="stats-from" name="from" type="date" value="${escapeHtml(statistics.filters.from)}"></div><div><label for="stats-to">По дату</label><input id="stats-to" name="to" type="date" value="${escapeHtml(statistics.filters.to)}"></div><div><label for="stats-category">Категория</label><select id="stats-category" name="category"><option value="">Все категории</option>${statsCategoryOptions}</select></div><div><label for="stats-source">Источник</label><select id="stats-source" name="source"><option value="">Все источники</option>${sourceOptions}</select></div><div class="admin-filter-actions"><button type="submit">Применить</button><a href="/admin">Сбросить</a><a class="button-link" href="/admin/statistics.csv?${escapeHtml(statsParams.toString())}">Скачать CSV</a></div></form>`;
  const actionLabels = {
    'article.create': 'Создана статья', 'article.update': 'Изменена статья', 'article.schedule': 'Запланирована статья',
    'article.publish': 'Опубликован черновик', 'article.scheduled_publish': 'Опубликовано по расписанию',
    'article.delete': 'Удалена статья', 'article.import_draft': 'Импортирован черновик',
    'rss.refresh': 'Вручную запущено обновление RSS',
    'article.telegram_send': 'Отправлено в Telegram', 'duplicate.publish_anyway': 'Повтор опубликован вручную',
    'comment.update': 'Изменён комментарий', 'comment.approve': 'Одобрен комментарий',
    'comment.reject': 'Отклонён комментарий', 'comment.delete': 'Удалён комментарий',
    'statistics.export_csv': 'Выгружена статистика CSV',
    'taxonomy.create': 'Создана запись справочника', 'taxonomy.update': 'Изменена запись справочника',
    'taxonomy.visibility': 'Изменена видимость справочника', 'taxonomy.delete': 'Удалена запись справочника',
    'taxonomy.delete_blocked': 'Удаление справочника отклонено',
    'taxonomy.merge': 'Объединены категории', 'taxonomy.merge_failed': 'Объединение категорий отклонено',
    'classification.batch': 'Классифицированы старые статьи', 'article.classify': 'Обновлена классификация статьи',
    'quality.approve': 'Статья одобрена после проверки качества',
    'quality.reject': 'Статья скрыта после проверки качества',
    'auth.google_login': 'Вход через Google', 'auth.google_denied': 'Google-вход отклонён',
    'authorization.denied': 'Действие отклонено по роли',
    'auth.logout': 'Выход из редакции',
  };
  const auditMarkup = auditLog.length ? `<div class="admin-table-scroll"><table class="admin-table audit-table"><thead><tr><th>Время</th><th>Редактор</th><th>Действие</th><th>Объект</th><th>Детали</th></tr></thead><tbody>${auditLog.map((entry) => {
    const details = entry.details ? Object.entries(entry.details).map(([key, value]) => `${key}: ${typeof value === 'object' ? JSON.stringify(value) : value}`).join(' · ') : '';
    return `<tr><td>${escapeHtml(formatDate(entry.createdAt))}</td><td>${escapeHtml(entry.actorUsername)} <span class="summary">${escapeHtml(entry.actorRole)}</span></td><td>${escapeHtml(actionLabels[entry.action] || entry.action)}</td><td>${escapeHtml(entry.targetType)}${entry.targetId ? ` #${escapeHtml(entry.targetId)}` : ''}</td><td>${escapeHtml(details)}</td></tr>`;
  }).join('')}</tbody></table></div>` : '<p class="summary">Журнал пока пуст.</p>';
  const selectedChannelCategories = new Set(telegramChannelSettings.categories || []);
  const channelTemplate = telegramChannelSettings.template || DEFAULT_TELEGRAM_CHANNEL_TEMPLATE;
  const templateVariableLabels = {
    title: 'заголовок',
    excerpt: 'краткий текст',
    source: 'источник',
    category: 'категория',
    article_url: 'ссылка на статью',
    original_url: 'ссылка на оригинал',
    label: 'метка важности',
  };
  const telegramTemplateTokens = TELEGRAM_CHANNEL_TEMPLATE_VARIABLES
    .map((variable) => `<button class="telegram-template-token" type="button" data-template-token="{${variable}}" title="${escapeHtml(templateVariableLabels[variable])}">{${variable}}</button>`)
    .join('');
  const telegramChannelMarkup = `${telegramChannelNotice}<div class="admin-grid telegram-channel-grid">
    <section class="admin-panel telegram-channel-card">
      <div class="account-section-head">
        <div><p class="eyebrow">Публичный канал</p><h2><a href="https://t.me/finskienovosti" rel="noopener noreferrer" target="_blank">@finskienovosti ↗</a></h2></div>
        <span aria-hidden="true">01</span>
      </div>
      <p class="summary">Это общая лента для всех читателей. Она не связана с персональными настройками пользователей в боте.</p>
      <h3>Как выбираются новости</h3>
      <div class="telegram-rule-list">
        <div><span>1–5</span><p><strong>Важность события</strong><small>Оценка влияния новости на читателей и жизнь в Финляндии.</small></p></div>
        <div><span>2+</span><p><strong>Несколько источников</strong><small>Подтверждение темы независимыми СМИ повышает рейтинг.</small></p></div>
        <div><span>🇫🇮</span><p><strong>Связь и свежесть</strong><small>Учитываются Финляндия, время публикации и редакционные метки.</small></p></div>
        <div><span>✓</span><p><strong>Контроль качества</strong><small>Сомнительные материалы не отправляются до проверки редактором.</small></p></div>
      </div>
      <div class="account-callout"><strong>Важно</strong><span>Повтор одного источника не повышает рейтинг. Два разных СМИ — сильный сигнал, но не единственный критерий.</span></div>
      <p><a class="button-link" href="/rss.xml" target="_blank">Открыть общую RSS-ленту ↗</a></p>
      <p class="field-hint">Постоянный адрес: <code>${escapeHtml(`${siteUrl}/rss.xml`)}</code></p>
      <ol class="telegram-channel-steps">
        <li>Добавьте бота администратором канала с правом публикации.</li>
        <li>Сохраните настройки справа.</li>
        <li>Нажмите тест — сообщение должно появиться в канале.</li>
      </ol>
      <form class="telegram-channel-test" action="/admin/telegram-channel/test" method="post">
        <button class="account-button account-button--telegram" type="submit" ${telegramChannelConfigured ? '' : 'disabled'}>✈ Отправить тест в канал</button>
      </form>
      ${telegramChannelConfigured ? '' : '<p class="form-message">На сервере не задан TELEGRAM_BOT_TOKEN.</p>'}
    </section>
    <section class="admin-panel telegram-channel-card telegram-channel-settings">
      <div class="account-section-head">
        <div><p class="eyebrow">Настройки</p><h2>Правила публикации</h2></div>
        <span aria-hidden="true">02</span>
      </div>
      <form class="admin-form account-form" action="/admin/telegram-channel/settings" method="post">
        <label class="account-toggle">
          <input name="enabled" type="checkbox" ${telegramChannelSettings.enabled ? 'checked' : ''}>
          <span><strong>Включить автоматическую отправку</strong><small>Новые подходящие статьи будут попадать в общий Telegram-канал.</small></span>
        </label>
        <div class="account-form-grid">
          <label class="account-field" for="channel-chat-id"><span>Канал</span><input id="channel-chat-id" name="chat_id" value="${escapeHtml(telegramChannelSettings.chatId)}" pattern="@[A-Za-z0-9_]{5,32}" required></label>
          <label class="account-field" for="channel-importance"><span>Какие статьи отправлять</span><select id="channel-importance" name="importance">${optionMarkup('all', 'Все, прошедшие рейтинг', telegramChannelSettings.importance)}${optionMarkup('important', 'Важные — уровень 4–5', telegramChannelSettings.importance)}${optionMarkup('urgent', 'Срочные — уровень 5', telegramChannelSettings.importance)}</select></label>
          <label class="account-field" for="channel-minimum-score"><span>Минимальный рейтинг 0–100</span><input id="channel-minimum-score" name="minimum_score" type="number" min="0" max="100" step="1" value="${telegramChannelSettings.minimumScore ?? 65}" required></label>
          <label class="account-field" for="channel-interval"><span>Пауза между сообщениями</span><input id="channel-interval" name="interval_minutes" type="number" min="0" max="1440" step="1" value="${telegramChannelSettings.intervalMinutes || 0}" required><small class="field-hint">В минутах: 0 — сразу, 60 — не чаще раза в час.</small></label>
          <label class="account-field" for="channel-limit"><span>Страховочный лимит постов в день</span><input id="channel-limit" name="max_posts_per_day" type="number" min="1" max="100" value="${telegramChannelSettings.maxPostsPerDay}" required><small>Это только защита от перегрузки. Основной отбор выполняется по важности новости.</small></label>
          <label class="account-field" for="channel-percent"><span>Доля публикаций от лимита, %</span><input id="channel-percent" name="delivery_percent" type="number" min="1" max="100" value="${telegramChannelSettings.deliveryPercent || 100}" required><small>Например, 30% от лимита 100 = до 30 самых важных новостей в день.</small></label>
        </div>
        <fieldset class="account-fieldset account-quiet telegram-channel-quiet">
          <legend>Тихое время</legend>
          <label class="account-toggle account-toggle--compact">
            <input name="quiet_hours_enabled" type="checkbox" ${telegramChannelSettings.quietHoursEnabled ? 'checked' : ''}>
            <span><strong>Не отправлять сообщения ночью</strong><small>Новости, появившиеся во время паузы, пропускаются и позже не досылаются.</small></span>
          </label>
          <div class="account-form-grid">
            <label class="account-field" for="channel-quiet-start"><span>Не отправлять с</span><input id="channel-quiet-start" name="quiet_start" type="time" value="${escapeHtml(telegramChannelSettings.quietStart || '22:00')}"></label>
            <label class="account-field" for="channel-quiet-end"><span>Возобновить в</span><input id="channel-quiet-end" name="quiet_end" type="time" value="${escapeHtml(telegramChannelSettings.quietEnd || '07:00')}"></label>
          </div>
          <p class="account-muted">Время применяется по часовому поясу Финляндии. Ночной интервал через полночь, например 22:00–07:00, поддерживается.</p>
        </fieldset>
        <div class="account-callout">
          <strong>Как работает рейтинг</strong>
          <span>Система учитывает важность 1–5, упоминание темы несколькими независимыми источниками, редакционную метку «Важно»/«Срочно», связь с Финляндией и свежесть публикации.</span>
          <span><b>65 — рекомендуемый порог:</b> он отсекает обычные повторы, но пропускает действительно заметные новости. Выбранный режим «Важные» или «Срочные» применяется дополнительно к этому порогу.</span>
        </div>
        <fieldset class="account-fieldset telegram-channel-categories">
          <legend>Категории новостей</legend>
          <p class="account-muted">Выберите темы, которые разрешено публиковать в общем канале.</p>
          <div class="account-choices">${categories.map((category) => `<label class="account-choice"><input name="categories" type="checkbox" value="${escapeHtml(category)}" ${selectedChannelCategories.has(category) ? 'checked' : ''}><span>${escapeHtml(category)}</span></label>`).join('')}</div>
        </fieldset>
        <label class="account-toggle account-toggle--compact">
          <input name="include_original" type="checkbox" ${telegramChannelSettings.includeOriginal ? 'checked' : ''}>
          <span><strong>Добавлять ссылку на оригинал</strong><small>В сообщение будет включена дополнительная ссылка на первоисточник.</small></span>
        </label>
        <section class="telegram-template-studio" aria-labelledby="telegram-template-title">
          <div class="telegram-template-heading">
            <div>
              <p class="eyebrow">Оформление сообщения</p>
              <h3 id="telegram-template-title">Шаблон публикации</h3>
            </div>
            <button class="telegram-template-reset" type="button" data-template-reset>Вернуть красивый шаблон</button>
          </div>
          <div class="telegram-template-layout">
            <div class="telegram-template-editor">
              <label for="channel-template">Текст и разметка</label>
              <textarea id="channel-template" name="template" maxlength="3000" spellcheck="false" data-template-editor>${escapeHtml(channelTemplate)}</textarea>
              <p class="field-hint">Нажмите на переменную, чтобы вставить её в позицию курсора. Переносы строк можно вводить обычной клавишей Enter.</p>
              <div class="telegram-template-tokens" aria-label="Переменные шаблона">${telegramTemplateTokens}</div>
              <details class="telegram-template-help">
                <summary>Что означают переменные и теги?</summary>
                <dl>${TELEGRAM_CHANNEL_TEMPLATE_VARIABLES.map((variable) => `<div><dt>{${variable}}</dt><dd>${escapeHtml(templateVariableLabels[variable])}</dd></div>`).join('')}</dl>
                <p>Разрешены теги Telegram: <code>&lt;b&gt;</code>, <code>&lt;i&gt;</code>, <code>&lt;u&gt;</code>, <code>&lt;strong&gt;</code>, <code>&lt;em&gt;</code>, <code>&lt;s&gt;</code>, <code>&lt;code&gt;</code> и безопасные ссылки <code>&lt;a href="{article_url}"&gt;</code>.</p>
              </details>
            </div>
            <div class="telegram-template-preview-shell">
              <span class="telegram-template-preview-label">Предпросмотр в Telegram</span>
              <div class="telegram-template-preview" data-template-preview aria-live="polite"></div>
              <span class="telegram-template-preview-time">12:45 ✓✓</span>
            </div>
          </div>
        </section>
        <button class="telegram-template-save" type="submit">Сохранить правила и шаблон</button>
      </form>
    </section>
  </div>
  <script>
  (() => {
    const editor = document.querySelector('[data-template-editor]');
    const preview = document.querySelector('[data-template-preview]');
    const reset = document.querySelector('[data-template-reset]');
    if (!editor || !preview) return;
    const defaultTemplate = ${JSON.stringify(DEFAULT_TELEGRAM_CHANNEL_TEMPLATE)};
    const samples = {
      label: '🟠 ВАЖНО',
      category: 'Общество',
      source: 'YLE',
      title: 'Новая важная новость из Финляндии',
      excerpt: 'Короткий и понятный пересказ новости на русском языке. Читатель сразу видит главное и может перейти на сайт за подробностями.',
      article_url: '${escapeHtml(siteUrl)}/news/primer-novosti',
      original_url: 'https://yle.fi/example'
    };
    const allowed = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'INS', 'S', 'STRIKE', 'DEL', 'CODE']);
    function safeNode(node) {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || '');
      if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();
      if (node.tagName === 'BR') return document.createElement('br');
      if (node.tagName === 'A') {
        const link = document.createElement('a');
        try {
          const url = new URL(node.getAttribute('href') || '');
          link.href = url.protocol === 'https:' ? url.href : '#';
        } catch { link.href = '#'; }
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        node.childNodes.forEach((child) => link.appendChild(safeNode(child)));
        return link;
      }
      if (allowed.has(node.tagName)) {
        const element = document.createElement(node.tagName.toLowerCase());
        node.childNodes.forEach((child) => element.appendChild(safeNode(child)));
        return element;
      }
      const fragment = document.createDocumentFragment();
      node.childNodes.forEach((child) => fragment.appendChild(safeNode(child)));
      return fragment;
    }
    function updatePreview() {
      let rendered = editor.value.replace(/\\\\n/g, '\\n');
      Object.entries(samples).forEach(([name, value]) => {
        rendered = rendered.split('{' + name + '}').join(value);
      });
      const parsed = new DOMParser().parseFromString(rendered.replace(/\\n/g, '<br>'), 'text/html');
      preview.replaceChildren();
      parsed.body.childNodes.forEach((node) => preview.appendChild(safeNode(node)));
    }
    document.querySelectorAll('[data-template-token]').forEach((button) => {
      button.addEventListener('click', () => {
        const token = button.getAttribute('data-template-token') || '';
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.setRangeText(token, start, end, 'end');
        editor.focus();
        updatePreview();
      });
    });
    reset?.addEventListener('click', () => {
      editor.value = defaultTemplate;
      editor.focus();
      updatePreview();
    });
    editor.addEventListener('input', updatePreview);
    updatePreview();
  })();
  </script>`;
  const notificationMarkup = adminNotifications.length
    ? `<div class="admin-list">${adminNotifications.map((notification) => `<article class="admin-comment"><div class="admin-comment-head"><h2>${escapeHtml(notification.title)}</h2><span class="admin-status admin-status--${notification.status === 'new' ? 'pending' : 'approved'}">${notification.status === 'new' ? 'Новое' : 'Прочитано'}</span></div><time class="comment-date">${escapeHtml(formatDate(notification.updatedAt))}</time><p class="comment-body">${escapeHtml(notification.body)}</p>${notification.status === 'new' ? `<form action="/admin/notifications/${notification.id}/read" method="post"><button type="submit">Отметить прочитанным</button></form>` : ''}</article>`).join('')}</div>`
    : '<p class="summary">Системных уведомлений пока нет.</p>';
  const newsSourceNotice = { enabled: 'Источник включён.', disabled: 'Источник выключен.' }[newsSourceStatus] || '';
  const newsSourcesMarkup = `${newsSourceNotice ? `<p class="form-message" role="status">${escapeHtml(newsSourceNotice)}</p>` : ''}<section class="admin-panel admin-panel--wide"><div class="admin-panel-heading"><div><p class="eyebrow">RSS-ленты</p><h2>Источники новостей</h2><p class="summary">Выключенный источник перестаёт загружать новые статьи и исчезает из выбора в личном кабинете. Уже опубликованные материалы сохраняются.</p></div><span class="quality-total">${newsSources.filter((source) => source.enabled).length} включено</span></div><div class="admin-list">${newsSources.map((source) => `<article class="admin-comment"><div class="admin-comment-head"><div><h2>${escapeHtml(source.sourceName)}</h2><p class="summary">${source.count} статей${source.homepage ? ` · <a href="${escapeHtml(source.homepage)}" rel="noopener noreferrer" target="_blank">Открыть сайт ↗</a>` : ''}</p></div><span class="admin-status admin-status--${source.enabled ? 'approved' : 'rejected'}">${source.enabled ? 'Включён' : 'Выключен'}</span></div>${source.configured ? `<form action="/admin/news-sources/${encodeURIComponent(source.sourceId)}/toggle" method="post"><input type="hidden" name="enabled" value="${source.enabled ? '0' : '1'}"><button class="${source.enabled ? 'reject' : ''}" type="submit">${source.enabled ? 'Выключить источник' : 'Включить источник'}</button></form>` : '<p class="summary">Архивный источник: новых загрузок для него не настроено.</p>'}</article>`).join('')}</div></section>`;
  const userTotals = userStatistics.totals || {};
  const userTopicMarkup = userStatistics.topics.length ? `<ol>${userStatistics.topics.map((topic) => `<li>${escapeHtml(topic.name)} <span class="admin-count">${topic.count}</span></li>`).join('')}</ol>` : '<p class="summary">Выбранных тем пока нет.</p>';
  const userRows = userStatistics.users.length ? userStatistics.users.map((user) => `<tr><td><strong>${escapeHtml(user.displayName || 'Без имени')}</strong><br><span class="summary">${escapeHtml(user.email)}</span></td><td>${escapeHtml(formatDate(user.registeredAt))}</td><td>${user.telegramLinked ? `✅ Подключён<br><span class="summary">${escapeHtml(formatDate(user.linkedAt))}</span>` : '—'}</td><td>${user.enabled ? `✅ ${user.frequency === 'instant' ? 'Сразу' : 'Ежедневно'}` : 'Выключена'}</td><td>${escapeHtml(user.categories.join(', ') || 'Все темы')}</td><td>${user.deliveries}</td></tr>`).join('') : '<tr><td colspan="6">Пользователей пока нет.</td></tr>';
  const botTotals = botStatistics.totals || {};
  const botEventLabels = { command_today: '/today — новости сегодня', command_forme: '/forme — для меня', command_hsl: '/hsl — транспорт', command_offers: '/offers — акции', command_saved: '/saved — сохранённые', text_question: 'Вопросы текстом', voice_question: 'Голосовые вопросы', hsl_location: 'Геопозиция HSL', offers_location: 'Геопозиция для акций', button_explain: 'Кнопка «Объяснить»', button_ask: 'Кнопка «Задать вопрос»', button_comment: 'Кнопка «Комментировать»', button_save: 'Кнопка «Сохранить»' };
  const botCommands = botStatistics.commands.length ? `<div class="admin-table-scroll"><table class="admin-table"><thead><tr><th>Функция</th><th>Использований за 30 дней</th><th>Пользователей</th></tr></thead><tbody>${botStatistics.commands.map((item) => `<tr><td>${escapeHtml(botEventLabels[item.eventType] || item.eventType)}</td><td>${item.uses}</td><td>${item.users}</td></tr>`).join('')}</tbody></table></div>` : '<p class="summary">Использование команд начнёт отображаться после развёртывания этой версии.</p>';
  const botDaily = botStatistics.daily.length ? `<div class="admin-table-scroll"><table class="admin-table"><thead><tr><th>Дата</th><th>Активных пользователей</th><th>Действий</th></tr></thead><tbody>${botStatistics.daily.map((item) => `<tr><td>${escapeHtml(item.day)}</td><td>${item.users}</td><td>${item.actions}</td></tr>`).join('')}</tbody></table></div>` : '<p class="summary">Дневной активности пока нет.</p>';
  const botFrequency = botStatistics.frequency.length ? botStatistics.frequency.map((item) => `<li>${item.frequency === 'instant' ? 'Сразу после публикации' : 'Ежедневная подборка'} <span class="admin-count">${item.users}</span></li>`).join('') : '<li>Активных рассылок пока нет.</li>';
  const botStatisticsMarkup = `<section class="admin-panel admin-panel--wide"><h2>Telegram-бот</h2><p class="summary">Подключения, активность и качество персональной доставки.</p><dl class="admin-stats"><div class="stat-card"><dt>Подключили бота</dt><dd>${botTotals.linkedUsers || 0}</dd></div><div class="stat-card"><dt>Активные подписки</dt><dd>${botTotals.activeSubscriptions || 0}</dd></div><div class="stat-card"><dt>Новые за 7 дней</dt><dd>${botTotals.linked7Days || 0}</dd></div><div class="stat-card"><dt>Активны за 7 дней</dt><dd>${botTotals.activeUsers7Days || 0}</dd></div><div class="stat-card"><dt>Новостей отправлено</dt><dd>${botTotals.newsDelivered || 0}</dd></div><div class="stat-card"><dt>Других рассылок</dt><dd>${botTotals.contentDelivered || 0}</dd></div><div class="stat-card"><dt>Успешно за 7 дней</dt><dd>${botTotals.sent7Days || 0}</dd></div><div class="stat-card"><dt>Ошибок за 7 дней</dt><dd>${botTotals.failed7Days || 0}</dd></div></dl></section><div class="admin-grid"><section class="admin-panel"><h2>Режим рассылки</h2><ol>${botFrequency}</ol></section><section class="admin-panel"><h2>Активность за 14 дней</h2>${botDaily}</section></div><section class="admin-panel admin-panel--wide"><h2>Использование функций</h2>${botCommands}</section>`;
  const deliveryMessages = {
    'channel-on': 'Отправка новостей в общий канал включена.',
    'channel-off': 'Отправка новостей в общий канал выключена.',
    'personal-on': 'Личная рассылка через бота включена.',
    'personal-off': 'Личная рассылка через бота выключена.',
  };
  const deliveryControl = (destination, title, enabled, description) => `<section class="admin-panel"><div class="admin-comment-head"><h2>${title}</h2><span class="admin-status admin-status--${enabled ? 'approved' : 'rejected'}">${enabled ? 'Включена' : 'Выключена'}</span></div><p class="summary">${description}</p>${canDelete ? `<form action="/admin/telegram-delivery/${destination}" method="post"><input type="hidden" name="enabled" value="${enabled ? '0' : '1'}"><button class="${enabled ? 'reject' : ''}" type="submit">${enabled ? 'Выключить отправку' : 'Включить отправку'}</button></form>` : '<p class="field-hint">Менять общие настройки может только администратор.</p>'}</section>`;
  const deliveryNotice = Object.hasOwn(deliveryMessages, telegramDeliveryStatus) ? deliveryMessages[telegramDeliveryStatus] : '';
  const telegramDeliveryMarkup = `${deliveryNotice ? `<p class="form-message" role="status">${deliveryNotice}</p>` : ''}<section class="admin-panel admin-panel--wide"><h2>Отправка в Telegram</h2><p class="summary">Управляйте общим каналом и личной рассылкой отдельно. Настройки каждого подписчика сохраняются при выключении рассылки.</p></section><div class="admin-grid">${deliveryControl('channel', 'Общий канал @finskienovosti', telegramChannelSettings.enabled, 'Автоматическая публикация новостей в общий канал. Личные подписки не затрагиваются.')}${deliveryControl('personal', 'Личная рассылка через бота', personalTelegramDeliveryEnabled, 'Новости и ежедневные рубрики по настройкам каждого подписчика. Команды бота и личные напоминания продолжают работать.')}</div><p class="field-hint">После повторного включения личной рассылки недавние новости и отложенные попытки могут быть доставлены. <a href="/admin?tab=telegram-channel">Подробные правила общего канала</a> · <a href="/admin?tab=bot-stats">Статистика бота</a></p>`;
  const usersMarkup = `<section class="admin-panel admin-panel--wide"><h2>Пользователи и персональный Telegram-бот</h2><dl class="admin-stats"><div class="stat-card"><dt>Зарегистрировано</dt><dd>${userTotals.registered || 0}</dd></div><div class="stat-card"><dt>Новых за 7 дней</dt><dd>${userTotals.registered7Days || 0}</dd></div><div class="stat-card"><dt>Новых за 30 дней</dt><dd>${userTotals.registered30Days || 0}</dd></div><div class="stat-card"><dt>Подключили Telegram</dt><dd>${userTotals.telegramLinked || 0}</dd></div><div class="stat-card"><dt>Активных подписок</dt><dd>${userTotals.subscriptionsEnabled || 0}</dd></div><div class="stat-card"><dt>Сразу / ежедневно</dt><dd>${userTotals.instant || 0} / ${userTotals.daily || 0}</dd></div><div class="stat-card"><dt>Доставлено сообщений</dt><dd>${userTotals.delivered || 0}</dd></div></dl></section><div class="admin-grid"><section class="admin-panel"><h2>Темы подписок</h2>${userTopicMarkup}</section><section class="admin-panel"><h2>Конверсия</h2><p class="summary">Из регистрации в Telegram: <strong>${userTotals.registered ? Math.round((userTotals.telegramLinked || 0) / userTotals.registered * 100) : 0}%</strong></p><p class="summary">Из регистрации в активную подписку: <strong>${userTotals.registered ? Math.round((userTotals.subscriptionsEnabled || 0) / userTotals.registered * 100) : 0}%</strong></p></section></div><section class="admin-panel admin-panel--wide"><h2>Список пользователей</h2><div class="admin-table-scroll"><table class="admin-table"><thead><tr><th>Пользователь</th><th>Регистрация</th><th>Telegram</th><th>Подписка</th><th>Темы</th><th>Доставки</th></tr></thead><tbody>${userRows}</tbody></table></div></section>`;
  const notificationStatus = { saved: 'Настройки уведомлений сохранены.', invalid: 'Проверьте Telegram Chat ID.', 'test-sent': 'Тестовое уведомление отправлено.', 'test-error': 'Не удалось отправить тест. Сначала напишите боту /start и проверьте Chat ID.' }[adminTelegramNotificationStatus] || '';
  const checked = (value) => value ? 'checked' : '';
  const telegramNotificationsMarkup = `${notificationStatus ? `<p class="form-message" role="status">${escapeHtml(notificationStatus)}</p>` : ''}<section class="admin-panel admin-panel--wide"><h2>Отдельный Telegram-бот для владельца</h2><p class="summary">Уведомления не смешиваются с новостями: их отправляет отдельный бот. Создайте его через @BotFather, добавьте токен <code>ADMIN_TELEGRAM_BOT_TOKEN</code> в Coolify и нажмите «Запустить» в новом боте.</p><form class="admin-form" action="/admin/telegram-notifications/settings" method="post"><label><input type="checkbox" name="enabled" ${checked(adminTelegramNotificationSettings.enabled)}> Включить уведомления</label><label>Telegram Chat ID<input name="chat_id" value="${escapeHtml(adminTelegramNotificationSettings.chatId || '')}" placeholder="Например: 123456789"></label><fieldset><legend>Какие события присылать</legend><label><input type="checkbox" name="user_registered" ${checked(adminTelegramNotificationSettings.userRegistered)}> Новый зарегистрированный пользователь</label><label><input type="checkbox" name="telegram_linked" ${checked(adminTelegramNotificationSettings.telegramLinked)}> Пользователь подключил Telegram</label><label><input type="checkbox" name="subscription_changed" ${checked(adminTelegramNotificationSettings.subscriptionChanged)}> Пользователь изменил подписку</label><label><input type="checkbox" name="openai_billing" ${checked(adminTelegramNotificationSettings.openAiBilling)}> OpenAI: нет ключа, закончился баланс или квота</label></fieldset><p class="summary">Критическая ошибка OpenAI придёт один раз и не чаще чем раз в 6 часов, пока проблема сохраняется.</p><button type="submit">Сохранить настройки</button></form><form class="admin-actions" action="/admin/telegram-notifications/test" method="post"><button type="submit">✈ Отправить тест</button></form></section><section class="admin-panel admin-panel--wide"><h2>Журнал уведомлений</h2>${notificationMarkup}</section>`;
  const activeTab = new Set(['stats', 'users', 'bot-stats', 'telegram-delivery', 'sources', 'articles', 'comments', 'quality', 'duplicates', 'audit', 'messages', 'notifications', 'taxonomy', 'telegram-channel']).has(tab) ? tab : 'stats';
  const tabPanel = (name, label, html) => `<section class="admin-tab-panel${activeTab === name ? ' is-active' : ''}" id="admin-tab-${name}" data-admin-tab="${name}"><h2 class="sr-only">${label}</h2>${html}</section>`;
  const cleanupPanel = untranslatedArticleCount > 0 ? `<section class="admin-panel admin-panel--danger"><h2>Проверка перевода</h2><p class="summary">Найдено статей без русского перевода: <strong>${untranslatedArticleCount}</strong>.</p><form action="/admin/articles/cleanup-untranslated" method="post" onsubmit="return confirm('Удалить все статьи без русского перевода и связанные данные?')"><input type="hidden" name="confirm" value="DELETE_UNTRANSLATED"><button class="delete" type="submit">Удалить все непереведённые статьи</button></form></section>` : '<section class="admin-panel"><h2>Проверка перевода</h2><p class="summary">Статей без русского перевода не найдено.</p></section>';
  const dailyLimitNotice = rssLimitStatus === 'saved'
    ? '<p class="form-message" role="status">Дневной лимит сохранён.</p>'
    : rssLimitStatus === 'invalid' ? '<p class="form-message" role="alert">Введите целое число от 0 до 500.</p>' : '';
  const rssScheduleStatus = rssAvailableNow > 0
    ? `К этому часу по графику доступно до ${Number(rssAvailableNow)} статей.`
    : 'Сейчас импорт по расписанию приостановлен.';
  const rssRefreshPanel = `<section class="admin-panel admin-panel--wide"><div class="admin-panel-heading"><div><p class="eyebrow">RSS и перевод</p><h2>Статей в день</h2><p class="summary">Сегодня обработано свежих RSS-статей: <strong>${Number(rssImportedToday) || 0} из ${Number(rssDailyLimit) || 0}</strong>. ${rssScheduleStatus} День считается по времени Финляндии; часть материалов может ожидать проверки качества. Уже сохранённые материалы повторно не переводятся.</p></div><form action="/admin/rss/refresh" method="post"><button type="submit">↻ Обновить RSS сейчас</button></form></div>${dailyLimitNotice}<form class="admin-form" action="/admin/rss-daily-limit" method="post"><label for="rss-daily-limit">Сколько новых статей переводить и добавлять за день<input id="rss-daily-limit" name="limit" type="number" min="0" max="500" step="1" value="${Number(rssDailyLimit) || 0}" required><small class="field-hint">Общий предел для всех RSS-источников. Новые статьи распределяются с 08:00 до 20:00 по времени Финляндии. Материалы источников за предыдущие дни не занимают дневную квоту; 0 приостанавливает импорт. Ручные публикации не входят в предел.</small></label><button type="submit">Сохранить дневной лимит</button></form></section>`;
  const translationProviderControl = (provider, title, description) => {
    const selected = translationProvider === provider;
    return `<section class="admin-panel"><div class="admin-comment-head"><h2>${title}</h2>${selected ? '<span class="admin-status admin-status--approved">Выбран</span>' : ''}</div><p class="summary">${description}</p>${canDelete ? `<form action="/admin/translation-provider" method="post"><input type="hidden" name="provider" value="${provider}"><button type="submit" ${selected ? 'disabled' : ''}>${selected ? 'Текущий режим' : 'Выбрать этот режим'}</button></form>` : '<p class="field-hint">Выбирать переводчик может только администратор.</p>'}</section>`;
  };
  const translationProviderNotice = translationProviderStatus === 'saved'
    ? 'Режим перевода сохранён. Он применяется к новым статьям.'
    : translationProviderStatus === 'unavailable'
      ? 'Google Translate сейчас не отвечает с сервера. Режим не изменён, чтобы новые статьи продолжали выходить. Повторите попытку позже.'
      : '';
  const translationProviderPanel = `${translationProviderNotice ? `<p class="form-message" role="status">${translationProviderNotice}</p>` : ''}<section class="admin-panel admin-panel--wide"><h2>Как переводить новые статьи</h2><p class="summary">Выбранный способ действует для RSS, импорта по ссылке и публикации пропущенных материалов. Ранее сохранённые статьи не меняются.</p></section><div class="admin-grid">${translationProviderControl('openai', 'GPT API — редакционный пересказ', 'Использует баланс OpenAI API. Если ключ или баланс недоступен, может включиться бесплатный резервный перевод.')}${translationProviderControl('google', 'Google Translate — бесплатный перевод', 'Не обращается к GPT API для перевода статей, даже если там есть баланс. Перед включением проверяется доступность с сервера; качество и работа публичного сервиса не гарантированы.')}</div>`;
  const contactMarkup = contactMessages.length ? `<div class="admin-list">${contactMessages.map((message) => `<article class="admin-comment"><div class="admin-comment-head"><h2>${escapeHtml(message.name)} · <a href="mailto:${escapeHtml(message.email)}">${escapeHtml(message.email)}</a></h2><span class="admin-status admin-status--${escapeHtml(message.status)}">${escapeHtml(message.status === 'new' ? 'Новое' : message.status === 'read' ? 'Прочитано' : 'Архив')}</span></div><time class="comment-date">${escapeHtml(formatDate(message.createdAt))}</time><p class="comment-body">${escapeHtml(message.body)}</p>${message.status === 'new' ? `<form action="/admin/contact-messages/${message.id}/read" method="post"><button type="submit">Отметить прочитанным</button></form>` : ''}</article>`).join('')}</div>` : '<p class="summary">Сообщений пока нет.</p>';
  const totalUnreadMessages = unreadContactMessages + unreadAdminNotifications;
  const messageBadge = totalUnreadMessages > 0 ? ` <span class="admin-tab-badge" aria-label="Непрочитанных: ${totalUnreadMessages}">${totalUnreadMessages > 99 ? '99+' : totalUnreadMessages}</span>` : '';
  const qualityBadge = qualityQueueCount > 0 ? ` <span class="admin-tab-badge" aria-label="Ожидают проверки: ${qualityQueueCount}">${qualityQueueCount > 99 ? '99+' : qualityQueueCount}</span>` : '';
  const qualityMarkup = qualityQueue.length ? `<div class="quality-queue">${qualityQueue.map((article) => {
    const classification = article.classification || {};
    const categoryReviewOptions = categories.map((category) => optionMarkup(category, category, article.category)).join('');
    const importanceOptions = [1, 2, 3, 4, 5].map((level) => optionMarkup(String(level), `${level} — ${['низкая', 'обычная', 'заметная', 'важная', 'критическая'][level - 1]}`, String(article.importanceLevel || 1))).join('');
    const articleTitle = escapeHtml(article.titleRu || article.titleFi || 'Без заголовка');
    const articleHeading = article.publicationStatus === 'published'
      ? `<a href="/news/${encodeURIComponent(article.slug)}">${articleTitle}</a>`
      : articleTitle;
    return `<article class="quality-card">
      <header><div><span class="quality-status">Нужна ручная проверка</span><h3>${articleHeading}</h3><p class="summary">${escapeHtml(article.sourceName)} · ${escapeHtml(formatDate(article.publishedAt))}${article.publicationStatus === 'draft' ? ' · скрытый черновик' : ''}</p></div><strong class="quality-score">${Math.round(Number(article.qualityConfidence || 0) * 100)}%</strong></header>
      <div class="quality-explanation"><p><strong>Почему статья попала в очередь:</strong> ${escapeHtml(article.qualityReason || classification.qualityReason || 'Автоматическая проверка не завершена.')}</p><p><strong>Решение классификатора:</strong> ${escapeHtml(classification.explanation || 'Подробное объяснение отсутствует.')}</p><p><strong>Важность:</strong> ${escapeHtml(article.importanceReason || classification.importanceReason || '')}</p></div>
      <form class="quality-review-form" action="/admin/quality/${article.id}" method="post">
        <label>Категория<select name="category" required>${categoryReviewOptions}</select></label>
        <label>Важность 1–5<select name="importance_level" required>${importanceOptions}</select></label>
        <label class="quality-note">Комментарий редактора<textarea name="note" maxlength="1000" placeholder="Необязательно: почему решение изменено"></textarea></label>
        <p class="field-hint">${article.qualityPublishOnApproval ? 'После одобрения статья будет опубликована.' : 'Одобрение качества не публикует редакционный черновик автоматически.'}</p>
        <div class="admin-actions"><button name="decision" value="approve" type="submit">${article.qualityPublishOnApproval ? '✓ Одобрить и опубликовать' : '✓ Одобрить качество'}</button><button class="reject" name="decision" value="reject" type="submit">Отклонить и скрыть</button></div>
      </form>
    </article>`;
  }).join('')}</div>` : '<div class="empty-state">Очередь пуста: сомнительных статей нет.</div>';
  const tabNav = `<nav class="admin-tabs" aria-label="Разделы админ-панели">${[['stats', '📊 Статистика'], ['users', '👥 Пользователи'], ['bot-stats', '🤖 Статистика бота'], ['telegram-delivery', '📨 Рассылки Telegram'], ['sources', '📡 Источники'], ['articles', '📰 Статьи'], ['comments', '💬 Комментарии'], ['quality', `✅ Качество${qualityBadge}`], ['taxonomy', '🗂 Справочники'], ['telegram-channel', '📣 Общий Telegram'], ['notifications', '🔔 Уведомления'], ['messages', `✉️ Сообщения${messageBadge}`], ['duplicates', '🔎 Повторы'], ['audit', '🛡 Журнал']].map(([name, label]) => `<a class="${activeTab === name ? 'active' : ''}" href="/admin?tab=${name}">${label}</a>`).join('')}</nav>`;
  const content = `<div class="admin-wrap">
    <header class="admin-hero"><div><p class="eyebrow">Закрытая зона</p><h1 class="page-heading">Редакция и модерация</h1></div><div class="admin-account"><p>Вошли как <strong>${escapeHtml(currentAccount.displayName || currentAccount.username)}</strong> · ${escapeHtml(currentAccount.role)} · ${escapeHtml(currentAccount.authMethod || 'basic')}</p><form action="/admin/logout" method="post"><button type="submit">Выйти</button></form></div></header>
    ${notices}${tabNav}${activeTab === 'articles' ? `${translationProviderPanel}${rssRefreshPanel}${cleanupPanel}` : ''}
    ${tabPanel('stats', 'Статистика', `${monthlyVisitorMarkup}<section class="admin-panel admin-panel--wide"><h2>Подробная статистика статей</h2><p class="summary">Читатели здесь — только открывавшие статьи; посещения главной и разделов показаны в месячных итогах выше. Один читатель учитывается заново каждый день. Повторные чтения одной статьи в тот же день объединяются. Подробные записи доступны в пределах срока хранения.</p>${statisticsFilter}<dl class="admin-stats"><div class="stat-card"><dt>Всего статей</dt><dd>${statistics.articleCount}</dd></div><div class="stat-card"><dt>Статей за период</dt><dd>${statistics.report.articles}</dd></div><div class="stat-card"><dt>Дневные читатели статей (сумма)</dt><dd>${statistics.report.visitors}</dd></div><div class="stat-card"><dt>Чтения статей за период</dt><dd>${statistics.report.articleViews}</dd></div><div class="stat-card"><dt>Комментарии</dt><dd>${statistics.report.comments}</dd></div><div class="stat-card"><dt>Реакции</dt><dd>${statistics.report.reactions}</dd></div><div class="stat-card"><dt>Повторы</dt><dd>${statistics.report.duplicates}</dd></div><div class="stat-card"><dt>На модерации</dt><dd>${statistics.pendingComments}</dd></div></dl><div class="admin-table-scroll"><table class="admin-table"><thead><tr><th>Дата</th><th>Статьи</th><th>Читатели</th><th>Чтения</th><th>Комментарии</th><th>Реакции</th><th>Повторы</th></tr></thead><tbody>${dailyRows}</tbody></table></div></section><div class="admin-grid"><section class="admin-panel"><h2>Топ читаемых за период</h2>${top(statistics.topRead, 'Просмотров за период пока нет.')}</section><section class="admin-panel"><h2>Топ комментируемых за период</h2>${top(statistics.topCommented, 'Одобренных комментариев за период пока нет.')}</section></div>${operationalMarkup}`)}
    ${tabPanel('users', 'Пользователи', usersMarkup)}
    ${tabPanel('bot-stats', 'Статистика бота', botStatisticsMarkup)}
    ${tabPanel('telegram-delivery', 'Рассылки Telegram', telegramDeliveryMarkup)}
    ${tabPanel('sources', 'Источники', newsSourcesMarkup)}
    ${tabPanel('articles', 'Статьи', `<div class="admin-grid"><section class="admin-panel"><h2>Импортировать по ссылке</h2>${importProviderConfigured ? '<p class="summary">Страница будет безопасно загружена, проверена на повтор, переведена и сохранена как черновик.</p><form class="admin-form" action="/admin/import" method="post"><label for="import-url">Внешний HTTPS-адрес</label><input id="import-url" name="url" type="url" inputmode="url" placeholder="https://example.com/news" required><button type="submit">Создать черновик</button></form>' : '<p class="summary">Импорт недоступен: настройте провайдер пересказа.</p>'}</section><section class="admin-panel"><h2>Новая ручная новость</h2><form class="admin-form" action="/admin/articles" method="post"><label for="new-title">Заголовок</label><input id="new-title" name="title" maxlength="300" required><label for="new-text">Текст</label><textarea id="new-text" name="text" maxlength="20000" required></textarea><label for="new-category">Категория</label><select id="new-category" name="category" required><option value="">Выберите категорию</option>${categoryOptions}</select><label for="new-status">Редакционная метка</label><select id="new-status" name="editorial_status">${optionMarkup('normal', 'Обычная', 'normal')}${optionMarkup('important', 'Важная', 'normal')}${optionMarkup('urgent', 'Срочная', 'normal')}</select><label for="new-pinned">Показывать в главных до</label><input id="new-pinned" name="pinned_until" type="datetime-local"><label for="new-scheduled">Опубликовать позже</label><input id="new-scheduled" name="scheduled_publish_at" type="datetime-local"><p class="field-hint">Если дата не указана, новость появится сразу.</p><button type="submit">Опубликовать или запланировать</button></form></section></div><h2 class="section-heading">Редактирование статей</h2><form class="admin-search" action="/admin" method="get"><input type="hidden" name="tab" value="articles"><label for="article-search">Поиск по заголовку</label><input id="article-search" name="q" type="search" value="${escapeHtml(query)}"><button type="submit">Найти</button></form><section class="admin-list">${articleForms}</section>`)}
    ${tabPanel('comments', 'Комментарии', `<h2 class="section-heading">Модерация и редактирование комментариев</h2><section class="admin-list">${commentMarkup}</section>`)}
    ${tabPanel('quality', 'Контроль качества', `<section class="admin-panel admin-panel--wide"><div class="admin-panel-heading"><div><h2>Очередь контроля качества</h2><p class="summary">Автоматическая оценка объясняет причину сомнения. Только редактор может одобрить материал или скрыть его.</p></div><span class="quality-total">${qualityQueueCount} на проверке</span></div>${qualityMarkup}</section>`)}
    ${tabPanel('taxonomy', 'Справочники', renderTaxonomyManagement(taxonomy, canDelete, classificationCount))}
    ${tabPanel('telegram-channel', 'Общий Telegram', telegramChannelMarkup)}
    ${tabPanel('notifications', 'Уведомления', telegramNotificationsMarkup)}
    ${tabPanel('messages', 'Сообщения', `<section class="admin-panel admin-panel--wide"><h2>Системные уведомления</h2><p class="summary">Здесь появится предупреждение, если закончится баланс API или возникнет другая важная проблема.</p>${notificationMarkup}</section><section class="admin-panel admin-panel--wide"><h2>Сообщения от посетителей</h2><p class="summary">Сообщения сохраняются в SQLite и доступны редакции. Ответ можно отправить на e-mail через почтовый клиент.</p>${contactMarkup}</section>`)}
    ${tabPanel('duplicates', 'Повторы', `<section class="admin-panel admin-panel--wide"><h2>Журнал похожих новостей</h2><p class="summary">Автоматически пропущенный материал можно проверить и опубликовать вручную.</p>${duplicateMarkup}</section>`)}
    ${tabPanel('audit', 'Журнал', `<section class="admin-panel admin-panel--wide"><h2>Журнал действий редакторов</h2><p class="summary">Хранятся имя учётной записи, действие, объект и время.</p>${auditMarkup}</section>`)}
  </div>`;
  return documentPage({ title: 'Редакция и модерация — Финские Новости', description: 'Закрытая страница редакции и модерации.', canonicalPath: '/admin', siteUrl, robots: 'noindex', content });
}

function renderAboutPage({ siteUrl }) {
  const content = `<article class="info-page">
    <section class="info-hero">
      <div><p class="eyebrow">О проекте</p><h1 class="page-heading">Новости Финляндии — понятно и с уважением к источникам</h1><p class="page-intro">Следите за событиями Финляндии на русском языке и всегда переходите к первоисточнику, когда нужен полный контекст.</p></div>
      <div class="info-hero-mark" aria-hidden="true">${brandMark}</div>
    </section>
    <div class="info-grid">
      <section class="info-card"><span class="info-card-icon">🇫🇮</span><h2>Что мы публикуем</h2><p>Мы отслеживаем открытые ленты финских СМИ, проверяем доступный полный текст и готовим самостоятельные русскоязычные публикации. У каждой новости указаны дата, категория, источник и постоянная ссылка на оригинал.</p></section>
      <section class="info-card"><span class="info-card-icon">✨</span><h2>Как используется ИИ</h2><p>ИИ помогает структурировать подтверждённые факты и объяснить контекст простым языком. Он не должен добавлять сведения, которых нет в источнике: сомнительные и шаблонные материалы автоматически откладываются для проверки.</p></section>
      <section class="info-card"><span class="info-card-icon">📝</span><h2>Редакционный стандарт</h2><p>Публикация отвечает на вопросы «что произошло, где, когда и кого касается», содержит блок «Почему это важно?» и честно отмечает, если источник не сообщает дополнительных последствий. Ошибки исправляются с указанием даты обновления.</p></section>
      <section class="info-card"><span class="info-card-icon">💬</span><h2>Комментарии</h2><p>Комментарий сначала попадает на премодерацию. После одобрения редакцией его имя и текст становятся видны на странице соответствующей новости.</p></section>
      <section class="info-card" id="privacy"><span class="info-card-icon">🛡️</span><h2>Конфиденциальность</h2><p>Сайт учитывает просмотры и реакции с помощью анонимного дневного идентификатора. IP-адреса и User-Agent не сохраняются в открытом виде.</p></section>
    </div>
    <aside class="info-note"><strong>Главный принцип:</strong> мы добавляем понятную структуру и контекст, но не подменяем первоисточник. Если полный текст недоступен или данных недостаточно, материал не считается готовым к автоматической публикации.</aside>
  </article>`;
  return documentPage({ title: 'О проекте и конфиденциальность — Финские Новости', description: 'Как «Финские Новости» публикуют русскоязычные пересказы новостей Финляндии.', canonicalPath: '/about', siteUrl, content });
}

function renderPrivacyPage({ siteUrl }) {
  const content = `<article class="legal-page">
    <header class="legal-hero"><p class="eyebrow">Правовая информация</p><h1>Политика конфиденциальности</h1><p>Как сервис «Финские Новости» получает, использует и защищает данные пользователей.</p><small>Последнее обновление: 12 августа 2026 года</small></header>
    <nav class="legal-summary" aria-label="Содержание"><strong>Кратко</strong><a href="#privacy-data">Какие данные собираются</a><a href="#privacy-use">Как они используются</a><a href="#privacy-sharing">Передача данных</a><a href="#privacy-rights">Ваши права</a></nav>
    <div class="legal-content">
      <section><h2>1. О сервисе</h2><p>«Финские Новости» (Finskie Novosti) — русскоязычный информационный сервис о Финляндии. Эта политика относится к сайту <a href="${escapeHtml(siteUrl)}">${escapeHtml(siteUrl)}</a>, личному кабинету и связанному Telegram-боту. По вопросам конфиденциальности можно обратиться через <a href="/contact">форму связи</a>.</p></section>
      <section id="privacy-data"><h2>2. Какие данные мы получаем</h2><p>При входе через Google сервис получает только данные, необходимые для идентификации аккаунта: уникальный идентификатор Google, адрес электронной почты и отображаемое имя. Пароль Google сервису не передаётся и не хранится.</p><p>Если вы подключаете Telegram, сохраняются идентификатор связанного Telegram-чата, дата подключения и выбранные настройки рассылки: темы, источники, регионы, частота, время и тихие часы. Для персонального помощника пользователь может добровольно указать город, жизненную ситуацию, наличие детей, тип жилья, транспорт, интересы, выбранные продуктовые сети и специальные режимы. Геопозиция, отправленная команде поиска магазинов или HSL, используется для ответа на текущий запрос и в профиле не сохраняется. Также могут храниться выбранная для разговора статья, черновик комментария, сохранённые статьи, отслеживаемые темы, созданные напоминания и сообщения редакции об ошибках.</p><p>Для собственной статистики просмотры публичных страниц учитываются с помощью необратимого дневного идентификатора; исходный IP-адрес и User-Agent в аналитической записи не сохраняются. Только после согласия посетителя сайт может передавать Google Analytics сведения о посещении страниц и технические данные браузера и устройства, а Infolinks — данные для показа и измерения контекстной рекламы. Infolinks и его партнёры могут использовать cookies и похожие технологии для такой работы. Данные обрабатываются Google и Infolinks по их условиям и настройкам конфиденциальности. Вы можете изменить или отозвать выбор внизу сайта в разделе «Настройки конфиденциальности». Сообщение через форму связи содержит имя, email и текст, которые вы вводите самостоятельно.</p></section>
      <section id="privacy-use"><h2>3. Для чего используются данные</h2><ul><li>для входа и поддержания защищённой сессии;</li><li>для сохранения настроек личного кабинета;</li><li>для подключения Telegram и доставки выбранных материалов;</li><li>для предотвращения злоупотреблений, диагностики и агрегированной статистики;</li><li>для ответа на обращения пользователей.</li></ul><p>Данные Google используются исключительно для предоставления этих функций и в соответствии с настройками пользователя.</p></section>
      <section id="privacy-sharing"><h2>4. Передача и внешние сервисы</h2><p>Мы не продаём персональные данные. Они могут технически обрабатываться поставщиками, необходимыми для работы сервиса: Google — для авторизации и, после отдельного согласия, статистики посещений; Infolinks — для контекстной рекламы и её измерения после отдельного согласия; Telegram — для доставки сообщений; Digitransit/HSL — для запросов расписания транспорта; OpenAI — для ответов новостного помощника и распознавания голосовых вопросов; а также инфраструктурным хостингом. В запросы расписания HSL не добавляются данные Google-аккаунта. Помощнику передаются вопрос, добровольно заполненный профиль и тексты выбранных опубликованных материалов.</p><p>Данные могут быть раскрыты, если это необходимо для исполнения обязательного требования закона или защиты безопасности сервиса и пользователей.</p></section>
      <section><h2>5. Хранение и безопасность</h2><p>Сессионные токены хранятся только в виде хеша и имеют ограниченный срок действия. Настройки аккаунта и Telegram-связка хранятся, пока они нужны для работы выбранных функций. Анонимная аналитика хранится ограниченный период, установленный настройками сервера. Применяются разумные технические и организационные меры защиты, однако ни один интернет-сервис не может гарантировать абсолютную безопасность.</p></section>
      <section id="privacy-rights"><h2>6. Ваши права и удаление данных</h2><p>Вы можете изменить или отключить рассылку в личном кабинете. Вы также можете запросить доступ, исправление или удаление связанных с аккаунтом данных через <a href="/contact">форму связи</a>, указав email Google-аккаунта. Перед выполнением запроса может потребоваться подтверждение личности.</p></section>
      <section><h2>7. Изменения политики</h2><p>Политика может обновляться при изменении функций или требований. Актуальная версия всегда публикуется на этой странице с датой обновления.</p></section>
    </div>
  </article>`;
  return documentPage({ title: 'Политика конфиденциальности — Финские Новости', description: 'Политика конфиденциальности сервиса «Финские Новости»: Google-вход, Telegram, аналитика и права пользователей.', canonicalPath: '/privacy', siteUrl, content });
}

function renderTermsPage({ siteUrl }) {
  const content = `<article class="legal-page">
    <header class="legal-hero"><p class="eyebrow">Правовая информация</p><h1>Условия использования</h1><p>Правила использования сайта, личного кабинета и Telegram-бота «Финские Новости».</p><small>Последнее обновление: 12 августа 2026 года</small></header>
    <div class="legal-content">
      <section><h2>1. Принятие условий</h2><p>Используя сайт ${escapeHtml(siteUrl)}, личный кабинет или Telegram-бот, вы соглашаетесь с настоящими условиями и <a href="/privacy">Политикой конфиденциальности</a>. Если вы не согласны, прекратите использование сервиса.</p></section>
      <section><h2>2. Назначение сервиса</h2><p>Сервис публикует краткие русскоязычные пересказы новостей, ссылки на первоисточники, редакционные материалы, пользовательские комментарии и вспомогательные функции, включая персональную Telegram-ленту, новостного помощника и расписание HSL. Ответы помощника носят информационный характер: возможное влияние и прогнозы могут быть неполными и не являются юридической, медицинской или финансовой консультацией.</p></section>
      <section><h2>3. Информационный характер</h2><p>Материалы предоставляются для общего информирования и могут содержать задержки, неточности или ошибки автоматического пересказа. Они не являются юридической, медицинской, финансовой или иной профессиональной консультацией. Для полного контекста следует обращаться к указанному первоисточнику.</p><p>Расписание транспорта поступает из Digitransit/HSL и может меняться в реальном времени. Перед поездкой проверяйте критически важную информацию в официальных сервисах HSL.</p><p>Акции, цены и доступность товаров определяются магазинами и могут зависеть от выбранного филиала, карты лояльности или приложения. Перед покупкой проверяйте условия на официальной странице магазина.</p></section>
      <section><h2>4. Аккаунт и безопасность</h2><p>Вход выполняется через Google. Пользователь отвечает за безопасность своего Google- и Telegram-аккаунта и за действия, совершённые через них. Запрещено пытаться получить доступ к чужому аккаунту, обходить ограничения, нарушать работу сервиса или использовать автоматизированные запросы, создающие чрезмерную нагрузку.</p></section>
      <section><h2>5. Комментарии и пользовательский контент</h2><p>Запрещены незаконные материалы, угрозы, травля, спам, публикация чужих персональных данных и нарушение авторских прав. Комментарии проходят модерацию и могут быть отклонены или удалены. Отправляя комментарий, пользователь разрешает показать введённые имя и текст на соответствующей странице новости.</p></section>
      <section><h2>6. Интеллектуальная собственность</h2><p>Права на оригинальные новости, изображения и товарные знаки принадлежат соответствующим владельцам. Ссылки и обозначения источников не означают партнёрство или одобрение проекта этими организациями. Дизайн и собственные редакционные материалы сервиса защищены применимым законодательством.</p></section>
      <section><h2>7. Доступность и ответственность</h2><p>Сервис предоставляется «как есть» и может временно изменяться или быть недоступен. В пределах, допускаемых законом, оператор не отвечает за решения, принятые исключительно на основании опубликованного пересказа, за действия сторонних сервисов или за косвенные убытки.</p></section>
      <section><h2>8. Изменения и прекращение доступа</h2><p>Функции и условия могут обновляться. Дата актуальной редакции указана в начале страницы. Доступ пользователя может быть ограничен при нарушении условий, угрозе безопасности или обязательном требовании закона.</p></section>
      <section><h2>9. Контакты</h2><p>Вопросы об условиях можно направить через <a href="/contact">форму связи</a>.</p></section>
    </div>
  </article>`;
  return documentPage({ title: 'Условия использования — Финские Новости', description: 'Условия использования сайта, личного кабинета и Telegram-бота «Финские Новости».', canonicalPath: '/terms', siteUrl, content });
}

function renderTelegramInfoPage({ siteUrl }) {
  const content = `<article class="telegram-page">
    <section class="telegram-hero">
      <div class="telegram-hero-copy">
        <p class="eyebrow">Персональная рассылка</p>
        <h1>Новости, транспорт и полезные предложения — в одном Telegram-боте</h1>
        <p>Получайте персональную ленту новостей Финляндии, спрашивайте о влиянии событий, смотрите отправления HSL и находите акции продуктовых магазинов рядом. Вы сами выбираете, что и когда присылать.</p>
        <div class="telegram-hero-actions"><a class="telegram-primary-button" href="/account">Настроить мою ленту</a><a class="telegram-secondary-button" href="https://t.me/finskienovosti" rel="noopener noreferrer" target="_blank">Открыть общий канал</a></div>
        <p class="telegram-free-note">✓ Бесплатно &nbsp; ✓ Можно отключить в любой момент &nbsp; ✓ Без установки отдельного приложения</p>
      </div>
      <div class="telegram-phone" aria-label="Пример сообщения">
        <div class="telegram-phone-head"><span>✈</span><strong>Финские Новости</strong></div>
        <div class="telegram-message-preview"><b>📰 Главное сегодня</b><p>Короткая персональная подборка свежих новостей с понятными объяснениями и ссылками на статьи.</p><span>🤖 /today · /forme</span><a href="/account">Настроить бота →</a></div>
      </div>
    </section>

    <section class="telegram-benefits" aria-labelledby="telegram-commands-title">
      <div class="section-head"><div><p class="eyebrow">Основное меню</p><h2 id="telegram-commands-title">Шесть понятных команд</h2><p>Нажмите кнопку «Меню» в Telegram и выберите нужное действие.</p></div></div>
      <div class="telegram-benefit-grid">
        <article><span>📰</span><h3>/today</h3><p>Главные свежие новости сегодня. Бот сразу показывает, что начал собирать подборку.</p></article>
        <article><span>🎯</span><h3>/forme</h3><p>События, которые могут быть важны лично вам с учётом города и интересов.</p></article>
        <article><span>🚌</span><h3>/hsl</h3><p>Ближайшие отправления по номеру остановки или вашей геопозиции.</p></article>
        <article><span>🛒</span><h3>/offers</h3><p>Официальные акции выбранных продуктовых сетей и магазины рядом.</p></article>
        <article><span>⚙️</span><h3>/settings</h3><p>Быстрый переход в личный кабинет для изменения рассылки.</p></article>
        <article><span>❓</span><h3>/help</h3><p>Краткая инструкция по возможностям и командам бота.</p></article>
      </div>
    </section>

    <section class="telegram-hsl" aria-labelledby="telegram-hsl-title">
      <div class="telegram-hsl-brand"><img src="/assets/hsl-logo.png" alt="Логотип HSL"><span>HSL</span></div>
      <div class="telegram-hsl-copy"><p class="eyebrow">Новая функция бота</p><h2 id="telegram-hsl-title">Расписание транспорта HSL прямо в Telegram</h2><p>Не нужно отдельно искать остановку в браузере. Откройте в боте команду <strong>/hsl</strong> и получите ближайшие отправления с отметкой времени в реальном времени.</p><div class="telegram-hsl-methods"><span>⌨️ Номер остановки</span><span>📍 Геопозиция</span></div><small>Расписание предоставляется на основе данных Digitransit/HSL.</small></div>
      <a class="telegram-hsl-button" href="/account">Подключить бота →</a>
    </section>

    <section class="telegram-hsl" aria-labelledby="telegram-assistant-title">
      <div class="telegram-hsl-brand"><span>🤖</span></div>
      <div class="telegram-hsl-copy"><p class="eyebrow">Персональный помощник</p><h2 id="telegram-assistant-title">Обсуждайте новости с ботом</h2><p>Спросите, какие новости сегодня важны, как событие может затронуть вас или цены, попросите объяснить статью простыми словами либо сравнить источники. Под каждой персональной новостью доступны кнопки «Объяснить», «Задать вопрос», «Комментировать» и «Сохранить».</p><div class="telegram-hsl-methods"><span>💬 Вопросы текстом и голосом</span><span>👤 Ответы с учётом профиля</span><span>✍️ Комментарии с модерацией</span></div><small>Бот отделяет подтверждённые факты от возможного влияния и показывает использованные статьи.</small></div>
      <a class="telegram-hsl-button" href="/account#assistant-profile">Настроить помощника →</a>
    </section>

    <section class="telegram-hsl" aria-labelledby="telegram-offers-title">
      <div class="telegram-hsl-brand"><span>🛒</span></div>
      <div class="telegram-hsl-copy"><p class="eyebrow">Акции рядом</p><h2 id="telegram-offers-title">Предложения продуктовых магазинов</h2><p>Команда <strong>/offers</strong> открывает актуальные официальные предложения Lidl, Prisma, S-market, Alepa, K-Market, K-Supermarket и K-Citymarket. Укажите город или отправьте геопозицию, чтобы найти магазины рядом.</p><div class="telegram-hsl-methods"><span>📍 По городу или геопозиции</span><span>🏪 Выбор любимых сетей</span><span>📅 Еженедельная подборка</span></div><small>Цены зависят от магазина. Персональные купоны Lidl Plus и Plussa остаются в официальных приложениях сетей.</small></div>
      <a class="telegram-hsl-button" href="/account#assistant-profile">Выбрать магазины →</a>
    </section>

    <section class="telegram-benefits" aria-labelledby="telegram-benefits-title">
      <div class="section-head"><h2 id="telegram-benefits-title">Почему это удобно</h2></div>
      <div class="telegram-benefit-grid">
        <article><span>🎯</span><h3>Только ваши темы</h3><p>Политика, работа, экономика, иммиграция, образование или другие интересующие разделы.</p></article>
        <article><span>🗞️</span><h3>Выбор источников</h3><p>Получайте материалы только от YLE, Helsingin Sanomat, Iltalehti или других выбранных СМИ.</p></article>
        <article><span>🕒</span><h3>Удобный ритм</h3><p>Сразу после публикации или одной ежедневной подборкой. Ночью работает режим «Не беспокоить».</p></article>
        <article><span>🔗</span><h3>Полный контекст</h3><p>В каждом сообщении есть заголовок, краткий пересказ и постоянная ссылка на страницу новости.</p></article>
        <article><span>🇫🇮</span><h3>Финский каждый день</h3><p>Три новых слова, повторение вчерашних слов и полезная фраза. Можно выбрать уровни A1–A2, B1–B2 и C1–C2.</p></article>
        <article><span>🎉</span><h3>Праздники и дни флага</h3><p>Отдельные уведомления о праздниках Финляндии и официальных днях поднятия флага.</p></article>
      </div>
    </section>

    <section class="telegram-how" aria-labelledby="telegram-how-title">
      <div><p class="eyebrow">Три простых шага</p><h2 id="telegram-how-title">Настройка занимает пару минут</h2><p><strong>Имя канала вводить не нужно.</strong> Технические коды тоже не понадобятся — сайт сам откроет правильного бота.</p></div>
      <ol>
        <li><span>1</span><div><strong>Войдите через Google</strong><p>Откройте личный кабинет и войдите своим Google-аккаунтом.</p></div></li>
        <li><span>2</span><div><strong>Подключите Telegram</strong><p>Нажмите «Подключить Telegram». Откроется бот проекта — в Telegram останется нажать «Запустить».</p></div></li>
        <li><span>3</span><div><strong>Выберите нужные функции</strong><p>Отметьте темы и источники новостей, частоту, тихие часы, уровни финского и любимые магазины. Включите рассылку и нажмите «Сохранить настройки».</p></div></li>
      </ol>
    </section>

    <section class="telegram-controls">
      <div><p class="eyebrow">Всё под вашим контролем</p><h2>Настройки можно менять когда угодно</h2><p>В личном кабинете можно изменить темы, источники, регионы, важность, количество сообщений, время доставки и ночную паузу. Там же настраиваются личный профиль, слово дня и магазины. Рассылку можно приостановить или полностью отключить.</p></div>
      <a class="telegram-primary-button" href="/account">Перейти в личный кабинет →</a>
    </section>
  </article>`;
  return documentPage({
    title: 'Персональные новости в Telegram — Финские Новости',
    description: 'Персональный Telegram-бот: новости Финляндии, помощник по статьям, HSL, акции магазинов, слово дня и гибкие настройки рассылки.',
    canonicalPath: '/telegram',
    siteUrl,
    content,
  });
}

function renderContactPage({ siteUrl, status = '', formToken = '' }) {
  const messages = {
    sent: '<p class="form-message form-message--success" role="status">Сообщение отправлено в редакцию.</p>',
    invalid: '<p class="form-message form-message--error" role="alert">Проверьте заполнение всех полей.</p>',
    'too-many-links': '<p class="form-message form-message--error" role="alert">В сообщении слишком много ссылок.</p>',
    'rate-limited': '<p class="form-message form-message--error" role="alert">Слишком много обращений. Попробуйте снова немного позже.</p>',
  };
  const message = messages[status] || '';
  const content = `<article class="contact-page">
    <section class="page-top"><p class="eyebrow">Обратная связь</p><h1 class="page-heading">Связаться с редакцией</h1><p class="page-intro">Расскажите о новости, предложите сотрудничество или сообщите, что можно улучшить.</p></section>
    <div class="contact-layout">
      <form class="contact-form contact-form--page" action="/contact" method="post">
        ${message}
        <input type="hidden" name="form_token" value="${escapeHtml(formToken)}">
        <label class="honeypot" aria-hidden="true">Ваш сайт<input name="website" tabindex="-1" autocomplete="off"></label>
        <label>Ваше имя<input name="name" maxlength="80" autocomplete="name" placeholder="Иван Иванов" required></label>
        <label>E-mail для ответа<input name="email" type="email" maxlength="254" autocomplete="email" placeholder="ivan@example.com" required></label>
        <label>Сообщение<textarea name="body" maxlength="3000" placeholder="Ваше сообщение…" required></textarea></label>
        <button type="submit">✈ Отправить сообщение</button>
      </form>
      <aside class="contact-aside"><p class="eyebrow">Как это работает</p><h2>Сообщение попадёт прямо в редакцию</h2><p>Мы сохраняем обращение в защищённом разделе админ-панели. E-mail нужен только для ответа.</p><a href="/about#privacy">О конфиденциальности →</a></aside>
    </div>
  </article>`;
  return documentPage({ title: 'Контакты — Финские Новости', description: 'Свяжитесь с редакцией Финских Новостей.', canonicalPath: '/contact', siteUrl, content });
}

function renderAccountPage({
  siteUrl,
  user,
  subscription,
  assistantProfile = {},
  categories = defaultCategories,
  sources = [],
  taxonomy = { tags: [], regions: [], audiences: [] },
  telegramLink = null,
  botProfile = null,
  message = '',
  telegramLinkCode = '',
}) {
  const selectedCategories = Array.isArray(subscription.categories) ? subscription.categories : [];
  const assistantInterests = Array.isArray(assistantProfile.interests) ? assistantProfile.interests.join(', ') : '';
  const assistantModes = new Set(Array.isArray(assistantProfile.modes) ? assistantProfile.modes : []);
  const groceryChains = new Set(Array.isArray(assistantProfile.groceryChains) && assistantProfile.groceryChains.length
    ? assistantProfile.groceryChains : ['lidl', 'prisma', 'smarket', 'alepa', 'kmarket', 'ksupermarket', 'kcitymarket']);
  const selectedSources = Array.isArray(subscription.sourceIds) ? subscription.sourceIds : [];
  const selectedContentTypes = Array.isArray(subscription.contentTypes) ? subscription.contentTypes : ['news'];
  const selectedWordLevels = new Set(Array.isArray(subscription.wordLevels) && subscription.wordLevels.length
    ? subscription.wordLevels
    : [['A1-A2', 'B1-B2', 'C1-C2'].includes(subscription.wordLevel) ? subscription.wordLevel : 'A1-A2']);
  const selectedExcludedCategories = Array.isArray(subscription.excludedCategories) ? subscription.excludedCategories : [];
  const selectedTagIds = new Set((subscription.tagIds || []).map(String));
  const selectedRegions = new Set(subscription.regionCodes || []);
  const selectedAudiences = new Set(subscription.audienceCodes || []);
  const selectedDeliveryWeekdays = new Set(subscription.deliveryWeekdays || ['1', '2', '3', '4', '5', '6', '0']);
  const selectedQuietWeekdays = new Set(subscription.quietWeekdays || ['1', '2', '3', '4', '5', '6', '0']);
  const categoryOptions = categories.map((category) => `<label class="account-choice"><input type="checkbox" name="categories" value="${escapeHtml(category)}"${selectedCategories.includes(category) ? ' checked' : ''}><span>${escapeHtml(category)}</span></label>`).join('');
  const sourceOptions = sources.map((source) => `<label class="account-choice"><input type="checkbox" name="source_ids" value="${escapeHtml(source.sourceId)}"${selectedSources.includes(source.sourceId) ? ' checked' : ''}><span>${escapeHtml(source.sourceName || source.sourceId)}</span></label>`).join('');
  const excludedCategoryOptions = categories.map((category) => `<label class="account-choice"><input type="checkbox" name="excluded_categories" value="${escapeHtml(category)}"${selectedExcludedCategories.includes(category) ? ' checked' : ''}><span>${escapeHtml(category)}</span></label>`).join('');
  const tagOptions = (taxonomy.tags || []).filter((tag) => tag.isVisible).map((tag) => `<label class="account-choice"><input type="checkbox" name="tag_ids" value="${tag.id}"${selectedTagIds.has(String(tag.id)) ? ' checked' : ''}><span>#${escapeHtml(tag.name)}</span></label>`).join('');
  const regionOptions = (taxonomy.regions || []).filter((region) => region.isVisible).map((region) => `<label class="account-choice"><input type="checkbox" name="region_codes" value="${escapeHtml(region.code)}"${selectedRegions.has(region.code) ? ' checked' : ''}><span>${escapeHtml(region.name)}</span></label>`).join('');
  const audienceOptions = (taxonomy.audiences || []).filter((audience) => audience.isVisible && audience.code !== 'all').map((audience) => `<label class="account-choice"><input type="checkbox" name="audience_codes" value="${escapeHtml(audience.code)}"${selectedAudiences.has(audience.code) ? ' checked' : ''}><span>${escapeHtml(audience.name)}</span></label>`).join('');
  const weekdayLabels = [['1', 'Пн'], ['2', 'Вт'], ['3', 'Ср'], ['4', 'Чт'], ['5', 'Пт'], ['6', 'Сб'], ['0', 'Вс']];
  const weekdayOptions = (name, selected) => weekdayLabels.map(([value, label]) => `<label class="account-choice"><input type="checkbox" name="${name}" value="${value}"${selected.has(value) ? ' checked' : ''}><span>${label}</span></label>`).join('');
  const telegramConnected = Boolean(telegramLink?.telegramChatId);
  const telegramStatus = telegramConnected ? 'Подключён' : 'Не подключён';
  const botLabel = botProfile?.username ? `@${botProfile.username}` : 'бот проекта «Финские Новости»';
  const statusMessage = message ? `<p class="account-notice" role="status">${escapeHtml(message)}</p>` : '';
  const deliveryWarning = telegramConnected && !subscription.enabled
    ? '<p class="account-notice account-notice--error" role="alert">Telegram подключён, но рассылка выключена. Если вы блокировали бота, сначала разблокируйте его в Telegram. Затем включите переключатель «Получать новые публикации» и сохраните настройки.</p>'
    : '';
  let telegramSetup;
  if (telegramConnected) {
    telegramSetup = `<section class="account-card account-telegram-setup" id="telegram-setup"><div><p class="eyebrow">Telegram настроен</p><h2>✓ Бот связан с этим кабинетом</h2><p class="account-muted">Настройки онбординга и дальнейшие настройки сайта относятся к одному аккаунту. Можно сразу проверить доставку.</p></div><form method="post" action="/account/telegram/test" class="account-actions"><button class="account-button account-button--telegram" type="submit">✈ Проверить доставку</button></form></section>`;
  } else {
    const manualCommand = telegramLinkCode
      ? `<div class="account-callout account-link-code" role="status"><strong>Команда действует 15 минут</strong><code class="account-command">/start ${escapeHtml(telegramLinkCode)}</code><span>Откройте ${escapeHtml(botLabel)} на телефоне, отправьте эту команду одним сообщением и затем обновите страницу кабинета.</span></div>`
      : '';
    telegramSetup = `<section class="account-card account-telegram-setup" id="telegram-setup"><div><p class="eyebrow">Шаг 1 · подключение</p><h2>Свяжите Telegram с личным кабинетом</h2><p class="account-muted">Если вы уже прошли онбординг в боте, выбранные темы и настройки будут перенесены в этот Google-аккаунт. Telegram на компьютере не обязателен.</p></div><div class="account-connect-options"><div><strong>Telegram есть на этом устройстве</strong><p class="account-muted">Откроем ${escapeHtml(botLabel)} с безопасной ссылкой.</p><form method="post" action="/account/telegram/connect" class="account-actions"><button class="account-button account-button--telegram" type="submit">✈ Открыть и подключить бота</button></form></div><div><strong>Telegram только на телефоне</strong><p class="account-muted">Покажем одноразовую команду, которую можно отправить с телефона.</p><form method="post" action="/account/telegram/code" class="account-actions"><button class="account-button account-button--ghost" type="submit">Получить код для телефона</button></form></div></div>${manualCommand}</section>`;
  }
  const content = `<article class="account-page">
    <section class="account-hero">
      <div><p class="eyebrow">Личный кабинет</p><h1>Персональная Telegram-рассылка</h1><p>Здравствуйте, <strong>${escapeHtml(user.displayName || user.email)}</strong>. Настройте темы, частоту и количество новостей — бот пришлёт только выбранное.</p><a class="account-button account-hero-action" href="#telegram-setup">${telegramConnected ? 'Настроить Telegram' : 'Подключить Telegram'}</a></div>
      <span class="account-hero-icon" aria-hidden="true">✈</span>
    </section>
    ${statusMessage}
    ${deliveryWarning}
    ${telegramSetup}
    <dl class="account-stats">
      <div><dt>Telegram</dt><dd class="${telegramConnected ? 'is-connected' : ''}">${telegramStatus}</dd></div>
      <div><dt>Частота</dt><dd>${subscription.frequency === 'instant' ? 'Сразу' : 'Ежедневно'}</dd></div>
      <div><dt>Лимит</dt><dd>${subscription.maxPostsPerDay} в день</dd></div>
    </dl>
    <section class="account-card" id="assistant-profile">
      <div class="account-section-head"><div><p class="eyebrow">Персональный помощник</p><h2>Что учитывать в ответах бота</h2></div><span>AI</span></div>
      <p class="account-muted">Заполнять необязательно. Бот использует эти сведения только для выбора более полезных новостей и объяснения возможного влияния.</p>
      <form class="account-form" method="post" action="/account/assistant-profile">
        <div class="account-form-grid">
          <label class="account-field"><span>Город</span><input name="city" maxlength="80" value="${escapeHtml(assistantProfile.city || '')}" placeholder="Например, Эспоо"></label>
          <label class="account-field"><span>Ваша ситуация</span><select name="life_status"><option value="">Не указывать</option>${[['work','Работаю'],['study','Учусь'],['business','Предприниматель'],['jobseeker','Ищу работу'],['pension','Пенсионер']].map(([value,label]) => `<option value="${value}"${assistantProfile.lifeStatus === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
          <label class="account-field"><span>Жильё</span><select name="housing"><option value="">Не указывать</option><option value="rent"${assistantProfile.housing === 'rent' ? ' selected' : ''}>Арендую</option><option value="owner"${assistantProfile.housing === 'owner' ? ' selected' : ''}>Собственное жильё</option></select></label>
          <label class="account-field"><span>Основной транспорт</span><select name="transport"><option value="">Не указывать</option><option value="hsl"${assistantProfile.transport === 'hsl' ? ' selected' : ''}>HSL</option><option value="car"${assistantProfile.transport === 'car' ? ' selected' : ''}>Автомобиль</option><option value="bike"${assistantProfile.transport === 'bike' ? ' selected' : ''}>Велосипед/пешком</option></select></label>
        </div>
        <label class="account-toggle account-toggle--compact"><input type="checkbox" name="has_children"${assistantProfile.hasChildren ? ' checked' : ''}><span><strong>У меня есть дети</strong><small>Учитывать новости школ, детских услуг и семейных пособий</small></span></label>
        <fieldset class="account-fieldset"><legend>Специальные режимы помощника</legend><div class="account-choices">
          <label class="account-choice"><input type="checkbox" name="assistant_modes" value="family"${assistantModes.has('family') ? ' checked' : ''}><span>👨‍👩‍👧 Семья</span></label>
          <label class="account-choice"><input type="checkbox" name="assistant_modes" value="entrepreneur"${assistantModes.has('entrepreneur') ? ' checked' : ''}><span>💼 Предприниматель</span></label>
          <label class="account-choice"><input type="checkbox" name="assistant_modes" value="newcomer"${assistantModes.has('newcomer') ? ' checked' : ''}><span>🧭 Новый житель Финляндии</span></label>
        </div></fieldset>
        <label class="account-field"><span>Особые интересы через запятую</span><input name="interests" maxlength="500" value="${escapeHtml(assistantInterests)}" placeholder="Kela, налоги, иммиграция, образование"></label>
        <fieldset class="account-fieldset"><legend>🛒 Акции продуктовых магазинов</legend>
          <label class="account-toggle account-toggle--compact"><input type="checkbox" name="grocery_offers_enabled"${assistantProfile.groceryOffersEnabled ? ' checked' : ''}><span><strong>Присылать подборку акций раз в неделю</strong><small>Бот использует официальные страницы магазинов и ваш город.</small></span></label>
          <div class="account-choices">
            ${[['lidl','Lidl'],['prisma','Prisma'],['smarket','S-market'],['alepa','Alepa'],['kmarket','K-Market'],['ksupermarket','K-Supermarket'],['kcitymarket','K-Citymarket']].map(([value,label]) => `<label class="account-choice"><input type="checkbox" name="grocery_chains" value="${value}"${groceryChains.has(value) ? ' checked' : ''}><span>${label}</span></label>`).join('')}
          </div>
          <small class="account-muted">В Telegram также можно написать /offers или отправить геопозицию после этой команды, чтобы открыть магазины рядом.</small>
        </fieldset>
        <div class="account-actions"><button class="account-button" type="submit">Сохранить профиль помощника</button></div>
      </form>
    </section>
    <div class="account-layout">
      <section class="account-card account-card--settings">
        <div class="account-section-head"><div><p class="eyebrow">Настройки</p><h2>Ваша новостная лента</h2></div><span>01</span></div>
        <form class="account-form" method="post" action="/account/subscription">
          <label class="account-toggle"><input type="checkbox" name="enabled"${subscription.enabled ? ' checked' : ''}><span><strong>Включить рассылку</strong><small>Получать новые публикации в Telegram</small></span></label>
          <div class="account-form-grid">
            <label class="account-field"><span>Частота</span><select name="frequency"><option value="instant"${subscription.frequency === 'instant' ? ' selected' : ''}>Сразу после публикации</option><option value="daily"${subscription.frequency === 'daily' ? ' selected' : ''}>Ежедневная подборка</option></select></label>
            <label class="account-field"><span>Охват</span><select name="scope"><option value="finland"${subscription.scope === 'finland' ? ' selected' : ''}>Только Финляндия</option><option value="all"${subscription.scope === 'all' ? ' selected' : ''}>Финляндия и мир</option></select></label>
            <label class="account-field"><span>Какие статьи отправлять</span><select name="importance"><option value="all"${subscription.importance === 'all' ? ' selected' : ''}>Все выбранные новости</option><option value="important"${subscription.importance === 'important' ? ' selected' : ''}>Важные — уровень 4–5</option><option value="urgent"${subscription.importance === 'urgent' ? ' selected' : ''}>Срочные — уровень 5</option></select></label>
            <label class="account-field"><span>Дополнительный порог важности</span><select name="minimum_importance"><option value="1"${Number(subscription.minimumImportance || 1) === 1 ? ' selected' : ''}>1 — без дополнительного ограничения</option><option value="2"${Number(subscription.minimumImportance) === 2 ? ' selected' : ''}>2 — заметные и выше</option><option value="3"${Number(subscription.minimumImportance) === 3 ? ' selected' : ''}>3 — значимые и выше</option><option value="4"${Number(subscription.minimumImportance) === 4 ? ' selected' : ''}>4 — важные и срочные</option><option value="5"${Number(subscription.minimumImportance) === 5 ? ' selected' : ''}>5 — только критически срочные</option></select></label>
            <label class="account-field"><span>Страховочный лимит новостей</span><input name="max_posts_per_day" type="number" min="1" max="100" value="${subscription.maxPostsPerDay}"><small>Это верхняя защита. Бот сначала отбирает только самые важные и интересные новости.</small></label>
            <label class="account-field"><span>Время ежедневной подборки</span><input name="delivery_time" type="time" value="${escapeHtml(subscription.deliveryTimes?.[0] || '19:00')}"><small>Рекомендуем вечерний дайджест в 19:00.</small></label>
          </div>
          <div class="account-callout">
            <strong>Что означает важность 1–5</strong>
            <span><b>1–2</b> — обычные и локальные новости; <b>3</b> — заметные события; <b>4</b> — важные решения и события с широкими последствиями; <b>5</b> — срочные события, безопасность и немедленные изменения.</span>
            <span>Режим «Важные» пропускает уровни 4–5, «Срочные» — только уровень 5. Дополнительный порог позволяет сделать фильтр ещё строже.</span>
          </div>
          <fieldset class="account-fieldset"><legend>Темы</legend><div class="account-choices">${categoryOptions || '<span class="account-muted">Нет доступных категорий.</span>'}</div></fieldset>
          <details class="account-advanced"><summary>Расширенные фильтры</summary>
            <fieldset class="account-fieldset"><legend>Не присылать темы</legend><div class="account-choices">${excludedCategoryOptions}</div></fieldset>
            <fieldset class="account-fieldset"><legend>Теги</legend><div class="account-choices">${tagOptions || '<span class="account-muted">Теги появятся после классификации статей.</span>'}</div></fieldset>
            <fieldset class="account-fieldset"><legend>География</legend><div class="account-choices">${regionOptions}</div></fieldset>
            <fieldset class="account-fieldset"><legend>Для кого</legend><div class="account-choices">${audienceOptions}</div></fieldset>
          </details>
          <fieldset class="account-fieldset"><legend>Источники новостей</legend><div class="account-choices">${sourceOptions || '<span class="account-muted">Источники появятся после обновления новостей.</span>'}</div><small class="account-muted">Если ничего не выбрано, будут использоваться все источники.</small></fieldset>
          <fieldset class="account-fieldset"><legend>Дни доставки</legend><div class="account-choices">${weekdayOptions('delivery_weekdays', selectedDeliveryWeekdays)}</div></fieldset>
          <fieldset class="account-fieldset">
            <legend>Что присылать</legend>
            <div class="account-choices">
              <label class="account-choice"><input type="checkbox" name="content_types" value="news"${selectedContentTypes.includes('news') ? ' checked' : ''}><span>📰 Новости</span></label>
              <label class="account-choice"><input type="checkbox" name="content_types" value="holidays"${selectedContentTypes.includes('holidays') ? ' checked' : ''}><span>🎉 Праздники Финляндии</span></label>
              <label class="account-choice"><input type="checkbox" name="content_types" value="flag_days"${selectedContentTypes.includes('flag_days') ? ' checked' : ''}><span>🇫🇮 Дни флага</span></label>
              <label class="account-choice"><input type="checkbox" name="content_types" value="word"${selectedContentTypes.includes('word') ? ' checked' : ''}><span>💬 Слово дня</span></label>
            </div>
            <fieldset class="account-fieldset"><legend>Уровни финского для слов дня</legend><div class="account-choices">
              <label class="account-choice"><input type="checkbox" name="word_levels" value="A1-A2"${selectedWordLevels.has('A1-A2') ? ' checked' : ''}><span>A1–A2 — начинающий</span></label>
              <label class="account-choice"><input type="checkbox" name="word_levels" value="B1-B2"${selectedWordLevels.has('B1-B2') ? ' checked' : ''}><span>B1–B2 — средний</span></label>
              <label class="account-choice"><input type="checkbox" name="word_levels" value="C1-C2"${selectedWordLevels.has('C1-C2') ? ' checked' : ''}><span>C1–C2 — продвинутый</span></label>
            </div></fieldset>
            <small class="account-muted">Ежедневно приходят три новых слова, три слова со вчерашнего дня для повторения и фраза дня. Можно выбрать один, два или все три уровня. Праздники и дни флага приходят только в соответствующие даты.</small>
          </fieldset>
          <fieldset class="account-fieldset account-quiet">
            <legend>Не беспокоить</legend>
            <label class="account-toggle account-toggle--compact"><input type="checkbox" name="quiet_hours_enabled"${subscription.quietHoursEnabled ? ' checked' : ''}><span><strong>Не отправлять ночью</strong><small>Новости, появившиеся во время паузы, пропускаются и позже не досылаются.</small></span></label>
            <div class="account-form-grid">
              <label class="account-field"><span>Начало</span><input name="quiet_start" type="time" value="${escapeHtml(subscription.quietStart || '22:00')}"></label>
              <label class="account-field"><span>Окончание</span><input name="quiet_end" type="time" value="${escapeHtml(subscription.quietEnd || '07:00')}"></label>
            </div>
            <p class="account-muted">Дни действия тихого времени</p><div class="account-choices">${weekdayOptions('quiet_weekdays', selectedQuietWeekdays)}</div>
            <label class="account-toggle account-toggle--compact"><input type="checkbox" name="allow_critical_during_quiet"${subscription.allowCriticalDuringQuiet ? ' checked' : ''}><span><strong>Разрешить только критически важные новости</strong><small>Срочные материалы важности 5 могут прийти во время тишины.</small></span></label>
            <small class="account-muted">Часовой пояс: Финляндия (Europe/Helsinki), с автоматическим переходом на летнее время.</small>
          </fieldset>
          <label class="account-toggle account-toggle--compact"><input type="checkbox" name="include_original"${subscription.includeOriginal ? ' checked' : ''}><span><strong>Добавлять ссылку на оригинал</strong><small>Можно прочитать полный материал у источника</small></span></label>
          <div class="account-actions"><button class="account-button" type="submit">Сохранить настройки</button></div>
        </form>
      </section>
      <aside class="account-side">
        <section class="account-card" id="telegram-settings">
          <div class="account-section-head"><div><p class="eyebrow">Подключение</p><h2>Telegram</h2></div><span>02</span></div>
          <p class="account-muted">${telegramConnected ? `Привязанный чат: ${escapeHtml(telegramLink.telegramChatId)}` : `Для рассылки используется ${escapeHtml(botLabel)}.`}</p>
          <div class="account-callout${telegramConnected ? ' account-callout--success' : ''}"><strong>${telegramConnected ? '✓ Telegram подключён' : 'Telegram ещё не подключён'}</strong><span>${telegramConnected ? 'Все настройки этой страницы относятся к привязанному боту.' : 'Удобные варианты подключения находятся в начале страницы.'}</span></div>
          ${telegramConnected
            ? '<form method="post" action="/account/telegram/test" class="account-actions"><button class="account-button account-button--telegram" type="submit">✈ Проверить доставку</button></form>'
            : '<div class="account-actions"><a class="account-button account-button--telegram" href="#telegram-setup">✈ Подключить Telegram</a></div>'}
        </section>
        <section class="account-card account-help"><p class="eyebrow">Подсказка</p><h2>Вы управляете рассылкой</h2><ul><li>Каждая новость содержит заголовок, краткое описание и ссылку «Читать далее» на сайт.</li><li>Новости, опубликованные в тихие часы, не накапливаются и утром не отправляются.</li><li>Можно отключить рассылку в любой момент.</li><li>Редакционный канал и личная рассылка работают отдельно.</li></ul></section>
      </aside>
    </div>
    <form class="account-logout" method="post" action="/account/logout"><button class="account-button account-button--ghost" type="submit">Выйти из кабинета</button></form>
  </article>`;
  return documentPage({ title: 'Личный кабинет — Финские Новости', description: 'Настройки персональной Telegram-рассылки Финских Новостей.', canonicalPath: '/account', siteUrl, robots: 'noindex', content });
}

function renderAccountLoginPage({ siteUrl, googleEnabled = true, error = '' }) {
  const errorMessage = error === 'state'
    ? 'Сессия входа устарела. Попробуйте войти ещё раз.'
    : error === 'failed'
      ? 'Google не подтвердил вход. Проверьте аккаунт и повторите попытку.'
      : '';
  const action = googleEnabled
    ? '<a class="google-login-button account-google-button" href="/account/login/start"><svg class="google-g" viewBox="0 0 18 18" aria-hidden="true"><path fill="#EA4335" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.797 2.716v2.258h2.909c1.702-1.567 2.684-3.874 2.684-6.615Z"/><path fill="#4285F4" d="M9 18c2.43 0 4.468-.806 5.956-2.18l-2.91-2.258c-.805.54-1.835.859-3.046.859-2.344 0-4.328-1.585-5.037-3.714H.956v2.333A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.963 10.707A5.42 5.42 0 0 1 3.681 9c0-.592.102-1.168.282-1.707V4.96H.956A9 9 0 0 0 0 9c0 1.452.347 2.827.956 4.04l3.007-2.333Z"/><path fill="#34A853" d="M9 3.579c1.321 0 2.507.454 3.441 1.346l2.581-2.581C13.464.892 11.426 0 9 0A9 9 0 0 0 .956 4.96l3.007 2.333C4.672 5.164 6.656 3.579 9 3.579Z"/></svg><span>Продолжить с Google</span></a>'
    : '<p class="account-notice account-notice--error">Вход временно недоступен: Google-авторизация не настроена.</p>';
  const content = `<section class="account-login">
    <div class="account-login-card">
      <span class="account-login-mark">${brandMark}</span>
      <p class="eyebrow">Персональная рассылка</p>
      <h1>Ваши новости — в удобное время</h1>
      <p>Войдите через Google, выберите темы и получайте персональную подборку в Telegram.</p>
      ${errorMessage ? `<p class="account-notice account-notice--error" role="alert">${escapeHtml(errorMessage)}</p>` : ''}
      ${action}
      <div class="account-login-benefits"><span>✓ Без пароля</span><span>✓ Настройки под вашим контролем</span><span>✓ Можно отключить в любой момент</span></div>
    </div>
  </section>`;
  return documentPage({ title: 'Вход в личный кабинет — Финские Новости', description: 'Вход в настройки персональной Telegram-рассылки.', canonicalPath: '/account/login', siteUrl, robots: 'noindex', content });
}

function renderAccountErrorPage({ siteUrl }) {
  const content = '<section class="account-login"><div class="account-login-card"><span class="account-login-mark">⚠️</span><p class="eyebrow">Личный кабинет</p><h1>Не удалось открыть кабинет</h1><p>Ошибка уже записана. Попробуйте обновить страницу или войти заново.</p><div class="account-actions account-actions--center"><a class="account-button" href="/account/login">Вернуться ко входу</a><a class="account-button account-button--ghost" href="/">На главную</a></div></div></section>';
  return documentPage({ title: 'Личный кабинет — ошибка', description: 'Не удалось открыть личный кабинет.', canonicalPath: '/account', siteUrl, robots: 'noindex', content });
}

function renderAdminArticleDeletePage({ article, siteUrl }) {
  const title = article.titleRu || article.titleFi;
  return documentPage({ title: 'Подтверждение удаления — Финские Новости', description: 'Подтверждение удаления статьи.', canonicalPath: `/admin/articles/${article.id}/delete`, siteUrl, robots: 'noindex', content: `<section class="not-found"><p class="eyebrow">Подтверждение</p><h1>Удалить статью?</h1><p class="summary">${escapeHtml(title)}</p><p>Будут удалены и все связанные комментарии.</p><form action="/admin/articles/${article.id}/delete" method="post"><input type="hidden" name="confirm_delete" value="delete"><button class="delete" type="submit">Удалить без возможности восстановления</button></form><p><a href="/admin">Отмена</a></p></section>` });
}

function renderNotFound({ siteUrl }) {
  return documentPage({ title: 'Страница не найдена — Финские Новости', description: 'Запрошенная страница не найдена.', canonicalPath: '/404', siteUrl, robots: 'noindex', content: '<section class="not-found"><p class="eyebrow">Ошибка 404</p><h1>Страница не найдена</h1><p class="summary">Возможно, ссылка устарела или адрес введён с ошибкой.</p><p><a href="/">Вернуться к свежим новостям →</a></p></section>' });
}

function escapeXml(value = '') {
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatLastmod(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function renderRssFeed({ siteUrl, articles = [] }) {
  const baseUrl = String(siteUrl || '').replace(/\/+$/, '');
  const items = articles
    .filter((article) => article && article.slug && article.titleRu && article.summaryRu)
    .slice(0, 50)
    .map((article) => {
      const link = `${baseUrl}/news/${encodeURIComponent(article.slug)}`;
      const published = new Date(article.publishedAt);
      const pubDate = Number.isNaN(published.getTime()) ? '' : published.toUTCString();
      const sourceUrl = safeExternalUrl(article.originalUrl);
      const source = sourceUrl === '#'
        ? ''
        : `<source url="${escapeXml(sourceUrl)}">${escapeXml(article.sourceName || 'Финские Новости')}</source>`;
      return `    <item>
      <title>${escapeXml(article.titleRu)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description>${escapeXml(article.summaryRu)}</description>
      ${article.category ? `<category>${escapeXml(article.category)}</category>` : ''}
      ${source}
      ${pubDate ? `<pubDate>${escapeXml(pubDate)}</pubDate>` : ''}
    </item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Финские Новости</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Свежие новости Финляндии на русском языке</description>
    <language>ru</language>
    <lastBuildDate>${escapeXml(new Date().toUTCString())}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

function renderSitemap({
  siteUrl,
  categorySlugs,
  tagSlugs = [],
  regionCodes = [],
  articles,
  archivePageCount = 1,
}) {
  const archivePages = Array.from({ length: Math.max(0, archivePageCount - 1) }, (_, index) => ({ path: `/page/${index + 2}` }));
  const urls = [
    { path: '/' },
    { path: '/about' },
    { path: '/privacy' },
    { path: '/terms' },
    { path: '/contact' },
    { path: '/telegram' },
    ...archivePages,
    ...categorySlugs.map((slug) => ({ path: `/category/${encodeURIComponent(slug)}` })),
    ...tagSlugs.map((slug) => ({ path: `/tag/${encodeURIComponent(slug)}` })),
    ...regionCodes.map((code) => ({ path: `/region/${encodeURIComponent(code)}` })),
    ...articles.map((article) => ({
      path: `/news/${encodeURIComponent(article.slug)}`,
      lastmod: formatLastmod(article.updatedAt || article.createdAt || article.publishedAt),
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((entry) => `  <url><loc>${escapeXml(`${siteUrl}${entry.path}`)}</loc>${entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}

function renderRobots({ siteUrl }) {
  return `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

module.exports = {
  renderAccountErrorPage,
  renderAccountLoginPage,
  renderAccountPage,
  renderArticlePage,
  renderAdminPage,
  renderAdminLoginPage,
  renderAdminArticleDeletePage,
  renderAboutPage,
  renderPrivacyPage,
  renderTermsPage,
  renderContactPage,
  renderTelegramInfoPage,
  renderListPage,
  renderNotFound,
  renderRssFeed,
  renderRobots,
  renderSitemap,
};
