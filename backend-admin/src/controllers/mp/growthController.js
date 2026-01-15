/**
 * 小程序专用 - 成长数据控制器
 * 使用 family_id 进行数据隔离
 */
const db = require('../../database/db');

/**
 * 获取成长记录列表
 */
async function getGrowthRecords(req, res) {
  try {
    const { family_id, baby_id, page = 1, pageSize = 50 } = req.query;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    let query = `
      SELECT gr.*, b.name as baby_name
      FROM growth_records gr
      JOIN babies b ON gr.baby_id = b.id
      WHERE b.family_id = ?
    `;
    const params = [family_id];

    if (baby_id) {
      query += ' AND gr.baby_id = ?';
      params.push(baby_id);
    }

    query += ' ORDER BY gr.record_date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

    const records = await db.query(query, params);

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM growth_records gr JOIN babies b ON gr.baby_id = b.id WHERE b.family_id = ?';
    const countParams = [family_id];

    if (baby_id) {
      countQuery += ' AND gr.baby_id = ?';
      countParams.push(baby_id);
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
    console.error('获取成长记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取成长记录失败'
    });
  }
}

/**
 * 获取最新成长记录
 */
async function getLatestGrowth(req, res) {
  try {
    const { family_id, baby_id } = req.query;

    if (!family_id || !baby_id) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    const records = await db.query(
      `SELECT gr.*, b.name as baby_name
       FROM growth_records gr
       JOIN babies b ON gr.baby_id = b.id
       WHERE gr.baby_id = ? AND b.family_id = ?
       ORDER BY gr.record_date DESC
       LIMIT 1`,
      [baby_id, family_id]
    );

    if (records.length === 0) {
      return res.json({
        success: true,
        data: null
      });
    }

    res.json({
      success: true,
      data: records[0]
    });
  } catch (error) {
    console.error('获取最新成长记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取最新成长记录失败'
    });
  }
}

/**
 * 添加成长记录
 */
async function addGrowth(req, res) {
  try {
    const { family_id, baby_id, record_date, height, weight, head_circumference, notes } = req.body;

    if (!family_id || !baby_id || !record_date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    // 获取宝宝信息计算月龄
    const babies = await db.query(
      'SELECT birth_date, due_date FROM babies WHERE id = ? AND family_id = ?',
      [baby_id, family_id]
    );

    if (babies.length === 0) {
      return res.status(404).json({
        success: false,
        message: '宝宝不存在'
      });
    }

    const baby = babies[0];
    const birthDate = new Date(baby.birth_date);
    const recordDate = new Date(record_date);

    // 计算实际月龄
    const ageInMonths = (recordDate.getFullYear() - birthDate.getFullYear()) * 12 +
      (recordDate.getMonth() - birthDate.getMonth());

    // 计算校正月龄（如果是早产儿）
    let correctedAgeInMonths = null;
    if (birthDate < new Date(baby.due_date)) {
      const dueDate = new Date(baby.due_date);
      correctedAgeInMonths = (recordDate.getFullYear() - dueDate.getFullYear()) * 12 +
        (recordDate.getMonth() - dueDate.getMonth());
    }

    const result = await db.run(
      `INSERT INTO growth_records (baby_id, record_date, height, weight, head_circumference, age_in_months, corrected_age_in_months, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        baby_id,
        record_date,
        height || null,
        weight || null,
        head_circumference || null,
        ageInMonths,
        correctedAgeInMonths,
        notes || null
      ]
    );

    res.json({
      success: true,
      data: {
        id: result.lastID,
        baby_id,
        record_date,
        height,
        weight,
        head_circumference,
        age_in_months: ageInMonths,
        corrected_age_in_months: correctedAgeInMonths
      }
    });
  } catch (error) {
    console.error('添加成长记录失败:', error);
    res.status(500).json({
      success: false,
      message: '添加成长记录失败'
    });
  }
}

/**
 * 更新成长记录
 */
async function updateGrowth(req, res) {
  try {
    const { id } = req.params;
    const { family_id } = req.query;
    const { record_date, height, weight, head_circumference, notes } = req.body;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    // 构建更新字段
    const updates = [];
    const values = [];

    if (record_date !== undefined) {
      updates.push('record_date = ?');
      values.push(record_date);
    }
    if (height !== undefined) {
      updates.push('height = ?');
      values.push(height);
    }
    if (weight !== undefined) {
      updates.push('weight = ?');
      values.push(weight);
    }
    if (head_circumference !== undefined) {
      updates.push('head_circumference = ?');
      values.push(head_circumference);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      values.push(notes);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的字段'
      });
    }

    values.push(id);

    // 验证记录属于该家庭
    const records = await db.query(
      `SELECT gr.id FROM growth_records gr
       JOIN babies b ON gr.baby_id = b.id
       WHERE gr.id = ? AND b.family_id = ?`,
      [id, family_id]
    );

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        message: '记录不存在'
      });
    }

    await db.run(
      `UPDATE growth_records SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error('更新成长记录失败:', error);
    res.status(500).json({
      success: false,
      message: '更新成长记录失败'
    });
  }
}

/**
 * 删除成长记录
 */
async function deleteGrowth(req, res) {
  try {
    const { id } = req.params;
    const { family_id } = req.query;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    // 验证记录属于该家庭
    const records = await db.query(
      `SELECT gr.id FROM growth_records gr
       JOIN babies b ON gr.baby_id = b.id
       WHERE gr.id = ? AND b.family_id = ?`,
      [id, family_id]
    );

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        message: '记录不存在'
      });
    }

    await db.run(
      `DELETE FROM growth_records WHERE id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除成长记录失败:', error);
    res.status(500).json({
      success: false,
      message: '删除成长记录失败'
    });
  }
}

module.exports = {
  getGrowthRecords,
  getLatestGrowth,
  addGrowth,
  updateGrowth,
  deleteGrowth
};
