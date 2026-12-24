<script setup>
import { useI18n } from '../../composables/useI18n';
import { useTheme } from '../../composables/useTheme';
import { useNavigation } from '../../composables/useNavigation';
import { flagshipProjects } from '../../data/portfolioData';
import LyraGallery from './LyraGallery.vue';

const player = flagshipProjects.find(p => p.slug === 'lyra-music-player');
const { isRtl, toggleLocale } = useI18n();
const { toggleTheme, currentThemeLabel, isDark, isPaper, isLight } = useTheme();
const { navigateTo } = useNavigation();

const features = [
  {
    faTitle: 'پخش کاملاً آفلاین و پس‌زمینه',
    faDesc: 'مدیریت فایل‌های صوتی دستگاه، کنترل از اعلان و قفل صفحه، و توقف خودکار هنگام تماس یا جدا شدن هدفون.',
    enTitle: 'Offline & background playback',
    enDesc: 'Index your local audio library with lock-screen controls, audio focus handling and gapless listening.'
  },
  {
    faTitle: 'متن همگام ترانه (LRC)',
    faDesc: 'نمایش خط‌به‌خط متن آهنگ همزمان با پخش، برای تجربه‌ای روان و نزدیک به پخش‌کننده‌های مدرن.',
    enTitle: 'Synchronized lyrics',
    enDesc: 'Follow time-synced LRC lyrics line by line as each track plays, without needing an active stream.'
  },
  {
    faTitle: 'اکولایزر و استودیوی صوتی',
    faDesc: 'شخصی‌سازی صدا با اکولایزر ۱۰ بانده، پوسته‌های تاریک/وینیل و اتصال محلی Lyra Connect.',
    enTitle: 'Equalizer & audio studio',
    enDesc: 'Shape your sound with a 10-band equalizer, Vinyl & Aurora themes and local Lyra Connect controls.'
  }
];
</script>

<template>
  <article
    class="player"
    :class="{ night: isDark, paper: isPaper }"
    :lang="isRtl ? 'fa' : 'en'"
    :dir="isRtl ? 'rtl' : 'ltr'"
  >
    <nav class="top-nav" :aria-label="isRtl ? 'ناوبری صفحهٔ لایرا' : 'Lyra page navigation'">
      <a href="/" class="back-link" @click.prevent="navigateTo('/')">
        {{ isRtl ? '→ سایت علیرضا لطفی مقدم' : '← Alireza Lotfi Moghaddam' }}
      </a>
      <div class="nav-controls">
        <button type="button" @click="toggleLocale">{{ isRtl ? 'EN' : 'فارسی' }}</button>
        <button type="button" @click="toggleTheme">
          {{ isRtl ? currentThemeLabel : (isLight ? 'Light' : isDark ? 'Dark' : 'Paper') }}
        </button>
      </div>
    </nav>

    <header class="hero">
      <div class="hero-copy">
        <strong class="eyebrow" dir="ltr">Android · Windows · Flutter</strong>
        <h1>{{ isRtl ? 'لایرا، پخش‌کنندهٔ موسیقی آفلاین' : 'Lyra offline music player' }}</h1>
        <p class="lead">
          {{ isRtl
            ? 'موسیقی‌های دستگاهت را مرتب کن، متن ترانه را همگام با آهنگ بخوان و با اکولایزر ۱۰ بانده صدای دلخواهت را بساز—سریع، بدون تبلیغات و کاملاً آفلاین.'
            : 'Organize your local library, follow synced lyrics and fine-tune your sound with a 10-band equalizer—fast, private and completely offline.' }}
        </p>
        <div class="stores">
          <a
            v-for="(link, i) in player.links"
            :key="link.url"
            :href="link.url"
            class="store-btn"
            :class="{ secondary: i === 1 }"
            rel="noopener noreferrer"
            target="_blank"
          >
            {{ isRtl ? 'دریافت از ' + link.title : 'Get it on ' + ['Cafe Bazaar', 'Myket'][i] }} ↗
          </a>
          <span class="badge">{{ isRtl ? 'بیش از ۳۰۰ نصب' : '300+ installs' }}</span>
        </div>
      </div>

      <figure class="hero-banner">
        <img
          src="/projects/lyra/share.jpg"
          :alt="isRtl ? 'پیش‌نمایش اپلیکیشن پخش موسیقی لایرا' : 'Lyra Music Player preview'"
          width="1200"
          height="630"
        />
      </figure>
    </header>

    <section class="features" :aria-label="isRtl ? 'ویژگی‌های اصلی' : 'Key features'">
      <div v-for="feat in features" :key="feat.enTitle" class="feature-card">
        <h2>{{ isRtl ? feat.faTitle : feat.enTitle }}</h2>
        <p>{{ isRtl ? feat.faDesc : feat.enDesc }}</p>
      </div>
    </section>

    <LyraGallery :english="!isRtl" hide-hero />

    <footer class="player-footer">
      <a href="/projects/lyra-music-player/" class="tech-link" @click.prevent="navigateTo('/projects/lyra-music-player/')">
        {{ isRtl ? 'بررسی جزئیات فنی و معماری پروژه ↗' : 'View technical details & architecture ↗' }}
      </a>
      <a href="/" class="home-link" @click.prevent="navigateTo('/')">
        {{ isRtl ? 'بازگشت به پورتفولیو' : 'Back to portfolio' }}
      </a>
    </footer>
  </article>
