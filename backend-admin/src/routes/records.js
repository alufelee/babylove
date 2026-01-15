/**
 * 记录路由
 */
const express = require('express');
const router = express.Router();
const recordController = require('../controllers/recordController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, recordController.getRecords);
router.post('/', authenticateToken, recordController.addRecord);
router.delete('/:id', authenticateToken, recordController.deleteRecord);

module.exports = router;
