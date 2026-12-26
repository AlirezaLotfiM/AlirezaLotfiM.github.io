import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  profileData,
  flagshipProjects,
  allProjects,
  workExperiences,
  skillDomains,
  skillsJsonList,
  educationList,
} from "../src/data/portfolioData.js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(projectRoot, "dist");
const publicDir = path.join(projectRoot, "public");
const siteUrl = "https://alirz.ir";
const todayIso = new Date().toISOString().slice(0, 10);

// 1. Keep public/dynamicData & dist/dynamicData synced with portfolioData.js
async function syncJsonEndpoints(baseDir) {
  const targetDir = path.join(baseDir, "dynamicData");
  await mkdir(targetDir, { recursive: true });
  await Promise.all([
    writeFile(path.join(targetDir, "profile.json"), JSON.stringify(profileData, null, 2), "utf8"),
    writeFile(path.join(targetDir, "projects.json"), JSON.stringify(allProjects, null, 2), "utf8"),
    writeFile(path.join(targetDir, "experience.json"), JSON.stringify(workExperiences, null, 2), "utf8"),
    writeFile(path.join(targetDir, "skills.json"), JSON.stringify(skillsJsonList, null, 2), "utf8"),
  ]);
}

await Promise.all([syncJsonEndpoints(publicDir), syncJsonEndpoints(distDir)]);

import { build } from 'vite';

import { pathToFileURL } from 'node:url';

// Render the same Vue markup and scoped styles that the browser uses.
const outDir = path.resolve('node_modules/.vite/portfolio-ssr');
process.env.NODE_ENV = 'production';
await build({ logLevel: 'error', build: { ssr: 'scripts/render-home.js', outDir, emptyOutDir: false } });
const { renderHome } = await import(pathToFileURL(path.join(outDir, 'render-home.js')).href);
const home = await renderHome('fa');
const englishHome = await renderHome('en');
const baseHtml = await readFile(path.join(distDir, "index.html"), "utf8");
const cssTag = baseHtml.match(/<link rel="stylesheet" crossorigin href="(\/assets\/index-[^"]+\.css)">/);
const inlineCss = cssTag ? await readFile(path.join(distDir, cssTag[1]), "utf8") : "";
const template = cssTag
  ? baseHtml.replace(cssTag[0], () => '<style>' + inlineCss + '</style>')
  : baseHtml;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function routeUrl(routePath) {
  return new URL(routePath, siteUrl).href;
}

function structuredDataScript(data) {
  return `<script id="route-structured-data" type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`;
}

function personSchema() {
  return {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: "Alireza Lotfi Moghaddam",
    alternateName: [
      "علیرضا لطفی",
      "Alireza Lotfi",
      "علیرضا لطفی مقدم",
      "Alireza Lotfi Moghaddam",
      "Damoon",
    ],
    url: siteUrl,
    image: `${siteUrl}/Damoon-d.jpg`,
    jobTitle: "Software Engineer",
    email: profileData.contact.email,
    sameAs: [
      profileData.contact.githubUrl,
      profileData.contact.linkedin,
      profileData.contact.telegramUrl,
    ].filter(Boolean),
    knowsAbout: [
      "C#",
      ".NET",
      "ASP.NET Core",
      "WPF",
      "SQL Server",
      "SignalR",
      "Hardware Interfacing",
      "Queue Management Systems",
    ],
  };
}

function renderPage({ routePath, title, description, content, type = "website", schema }) {
  const isHome = routePath === "/" || routePath === "/en/";
  const canonical = routeUrl(routePath);
  let html = (isHome ? template : baseHtml)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<link rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${canonical}" />`
    )
    .replace(
      /<meta property="og:type"[^>]*>/,
      `<meta property="og:type" content="${type}" />`
    )
    .replace(
      /<meta property="og:url"[^>]*>/,
      `<meta property="og:url" content="${canonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${escapeHtml(title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`
    )
    .replace(
      '<div id="app"></div>',
      `<div id="app">${isHome ? content : `<div class="static-seo-content">${content}</div>`}</div>`
    );

  if (isHome) {
    const locale = routePath === '/' ? 'fa' : 'en';
    html = html.replace('<div id="app">', '<div id="app" data-prerendered="' + locale + '">')
      .replace('</head>', `<link rel="alternate" hreflang="fa" href="${siteUrl}/">
    <link rel="alternate" hreflang="en" href="${siteUrl}/en/">
    <link rel="alternate" hreflang="x-default" href="${siteUrl}/">
  </head>`);
    if (locale === 'en') html = html.replace('lang="fa" dir="rtl"', 'lang="en" dir="ltr"')
      .replace('content="fa_IR"', 'content="en_US"').replace('og:locale:alternate" content="en_US"', 'og:locale:alternate" content="fa_IR"');
  }
  const project = flagshipProjects.find(p => routePath === '/projects/' + p.slug + '/');
  if (project && project.slug !== 'lyra-music-player') {
    html = html.replaceAll('/og-banner.jpg', '/projects/' + project.slug + '/share.jpg')
      .replace(/(<meta (?:name="twitter:image:alt"|property="og:image:alt") content=")[^"]*/g, '$1' + escapeHtml(project.title));
  }
  if (['/lyra/', '/projects/lyra-music-player/'].includes(routePath)) {
    html = html.replaceAll('/og-banner.jpg', '/projects/lyra/share.jpg')
      .replace(/(<meta (?:name="twitter:image:alt"|property="og:image:alt") content=")[^"]*/g, '$1Lyra Music Player | لایرا');
  }
  if (schema) {
    html = html.replace("</head>", `    ${structuredDataScript(schema)}\n  </head>`);
  }

  return html;
}

