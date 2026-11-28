<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useDataStore } from '../stores/data';

const store = useDataStore();
const search = ref('');
const form = reactive({ name: '', studentId: '', phone: '', zip: '' });

onMounted(async () => {
  try { await store.loadStudents(); } catch (error) { store.setFeedback('error', error.message); }
});

async function run(action, successMessage) {
  try {
    store.setFeedback('', '');
    await action();
    store.setFeedback('success', successMessage);
  } catch (error) { store.setFeedback('error', error.message); }
}

function submitStudent() {
  return run(async () => {
    await store.addStudent({ ...form });
    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' });
  }, 'Student added successfully.');
}

function searchStudents() {
  return run(() => store.loadStudents(search.value), 'Search complete.');
}

function deleteStudent(student) {
  if (!window.confirm(`Delete ${student.name}?`)) return;
  return run(() => store.deleteStudent(student._id), 'Student deleted successfully.');
}
</script>

<template>
  <section class="page">
    <div class="page-heading">
      <div><p class="eyebrow">Directory</p><h1>Students</h1></div>
    </div>
    <div v-if="store.feedback.text" :class="['feedback', store.feedback.type]" role="status">{{ store.feedback.text }}</div>

    <div class="grid two-columns">
      <section class="card">
        <h2>Add Student</h2>
        <form @submit.prevent="submitStudent">
          <label>Name<input v-model="form.name" required /></label>
          <label>Student ID<input v-model="form.studentId" required /></label>
          <label>Phone Number<input v-model="form.phone" required /></label>
          <label>ZIP Code<input v-model="form.zip" required /></label>
          <button class="primary" type="submit" :disabled="store.loading">Add Student</button>
        </form>
      </section>

      <section class="card">
        <h2>Find Student</h2>
        <form class="search-form" @submit.prevent="searchStudents">
          <label for="student-search">Student name</label>
          <div><input id="student-search" v-model="search" placeholder="Search by name" /><button type="submit">Search</button></div>
        </form>
        <p v-if="store.loading" class="state">Loading students...</p>
        <p v-else-if="store.students.length === 0" class="state">No students found.</p>
        <div v-else class="table-wrap">
          <table><thead><tr><th>Name</th><th>ID</th><th>Phone</th><th>ZIP</th><th><span class="sr-only">Action</span></th></tr></thead>
            <tbody><tr v-for="student in store.students" :key="student._id">
              <td>{{ student.name }}</td><td>{{ student.studentId }}</td><td>{{ student.phone }}</td><td>{{ student.zip }}</td>
              <td><button class="danger" type="button" @click="deleteStudent(student)">Delete</button></td>
            </tr></tbody>
          </table>
        </div>
      </section>
    </div>
  </section>
</template>
