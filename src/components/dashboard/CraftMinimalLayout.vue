<script setup>
import ProjectLink from './ProjectLink.vue';
import ProjectCover from './ProjectCover.vue';
import ProfileDetails from './ProfileDetails.vue';
import ContactSection from './ContactSection.vue';
import TrainingGallery from './TrainingGallery.vue';
import LyraGallery from './LyraGallery.vue';
import ProjectStack from './ProjectStack.vue';
import EnglishPortfolio from './EnglishPortfolio.vue';
import QueueTicket from './QueueTicket.vue';
import { useI18n } from '../../composables/useI18n';
import { defineAsyncComponent, computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { usePortfolio } from '../../composables/usePortfolio';
import { useAudioSynth } from '../../composables/useAudioSynth';
import { useTheme } from '../../composables/useTheme';
import { useNavigation } from '../../composables/useNavigation';
const InteractiveMessageBroker = defineAsyncComponent(() => import('./InteractiveMessageBroker.vue'));
const InteractiveHardwareBridge = defineAsyncComponent(() => import('./InteractiveHardwareBridge.vue'));
import DigitalSignature from './DigitalSignature.vue';

const {
  profile,
  flagshipProjects,
  engineeringPrinciples,
  workExperience,

  toPersianDigits,
} = usePortfolio();
const { playClick, isMuted, toggleMute } = useAudioSynth();
const { isDark, isPaper, isLight, currentThemeLabel, nextThemeLabel, toggleTheme } = useTheme();
const { route, navigateTo } = useNavigation();

// State
const activeProjectDossier = ref(null);
const portrait = ref(null);
const activeArchTab = ref(null); // 'broker' | 'hardware'

// Floating Reading Progress & TOC Rail
const activeSectionId = ref('sec-hero');
const navSections = [
  { id: 'sec-hero', number: '۰۱', title: 'معرفی' },
  { id: 'sec-works', number: '۰۲', title: 'پروژه‌ها' },
  { id: 'sec-broker', number: '۰۳', title: 'معماری سیستم' },
  { id: 'sec-principles', number: '۰۴', title: 'دیدگاه مهندسی' },
  { id: 'sec-trajectory', number: '۰۵', title: 'سوابق شغلی' },
  { id: 'sec-about', number: '۰۶', title: 'دربارهٔ من' },
  { id: 'sec-education', number: '۰۷', title: 'تحصیلات' },
  { id: 'sec-skills', number: '۰۸', title: 'مهارت‌ها' },
  { id: 'sec-connect', number: '۰۹', title: 'ارتباط' },
];

const scrollToElementById = (id, smooth = true) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (el) {
    const yOffset = -32;
    const y = id === 'sec-hero' ? 0 : el.getBoundingClientRect().top + (window.pageYOffset || window.scrollY) + yOffset;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
  }
};

const scrollToSection = (id) => {
  playClick();
  scrollToElementById(id, true);
};

const scrollToTop = () => {
  playClick();
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
};

const updateActiveSection = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (english.value) return;
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSectionId.value = 'sec-connect';
    return;
  }

  for (let i = navSections.length - 1; i >= 0; i--) {
    const el = document.getElementById(navSections[i].id);
    if (el && el.getBoundingClientRect().top <= 80) {
      activeSectionId.value = navSections[i].id;
      return;
    }
  }
  activeSectionId.value = 'sec-hero';
};


// Sync Route <-> Expanded Project / Section Deep-Links
const syncFromRoute = (nextRoute, isInitial = false) => {
  if (!nextRoute) return;
  if (isInitial && document.getElementById(location.hash.slice(1))) {
    scrollToElementById(location.hash.slice(1), false);
    return;
  }
  if (nextRoute.isProject && nextRoute.slug) {
    const exists = flagshipProjects.value.some((p) => p.slug === nextRoute.slug);
    if (exists) {
      activeProjectDossier.value = nextRoute.slug;
      nextTick(() => {
        const id = (english.value ? 'en-' : 'project-') + nextRoute.slug;
        if (english.value) {
          const details = document.getElementById(id)?.querySelector('details');
          if (details) details.open = true;
        }
        scrollToElementById(id, !isInitial);
      });
    }
    return;
  }

  const sectionMap = {
    projects: 'sec-works',
    experience: 'sec-trajectory',
    skills: 'sec-skills',
  };
  if (sectionMap[nextRoute.section]) {
    nextTick(() => {
      setTimeout(() => {
        scrollToElementById((english.value ? 'en-' : '') + sectionMap[nextRoute.section], !isInitial);
      }, 60);
    });
  }
};

watch(
  route,
  (nextRoute) => {
    syncFromRoute(nextRoute, false);
  }
);

let frame;
const onScroll = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = null;
    updateActiveSection();
  });
};
const onResize = onScroll;

onMounted(() => {
  onScroll();
  syncFromRoute(route.value, true);
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  }
});

onUnmounted(() => {
  cancelAnimationFrame(frame);
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
  }
});

const toggleProject = (slug) => {
  playClick();
  const willOpen = activeProjectDossier.value !== slug;
  activeProjectDossier.value = willOpen ? slug : null;
  if (willOpen) {
    navigateTo(`/projects/${slug}/`, { replace: true, preserveScroll: true });
  } else if (route.value.isProject) {
    navigateTo('/', { replace: true, preserveScroll: true });
  }
};

const navigateToResume = () => {
  playClick();
  navigateTo('/resume/');
};

