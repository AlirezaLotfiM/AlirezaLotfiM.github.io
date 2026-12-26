<script setup>
import { ref, onUnmounted } from 'vue';
const props = defineProps({ slug: String, english: Boolean });
const copied = ref(false);
let timer;
onUnmounted(() => clearTimeout(timer));
async function copy() {
  const path = props.english ? '/en/#en-' + props.slug : '/projects/' + props.slug + '/';
  const url = new URL(path, location.origin).href;
  try {
    await navigator.clipboard.writeText(url);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => copied.value = false, 2200);
  } catch {
    window.prompt(props.english ? 'Copy project link' : 'پیوند پروژه را کپی کنید', url);
  }
}
</script>
<template>
  <button class="permalink" type="button" aria-live="polite" @click.stop="copy">
    {{ english ? (copied ? 'Copied ✓' : 'Copy project link ↗') : (copied ? 'کپی شد ✓' : 'کپی لینک پروژه ↗') }}
  </button>
</template>
<style scoped>
.permalink { display:block; font:inherit; font-size:.88rem; font-weight:650; color:var(--accent-ink); cursor:pointer; padding:10px 0; border:none; background:none; }
.permalink:hover { text-decoration:underline; text-underline-offset:5px; }
</style>
