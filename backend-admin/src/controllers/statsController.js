/**
 * 统计数据控制器
 */
const { query } = require('../database/db');

/**
 * 获取仪表盘统计数据
 */
async function getDashboardStats(req, res) {
  try {
    // 宝宝总数
    const babyCount = await query('SELECT COUNT(*) as count FROM babies');

    // 记录总数
    const recordCount = await query('SELECT COUNT(*) as count FROM daily_records');

    // 生长记录总数
    const growthCount = await query('SELECT COUNT(*) as count FROM growth_records');

    // 今日记录数
    const todayRecordCount = await query(`
      SELECT COUNT(*) as count
      FROM daily_records
      WHERE date = DATE('now')
    `);

    // 本周记录数
    const weekRecordCount = await query(`
      SELECT COUNT(*) as count
      FROM daily_records
      WHERE date >= DATE('now', '-7 days')
    `);

    // 最新宝宝
    const latestBabies = await query(`
      SELECT id, name, birth_date as birthDate
      FROM babies
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // 最近记录
    const recentRecords = await query(`
      SELECT
        dr.id,
        dr.date,
        dr.baby_id as babyId,
        b.name as babyName
      FROM daily_records dr
      LEFT JOIN babies b ON dr.baby_id = b.id
      ORDER BY dr.created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: {
        babyCount: babyCount[0].count,
        recordCount: recordCount[0].count,
        growthCount: growthCount[0].count,
        todayRecordCount: todayRecordCount[0].count,
        weekRecordCount: weekRecordCount[0].count,
        latestBabies,
        recentRecords
      }
    });
  } catch (error) {
    console.error('获取统计数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 获取记录统计（按日期）
 */
async function getRecordStats(req, res) {
  try {
    const { babyId, days = 30 } = req.query;

    const startDate = `DATE('now', '-${days} days')`;

    const stats = await query(`
      SELECT
        date,
        COUNT(*) as count,
        SUM(CASE WHEN (SELECT COUNT(*) FROM feeding_records WHERE record_id = dr.id) > 0 THEN 1 ELSE 0 END) as feedingCount,
        SUM(CASE WHEN (SELECT COUNT(*) FROM sleep_records WHERE record_id = dr.id) > 0 THEN 1 ELSE 0 END) as sleepCount
      FROM daily_records dr
      WHERE dr.date >= ${startDate}
        ${babyId ? `AND dr.baby_id = '${babyId}'` : ''}
      GROUP BY date
      ORDER BY date DESC
    `);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取记录统计错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

module.exports = {
  getDashboardStats,
  getRecordStats
};
