/**
 * 小程序专用 - 每日记录控制器
 * 使用 family_id 进行数据隔离
 */
const db = require('../../database/db');

/**
 * 获取每日记录列表
 */
async function getRecords(req, res) {
  try {
    const { family_id, baby_id, start_date, end_date, page = 1, pageSize = 20 } = req.query;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    let query = `
      SELECT dr.*, b.name as baby_name
      FROM daily_records dr
      JOIN babies b ON dr.baby_id = b.id
      WHERE b.family_id = ?
    `;
    const params = [family_id];

    if (baby_id) {
      query += ' AND dr.baby_id = ?';
      params.push(baby_id);
    }

    if (start_date && end_date) {
      query += ' AND dr.record_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' ORDER BY dr.record_date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

    const records = await db.query(query, params);

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM daily_records dr JOIN babies b ON dr.baby_id = b.id WHERE b.family_id = ?';
    const countParams = [family_id];

    if (baby_id) {
      countQuery += ' AND dr.baby_id = ?';
      countParams.push(baby_id);
    }

    if (start_date && end_date) {
      countQuery += ' AND dr.record_date BETWEEN ? AND ?';
      countParams.push(start_date, end_date);
    }

    const countResult = await db.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        records,
        total
      }
    });
  } catch (error) {
    console.error('获取记录列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取记录列表失败'
    });
  }
}

/**
 * 获取指定日期的记录
 */
async function getRecordByDate(req, res) {
  try {
    const { baby_id, date } = req.query;
    const { family_id } = req.query;

    if (!family_id || !baby_id || !date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    const records = await db.query(
      `SELECT dr.*, b.name as baby_name
       FROM daily_records dr
       JOIN babies b ON dr.baby_id = b.id
       WHERE dr.baby_id = ? AND dr.record_date = ? AND b.family_id = ?`,
      [baby_id, date, family_id]
    );

    if (records.length === 0) {
      return res.json({
        success: true,
        data: null
      });
    }

    const record = records[0];

    // 获取关联的喂养记录
    const feedingRecords = await db.query(
      'SELECT * FROM feeding_records WHERE daily_record_id = ?',
      [record.id]
    );

    // 获取关联的尿布记录
    const diaperRecords = await db.query(
      'SELECT * FROM diaper_records WHERE daily_record_id = ?',
      [record.id]
    );

    // 获取关联的睡眠记录
    const sleepRecords = await db.query(
      'SELECT * FROM sleep_records WHERE daily_record_id = ?',
      [record.id]
    );

    res.json({
      success: true,
      data: {
        ...record,
        feeding_records: feedingRecords,
        diaper_records: diaperRecords,
        sleep_records: sleepRecords
      }
    });
  } catch (error) {
    console.error('获取记录详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取记录详情失败'
    });
  }
}

/**
 * 添加每日记录
 */
