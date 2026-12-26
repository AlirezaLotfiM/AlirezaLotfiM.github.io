<script setup>
import ProjectLink from './ProjectLink.vue';
import { defineAsyncComponent, ref } from 'vue';
const InteractiveMessageBroker = defineAsyncComponent(() => import('./InteractiveMessageBroker.vue'));
const InteractiveHardwareBridge = defineAsyncComponent(() => import('./InteractiveHardwareBridge.vue'));
const hardware = ref(null);
import ProjectCover from './ProjectCover.vue';
import TrainingGallery from './TrainingGallery.vue';
import LyraGallery from './LyraGallery.vue';
import ProjectStack from './ProjectStack.vue';

defineProps({ projects: Array });
const work = [
  {
    title: 'Bank branch automation', client: 'Nedapardaz · Mellat, Ayandeh and Shahr banks',
    copy: 'I build the software that connects a ticket kiosk to a teller and the branch display. Separate WPF clients share a local queue engine in each branch. SQL Server handles ticket allocation while a serial link connects the display controllers.',
    nodes: ['Touch kiosk and hardware input', 'Local branch queue service', 'Teller and lobby display', 'Local branch database']
  },
  {
    title: 'Plasma donation workflow', client: 'Biodaru · Clinical operations',
    copy: 'A nine-stage donation process starts with fingerprint verification. A local Windows agent connects to the Suprema scanner. SignalR keeps staff screens in sync as donors move between stations.',
    nodes: ['Fingerprint reader', 'Local agent', 'Live updates', 'Clinical workstation']
  },
  {
    title: 'Lyra Music Player', client: 'Independent product · Android and Windows',
    copy: 'I built a Flutter player with background playback, synchronized lyrics and an audio studio. Lyra is available on Cafe Bazaar and Myket and has more than 300 installs.',
    nodes: ['Index local music files', 'Play audio in the background', 'Sync lyrics and audio tools', 'Display the Android and Windows interface']
  },
  {
    title: 'NeuroFlow', client: 'Research prototype',
    copy: 'This prototype explores how an API can accept bursts of work without waiting for every job to finish. RabbitMQ distributes messages to .NET workers and Redis stores temporary processing state.',
    nodes: ['API', 'Message exchange', 'Workers', 'State cache']
  },
  {
    title: 'Employee training and assessment', client: 'Biodaru · Staff development',
    copy: 'I built tools for instructors to manage courses and write multiple-choice and free-response questions. Employees take timed exams with automatic saving. Managers can review individual reports and compare results across a course.',
    nodes: ['Exam interface', 'Answer submission', 'Assessment service', 'Training records']
  }
];
</script>

<template>
  <div class="english" lang="en" dir="ltr">
    <nav aria-label="Portfolio sections">
      <a href="#en-sec-works">Work</a>
      <a href="#en-sec-broker">Demos</a>
      <a href="#en-sec-trajectory">Experience</a>
      <a href="#en-sec-principles">Notes</a>
      <a href="#en-sec-skills">Skills</a>
      <a href="#en-sec-connect">Contact</a>
    </nav>
    <section id="en-sec-works">
      <h2>Selected projects</h2>
      <article v-for="(entry, i) in work" :key="projects[i].slug" :id="'en-' + projects[i].slug">
        <div class="summary">
          <ProjectCover :slug="projects[i].slug" />
          <div>
            <small>{{ entry.client }}</small>
            <h3>{{ entry.title }}</h3>

          </div>
        </div>
        <p>{{ entry.copy }}</p>
        <details>
          <summary>Technical details</summary>
          <ProjectLink english :slug="projects[i].slug" />
          <ProjectStack english :steps="projects[i].pipeline.map((s, j) => ({ ...s, node: entry.nodes[j] }))" />
          <TrainingGallery v-if="projects[i].slug === 'biodaroo-training-suite'" english />
          <a v-if="projects[i].slug === 'lyra-music-player'" href="/lyra/?lang=en">Explore and download Lyra ↗</a>
          <LyraGallery v-if="projects[i].slug === 'lyra-music-player'" english />
        </details>
      </article>
    </section>
    <section id="en-sec-broker">
      <h2>Interactive architecture</h2>
      <button :aria-pressed="hardware === false" @click="hardware = hardware === false ? null : false">Message broker</button>
      <button :aria-pressed="hardware === true" @click="hardware = hardware ? null : true">Hardware bridge</button>
      <InteractiveHardwareBridge v-if="hardware" english />
      <InteractiveMessageBroker v-else-if="hardware === false" english />
    </section>
    <section id="en-sec-trajectory">
      <h2>Experience</h2>
      <a href="#en-legacy-queue-systems">2021 – present · Nedapardaz Informatics ↗</a>
      <p>Software engineer working on bank kiosks, teller clients and display controllers.</p>
      <a href="#en-biodaru-qms">2024 – present · Biodaru ↗</a>
      <p>Software developer working on donor identification, queue management and staff training.</p>
    </section>
    <section id="en-sec-principles">
      <h2>Engineering notes</h2>
      <details><summary>What happens when the ticket printer runs out of paper?</summary>
        <p>Ticket allocation and printing can fail independently. Keep the assigned number, show it on the kiosk and offer a reprint. A retry should reuse that number so the customer keeps their place.</p>
      </details>
      <details><summary>How do you isolate a slow queue?</summary>
        <p>Record the time a job enters the queue, starts running and finishes. A long wait with a short execution time points to a different problem than a fast pickup followed by a slow database call.</p>
      </details>
    </section>
  </div>
