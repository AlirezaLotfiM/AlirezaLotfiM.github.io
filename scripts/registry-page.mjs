import { readdir } from 'node:fs/promises';

const inter = (await readdir(new URL('../dist/assets/', import.meta.url))).find(file => /^inter-latin-standard-normal-.*woff2$/.test(file));
const arrow = '<svg class="arrow" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const tick = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/></svg>';
const seal = `<svg class="seal" viewBox="-110 -110 220 220" fill="none" stroke="currentColor" aria-hidden="true">
  <defs><ellipse id="petal" rx="56" ry="101"/></defs>
  <g stroke-width=".75">${Array.from({length:42},(_,i)=>`<use href="#petal" transform="rotate(${i*180/42})"/>`).join('')}</g>
  <circle r="49"/><circle r="42" stroke-dasharray="1 4"/>
  <path d="m-20 0 14 14 27-29" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export function registryPage(record, records, en) {
  const t = (fa, english) => en ? english : fa;
  const root = en ? '/en/verify/' : '/verify/';
  const alternate = (en ? '/verify/' : '/en/verify/') + (record ? record.host+'/' : '');
  const author = t('علیرضا لطفی مقدم','Alireza Lotfi Moghaddam');
  const title = t('پروژه‌های عمومی','Public projects');
  const verified = t('همکاری تأییدشده','Verified collaboration');
  return `<!doctype html>
<html lang="${t('fa','en')}" dir="${t('rtl','ltr')}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${record ? record.name : title} · ${author}</title>
<link rel="icon" href="/favicon.svg">
<style>@font-face{font-family:Inter;src:url('/assets/${inter}');font-display:swap;font-weight:100 900}</style>
${en?'':`<script>
const local = ['localhost','127.0.0.1'].includes(location.hostname);
const font = new FontFace('Peyda', 'url('+(local?'/fonts/PeydaWebVF.woff2':'https://portfolio-data.alirezalotfimoghaddam.ir/Fonts/PeydaWebVF.woff2')+')',{weight:'100 900',display:'swap'});
document.fonts.add(font);
</script>`}
<link rel="stylesheet" href="/verify.css">
</head>
<body>
<header><a class="identity" href="${en?'/en/':'/'}"><img width="44" height="44" src="/Damoon-d.webp" alt=""><span>${author}<small>${t('مهندس نرم‌افزار','Software engineer')}</small></span></a>
<a class="lang" href="${alternate}" lang="${t('en','fa')}">${t('EN','فارسی')}</a></header>
<main>
${record ? `<a class="back" href="${root}">${arrow}${title}</a>` : ''}
<div class="hero">
<div><span class="label">${record ? verified : t('دفتر امضا','Signature registry')}</span>
<h1>${record ? `<bdi dir="ltr">${record.name}</bdi>` : title}</h1>
<p>${record ? t('این پروژه از کارهای من است. برای بررسی امضا، دامنهٔ زیر را با نشانی سایتی که از آن آمده‌اید مقایسه کنید.','I worked on this project. To check the signature, compare the domain below with the address of the site you visited.') : t('اینجا می‌توانید دامنهٔ پروژه‌هایی را که با امضای دامون منتشر می‌شوند بررسی کنید.','Browse the projects that carry my Damoon signature and check their registered domains.')}</p>
</div>${seal}</div>
${record ? `<article>
<div class="row"><div><small>${t('دامنهٔ ثبت‌شده','Registered domain')}</small><strong dir="ltr">${record.host}</strong></div>
<a class="visit" href="${record.origin}/" rel="noreferrer">${t('مشاهدهٔ سایت','Visit website')} <span>↗</span></a></div>
<p class="note">${tick}${t('این تأیید فقط مربوط به همکاری من در پروژه است و تضمینی برای خدمات سایت نیست.','This confirms my involvement in the project only. It does not guarantee the services offered by the site.')}</p></article>` :
`<div class="heading"><h2>${t('فهرست پروژه‌ها','Project directory')}</h2><span>${records.length.toLocaleString(en?'en':'fa')}</span></div>
<ul>${records.map(r=>`<li><a class="row" href="${root}${r.host}/">
<span class="mark" aria-hidden="true" dir="ltr">${r.host.slice(0,1).toUpperCase()}</span>
<div><strong dir="auto">${r.name}</strong><small dir="ltr">${r.host}</small></div>
<span class="badge">${tick}${t('تأییدشده','Verified')}</span>${arrow}</a></li>`).join('')}</ul>`}
</main>
<footer><a href="${en?'/en/':'/'}">${t('بازگشت به سایت شخصی','View portfolio')} ${arrow}</a>
<img src="/signature-light.svg" alt="Damoon" width="112" height="39"></footer>
</body></html>`;
}
