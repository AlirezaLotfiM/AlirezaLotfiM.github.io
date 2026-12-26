<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useAudioSynth } from '../../composables/useAudioSynth';

const props = defineProps({ theme: String, muted: Boolean });
const { playClick, playPenStroke } = useAudioSynth();

const wrapperRef = ref(null);
const dStemMaskRef = ref(null);
const dLoopMaskRef = ref(null);
const amoonMaskRef = ref(null);
const slashMaskRef = ref(null);

const isAnimating = ref(false);
const hasDrawnOnce = ref(false);
const isShimmering = ref(false);
const showRewrittenBadge = ref(false);

// Dynamic stroke dash states (1 = hidden, 0 = fully revealed)
const strokeProgress = ref({
  dStem: 0,
  dLoop: 0,
  amoon: 0,
  slash: 0,
});

const strokeLengths = ref({
  dStem: 100,
  dLoop: 260,
  amoon: 640,
  slash: 280,
});

const dotVisible = ref({
  d1: true,
  d2: true,
  d3: true,
});

// Live Pen Nib Spark coordinates in SVG viewBox space
const nibState = ref({
  x: 0,
  y: 0,
  opacity: 0,
});

let rafId = null;
let shimmerTimer = null;
let badgeTimer = null;
let observer = null;

// Path geometry definitions (continuous single-stroke paths for smooth nib tracking)
const PATH_D_STEM = 'M 62 18 C 52 42, 42 66, 35 88';
const PATH_D_LOOP =
  'M 20 40 C 55 12, 108 18, 92 54 C 76 86, 25 96, 22 80 C 19 66, 52 58, 78 56';
const PATH_AMOON =
  'M 96 52 C 82 52, 76 68, 86 68 C 94 68, 98 54, 100 50 C 98 62, 100 68, 108 66 C 112 56, 116 50, 118 50 C 116 58, 115 68, 115 68 C 118 54, 126 50, 128 52 C 130 56, 127 68, 127 68 C 131 54, 139 50, 142 52 C 145 56, 142 68, 148 66 C 155 64, 160 56, 166 52 C 158 54, 155 68, 165 68 C 174 68, 178 56, 170 52 C 164 49, 174 52, 186 52 C 178 54, 175 68, 185 68 C 194 68, 198 56, 190 52 C 185 49, 196 52, 204 50 C 202 58, 200 68, 200 68 C 205 52, 214 48, 217 52 C 220 56, 216 68, 226 65 C 245 60, 275 48, 298 44';
const PATH_SLASH = 'M 65 92 Q 155 74 235 66 L 165 86 L 225 78';

const measurePathLengths = () => {
  const measure = (el, fallback) => {
    if (!el || typeof el.getTotalLength !== 'function') return fallback;
    try {
      const len = el.getTotalLength();
      return len > 0 ? len : fallback;
    } catch {
      return fallback;
    }
  };
  strokeLengths.value = {
    dStem: measure(dStemMaskRef.value, 100),
    dLoop: measure(dLoopMaskRef.value, 260),
    amoon: measure(amoonMaskRef.value, 640),
    slash: measure(slashMaskRef.value, 280),
  };
};

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const triggerShimmer = () => {
  clearTimeout(shimmerTimer);
  isShimmering.value = false;
  requestAnimationFrame(() => {
    isShimmering.value = true;
    shimmerTimer = setTimeout(() => {
      isShimmering.value = false;
    }, 850);
  });
};

const finishImmediately = () => {
  strokeProgress.value = { dStem: 1, dLoop: 1, amoon: 1, slash: 1 };
  dotVisible.value = { d1: true, d2: true, d3: true };
  nibState.value.opacity = 0;
  isAnimating.value = false;
  hasDrawnOnce.value = true;
};