const sitemapEntries = [];

async function writeRoute({
  routePath,
  title,
  description,
  content,
  type = "website",
  schema,
  lastmod,
  changefreq = "monthly",
  priority = "0.8",
}) {
  const relativePath = routePath === "/" ? "" : routePath.replace(/^\/|\/$/g, "");
  const routeDirectory = path.join(distDir, relativePath);
  await mkdir(routeDirectory, { recursive: true });
  const page = renderPage({ routePath, title, description, content, type, schema });
  await writeFile(path.join(routeDirectory, "index.html"), page, "utf8");
  if (!page.includes(`<link rel="canonical" href="${routeUrl(routePath)}"`) ||
      (page.match(/<h1(?:\s|>)/g) || []).length !== 1 || /<meta name="robots" content="noindex/.test(page)) {
    throw new Error('Invalid canonical, heading or robots metadata for ' + routePath);
  }
  for (const match of page.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    JSON.parse(match[1]);
  }
  sitemapEntries.push({ loc: routeUrl(routePath), lastmod, changefreq, priority });
}

function navLinksHtml() {
  return `
    <nav aria-label="بخش‌های سایت">
      <a href="/">صفحه اصلی</a> ·
      <a href="/projects/">پروژه‌ها</a> ·
      <a href="/experience/">سوابق شغلی</a> ·
      <a href="/skills/">مهارت‌ها</a> ·
      <a href="/resume/">رزومه</a>
    </nav>
  `;
}

// 1. Homepage (/)
await writeRoute({
  routePath: "/",
  title: "علیرضا لطفی مقدم | Alireza Lotfi Moghaddam — Software Engineer",
  description:
    "علیرضا لطفی مقدم، مهندس نرم‌افزار و توسعه‌دهندهٔ .NET و ASP.NET Core. رزومه، سوابق شغلی و پروژه‌های نوبت‌دهی بانکی، احراز هویت، آموزش آنلاین و پخش موسیقی لایرا.",
  priority: "1.0",
  changefreq: "weekly",
  content: home,
  schema: {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/#profile`,
    url: `${siteUrl}/`,
    inLanguage: "fa",
    name: "علیرضا لطفی مقدم | Alireza Lotfi Moghaddam",
    mainEntity: personSchema(),
  },
});

await writeRoute({
  routePath: "/en/",
  title: "Alireza Lotfi Moghaddam | Software Engineer",
  description: "Alireza Lotfi Moghaddam, .NET software engineer in Tehran. Explore my work on bank queues, biometric verification, staff training and the Lyra music player.",
  content: englishHome,
  schema: {
    "@context": "https://schema.org", "@type": "ProfilePage",
    "@id": siteUrl + "/en/#profile", url: siteUrl + "/en/", inLanguage: "en",
    mainEntity: personSchema()
  }
});

// 2. Projects Index (/projects/)
await writeRoute({
  routePath: "/projects/",
  title: "پروژه‌ها | علیرضا لطفی مقدم",
  description:
    "بررسی فنی پروژه‌های نوبت‌دهی شعب بانکی، احراز هویت بیومتریک بیودارو، اپلیکیشن لایرا و نمونه معماری‌های دات‌نت.",
  priority: "0.9",
  changefreq: "weekly",
  content: `
    <header>
      <h1>پروژه‌های منتخب — ${escapeHtml(profileData.name)}</h1>
    </header>
    ${navLinksHtml()}
    ${flagshipProjects
      .map(
        (p) => `
        <article>
          <h2><a href="/projects/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a></h2>
          <p><strong>${escapeHtml(p.client)}</strong> (${escapeHtml(p.period)})</p>
          <p>${escapeHtml(p.description)}</p>
        </article>`
      )
      .join("")}
  `,
  schema: {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "پروژه‌ها | علیرضا لطفی مقدم",
    url: `${siteUrl}/projects/`,
    author: personSchema(),
  },
});

