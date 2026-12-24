<script setup>
defineProps({ slug: String });
</script>

<template>
  <span class="cover" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path v-if="slug === 'legacy-queue-systems'" d="M3 5h18v5a2 2 0 000 4v5H3v-5a2 2 0 000-4z M14 5v3m0 3v2m0 3v3M7 10h3m-3 4h2"/>
      <path v-else-if="slug === 'biodaru-qms'" d="M4 13v-2a8 8 0 0116 0v3M6 18c1-2 1-4 1-7a5 5 0 0110 0c0 3 0 6 1 8M9 21c1-4 1-6 1-10a2 2 0 014 0c0 5 0 7 1 10M12 12v4"/>
      <path v-else-if="slug === 'lyra-music-player'" d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>
      <path v-else-if="slug === 'biodaroo-training-suite'" d="M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7"/>
      <path v-else d="M3 3h6v6H3zM15 15h6v6h-6zM9 6h6q3 0 3 3v2m-3-3 3 3 3-3M15 18H9q-3 0-3-3v-2m-3 3 3-3 3 3"/>
    </svg>
  </span>
</template>

<style scoped>
.cover {
  display: grid;
  place-items: center;
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 13px;
  color: var(--accent-ink);
  background: color-mix(in srgb, currentColor 8%, transparent);
}
svg { width: 26px; height: 26px; }
</style>