</template>

<style scoped>
.english { text-align: left; font-family: inherit; overflow-wrap: anywhere; }
section { border-top: 1px solid var(--panel-border); padding: 32px 0; }
section > button { border: 1px solid var(--panel-border); border-radius: 20px; padding: 9px 14px; margin: 0 6px 12px 0; font: inherit; font-size: .85rem; background: transparent; color: inherit; cursor: pointer; }
section > button[aria-pressed=true] { border-color: var(--accent-ink); color: var(--accent-ink); }
nav { display: flex; flex-wrap: wrap; gap: 10px 24px; padding: 20px 0; }
nav a { font-size: .9rem; }
h2 { font-size: clamp(1.45rem, 3vw, 2rem); letter-spacing: -.04em; margin: 0 0 20px; }
h3 { font-size: 1.16rem; margin: 0; line-height: 1.35; }
small { color: var(--text-secondary); }
section { scroll-margin-top: 20px; }
article > p { margin: 12px 0 4px; max-width: 76ch; }
article:hover, article:focus-within { border-color: var(--accent-ink); }
#en-sec-trajectory > a, #en-sec-trajectory > p { display: block; border-left: 2px solid var(--panel-border); padding-left: 22px; margin: 0; }
#en-sec-trajectory > p { padding-bottom: 20px; }
#en-sec-trajectory > a { position: relative; }
#en-sec-trajectory > a::before { content: ''; position: absolute; top: .58em; left: -6px; background: currentColor; width: 10px; height: 10px; border-radius: 50%; }
#en-sec-principles details { border-bottom: 1px solid var(--panel-border); }
#en-sec-connect { padding-bottom: 56px; }
p { max-width: 70ch; color: var(--text-secondary); text-align: left; }
a { text-decoration: none; }
a:hover { text-decoration: underline; }
a, summary { color: var(--accent-ink); cursor: pointer; font-weight: 650; margin-right: 16px; }
article { border: 1px solid var(--panel-border); border-radius: 18px; padding: 20px; margin: 18px 0; }
.summary { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; }
summary { padding: 12px 0; }
@media(max-width: 650px) { article { padding: 16px; } nav { gap: 6px 12px; } }

article { scroll-margin-top:24px; border-radius:14px; transition:border-color .2s; }
article:is(:target,:hover,:focus-within) { border-color:var(--accent-ink); }
article > p { line-height:1.75; }
h2::before { content:''; display:inline-block; width:24px; height:2px; background:var(--accent-ink); vertical-align:middle; margin-right:12px; }
@media(min-width:850px) {
  article { display:grid; grid-template-columns: 35% 1fr; gap:0 32px; padding:28px; }
  article .summary { align-self:start; }
  article > p { margin:0; }
  article > details { grid-column:1/-1; margin-top:12px; }
}
</style>