// 3. Individual Flagship Project Deep-Links (/projects/<slug>/)
for (const project of flagshipProjects) {
  const routePath = `/projects/${project.slug}/`;
  await writeRoute({
    routePath,
    title: `${project.name} | پروژه‌های علیرضا لطفی مقدم`,
    description: project.description.slice(0, 165),
    type: "article",
    lastmod: project.updatedAt || todayIso,
    priority: "0.85",
    content: `
      <header>
        <h1>${escapeHtml(project.title)}</h1>
        <p>${escapeHtml(project.client)} • ${escapeHtml(project.period)}</p>
      </header>
      ${navLinksHtml()}
      <article>
        <p>${escapeHtml(project.description)}</p>
        <h2>مسئله و بستر پروژه</h2>
        <p>${escapeHtml(project.challenge)}</p>
        <h2>راهکار و پیاده‌سازی</h2>
        <p>${escapeHtml(project.approach)}</p>
        <h2>نتیجه</h2>
        <p>${escapeHtml(project.impact)}</p>
        <ul>
          ${(project.details || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
        </ul>
      </article>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: project.name,
      description: project.description,
      codeRepository: project.html_url !== "#" ? project.html_url : undefined,
      programmingLanguage: project.language,
      author: personSchema(),
      dateModified: project.updatedAt,
      url: routeUrl(routePath),
    },
  });
}

// 4. Experience (/experience/)
await writeRoute({
  routePath: "/experience/",
  title: "سوابق شغلی | علیرضا لطفی مقدم",
  description:
    "سوابق کاری علیرضا لطفی مقدم در توسعه نرم‌افزارهای دسکتاپ، وب‌سرویس‌های دات‌نت و سامانه‌های نوبت‌دهی در نداپرداز و بیودارو.",
  priority: "0.8",
  content: `
    <header>
      <h1>سوابق شغلی — ${escapeHtml(profileData.name)}</h1>
    </header>
    ${navLinksHtml()}
    ${workExperiences
      .map(
        (job) => `
        <article>
          <h2>${escapeHtml(job.title)} — ${escapeHtml(job.company)}</h2>
          <p>${escapeHtml(job.period)}</p>
          <p>${escapeHtml(job.summary)}</p>
          <ul>
            ${job.description.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("")}
  `,
  schema: {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "سوابق شغلی | علیرضا لطفی مقدم",
    url: `${siteUrl}/experience/`,
    author: personSchema(),
  },
});

// 5. Skills (/skills/)
await writeRoute({
  routePath: "/skills/",
  title: "مهارت‌های فنی | علیرضا لطفی مقدم",
  description:
    "مهارت‌ها و ابزارهای تخصصی علیرضا لطفی مقدم در اکوسیستم C#، ASP.NET Core، WPF، ارتباط سخت‌افزاری و SQL Server.",
  priority: "0.75",
  content: `
    <header>
      <h1>مهارت‌ها و ابزارهای فنی — ${escapeHtml(profileData.name)}</h1>
    </header>
    ${navLinksHtml()}
    ${skillDomains
      .map(
        (dom) => `
        <article>
          <h2>${escapeHtml(dom.title)}</h2>
          <ul>
            ${dom.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("")}
  `,
  schema: {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "مهارت‌های فنی | علیرضا لطفی مقدم",
    url: `${siteUrl}/skills/`,
    author: personSchema(),
  },
});

// 6. Printable Resume (/resume/)
await writeRoute({
  routePath: "/resume/",
  title: "رزومه علیرضا لطفی مقدم | Printable Resume",
  description:
    "نسخه متنی و قابل چاپ (A4) رزومه علیرضا لطفی مقدم، مهندس نرم‌افزار (.NET & Backend).",
  priority: "0.85",
  content: `
    <header>
      <h1>رزومه ${escapeHtml(profileData.name)} (${escapeHtml(profileData.nameEn)})</h1>
      <p>${escapeHtml(profileData.bio)}</p>
    </header>
    ${navLinksHtml()}
    <section>
      <h2>تحصیلات</h2>
      ${educationList
        .map(
          (ed) => `<p><strong>${escapeHtml(ed.degree)}</strong> — ${escapeHtml(ed.school)} (${escapeHtml(ed.period)})</p>`
        )
        .join("")}
    </section>
  `,
  schema: {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: "رزومه علیرضا لطفی مقدم",
    url: `${siteUrl}/resume/`,
    mainEntity: personSchema(),
  },
});

// 7. Generate clean, accurate sitemap.xml (no false hreflang="en" pointing to Persian URLs)


const lyra = flagshipProjects.find(p => p.slug === 'lyra-music-player');
await writeRoute({
  routePath: '/lyra/',
  title: 'لایرا | پخش‌کنندهٔ موسیقی آفلاین برای اندروید و ویندوز',
  description: 'لایرا با بیش از ۳۰۰ نصب، پخش موسیقی آفلاین، متن همگام ترانه و اکولایزر. دانلود از کافه‌بازار و مایکت.',
  content: `<h1>${escapeHtml(lyra.title)}</h1><p>${escapeHtml(lyra.description)}</p>
    <p><a href="/">علیرضا لطفی مقدم</a> · <a href="/projects/lyra-music-player/">بررسی فنی لایرا</a></p>
    ${lyra.links.map(link => `<a href="${escapeHtml(link.url)}">${escapeHtml(link.title)}</a>`).join(' ')}`,
  schema: {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    name: 'Lyra', author: personSchema(), operatingSystem: 'Android, Windows', applicationCategory: 'MultimediaApplication',
    image: routeUrl('/projects/lyra/share.jpg'), url: routeUrl('/lyra/')
  }
});

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

await Promise.all([
  writeFile(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8"),
  writeFile(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf8"),
]);

console.log(`Generated ${sitemapEntries.length} static routes and synced sitemap.xml.`);

// Keep existing bookmarks working after the Lyra rename.
const legacyPlayer = path.join(distDir, "projects", "nava-music-player");
await mkdir(legacyPlayer, { recursive: true });
await writeFile(path.join(legacyPlayer, "index.html"),
  '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/projects/lyra-music-player/"><a href="/projects/lyra-music-player/">Lyra</a>');

console.log(`Generated ${sitemapEntries.length} crawlable portfolio routes.`);

// Generate the portable image from the same artwork as the portfolio footer.
const signatureHtml = await readFile(path.join(distDir, "index.html"), "utf8");
const artwork = signatureHtml.match(/<svg class="damoon-svg"[\s\S]*?<\/svg>/)?.[0];
if (!artwork) throw new Error("Missing signature artwork");
const signatureSource = await readFile(path.join(projectRoot, "src/components/dashboard/DigitalSignature.vue"), "utf8");
function palette(theme) {
  const block = signatureSource.split(".damoon-sig-wrapper.is-" + theme + " {")[1]?.split("}")[0];
  if (!block) throw new Error("Missing signature palette: " + theme);
  return block;
}
const motion = `
@media (prefers-reduced-motion:no-preference) {
  mask path { animation: ink .3s ease-in-out backwards; }
  #damoon-mask-loop path { animation-delay:.27s; }
  #damoon-mask-amoon path { animation-delay:.54s; animation-duration:.78s; }
  #damoon-mask-slash path { animation-delay:1.32s; }
  .sig-dot { animation: dots .25s 1.5s backwards; }
}
@keyframes ink { from { stroke-dashoffset:1 } to { stroke-dashoffset:0 } }
@keyframes dots { from { opacity:0 } to { opacity:1 } }`;
for (const theme of ["auto", "dark", "light", "paper"]) {
  const css = theme === "auto"
    ? `:root{${palette("light")}} @media(prefers-color-scheme:dark){:root{${palette("dark")}}}`
    : `:root{${palette(theme)}}`;
  const svg = artwork.replace(/ data-v-[a-z0-9]+/g, "").replaceAll("<!---->", "")
    .replace('aria-hidden="true"', 'role="img"')
    .replace(/stroke-dasharray="[^"]+" stroke-dashoffset="[^"]+"/g, 'pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"')
    .replace("<defs>", `<title>Damoon — Alireza Lotfi Moghaddam</title><style>${css}${motion}</style><defs>`);
  await writeFile(path.join(distDir, theme === "auto" ? "signature.svg" : `signature-${theme}.svg`), svg);
}

const registry = JSON.parse(await readFile(path.join(projectRoot, 'src/data/signature-projects.json'), 'utf8'));
const records = registry.map(({ name, origin }) => {
  const url = new URL(origin);
  if (url.protocol !== 'https:' || origin !== url.origin || url.port || !/^[a-z0-9.-]+$/.test(url.hostname)) {
    throw new Error('Invalid project origin: ' + origin);
  }
  return { name: name.replaceAll('&','&amp;').replaceAll('<','&lt;'), origin, host: url.hostname };
});
const { registryPage } = await import('./registry-page.mjs');
for (const en of [false, true]) {
  for (const record of [null, ...records]) {
    const dir = path.join(distDir, en ? 'en/verify' : 'verify', record?.host || '');
    await mkdir(dir, {recursive:true});
    await writeFile(path.join(dir, 'index.html'), registryPage(record, records, en));
  }
}