async function addRecord(req, res) {
  try {
    const { family_id, baby_id, record_date, feeding_count, diaper_count, sleep_duration, sleep_count, notes } = req.body;

    if (!family_id || !baby_id || !record_date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    // 检查该日期是否已有记录
    const existing = await db.query(
      `SELECT dr.id FROM daily_records dr
       JOIN babies b ON dr.baby_id = b.id
       WHERE dr.baby_id = ? AND dr.record_date = ? AND b.family_id = ?`,
      [baby_id, record_date, family_id]
    );

    let recordId;

    if (existing.length > 0) {
      // 更新现有记录
      recordId = existing[0].id;
      await db.run(
        `UPDATE daily_records
         SET feeding_count = COALESCE(?, feeding_count),
             diaper_count = COALESCE(?, diaper_count),
             sleep_duration = COALESCE(?, sleep_duration),
             sleep_count = COALESCE(?, sleep_count),
             notes = COALESCE(?, notes)
         WHERE id = ?`,
        [feeding_count, diaper_count, sleep_duration, sleep_count, notes, recordId]
      );
    } else {
      // 创建新记录
      const result = await db.run(
        `INSERT INTO daily_records (baby_id, record_date, feeding_count, diaper_count, sleep_duration, sleep_count, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [baby_id, record_date, feeding_count || 0, diaper_count || 0, sleep_duration || 0, sleep_count || 0, notes || null]
      );
      recordId = result.lastID;
    }

    res.json({
      success: true,
      data: { id: recordId }
    });
  } catch (error) {
    console.error('添加记录失败:', error);
    res.status(500).json({
      success: false,
      message: '添加记录失败'
    });
  }
}

/**
 * 添加喂养记录
 */
async function addFeeding(req, res) {
  try {
    const { family_id, baby_id, record_date, type, amount, duration, time } = req.body;

    if (!family_id || !baby_id || !record_date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    // 获取或创建每日记录
    let dailyRecordId = await getOrCreateDailyRecord(family_id, baby_id, record_date);

    // 添加喂养记录
    const result = await db.run(
      `INSERT INTO feeding_records (daily_record_id, type, amount, duration, time)
       VALUES (?, ?, ?, ?, ?)`,
      [dailyRecordId, type, amount || null, duration || null, time || null]
    );

    // 更新喂养次数
    await db.run(
      `UPDATE daily_records SET feeding_count = feeding_count + 1 WHERE id = ?`,
      [dailyRecordId]
    );

    res.json({
      success: true,
      data: { id: result.lastID }
    });
  } catch (error) {
    console.error('添加喂养记录失败:', error);
    res.status(500).json({
      success: false,
      message: '添加喂养记录失败'
    });
  }
}

/**
 * 添加尿布记录
 */
async function addDiaper(req, res) {
  try {
    const { family_id, baby_id, record_date, type, time } = req.body;

    if (!family_id || !baby_id || !record_date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    // 获取或创建每日记录
    let dailyRecordId = await getOrCreateDailyRecord(family_id, baby_id, record_date);

    // 添加尿布记录
    const result = await db.run(
      `INSERT INTO diaper_records (daily_record_id, type, time)
       VALUES (?, ?, ?)`,
      [dailyRecordId, type, time || null]
    );

    // 更新尿布次数
    await db.run(
      `UPDATE daily_records SET diaper_count = diaper_count + 1 WHERE id = ?`,
      [dailyRecordId]
    );

    res.json({
      success: true,
      data: { id: result.lastID }
    });
  } catch (error) {
    console.error('添加尿布记录失败:', error);
    res.status(500).json({
      success: false,
      message: '添加尿布记录失败'
    });
  }
}

/**
 * 添加睡眠记录
 */
async function addSleep(req, res) {
  try {
    const { family_id, baby_id, record_date, start_time, end_time, duration, type } = req.body;

    if (!family_id || !baby_id || !record_date || !start_time || !end_time || !duration) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    // 获取或创建每日记录
    let dailyRecordId = await getOrCreateDailyRecord(family_id, baby_id, record_date);

    // 添加睡眠记录
    const result = await db.run(
      `INSERT INTO sleep_records (daily_record_id, start_time, end_time, duration, type)
       VALUES (?, ?, ?, ?, ?)`,
      [dailyRecordId, start_time, end_time, duration, type || 'day']
    );

    // 更新睡眠统计
    const sleepResult = await db.query(
      `SELECT SUM(duration) as total_duration, COUNT(*) as total_count
       FROM sleep_records WHERE daily_record_id = ?`,
      [dailyRecordId]
    );

    await db.run(
      `UPDATE daily_records
       SET sleep_duration = ?, sleep_count = ?
       WHERE id = ?`,
      [sleepResult[0].total_duration, sleepResult[0].total_count, dailyRecordId]
    );

    res.json({
      success: true,
      data: { id: result.lastID }
    });
  } catch (error) {
    console.error('添加睡眠记录失败:', error);
    res.status(500).json({
      success: false,
      message: '添加睡眠记录失败'
    });
  }
}

/**
 * 获取今日统计
 */
async function getTodaySummary(req, res) {
  try {
    const { family_id, baby_id, date } = req.query;

    if (!family_id || !baby_id || !date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    const records = await db.query(
      `SELECT dr.*, b.name as baby_name
       FROM daily_records dr
       JOIN babies b ON dr.baby_id = b.id
       WHERE dr.baby_id = ? AND dr.record_date = ? AND b.family_id = ?`,
      [baby_id, date, family_id]
    );

    if (records.length === 0) {
      return res.json({
        success: true,
        data: {
          feeding_count: 0,
          sleep_duration: 0,
          sleep_count: 0,
          diaper_count: 0,
          diaper_poop_count: 0,
          diaper_pee_count: 0
        }
      });
    }

    const record = records[0];

    // 获取尿布记录详情
    const diaperRecords = await db.query(
      'SELECT * FROM diaper_records WHERE daily_record_id = ?',
      [record.id]
    );

    const diaperPoopCount = diaperRecords.filter(d => d.type === 'poop').length;
    const diaperPeeCount = diaperRecords.filter(d => d.type === 'pee').length;

    res.json({
      success: true,
      data: {
        feeding_count: record.feeding_count || 0,
        sleep_duration: record.sleep_duration || 0,
        sleep_count: record.sleep_count || 0,
        diaper_count: record.diaper_count || 0,
        diaper_poop_count: diaperPoopCount,
        diaper_pee_count: diaperPeeCount
      }
    });
  } catch (error) {
    console.error('获取今日统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取今日统计失败'
    });
  }
}

// 辅助函数：获取或创建每日记录
async function getOrCreateDailyRecord(familyId, babyId, recordDate) {
  const existing = await db.query(
    `SELECT dr.id FROM daily_records dr
     JOIN babies b ON dr.baby_id = b.id
     WHERE dr.baby_id = ? AND dr.record_date = ? AND b.family_id = ?`,
    [babyId, recordDate, familyId]
  );

  if (existing.length > 0) {
    return existing[0].id;
  }

  const result = await db.run(
    `INSERT INTO daily_records (baby_id, record_date, feeding_count, diaper_count, sleep_duration, sleep_count)
     VALUES (?, ?, 0, 0, 0, 0)`,
    [babyId, recordDate]
  );

  return result.lastID;
}

module.exports = {
  getRecords,
  getRecordByDate,
  addRecord,
  addFeeding,
  addDiaper,
  addSleep,
  getTodaySummary
};
