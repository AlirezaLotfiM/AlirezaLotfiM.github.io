<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { usePortfolio } from '../../composables/usePortfolio';
import { useAudioSynth } from '../../composables/useAudioSynth';
import { useTheme } from '../../composables/useTheme';
import { useNavigation } from '../../composables/useNavigation';
import InteractiveMessageBroker from './InteractiveMessageBroker.vue';
import InteractiveHardwareBridge from './InteractiveHardwareBridge.vue';
import DigitalSignature from './DigitalSignature.vue';

const {
  profile,
  flagshipProjects,
  engineeringPrinciples,
  workExperience,
  skillDomains,
  toPersianDigits,
} = usePortfolio();
const { playClick, isMuted, toggleMute } = useAudioSynth();
const { isDark, isPaper, isLight, currentThemeLabel, nextThemeLabel, toggleTheme } = useTheme();
const { route, navigateTo } = useNavigation();

// State
const activeProjectDossier = ref(null);
const emailCopied = ref(false);
const tehranTime = ref('');
const activeArchTab = ref('broker'); // 'broker' | 'hardware'

// Floating Reading Progress & TOC Rail
const activeSectionId = ref('sec-hero');
const navSections = [
  { id: 'sec-hero', number: '۰۱', title: 'معرفی' },
  { id: 'sec-works', number: '۰۲', title: 'پروژه‌ها' },
  { id: 'sec-broker', number: '۰۳', title: 'معماری سیستم' },
  { id: 'sec-principles', number: '۰۴', title: 'دیدگاه مهندسی' },
  { id: 'sec-trajectory', number: '۰۵', title: 'سوابق شغلی' },
  { id: 'sec-skills', number: '۰۶', title: 'مهارت‌ها' },
  { id: 'sec-connect', number: '۰۷', title: 'ارتباط' },
];

const scrollToElementById = (id, smooth = true) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (el) {
    const yOffset = -32;
    const y = el.getBoundingClientRect().top + (window.pageYOffset || window.scrollY) + yOffset;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
  }
};

const scrollToSection = (id) => {
  playClick();
  scrollToElementById(id, true);
};

const scrollToTop = () => {
  playClick();
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const updateActiveSection = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const scrollPosition = (window.scrollY || window.pageYOffset) + 200;

  for (let i = navSections.length - 1; i >= 0; i--) {
    const el = document.getElementById(navSections[i].id);
    if (el && el.offsetTop <= scrollPosition) {
      activeSectionId.value = navSections[i].id;
      return;
    }
  }
  activeSectionId.value = 'sec-hero';
};

// Scroll-Driven Sticky Showcase for Nava
const navaScrollWrapperRef = ref(null);
const navaTrackRef = ref(null);
const navaScrollProgress = ref(0);
const activeNavaSlideIndex = ref(0);
const navaTrackTranslateX = ref(0);

// Fullscreen Lightbox Modal
const activeLightbox = ref(null);

const openLightbox = (project, index) => {
  playClick();
  activeLightbox.value = { project, index };
};

const closeLightbox = () => {
  playClick();
  activeLightbox.value = null;
};

const nextLightbox = () => {
  if (!activeLightbox.value) return;
  playClick();
  const list = activeLightbox.value.project.screenshots;
  activeLightbox.value.index = (activeLightbox.value.index + 1) % list.length;
};

const prevLightbox = () => {
  if (!activeLightbox.value) return;
  playClick();
  const list = activeLightbox.value.project.screenshots;
  activeLightbox.value.index = (activeLightbox.value.index - 1 + list.length) % list.length;
};

const handleKeydown = (e) => {
  if (!activeLightbox.value) return;
  if (e.key === 'Escape') {
    closeLightbox();
  } else if (e.key === 'ArrowLeft') {
    // Leftward in RTL advances to Next slide
    nextLightbox();
  } else if (e.key === 'ArrowRight') {
    // Rightward in RTL returns to Previous slide
    prevLightbox();
  }
};

const getDomElement = (target) => {
  if (!target) return null;
  if (Array.isArray(target)) {
    return target.find((el) => el && el.nodeType === 1) || target[0] || null;
  }
  return target && target.nodeType === 1 ? target : null;
};

// Compute clamped horizontal offset so the active slide is ALWAYS 100% visible (zero right-edge clipping)
const computeSlideTargetOffset = (track, viewport, index, count) => {
  const viewportWidth = viewport ? viewport.clientWidth : 720;
  const trackWidth = track.scrollWidth;
  const maxOverflow = Math.max(trackWidth - viewportWidth, 0);
  if (maxOverflow <= 0 || index <= 0) return 0;
  if (index >= count - 1) return maxOverflow;

  const cards = track.querySelectorAll('.phone-mockup-card');
  const card = cards[index];
  if (!card) {
    return (index / (count - 1)) * maxOverflow;
  }

  // In RTL flex track, Slide 0 starts near the right edge of track (offsetLeft = trackWidth - cardWidth).
  // Distance from the right edge of track to the center of `card`:
  const cardRightFromTrackRight = trackWidth - (card.offsetLeft + card.offsetWidth);
  const desiredCenterShift = cardRightFromTrackRight + card.offsetWidth / 2 - viewportWidth / 2;
  return Math.min(Math.max(desiredCenterShift, 0), maxOverflow);
};

