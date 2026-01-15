/**
 * 生长数据路由
 */
const express = require('express');
const router = express.Router();
const growthController = require('../controllers/growthController');
const { authenticateToken } = require('../middleware/auth');

router.get('/:babyId', authenticateToken, growthController.getGrowthRecords);
router.post('/', authenticateToken, growthController.addGrowthRecord);
router.put('/:id', authenticateToken, growthController.updateGrowthRecord);
router.delete('/:id', authenticateToken, growthController.deleteGrowthRecord);

module.exports = router;
