/**
 * 宝宝管理路由
 */
const express = require('express');
const router = express.Router();
const babyController = require('../controllers/babyController');
const { authenticateToken } = require('../middleware/auth');

// 获取所有宝宝（需要认证）
router.get('/', authenticateToken, babyController.getBabies);

// 获取单个宝宝详情（需要认证）
router.get('/:id', authenticateToken, babyController.getBabyById);

// 添加宝宝（需要认证）
router.post('/', authenticateToken, babyController.addBaby);

// 更新宝宝信息（需要认证）
router.put('/:id', authenticateToken, babyController.updateBaby);

// 删除宝宝（需要认证）
router.delete('/:id', authenticateToken, babyController.deleteBaby);

module.exports = router;