const updateNavaScroll = () => {
  if (typeof window === 'undefined') return;
  if (activeProjectDossier.value !== 'nava-music-player') return;

  const wrapper =
    getDomElement(navaScrollWrapperRef.value) ||
    document.querySelector('.scroll-driven-gallery-wrapper');
  const track = getDomElement(navaTrackRef.value) || document.querySelector('.phone-track');
  if (!wrapper || !track) return;

  const rect = wrapper.getBoundingClientRect();
  const stickyFrame = wrapper.querySelector('.sticky-gallery-frame');
  const stickyTopOffset = stickyFrame
    ? parseInt(window.getComputedStyle(stickyFrame).top, 10) || 40
    : 40;
  const totalPinDistance = wrapper.offsetHeight - window.innerHeight;

  if (totalPinDistance <= 0) {
    // Mobile / non-sticky mode: keep user-selected or initial slide (0) centered without scroll-jacking
    const idx = Math.min(Math.max(activeNavaSlideIndex.value, 0), 4);
    navaScrollProgress.value = idx / 4;
    navaTrackTranslateX.value = computeSlideTargetOffset(
      track,
      track.parentElement,
      idx,
      5
    );
    return;
  }

  const scrolled = stickyTopOffset - rect.top;
  const progress = Math.min(Math.max(scrolled / totalPinDistance, 0), 1);
  navaScrollProgress.value = progress;

  const count = 5;
  const nextIndex = Math.min(count - 1, Math.round(progress * (count - 1)));
  activeNavaSlideIndex.value = nextIndex;
  navaTrackTranslateX.value = computeSlideTargetOffset(
    track,
    track.parentElement,
    nextIndex,
    count
  );
};

const scrollToNavaSlide = (index) => {
  playClick();
  if (typeof window === 'undefined') return;

  const wrapper =
    getDomElement(navaScrollWrapperRef.value) ||
    document.querySelector('.scroll-driven-gallery-wrapper');
  const track = getDomElement(navaTrackRef.value) || document.querySelector('.phone-track');
  if (!wrapper) return;

  const count = 5;
  const totalPinDistance = wrapper.offsetHeight - window.innerHeight;
  if (totalPinDistance <= 0) {
    activeNavaSlideIndex.value = index;
    navaScrollProgress.value = count > 1 ? index / (count - 1) : 0;
    if (track) {
      navaTrackTranslateX.value = computeSlideTargetOffset(
        track,
        track.parentElement,
        index,
        count
      );
    }
    return;
  }

  const targetProgress = count > 1 ? index / (count - 1) : 0;
  const wrapperRect = wrapper.getBoundingClientRect();
  const currentScrollY = window.scrollY || window.pageYOffset;
  const stickyFrame = wrapper.querySelector('.sticky-gallery-frame');
  const stickyTopOffset = stickyFrame
    ? parseInt(window.getComputedStyle(stickyFrame).top, 10) || 40
    : 40;
  const wrapperStartScrollY = currentScrollY + wrapperRect.top - stickyTopOffset;
  const targetScrollY = wrapperStartScrollY + targetProgress * totalPinDistance;

  window.scrollTo({
    top: targetScrollY,
    behavior: 'smooth',
  });
};

// Touch swipe support on mobile for Nava phone track
let touchStartX = 0;
let touchStartY = 0;

const onTrackTouchStart = (e) => {
  if (e.touches && e.touches.length > 0) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }
};

const onTrackTouchEnd = (e) => {
  if (!touchStartX) return;
  const touchEndX = e.changedTouches[0].clientX;
  const touchEndY = e.changedTouches[0].clientY;
  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;

  if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX > 0) {
      if (activeNavaSlideIndex.value < 4) {
        scrollToNavaSlide(activeNavaSlideIndex.value + 1);
      }
    } else if (activeNavaSlideIndex.value > 0) {
      scrollToNavaSlide(activeNavaSlideIndex.value - 1);
    }
  }
  touchStartX = 0;
  touchStartY = 0;
};

watch(activeProjectDossier, (newVal) => {
  if (newVal === 'nava-music-player') {
    activeNavaSlideIndex.value = 0;
    navaTrackTranslateX.value = 0;
    navaScrollProgress.value = 0;
    nextTick(() => {
      // Wait for dossier transition/layout settle and sync only if sticky pin is active
      setTimeout(() => {
        if (activeProjectDossier.value !== 'nava-music-player') return;
        const wrapper =
          getDomElement(navaScrollWrapperRef.value) ||
          document.querySelector('.scroll-driven-gallery-wrapper');
        if (!wrapper) return;
        const totalPinDistance = wrapper.offsetHeight - window.innerHeight;
        if (totalPinDistance <= 0) {
          activeNavaSlideIndex.value = 0;
          navaTrackTranslateX.value = 0;
          navaScrollProgress.value = 0;
        } else {
          // Ensure opening Nava always starts cleanly at Slide 01 unless user is actively mid-scroll inside the gallery
          const stickyFrame = wrapper.querySelector('.sticky-gallery-frame');
          const stickyTopOffset = stickyFrame
            ? parseInt(window.getComputedStyle(stickyFrame).top, 10) || 40
            : 40;
          if (wrapper.getBoundingClientRect().top > stickyTopOffset - 20) {
            activeNavaSlideIndex.value = 0;
            navaTrackTranslateX.value = 0;
            navaScrollProgress.value = 0;
          } else {
            updateNavaScroll();
          }
        }
      }, 90);
    });
  }
});

