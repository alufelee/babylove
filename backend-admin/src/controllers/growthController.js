/**
 * 生长数据控制器
 */
const { query, run } = require('../database/db');

/**
 * 获取生长记录列表
 */
async function getGrowthRecords(req, res) {
  try {
    const { babyId } = req.params;

    const records = await query(`
      SELECT
        id,
        baby_id as babyId,
        record_date as recordDate,
        height,
        weight,
        head_circumference as headCircumference,
        age_in_months as ageInMonths,
        corrected_age_in_months as correctedAgeInMonths,
        created_at as createdAt
      FROM growth_records
      WHERE baby_id = ?
      ORDER BY record_date ASC
    `, [babyId]);

    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('获取生长记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 添加生长记录
 */
async function addGrowthRecord(req, res) {
  try {
    const { babyId, recordDate, height, weight, headCircumference, ageInMonths, correctedAgeInMonths } = req.body;

    if (!babyId || !recordDate || !height || !weight || !ageInMonths) {
      return res.status(400).json({
        success: false,
        message: '缺少必填字段'
      });
    }

    const id = `growth_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await run(
      `INSERT INTO growth_records
       (id, baby_id, record_date, height, weight, head_circumference, age_in_months, corrected_age_in_months)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, babyId, recordDate, height, weight, headCircumference || null, ageInMonths, correctedAgeInMonths || null]
    );

    res.json({
      success: true,
      message: '添加成功',
      data: { id }
    });
  } catch (error) {
    console.error('添加生长记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 更新生长记录
 */
async function updateGrowthRecord(req, res) {
  try {
    const { id } = req.params;
    const { recordDate, height, weight, headCircumference, ageInMonths, correctedAgeInMonths } = req.body;

    const updates = [];
    const values = [];

    if (recordDate !== undefined) {
      updates.push('record_date = ?');
      values.push(recordDate);
    }
    if (height !== undefined) {
      updates.push('height = ?');
      values.push(height);
    }
    if (weight !== undefined) {
      updates.push('weight = ?');
      values.push(weight);
    }
    if (headCircumference !== undefined) {
      updates.push('head_circumference = ?');
      values.push(headCircumference);
    }
    if (ageInMonths !== undefined) {
      updates.push('age_in_months = ?');
      values.push(ageInMonths);
    }
    if (correctedAgeInMonths !== undefined) {
      updates.push('corrected_age_in_months = ?');
      values.push(correctedAgeInMonths);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的字段'
      });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await run(
      `UPDATE growth_records SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error('更新生长记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 删除生长记录
 */
async function deleteGrowthRecord(req, res) {
  try {
    const { id } = req.params;

    await run('DELETE FROM growth_records WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除生长记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

module.exports = {
  getGrowthRecords,
  addGrowthRecord,
  updateGrowthRecord,
  deleteGrowthRecord
};
