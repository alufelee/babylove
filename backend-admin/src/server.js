/**
 * Express 服务器入口
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// 路由
const authRoutes = require('./routes/auth');
const babyRoutes = require('./routes/babies');
const recordRoutes = require('./routes/records');
const growthRoutes = require('./routes/growth');
const statsRoutes = require('./routes/stats');

// 小程序路由（不需要管理员认证）
const mpBabyRoutes = require('./routes/mp/babies');
const mpRecordRoutes = require('./routes/mp/records');
const mpGrowthRoutes = require('./routes/mp/growth');

// 中间件
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// 安全中间件
app.use(helmet());

// CORS 配置
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:8080'],
  credentials: true
}));

// 允许小程序访问
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// 请求限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 100个请求
});
app.use(limiter);

// Body 解析
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/babies', babyRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/growth', growthRoutes);
app.use('/api/stats', statsRoutes);

// 小程序 API 路由（使用 family_id 隔离数据）
app.use('/api/mp/babies', mpBabyRoutes);
app.use('/api/mp/records', mpRecordRoutes);
app.use('/api/mp/growth', mpGrowthRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '服务器运行正常' });
});

// 错误处理
app.use(errorHandler);

// 启动服务器
const db = require('./database/db');

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║                                                ║
║    🚀 宝宝助手后台管理系统后端服务           ║
║                                                ║
║    服务器地址: http://localhost:${PORT}        ║
║    API地址: http://localhost:${PORT}/api       ║
║                                                ║
╚════════════════════════════════════════════════╝
  `);
});

module.exports = app;
