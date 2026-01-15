/**
 * 小程序专用 - 宝宝管理路由
 */
const express = require('express');
const router = express.Router();
const babyController = require('../../controllers/mp/babyController');

// 获取家庭的所有宝宝
router.get('/', babyController.getFamilyBabies);

// 获取单个宝宝详情
router.get('/:id', babyController.getBabyById);

// 添加宝宝
router.post('/', babyController.addBaby);

// 更新宝宝信息
router.put('/:id', babyController.updateBaby);

// 删除宝宝
router.delete('/:id', babyController.deleteBaby);

module.exports = router;
