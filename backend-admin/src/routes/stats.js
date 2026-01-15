/**
 * 统计路由
 */
const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { authenticateToken } = require('../middleware/auth');

router.get('/dashboard', authenticateToken, statsController.getDashboardStats);
router.get('/records', authenticateToken, statsController.getRecordStats);

module.exports = router;
