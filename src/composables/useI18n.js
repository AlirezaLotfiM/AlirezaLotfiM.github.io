import { ref, computed } from 'vue';

const currentLocale = ref('fa');
if (typeof window !== 'undefined') {
  const requested = new URLSearchParams(window.location.search).get('lang') || (/^\/en\/?$/.test(window.location.pathname) ? 'en' : null);
  try {
    currentLocale.value = (requested || localStorage.getItem('portfolio-locale')) === 'en' ? 'en' : 'fa';
  } catch {
    currentLocale.value = requested === 'en' ? 'en' : 'fa';
  }
}

export function useI18n() {
  const isRtl = computed(() => currentLocale.value === 'fa');

  const setLocale = (locale) => {
    currentLocale.value = locale;
    if (typeof window !== 'undefined') {
      try { localStorage.setItem('portfolio-locale', locale); } catch { /* Private browsing */ }
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', locale);
        window.history.replaceState(window.history.state, '', url);
      }
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
    }
  };

  const toggleLocale = () => {
    setLocale(currentLocale.value === 'fa' ? 'en' : 'fa');
  };

  // Sync document attribute on init
  if (typeof window !== 'undefined') {
    document.documentElement.lang = currentLocale.value;
    document.documentElement.dir = currentLocale.value === 'fa' ? 'rtl' : 'ltr';
  }

  return {
    currentLocale,
    isRtl,
    setLocale,
    toggleLocale
  };
}
