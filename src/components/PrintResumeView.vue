<script setup>
import { computed } from 'vue';
import { usePortfolio } from '../composables/usePortfolio';
import { useNavigation } from '../composables/useNavigation';

const {
  profile,
  projects,
  workExperience,
  skillDomains,
  educationList,
  certificationsList,
  resumeUrl,
} = usePortfolio();
const { goBackFromResume, lastNonResumePath } = useNavigation();

const printResume = () => {
  if (typeof window !== 'undefined') {
    window.print();
  }
};

const flatSkills = computed(() => {
  const list = [];
  (skillDomains.value || []).forEach((d) => {
    (d.items || []).forEach((it) => list.push(it));
  });
  return list;
});

const softSkills = [
  'مسئله‌محوری و عیب‌یابی سیستم‌ها در محیط عملیاتی',
  'یادگیری مستمر و مستندسازی فنی شفاف',
  'همکاری مؤثر تیمی و مسئولیت‌پذیری در نگهداری محصول',
];

const researchThesis = {
  title: 'تشخیص ضایعات پوستی با مدل سبک EfficientNet-Lite و خوشه‌بندی Fuzzy C-Means',
  publisher: 'دانشگاه علم و صنعت ایران (شهریور ۱۴۰۴)',
  details:
    'پیاده‌سازی مدل یادگیری عمیق برای دسته‌بندی تصاویر ضایعات پوستی روی دیتاست HAM10000 با پیش‌پردازش و تقویت داده‌ها (Data Augmentation)، طراحی‌شده برای اجرا در اپلیکیشن موبایل که با درجه ارزیابی «عالی» دفاع شد.',
};
</script>

