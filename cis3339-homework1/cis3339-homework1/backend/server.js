const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true, unique: true },
  phone: { type: String, required: true, trim: true },
  zip: { type: String, required: true, trim: true }
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true }
}, { timestamps: true });

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
}, { timestamps: true });
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

function sendError(res, error) {
  if (error.code === 11000) {
    return res.status(409).json({ error: 'A duplicate record already exists.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(error.errors).map((item) => item.message).join(' ') });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid record identifier.' });
  }
  console.error(error);
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
}

app.get('/api/students', async (req, res) => {
  try {
    const query = {};
    if (req.query.search) {
      query.name = { $regex: req.query.search, $options: 'i' };
    }
    res.json(await Student.find(query).sort({ name: 1 }));
  } catch (error) { sendError(res, error); }
});

app.post('/api/students', async (req, res) => {
  try {
    const { name, studentId, id, phone, zip } = req.body;
    const student = await Student.create({ name, studentId: studentId || id, phone, zip });
    res.status(201).json(student);
  } catch (error) { sendError(res, error); }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    await Enrollment.deleteMany({ student: student._id });
    res.json({ message: 'Student deleted successfully.', student });
  } catch (error) { sendError(res, error); }
});

app.get('/api/courses', async (_req, res) => {
  try { res.json(await Course.find().sort({ courseId: 1 })); }
  catch (error) { sendError(res, error); }
});

app.post('/api/courses', async (req, res) => {
  try {
    const course = await Course.create({ courseId: req.body.courseId, name: req.body.name });
    res.status(201).json(course);
  } catch (error) { sendError(res, error); }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    await Enrollment.deleteMany({ course: course._id });
    res.json({ message: 'Course deleted successfully.', course });
  } catch (error) { sendError(res, error); }
});

app.post('/api/enrollments', async (req, res) => {
  try {
    const { studentId, courseId } = req.body;
    if (!await Student.exists({ _id: studentId })) return res.status(404).json({ error: 'Student not found.' });
    if (!await Course.exists({ _id: courseId })) return res.status(404).json({ error: 'Course not found.' });
    const enrollment = await Enrollment.create({ student: studentId, course: courseId });
    await enrollment.populate([
      { path: 'student', select: 'name studentId phone zip' },
      { path: 'course', select: 'courseId name' }
    ]);
    res.status(201).json(enrollment);
  } catch (error) { sendError(res, error); }
});

app.get('/api/enrollments', async (req, res) => {
  try {
    const query = {};
    if (req.query.courseId) query.course = req.query.courseId;
    const enrollments = await Enrollment.find(query)
      .populate('student', 'name studentId phone zip')
      .populate('course', 'courseId name')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (error) { sendError(res, error); }
});

// Compatibility endpoints for the original starter frontend.
app.post('/find-student', async (req, res) => {
  try {
    const student = await Student.findOne({ name: { $regex: `^${req.body.name}$`, $options: 'i' } });
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    res.json({ ...student.toObject(), id: student.studentId, zip: student.zip });
  } catch (error) { sendError(res, error); }
});

app.post('/add-student', async (req, res) => {
  try {
    const student = await Student.create({
      name: req.body.name,
      studentId: req.body.studentId || req.body.id,
      phone: req.body.phone,
      zip: req.body.zip
    });
    res.status(201).json({ message: 'Student added successfully', student });
  } catch (error) { sendError(res, error); }
});

app.post('/delete-student', async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({ name: { $regex: `^${req.body.name}$`, $options: 'i' } });
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    await Enrollment.deleteMany({ student: student._id });
    res.json({ message: 'Student deleted successfully', student });
  } catch (error) { sendError(res, error); }
});

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));
app.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts('html')) {
    return res.sendFile(path.join(frontendDist, 'index.html'));
  }
  next();
});

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';

mongoose.connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Application available at http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  });
