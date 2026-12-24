import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from '../src/App.vue'
import { useI18n } from '../src/composables/useI18n'

export function renderHome(locale) {
  useI18n().setLocale(locale)
  return renderToString(createSSRApp(App))
}
