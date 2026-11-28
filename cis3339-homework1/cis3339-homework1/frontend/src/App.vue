<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <header class="app-header">
    <div class="brand">
      <span class="brand-mark">SM</span>
      <span>Student Management</span>
    </div>
    <nav aria-label="Main navigation">
      <RouterLink to="/students">Students</RouterLink>
      <RouterLink to="/courses">Courses</RouterLink>
      <RouterLink to="/enrollments">Enrollments</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>