<template>
  <div class="cv-wrapper">
    <!-- Top Action Bar (Hidden in Print) -->
    <header class="no-print cv-toolbar">
      <div class="toolbar-info">
        <span class="badge" dir="ltr">A4 Printable CV</span>
        <span class="text">نسخه متنی و قابل چاپ رزومه (هماهنگ با محتوای سایت)</span>
      </div>
      <div class="toolbar-buttons">
        <a :href="lastNonResumePath || '/'" @click="goBackFromResume($event)" class="btn-back">
          ➜ بازگشت به پورتفولیو
        </a>
        <a
          v-if="resumeUrl"
          :href="resumeUrl"
          target="_blank"
          rel="noopener"
          class="btn-pdf"
        >
          دانلود فایل PDF ↗
        </a>
        <button type="button" class="btn-print" @click="printResume">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="6 9 6 2 18 2 18 9"></polyline>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
            <rect x="6" y="14" width="12" height="8"></rect>
          </svg>
          <span>پرینت / ذخیره A4</span>
        </button>
      </div>
    </header>

    <!-- Master A4 Printable Document Container -->
    <article class="cv-document">
      <!-- Top Banner Header -->
      <header class="cv-header">
        <div class="header-content">
          <div class="profile-title-block">
            <h1 class="name">{{ profile.name }}</h1>
            <p class="role-subtitle">
              مهندس نرم‌افزار و توسعه‌دهنده بک‌اند |
              <bdi dir="ltr">.NET &amp; Backend Software Engineer</bdi>
            </p>
            <div class="personal-chips">
              <span>شهر: {{ profile.location }}</span>
              <span>کارشناسی ارشد مهندسی کامپیوتر (نرم‌افزار) — دانشگاه علم و صنعت ایران</span>
            </div>
          </div>
          <div class="avatar-block">
            <picture>
              <source srcset="/Damoon-d.webp" type="image/webp" />
              <img
                src="/Damoon-d.jpg"
                alt="علیرضا لطفی مقدم"
                width="92"
                height="92"
                class="avatar-img"
              />
            </picture>
          </div>
        </div>

        <!-- Contact Bar -->
        <div class="contact-bar">
          <div class="c-item" dir="ltr">
            <span class="c-label">Email:</span>
            <a :href="`mailto:${profile.contact.email}`">{{ profile.contact.email }}</a>
          </div>
          <div class="c-item" dir="ltr">
            <span class="c-label">Website:</span>
            <a href="https://alirezalotfimoghaddam.ir" target="_blank" rel="noopener">{{ profile.contact.website }}</a>
          </div>
          <div class="c-item" dir="ltr">
            <span class="c-label">GitHub:</span>
            <a :href="profile.contact.githubUrl" target="_blank" rel="noopener">github.com/{{ profile.githubUser }}</a>
          </div>
          <div class="c-item" dir="ltr">
            <span class="c-label">LinkedIn:</span>
            <a :href="profile.contact.linkedin" target="_blank" rel="noopener">in/{{ profile.contact.linkedinHandle }}</a>
          </div>
          <div class="c-item" dir="ltr">
            <span class="c-label">Telegram:</span>
            <a :href="profile.contact.telegramUrl" target="_blank" rel="noopener">{{ profile.contact.telegramId }}</a>
          </div>
        </div>
      </header>

      <!-- 2-Column CV Layout -->
      <div class="cv-grid">
        <!-- Main Column (Right) -->
        <div class="cv-main-col">
          <!-- Summary -->
          <section class="cv-section">
            <div class="section-header">
              <h2>خلاصه حرفه‌ای</h2>
            </div>
            <p class="summary-p">
              مهندس نرم‌افزار با بیش از ۵ سال تجربه عملی در توسعه و نگهداری برنامه‌های دسکتاپ (<bdi dir="ltr">WPF</bdi>)، وب‌سرویس‌های بک‌اند (<bdi dir="ltr">ASP.NET Core</bdi>)، طراحی و بهینه‌سازی پایگاه‌داده (<bdi dir="ltr">SQL Server</bdi>) و یکپارچه‌سازی سخت‌افزارهای جانبی (پورت سریال <bdi dir="ltr">RS-485</bdi>، چاپگرهای حرارتی <bdi dir="ltr">ESC/POS</bdi> و سنسورهای اثر انگشت <bdi dir="ltr">Suprema</bdi>) در زبان <bdi dir="ltr">C#</bdi>. فارغ‌التحصیل کارشناسی ارشد مهندسی کامپیوتر (نرم‌افزار) از دانشگاه علم و صنعت ایران با تمرکز بر ساخت نرم‌افزارهای پایدار، قابل نگهداری و کاربردی.
            </p>
          </section>

          <!-- Work Experience -->
          <section class="cv-section">
            <div class="section-header">
              <h2>سوابق شغلی</h2>
            </div>
            <div v-for="job in workExperience" :key="job.id" class="job-block">
              <div class="job-top">
                <div class="job-meta">
                  <h3 class="job-title">{{ job.title }}</h3>
                  <span class="company-name">{{ job.company }} — {{ job.location }}</span>
                </div>
                <span class="job-date">{{ job.period }}</span>
              </div>
              <ul class="duties-list">
                <li v-for="(duty, idx) in job.description" :key="idx">{{ duty }}</li>
              </ul>
            </div>
          </section>

          <!-- Projects & Case Studies -->
          <section class="cv-section">
            <div class="section-header">
              <h2>پروژه‌های منتخب</h2>
            </div>
            <div class="projects-grid">
              <div v-for="p in projects" :key="p.id" class="p-card">
                <div class="p-head">
                  <h3 class="p-title">{{ p.name }}</h3>
                  <span class="p-client">{{ p.client || p.role }}</span>
                </div>
                <div v-if="p.stackLabel" class="p-stack">
                  <bdi dir="ltr">{{ p.stackLabel }}</bdi>
                </div>
                <p class="p-desc">{{ p.description }}</p>
              </div>
            </div>
          </section>

          <!-- Education -->
          <section class="cv-section">
            <div class="section-header">
              <h2>سوابق تحصیلی</h2>
            </div>
            <div class="edu-list">
              <div v-for="edu in educationList" :key="edu.degree" class="edu-item">
                <div class="edu-top">
                  <h3 class="edu-degree">{{ edu.degree }}</h3>
                  <span class="edu-date">{{ edu.period }}</span>
                </div>
                <p class="edu-school">{{ edu.school }}</p>
                <p v-if="edu.gpa" class="edu-gpa">
                  معدل: <strong>{{ edu.gpa }}</strong> | دروس شاخص: {{ edu.keyCourses }}
                </p>
                <p v-if="edu.thesis" class="edu-thesis">پایان‌نامه: {{ edu.thesis }}</p>
              </div>
            </div>
          </section>
        </div>

        <!-- Sidebar Column (Left) -->
        <aside class="cv-side-col">
          <!-- Hard Skills -->
          <section class="side-section">
            <div class="section-header">
              <h2>مهارت‌های فنی</h2>
            </div>
            <div class="skills-chips">
              <span v-for="sk in flatSkills" :key="sk" class="skill-chip">
                <bdi dir="auto">{{ sk }}</bdi>
              </span>
            </div>
          </section>

          <!-- Research / Thesis -->
          <section class="side-section">
            <div class="section-header">
              <h2>پژوهش دانشگاهی</h2>
            </div>
            <div class="research-block">
              <h3 class="res-title">{{ researchThesis.title }}</h3>
              <span class="res-pub">{{ researchThesis.publisher }}</span>
              <p class="res-desc">{{ researchThesis.details }}</p>
            </div>
          </section>

          <!-- Soft Skills -->
          <section class="side-section">
            <div class="section-header">
              <h2>ویژگی‌های کاری</h2>
            </div>
            <ul class="soft-list">
              <li v-for="ss in softSkills" :key="ss">{{ ss }}</li>
            </ul>
          </section>

          <!-- Certifications -->
          <section class="side-section">
            <div class="section-header">
              <h2>دوره‌ها و گواهی‌نامه‌ها</h2>
            </div>
            <div class="cert-list">
              <div v-for="cert in certificationsList" :key="cert.name" class="cert-item">
                <strong class="cert-name"><bdi dir="ltr">{{ cert.name }}</bdi></strong>
                <span class="cert-meta">{{ cert.provider }} • {{ cert.date }}</span>
              </div>
            </div>
          </section>

          <!-- Languages -->
          <section class="side-section">
            <div class="section-header">
              <h2>زبان‌ها</h2>
            </div>
            <ul class="lang-list">
              <li><strong>فارسی:</strong> زبان مادری</li>
              <li><strong>انگلیسی:</strong> مطالعه مستندات فنی و مکاتبه تخصصی</li>
            </ul>
          </section>
        </aside>
      </div>
    </article>
  </div>
