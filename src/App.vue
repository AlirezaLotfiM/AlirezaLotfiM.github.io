<script setup>
import { defineAsyncComponent, onMounted, watch } from "vue";
import AnalyticsConsent from './components/AnalyticsConsent.vue';
import CraftMinimalLayout from "./components/dashboard/CraftMinimalLayout.vue";
import { usePortfolio } from "./composables/usePortfolio";
import { getProjectPath, useNavigation } from "./composables/useNavigation";
import { useSEO } from "./composables/useSEO";

const LyraPage = defineAsyncComponent(() => import('./components/dashboard/LyraPage.vue'));
const PrintResumeView = defineAsyncComponent(
  () => import("./components/PrintResumeView.vue")
);

const { projects, userGithub, profile } = usePortfolio();
const { currentPath, route } = useNavigation();
import { useI18n } from "./composables/useI18n";
const { currentLocale, isRtl } = useI18n();
const { setSEO, siteUrl } = useSEO();

const updateRouteState = () => {
  const nextRoute = route.value;
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("resume-active", nextRoute.isResume);
    document.body.classList.toggle("resume-active", nextRoute.isResume);
  }
};

const updateRouteSEO = () => {
  const nextRoute = route.value;
  const person = {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: "Alireza Lotfi Moghaddam",
    alternateName: [
      "علیرضا لطفی",
      "Alireza Lotfi",
      "علیرضا لطفی مقدم",
      "Alireza Lotfi Moghaddam",
      "Damoon",
    ],
    url: siteUrl,
    image: `${siteUrl}/Damoon-d.jpg`,
    jobTitle: "Software Engineer",
    sameAs: [
      `https://github.com/${userGithub.value}`,
      profile.value.contact?.linkedin,
      profile.value.contact?.telegramUrl,
    ].filter(Boolean),
    knowsAbout: [
      "C#",
      ".NET",
      "ASP.NET Core",
      "WPF",
      "SQL Server",
      "SignalR",
      "Hardware Integration",
    ],
  };

  if (nextRoute.section === 'lyra') {
    setSEO({
      title: isRtl.value ? 'لایرا | پخش‌کنندهٔ موسیقی آفلاین' : 'Lyra | Offline music player',
      description: isRtl.value ? 'دانلود لایرا از کافه‌بازار و مایکت، تماشای تصاویر و معرفی قابلیت‌ها.' : 'Explore Lyra and get the Android app on Cafe Bazaar or Myket.',
      path: '/lyra/',
      image: '/projects/lyra/share.jpg',
      structuredData: { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Lyra", author: person, operatingSystem: "Android, Windows", applicationCategory: "MultimediaApplication", url: siteUrl + "/lyra/" },
    });
    return;
  }
  if (nextRoute.isProject) {
    const project = projects.value.find(
      (item) => getProjectPath(item) === nextRoute.path
    );
    if (project) {
      setSEO({
        title: `${project.name} | پروژه‌های علیرضا لطفی مقدم`,
        description: String(project.description || "").slice(0, 165),
        path: nextRoute.path,
        type: "article",
        image: project.slug === 'lyra-music-player' ? '/projects/lyra/share.jpg' : '/projects/' + project.slug + '/share.jpg',
        structuredData: {
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: project.name,
          description: project.description,
          codeRepository: project.html_url !== "#" ? project.html_url : undefined,
          programmingLanguage: project.language,
          author: person,
          dateModified: project.updatedAt,
          url: `${siteUrl}${nextRoute.path}`,
        },
      });
      return;
    }
  }

  const sectionSEO = {
    home: {
      title: "علیرضا لطفی مقدم | Alireza Lotfi Moghaddam — Software Engineer",
      description:
        "علیرضا لطفی مقدم، مهندس نرم‌افزار و توسعه‌دهندهٔ .NET و ASP.NET Core. رزومه، سوابق شغلی و پروژه‌های نوبت‌دهی بانکی، احراز هویت، آموزش آنلاین و پخش موسیقی لایرا.",
    },
    projects: {
      title: "پروژه‌ها | علیرضا لطفی مقدم",
      description:
        "بررسی فنی پروژه‌های نوبت‌دهی شعب بانکی، احراز هویت بیومتریک بیودارو، اپلیکیشن لایرا و نمونه معماری‌های دات‌نت.",
    },
    experience: {
      title: "سوابق شغلی | علیرضا لطفی مقدم",
      description:
        "سوابق کاری علیرضا لطفی مقدم در توسعه نرم‌افزارهای دسکتاپ، وب‌سرویس‌های دات‌نت و سامانه‌های نوبت‌دهی در نداپرداز و بیودارو.",
    },
    skills: {
      title: "مهارت‌های فنی | علیرضا لطفی مقدم",
      description:
        "مهارت‌ها و ابزارهای تخصصی علیرضا لطفی مقدم در اکوسیستم C#، ASP.NET Core، WPF، ارتباط سخت‌افزاری و SQL Server.",
    },
    resume: {
      title: "رزومه علیرضا لطفی مقدم | Printable Resume",
      description:
        "نسخه متنی و قابل چاپ (A4) رزومه علیرضا لطفی مقدم، مهندس نرم‌افزار (.NET & Backend).",
    },
  };

  const meta = isRtl.value ? (sectionSEO[nextRoute.section] || sectionSEO.home) : {
    title: nextRoute.isResume ? 'Résumé | Alireza Lotfi Moghaddam' : 'Alireza Lotfi Moghaddam | Software Engineer',
    description: 'Software engineering portfolio covering .NET, real-time banking systems, staff training, biometric identification and interactive architecture models.'
  };

  setSEO({
    ...meta,
    path: nextRoute.isHome ? (isRtl.value ? "/" : "/en/") : nextRoute.path,
    structuredData: nextRoute.isHome
      ? {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": siteUrl + (isRtl.value ? "/#profile" : "/en/#profile"),
          url: siteUrl + (isRtl.value ? "/" : "/en/"),
          inLanguage: currentLocale.value,
          name: meta.title,
          mainEntity: person,
        }
      : {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: meta.title,
          description: meta.description,
          url: `${siteUrl}${nextRoute.path}`,
          author: person,
        },
  });
};

watch(currentLocale, updateRouteSEO);
watch(currentPath, () => {
  updateRouteState();
  updateRouteSEO();
});

onMounted(() => {
  updateRouteState();
  if (document.getElementById("app")?.dataset.prerendered !== currentLocale.value) updateRouteSEO();
});
</script>

<template>
  <a class="skip-link" href="#main-content">{{ isRtl ? 'رفتن به محتوای اصلی' : 'Skip to content' }}</a>

  <div class="main-wrapper">
    <main
      id="main-content"
      class="dashboard"
      :class="{ 'resume-active': route.isResume }"
    >
      <LyraPage v-if="route.section === 'lyra'" />
      <div v-else-if="route.isResume" class="resume-mode-container">
        <PrintResumeView />
      </div>

      <div v-else class="craft-layout-wrapper">
        <CraftMinimalLayout />
      </div>
    </main>
    <AnalyticsConsent v-if="!route.isResume" />
  </div>
</template>

<style scoped>
.dashboard {
  min-height: 100dvh;
  width: 100%;
  max-width: 100vw;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  position: relative;
  z-index: 1;
}

.dashboard.resume-active {
  overflow-y: auto !important;
  height: auto !important;
}

.resume-mode-container {
  flex: 1;
  width: 100%;
}
</style>
