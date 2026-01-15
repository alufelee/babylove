/**
 * 记录管理控制器
 */
const { query, run } = require('../database/db');

/**
 * 获取记录列表（分页）
 */
async function getRecords(req, res) {
  try {
    const { page = 1, pageSize = 20, babyId, startDate, endDate } = req.query;

    const offset = (page - 1) * pageSize;
    let whereClause = 'WHERE 1=1';
    const params = [];

    if (babyId) {
      whereClause += ' AND dr.baby_id = ?';
      params.push(babyId);
    }

    if (startDate) {
      whereClause += ' AND dr.date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      whereClause += ' AND dr.date <= ?';
      params.push(endDate);
    }

    // 查询记录总数
    const countResult = await query(`
      SELECT COUNT(*) as total FROM daily_records dr ${whereClause}
    `, params);

    // 查询记录列表
    const records = await query(`
      SELECT
        dr.id,
        dr.baby_id as babyId,
        dr.date,
        b.name as babyName,
        dr.created_at as createdAt
      FROM daily_records dr
      LEFT JOIN babies b ON dr.baby_id = b.id
      ${whereClause}
      ORDER BY dr.date DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(pageSize), offset]);

    // 为每条记录获取详细信息
    const recordsWithDetails = await Promise.all(records.map(async (record) => {
      const feeding = await query('SELECT * FROM feeding_records WHERE record_id = ?', [record.id]);
      const diaper = await query('SELECT * FROM diaper_records WHERE record_id = ?', [record.id]);
      const sleep = await query('SELECT * FROM sleep_records WHERE record_id = ?', [record.id]);

      return {
        ...record,
        feeding,
        diaper,
        sleep
      };
    }));

    res.json({
      success: true,
      data: {
        list: recordsWithDetails,
        total: countResult[0].total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取记录列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 添加记录
 */
async function addRecord(req, res) {
  try {
    const { babyId, date, feeding = [], diaper = [], sleep = [] } = req.body;

    if (!babyId || !date) {
      return res.status(400).json({
        success: false,
        message: '缺少必填字段'
      });
    }

    // 生成记录ID
    const recordId = `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 创建每日记录
    await run(
      `INSERT INTO daily_records (id, baby_id, date) VALUES (?, ?, ?)`,
      [recordId, babyId, date]
    );

    // 添加喝奶记录
    for (const item of feeding) {
      const feedingId = `f_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await run(
        `INSERT INTO feeding_records (id, record_id, time, type, amount, duration, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [feedingId, recordId, item.time, item.type, item.amount || null, item.duration || null, item.notes || '']
      );
    }

    // 添加便便/小便记录
    for (const item of diaper) {
      const diaperId = `d_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await run(
        `INSERT INTO diaper_records (id, record_id, time, type, texture, color, amount, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [diaperId, recordId, item.time, item.type, item.texture || null, item.color || null, item.amount || null, item.notes || '']
      );
    }

    // 添加睡眠记录
    for (const item of sleep) {
      const sleepId = `s_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await run(
        `INSERT INTO sleep_records (id, record_id, start_time, end_time, duration, quality, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [sleepId, recordId, item.startTime, item.endTime, item.duration, item.quality || null, item.notes || '']
      );
    }

    res.json({
      success: true,
      message: '添加成功',
      data: { recordId }
    });
  } catch (error) {
    console.error('添加记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 删除记录
 */
async function deleteRecord(req, res) {
  try {
    const { id } = req.params;

    // 检查记录是否存在
    const existing = await query('SELECT * FROM daily_records WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: '记录不存在'
      });
    }

    // 删除记录（级联删除关联的喝奶、便便、睡眠记录）
    await run('DELETE FROM daily_records WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

module.exports = {
  getRecords,
  addRecord,
  deleteRecord
};
