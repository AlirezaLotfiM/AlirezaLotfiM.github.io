import { createApp, h, onUnmounted, ref } from 'vue';
import DigitalSignature from './components/dashboard/DigitalSignature.vue';
import projects from './data/signature-projects.json';

function embeddingOrigin() {
  if (window === parent || parent !== top) return null;
  if (location.ancestorOrigins?.length) return location.ancestorOrigins[0];
  return document.referrer ? new URL(document.referrer).origin : null;
}

const root = document.getElementById('signature');
const origin = embeddingOrigin();
const project = projects.find(entry => entry.origin === origin);
const preview = origin === location.origin && (
  ['127.0.0.1', 'localhost'].includes(location.hostname) || origin === 'https://alirz.ir'
);

if (root && (project || preview)) {
  const options = new URLSearchParams(location.search);
  const theme = options.get('theme');
  const muted = options.get('muted') === 'true';
  const media = matchMedia('(prefers-color-scheme: dark)');
  const automatic = ref(media.matches ? 'dark' : 'light');
  const host = project && new URL(project.origin).hostname;
  const expanded = ref(false);
  const close = () => {
    expanded.value = false;
    root.querySelector('.damoon-sig-btn')?.focus();
  };
  const refresh = () => { automatic.value = media.matches ? 'dark' : 'light'; };
  for (const style of DigitalSignature.styles) {
    const sheet = document.createElement('style');
    sheet.textContent = style;
    document.head.append(sheet);
  }
  createApp({
    setup() {
      media.addEventListener('change', refresh);
      onUnmounted(() => media.removeEventListener('change', refresh));
      return () => {
        root.className = ['light', 'dark', 'paper'].includes(theme) ? theme : automatic.value;
        return h('div', { onKeydown: e => { if (e.key === 'Escape') close(); } }, [
          h(DigitalSignature, {
            theme: root.className, muted,
            onClick: e => { if (e.target.closest('button')) expanded.value = !expanded.value; },
          }),
          expanded.value && h('section', { 'aria-live': 'polite' }, [
            h('strong', project ? '✓ Verified project · ' + project.name : 'Signature preview'),
            h('small', 'Alireza Lotfi Moghaddam'),
            h('a', { href: project ? '/verify/' + host + '/' : '/verify/', target: '_blank', rel: 'noopener noreferrer' },
              project ? host + ' ↗' : 'View project registry ↗'),
            h('button', { class: 'close', 'aria-label': 'Close', onClick: close }, '×'),
          ]),
        ]);
      };
    },
  }).mount(root);
} else if (root) {
  root.textContent = 'Signature unavailable';
}