const handleToggleMute = () => {
  toggleMute();
  if (!isMuted.value) {
    playClick();
  }
};
const { isRtl, toggleLocale } = useI18n();
const english = computed(() => !isRtl.value);
function changeTheme() {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    toggleTheme();
    return;
  }
  document.startViewTransition(() => {
    toggleTheme();
    return nextTick();
  });
}
async function switchLanguage() {
  toggleLocale();
  if (route.value.isHome) navigateTo(english.value ? "/en/" : "/", { replace:true, preserveScroll:true });
  await nextTick();
  if (route.value.isProject) return syncFromRoute(route.value, true);
  updateActiveSection();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function openCareerProject(id) {
  if (activeProjectDossier.value !== id) toggleProject(id);
  await nextTick();
  scrollToSection('project-' + id);
}
</script>

<template>
  <div
    class="craft-container"
    :class="{ 'is-dark': isDark, 'is-light': isLight, 'is-paper': isPaper }"
    :dir="english ? 'ltr' : 'rtl'"
  >
    <!-- ═══════════════════════════════════════════════
         FLOATING READING PROGRESS & TOC RAIL
         ═══════════════════════════════════════════════ -->
    <nav v-if="!english" class="floating-toc-rail" aria-label="فهرست بخش‌های صفحه">
      <div class="toc-rail-track">
        <a
          v-for="sec in navSections"
          :key="sec.id"
          :aria-controls="sec.id"
          :href="'#' + sec.id"
          class="toc-node-btn"
          :class="{ 'is-active': activeSectionId === sec.id }"
          @click.prevent="scrollToSection(sec.id)"
          :title="sec.title"
          :aria-current="activeSectionId === sec.id ? 'true' : 'false'"
        >
          <span class="toc-dash"></span>
          <span class="toc-label-pill">
            <span class="toc-num mono-font">{{ sec.number }}</span>
            <span class="toc-title">{{ sec.title }}</span>
          </span>
        </a>
      </div>

      <button
        type="button"
        class="toc-top-btn"
        :disabled="activeSectionId === 'sec-hero'"
        :class="{ 'is-visible': activeSectionId !== 'sec-hero' }"
        @click="scrollToTop"
        title="بازگشت به ابتدای صفحه"
        aria-label="بازگشت به بالا"
      >
        <span class="top-arrow">↑</span>
      </button>
    </nav>

    <!-- ═══════════════════════════════════════════════
         01. THE MASTHEAD / IDENTITY & TELEMETRY
         ═══════════════════════════════════════════════ -->
    <header class="masthead">
      <div class="masthead-brand">
        <button class="masthead-avatar-link" type="button" @click="portrait.showModal()"
          :aria-label="english ? 'View profile photo' : 'مشاهدهٔ عکس پروفایل'">
          <picture>
            <source srcset="/Damoon-d.webp" type="image/webp" />
            <img
              src="/Damoon-d.jpg"
              :alt="english ? profile.nameEn : profile.name"
              width="80"
              height="80"
              class="masthead-avatar"
            />
          </picture>
        </button>
        <dialog ref="portrait" class="portrait" @click.self="portrait.close()" :aria-label="english ? profile.nameEn : profile.name">
          <img :src="profile.avatarWebpUrl" :alt="english ? profile.nameEn : profile.name" width="480" height="480">
          <button @click="portrait.close()" :aria-label="english ? 'Close' : 'بستن'">✕</button>
        </dialog>
        <div class="masthead-identity">
          <a :href="english ? '/en/' : '/'" class="masthead-name" @click.prevent="navigateTo(english ? '/en/' : '/')">
            <span class="name-full">{{ english ? profile.nameEn : profile.name }}</span>
            <span class="name-short">{{ english ? 'Alireza Lotfi' : profile.name }}</span>
          </a>
          <div class="masthead-status">
            <span class="pulse-indicator"></span>
            <span class="status-full">{{ english ? 'Nedapardaz & Biodaru · Tehran' : profile.statusText }}</span>
            <span class="status-short">{{ english ? 'Software Eng. · Tehran' : profile.statusText }}</span>
          </div>
        </div>
      </div>

      <nav class="masthead-actions" :aria-label="english ? 'Page tools' : 'ابزارهای بالای صفحه'">
        <button class="masthead-btn" @click="switchLanguage">{{ english ? 'فارسی' : 'EN' }}</button>

        <button
          type="button"
          class="masthead-btn mute-toggle"
          @click="handleToggleMute"
          :aria-pressed="isMuted ? 'true' : 'false'"
          :aria-label="english ? (isMuted ? 'Enable audio' : 'Mute audio') : (isMuted ? 'فعال کردن افکت صوتی' : 'بی‌صدا کردن افکت صوتی')"
          :title="english ? (isMuted ? 'Enable audio' : 'Mute audio') : (isMuted ? 'فعال کردن افکت صوتی' : 'بی‌صدا کردن افکت صوتی')"
        >
          <span aria-hidden="true">{{ isMuted ? '🔇' : '🔊' }}</span>
        </button>

        <button
          type="button"
          class="masthead-btn theme-toggle"
          @click="changeTheme"
          :title="english ? 'Switch theme' : `تغییر تم به ${nextThemeLabel}`"
        >
          <span>{{ english ? (isLight ? 'Light' : isDark ? 'Dark' : 'Paper') : currentThemeLabel }}</span>
        </button>
      </nav>
    </header>

    <!-- ═══════════════════════════════════════════════
         02. EDITORIAL INTRO / EXECUTIVE STATEMENT
         ═══════════════════════════════════════════════ -->
    <section :id="english ? 'en-sec-hero' : 'sec-hero'" class="editorial-hero">
      <div>
        <template v-if="english">
          <div class="specialty">Software engineer · .NET & real-time systems</div>
          <h1 class="hero-statement">I build systems<br><em>people count on.</em></h1>
          <p class="hero-subtext">For over five years, I’ve built software for banks and businesses, from branch queue systems to donor verification and online training.</p>
        </template>
        <template v-else>
          <div class="specialty">مهندس نرم‌افزار <bdi dir="ltr">.NET</bdi> · بک‌اند و سیستم‌های بلادرنگ</div>
          <h1 class="hero-statement">سیستم‌هایی می‌سازم که<br><em>باید همیشه کار کنند.</em></h1>
          <p class="hero-subtext">{{ profile.heroSubtext }}</p>
        </template>
        <div class="hero-links">
          <button @click="scrollToSection(english ? 'en-sec-works' : 'sec-works')">{{ english ? 'View projects' : 'مشاهدهٔ پروژه‌ها' }} ↓</button>
          <a class="hero-cta-btn" :href="english ? '/resume/?lang=en' : '/resume/'" @click.prevent="navigateToResume">{{ english ? 'Résumé' : 'رزومه قابل چاپ' }} ↗</a>
          <a :href="english ? '#en-sec-connect' : '#sec-connect'" @click.prevent="scrollToSection(english ? 'en-sec-connect' : 'sec-connect')">{{ english ? 'Contact' : 'ارتباط' }}</a>
        </div>
      </div>
      <QueueTicket id="queue-demo" :english="english" />
    </section>
    <EnglishPortfolio v-if="english" :projects="flagshipProjects" />
    <div v-if="!english" class="persian-content" dir="rtl">


    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         03. SELECTED WORK / INTERACTIVE INDEX
         ═══════════════════════════════════════════════ -->
    <section id="sec-works" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">پروژه‌های منتخب</h2>
        <span class="section-count mono-font">{{ toPersianDigits(flagshipProjects.length) }} پروژه و نمونه معماری</span>
      </div>

      <div
        class="editorial-works-stream"
        :class="{ 'has-expanded': Boolean(activeProjectDossier) }"
      >
        <article
          v-for="item in flagshipProjects"
          :key="item.slug"
          :id="`project-${item.slug}`"
          class="work-row"
          :class="{ 'is-expanded': activeProjectDossier === item.slug }"
        >
          <div class="work-row-main" @click="toggleProject(item.slug)">
            <!-- Title & Index Header -->
            <div class="work-header">
              <ProjectCover :slug="item.slug" />
              <div class="work-title-wrap">
                <h3 class="work-title">{{ item.title }}</h3>
                <span class="work-client">{{ item.client }}</span>
              </div>
              <a
                :href="'/projects/' + item.slug + '/'"
                @click.prevent
                class="work-toggle-btn"
                :class="{ active: activeProjectDossier === item.slug }"
                :aria-expanded="activeProjectDossier === item.slug ? 'true' : 'false'"
              >
                <span>{{ activeProjectDossier === item.slug ? 'بستن جزئیات' : 'بررسی فنی' }}</span>
                <span class="toggle-arrow">{{ activeProjectDossier === item.slug ? '▲' : '▼' }}</span>
              </a>
            </div>

            <p class="work-tagline">{{ item.tagline }}</p>


            <div v-if="item.links?.length" class="work-tags-row">
              <div class="work-ext-links" @click.stop>
                <a v-if="item.slug === 'lyra-music-player'" class="career-link" href="/lyra/">معرفی لایرا ↗</a>
                <a
                  v-for="lnk in item.links"
                  :key="lnk.url"
                  :href="lnk.url"
                  target="_blank"
                  rel="noopener"
                  class="work-store-link"
                >
                  <span>دریافت از {{ lnk.title }}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Structured Technical Dossier -->
          <Transition name="expand-dossier">
            <div v-if="activeProjectDossier === item.slug" class="work-dossier">
              <div class="dossier-capsule">
              <ProjectLink :slug="item.slug" />
                <div class="dossier-capsule-header">
                  <span class="capsule-title">جزئیات فنی و ساختار سیستم</span>
                  <span class="capsule-period mono-font">{{ item.period }}</span>
                </div>

                <div class="work-tags-list">
                  <span v-for="tag in item.tags" :key="tag" class="work-tag" dir="ltr">{{ tag }}</span>
                </div>

                <!-- Metrics Strip: Strict RTL order (Label first, then Value) -->
                <div class="work-metrics-strip">
                  <div v-for="(m, idx) in item.metrics" :key="idx" class="metric-pill">
                    <span class="metric-lbl">{{ m.label }}:</span>
                    <span class="metric-val mono-font" dir="auto">{{ m.value }}</span>
                  </div>
                </div>
                <ProjectStack :steps="item.pipeline" />
                <TrainingGallery v-if="item.slug === 'biodaroo-training-suite'" />

                <LyraGallery v-if="item.slug === 'lyra-music-player'" />
                <div class="dossier-grid">
                  <div class="dossier-card challenge-card">
                    <div class="card-tag-row">
                      <span class="card-badge challenge-badge">مسئله و بستر پروژه</span>
                    </div>
                    <p class="card-body-text">{{ item.challenge }}</p>
                  </div>

                  <div class="dossier-card approach-card">
                    <div class="card-tag-row">
                      <span class="card-badge approach-badge">راهکار و پیاده‌سازی</span>
                    </div>
                    <p class="card-body-text">{{ item.approach }}</p>
                  </div>
                </div>

                <div class="dossier-card impact-card">
                  <div class="card-tag-row">
                    <span class="card-badge impact-badge">نتیجه و خروجی</span>
                  </div>
                  <p class="card-body-text highlight">{{ item.impact }}</p>
                </div>
              </div>
            </div>
          </Transition>
        </article>
      </div>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         03.5 EXPLORABLE SYSTEM ARCHITECTURES (DUAL LAB)
         ═══════════════════════════════════════════════ -->
    <section v-if="!english" id="sec-broker" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">کاوش تعاملی معماری</h2>
        <span class="section-count mono-font">برای شروع یک شبیه‌ساز انتخاب کنید</span>
      </div>

      <div class="arch-tab-switcher-row">
        <button
          type="button"
          class="arch-tab-pill-btn"
          :class="{ active: activeArchTab === 'broker' }"
          :aria-expanded="activeArchTab === 'broker'"
          @click="activeArchTab = activeArchTab === 'broker' ? null : 'broker'; playClick()"
        >
          <span class="tab-idx mono-font">۰۱</span>
          <span>کارگزار پیام (<bdi dir="ltr">Message Broker FIFO</bdi>)</span>
        </button>
        <button
          type="button"
          class="arch-tab-pill-btn"
          :class="{ active: activeArchTab === 'hardware' }"
          :aria-expanded="activeArchTab === 'hardware'"
          @click="activeArchTab = activeArchTab === 'hardware' ? null : 'hardware'; playClick()"
        >
          <span class="tab-idx mono-font">۰۲</span>
          <span>ارتباط سخت‌افزار و دسکتاپ (<bdi dir="ltr">RS-485 / WPF</bdi>)</span>
        </button>
      </div>

      <Transition name="fade-fast" mode="out-in">
        <InteractiveMessageBroker v-if="activeArchTab === 'broker'" key="broker" />
        <InteractiveHardwareBridge v-else-if="activeArchTab === 'hardware'" key="hardware" />
      </Transition>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         04. ENGINEERING PRINCIPLES / INSIGHTS
         ═══════════════════════════════════════════════ -->
    <section id="sec-principles" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">دیدگاه مهندسی</h2>
        <span class="section-count mono-font">اصول کاری در عمل</span>
      </div>

      <details class="principles-more"><summary>اصول کاری من</summary>
      <div class="principles-grid">
        <div v-for="pr in engineeringPrinciples" :key="pr.number" class="principle-item">
          <span class="principle-num mono-font">{{ pr.number }}</span>
          <h3 class="principle-title">{{ pr.title }}</h3>
          <p class="principle-desc">{{ pr.description }}</p>
        </div>
      </div>
      </details>
      <div class="field-notes">
        <h3>یادداشت‌های فنی</h3>
        <details>
          <summary>وقتی کاغذ کیوسک تمام می‌شود، چه بر سر نوبت می‌آید؟</summary>
          <p>ممکن است شماره در پایگاه داده ثبت شده باشد و چاپگر چند لحظه بعد خطا بدهد. در این حالت، شماره را روی صفحه نشان می‌دهیم و برای چاپ مجدد همان شناسه را می‌فرستیم. با این روش، تلاش دوباره برای چاپ جای مشتری را در صف عوض نمی‌کند.</p>
        </details>
        <details>
          <summary>چطور دلیل کندی صف را پیدا کنیم؟</summary>
          <p>برای هر پیام سه زمان را ثبت می‌کنیم. پیام چه زمانی وارد صف شد، پردازش چه زمانی شروع شد و چه زمانی تمام شد؟ اگر بیشتر زمان صرف انتظار شده، ظرفیت مصرف‌کننده‌ها را بررسی می‌کنیم. اگر اجرای کار طول کشیده، زمان پاسخ پایگاه داده و سرویس‌های وابسته را جداگانه اندازه می‌گیریم.</p>
        </details>
      </div>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         05. CAREER TRAJECTORY
         ═══════════════════════════════════════════════ -->
    <section id="sec-trajectory" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">مسیر حرفه‌ای</h2>
        <span class="section-count mono-font">سوابق شغلی</span>
      </div>

      <div class="trajectory-list">
        <div v-for="job in workExperience" :key="job.id" class="trajectory-item">
          <div class="trajectory-header">
            <h3 class="trajectory-role">{{ job.title }}</h3>
            <span class="trajectory-period mono-font">{{ job.period }}</span>
          </div>
          <span class="trajectory-company">{{ job.company }}</span>
          <p class="trajectory-desc">{{ job.summary }}</p>
          <button class="career-link" @click="openCareerProject(job.id === 1 ? 'legacy-queue-systems' : 'biodaru-qms')">مشاهدهٔ معماری پروژه ↖</button>
        </div>
      </div>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         06. TECHNICAL SKILLS MATRIX
         ═══════════════════════════════════════════════ -->
    </div>
    <ProfileDetails :english="english" />
    <ContactSection :english="english" />
    <footer class="editorial-colophon">
      <nav class="site-links" :aria-label="english ? 'More pages' : 'صفحه‌های سایت'">
        <a v-if="english" href="/">{{ profile.name }}</a>
        <template v-else>
          <a href="/projects/">پروژه‌ها</a>
          <a href="/experience/">سوابق</a>
          <a href="/skills/">مهارت‌ها</a>
          <a href="/en/" lang="en" dir="ltr">English</a>
        </template>
      </nav>
      <div class="colophon-signature-row">
        <DigitalSignature :theme="isDark ? 'dark' : isPaper ? 'paper' : 'light'" />
      </div>
      <div class="colophon-bottom">
        <span class="colophon-copy mono-font">
          © {{ new Date().getFullYear() }} • {{ english ? profile.nameEn + ' · Tehran, Iran' : profile.name + ' — تهران، ایران' }}
        </span>
        <button
          type="button"
          class="colophon-top-link"
          @click="scrollToTop"
          :aria-label="english ? 'Back to top' : 'بازگشت به بالای صفحه'"
        >
          ↑ {{ english ? 'Back to top' : 'بازگشت به بالا' }}
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.site-links {display:flex;flex-wrap:wrap;justify-content:center;gap:8px 20px;font-size:.88rem}
.site-links a {color:var(--text-secondary);text-underline-offset:4px}
.site-links a:hover {color:var(--accent-ink)}
.craft-container[dir=ltr] { direction: ltr; text-align: left; }
.craft-container.is-paper { --accent-ink: #984020; --search-bg: #f8f4ec; }
.craft-container.is-dark { --accent-ink: #89f4c4; --search-bg: #102024; }
.craft-container {
  --accent-ink: #087354;
  --search-bg: white;
  max-width: 1000px;


  margin: 0 auto;
  padding: 44px 24px 80px;
  color: var(--text-main);
  font-family: var(--font-sans);
  line-height: 1.8;
  position: relative;
  z-index: 1;
  direction: rtl;
  text-align: right;
}

@media (max-width: 640px) {
  .craft-container {
    padding: 22px 16px 60px;
  }
}

.mono-font {
  font-family: var(--font-mono);
}

/* ─── FLOATING READING PROGRESS & TOC RAIL ─── */
.floating-toc-rail {
  position: fixed;
  right: clamp(18px, 2.5vw, 40px);
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  z-index: 95;
  user-select: none;
  direction: rtl;
}

@media (max-width: 1160px), (max-height: 440px) {
  .floating-toc-rail {
    display: none;
  }
}

.toc-rail-track {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: clamp(0px, 1vh, 12px);
  position: relative;
  padding: 8px 0;
}

.toc-rail-track::before {
  content: '';
  position: absolute;
  top: 8px;
  bottom: 8px;
  right: 5px;
  width: 1px;
  background: var(--panel-border);
  opacity: 0.65;
  z-index: 1;
}

.toc-node-btn {
  text-decoration: none;
  font-size: .85rem;
  background: none;
  border: none;
  padding: 4px 0;
  min-height: 36px;
  width: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  position: relative;
  z-index: 2;
  font-family: inherit;
  direction: rtl;
}

.toc-dash {
  width: 11px;
  height: 2px;
  background: var(--text-soft);
  opacity: 0.45;
  border-radius: 2px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  flex-shrink: 0;
}

.toc-node-btn:hover .toc-dash {
  width: 18px;
  opacity: 0.95;
  background: var(--text-main);
}

.toc-node-btn.is-active .toc-dash {
  width: 24px;
  height: 3px;
  opacity: 1;
  background: var(--neon);
}

.toc-label-pill {
  position: absolute;
  right: 36px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  font-size: 0.72rem;
  color: var(--text-soft);
  opacity: 0;
  transform: translateX(6px);
  pointer-events: none;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.toc-node-btn:focus-visible .toc-label-pill,
.toc-node-btn:hover .toc-label-pill,
.toc-node-btn.is-active .toc-label-pill {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0);
}

.toc-node-btn.is-active .toc-label-pill {
  color: var(--text-main);
  font-weight: 750;
  border-color: var(--neon);
}

.toc-num {
  font-size: 0.68rem;
  color: var(--neon);
  font-weight: 700;
}

.toc-top-btn {
  margin-top: 6px;
  margin-right: -8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  color: var(--text-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  cursor: pointer;
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
  transition: all 0.25s ease;
}

.toc-top-btn.is-visible {
  opacity: 0.85;
  transform: translateY(0);
  pointer-events: auto;
}

.toc-top-btn:hover {
  opacity: 1;
  color: var(--text-main);
  border-color: var(--neon);
}

/* ─── 01. MASTHEAD ─── */
.masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 24px;
  gap: 16px;
  flex-wrap: wrap;
}

.masthead-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.portrait {
  border: none; padding: 0; border-radius: 22px; background: transparent;
  margin: auto; width: min(90vw, 76dvh, 480px);
}
.portrait::backdrop { background: #051514cf; }
.portrait img { display: block; width: 100%; height: auto; }
.portrait button {
  position: absolute; top: 12px; right: 12px; background: #102525e6; border: 1px solid #ffffff40;
  color: white; width: 40px; height: 40px; border-radius: 50%; cursor: pointer;
  display: grid; place-items: center; font-size: 1rem;
}
.masthead-avatar-link {
  cursor: zoom-in; border: 0; padding: 0; background: transparent;
  display: block;
  flex-shrink: 0;
  border-radius: 50%;
}

.masthead-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 1.5px solid var(--panel-border);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transition: transform 0.25s ease, border-color 0.25s ease;
}

.masthead-avatar-link:hover .masthead-avatar {
  transform: scale(1.04);
  border-color: var(--neon);
}

.masthead-identity {
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-align: right;
}

.masthead-name {
  font-size: 1.22rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
}
.name-short, .status-short { display: none; }

.masthead-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--text-soft);
}

.pulse-indicator {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
  animation: pulseDot 2s infinite ease-in-out;
}

@keyframes pulseDot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}

