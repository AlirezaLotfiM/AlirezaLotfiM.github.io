<script setup>
import { computed } from 'vue';
import { usePortfolio } from '../../composables/usePortfolio';

const props = defineProps({ english: Boolean });
const { educationList, skillDomains } = usePortfolio();

const groups = computed(() => props.english ? [
  { num: '01', title: 'Backend & APIs', items: skillDomains.value[0].items },
  { num: '02', title: 'Desktop & hardware', items: ['WPF (MVVM)', 'WinForms', 'RS-232 / RS-485', 'Suprema fingerprint readers', 'WIA document scanners', 'ESC/POS printers'] },
  { num: '03', title: 'Data, UI & tools', items: ['SQL Server', 'T-SQL optimization', 'Vue.js 3', 'Flutter / Dart', 'RabbitMQ & Redis prototypes', 'Git & Docker basics'] }
] : skillDomains.value.map((g, i) => ({ ...g, num: ['۰۱', '۰۲', '۰۳'][i] })));

const degrees = computed(() => props.english ? [
  { degree: 'M.Sc. in Computer Engineering (Software)', school: 'Iran University of Science and Technology', period: '2023–2025', gpa: '17.28 / 20' },
  { degree: 'B.Sc. in Software Engineering', school: 'Shamsipour Technical College', period: '2021–2023' },
  { degree: 'Associate degree in IT', school: 'Shamsipour Technical College', period: '2019–2021' }
] : educationList.value);
</script>

<template>
  <div class="background-details">
    <section :id="english ? 'en-sec-about' : 'sec-about'" class="about-block">
      <h2>{{ english ? 'A bit about me' : 'کمی دربارهٔ من' }}</h2>
      <p class="about-text">
        {{ english
          ? 'I’m Alireza Lotfi Moghaddam. I like working where software meets hardware, especially on the details that keep a kiosk useful when a printer fails. Outside work, I build Lyra, a music player for Android and Windows.'
          : 'من علیرضا لطفی مقدم هستم. بخش مورد علاقه‌ام در کار، حل مسئله‌هایی است که بین نرم‌افزار و سخت‌افزار پیش می‌آیند؛ مثلاً وقتی چاپگر کیوسک از کار می‌افتد، چطور نوبت مشتری را حفظ کنیم؟ در وقت آزاد هم لایرا، پخش‌کنندهٔ موسیقی اندروید و ویندوز، را توسعه می‌دهم.' }}
      </p>
    </section>

    <section :id="english ? 'en-sec-education' : 'sec-education'">
      <h2>{{ english ? 'Education & research' : 'تحصیلات و پژوهش' }}</h2>
      <div v-for="(degree, i) in degrees" :key="degree.degree" class="degree">
        <div class="degree-main">
          <h3>{{ degree.degree }}</h3>
          <span class="degree-school">{{ degree.school }}</span>
        </div>
        <div class="degree-meta">
          <span class="degree-period">{{ degree.period }}</span>
          <span v-if="degree.gpa" class="degree-gpa">{{ english ? 'GPA' : 'معدل' }} {{ degree.gpa }}</span>
        </div>
        <p v-if="!i" class="thesis">
          {{ english
            ? 'Thesis: Skin lesion classification using deep learning—combining EfficientNet-Lite and fuzzy c-means clustering on the HAM10000 dataset (honored with highest distinction).'
            : 'پایان‌نامه: تشخیص ضایعات پوستی مبتنی بر یادگیری عمیق با ترکیب مدل EfficientNet-Lite و خوشه‌بندی Fuzzy C-Means روی مجموعه‌دادهٔ HAM10000 (دفاع‌شده با درجهٔ «عالی»).' }}
        </p>
      </div>
    </section>

    <section :id="english ? 'en-sec-skills' : 'sec-skills'">
      <h2>{{ english ? 'Technical skills' : 'مهارت‌ها و ابزارها' }}</h2>
      <div class="groups">
        <div v-for="group in groups" :key="group.title" class="skill-card">
          <div class="skill-card-head">
            <span class="skill-num">{{ group.num }}</span>
            <h3>{{ group.title }}</h3>
          </div>
          <ul>
            <li v-for="item in group.items" :key="item"><bdi>{{ item }}</bdi></li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
section { padding: 24px 0; border-top: 1px solid var(--panel-border); }
h2 { font-size: 1.25rem; font-weight: 800; margin: 0 0 14px; }
h3 { font-size: 0.98rem; color: var(--text-main); margin: 0; font-weight: 750; }
.about-text { margin: 0; text-align: start; max-width: 78ch; color: var(--text-secondary); line-height: 1.9; font-size: 0.96rem; }
.degree { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; align-items: baseline; padding: 11px 0; color: var(--text-secondary); font-size: .92rem; }
.degree + .degree { border-top: 1px dashed var(--panel-border); }
.degree-main { display: flex; flex-direction: column; gap: 2px; }
.degree-school { font-size: .88rem; color: var(--text-soft); }
.degree-meta { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.degree-period { color: var(--accent-ink); font-weight: 700; font-size: .84rem; }
.degree-gpa { font-size: .78rem; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--accent-ink) 10%, transparent); color: var(--accent-ink); font-weight: 700; }
.thesis { flex-basis: 100%; margin: 6px 0 0; text-align: start; max-width: 78ch; font-size: .88rem; line-height: 1.85; color: var(--text-secondary); }
.groups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.skill-card {
  padding: 16px;
  border-radius: 14px;
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
  border-inline-start: 3px solid color-mix(in srgb, var(--accent-ink) 55%, transparent);
}
.skill-card-head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 10px; }
.skill-num { font-size: .74rem; color: var(--accent-ink); font-weight: 800; }
.skill-card h3 { color: var(--text-main); font-size: .95rem; }
ul { padding: 0; margin: 0; display: flex; flex-wrap: wrap; list-style: none; gap: 6px; }
li { font-size: .8rem; color: var(--text-secondary); padding: 4px 9px; background: var(--item-hover-bg); border: 1px solid color-mix(in srgb, var(--panel-border) 70%, transparent); border-radius: 6px; }
@media (max-width: 740px) { .groups { grid-template-columns: 1fr; gap: 12px; } }
</style>
