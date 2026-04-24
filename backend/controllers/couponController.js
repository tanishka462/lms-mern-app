const db = require('../config/db');

exports.createCoupon = async (req, res) => {
  try {
    const { code, discount_type, discount_value, min_amount, max_uses, expiry_date } = req.body;
    const [existing] = await db.query('SELECT id FROM coupons WHERE code = ?', [code]);
    if (existing.length > 0)
      return res.status(409).json({ message: 'Coupon code already exists' });

    await db.query(
      'INSERT INTO coupons (code, discount_type, discount_value, min_amount, max_uses, expiry_date) VALUES (?,?,?,?,?,?)',
      [code.toUpperCase(), discount_type, discount_value, min_amount, max_uses, expiry_date]
    );
    res.status(201).json({ message: 'Coupon created successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllCoupons = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.validateCoupon = async (req, res) => {
  try {
    const { code, amount } = req.body;
    const [rows] = await db.query(
      'SELECT * FROM coupons WHERE code = ? AND is_active = TRUE',
      [code.toUpperCase()]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'Invalid or expired coupon' });

    const coupon = rows[0];
    if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date())
      return res.status(400).json({ message: 'Coupon has expired' });

    if (coupon.used_count >= coupon.max_uses)
      return res.status(400).json({ message: 'Coupon usage limit reached' });

    if (amount < coupon.min_amount)
      return res.status(400).json({ message: `Minimum amount Rs.${coupon.min_amount} required` });

    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (amount * coupon.discount_value) / 100;
    } else {
      discountAmount = coupon.discount_value;
    }

    res.json({
      valid: true,
      coupon,
      discountAmount: Math.min(discountAmount, amount),
      finalAmount: Math.max(0, amount - discountAmount)
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const { discount_type, discount_value, min_amount, max_uses, expiry_date, is_active } = req.body;
    await db.query(
      'UPDATE coupons SET discount_type=?, discount_value=?, min_amount=?, max_uses=?, expiry_date=?, is_active=? WHERE id=?',
      [discount_type, discount_value, min_amount, max_uses, expiry_date, is_active, req.params.id]
    );
    res.json({ message: 'Coupon updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    await db.query('DELETE FROM coupons WHERE id = ?', [req.params.id]);
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
