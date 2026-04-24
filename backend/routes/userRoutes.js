const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser, changePassword } = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/', verifyToken, isAdmin, getAllUsers);
router.get('/:id', verifyToken, getUserById);
router.put('/:id', verifyToken, isAdmin, updateUser);
router.delete('/:id', verifyToken, isAdmin, deleteUser);
router.post('/change-password', verifyToken, changePassword);

module.exports = router;
