# 宝宝助手 (Baby Love)

一款全面的宝宝护理和成长记录微信小程序，配合后台管理系统，帮助家长轻松记录宝宝的每一天。

## ✨ 功能特性

### 小程序功能
- 👶 **多宝宝管理**: 支持同时管理多个宝宝的信息
- 🍼 **喂养记录**: 记录母乳/配方奶喂养时间、量、时长
- 🎂 **尿布记录**: 追踪排便和排尿情况
- 😴 **睡眠记录**: 记录宝宝睡眠时长和质量
- 📈 **成长曲线**: 身高、体重、头围生长趋势图
- 🎯 **智能年龄计算**:
  - 实际年龄：从出生日期计算
  - 校正年龄：专为早产儿设计（从预产期计算）
- 📊 **今日统计**: 快速查看当天的记录汇总
- 🔄 **Mock/真实API**: 支持本地测试和真实后端切换

### 管理后台功能
- 📊 **数据概览**: 实时系统统计仪表板
- 👶 **宝宝管理**: 完整的宝宝信息CRUD
- 📝 **记录管理**: 查看、筛选所有护理记录
- 📈 **成长管理**: 管理和分析成长数据
- 🔐 **安全认证**: JWT token认证保护
- 👨‍💼 **管理员权限**: 统一管理所有数据

## 🏗️ 技术架构

### 小程序
- **框架**: 微信原生小程序
- **语言**: TypeScript
- **样式**: Less
- **渲染**: Skyline (高性能渲染模式)
- **图表**: Canvas 2D 自定义图表

### 后端服务
- **运行时**: Node.js
- **框架**: Express.js
- **数据库**: SQLite
- **认证**: JWT (JSON Web Token)
- **密码加密**: bcryptjs

### 管理后台
- **框架**: Vue 3 (Composition API)
- **UI库**: Element Plus
- **构建工具**: Vite
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP客户端**: Axios

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/alufelee/babylove.git
cd babylove
```

### 2. 启动后端服务

```bash
cd backend-admin
npm install
cp .env.example .env
npm start
```

服务将在 http://localhost:3000 启动

### 3. 启动管理后台

```bash
cd admin-frontend
npm install
npm run dev
```

访问 http://localhost:5173

**默认账号**: admin / admin123

### 4. 运行小程序

1. 打开微信开发者工具
2. 导入 `miniprogram` 目录
3. 点击编译运行

## 📱 使用说明

### 小程序模式切换

小程序默认使用Mock数据，无需后端即可体验所有功能。

切换到真实API：

```typescript
import { apiConfig } from './config/api';

// 切换到真实后端
apiConfig.useReal(
  'http://localhost:3000/api',  // 后端地址
  'your_unique_family_id'       // 家庭ID（每个家庭唯一）
);
```

### Family ID 机制

系统使用 `family_id` 实现数据隔离：
- 每个家庭有唯一标识
- 小程序只能访问自己的数据
- 管理后台可查看所有数据

## 📁 项目结构

```
babylove/
├── backend-admin/          # 后端服务
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── routes/        # 路由
│   │   ├── middleware/    # 中间件
│   │   └── database/      # 数据库
│   ├── .env.example       # 环境变量模板
│   └── package.json
├── admin-frontend/         # 管理后台
│   ├── src/
│   │   ├── views/         # 页面组件
│   │   ├── api/           # API封装
│   │   ├── stores/        # 状态管理
│   │   └── router/        # 路由配置
│   └── package.json
├── miniprogram/           # 微信小程序
│   ├── pages/            # 页面
│   ├── components/       # 组件
│   ├── services/         # 服务层
│   ├── utils/           # 工具函数
│   ├── config/          # 配置文件
│   ├── types/           # TypeScript类型
│   └── mock/            # Mock数据
├── test-api.sh          # API测试脚本
├── QUICK_START.md       # 快速开始指南
├── BACKEND_SETUP.md     # 后端设置指南
└── TEST_REPORT.md       # 测试报告
```

## 🔧 开发指南

### 后端API

**管理后台API** (需要认证):
- `POST /api/auth/login` - 管理员登录
- `GET /api/babies` - 获取所有宝宝
- `POST /api/babies` - 添加宝宝
- `GET /api/records` - 获取记录列表
- `GET /api/stats` - 获取统计数据

**小程序API** (family_id隔离):
- `GET /api/mp/babies?family_id=xxx` - 获取家庭宝宝列表
- `POST /api/mp/babies` - 添加宝宝
- `GET /api/mp/records/today-summary` - 今日统计
- `POST /api/mp/records/feeding` - 添加喂养记录
- `POST /api/mp/records/diaper` - 添加尿布记录
- `POST /api/mp/records/sleep` - 添加睡眠记录

详细API文档请查看 [BACKEND_SETUP.md](BACKEND_SETUP.md)

### 测试

运行API测试脚本：

```bash
bash test-api.sh
```

## 📊 核心功能

### 年龄计算

```typescript
// 实际年龄（从出生日期计算）
const actualAge = calculateActualAge(birthDate, today);
// 返回: { years: 0, months: 7, days: 15, displayText: "7个月" }

// 校正年龄（从预产期计算，用于早产儿）
const correctedAge = calculateCorrectedAge(dueDate, today);
// 返回: { years: 0, months: 5, days: 20, displayText: "5个月" }
```

### 数据隔离

```javascript
// 小程序API自动添加family_id
http.get('/api/mp/babies', { family_id: 'unique_family_123' });

// 后端只返回该family_id的数据
SELECT * FROM babies WHERE family_id = 'unique_family_123';
```

## 🔐 安全特性

- ✅ JWT Token认证（管理后台）
- ✅ bcrypt密码加密
- ✅ family_id数据隔离
- ✅ CORS配置
- ✅ Helmet安全头
- ✅ 请求频率限制
- ✅ SQL注入防护（参数化查询）

## 📈 性能优化

- Skyline渲染模式（小程序）
- 组件懒加载
- API请求拦截和缓存
- 数据库索引优化
- Canvas 2D自定义图表（无第三方库）

## 🚢 部署

### 后端部署

1. 配置生产环境变量（`.env`）
2. 使用PM2或Docker部署
3. 配置HTTPS
4. 设置数据库备份

### 管理后台部署

```bash
cd admin-frontend
npm run build
# 将 dist/ 目录部署到静态服务器
```

### 小程序发布

1. 在微信公众平台配置request合法域名
2. 更新API地址为生产环境
3. 提交审核发布

详细部署指南请查看 [BACKEND_SETUP.md](BACKEND_SETUP.md)

## 📝 文档

- [快速开始](QUICK_START.md) - 5分钟快速上手
- [后端设置](BACKEND_SETUP.md) - 详细后端配置指南
- [测试报告](TEST_REPORT.md) - 完整测试报告

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License

## 👨‍💻 作者

alufelee

## 🙏 致谢

- 微信小程序官方文档
- Element Plus UI组件库
- WHO儿童生长标准

---

⭐ 如果这个项目对你有帮助，请给个Star！