.masthead-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.masthead-btn {
  background: var(--item-bg);
  border: 1px solid var(--panel-border);
  color: var(--text-secondary);
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 0.81rem;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.masthead-btn.mute-toggle {
  padding: 5px 9px;
  font-size: 0.86rem;
}

.masthead-btn:hover {
  color: var(--text-main);
  border-color: var(--neon);
  background: var(--item-hover-bg);
}

/* ─── 02. EDITORIAL HERO ─── */
.editorial-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 34%;
  align-items: center;
  gap: 6%;
  --ink: #087354;
  padding: 32px 0 24px;
  text-align: right;
}
.is-dark .editorial-hero { --ink: #89f4c4; }
.is-paper .editorial-hero { --ink: #984020; }
.specialty { color: var(--ink); font-size: .88rem; font-weight: 700; margin-bottom: 16px; }
.craft-container[dir=ltr] { font-family: 'Inter Portfolio', system-ui, sans-serif; }
[dir=ltr] .editorial-hero { text-align: left; }
[dir=ltr] .hero-statement { font-size: clamp(2rem,4.2vw,3.55rem); line-height: 1.09; letter-spacing: -.05em; }
[dir=ltr] .hero-subtext { line-height: 1.65; text-align: left; }
.hero-statement em { color: var(--ink); font-style: normal; }
.hero-links { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.hero-links > * {
  padding: 10px 15px;
  font: inherit;
  font-weight: 700;
  font-size: .95rem;
  color: var(--text-main);
  text-decoration: none;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  cursor: pointer;
}
.hero-links button { color: white; background: var(--ink); border-color: transparent; }
.is-dark .hero-links button { color: #102725; }
.hero-links > *:hover { box-shadow: 0 0 0 2px var(--ink); }
@media(max-width: 800px) {
  .editorial-hero { grid-template-columns: 1fr; gap: 32px; padding-top: 16px; }
  .editorial-hero .queue { width: min(100%, 400px); justify-self: center; box-sizing: border-box; }
}

.hero-statement {
  font-size: clamp(1.65rem, 4.2vw, 2.95rem);
  font-weight: 850;
  line-height: 1.48;
  color: var(--text-main);
  margin: 0 0 20px 0;
  letter-spacing: -0.02em;
}

.is-light .hero-statement {
  color: #09090b;
}

.hero-subtext {
  font-size: 1.05rem;
  line-height: 1.95;
  color: var(--text-secondary);
  margin: 0;
}

.is-light .hero-subtext {
  color: #27272a;
}

/* ─── REACTIVE HAIRLINE DIVIDERS ─── */
.hairline-divider {
  width: 100%;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--panel-border) 15%,
    var(--panel-border) 85%,
    transparent 100%
  );
  margin: clamp(18px, 2.4vw, 30px) 0;
}

/* ─── SECTION COMMON ─── */
.section-container {
  padding: 8px 0;
  text-align: right;
}

.section-eyebrow-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 26px;
}

.section-title {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0;
}

.section-count {
  font-size: 0.8rem;
  color: var(--text-soft);
}

/* ─── 03. SELECTED WORKS ─── */
.editorial-works-stream {
  gap:20px;
  display: flex;
  flex-direction: column;
}

.work-row {
  border: 1px solid var(--panel-border);
  padding: clamp(14px, 2vw, 22px);
  border-radius: 18px;
  transition: background .2s, border-color .2s;
}
.work-row:hover, .work-row:focus-within, .work-row.is-expanded {
  border-color: var(--accent-ink);
}
.work-row-main .work-title-wrap { display: grid; gap: 3px; }
.work-row-main .work-header { gap: 14px; align-items: center; }
.dossier-capsule .work-tagline { margin-bottom: 12px; }
.dossier-capsule .work-tags-list { gap: 6px; }
.dossier-capsule .work-tag { border: none; background: transparent; padding: 0; }
.dossier-capsule .work-tag + .work-tag { border-inline-start: 1px solid var(--panel-border); border-radius: 0; padding-inline-start: 10px; }
.dossier-capsule .metric-pill { flex-wrap: wrap; }
@media (max-width: 640px) {
  .work-row-main .work-header { display: grid; grid-template-columns: auto 1fr; gap: 10px; }
  .work-row-main .work-toggle-btn { grid-column: 2; justify-self: start; }
}
.work-row:hover {
  background: var(--item-hover-bg);
}

.is-dark .work-row:hover {
  background: rgba(148, 163, 184, 0.05);
}

.work-row.is-expanded {
  background: rgba(148, 163, 184, 0.05);
}

.is-light .work-row.is-expanded {
  background: #fafafa;
}

.is-paper .work-row.is-expanded {
  background: #fbf7ee;
}

.work-row-main {
  cursor: pointer;
}

.work-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 12px;
}

