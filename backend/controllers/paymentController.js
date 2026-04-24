const db = require('../config/db');

exports.createPayment = async (req, res) => {
  try {
    const { courseId, couponCode } = req.body;

    const [courseRows] = await db.query('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (courseRows.length === 0)
      return res.status(404).json({ message: 'Course not found' });

    let amount = parseFloat(courseRows[0].price);
    let couponId = null;

    if (couponCode) {
      const [couponRows] = await db.query(
        'SELECT * FROM coupons WHERE code = ? AND is_active = TRUE',
        [couponCode.toUpperCase()]
      );
      if (couponRows.length > 0) {
        const coupon = couponRows[0];
        couponId = coupon.id;
        if (coupon.discount_type === 'percentage') {
          amount -= (amount * coupon.discount_value) / 100;
        } else {
          amount -= coupon.discount_value;
        }
        amount = Math.max(0, amount);
        await db.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [coupon.id]);
      }
    }

    const [result] = await db.query(
      'INSERT INTO payments (user_id, course_id, amount, payment_status, payment_method, transaction_id, coupon_id) VALUES (?,?,?,?,?,?,?)',
      [req.user.id, courseId, amount, 'pending', 'demo', 'txn_' + Date.now(), couponId]
    );

    res.json({
      paymentId: result.insertId,
      finalAmount: amount
    });
  } catch (err) {
    console.log('Payment Error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.confirmPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;

    await db.query(
      'UPDATE payments SET payment_status = ? WHERE id = ? AND user_id = ?',
      ['completed', paymentId, req.user.id]
    );

    const [payRows] = await db.query('SELECT course_id FROM payments WHERE id = ?', [paymentId]);
    if (payRows.length > 0) {
      const courseId = payRows[0].course_id;
      const [existing] = await db.query(
        'SELECT id FROM enrollments WHERE user_id=? AND course_id=?',
        [req.user.id, courseId]
      );
      if (existing.length === 0) {
        await db.query(
          'INSERT INTO enrollments (user_id, course_id) VALUES (?,?)',
          [req.user.id, courseId]
        );
      }
    }

    res.json({ message: 'Payment confirmed and enrollment done' });
  } catch (err) {
    console.log('Confirm Error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, u.name as user_name, c.title as course_title
      FROM payments p
      JOIN users u ON p.user_id = u.id
      JOIN courses c ON p.course_id = c.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getMyPayments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.title as course_title
      FROM payments p
      JOIN courses c ON p.course_id = c.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `, [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};