const triggerRewrite = ({ playSound = true, fromClick = false } = {}) => {
  if (typeof window === 'undefined') return;

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    finishImmediately();
    return;
  }

  measurePathLengths();
  cancelAnimationFrame(rafId);
  clearTimeout(shimmerTimer);
  isShimmering.value = false;
  isAnimating.value = true;
  hasDrawnOnce.value = true;

  if (playSound && !props.muted) {
    if (fromClick) playClick();
    playPenStroke();
  }

  strokeProgress.value = { dStem: 0, dLoop: 0, amoon: 0, slash: 0 };
  dotVisible.value = { d1: false, d2: false, d3: false };

  // Timeline in ms (Total ~1400ms)
  const TOTAL_MS = 1400;
  const startTime = performance.now();

  const updateNibOnPath = (el, len, localT, opacity = 1) => {
    if (!el || typeof el.getPointAtLength !== 'function') return;
    try {
      const pt = el.getPointAtLength(Math.min(Math.max(localT, 0), 1) * len);
      nibState.value = { x: pt.x, y: pt.y, opacity };
    } catch {
      nibState.value.opacity = 0;
    }
  };

  const step = (now) => {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / TOTAL_MS, 1);

    // Stage 1: D Stem (0.00 -> 0.14)
    const pStem = Math.min(Math.max(t / 0.14, 0), 1);
    // Stage 2: D Loop (0.14 -> 0.38)
    const pLoop = Math.min(Math.max((t - 0.14) / 0.24, 0), 1);
    // Stage 3: "amoon" cursive sweep (0.36 -> 0.78)
    const pAmoon = Math.min(Math.max((t - 0.36) / 0.42, 0), 1);
    // Stage 4: Dynamic underline slash (0.76 -> 0.96)
    const pSlash = Math.min(Math.max((t - 0.76) / 0.2, 0), 1);

    const eStem = easeOutCubic(pStem);
    const eLoop = easeInOutCubic(pLoop);
    const eAmoon = easeInOutCubic(pAmoon);
    const eSlash = easeOutCubic(pSlash);

    strokeProgress.value = {
      dStem: eStem,
      dLoop: eLoop,
      amoon: eAmoon,
      slash: eSlash,
    };

    // Pop ink droplets as the pen sweeps past their coordinates
    dotVisible.value = {
      d1: t >= 0.77,
      d2: t >= 0.87,
      d3: t >= 0.94,
    };

    // Track Pen Nib Spark along active stroke
    if (t < 0.14) {
      updateNibOnPath(dStemMaskRef.value, strokeLengths.value.dStem, eStem, 1);
    } else if (t < 0.36) {
      updateNibOnPath(dLoopMaskRef.value, strokeLengths.value.dLoop, eLoop, 1);
    } else if (t < 0.76) {
      updateNibOnPath(amoonMaskRef.value, strokeLengths.value.amoon, eAmoon, 1);
    } else if (t < 0.96) {
      updateNibOnPath(slashMaskRef.value, strokeLengths.value.slash, eSlash, 1);
    } else {
      // Fade nib out gently at the tail
      const fade = Math.max(0, 1 - (t - 0.96) / 0.04);
      updateNibOnPath(slashMaskRef.value, strokeLengths.value.slash, 1, fade);
    }

    if (t < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      isAnimating.value = false;
      nibState.value.opacity = 0;
      triggerShimmer();
    }
  };

  rafId = requestAnimationFrame(step);
};

const handleMouseEnter = () => {
  // Avoid restarting mid-stroke if already animating
  if (isAnimating.value) return;
  triggerRewrite({ playSound: true, fromClick: false });
};

const handleSignatureClick = () => {
  triggerRewrite({ playSound: true, fromClick: true });
  clearTimeout(badgeTimer);
  showRewrittenBadge.value = true;
  badgeTimer = setTimeout(() => {
    showRewrittenBadge.value = false;
  }, 1800);
};

onMounted(() => {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    finishImmediately();
    return;
  }

  // Start hidden until scrolled into view
  strokeProgress.value = { dStem: 0, dLoop: 0, amoon: 0, slash: 0 };
  dotVisible.value = { d1: false, d2: false, d3: false };

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasDrawnOnce.value) {
          measurePathLengths();
          // Silent on automatic scroll arrival (avoid autoplay audio friction)
          triggerRewrite({ playSound: false, fromClick: false });
          if (observer) observer.disconnect();
        }
      });
    },
    { threshold: 0.25 }
  );

  if (wrapperRef.value) {
    observer.observe(wrapperRef.value);
  }
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
  clearTimeout(shimmerTimer);
  clearTimeout(badgeTimer);
  if (observer) observer.disconnect();
});
</script>