// Sync Route <-> Expanded Project / Section Deep-Links
const syncFromRoute = (nextRoute, isInitial = false) => {
  if (!nextRoute) return;
  if (nextRoute.isProject && nextRoute.slug) {
    const exists = flagshipProjects.value.some((p) => p.slug === nextRoute.slug);
    if (exists) {
      activeProjectDossier.value = nextRoute.slug;
      nextTick(() => {
        setTimeout(() => {
          scrollToElementById(`project-${nextRoute.slug}`, !isInitial);
        }, 80);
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
        scrollToElementById(sectionMap[nextRoute.section], !isInitial);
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

// Dynamic Tehran Clock
let clockTimer = null;
const updateTehranTime = () => {
  try {
    const formatter = new Intl.DateTimeFormat('fa-IR', {
      timeZone: 'Asia/Tehran',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    tehranTime.value = formatter.format(new Date());
  } catch (e) {
    const d = new Date();
    tehranTime.value = `${d.getHours()}:${d.getMinutes()}`;
  }
};

const onScroll = () => {
  requestAnimationFrame(() => {
    updateNavaScroll();
    updateActiveSection();
  });
};
const onResize = () => {
  requestAnimationFrame(() => {
    updateNavaScroll();
    updateActiveSection();
  });
};

onMounted(() => {
  updateTehranTime();
  updateActiveSection();
  syncFromRoute(route.value, true);
  clockTimer = setInterval(updateTehranTime, 1000);
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  }
});

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer);
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown);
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

const copyEmail = () => {
  playClick();
  const email = profile.value?.contact?.email || 'hi@alirz.ir';
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(email);
  }
  emailCopied.value = true;
  setTimeout(() => {
    emailCopied.value = false;
  }, 2200);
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
</script>

<template>
  <div
    class="craft-container"
    :class="{ 'is-dark': isDark, 'is-light': isLight, 'is-paper': isPaper }"
    dir="rtl"
  >
    <!-- ═══════════════════════════════════════════════
         FLOATING READING PROGRESS & TOC RAIL
         ═══════════════════════════════════════════════ -->
    <nav class="floating-toc-rail" aria-label="فهرست بخش‌های صفحه">
      <div class="toc-rail-track">
        <button
          v-for="sec in navSections"
          :key="sec.id"
          type="button"
          class="toc-node-btn"
          :class="{ 'is-active': activeSectionId === sec.id }"
          @click="scrollToSection(sec.id)"
          :title="sec.title"
          :aria-current="activeSectionId === sec.id ? 'true' : 'false'"
        >
          <span class="toc-dash"></span>
          <span class="toc-label-pill">
            <span class="toc-num mono-font">{{ sec.number }}</span>
            <span class="toc-title">{{ sec.title }}</span>
          </span>
        </button>
      </div>

      <button
        type="button"
        class="toc-top-btn"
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
        <a
          href="/"
          class="masthead-avatar-link"
          @click.prevent="navigateTo('/')"
          aria-label="صفحه اصلی علیرضا لطفی مقدم"
        >
          <picture>
            <source srcset="/Damoon-d.webp" type="image/webp" />
            <img
              src="/Damoon-d.jpg"
              alt="علیرضا لطفی مقدم"
              width="58"
              height="58"
              class="masthead-avatar"
            />
          </picture>
        </a>
        <div class="masthead-identity">
          <a href="/" class="masthead-name" @click.prevent="navigateTo('/')">{{ profile.name }}</a>
          <div class="masthead-status">
            <span class="pulse-indicator"></span>
            <span>{{ profile.statusText }}</span>
          </div>
        </div>
      </div>

      <nav class="masthead-actions" aria-label="ابزارهای بالای صفحه">
        <div class="telemetry-pill" title="زمان زنده تهران">
          <span class="telemetry-clock mono-font" dir="ltr">{{ tehranTime }}</span>
          <span class="telemetry-sep">|</span>
          <span class="telemetry-status">تهران</span>
        </div>

        <button
          type="button"
          class="masthead-btn mute-toggle"
          @click="handleToggleMute"
          :aria-pressed="isMuted ? 'true' : 'false'"
          :aria-label="isMuted ? 'فعال کردن افکت صوتی' : 'بی‌صدا کردن افکت صوتی'"
          :title="isMuted ? 'فعال کردن افکت صوتی' : 'بی‌صدا کردن افکت صوتی'"
        >
          <span aria-hidden="true">{{ isMuted ? '🔇' : '🔊' }}</span>
        </button>

        <button
          type="button"
          class="masthead-btn theme-toggle"
          @click="toggleTheme"
          :title="`تغییر تم به ${nextThemeLabel}`"
        >
          <span>{{ currentThemeLabel }}</span>
        </button>
      </nav>
    </header>

    <!-- ═══════════════════════════════════════════════
         02. EDITORIAL INTRO / EXECUTIVE STATEMENT
         ═══════════════════════════════════════════════ -->
    <section id="sec-hero" class="editorial-hero">
      <h1 class="hero-statement">
        مهندس نرم‌افزار در اکوسیستم <bdi dir="ltr">.NET</bdi>؛ با تمرکز بر سامانه‌های نوبت‌دهی، نرم‌افزارهای دسکتاپ و وب، و ارتباط با سخت‌افزار.
      </h1>

      <p class="hero-subtext">
        {{ profile.heroSubtext }}
      </p>

      <div class="hero-cta-row">
        <button type="button" class="hero-cta-btn primary" @click="scrollToSection('sec-works')">
          <span>مشاهده پروژه‌ها</span>
          <span aria-hidden="true">↓</span>
        </button>
        <a href="/resume/" class="hero-cta-btn" @click.prevent="navigateToResume">
          <span>رزومه قابل چاپ (A4)</span>
          <span aria-hidden="true">↗</span>
        </a>
        <button type="button" class="hero-cta-btn ghost" @click="scrollToSection('sec-connect')">
          <span>راه‌های ارتباطی</span>
        </button>
      </div>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         03. SELECTED WORK / INTERACTIVE INDEX
         ═══════════════════════════════════════════════ -->
    <section id="sec-works" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">پروژه‌های منتخب</h2>
        <span class="section-count mono-font">۰۴ پروژه و نمونه معماری</span>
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
              <span class="work-index mono-font">{{ item.number }}</span>
              <div class="work-title-wrap">
                <h3 class="work-title">{{ item.title }}</h3>
                <span class="work-client">{{ item.client }}</span>
                <span
                  v-if="item.screenshots && item.screenshots.length"
                  class="work-gallery-badge mono-font"
                >
                  📷 {{ toPersianDigits(item.screenshots.length) }} تصویر محیط برنامه
                </span>
              </div>
              <button
                type="button"
                class="work-toggle-btn"
                :class="{ active: activeProjectDossier === item.slug }"
                :aria-expanded="activeProjectDossier === item.slug ? 'true' : 'false'"
              >
                <span>{{ activeProjectDossier === item.slug ? 'بستن جزئیات' : 'بررسی فنی' }}</span>
                <span class="toggle-arrow">{{ activeProjectDossier === item.slug ? '▲' : '▼' }}</span>
              </button>
            </div>

            <p class="work-tagline">{{ item.tagline }}</p>

            <!-- Metrics Strip -->
            <div class="work-metrics-strip">
              <div v-for="(m, idx) in item.metrics" :key="idx" class="metric-pill">
                <span class="metric-lbl">{{ m.label }}:</span>
                <span class="metric-val mono-font" dir="auto">{{ m.value }}</span>
              </div>
            </div>

            <!-- Tech Tags & Store Links -->
            <div class="work-tags-row">
              <div class="work-tags-list">
                <span v-for="tag in item.tags" :key="tag" class="work-tag" dir="ltr">{{ tag }}</span>
              </div>
              <div v-if="item.links && item.links.length" class="work-ext-links" @click.stop>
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
                <div class="dossier-capsule-header">
                  <span class="capsule-title">جزئیات فنی و ساختار سیستم</span>
                  <span class="capsule-period mono-font">{{ item.period }}</span>
                </div>

                <!-- ARCHITECTURE PIPELINE FLOW (STRICT RTL RIGHT-TO-LEFT) -->
                <div class="pipeline-stage">
                  <span class="pipeline-eyebrow mono-font">// مسیر جریان داده و اجزای اصلی (از راست به چپ)</span>
                  <div class="pipeline-track" dir="rtl">
                    <div
                      v-for="(step, sIdx) in item.pipeline"
                      :key="sIdx"
                      class="pipeline-node-wrap"
                    >
                      <div class="pipeline-node" :class="step.type">
                        <div class="node-top-row">
                          <span class="node-step-num mono-font">{{ step.step }}</span>
                          <span class="node-tech mono-font"><bdi dir="ltr">{{ step.tech }}</bdi></span>
                        </div>
                        <span class="node-name">{{ step.node }}</span>
                      </div>
                      <div v-if="sIdx < item.pipeline.length - 1" class="pipeline-connector" aria-hidden="true">
                        <span class="connector-arrow">←</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- SCROLL-DRIVEN STICKY PHONE SHOWCASE (FOR NAVA) -->
                <div
                  v-if="item.screenshots && item.screenshots.length"
                  :ref="(el) => { if (el) navaScrollWrapperRef = el; }"
                  class="scroll-driven-gallery-wrapper"
                >
                  <div class="sticky-gallery-frame">
                    <div class="gallery-control-bar">
                      <div class="gallery-control-title-wrap">
                        <div class="gallery-eyebrow-pill">
                          <span class="pulse-indicator-small"></span>
                          <span class="mono-font">// تصاویر واقعی محیط اپلیکیشن موبایل</span>
                        </div>
                        <h4 class="gallery-control-heading">
                          پیمایش نماهای اپلیکیشن با اسکرول یا انتخاب تب
                        </h4>
                      </div>

                      <div class="gallery-slide-pills">
                        <button
                          v-for="(shot, sIdx) in item.screenshots"
                          :key="shot.id"
                          type="button"
                          class="slide-pill-btn"
                          :class="{ active: activeNavaSlideIndex === sIdx }"
                          @click.stop="scrollToNavaSlide(sIdx)"
                          :title="shot.title"
                        >
                          <span class="mono-font">{{ shot.num }}</span>
                          <span class="pill-badge-label">{{ shot.badge }}</span>
                        </button>
                      </div>
                    </div>

                    <div class="gallery-progress-line-track">
                      <div
                        class="gallery-progress-line-fill"
                        :style="{ width: `${navaScrollProgress * 100}%` }"
                      ></div>
                    </div>

                    <div
                      class="phone-track-viewport"
                      @touchstart.passive="onTrackTouchStart"
                      @touchend.passive="onTrackTouchEnd"
                    >
                      <div
                        :ref="(el) => { if (el) navaTrackRef = el; }"
                        class="phone-track"
                        :style="{
                          transform: `translate3d(${navaTrackTranslateX}px, 0, 0)`,
                        }"
                      >
                        <div
                          v-for="(shot, sIdx) in item.screenshots"
                          :key="shot.id"
                          class="phone-mockup-card"
                          :class="{ 'is-active-slide': activeNavaSlideIndex === sIdx }"
                          role="button"
                          tabindex="0"
                          :aria-label="`بزرگ‌نمایی تصویر ${shot.title}`"
                          @click.stop="openLightbox(item, sIdx)"
                          @keydown.enter.prevent="openLightbox(item, sIdx)"
                          @keydown.space.prevent="openLightbox(item, sIdx)"
                        >
                          <div class="phone-device-shell">
                            <div class="phone-notch">
                              <span class="notch-speaker"></span>
                              <span class="notch-camera"></span>
                            </div>

                            <div class="phone-screen">
                              <img
                                :src="shot.src"
                                :alt="shot.title"
                                width="360"
                                height="735"
                                class="phone-screen-img"
                                loading="lazy"
                              />
                              <div class="phone-glass-reflection"></div>
                              <div class="phone-hover-overlay">
                                <span class="zoom-chip">🔍 بزرگ‌نمایی</span>
                              </div>
                            </div>
                          </div>

                          <div class="phone-info-block">
                            <div class="phone-info-badge-row">
                              <span class="phone-badge mono-font"><bdi dir="ltr">{{ shot.badge }}</bdi></span>
                              <span class="phone-index mono-font">{{ shot.num }} / ۰۵</span>
                            </div>
                            <h5 class="phone-info-title">{{ shot.title }}</h5>
                            <p class="phone-info-caption">{{ shot.caption }}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="gallery-scroll-hint-row">
                      <span class="scroll-hint-text">
                        <span class="desktop-only-hint">↓ برای جابه‌جایی بین نماها اسکرول کنید یا روی هر تصویر کلیک کنید</span>
                        <span class="mobile-only-hint">↔ برای جابه‌جایی بین نماها بکشید یا تب بالا را بزنید</span>
                      </span>
                      <span class="scroll-counter-pill">
                        نمای {{ toPersianDigits(activeNavaSlideIndex + 1) }} از {{ toPersianDigits(item.screenshots.length) }}
                      </span>
                    </div>
                  </div>
                </div>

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
    <section id="sec-broker" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">کاوش تعاملی معماری</h2>
        <span class="section-count mono-font">شبیه‌ساز آموزشی مفاهیم</span>
      </div>

      <div class="arch-tab-switcher-row">
        <button
          type="button"
          class="arch-tab-pill-btn"
          :class="{ active: activeArchTab === 'broker' }"
          @click="activeArchTab = 'broker'; playClick()"
        >
          <span class="tab-idx mono-font">۰۱</span>
          <span>کارگزار پیام (<bdi dir="ltr">Message Broker FIFO</bdi>)</span>
        </button>
        <button
          type="button"
          class="arch-tab-pill-btn"
          :class="{ active: activeArchTab === 'hardware' }"
          @click="activeArchTab = 'hardware'; playClick()"
        >
          <span class="tab-idx mono-font">۰۲</span>
          <span>ارتباط سخت‌افزار و دسکتاپ (<bdi dir="ltr">RS-485 / WPF</bdi>)</span>
        </button>
      </div>

      <Transition name="fade-fast" mode="out-in">
        <InteractiveMessageBroker v-if="activeArchTab === 'broker'" key="broker" />
        <InteractiveHardwareBridge v-else key="hardware" />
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

      <div class="principles-grid">
        <div v-for="pr in engineeringPrinciples" :key="pr.number" class="principle-item">
          <span class="principle-num mono-font">{{ pr.number }}</span>
          <h3 class="principle-title">{{ pr.title }}</h3>
          <p class="principle-desc">{{ pr.description }}</p>
        </div>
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
        </div>
      </div>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         06. TECHNICAL SKILLS MATRIX
         ═══════════════════════════════════════════════ -->
    <section id="sec-skills" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">مهارت‌ها و ابزارهای فنی</h2>
        <span class="section-count mono-font">جعبه‌ابزار تخصصی</span>
      </div>

      <div class="skills-domains-grid">
        <div v-for="domain in skillDomains" :key="domain.title" class="skill-domain-col">
          <h3 class="domain-title"><bdi dir="auto">{{ domain.title }}</bdi></h3>
          <ul class="domain-items-list">
            <li v-for="it in domain.items" :key="it" class="domain-item">
              <bdi dir="auto">{{ it }}</bdi>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <div class="hairline-divider"></div>

    <!-- ═══════════════════════════════════════════════
         07. CONNECT / CHANNELS
         ═══════════════════════════════════════════════ -->
    <section id="sec-connect" class="section-container">
      <div class="section-eyebrow-row">
        <h2 class="section-title">ارتباط</h2>
        <span class="section-count mono-font">// راه‌های ارتباطی</span>
      </div>

      <p class="connect-lead">
        خوشحال می‌شوم برای گفتگو درباره فرصت‌های همکاری، تبادل تجربه فنی یا پرسش درباره پروژه‌ها با من در ارتباط باشید.
      </p>

      <div class="connect-channels-list">
        <div
          class="channel-row"
          @click="copyEmail"
          @keydown.enter.prevent="copyEmail"
          @keydown.space.prevent="copyEmail"
          role="button"
          tabindex="0"
          title="کلیک برای کپی ایمیل"
        >
          <span class="channel-label">ایمیل</span>
          <div class="channel-value-wrap">
            <span class="channel-value mono-font" dir="ltr">{{ profile.contact.email }}</span>
            <span class="channel-badge">{{ emailCopied ? 'کپی شد!' : 'کپی' }}</span>
          </div>
        </div>

        <a :href="profile.contact.telegramUrl" target="_blank" rel="noopener" class="channel-row">
          <span class="channel-label">تلگرام</span>
          <div class="channel-value-wrap">
            <span class="channel-value mono-font" dir="ltr">{{ profile.contact.telegramId }}</span>
            <span class="channel-arrow">↗</span>
          </div>
        </a>

        <a :href="profile.contact.linkedin" target="_blank" rel="noopener" class="channel-row">
          <span class="channel-label">لینکدین</span>
          <div class="channel-value-wrap">
            <span class="channel-value mono-font" dir="ltr">{{ profile.contact.linkedinHandle }}</span>
            <span class="channel-arrow">↗</span>
          </div>
        </a>

        <a :href="profile.contact.githubUrl" target="_blank" rel="noopener" class="channel-row">
          <span class="channel-label">گیت‌هاب</span>
          <div class="channel-value-wrap">
            <span class="channel-value mono-font" dir="ltr">{{ profile.contact.githubHandle }}</span>
            <span class="channel-arrow">↗</span>
          </div>
        </a>

        <a href="/resume/" @click.prevent="navigateToResume" class="channel-row">
          <span class="channel-label">رزومه</span>
          <div class="channel-value-wrap">
            <span class="channel-value highlight-resume">مشاهده و چاپ نسخه A4</span>
            <span class="channel-arrow">↗</span>
          </div>
        </a>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════
         08. COLOPHON & FOOTER
         ═══════════════════════════════════════════════ -->
    <footer class="editorial-colophon">
      <div class="colophon-signature-row">
        <DigitalSignature />
      </div>
      <div class="colophon-bottom">
        <span class="colophon-copy mono-font">
          © {{ new Date().getFullYear() }} • {{ profile.name }} — تهران، ایران
        </span>
        <button
          type="button"
          class="colophon-top-link"
          @click="scrollToTop"
          aria-label="بازگشت به بالای صفحه"
        >
          ↑ بازگشت به بالا
        </button>
      </div>
    </footer>

    <!-- FULLSCREEN LIGHTBOX MODAL -->
    <Teleport to="body">
      <Transition name="lightbox-fade">
        <div
          v-if="activeLightbox"
          class="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          :aria-label="activeLightbox.project.title"
          @click.self="closeLightbox"
        >
          <div class="lightbox-shell">
            <div class="lightbox-header">
              <div class="lightbox-breadcrumbs">
                <span class="lightbox-proj-title">{{ activeLightbox.project.title }}</span>
                <span class="lightbox-sep">/</span>
                <span class="lightbox-dev-badge mono-font">
                  <bdi dir="ltr">{{ activeLightbox.project.screenshots[activeLightbox.index].badge }}</bdi>
                </span>
                <span class="lightbox-count mono-font">
                  {{ toPersianDigits(activeLightbox.index + 1) }} از {{ toPersianDigits(activeLightbox.project.screenshots.length) }}
                </span>
              </div>
              <button
                type="button"
                class="lightbox-close-btn"
                @click="closeLightbox"
                aria-label="بستن"
              >
                ✕
              </button>
            </div>

            <!-- RTL Stage: Right button is Previous (›), Left button is Next (‹) -->
            <div class="lightbox-stage" dir="rtl">
              <button
                type="button"
                class="lightbox-nav-btn prev"
                @click="prevLightbox"
                aria-label="تصویر قبلی"
                title="تصویر قبلی (کلید جهت راست)"
              >
                ›
              </button>

              <div class="lightbox-img-box">
                <img
                  :src="activeLightbox.project.screenshots[activeLightbox.index].src"
                  :alt="activeLightbox.project.screenshots[activeLightbox.index].title"
                  class="lightbox-img"
                  :class="activeLightbox.project.screenshots[activeLightbox.index].aspect"
                />
              </div>

              <button
                type="button"
                class="lightbox-nav-btn next"
                @click="nextLightbox"
                aria-label="تصویر بعدی"
                title="تصویر بعدی (کلید جهت چپ)"
              >
                ‹
              </button>
            </div>

            <div class="lightbox-footer">
              <div class="lightbox-title-row">
                <h4 class="lightbox-title">
                  {{ activeLightbox.project.screenshots[activeLightbox.index].title }}
                </h4>
                <div class="lightbox-nav-helpers mono-font">
                  <button type="button" class="helper-btn" @click="prevLightbox">→ قبلی</button>
                  <span class="helper-sep">|</span>
                  <button type="button" class="helper-btn" @click="nextLightbox">بعدی ←</button>
                </div>
              </div>
              <p class="lightbox-desc">
                {{ activeLightbox.project.screenshots[activeLightbox.index].caption }}
              </p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.craft-container {
  max-width: 860px;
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

@media (max-width: 1160px) {
  .floating-toc-rail {
    display: none;
  }
}

.toc-rail-track {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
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
  background: none;
  border: none;
  padding: 4px 0;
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

.toc-node-btn:hover .toc-label-pill,
.toc-node-btn.is-active .toc-label-pill {
  opacity: 1;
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

.masthead-avatar-link {
  display: block;
  flex-shrink: 0;
  border-radius: 50%;
}

.masthead-avatar {
  width: 58px;
  height: 58px;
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

@media (max-width: 640px) {
  .masthead-avatar {
    width: 48px;
    height: 48px;
  }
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

.telemetry-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 11px;
  border-radius: 6px;
  background: var(--item-bg);
  border: 1px solid var(--panel-border);
  font-size: 0.78rem;
  color: var(--text-soft);
  user-select: none;
}

.telemetry-clock {
  color: var(--text-main);
  font-weight: 700;
}

.telemetry-sep {
  color: var(--panel-border);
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
  padding: 28px 0 20px;
  text-align: right;
}

.hero-statement {
  font-size: clamp(1.36rem, 3vw, 2rem);
  font-weight: 850;
  line-height: 1.52;
  color: var(--text-main);
  margin: 0 0 18px 0;
  letter-spacing: -0.02em;
}

.hero-subtext {
  font-size: 1.02rem;
  line-height: 1.95;
  color: var(--text-secondary);
  margin: 0 0 22px 0;
  text-align: right;
}

.hero-cta-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.hero-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
  color: var(--text-main);
  cursor: pointer;
  transition: all 0.2s ease;
}

.hero-cta-btn.primary {
  background: var(--neon);
  border-color: var(--neon);
  color: #ffffff;
}

.hero-cta-btn.primary:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

.hero-cta-btn:not(.primary):hover {
  border-color: var(--neon);
  background: var(--item-hover-bg);
}

.hero-cta-btn.ghost {
  background: transparent;
  color: var(--text-secondary);
}

/* ─── HAIRLINE DIVIDERS ─── */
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
  margin: 38px 0;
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
  display: flex;
  flex-direction: column;
}

/* Only gently dim sibling rows on pointer hover when NO project dossier is expanded */
@media (hover: hover) {
  .editorial-works-stream:not(.has-expanded):hover .work-row:not(:hover) {
    opacity: 0.58;
  }
}

.work-row {
  border-bottom: 1px solid var(--panel-border);
  transition: opacity 0.25s ease, background 0.2s ease;
  padding: 24px 12px;
  margin: 0 -12px;
  border-radius: 8px;
  text-align: right;
}

.work-row:last-child {
  border-bottom: none;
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

.work-toggle-btn {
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
.pipeline-stage {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border-radius: 8px;
  border: 1px solid var(--panel-border);
  background: rgba(148, 163, 184, 0.04);
  overflow-x: auto;
}

.pipeline-eyebrow {
  font-size: 0.74rem;
  color: var(--text-soft);
  font-weight: 600;
}

.pipeline-track {
  display: flex;
  align-items: stretch;
  gap: 6px;
  direction: rtl;
}

@media (max-width: 720px) {
  .pipeline-stage {
    overflow-x: visible;
    padding: 12px 10px;
  }
  .pipeline-track {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .pipeline-connector {
    display: none !important;
  }
}

@media (max-width: 420px) {
  .pipeline-track {
    grid-template-columns: 1fr;
  }
}

.pipeline-node-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.pipeline-node {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 9px 10px;
  border-radius: 7px;
  background: var(--item-bg);
  border: 1px solid var(--panel-border);
  text-align: right;
}

.node-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.node-step-num {
  font-size: 0.68rem;
  font-weight: 800;
  color: var(--neon);
}

.pipeline-node.hw {
  border-color: rgba(245, 158, 11, 0.5);
}

.pipeline-node.engine {
  border-color: rgba(56, 189, 248, 0.5);
}

.pipeline-node.client {
  border-color: rgba(16, 185, 129, 0.5);
}

.pipeline-node.db,
.pipeline-node.queue {
  border-color: rgba(168, 85, 247, 0.5);
}

.node-name {
  font-size: 0.78rem;
  font-weight: 750;
  color: var(--text-main);
  line-height: 1.45;
}

.node-tech {
  font-size: 0.68rem;
  color: var(--text-soft);
}

.pipeline-connector {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--neon);
  font-weight: 800;
  font-size: 0.9rem;
  flex-shrink: 0;
  padding: 0 2px;
}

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
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.trajectory-item {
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
.skills-domains-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

@media (max-width: 720px) {
  .skills-domains-grid {
    grid-template-columns: 1fr;
  }
}

.skill-domain-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 22px 16px;
  background: var(--item-bg);
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  text-align: center;
}

.domain-title {
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0 0 16px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--panel-border);
  width: 100%;
}

.domain-items-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  width: 100%;
}

.domain-item {
  font-size: 0.84rem;
  color: var(--text-secondary);
  padding: 5px 12px;
  border-radius: 6px;
  background: var(--item-hover-bg);
  border: 1px solid var(--panel-border);
  width: 100%;
  max-width: 225px;
  text-align: center;
  font-weight: 550;
}

/* ─── 07. CONNECT CHANNELS ─── */
.connect-lead {
  font-size: 0.95rem;
  line-height: 1.85;
  color: var(--text-secondary);
  margin: 0 0 20px 0;
}

.connect-channels-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--panel-border);
}

.channel-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 8px;
  border-bottom: 1px solid var(--panel-border);
  color: inherit;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.channel-row:hover {
  background: var(--item-hover-bg);
  padding-right: 14px;
  padding-left: 14px;
}

.channel-label {
  font-size: 0.94rem;
  font-weight: 750;
  color: var(--text-main);
}

.channel-value-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.channel-value {
  font-size: 0.88rem;
  color: var(--text-soft);
}

.channel-row:hover .channel-value {
  color: var(--text-main);
}

.highlight-resume {
  color: var(--text-main) !important;
  font-weight: 750;
}

.channel-badge {
  font-size: 0.74rem;
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--item-hover-bg);
  border: 1px solid var(--panel-border);
  color: #059669;
  font-weight: 600;
}

.channel-arrow {
  font-size: 0.85rem;
  color: var(--text-soft);
  transition: transform 0.2s ease;
}

.channel-row:hover .channel-arrow {
  color: var(--text-main);
  transform: translate(-3px, -3px);
}

/* ─── 08. COLOPHON & FOOTER ─── */
.editorial-colophon {
  margin-top: 56px;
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

/* ─── SCROLL-DRIVEN STICKY PHONE SHOWCASE ─── */
.scroll-driven-gallery-wrapper {
  position: relative;
  min-height: 210vh;
  margin: 8px 0 18px;
}

@media (max-width: 768px) {
  .scroll-driven-gallery-wrapper {
    min-height: auto;
  }
}

.sticky-gallery-frame {
  position: sticky;
  top: clamp(24px, 4vh, 44px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid var(--panel-border);
  background: var(--panel-bg);
  z-index: 10;
}

@media (max-width: 768px) {
  .sticky-gallery-frame {
    position: relative;
    top: 0;
    padding: 12px 10px;
    gap: 8px;
  }
}

.gallery-control-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.gallery-control-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.gallery-eyebrow-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  color: var(--text-soft);
}

.pulse-indicator-small {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--neon);
}

.gallery-control-heading {
  font-size: 0.94rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 0;
}

.gallery-slide-pills {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--item-hover-bg);
  padding: 3px 4px;
  border-radius: 8px;
  border: 1px solid var(--panel-border);
  flex-wrap: wrap;
}

.slide-pill-btn {
  background: transparent;
  border: none;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.73rem;
  color: var(--text-soft);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;
}

.slide-pill-btn.active {
  background: var(--panel-bg);
  color: var(--text-main);
  font-weight: 750;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}

.pill-badge-label {
  font-size: 0.68rem;
}

@media (max-width: 580px) {
  .pill-badge-label {
    display: none;
  }
}

.gallery-progress-line-track {
  width: 100%;
  height: 3px;
  background: var(--panel-border);
  border-radius: 2px;
  overflow: hidden;
}

.gallery-progress-line-fill {
  height: 100%;
  background: var(--neon);
  border-radius: 2px;
  transition: width 0.1s linear;
}

.phone-track-viewport {
  width: 100%;
  overflow: hidden;
  position: relative;
  padding: 10px 0 14px;
  direction: rtl;
}

.phone-track {
  display: flex;
  align-items: flex-start;
  gap: 22px;
  width: max-content;
  padding: 4px 10px;
  direction: rtl;
  will-change: transform;
  transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (max-width: 768px) {
  .phone-track {
    gap: 16px;
    padding: 4px calc((100% - clamp(170px, 54vw, 206px)) / 2);
  }
}

.phone-mockup-card {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: clamp(148px, 17vw, 176px);
  cursor: pointer;
  transition: transform 0.28s ease, opacity 0.28s ease;
  opacity: 0.72;
}

@media (max-width: 768px) {
  .phone-mockup-card {
    width: clamp(170px, 54vw, 206px);
    opacity: 0.5;
  }
}

.phone-mockup-card:hover,
.phone-mockup-card.is-active-slide {
  opacity: 1;
  transform: translateY(-3px);
}

.phone-device-shell {
  position: relative;
  height: clamp(240px, 32vh, 312px);
  aspect-ratio: 9 / 19.5;
  width: auto;
  margin: 0 auto;
  border-radius: 24px;
  padding: 6px;
  background: #090d16;
  border: 2px solid var(--panel-border);
  box-shadow: 0 12px 26px -8px rgba(0, 0, 0, 0.32);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.phone-mockup-card.is-active-slide .phone-device-shell {
  border-color: var(--neon);
}

.phone-notch {
  position: absolute;
  top: 9px;
  left: 50%;
  transform: translateX(-50%);
  width: 42px;
  height: 5px;
  background: #000000;
  border-radius: 999px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  pointer-events: none;
}

.notch-speaker {
  width: 16px;
  height: 2px;
  background: #334155;
  border-radius: 2px;
}

.notch-camera {
  width: 2.5px;
  height: 2.5px;
  background: #0284c7;
  border-radius: 50%;
}

.phone-screen {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 18px;
  overflow: hidden;
  background: #000000;
}

.phone-screen-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.phone-glass-reflection {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.1) 0%,
    transparent 60%
  );
  pointer-events: none;
}

.phone-hover-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10, 15, 26, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.phone-mockup-card:hover .phone-hover-overlay,
.phone-mockup-card:focus-visible .phone-hover-overlay {
  opacity: 1;
}

.zoom-chip {
  font-size: 0.72rem;
  padding: 5px 11px;
  background: rgba(0, 0, 0, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  color: #fff;
  font-weight: 600;
}

.phone-info-block {
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-align: right;
  padding: 0 2px;
}

.phone-info-badge-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.phone-badge {
  font-size: 0.65rem;
  color: var(--neon);
  font-weight: 700;
}

.phone-index {
  font-size: 0.65rem;
  color: var(--text-soft);
}

.phone-info-title {
  font-size: 0.78rem;
  font-weight: 750;
  color: var(--text-main);
  margin: 0;
  line-height: 1.4;
}

.phone-info-caption {
  font-size: 0.7rem;
  color: var(--text-soft);
  margin: 0;
  line-height: 1.52;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.gallery-scroll-hint-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 6px;
  border-top: 1px dashed var(--panel-border);
  font-size: 0.73rem;
  color: var(--text-soft);
}

.mobile-only-hint {
  display: none;
}

@media (max-width: 768px) {
  .desktop-only-hint {
    display: none;
  }
  .mobile-only-hint {
    display: inline;
  }
}

.scroll-counter-pill {
  font-weight: 700;
  color: var(--text-main);
  white-space: nowrap;
  flex-shrink: 0;
}

/* ─── LIGHTBOX MODAL ─── */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100000;
  background: rgba(4, 7, 13, 0.92);
  backdrop-filter: blur(18px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.lightbox-shell {
  max-width: 980px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: 94vh;
}

.lightbox-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  direction: rtl;
}

.lightbox-breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  color: #cbd5e1;
  flex-wrap: wrap;
}

.lightbox-proj-title {
  font-weight: 750;
  color: #fff;
}

.lightbox-sep {
  opacity: 0.45;
}

.lightbox-dev-badge {
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
  color: #38bdf8;
  font-size: 0.74rem;
}

.lightbox-count {
  font-size: 0.76rem;
  color: #94a3b8;
  white-space: nowrap;
}

.lightbox-close-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 8px;
  color: #fff;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  cursor: pointer;
}

.lightbox-stage {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex: 1;
  min-height: 200px;
}

.lightbox-nav-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.5rem;
  cursor: pointer;
  flex-shrink: 0;
}

.lightbox-img-box {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  max-height: 72vh;
  overflow: hidden;
}

.lightbox-img {
  max-width: 100%;
  max-height: 72vh;
  object-fit: contain;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.lightbox-footer {
  direction: rtl;
  text-align: right;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.lightbox-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lightbox-title {
  font-size: 0.94rem;
  font-weight: 750;
  color: #fff;
  margin: 0;
}

.lightbox-nav-helpers {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.helper-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #fff;
  border-radius: 6px;
  padding: 3px 10px;
  font-size: 0.76rem;
  cursor: pointer;
}

.helper-sep {
  opacity: 0.4;
  color: #fff;
}

.lightbox-desc {
  font-size: 0.84rem;
  color: rgba(255, 255, 255, 0.78);
  margin: 0;
  line-height: 1.7;
}

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 0.22s ease;
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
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
</style>