@media (max-width: 560px) {
  .work-header {
    flex-wrap: wrap;
  }
}

.work-index {
  font-size: 0.9rem;
  font-weight: 800;
  color: var(--text-soft);
  padding-top: 3px;
}

.work-title-wrap {
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: baseline;
  gap: 8px 12px;
  flex-wrap: wrap;
}

.work-title {
  font-size: 1.12rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0;
  line-height: 1.45;
}

.work-client {
  font-size: 0.84rem;
  color: var(--text-soft);
}

.principles-more summary { cursor:pointer; color:var(--accent-ink); font-weight:650; padding-block:12px; }
.work-toggle-btn {
  text-decoration:none;
  background: var(--item-bg);
  border: 1px solid var(--panel-border);
  border-radius: 6px;
  color: var(--text-secondary);
  padding: 5px 11px;
  font-size: 0.78rem;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.work-toggle-btn:hover,
.work-toggle-btn.active {
  color: var(--text-main);
  border-color: var(--neon);
  background: var(--item-hover-bg);
}

.toggle-arrow {
  font-size: 0.65rem;
}

.work-tagline {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 14px 0;
  line-height: 1.78;
}

.work-metrics-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-bottom: 14px;
  direction: rtl;
}

.metric-pill {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-size: 0.82rem;
}

