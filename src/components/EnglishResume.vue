<script setup>
defineProps({ contact: Object });
const emit = defineEmits(['print', 'language']);
async function printWhenReady() {
  await document.fonts.ready;
  emit('print');
}
</script>

<template>
  <div class="resume-en" lang="en" dir="ltr">
    <nav class="resume-actions no-print" aria-label="Résumé actions">
      <a href="/?lang=en">← Portfolio</a>
      <button lang="fa" @click="$emit('language')">فارسی</button>
      <button class="print-action" @click="printWhenReady">Print or save PDF</button>
    </nav>
    <article>
      <header>
        <h1>Alireza Lotfi Moghaddam</h1>
        <strong>Software Engineer · .NET, desktop and real-time systems</strong>
        <p>Tehran, Iran · <a :href="'mailto:' + contact.email">{{ contact.email }}</a> ·
          <a :href="'https://' + contact.website">{{ contact.website }}</a> ·
          <a :href="contact.githubUrl">GitHub</a> ·
          <a :href="contact.linkedin">LinkedIn</a>
        </p>
      </header>
      <div class="columns">
      <div>
      <h2>Experience</h2>
      <h3>Nedapardaz Informatics <span>2021 – present</span></h3>
      <h4>Software Developer · Banking systems</h4>
      <ul>
        <li>Develop and maintain branch queue systems for Mellat, Ayandeh and Shahr banks, including touch kiosks, teller workstations and lobby displays.</li>
        <li>Connect WPF clients to serial controllers and thermal printers. Support remote ticketing services for Bank Mellat and troubleshoot SQL Server queries during peak hours.</li>
      </ul>
      <h3>Biodaru <span>2024 – present</span></h3>
      <h4>Software Developer · Contract projects</h4>
      <ul>
        <li>Built a nine-stage plasma donation workflow with Suprema fingerprint readers, a local WPF agent and live updates through SignalR.</li>
        <li>Designed an employee learning platform with course administration, timed assessments, automatic answer saving and progress reports.</li>
      </ul>
      <h2>Selected projects</h2>
      <h3>Lyra Music Player</h3><p>Built a Flutter music player with over 300 installs on Cafe Bazaar and Myket, featuring background playback, synchronized lyrics and audio tools.</p>
      <h3>NeuroFlow</h3><p>Designed an event-driven prototype using RabbitMQ, .NET workers and Redis to process jobs asynchronously.</p>
      </div>
      <aside>
      <h2>Skills</h2>
      <h4>Backend & data</h4>
      <p>C#, ASP.NET Core, SQL Server, REST APIs, SignalR, RabbitMQ, Redis</p>
      <h4>Applications & devices</h4>
      <p>WPF, WinForms, Vue.js, Flutter, Dart, RS-485, ESC/POS</p>
      <h4>Tools</h4>
      <p>Python, Git</p>
      <h2>Education</h2>
      <h3>Iran University of Science and Technology <span>2023 – 2025</span></h3>
      <p>M.Sc. in Computer Engineering, Software · GPA 17.28/20. Research on mobile skin lesion classification using EfficientNet-Lite and fuzzy c-means clustering.</p>
      <h3>Shamsipour Technical College <span>2019 – 2023</span></h3>
      <p>B.Sc. in Computer Software Engineering (2021–2023) and associate degree in Information Technology (2019–2021).</p>
      <h2>Courses and certifications</h2>
      <p>Advanced Python · Maktabkhooneh<br>SQL Fundamentals & PHP · SoloLearn<br>Network+ · Narmak Technical Institute</p>
      </aside>
      </div>
    </article>
  </div>
</template>

<style scoped>
@font-face {
  font-family: 'Inter CV';
  src: url('@fontsource-variable/inter/files/inter-latin-standard-normal.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}
.resume-en {
  max-width: 1020px;
  margin: auto;
  font: 400 16px/1.62 'Inter CV', system-ui, sans-serif;
  font-optical-sizing: auto;
  font-synthesis: none;
  text-align: left;
  overflow-wrap: anywhere;
}
article {
  background: white; color: #233238; padding: clamp(20px,5vw,52px);
  border-top: 6px solid #116451; border-radius: 6px;
  box-shadow: 0 12px 60px #123e3414; margin-bottom: 48px;
}
header { padding-bottom: 18px; border-bottom: 1px solid #b7cfc9; }
header p { font-size: .9em; margin-top: 14px; }
header strong { font-weight: 500; font-size: 1.14em; color: #126653; }
.columns { display: grid; grid-template-columns: 1.75fr 1fr; gap: 5%; margin-top: 24px; }
aside { border-left: 1px solid #cadbd7; padding-left: 1.5em; font-size: .94em; }
article a, h2 { color: #09624f; }
h1 { margin: 0 0 .18em; line-height: 1.12; font-size: clamp(1.8em, 4vw, 3em); font-weight: 720; letter-spacing: -.035em; }
h2 { font-size: 1.18em; font-weight: 680; letter-spacing: -.02em; margin: 1.6em 0 .7em; }
h2:first-child { margin-top: 0; }
h3 { font-size: 1.04em; font-weight: 650; letter-spacing: -.012em; margin: 1.1em 0 .2em; display: flex; justify-content: space-between; gap: .15em .5em; flex-wrap: wrap; align-items: baseline; }
h4 { font-size: 1em; margin: .7em 0 .15em; }
h3 + h4 { margin: 0; color: #45605b; font-weight: 500; }
span { font-weight: 500; font-size: .84em; color: #46605a; font-variant-numeric: tabular-nums; }
p, ul { margin: .35em 0; text-align: left; }
ul { padding-left: 1.2em; }
li { margin-bottom: .65em; }
li::marker { color: #0a705b; }
@media screen and (max-width: 700px) {
  .columns { display: block; }
  aside { padding: 1.5em 0 0; border: 0; font-size: 1em; }
  h3 { flex-direction: column; }
}
@media print {
  nav { display: none; }
  article { padding: 14px 0 0; margin: 0; box-shadow: none; border-radius: 0; }
  h1 { font-size: 2.7em; }
  .resume-en { font-size: 10pt; line-height: 1.4; }
  aside { font-size: .96em; }
  h2 { margin-top: 1.25em; }
  h3 { margin-top: .8em; }
  @page { size: A4; margin: 14mm; }
}
</style>