<template>
  <div
    ref="wrapperRef"
    class="damoon-sig-wrapper"
    dir="ltr"
    :class="{
      'is-dark': theme === 'dark',
      'is-paper': theme === 'paper',
      'is-light': theme === 'light',
      'is-animating': isAnimating,
      'is-shimmering': isShimmering,
      'has-drawn': hasDrawnOnce,
    }"
  >
    <div class="sig-stage-row">
      <!-- Interactive Calligraphic Signature Button -->
      <button
        type="button"
        class="damoon-sig-btn"
        dir="ltr"
        @mouseenter="handleMouseEnter"
        @click="handleSignatureClick"
        title="بازنویسی امضای خوشنویسی"
        aria-label="امضای دیجیتال علیرضا لطفی مقدم (دامون) — کلیک برای بازنویسی"
      >
        <span class="sig-label mono-font">
          {{ showRewrittenBadge ? 'Re-signed ✓' : 'Crafted by' }}
        </span>

        <svg
          class="damoon-svg"
          viewBox="0 0 320 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <!-- Theme-Adaptive Ink Gradient -->
            <linearGradient id="damoon-neon-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stop-color="var(--sig-stop-1)" />
              <stop offset="50%" stop-color="var(--sig-stop-2)" />
              <stop offset="100%" stop-color="var(--sig-stop-3)" />
            </linearGradient>

            <!-- Specular Shimmer Highlight Gradient -->
            <linearGradient id="damoon-shimmer-grad" x1="-30%" y1="0%" x2="10%" y2="100%">
              <stop offset="0%" stop-color="transparent" />
              <stop offset="45%" stop-color="transparent" />
              <stop offset="50%" stop-color="var(--sig-shimmer-color)" />
              <stop offset="55%" stop-color="transparent" />
              <stop offset="100%" stop-color="transparent" />
              <animate
                v-if="isShimmering"
                attributeName="x1"
                from="-40%"
                to="120%"
                dur="0.75s"
                begin="0s"
                fill="freeze"
              />
              <animate
                v-if="isShimmering"
                attributeName="x2"
                from="-10%"
                to="150%"
                dur="0.75s"
                begin="0s"
                fill="freeze"
              />
            </linearGradient>

            <!-- Pen Nib Radial Glow -->
            <radialGradient id="damoon-nib-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="var(--sig-nib-core)" stop-opacity="1" />
              <stop offset="40%" stop-color="var(--sig-nib-halo)" stop-opacity="0.75" />
              <stop offset="100%" stop-color="var(--sig-nib-halo)" stop-opacity="0" />
            </radialGradient>

            <!-- Progressive Stroke Reveal Masks (isolated per stroke to prevent crossing leakage) -->
            <mask id="damoon-mask-stem" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="320" height="110" fill="black" />
              <path
                ref="dStemMaskRef"
                :d="PATH_D_STEM"
                stroke="white"
                stroke-width="14"
                stroke-linecap="round"
                stroke-linejoin="round"
                :stroke-dasharray="strokeLengths.dStem"
                :stroke-dashoffset="strokeLengths.dStem * (1 - strokeProgress.dStem)"
              />
            </mask>

            <mask id="damoon-mask-loop" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="320" height="110" fill="black" />
              <path
                ref="dLoopMaskRef"
                :d="PATH_D_LOOP"
                stroke="white"
                stroke-width="14"
                stroke-linecap="round"
                stroke-linejoin="round"
                :stroke-dasharray="strokeLengths.dLoop"
                :stroke-dashoffset="strokeLengths.dLoop * (1 - strokeProgress.dLoop)"
              />
            </mask>

            <mask id="damoon-mask-amoon" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="320" height="110" fill="black" />
              <path
                ref="amoonMaskRef"
                :d="PATH_AMOON"
                stroke="white"
                stroke-width="14"
                stroke-linecap="round"
                stroke-linejoin="round"
                :stroke-dasharray="strokeLengths.amoon"
                :stroke-dashoffset="strokeLengths.amoon * (1 - strokeProgress.amoon)"
              />
            </mask>

            <mask id="damoon-mask-slash" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="320" height="110" fill="black" />
              <path
                ref="slashMaskRef"
                :d="PATH_SLASH"
                stroke="white"
                stroke-width="14"
                stroke-linecap="round"
                stroke-linejoin="round"
                :stroke-dasharray="strokeLengths.slash"
                :stroke-dashoffset="strokeLengths.slash * (1 - strokeProgress.slash)"
              />
            </mask>
          </defs>

          <!-- Calligraphic Variable-Pressure Ink Artwork (Each stroke isolated to its own mask) -->
          <g class="sig-group">
            <!-- 1. D Stem -->
            <g mask="url(#damoon-mask-stem)">
              <path
                :d="PATH_D_STEM"
                stroke="url(#damoon-neon-grad)"
                stroke-width="2.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                transform="translate(1.3, 1.1)"
                opacity="0.88"
                :d="PATH_D_STEM"
                stroke="url(#damoon-neon-grad)"
                stroke-width="3.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M 60 22 C 52 43, 44 64, 38 82"
                stroke="url(#damoon-neon-grad)"
                stroke-width="4.4"
                stroke-linecap="round"
                opacity="0.45"
              />
              <path
                v-if="isShimmering"
                :d="PATH_D_STEM"
                stroke="url(#damoon-shimmer-grad)"
                stroke-width="4.6"
                stroke-linecap="round"
              />
            </g>

            <!-- 2. D Loop -->
            <g mask="url(#damoon-mask-loop)">
              <path
                :d="PATH_D_LOOP"
                stroke="url(#damoon-neon-grad)"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                transform="translate(1.3, 1.1)"
                opacity="0.88"
                :d="PATH_D_LOOP"
                stroke="url(#damoon-neon-grad)"
                stroke-width="2.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M 96 34 C 102 45, 92 68, 70 80"
                stroke="url(#damoon-neon-grad)"
                stroke-width="4.2"
                stroke-linecap="round"
                opacity="0.38"
              />
              <path
                v-if="isShimmering"
                :d="PATH_D_LOOP"
                stroke="url(#damoon-shimmer-grad)"
                stroke-width="4.4"
                stroke-linecap="round"
              />
            </g>

            <!-- 3. Cursive "amoon" -->
            <g mask="url(#damoon-mask-amoon)">
              <path
                :d="PATH_AMOON"
                stroke="url(#damoon-neon-grad)"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                transform="translate(1.3, 1.1)"
                opacity="0.88"
                :d="PATH_AMOON"
                stroke="url(#damoon-neon-grad)"
                stroke-width="2.3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                v-if="isShimmering"
                :d="PATH_AMOON"
                stroke="url(#damoon-shimmer-grad)"
                stroke-width="4.0"
                stroke-linecap="round"
              />
            </g>

            <!-- 4. Underline Flourish -->
            <g mask="url(#damoon-mask-slash)">
              <path
                :d="PATH_SLASH"
                stroke="url(#damoon-neon-grad)"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M 85 88 Q 155 74 222 67"
                stroke="url(#damoon-neon-grad)"
                stroke-width="3"
                stroke-linecap="round"
                opacity="0.55"
              />
              <path
                v-if="isShimmering"
                :d="PATH_SLASH"
                stroke="url(#damoon-shimmer-grad)"
                stroke-width="3.2"
                stroke-linecap="round"
              />
            </g>
          </g>

          <!-- Ink Droplets -->
          <circle
            class="sig-dot"
            :class="{ 'is-popped': dotVisible.d1 }"
            cx="308"
            cy="42"
            r="2.6"
            fill="var(--sig-dot-1)"
          />
          <circle
            class="sig-dot"
            :class="{ 'is-popped': dotVisible.d2 }"
            cx="248"
            cy="65"
            r="2.5"
            fill="var(--sig-dot-2)"
          />
          <circle
            class="sig-dot"
            :class="{ 'is-popped': dotVisible.d3 }"
            cx="238"
            cy="77"
            r="2.1"
            fill="var(--sig-dot-3)"
          />

          <!-- Live Fountain-Pen Nib Spark -->
          <g
            v-if="nibState.opacity > 0.01"
            :transform="`translate(${nibState.x}, ${nibState.y})`"
            :opacity="nibState.opacity"
            class="pen-nib-spark"
          >
            <circle cx="0" cy="0" r="10" fill="url(#damoon-nib-glow)" />
            <circle cx="0" cy="0" r="2.3" fill="var(--sig-nib-core)" />
          </g>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* ── THEME PALETTES ── */