.metric-lbl {
  color: var(--text-soft);
  font-weight: 600;
}

.metric-val {
  font-weight: 750;
  color: var(--text-main);
}

.work-tags-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  flex-wrap: wrap;
}

.work-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.work-tag {
  font-size: 0.75rem;
  padding: 3px 8px;
  background: var(--item-hover-bg);
  color: var(--text-secondary);
  border-radius: 4px;
  border: 1px solid var(--panel-border);
  font-family: var(--font-mono);
  font-weight: 600;
}

.work-ext-links {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.work-store-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.77rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--neon);
  color: var(--neon);
  background: transparent;
  transition: all 0.2s ease;
}

.work-store-link:hover {
  background: var(--neon);
  color: #ffffff;
}

/* ─── WORK DOSSIER ─── */
.work-dossier {
  padding-top: 18px;
  margin-top: 18px;
  border-top: 1px dashed var(--panel-border);
}

.dossier-capsule {
  border-radius: 12px;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  border: 1px solid var(--panel-border);
  background: var(--panel-bg);
}

@media (max-width: 640px) {
  .dossier-capsule {
    padding: 16px 14px;
  }
}

.dossier-capsule-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--panel-border);
}

.capsule-title {
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--text-main);
}

.capsule-period {
  font-size: 0.78rem;
  color: var(--text-soft);
}

