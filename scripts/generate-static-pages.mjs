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
const siteUrl = "https://alirezalotfimoghaddam.ir";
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

const template = await readFile(path.join(distDir, "index.html"), "utf8");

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
  const canonical = routeUrl(routePath);
  let html = template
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
      `<div id="app"><div class="static-seo-content">${content}</div></div>`
    );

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
  lastmod = todayIso,
  changefreq = "monthly",
  priority = "0.8",
}) {
  const relativePath = routePath === "/" ? "" : routePath.replace(/^\/|\/$/g, "");
  const routeDirectory = path.join(distDir, relativePath);
  await mkdir(routeDirectory, { recursive: true });
  const page = renderPage({ routePath, title, description, content, type, schema });
  await writeFile(path.join(routeDirectory, "index.html"), page, "utf8");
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
  title: "علیرضا لطفی (لطفی مقدم) | Alireza Lotfi — Software Engineer",
  description:
    "پورتفولیوی علیرضا لطفی مقدم، مهندس نرم‌افزار با تمرکز بر C#، ASP.NET Core، WPF، سامانه‌های نوبت‌دهی و ارتباط با سخت‌افزار.",
  priority: "1.0",
  changefreq: "weekly",
  content: `
    <header>
      <h1>${escapeHtml(profileData.name)} — ${escapeHtml(profileData.role)}</h1>
      <p>${escapeHtml(profileData.heroHeadline)}</p>
      <p>${escapeHtml(profileData.heroSubtext)}</p>
    </header>
    ${navLinksHtml()}
    <section>
      <h2>پروژه‌های منتخب</h2>
      ${flagshipProjects
        .map(
          (p) => `
          <article>
            <h3><a href="/projects/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a></h3>
            <p>${escapeHtml(p.description)}</p>
          </article>`
        )
        .join("")}
    </section>
  `,
  schema: {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/#profile`,
    url: `${siteUrl}/`,
    name: "علیرضا لطفی مقدم | Alireza Lotfi Moghaddam",
    mainEntity: personSchema(),
  },
});

// 2. Projects Index (/projects/)
await writeRoute({
  routePath: "/projects/",
  title: "پروژه‌ها | علیرضا لطفی مقدم",
  description:
    "بررسی فنی پروژه‌های نوبت‌دهی شعب بانکی، احراز هویت بیومتریک بیودارو، اپلیکیشن نوا و نمونه معماری‌های دات‌نت.",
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
const extraDocs = [
  { loc: `${siteUrl}/llms.txt`, lastmod: todayIso, changefreq: "monthly", priority: "0.7" },
  { loc: `${siteUrl}/llms-full.txt`, lastmod: todayIso, changefreq: "monthly", priority: "0.6" },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...sitemapEntries, ...extraDocs]
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
    <xhtml:link rel="alternate" hreflang="fa" href="${entry.loc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${entry.loc}" />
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
