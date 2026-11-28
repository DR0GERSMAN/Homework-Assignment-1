<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useDataStore } from '../stores/data';

const store = useDataStore();
const form = reactive({ studentId: '', courseId: '' });
const selectedCourse = ref('');

onMounted(async () => {
  try {
    await Promise.all([store.loadStudents(), store.loadCourses(), store.loadEnrollments()]);
  } catch (error) { store.setFeedback('error', error.message); }
});

async function enroll() {
  try {
    store.setFeedback('', '');
    await store.addEnrollment({ ...form });
    await store.loadEnrollments(selectedCourse.value);
    store.setFeedback('success', 'Student enrolled successfully.');
  } catch (error) { store.setFeedback('error', error.message); }
}

async function listCourse() {
  try {
    store.setFeedback('', '');
    await store.loadEnrollments(selectedCourse.value);
  } catch (error) { store.setFeedback('error', error.message); }
}
</script>

<template>
  <section class="page">
    <div class="page-heading"><div><p class="eyebrow">Registration</p><h1>Enrollments</h1></div></div>
    <div v-if="store.feedback.text" :class="['feedback', store.feedback.type]" role="status">{{ store.feedback.text }}</div>
    <div class="grid two-columns">
      <section class="card">
        <h2>Create Enrollment</h2>
        <form @submit.prevent="enroll">
          <label>Student
            <select v-model="form.studentId" required>
              <option value="" disabled>Select a student</option>
              <option v-for="student in store.students" :key="student._id" :value="student._id">{{ student.name }} ({{ student.studentId }})</option>
            </select>
          </label>
          <label>Course
            <select v-model="form.courseId" required>
              <option value="" disabled>Select a course</option>
              <option v-for="course in store.courses" :key="course._id" :value="course._id">{{ course.courseId }} - {{ course.name }}</option>
            </select>
          </label>
          <button class="primary" type="submit" :disabled="store.loading">Enroll Student</button>
        </form>
      </section>
      <section class="card">
        <h2>Students by Course</h2>
        <form class="search-form" @submit.prevent="listCourse">
          <label for="course-select">Course</label>
          <div>
            <select id="course-select" v-model="selectedCourse">
              <option value="">All courses</option>
              <option v-for="course in store.courses" :key="course._id" :value="course._id">{{ course.courseId }} - {{ course.name }}</option>
            </select>
            <button type="submit">View</button>
          </div>
        </form>
        <p v-if="store.loading" class="state">Loading enrollments...</p>
        <p v-else-if="store.enrollments.length === 0" class="state">No enrolled students found.</p>
        <div v-else class="table-wrap">
          <table><thead><tr><th>Student</th><th>Student ID</th><th>Course</th></tr></thead>
            <tbody><tr v-for="enrollment in store.enrollments" :key="enrollment._id">
              <td>{{ enrollment.student.name }}</td><td>{{ enrollment.student.studentId }}</td>
              <td>{{ enrollment.course.courseId }}</td>
            </tr></tbody>
          </table>
        </div>
      </section>
    </div>
  </section>
</template>