/* ─── ARCHITECTURE PIPELINE (STRICT RTL) ─── */
.dossier-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

@media (max-width: 680px) {
  .dossier-grid {
    grid-template-columns: 1fr;
  }
}

.dossier-card {
  padding: 15px 16px;
  border-radius: 8px;
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-tag-row {
  display: flex;
  align-items: center;
}

.card-badge {
  font-size: 0.74rem;
  font-weight: 750;
  padding: 2px 8px;
  border-radius: 4px;
}

.challenge-badge {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.approach-badge {
  background: rgba(56, 189, 248, 0.14);
  color: #0284c7;
}

.impact-badge {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.card-body-text {
  font-size: 0.89rem;
  line-height: 1.85;
  color: var(--text-secondary);
  margin: 0;
  text-align: right;
}

.card-body-text.highlight {
  color: var(--text-main);
  font-weight: 600;
}

.impact-card {
  border-right: 3px solid #10b981;
}

/* ─── 04. PRINCIPLES GRID ─── */
.principles-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

@media (max-width: 768px) {
  .principles-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }
}

.principle-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  border-radius: 10px;
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
}

.principle-num {
  font-size: 0.8rem;
  color: var(--neon);
  font-weight: 800;
}

.principle-title {
  font-size: 0.98rem;
  font-weight: 750;
  color: var(--text-main);
  margin: 0;
}

.principle-desc {
  font-size: 0.87rem;
  line-height: 1.85;
  color: var(--text-secondary);
  margin: 0;
  text-align: right;
}

/* ─── 05. CAREER TRAJECTORY ─── */
.trajectory-list {
  border-inline-start: 1px solid var(--panel-border);
  margin-inline-start: 8px;
  padding-inline-start: 28px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.trajectory-item::before {
  content: '';
  position: absolute;
  inset-inline-start: -34px;
  top: 10px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--accent-ink);
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent-ink) 13%, transparent);
}
.career-link {
  align-self: flex-start;
  font: inherit;
  font-weight: 700;
  font-size: .9rem;
  cursor: pointer;
  background: transparent;
  border: none;
  padding: 6px 0;
  color: var(--accent-ink);
}
.career-link:hover { text-decoration: underline; }
.trajectory-item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.trajectory-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.trajectory-role {
  font-size: 1.04rem;
  font-weight: 750;
  color: var(--text-main);
  margin: 0;
}

