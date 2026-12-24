<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from '../composables/useI18n'

const { isRtl } = useI18n()
const key = 'portfolio-analytics-v1'
const choice = ref('')
const editing = ref(false)
const storageError = ref(false)
function loadBeacon() {
  if (location.hostname !== 'alirz.ir' || document.getElementById('portfolio-beacon')) return
  const script = document.createElement('script')
  script.id = 'portfolio-beacon'
  script.type = 'module'
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.dataset.cfBeacon = JSON.stringify({ token: '1679a9809f4044ba98b8bffbe63d49ff' })
  document.head.appendChild(script)
}
function apply(value) {
  choice.value = value || ''
  editing.value = false
  if (choice.value === 'yes') loadBeacon()
  else if (document.getElementById('portfolio-beacon')) location.reload()
}
function save(value) {
  try {
    localStorage.setItem(key, value)
    apply(value)
  } catch {
    storageError.value = true
    if (value === 'no') apply(value)
  }
}
function sync(event) {
  if (event.key === key || event.key === null) apply(event.newValue)
}
onMounted(() => {
  try { apply(localStorage.getItem(key)) } catch { storageError.value = true }
  window.addEventListener('storage', sync)
})
onUnmounted(() => window.removeEventListener('storage', sync))
</script>

<template>
  <aside class="analytics" :dir="isRtl ? 'rtl' : 'ltr'" :aria-label="isRtl ? 'حریم خصوصی' : 'Privacy'">
    <template v-if="!choice || editing">
      <p>{{ isRtl ? 'برای بررسی سرعت و تعداد بازدیدها، اجازه می‌دهید آمار این مرورگر با Cloudflare Web Analytics ثبت شود؟' : 'May I use Cloudflare Web Analytics to measure visits and page speed in this browser?' }}</p>
      <button @click="save('yes')">{{ isRtl ? 'اجازه می‌دهم' : 'Allow' }}</button>
      <button @click="save('no')">{{ isRtl ? 'اجازه نمی‌دهم' : 'Decline' }}</button>
    </template>
    <button v-else @click="editing = true">
      {{ isRtl ? 'تنظیمات آمار بازدید' : 'Analytics settings' }} ·
      {{ choice === 'yes' ? (isRtl ? 'روشن' : 'On') : (isRtl ? 'خاموش' : 'Off') }}
    </button>
    <p v-if="storageError" role="status">{{ isRtl ? 'مرورگر اجازهٔ ذخیرهٔ انتخاب را نداد.' : 'Your browser blocked saving this choice.' }}</p>
  </aside>
</template>

<style scoped>
.analytics { max-width: 62ch; margin: 0 auto; padding: 14px 20px 34px; font-size: .86rem; line-height: 1.8; text-align:center; color:var(--text-soft) }
button { margin: 4px; background: transparent; padding: 5px 12px; color:var(--text-main); border:1px solid var(--panel-border); border-radius:8px; cursor:pointer }
button:hover { border-color:currentColor }
@media print { .analytics { display:none } }
</style>
