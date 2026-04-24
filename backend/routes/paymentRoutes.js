const express = require('express');
const router = express.Router();
const { createPayment, confirmPayment, getAllPayments, getMyPayments } = require('../controllers/paymentController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.post('/create', verifyToken, createPayment);
router.post('/confirm', verifyToken, confirmPayment);
router.get('/all', verifyToken, isAdmin, getAllPayments);
router.get('/my', verifyToken, getMyPayments);

module.exports = router;