.trajectory-period {
  font-size: 0.82rem;
  color: var(--text-soft);
}

.trajectory-company {
  font-size: 0.88rem;
  color: var(--neon);
  font-weight: 600;
}

.trajectory-desc {
  font-size: 0.92rem;
  line-height: 1.85;
  color: var(--text-secondary);
  margin: 0;
  text-align: right;
}

/* ─── 06. SKILLS MATRIX ─── */
.editorial-colophon {
  margin-top: 20px;
  padding-top: 24px;
  border-top: 1px solid var(--panel-border);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.colophon-signature-row {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-bottom: 10px;
}

.colophon-bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--text-soft);
}

.colophon-top-link {
  background: transparent;
  border: none;
  padding: 2px 6px;
  font-family: inherit;
  font-size: 0.78rem;
  color: var(--text-soft);
  cursor: pointer;
  transition: color 0.2s ease;
}

.colophon-top-link:hover {
  color: var(--neon);
}

/* ─── GALLERY BADGE ─── */
.work-gallery-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--item-hover-bg);
  border: 1px solid var(--panel-border);
  color: var(--neon);
  font-weight: 600;
}

.expand-dossier-enter-active,
.expand-dossier-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.expand-dossier-enter-from,
.expand-dossier-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: opacity 0.2s ease;
}

