# 后端服务器设置指南

## 概述

本项目包含三个部分：
1. **小程序**：微信小程序前端
2. **后台管理系统**：Vue 3 + Element Plus 管理界面
3. **后端服务**：Node.js + Express + SQLite

## 快速开始

### 1. 启动后端服务器

```bash
# 进入后端目录
cd backend-admin

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env

# 编辑 .env 文件，设置管理员账号
# ADMIN_USERNAME=admin
# ADMIN_PASSWORD=your_password

# 启动服务器
npm start

# 服务器将在 http://localhost:3000 启动
```

### 2. 启动管理后台

```bash
# 进入管理后台目录
cd admin-frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 管理后台将在 http://localhost:5173 启动
```

### 3. 配置小程序

#### 方式一：使用Mock数据（默认）

小程序默认使用Mock数据，无需后端服务器。可以直接在微信开发者工具中打开项目运行。

#### 方式二：连接真实后端

在小程序中调用以下代码切换到真实API：

```typescript
import { apiConfig } from './config/api';

// 切换到真实API模式
apiConfig.useReal(
  'http://localhost:3000/api',  // 后端地址
  'your_family_id'              // 家庭ID（唯一标识）
);
```

**重要提示：**
- 后端服务器必须正在运行
- 小程序需要配置服务器域名（在微信公众平台配置request合法域名）
- 开发阶段可以勾选"不校验合法域名"选项

## API接口说明

### 管理后台API（需要管理员认证）

- `POST /api/auth/login` - 管理员登录
- `GET /api/babies` - 获取所有宝宝
- `POST /api/babies` - 添加宝宝
- `PUT /api/babies/:id` - 更新宝宝信息
- `DELETE /api/babies/:id` - 删除宝宝
- `GET /api/records` - 获取记录列表
- `GET /api/growth` - 获取成长数据
- `GET /api/stats` - 获取统计数据

### 小程序API（使用family_id隔离）

- `GET /api/mp/babies?family_id=xxx` - 获取家庭的所有宝宝
- `POST /api/mp/babies` - 添加宝宝
- `GET /api/mp/records/by-date?baby_id=xxx&date=xxx` - 获取指定日期的记录
- `POST /api/mp/records/feeding` - 添加喂养记录
- `POST /api/mp/records/diaper` - 添加尿布记录
- `POST /api/mp/records/sleep` - 添加睡眠记录
- `GET /api/mp/records/today-summary` - 获取今日统计
- `GET /api/mp/growth?baby_id=xxx` - 获取成长数据
- `POST /api/mp/growth` - 添加成长记录

## 数据库结构

数据库文件位于 `backend-admin/database/baby_assistant.db`

### 主要数据表

1. **admins** - 管理员账号
2. **babies** - 宝宝信息（包含family_id字段用于数据隔离）
3. **daily_records** - 每日记录汇总
4. **feeding_records** - 喂养记录
5. **diaper_records** - 尿布记录
6. **sleep_records** - 睡眠记录
7. **growth_records** - 成长数据
8. **activity_logs** - 操作日志

## 数据隔离机制

小程序使用 `family_id` 进行数据隔离：

1. 每个家庭有唯一的 `family_id`
2. 所有API请求必须携带 `family_id` 参数
3. 后端只返回该 `family_id` 的数据
4. 管理后台可以查看所有数据（不受 `family_id` 限制）

## 家庭ID获取

在小程序中首次使用时，可以：

1. **自动生成**：系统生成唯一ID
2. **用户输入**：用户输入自定义ID
3. **扫码绑定**：扫描管理后台生成的二维码

示例代码：

```typescript
// 自动生成家庭ID
const familyId = `family_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
apiConfig.setFamilyId(familyId);
wx.setStorageSync('family_id', familyId);
```

## 开发建议

### 本地开发

1. 后端运行在 `localhost:3000`
2. 管理后台运行在 `localhost:5173`
3. 小程序在微信开发者工具中运行

### 生产部署

1. **后端部署**：
   - 使用 PM2 或 Docker 部署Node.js服务
   - 配置HTTPS（微信小程序要求）
   - 设置正确的CORS

2. **管理后台部署**：
   - 使用 `npm run build` 构建
   - 部署到静态服务器（Nginx、Apache等）

3. **小程序发布**：
   - 在微信公众平台配置服务器域名
   - 更新API地址为生产环境地址

## 故障排查

### 后端无法启动

- 检查端口3000是否被占用
- 确认已安装所有依赖 `npm install`
- 查看错误日志

### 小程序无法连接后端

- 确认后端服务正在运行
- 检查URL是否正确
- 开发阶段勾选"不校验合法域名"
- 检查手机和电脑是否在同一网络

### 管理后台无法登录

- 确认后端服务正在运行
- 检查管理员账号密码是否正确
- 查看浏览器控制台错误信息

## 技术栈

- **后端**：Node.js + Express + SQLite + JWT
- **管理后台**：Vue 3 + Element Plus + Vite + Pinia + Vue Router
- **小程序**：微信原生小程序 + TypeScript
