const express = require('express');
const router = express.Router();
const { createCoupon, getAllCoupons, validateCoupon, updateCoupon, deleteCoupon } = require('../controllers/couponController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/', verifyToken, isAdmin, getAllCoupons);
router.post('/', verifyToken, isAdmin, createCoupon);
router.post('/validate', verifyToken, validateCoupon);
router.put('/:id', verifyToken, isAdmin, updateCoupon);
router.delete('/:id', verifyToken, isAdmin, deleteCoupon);

module.exports = router;
