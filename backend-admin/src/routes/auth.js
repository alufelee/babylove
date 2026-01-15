/**
 * 认证路由
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// 管理员登录
router.post('/login', authController.login);

// 修改密码（需要认证）
router.post('/change-password', authenticateToken, authController.changePassword);

// 获取当前管理员信息（需要认证）
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;