</template>

<style scoped>
.cv-wrapper {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 14px 60px;
  direction: rtl;
  color: #1e293b;
}

/* Toolbar */
.cv-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  margin-bottom: 22px;
  border-radius: 14px;
  background: var(--panel-bg, #ffffff);
  border: 1px solid var(--panel-border, #e2e8f0);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  gap: 14px;
  flex-wrap: wrap;
}

.toolbar-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.badge {
  background: var(--neon, #2563eb);
  color: #ffffff !important;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 6px;
}

.text {
  font-size: 0.85rem;
  color: var(--text-secondary, #334155);
}

.toolbar-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-back,
.btn-pdf {
  color: var(--text-secondary, #334155);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.85rem;
  padding: 8px 14px;
  border-radius: 9px;
  background: var(--item-bg, #f8fafc);
  border: 1px solid var(--panel-border, #cbd5e1);
  transition: 0.2s;
}

.btn-back:hover,
.btn-pdf:hover {
  color: var(--text-main, #0f172a);
  border-color: var(--neon, #2563eb);
}

.btn-print {
  background: var(--neon, #2563eb);
  color: #ffffff !important;
  border: none;
  padding: 9px 16px;
  border-radius: 9px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: inherit;
  font-size: 0.86rem;
  transition: 0.2s;
}

.btn-print:hover {
  transform: translateY(-1px);
  opacity: 0.94;
}

/* Master A4 Document Paper */
.cv-document {
  background: #ffffff;
  color: #1e293b;
  padding: 36px 40px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 14px 38px rgba(15, 23, 42, 0.14);
  font-family: var(--font-sans, system-ui, sans-serif);
  line-height: 1.65;
}

/* Header */
.cv-header {
  border-bottom: 2px solid #0f172a;
  padding-bottom: 18px;
  margin-bottom: 22px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 14px;
}

.name {
  margin: 0 0 4px 0;
  font-size: 1.8rem;
  font-weight: 800;
  color: #0f172a;
}

.role-subtitle {
  margin: 0 0 10px 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #1d4ed8;
}

.personal-chips {
  display: flex;
  gap: 8px;
  font-size: 0.79rem;
  color: #475569;
  flex-wrap: wrap;
}

.personal-chips span {
  background: #f1f5f9;
  padding: 3px 9px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.avatar-img {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #cbd5e1;
  display: block;
}

/* Contact Bar */
.contact-bar {
  display: flex;
  gap: 10px 18px;
  flex-wrap: wrap;
  background: #f8fafc;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  font-size: 0.8rem;
  color: #334155;
}

.c-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.c-label {
  color: #64748b;
  font-weight: 600;
}

.c-item a {
  color: #1d4ed8;
  text-decoration: none;
  font-weight: 600;
}

.c-item a:hover {
  text-decoration: underline;
}

/* 2-Column Grid */
.cv-grid {
  display: grid;
  grid-template-columns: 1fr 270px;
  gap: 26px;
}

/* Sections */
.cv-section,
.side-section {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  background: #0f172a;
  color: #ffffff;
  padding: 6px 12px;
  border-radius: 6px;
  margin-bottom: 12px;
}

.section-header h2 {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
  color: #ffffff;
}

.summary-p {
  font-size: 0.87rem;
  color: #334155;
  margin: 0;
  line-height: 1.78;
  text-align: right;
}

/* Jobs */
.job-block {
  margin-bottom: 14px;
  padding-bottom: 14px;
  border-bottom: 1px dashed #e2e8f0;
}

.job-block:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.job-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.job-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
}

.company-name {
  display: block;
  font-size: 0.83rem;
  color: #1d4ed8;
  font-weight: 600;
}

.job-date {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 600;
  white-space: nowrap;
}

.duties-list {
  margin: 0;
  padding-right: 18px;
  font-size: 0.84rem;
  color: #334155;
  text-align: right;
}

.duties-list li {
  margin-bottom: 5px;
  line-height: 1.65;
}

/* Projects */
.projects-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.p-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 11px;
  background: #f8fafc;
}

.p-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 5px;
}

.p-title {
  font-size: 0.87rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.p-client {
  font-size: 0.75rem;
  color: #475569;
  font-weight: 600;
}

.p-stack {
  font-size: 0.73rem;
  color: #1d4ed8;
  font-family: var(--font-mono, monospace);
  margin-bottom: 5px;
  font-weight: 600;
}

.p-desc {
  font-size: 0.79rem;
  color: #334155;
  margin: 0;
  line-height: 1.58;
  text-align: right;
}

/* Education */
.edu-item {
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #f1f5f9;
}

.edu-item:last-child {
  border-bottom: none;
}

.edu-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.edu-degree {
  margin: 0;
  font-size: 0.89rem;
  font-weight: 700;
  color: #0f172a;
}

.edu-date {
  font-size: 0.76rem;
  color: #64748b;
  white-space: nowrap;
}

.edu-school {
  font-size: 0.82rem;
  color: #1d4ed8;
  margin: 2px 0;
  font-weight: 600;
  text-align: right;
}

.edu-gpa,
.edu-thesis {
  font-size: 0.79rem;
  color: #475569;
  margin: 2px 0;
  text-align: right;
}

/* Research */
.research-block {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 11px;
}

.res-title {
  margin: 0 0 4px 0;
  font-size: 0.84rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.5;
}

.res-pub {
  font-size: 0.74rem;
  color: #1d4ed8;
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
}

.res-desc {
  font-size: 0.78rem;
  color: #334155;
  margin: 0;
  line-height: 1.62;
  text-align: right;
}

/* Sidebar Elements */
.skills-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.skill-chip {
  font-size: 0.74rem;
  padding: 3px 8px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  color: #0f172a;
  font-weight: 600;
}

.soft-list,
.lang-list {
  margin: 0;
  padding-right: 18px;
  font-size: 0.81rem;
  color: #334155;
  text-align: right;
}

.soft-list li,
.lang-list li {
  margin-bottom: 6px;
}

.cert-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cert-item {
  font-size: 0.8rem;
  border-bottom: 1px dashed #f1f5f9;
  padding-bottom: 5px;
}

.cert-name {
  display: block;
  color: #0f172a;
}

.cert-meta {
  font-size: 0.74rem;
  color: #64748b;
}

/* Print CSS */
@media print {
  body {
    background: #ffffff !important;
    color: #1e293b !important;
  }

  .no-print,
  .cv-toolbar {
    display: none !important;
  }

  .cv-wrapper {
    max-width: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  .cv-document {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    border-radius: 0 !important;
    width: 100% !important;
  }

  .cv-header {
    padding-bottom: 10px !important;
    margin-bottom: 12px !important;
  }

  .avatar-img {
    width: 72px !important;
    height: 72px !important;
  }

  .cv-grid {
    display: grid !important;
    grid-template-columns: 1fr 245px !important;
    gap: 18px !important;
  }

  .projects-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 8px !important;
  }

  .section-header,
  .personal-chips span,
  .skill-chip,
  .contact-bar,
  .p-card,
  .research-block {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .job-block,
  .p-card,
  .edu-item,
  .research-block,
  .cert-item {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  @page {
    size: A4 portrait;
    margin: 8mm 10mm;
  }
}

@media (max-width: 768px) {
  .cv-grid {
    grid-template-columns: 1fr;
  }
  .projects-grid {
    grid-template-columns: 1fr;
  }
  .cv-document {
    padding: 22px 16px;
  }
  .header-content {
    flex-direction: column-reverse;
    align-items: flex-start;
  }
}
</style>
