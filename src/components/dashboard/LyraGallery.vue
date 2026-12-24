<script setup>
import { ref, computed } from 'vue';

const props = defineProps({ english: Boolean, hideHero: Boolean });
const allImages = [
  ['00_hero_banner_1920x1080', 'معرفی لایرا', 'Meet Lyra'],
  ['01_now_playing_vinyl', 'صفحهٔ پخش', 'Now playing'],
  ['02_home_smart', 'خانه و پیشنهادها', 'Home and recommendations'],
  ['03_artists_library', 'کتابخانهٔ هنرمندان', 'Artist library'],
  ['04_lyrics_synced', 'متن همگام ترانه', 'Synced lyrics'],
  ['05_playlists_mixes', 'فهرست‌های پخش', 'Playlists and mixes'],
  ['06_studio_hub', 'استودیو', 'Studio'],
  ['07_equalizer_pro', 'اکولایزر', 'Equalizer'],
  ['08_lyra_connect', 'لایرا کانکت', 'Lyra Connect']
];
const images = computed(() => props.hideHero ? allImages.slice(1) : allImages);
const modal = ref(null);
const index = ref(null);
const src = (shot, small = false) => '/projects/lyra/' + shot[0] + (small ? '-sm' : '') + '.webp';

function open(i) {
  index.value = i;
  modal.value.showModal();
}
function move(delta) {
  index.value = (index.value + delta + images.value.length) % images.value.length;
}
</script>

<template>
  <section class="lyra-gallery" :class="{ 'no-hero': hideHero }">
    <h4>{{ english ? 'Inside Lyra' : 'تصاویر لایرا' }}</h4>
    <div class="thumbnails">
      <button v-for="(shot, i) in images" :key="shot[0]" @click="open(i)">
        <img :src="src(shot, true)" :alt="shot[english ? 2 : 1]" loading="lazy"
          :width="(!hideHero && !i) ? 1920 : 1080" :height="(!hideHero && !i) ? 1080 : 1920">
      </button>
    </div>
    <dialog ref="modal" aria-label="Lyra" @click.self="modal.close()"
      @keydown.left.prevent="move(english ? -1 : 1)" @keydown.right.prevent="move(english ? 1 : -1)">
      <img v-if="index !== null" :src="src(images[index])" :alt="images[index][english ? 2 : 1]">
      <footer>
        <button @click="move(-1)">{{ english ? 'Previous' : 'قبلی' }}</button>
        <span aria-live="polite">{{ images[index]?.[english ? 2 : 1] }}</span>
        <button @click="move(1)">{{ english ? 'Next' : 'بعدی' }}</button>
        <button autofocus @click="modal.close()" :aria-label="english ? 'Close' : 'بستن'">✕</button>
      </footer>
    </dialog>
  </section>
</template>

<style scoped>
.lyra-gallery { margin-block: 24px; }
h4 { margin: 0 0 12px; }
.thumbnails { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 12px; }
button { cursor: pointer; border: 0; background: transparent; padding: 0; color: inherit; font: inherit; }
.thumbnails button:first-child { grid-column: 1 / -1; }
.no-hero .thumbnails button:first-child { grid-column: auto; }
.thumbnails button { border-radius: 12px; cursor: zoom-in; }
.thumbnails button:hover { outline: 2px solid var(--accent-ink); outline-offset: 2px; }
img { display: block; width: 100%; height: auto; border-radius: inherit; }
dialog { background: #101316; color: white; border: 0; padding: 0; border-radius: 14px; margin: auto; width: min(94vw, 1060px); max-width: 94vw; }
dialog::backdrop { background: #060711d9; }
dialog img { height: min(77dvh, 960px); object-fit: contain; }
footer { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 6px; font-size: .88rem; }
footer button { padding: 10px; background: #ffffff14; border-radius: 8px; }
footer span { flex: 1; text-align: center; }
@media(max-width: 620px) { .thumbnails { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; } }
</style>