.fade-fast-enter-from,
.fade-fast-leave-to {
  opacity: 0;
}

/* Architecture Switcher Row */
.arch-tab-switcher-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 16px 0 8px;
  flex-wrap: wrap;
}

.arch-tab-pill-btn {
  background: var(--item-bg);
  border: 1px solid var(--panel-border);
  border-radius: 999px;
  padding: 8px 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.arch-tab-pill-btn:hover {
  color: var(--text-main);
  border-color: var(--neon);
}

.arch-tab-pill-btn.active {
  background: var(--neon);
  border-color: var(--neon);
  color: #ffffff;
}

.tab-idx {
  font-size: 0.72rem;
  opacity: 0.88;
}
.craft-container :deep(.step-idx),
.craft-container :deep(.sig-label),
.craft-container .tab-idx { color: currentColor; opacity: 1; }
.field-notes { margin-top: 32px; }
.field-notes details { padding: 14px 0; border-top: 1px solid var(--panel-border); }
.field-notes summary { cursor: pointer; font-weight: 700; color: var(--accent-ink); }
.field-notes p { line-height: 2; max-width: 72ch; }
@media(prefers-reduced-motion: reduce) {
  .craft-container :deep(*) { animation: none !important; transition: none !important; }
}

.masthead-actions { flex-wrap: wrap; }
@media(max-width: 700px) {
  .masthead { padding-bottom: 12px; gap: 8px; flex-wrap: nowrap; }
  .masthead-brand { gap: 10px; min-width: 0; flex: 1; }
  .masthead-avatar { width: 48px; height: 48px; }
  .masthead-identity { min-width: 0; gap: 1px; }
  .masthead-name { font-size: 0.96rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .name-full, .status-full { display: none; }
  .name-short, .status-short { display: inline; }
  .masthead-status { font-size: 0.7rem; gap: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .masthead-actions { gap: 5px; flex-wrap: nowrap; flex-shrink: 0; }
  .masthead-btn { padding: 4px 8px; font-size: 0.75rem; }
  .masthead-btn.mute-toggle { padding: 4px 6px; font-size: 0.78rem; }
  .editorial-hero { padding-block: 16px; gap: 22px; }
  .hero-links { margin-top: 16px; gap: 7px; }
  .hero-links > * { font-size: .85rem; padding: 9px 10px; }
  .section-eyebrow-row { margin-bottom: 16px; }
}
@media (min-width:1161px) and (max-width:1320px) {
  .floating-toc-rail { right: 12px; }

  .toc-node-btn.is-active:not(:hover):not(:focus-visible) .toc-label-pill { opacity:0; pointer-events:none; }
}
@media (max-height:540px) {
  .toc-rail-track { gap:0; }
  .toc-node-btn { padding:0; }
}

@font-face {
  font-family:'Inter Portfolio';
  src:url('@fontsource-variable/inter/files/inter-latin-standard-normal.woff2') format('woff2');
  font-weight:100 900;
  font-display:swap;
}
.specialty, .section-title { display:flex; align-items:center; gap:.45em; }
.specialty::before, .section-title::before { content:''; width:1.55rem; height:2px; background:var(--accent-ink); flex:none; }
.hero-subtext { max-width:52ch; text-wrap:pretty; }
.hero-links > * { min-height:44px; display:inline-flex; align-items:center; justify-content:center; border-radius:12px; }
.editorial-works-stream { gap:12px; }
.work-row { border-radius:14px; scroll-margin-block-start:24px; }
@media(min-width:950px) {
  .hero-statement { font-size:clamp(2.8rem,4.6vw,3.55rem); line-height:1.38; }
  [dir=ltr] .hero-statement { font-size:clamp(2.75rem,4.45vw,3.8rem); }
  .editorial-hero { padding-block:46px; }
  .work-row { padding:26px 28px; }
}
@media(max-width:600px) {
  .specialty { display:block; font-size:.8rem; }
  .specialty::before { display:none; }
  .hero-statement { font-size:clamp(1.6rem,7.8vw,2.4rem); margin-bottom:12px; }
  .hero-links { display:grid; grid-template-columns:auto auto auto; }
  .hero-links > * { padding-inline:4px; }
  .section-title::before { width:1rem; }
}
@media(prefers-reduced-motion:no-preference) {
  .hero-links > *, .work-row { transition:transform .2s ease, background .2s, border-color .2s; }
  .hero-links > *:hover { transform:translateY(-2px); }
  .work-dossier { animation:reveal .24s ease-out; }
}
@keyframes reveal { from { opacity:0; transform:translateY(6px); } }
</style>
