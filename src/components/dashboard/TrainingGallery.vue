<script setup>
import { ref } from 'vue';

defineProps({ english: Boolean });
const shots = [
  ['login', 'ورود به سامانه', 'Login screen'],
  ['quiz', 'آزمون زمان‌دار نمونه', 'Sample timed exam']
];
const modal = ref(null);
const index = ref(null);

function open(i) {
  index.value = i;
  modal.value?.showModal();
}
function move(delta) {
  index.value = (index.value + delta + shots.length) % shots.length;
}
</script>

<template>
  <div class="training">
    <p>{{ english ? 'Login and timed assessment · Sample data' : 'تصاویر محیط برنامه — ورود و آزمون زمان‌دار (داده‌های نمونه)' }}</p>
    <div class="training-grid">
      <button v-for="(shot, i) in shots" :key="shot[0]" type="button" class="shot-btn" @click="open(i)">
        <img :src="'/projects/training/' + shot[0] + '.webp'" loading="lazy" :alt="english ? shot[2] : shot[1]" />
        <span class="shot-caption">{{ english ? shot[2] : shot[1] }}</span>
      </button>
    </div>

    <dialog
      ref="modal"
      :aria-label="english ? 'Biodaru training screenshots' : 'تصاویر سامانه آموزشی بیودارو'"
      @click.self="modal.close()"
      @keydown.left.prevent="move(english ? -1 : 1)"
      @keydown.right.prevent="move(english ? 1 : -1)"
    >
      <img v-if="index !== null" :src="'/projects/training/' + shots[index][0] + '.webp'" :alt="english ? shots[index][2] : shots[index][1]" />
      <footer>
        <button type="button" @click="move(-1)">{{ english ? 'Previous' : 'قبلی' }}</button>
        <span aria-live="polite">{{ index !== null ? (english ? shots[index][2] : shots[index][1]) : '' }}</span>
        <button type="button" @click="move(1)">{{ english ? 'Next' : 'بعدی' }}</button>
        <button type="button" autofocus @click="modal.close()" :aria-label="english ? 'Close' : 'بستن'">✕</button>
      </footer>
    </dialog>
  </div>
</template>

<style scoped>
.training { margin: 18px 0; }
p { margin: 0 0 10px; color: var(--text-secondary); font-size: .86rem; font-weight: 600; }
.training-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.shot-btn {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
  color: var(--text-secondary);
  font: inherit;
  cursor: zoom-in;
  text-align: start;
  transition: border-color .2s ease;
}
.shot-btn:hover { border-color: var(--accent-ink); }
.shot-btn img { width: 100%; height: auto; display: block; border-radius: 8px; }
.shot-caption { font-size: .78rem; padding: 0 4px 2px; }
dialog {
  background: #101316;
  color: #ffffff;
  border: 0;
  padding: 0;
  border-radius: 14px;
  margin: auto;
  width: min(94vw, 1020px);
  max-width: 94vw;
}
dialog::backdrop { background: #060711d9; }
dialog img { display: block; width: 100%; height: min(76dvh, 720px); object-fit: contain; background: #f8fafc; }
footer { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 10px; font-size: .86rem; }
footer button { border: 0; color: inherit; font: inherit; cursor: pointer; padding: 7px 12px; background: #ffffff1a; border-radius: 8px; }
footer button:hover { background: #ffffff2e; }
footer span { flex: 1; text-align: center; }
@media (max-width: 600px) { .training-grid { grid-template-columns: 1fr; } }
</style>
