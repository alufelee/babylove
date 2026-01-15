/**
 * 宝宝管理控制器
 */
const { query, run } = require('../database/db');

/**
 * 获取所有宝宝列表
 */
async function getBabies(req, res) {
  try {
    const babies = await query(`
      SELECT
        id,
        name,
        birth_date as birthDate,
        due_date as dueDate,
        gender,
        avatar,
        created_at as createdAt
      FROM babies
      ORDER BY created_at DESC
    `);

    // 为每个宝宝计算月龄
    const babiesWithAge = babies.map(baby => {
      const birthDate = new Date(baby.birthDate);
      const now = new Date();
      const ageInMonths = calculateAgeInMonths(birthDate, now);

      const isPremature = new Date(baby.dueDate) > birthDate;
      let correctedAgeInMonths = null;

      if (isPremature) {
        const dueDate = new Date(baby.dueDate);
        correctedAgeInMonths = calculateAgeInMonths(dueDate, now);
      }

      return {
        ...baby,
        ageInMonths,
        correctedAgeInMonths,
        isPremature
      };
    });

    res.json({
      success: true,
      data: babiesWithAge
    });
  } catch (error) {
    console.error('获取宝宝列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 获取单个宝宝详情
 */
async function getBabyById(req, res) {
  try {
    const { id } = req.params;

    const babies = await query('SELECT * FROM babies WHERE id = ?', [id]);

    if (babies.length === 0) {
      return res.status(404).json({
        success: false,
        message: '宝宝不存在'
      });
    }

    res.json({
      success: true,
      data: babies[0]
    });
  } catch (error) {
    console.error('获取宝宝详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 添加宝宝
 */
async function addBaby(req, res) {
  try {
    const { name, birthDate, dueDate, gender, avatar, family_id } = req.body;

    // 验证必填字段
    if (!name || !birthDate || !dueDate || !gender) {
      return res.status(400).json({
        success: false,
        message: '缺少必填字段'
      });
    }

    // 使用默认family_id（管理后台可以管理所有数据）
    const familyId = family_id || 'admin_family';

    const result = await run(
      `INSERT INTO babies (family_id, name, birth_date, due_date, gender, avatar)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [familyId, name, birthDate, dueDate, gender, avatar || null]
    );

    res.json({
      success: true,
      message: '添加成功',
      data: {
        id: result.id,
        name,
        birthDate,
        dueDate,
        gender,
        avatar
      }
    });
  } catch (error) {
    console.error('添加宝宝错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 更新宝宝信息
 */
async function updateBaby(req, res) {
  try {
    const { id } = req.params;
    const { name, birthDate, dueDate, gender, avatar } = req.body;

    // 检查宝宝是否存在
    const existing = await query('SELECT * FROM babies WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: '宝宝不存在'
      });
    }

    // 构建更新语句
    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (birthDate !== undefined) {
      updates.push('birth_date = ?');
      values.push(birthDate);
    }
    if (dueDate !== undefined) {
      updates.push('due_date = ?');
      values.push(dueDate);
    }
    if (gender !== undefined) {
      updates.push('gender = ?');
      values.push(gender);
    }
    if (avatar !== undefined) {
      updates.push('avatar = ?');
      values.push(avatar);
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
      `UPDATE babies SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error('更新宝宝错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 删除宝宝
 */
async function deleteBaby(req, res) {
  try {
    const { id } = req.params;

    // 检查宝宝是否存在
    const existing = await query('SELECT * FROM babies WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: '宝宝不存在'
      });
    }

    await run('DELETE FROM babies WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除宝宝错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
}

/**
 * 计算月龄
 */
function calculateAgeInMonths(startDate, endDate) {
  const months = (endDate.getFullYear() - startDate.getFullYear()) * 12;
  const monthDiff = endDate.getMonth() - startDate.getMonth();
  return months + monthDiff;
}

module.exports = {
  getBabies,
  getBabyById,
  addBaby,
  updateBaby,
  deleteBaby
};
