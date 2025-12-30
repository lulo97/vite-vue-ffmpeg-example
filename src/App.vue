<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import Trim from "./components/Trim.vue";
import Concat from "./components/Concat.vue";

/* ──────────────────────────────────────────────
   Reactive path
────────────────────────────────────────────── */
const path = ref(window.location.pathname);

/* ──────────────────────────────────────────────
   Routes
────────────────────────────────────────────── */
const routes = [
  { path: "/trim", component: Trim },
  { path: "/concat", component: Concat },
];

/* ──────────────────────────────────────────────
   Navigation
────────────────────────────────────────────── */
function navigate(to: string) {
  if (to === path.value) return;
  history.pushState({}, "", to);
  path.value = to;
}

/* ──────────────────────────────────────────────
   Back / forward
────────────────────────────────────────────── */
onMounted(() => {
  window.addEventListener("popstate", () => {
    path.value = window.location.pathname;
  });
});

/* ──────────────────────────────────────────────
   Current component
────────────────────────────────────────────── */
const currentComponent = computed(() => {
  return routes.find((r) => r.path === path.value)?.component ?? null;
});
</script>

<template>
  <div v-if="path === '/'">
    <a href="/trim" @click.prevent="navigate('/trim')"> Trim Video </a>
        <a href="/concat" @click.prevent="navigate('/concat')"> Concat Video </a>

  </div>

  <main>
    <component :is="currentComponent" />
  </main>
</template>

<style scoped></style>
