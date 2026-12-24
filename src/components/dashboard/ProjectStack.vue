<script setup>
defineProps({ steps: Array, english: Boolean });
</script>

<template>
  <table class="technology">
    <thead>
      <tr>
        <th scope="col">{{ english ? 'What it does' : 'کاربرد در پروژه' }}</th>
        <th scope="col">{{ english ? 'Technology' : 'فناوری' }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="step in steps" :key="step.tech">
        <td>{{ step.node }}</td>
        <td><bdi dir="ltr">{{ step.tech }}</bdi></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.technology { width: 100%; margin: 16px 0 24px; border-collapse: collapse; table-layout: fixed; font-size: .9rem; }
th, td { padding: 9px 6px; text-align: start; overflow-wrap: anywhere; }
th { color: var(--text-secondary); font-size: .85rem; }
td { border-top: 1px solid var(--panel-border); }
th:last-child, td:last-child { width: 40%; text-align: end; }
bdi { color: var(--accent-ink); font-weight: 650; }
</style>
