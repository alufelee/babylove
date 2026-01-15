/**
 * 小程序专用 - 每日记录路由
 */
const express = require('express');
const router = express.Router();
const recordController = require('../../controllers/mp/recordController');

// 获取记录列表
router.get('/', recordController.getRecords);

// 获取指定日期的记录
router.get('/by-date', recordController.getRecordByDate);

// 添加每日记录
router.post('/', recordController.addRecord);

// 添加喂养记录
router.post('/feeding', recordController.addFeeding);

// 添加尿布记录
router.post('/diaper', recordController.addDiaper);

// 添加睡眠记录
router.post('/sleep', recordController.addSleep);

// 获取今日统计
router.get('/today-summary', recordController.getTodaySummary);

module.exports = router;