/* 1. Swiss Minimalist Light */
.damoon-sig-wrapper.is-light {
  --sig-stop-1: #09090b;
  --sig-stop-2: #2563eb;
  --sig-stop-3: #1d4ed8;
  --sig-dot-1: #2563eb;
  --sig-dot-2: #09090b;
  --sig-dot-3: #1d4ed8;
  --sig-glow-1: rgba(37, 99, 235, 0.22);
  --sig-nib-core: #ffffff;
  --sig-nib-halo: #2563eb;
  --sig-shimmer-color: rgba(255, 255, 255, 0.78);
  --sig-label-color: #71717a;
  --sig-label-hover: #1d4ed8;
}

/* 2. Fidibo Warm Paper (Archival Ink) */
.damoon-sig-wrapper.is-paper {
  --sig-stop-1: #2b2621;
  --sig-stop-2: #78350f;
  --sig-stop-3: #b45309;
  --sig-dot-1: #b45309;
  --sig-dot-2: #2b2621;
  --sig-dot-3: #92400e;
  --sig-glow-1: rgba(180, 83, 9, 0.2);
  --sig-nib-core: #fffbeb;
  --sig-nib-halo: #b45309;
  --sig-shimmer-color: rgba(254, 243, 199, 0.85);
  --sig-label-color: #786e64;
  --sig-label-hover: #b45309;
}

