# 📚 图书馆管理系统

一个完整的图书馆管理系统，包含用户注册、登录、图书管理、借阅记录等核心功能。

## 🚀 **在线部署教程 (推荐)**

### ⚡ Vercel一键部署 (免费)

**只需要3步，5分钟内完成部署！**

1. **访问Vercel**：打开 https://vercel.com 并用GitHub账号登录
2. **导入项目**：
   - 点击 "New Project"
   - 选择你的 `library` 仓库
   - 点击 "Import"
3. **配置设置**：
   - Framework: **Other**
   - Build Command: `npm install`
   - Start Command: `npm start`
   - 点击 "Deploy"

**🎉 部署完成后，你会获得一个免费的在线链接！**

### 📱 默认登录信息
- 用户名：`admin`
- 密码：`admin123`

---

## 🚀 项目特色

### ✨ 核心功能
- **用户管理系统**：支持用户注册、登录，管理员和普通用户权限分离
- **图书管理系统**：完整的图书CRUD操作，支持分类管理
- **借阅管理系统**：图书借阅、归还、逾期罚款管理
- **预约系统**：图书预约功能，支持预约到期自动取消
- **数据统计**：实时统计数据展示，包括图书数量、用户数量、借阅统计等

### 🛠 技术栈
- **后端**：Node.js + Express.js
- **数据库**：SQLite3
- **前端**：Bootstrap 5 + EJS 模板引擎
- **身份认证**：JWT + Session
- **API文档**：遵循RESTful API设计规范

## 📊 数据库设计

系统包含6张核心数据表：

1. **users** - 用户表（包含管理员和普通用户）
2. **categories** - 图书分类表
3. **books** - 图书表
4. **borrow_records** - 借阅记录表
5. **reservations** - 预约记录表
6. **fines** - 罚款记录表

## 🎯 系统架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端界面       │    │   后端服务       │    │   SQLite数据库   │
│   (Bootstrap)   │◄──►│   (Express.js)  │◄──►│                 │
│   + EJS模板     │    │   + JWT认证      │    │   用户数据       │
│   + 响应式设计   │    │   + REST API    │    │   图书数据       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚦 权限管理

### 普通用户权限
- 查看图书信息
- 搜索和筛选图书
- 借阅和归还图书
- 查看个人借阅记录
- 预约图书

### 管理员权限
- 拥有普通用户所有权限
- 添加、编辑、删除图书
- 管理图书分类
- 查看所有用户借阅记录
- 管理罚款记录
- 查看系统统计

## 📦 项目结构

```
library-management-system/
├── server.js                 # 主服务器文件
├── package.json             # 项目配置
├── .env                    # 环境变量配置
├── database/               # 数据库相关
│   ├── init.sql           # 数据库初始化脚本
│   └── init.js            # 数据库初始化程序
├── views/                 # EJS视图模板
│   ├── layout.ejs         # 布局模板
│   ├── index.ejs          # 首页
│   ├── login.ejs          # 登录页面
│   ├── register.ejs      # 注册页面
│   ├── dashboard.ejs      # 仪表板
│   └── books.ejs          # 图书管理页面
├── public/                # 静态资源
│   ├── css/              # 样式文件
│   ├── js/               # JavaScript文件
│   └── images/           # 图片资源
└── data/                 # 数据库文件目录
    └── library.db        # SQLite数据库文件
```

## 🛠 安装和运行

### 环境要求
- Node.js 14.0+
- npm 6.0+

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd library-management-system
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   复制并编辑环境配置文件：
   ```bash
   cp .env.example .env
   ```
   编辑 `.env` 文件，设置以下参数：
   ```
   PORT=3000
   JWT_SECRET=your-secret-key-here
   ```

4. **初始化数据库**
   ```bash
   npm run init-db
   ```

5. **启动服务器**
   ```bash
   npm start
   ```

6. **访问应用**
   打开浏览器访问：http://localhost:3000

### 默认账户
- **管理员账户**：admin / admin123
- **测试用户**：注册新用户进行测试

## 📚 API文档

### 用户管理
- `POST /login` - 用户登录
- `POST /register` - 用户注册
- `GET /logout` - 用户登出

### 图书管理
- `GET /api/books` - 获取图书列表
- `POST /api/books` - 添加新图书
- `PUT /api/books/:id` - 更新图书信息
- `DELETE /api/books/:id` - 删除图书

### 分类管理
- `GET /api/categories` - 获取分类列表
- `POST /api/categories` - 添加新分类
- `PUT /api/categories/:id` - 更新分类信息
- `DELETE /api/categories/:id` - 删除分类

### 借阅管理
- `POST /api/borrow` - 借阅图书
- `POST /api/return/:recordId` - 归还图书
- `GET /api/borrow-records` - 获取借阅记录

## 🎨 界面预览

### 首页
- 系统介绍和功能展示
- 用户登录和注册入口

### 用户仪表板
- 图书搜索和筛选
- 个人借阅记录管理
- 系统统计信息展示

### 管理员后台
- 图书管理界面
- 分类管理功能
- 用户管理功能
- 系统统计报表

## 🧪 测试

### 运行测试
```bash
# 运行所有测试
npm test

# 运行特定测试
npm run test:unit
npm run test:integration
```

### 测试覆盖
- 用户认证流程测试
- 图书CRUD操作测试
- 借阅流程测试
- API接口测试

## 📊 统计功能

### 实时统计
- 📚 图书总数：实时统计系统中的图书数量
- 👥 用户总数：统计注册用户数量
- 📖 当前借出：显示正在借阅的图书数量
- ⏰ 逾期未还：显示逾期的借阅记录数量
- 🔥 热门图书：根据借阅次数统计热门图书

### 数据分析
- 借阅趋势分析
- 用户活跃度统计
- 分类借阅统计
- 逾期率分析

## 🔧 开发指南

### 代码规范
- 使用 ESLint 进行代码检查
- 遵循 RESTful API 设计规范
- 使用 EJS 模板引擎进行视图渲染
- 采用模块化开发方式

### 提交规范
使用约定式提交（Conventional Commits）：
- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关

## 🚀 部署

### 生产环境部署
1. **设置环境变量**
   ```bash
   export NODE_ENV=production
   export PORT=80
   ```

2. **构建生产版本**
   ```bash
   npm run build
   ```

3. **启动服务**
   ```bash
   npm start
   ```

### Docker部署
```bash
# 构建镜像
docker build -t library-management-system .

# 运行容器
docker run -p 3000:3000 library-management-system
```

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📝 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 👥 团队

- **开发团队**：Claude AI Assistant
- **技术支持**：Claude Code
- **项目管理**：Claude Code

## 📞 联系我们

如有问题或建议，请通过以下方式联系：

- 📧 Email: admin@library.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-repo/issues)
- 📖 Wiki: [项目Wiki](https://github.com/your-repo/wiki)

## 🎉 致谢

感谢所有为这个项目做出贡献的开发者和用户！

---

**🤖 Generated with Claude Code**

**Co-Authored-By: Claude <noreply@anthropic.com>**