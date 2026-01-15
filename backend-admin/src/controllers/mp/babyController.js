/**
 * 小程序专用 - 宝宝管理控制器
 * 使用 family_id 进行数据隔离
 */
const db = require('../../database/db');

/**
 * 获取家庭的所有宝宝
 */
async function getFamilyBabies(req, res) {
  try {
    const { family_id } = req.query;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    const babies = await db.query(
      `SELECT id, name, gender, birth_date, due_date, avatar, created_at
       FROM babies
       WHERE family_id = ?
       ORDER BY created_at DESC`,
      [family_id]
    );

    // 计算月龄
    const babiesWithAge = babies.map(baby => {
      const birthDate = new Date(baby.birth_date);
      const today = new Date();
      const ageInMonths = (today.getFullYear() - birthDate.getFullYear()) * 12 +
        (today.getMonth() - birthDate.getMonth());

      return {
        ...baby,
        age_in_months: ageInMonths,
        is_premature: birthDate < new Date(baby.due_date)
      };
    });

    res.json({
      success: true,
      data: babiesWithAge
    });
  } catch (error) {
    console.error('获取宝宝列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取宝宝列表失败'
    });
  }
}

/**
 * 获取单个宝宝详情
 */
async function getBabyById(req, res) {
  try {
    const { id } = req.params;
    const { family_id } = req.query;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    const babies = await db.query(
      `SELECT * FROM babies WHERE id = ? AND family_id = ?`,
      [id, family_id]
    );

    if (babies.length === 0) {
      return res.status(404).json({
        success: false,
        message: '宝宝不存在'
      });
    }

    const baby = babies[0];

    // 计算月龄
    const birthDate = new Date(baby.birth_date);
    const today = new Date();
    const ageInMonths = (today.getFullYear() - birthDate.getFullYear()) * 12 +
      (today.getMonth() - birthDate.getMonth());

    res.json({
      success: true,
      data: {
        ...baby,
        age_in_months: ageInMonths,
        is_premature: birthDate < new Date(baby.due_date)
      }
    });
  } catch (error) {
    console.error('获取宝宝详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取宝宝详情失败'
    });
  }
}

/**
 * 添加宝宝
 */
async function addBaby(req, res) {
  try {
    const { family_id, name, gender, birth_date, due_date, avatar } = req.body;

    if (!family_id || !name || !gender || !birth_date || !due_date) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      });
    }

    const result = await db.run(
      `INSERT INTO babies (family_id, name, gender, birth_date, due_date, avatar)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [family_id, name, gender, birth_date, due_date, avatar || null]
    );

    res.json({
      success: true,
      data: {
        id: result.lastID,
        family_id,
        name,
        gender,
        birth_date,
        due_date,
        avatar
      }
    });
  } catch (error) {
    console.error('添加宝宝失败:', error);
    res.status(500).json({
      success: false,
      message: '添加宝宝失败'
    });
  }
}

/**
 * 更新宝宝信息
 */
async function updateBaby(req, res) {
  try {
    const { id } = req.params;
    const { family_id } = req.query;
    const { name, gender, birth_date, due_date, avatar } = req.body;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    // 构建更新字段
    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (gender !== undefined) {
      updates.push('gender = ?');
      values.push(gender);
    }
    if (birth_date !== undefined) {
      updates.push('birth_date = ?');
      values.push(birth_date);
    }
    if (due_date !== undefined) {
      updates.push('due_date = ?');
      values.push(due_date);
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

    values.push(id, family_id);

    await db.run(
      `UPDATE babies SET ${updates.join(', ')} WHERE id = ? AND family_id = ?`,
      values
    );

    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error('更新宝宝信息失败:', error);
    res.status(500).json({
      success: false,
      message: '更新宝宝信息失败'
    });
  }
}

/**
 * 删除宝宝
 */
async function deleteBaby(req, res) {
  try {
    const { id } = req.params;
    const { family_id } = req.query;

    if (!family_id) {
      return res.status(400).json({
        success: false,
        message: '缺少家庭ID'
      });
    }

    await db.run(
      'DELETE FROM babies WHERE id = ? AND family_id = ?',
      [id, family_id]
    );

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除宝宝失败:', error);
    res.status(500).json({
      success: false,
      message: '删除宝宝失败'
    });
  }
}

module.exports = {
  getFamilyBabies,
  getBabyById,
  addBaby,
  updateBaby,
  deleteBaby
};
