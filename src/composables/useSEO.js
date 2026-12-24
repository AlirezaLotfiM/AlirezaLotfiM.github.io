const siteUrl = "https://alirz.ir";
const siteName = "علیرضا لطفی مقدم | Alireza Lotfi";
const defaultTitle =
  "علیرضا لطفی مقدم | Alireza Lotfi Moghaddam — Software Engineer";
const defaultDescription =
  "پورتفولیوی علیرضا لطفی مقدم، مهندس نرم‌افزار با تمرکز بر C#، ASP.NET Core، WPF، سامانه‌های نوبت‌دهی و ارتباط با سخت‌افزار.";
const defaultImage = `${siteUrl}/og-banner.jpg`;

const upsertMeta = (selector, attributes) => {
  if (typeof document === "undefined") return;

  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([name, value]) => {
    if (value === null || value === undefined || value === "") {
      element.removeAttribute(name);
    } else {
      element.setAttribute(name, value);
    }
  });
};

const upsertLink = (rel, href) => {
  if (typeof document === "undefined") return;

  let link = document.head.querySelector(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
};

const setStructuredData = (data) => {
  if (typeof document === "undefined") return;

  let script = document.getElementById("route-structured-data");
  if (!data) {
    script?.remove();
    return;
  }

  if (!script) {
    script = document.createElement("script");
    script.id = "route-structured-data";
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
};

const toAbsoluteUrl = (path = "/") => new URL(path, siteUrl).href;

export function useSEO() {
  const setSEO = ({
    title = defaultTitle,
    description = defaultDescription,
    path = "/",
    image = defaultImage,
    type = "website",
    robots = "index, follow, max-image-preview:large, max-snippet:-1",
    structuredData = null,
  } = {}) => {
    if (typeof document === "undefined") return;

    const canonicalUrl = toAbsoluteUrl(path);
    const absoluteImage = image.startsWith("http") ? image : toAbsoluteUrl(image);
    document.title = title;


    upsertMeta('meta[name="description"]', {
      name: "description",
      content: description,
    });
    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonicalUrl,
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: title,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: absoluteImage,
    });
    upsertMeta('meta[property="og:image:type"]', {
      property: "og:image:type",
      content: absoluteImage.endsWith(".png") ? "image/png" : "image/jpeg",
    });
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: title,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description,
    });
    upsertMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: absoluteImage,
    });
    upsertLink("canonical", canonicalUrl);
    const isHome = path === '/' || path === '/en/';
    for (const [lang, suffix] of [['fa', '/'], ['en', '/en/'], ['x-default', '/']]) {
      const existing = document.head.querySelector(`link[hreflang="${lang}"]`);
      if (!isHome) {
        existing?.remove();
      } else if (!existing) {
        const link = document.createElement('link');
        Object.assign(link, { rel: 'alternate', hreflang: lang, href: siteUrl + suffix });
        document.head.appendChild(link);
      }
    }
    const en = document.documentElement.lang === 'en';
    for (const [property, content] of [['og:locale', en ? 'en_US' : 'fa_IR'], ['og:locale:alternate', en ? 'fa_IR' : 'en_US']]) {
      upsertMeta(`meta[property="${property}"]`, { property, content });
    }
    const alt = structuredData?.['@type'] === 'SoftwareSourceCode' ? structuredData.name : absoluteImage.includes('/lyra/') ? 'Lyra Music Player | لایرا' : 'علیرضا لطفی مقدم | Alireza Lotfi Moghaddam';
    upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: alt });
    upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt', content: alt });
    setStructuredData(structuredData);
  };

  return {
    defaultDescription,
    defaultTitle,
    setSEO,
    siteName,
    siteUrl,
  };
}
