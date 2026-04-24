const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  createCourse, getAllCourses, getCourseById,
  updateCourse, deleteCourse, enrollCourse, getMyCourses
} = require('../controllers/courseController');
const { verifyToken, isInstructor } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.get('/', getAllCourses);
router.get('/my-courses', verifyToken, getMyCourses);
router.get('/:id', getCourseById);
router.post('/', verifyToken, isInstructor, upload.single('thumbnail'), createCourse);
router.put('/:id', verifyToken, isInstructor, updateCourse);
router.delete('/:id', verifyToken, isInstructor, deleteCourse);
router.post('/enroll', verifyToken, enrollCourse);

module.exports = router;
