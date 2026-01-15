/**
 * SQLite 数据库初始化
 */
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../../database');
const dbFile = path.join(dbPath, 'baby_assistant.db');

// 确保数据库目录存在
if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true });
}

// 创建数据库连接
const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('✅ 数据库连接成功');
    initTables();
  }
});

/**
 * 初始化数据表
 */
function initTables() {
  // 1. 管理员表
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 admins 表失败:', err.message);
    } else {
      console.log('✅ admins 表创建成功');
      createDefaultAdmin();
    }
  });

  // 2. 宝宝表
  db.run(`
    CREATE TABLE IF NOT EXISTS babies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      family_id TEXT NOT NULL,
      name TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      gender TEXT NOT NULL,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 babies 表失败:', err.message);
    } else {
      console.log('✅ babies 表创建成功');
      // 添加 family_id 索引
      db.run('CREATE INDEX IF NOT EXISTS idx_babies_family_id ON babies(family_id)');
    }
  });

  // 3. 日常记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS daily_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      record_date TEXT NOT NULL,
      feeding_count INTEGER DEFAULT 0,
      diaper_count INTEGER DEFAULT 0,
      sleep_duration INTEGER DEFAULT 0,
      sleep_count INTEGER DEFAULT 0,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 daily_records 表失败:', err.message);
    } else {
      console.log('✅ daily_records 表创建成功');
    }
  });

  // 4. 喝奶记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS feeding_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      daily_record_id INTEGER NOT NULL,
      time TEXT,
      type TEXT NOT NULL,
      amount INTEGER,
      duration INTEGER,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (daily_record_id) REFERENCES daily_records(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 feeding_records 表失败:', err.message);
    } else {
      console.log('✅ feeding_records 表创建成功');
    }
  });

  // 5. 便便/小便记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS diaper_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      daily_record_id INTEGER NOT NULL,
      time TEXT,
      type TEXT NOT NULL,
      texture TEXT,
      color TEXT,
      amount TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (daily_record_id) REFERENCES daily_records(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 diaper_records 表失败:', err.message);
    } else {
      console.log('✅ diaper_records 表创建成功');
    }
  });

  // 6. 睡眠记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS sleep_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      daily_record_id INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration INTEGER NOT NULL,
      type TEXT,
      quality TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (daily_record_id) REFERENCES daily_records(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 sleep_records 表失败:', err.message);
    } else {
      console.log('✅ sleep_records 表创建成功');
    }
  });

  // 7. 生长记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS growth_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      record_date TEXT NOT NULL,
      height REAL,
      weight REAL,
      head_circumference REAL,
      age_in_months REAL,
      corrected_age_in_months REAL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 growth_records 表失败:', err.message);
    } else {
      console.log('✅ growth_records 表创建成功');
    }
  });

  // 8. 操作日志表
  db.run(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      table_name TEXT NOT NULL,
      record_id TEXT,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ 创建 activity_logs 表失败:', err.message);
    } else {
      console.log('✅ activity_logs 表创建成功');
    }
  });
}

/**
 * 创建默认管理员账号
 */
function createDefaultAdmin() {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

  db.get('SELECT * FROM admins WHERE username = ?', [ADMIN_USERNAME], (err, row) => {
    if (err) {
      console.error('查询管理员失败:', err.message);
      return;
    }

    if (row) {
      console.log('ℹ️  管理员账号已存在');
      return;
    }

    // 创建默认管理员
    const hashedPassword = bcrypt.hashSync(ADMIN_PASSWORD, 10);

    db.run(
      'INSERT INTO admins (username, password) VALUES (?, ?)',
      [ADMIN_USERNAME, hashedPassword],
      (err) => {
        if (err) {
          console.error('❌ 创建管理员失败:', err.message);
        } else {
          console.log('✅ 默认管理员账号创建成功');
          console.log(`   用户名: ${ADMIN_USERNAME}`);
          console.log(`   密码: ${ADMIN_PASSWORD}`);
          console.log('   ⚠️  请在正式环境中修改密码！');
        }
      }
    );
  });
}

/**
 * 查询数据库的辅助函数
 */
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

module.exports = { db, query, run };
