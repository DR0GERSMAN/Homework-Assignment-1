import { defineStore } from 'pinia';
import { ref } from 'vue';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

export const useDataStore = defineStore('data', () => {
  const students = ref([]);
  const courses = ref([]);
  const enrollments = ref([]);
  const loading = ref(false);
  const feedback = ref({ type: '', text: '' });

  function setFeedback(type, text) {
    feedback.value = { type, text };
  }

  async function loadStudents(search = '') {
    loading.value = true;
    try {
      const suffix = search ? `?search=${encodeURIComponent(search)}` : '';
      students.value = await request(`/api/students${suffix}`);
    } finally { loading.value = false; }
  }

  async function addStudent(student) {
    await request('/api/students', { method: 'POST', body: JSON.stringify(student) });
    await loadStudents();
  }

  async function deleteStudent(id) {
    await request(`/api/students/${id}`, { method: 'DELETE' });
    await loadStudents();
  }

  async function loadCourses() {
    loading.value = true;
    try { courses.value = await request('/api/courses'); }
    finally { loading.value = false; }
  }

  async function addCourse(course) {
    await request('/api/courses', { method: 'POST', body: JSON.stringify(course) });
    await loadCourses();
  }

  async function deleteCourse(id) {
    await request(`/api/courses/${id}`, { method: 'DELETE' });
    await loadCourses();
  }

  async function loadEnrollments(courseId = '') {
    loading.value = true;
    try {
      const suffix = courseId ? `?courseId=${encodeURIComponent(courseId)}` : '';
      enrollments.value = await request(`/api/enrollments${suffix}`);
    } finally { loading.value = false; }
  }

  async function addEnrollment(enrollment) {
    await request('/api/enrollments', { method: 'POST', body: JSON.stringify(enrollment) });
  }

  return {
    students, courses, enrollments, loading, feedback,
    setFeedback, loadStudents, addStudent, deleteStudent,
    loadCourses, addCourse, deleteCourse, loadEnrollments, addEnrollment
  };
});
