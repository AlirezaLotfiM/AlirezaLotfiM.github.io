// Compatibility loader for the original one-script embed.
(() => {
  const script = document.currentScript;
  if (!script) return;
  const url = new URL('/signature/', script.src);
  if (script.dataset.theme) url.searchParams.set('theme', script.dataset.theme);
  if (script.dataset.muted === 'true') url.searchParams.set('muted', 'true');
  const frame = document.createElement('iframe');
  frame.title = 'Damoon signature';
  frame.width = '310';
  frame.height = '148';
  frame.style.cssText = 'border:0;max-width:100%;vertical-align:middle';
  frame.sandbox = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';
  frame.referrerPolicy = 'origin';
  frame.src = url.href;
  if (script.parentElement !== document.head) script.after(frame);
  else if (document.body) document.body.append(frame);
  else document.addEventListener('DOMContentLoaded', () => document.body.append(frame), {once:true});
})();