</template>

<style scoped>
.player {
  --accent-ink: #5943ae;
  max-width: 1000px;
  margin: auto;
  padding: 22px clamp(16px, 4vw, 32px) 60px;
  color: var(--text-main);
  line-height: 1.8;
}
.player[lang='en'] { font-family: system-ui, -apple-system, sans-serif; text-align: left; }
.player[lang='fa'] { text-align: right; }
.night { --accent-ink: #c9b9ff; }
.paper { --accent-ink: #864326; }

.top-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--panel-border);
}
.nav-controls { display: flex; gap: 8px; }
button, a { color: inherit; font: inherit; font-weight: 650; text-decoration: none; cursor: pointer; }
.top-nav button {
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
  padding: 5px 12px;
  border-radius: 9px;
  font-size: .84rem;
}
.top-nav button:hover { border-color: var(--accent-ink); }
.back-link:hover { color: var(--accent-ink); text-decoration: underline; text-underline-offset: 4px; }

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  padding: 28px 0 18px;
}
.eyebrow { color: var(--accent-ink); font-size: .84rem; letter-spacing: .02em; }
h1 { font-size: clamp(1.8rem, 3.8vw, 2.7rem); margin: 8px 0 12px; line-height: 1.3; font-weight: 850; }
.lead { max-width: 60ch; text-align: start; color: var(--text-secondary); margin: 0 0 20px; font-size: .98rem; }
.stores { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.store-btn {
  background: var(--accent-ink);
  color: var(--bg-main);
  padding: 10px 16px;
  border-radius: 10px;
  font-size: .9rem;
  border: 1px solid transparent;
}
.store-btn.secondary {
  background: transparent;
  color: var(--accent-ink);
  border-color: color-mix(in srgb, var(--accent-ink) 50%, transparent);
}
.store-btn:hover { filter: brightness(1.08); text-decoration: none; }
.badge {
  font-size: .82rem;
  font-weight: 700;
  color: var(--accent-ink);
  padding: 6px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent-ink) 10%, transparent);
}
.hero-banner { margin: 0; border-radius: 16px; overflow: hidden; border: 1px solid var(--panel-border); }
.hero-banner img { display: block; width: 100%; height: auto; }

.features {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 18px 0 8px;
}
.feature-card {
  padding: 16px;
  border-radius: 14px;
  border: 1px solid var(--panel-border);
  background: var(--item-bg);
}
.feature-card h2 { font-size: .96rem; margin: 0 0 6px; color: var(--accent-ink); }
.feature-card p { font-size: .86rem; margin: 0; color: var(--text-secondary); text-align: start; line-height: 1.8; }

.player-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-top: 20px;
  margin-top: 12px;
  border-top: 1px solid var(--panel-border);
  font-size: .92rem;
}
.tech-link { color: var(--accent-ink); }
.home-link { color: var(--text-secondary); }
.player-footer a:hover { text-decoration: underline; text-underline-offset: 4px; }

@media (max-width: 820px) {
  .hero { grid-template-columns: 1fr; gap: 20px; padding-top: 20px; }
  .features { grid-template-columns: 1fr; }
}
</style>
