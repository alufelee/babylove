/**
 * 小程序专用 - 成长数据路由
 */
const express = require('express');
const router = express.Router();
const growthController = require('../../controllers/mp/growthController');

// 获取成长记录列表
router.get('/', growthController.getGrowthRecords);

// 获取最新成长记录
router.get('/latest', growthController.getLatestGrowth);

// 添加成长记录
router.post('/', growthController.addGrowth);

// 更新成长记录
router.put('/:id', growthController.updateGrowth);

// 删除成长记录
router.delete('/:id', growthController.deleteGrowth);

module.exports = router;