/* 3. Space Obsidian Dark (Refined Cyber Neon Ink) */
.damoon-sig-wrapper.is-dark {
  --sig-stop-1: #00f5d4;
  --sig-stop-2: #9b5de5;
  --sig-stop-3: #f72585;
  --sig-dot-1: #f72585;
  --sig-dot-2: #00f5d4;
  --sig-dot-3: #f72585;
  --sig-glow-1: rgba(0, 245, 212, 0.45);
  --sig-glow-2: rgba(155, 93, 229, 0.35);
  --sig-nib-core: #ffffff;
  --sig-nib-halo: #00f5d4;
  --sig-shimmer-color: rgba(255, 255, 255, 0.9);
  --sig-label-color: #94a3b8;
  --sig-label-hover: #00f5d4;
}

/* Enforce Left-to-Right orientation */
.damoon-sig-wrapper {
  direction: ltr !important;
  text-align: left !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 0;
  user-select: none;
  max-width: 100%;
}

.sig-stage-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}

.damoon-sig-btn {
  direction: ltr !important;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: transparent;
  border: none;
  padding: 2px 4px;
  opacity: 0.9;
  cursor: pointer;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
              opacity 0.3s ease;
}

.sig-label {
  font-size: 0.75rem;
  color: var(--sig-label-color, var(--text-soft));
  letter-spacing: 0.4px;
  white-space: nowrap;
  min-width: 68px;
  transition: color 0.3s ease;
}

.damoon-svg {
  width: 152px;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0px 2px 5px var(--sig-glow-1, rgba(37, 99, 235, 0.15)));
  transition: filter 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Ink droplets pop-in */
.sig-dot {
  opacity: 0;
  transform: scale(0.2);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 0.25s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sig-dot.is-popped {
  opacity: 1;
  transform: scale(1);
}

/* Hover Lift & Controlled Glow */
.damoon-sig-btn:hover {
  opacity: 1;
  transform: translateY(-1.5px);
}

.damoon-sig-btn:hover .sig-label {
  color: var(--sig-label-hover, var(--neon));
}

.damoon-sig-btn:hover .damoon-svg {
  transform: scale(1.025);
  filter: drop-shadow(0px 3px 10px var(--sig-glow-1, rgba(37, 99, 235, 0.3)));
}

.damoon-sig-wrapper.is-dark .damoon-sig-btn:hover .sig-label {
  text-shadow: 0 0 8px rgba(0, 245, 212, 0.45);
}

@media (max-width: 640px) {
  .sig-stage-row {
    gap: 10px;
  }
  .damoon-sig-btn {
    gap: 8px;
  }
  .damoon-svg {
    width: 132px;
  }
  .sig-label {
    min-width: auto;
    font-size: 0.72rem;
  }
}
</style>
