<script setup>
import { ref, onUnmounted } from 'vue';
import { usePortfolio } from '../../composables/usePortfolio';

defineProps({ english: Boolean });
const { profile } = usePortfolio();
const contact = profile.value.contact;
const emailRef = ref(null);
const copied = ref(false);
let timer;

async function copy() {
  try {
    await navigator.clipboard.writeText(contact.email);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => { copied.value = false; }, 2200);
  } catch {
    if (!emailRef.value) return;
    const range = document.createRange();
    range.selectNodeContents(emailRef.value);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
}

onUnmounted(() => clearTimeout(timer));
</script>

<template>
  <section :id="english ? 'en-sec-connect' : 'sec-connect'" class="contact-card">
    <div class="contact-head">
      <h2>{{ english ? 'Get in touch' : 'در تماس باشیم' }}</h2>
      <p>
        {{ english
          ? 'Have a project in mind, a role to discuss, or a question about my work? Drop me a line.'
          : 'اگر پروژه‌ای در ذهن دارید، فرصت همکاری پیش روست یا دربارهٔ یکی از کارهایم کنجکاوید، خوشحال می‌شوم از شما بشنوم.' }}
      </p>
    </div>

    <div class="email">
      <a ref="emailRef" dir="ltr" :href="'mailto:' + contact.email">{{ contact.email }}</a>
      <button type="button" aria-live="polite" :class="{ 'is-copied': copied }" @click="copy">
        {{ english ? (copied ? 'Copied ✓' : 'Copy email') : (copied ? 'کپی شد ✓' : 'کپی ایمیل') }}
      </button>
    </div>

    <div class="channels">
      <a :href="contact.githubUrl" target="_blank" rel="noopener noreferrer">
        <span>{{ english ? 'GitHub' : 'گیت‌هاب' }}</span>
        <small dir="ltr">{{ contact.githubHandle }}</small>
        <span aria-hidden="true">↗</span>
      </a>
      <a :href="contact.linkedin" target="_blank" rel="noopener noreferrer">
        <span>{{ english ? 'LinkedIn' : 'لینکدین' }}</span>
        <small dir="ltr">{{ contact.linkedinHandle }}</small>
        <span aria-hidden="true">↗</span>
      </a>
      <a :href="contact.telegramUrl" target="_blank" rel="noopener noreferrer">
        <span>{{ english ? 'Telegram' : 'تلگرام' }}</span>
        <small dir="ltr">{{ contact.telegramId }}</small>
        <span aria-hidden="true">↗</span>
      </a>
      <a class="cv-link" :href="english ? '/resume/?lang=en' : '/resume/'">
        <span>{{ english ? 'Printable CV' : 'رزومهٔ چاپی (A4)' }}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.contact-card {
  background: color-mix(in srgb, var(--accent-ink) 5%, transparent);
  border: 1px solid var(--panel-border);
  border-radius: 20px;
  padding: clamp(20px, 3.5vw, 34px);
  margin-top: 12px;
}
h2 { margin: 0; font-size: 1.35rem; font-weight: 800; }
p { margin: 8px 0 18px; text-align: start; color: var(--text-secondary); max-width: 66ch; font-size: .95rem; line-height: 1.85; }
.email { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
a { text-decoration: none; color: var(--text-main); font-weight: 650; }
.email a {
  font: 700 clamp(1.35rem, 3.8vw, 2.2rem)/1.3 system-ui, -apple-system, sans-serif;
  letter-spacing: -.035em;
  color: var(--accent-ink);
}
.email a:hover { text-decoration: underline; text-underline-offset: 6px; }
button {
  font: inherit;
  font-size: .84rem;
  font-weight: 650;
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  color: var(--text-main);
  padding: 6px 13px;
  cursor: pointer;
  border-radius: 9px;
  transition: border-color .2s ease, color .2s ease, background .2s ease;
}
button:hover, button.is-copied {
  border-color: var(--accent-ink);
  color: var(--accent-ink);
}
.channels {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  border-top: 1px solid var(--panel-border);
  padding-top: 16px;
  margin-top: 22px;
}
.channels a {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 2px 8px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--panel-border);
  background: var(--panel-bg);
  font-size: .88rem;
  transition: border-color .2s ease, background .2s ease;
}
.channels a:hover {
  border-color: var(--accent-ink);
  background: var(--item-hover-bg);
}
.channels small {
  flex-basis: 100%;
  font-size: .74rem;
  font-weight: 500;
  color: var(--text-soft);
  order: 3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.channels .cv-link {
  background: color-mix(in srgb, var(--accent-ink) 9%, transparent);
  border-color: color-mix(in srgb, var(--accent-ink) 35%, transparent);
  color: var(--accent-ink);
  align-items: center;
}
@media (max-width: 780px) {
  .channels { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 440px) {
  .channels { grid-template-columns: 1fr; }
}
</style>
