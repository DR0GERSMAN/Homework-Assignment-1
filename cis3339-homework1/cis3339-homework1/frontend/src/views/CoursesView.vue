<script setup>
import { onMounted, reactive } from 'vue';
import { useDataStore } from '../stores/data';

const store = useDataStore();
const form = reactive({ courseId: '', name: '' });

onMounted(async () => {
  try { await store.loadCourses(); } catch (error) { store.setFeedback('error', error.message); }
});

async function run(action, successMessage) {
  try {
    store.setFeedback('', '');
    await action();
    store.setFeedback('success', successMessage);
  } catch (error) { store.setFeedback('error', error.message); }
}

function submitCourse() {
  return run(async () => {
    await store.addCourse({ ...form });
    Object.assign(form, { courseId: '', name: '' });
  }, 'Course added successfully.');
}

function deleteCourse(course) {
  if (!window.confirm(`Delete ${course.courseId}? All of its enrollments will also be removed.`)) return;
  return run(() => store.deleteCourse(course._id), 'Course deleted successfully.');
}
</script>

<template>
  <section class="page">
    <div class="page-heading"><div><p class="eyebrow">Catalog</p><h1>Courses</h1></div></div>
    <div v-if="store.feedback.text" :class="['feedback', store.feedback.type]" role="status">{{ store.feedback.text }}</div>
    <div class="grid two-columns">
      <section class="card">
        <h2>Add Course</h2>
        <form @submit.prevent="submitCourse">
          <label>Course ID<input v-model="form.courseId" required placeholder="CIS 3339" /></label>
          <label>Course Name<input v-model="form.name" required placeholder="Enterprise Applications Development" /></label>
          <button class="primary" type="submit" :disabled="store.loading">Add Course</button>
        </form>
      </section>
      <section class="card">
        <h2>Course List</h2>
        <p v-if="store.loading" class="state">Loading courses...</p>
        <p v-else-if="store.courses.length === 0" class="state">No courses have been added.</p>
        <div v-else class="table-wrap">
          <table><thead><tr><th>Course ID</th><th>Name</th><th><span class="sr-only">Action</span></th></tr></thead>
            <tbody><tr v-for="course in store.courses" :key="course._id">
              <td><strong>{{ course.courseId }}</strong></td><td>{{ course.name }}</td>
              <td><button class="danger" type="button" @click="deleteCourse(course)">Delete</button></td>
            </tr></tbody>
          </table>
        </div>
      </section>
    </div>
  </section>
</template>
