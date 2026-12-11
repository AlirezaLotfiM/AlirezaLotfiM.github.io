<script setup>
import { defineAsyncComponent, onMounted, watch } from "vue";
import CraftMinimalLayout from "./components/dashboard/CraftMinimalLayout.vue";
import { usePortfolio } from "./composables/usePortfolio";
import { getProjectPath, useNavigation } from "./composables/useNavigation";
import { useSEO } from "./composables/useSEO";

const PrintResumeView = defineAsyncComponent(
  () => import("./components/PrintResumeView.vue")
);

const { projects, userGithub, profile } = usePortfolio();
const { currentPath, route } = useNavigation();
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
      title: "علیرضا لطفی (لطفی مقدم) | Alireza Lotfi — Software Engineer",
      description:
        "پورتفولیوی علیرضا لطفی مقدم، مهندس نرم‌افزار با تمرکز بر C#، ASP.NET Core، WPF، سامانه‌های نوبت‌دهی و ارتباط با سخت‌افزار.",
    },
    projects: {
      title: "پروژه‌ها | علیرضا لطفی مقدم",
      description:
        "بررسی فنی پروژه‌های نوبت‌دهی شعب بانکی، احراز هویت بیومتریک بیودارو، اپلیکیشن نوا و نمونه معماری‌های دات‌نت.",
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

  const meta = sectionSEO[nextRoute.section] || sectionSEO.home;
  setSEO({
    ...meta,
    path: nextRoute.path,
    structuredData: nextRoute.isHome
      ? {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": `${siteUrl}/#profile`,
          url: siteUrl,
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

watch(currentPath, () => {
  updateRouteState();
  updateRouteSEO();
});

onMounted(() => {
  updateRouteState();
  updateRouteSEO();
});
</script>

<template>
  <a class="skip-link" href="#main-content">رفتن به محتوای اصلی</a>

  <div class="main-wrapper">
    <main
      id="main-content"
      class="dashboard"
      :class="{ 'resume-active': route.isResume }"
    >
      <div v-if="route.isResume" class="resume-mode-container">
        <PrintResumeView />
      </div>

      <div v-else class="craft-layout-wrapper">
        <CraftMinimalLayout />
      </div>
    </main>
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
