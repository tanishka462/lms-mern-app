const db = require('../config/db');

exports.createCourse = async (req, res) => {
  try {
    const { title, description, price, category, level } = req.body;
    const thumbnail = req.file ? req.file.filename : null;
    const [result] = await db.query(
      'INSERT INTO courses (title, description, price, category, level, thumbnail, instructor_id) VALUES (?,?,?,?,?,?,?)',
      [title, description, price, category, level, thumbnail, req.user.id]
    );
    res.status(201).json({ message: 'Course created', courseId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllCourses = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, u.name as instructor_name 
      FROM courses c 
      LEFT JOIN users u ON c.instructor_id = u.id 
      ORDER BY c.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT c.*, u.name as instructor_name FROM courses c LEFT JOIN users u ON c.instructor_id = u.id WHERE c.id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Course not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const { title, description, price, category, level, is_published } = req.body;
    await db.query(
      'UPDATE courses SET title=?, description=?, price=?, category=?, level=?, is_published=? WHERE id=?',
      [title, description, price, category, level, is_published, req.params.id]
    );
    res.json({ message: 'Course updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    await db.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const [existing] = await db.query(
      'SELECT id FROM enrollments WHERE user_id=? AND course_id=?',
      [req.user.id, courseId]
    );
    if (existing.length > 0)
      return res.status(409).json({ message: 'Already enrolled' });

    await db.query('INSERT INTO enrollments (user_id, course_id) VALUES (?,?)', [req.user.id, courseId]);
    res.status(201).json({ message: 'Enrolled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getMyCourses = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, u.name as instructor_name, e.enrolled_at
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN users u ON c.instructor_id = u.id
      WHERE e.user_id = ?
    `, [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
