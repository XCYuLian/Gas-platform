# 燃气安全平台 - 项目文档

## 📁 项目目录结构

```
miniprogram-1/
│
├── app.js                 # 应用入口：启动时初始化模拟数据
├── app.json               # 应用配置：注册9个页面、导航栏样式
├── app.wxss               # 全局样式：背景色、字体、字号
├── project.config.json    # 微信开发者工具配置
├── sitemap.json           # 微信搜索索引配置
│
├── services/
│   └── database.js        # ★ 数据库服务层（核心文件）
│
├── images/                # SVG 图标资源
│   ├── app_logo.svg       #   应用 Logo（燃气盾牌）
│   ├── avatar_placeholder.svg  # 默认头像占位
│   ├── cylinder_icon.svg  #   气瓶图标
│   ├── icon_delivery.svg  #   配送/送气图标
│   ├── icon_order.svg     #   订单图标
│   ├── icon_worker.svg    #   送气工图标
│   ├── warning_icon.svg   #   预警图标
│   ├── success_icon.svg   #   成功图标
│   └── empty_state.svg    #   空状态占位
│
├── pages/
│   ├── login/             # 登录页面（两步注册）
│   ├── index/             # ★ 主页（角色感知仪表盘）
│   │
│   ├── user/              # 用户视角功能页
│   │   ├── order/         #   申请送气（下单）
│   │   ├── orders/        #   我的订单（列表）
│   │   └── cylinderDetail/ #  气瓶详情
│   │
│   ├── enterprise/        # 企业视角功能页
│   │   ├── cylinders/     #   气瓶管理
│   │   ├── orders/        #   订单管理（支持筛选）
│   │   └── workers/       #   送气工管理（增删）
│   │
│   └── worker/            # 送气工视角功能页
│       └── taskDetail/    #   任务详情（状态操作）
│
└── .trae/documents/       # 设计文档
    └── role_system_plan.md   # 三角色系统设计方案
```

---

## 📄 文件对照说明

### 根目录文件

| 文件 | 作用 | 关键内容 |
|------|------|---------|
| `app.js` | 应用启动入口 | 调用 `database.initMockData()` 初始化模拟数据 |
| `app.json` | 应用全局配置 | 注册9个页面、导航栏主色 `#2D6A4F`、背景色 `#F9F9FB` |
| `app.wxss` | 全局样式 | 设置所有页面的默认字体、字号、背景色 |
| `project.config.json` | 项目配置 | 开发者工具设置、appid、编译选项 |

---

### services/

#### `services/database.js` — 数据库服务层 ★ 核心

**作用**：封装所有数据操作，当前用 `wx.setStorageSync` 本地模拟，未来可切换真实后端。

**设计思想**：
- `MOCK_ENABLED = true`：开启本地模拟；设为 `false` + 填 `API_BASE_URL` 即可切换真实后端
- 所有方法统一返回 `Promise`，业务层不关心数据怎么存

**导出的服务模块**：

| 模块 | 方法 | 功能 |
|------|------|------|
| `UserService` | `login()` | 注册/登录（用户不存在则新建） |
| | `getInfo()` | 按用户ID查询用户信息 |
| `CylinderService` | `getByUser()` | 查询某个用户的气瓶 |
| | `getByEnterprise()` | 查询某个企业的气瓶 |
| | `getByCode()` | 按气瓶编号查询单个气瓶 |
| | `add()` | 添加气瓶 |
| | `update()` | 更新气瓶 |
| | `remove()` | 删除气瓶 |
| | `getAll()` | 获取所有气瓶（企业管理） |
| `WorkerService` | `getByEnterprise()` | 查询企业的送气工 |
| | `add()` | 添加送气工 |
| | `remove()` | 删除送气工 |
| `OrderService` | `create()` | 创建订单（状态=待接单） |
| | `getByUser()` | 查用户订单 |
| | `getByEnterprise()` | 查企业订单 |
| | `getByWorker()` | 查送气工的任务 |
| | `updateStatus()` | 更新订单状态 |
| | `assign()` | 分配送气工（接单） |
| `StatsService` | `getDashboard()` | 企业仪表盘统计数据 |

---

### pages/login/ — 登录页

**功能**：两步式注册流程

| 步骤 | 内容 | 涉及技术 |
|------|------|---------|
| 第一步 | 头像选择 + 昵称 + 手机号 + 角色选择 | `open-type="chooseAvatar"`、`type="nickname"`、data-xxx 自定义属性 |
| 第二步 | 确认信息 + 微信登录 | `wx.login` 获取 code、`UserService.login` 存储 |

**文件**：
- `login.wxml` — 两层 `wx:if` 条件渲染（step=1/2）
- `login.wxss` — 毛玻璃卡片、胶囊按钮、三卡片角色选择
- `login.js` — 表单验证 + `wx.login` 完整流程
- `login.json` — 隐藏导航栏（`navigationStyle: custom`）

---

### pages/index/ — 主页（★ 核心页面）

**功能**：根据登录角色动态加载不同仪表盘

| 角色 | 显示内容 |
|------|---------|
| 用户 | 气瓶统计 + 气瓶列表 + 申请送气入口 + 订单入口 |
| 企业 | 数据概览（4个统计卡片） + 管理入口 + 最近3条订单 |
| 送气工 | 任务统计 + 待处理任务列表 |

**技术亮点**：
- `this['load' + role]()` 动态调用加载函数
- 直接读取 Storage + for 循环过滤（避免 require + Promise 兼容性问题）
- 预警系统：过期气瓶检测 + 长期未安检检测

---

### pages/user/ — 用户功能页

#### `user/order/` — 申请送气

**功能**：选择气瓶 → 填写地址电话 → 提交订单

| 组件 | 说明 |
|------|------|
| `<picker>` | 微信原生选择器，mode=selector 单选 |
| `OrderService.create()` | 创建订单，自动生成编号、设置状态"待接单" |

#### `user/orders/` — 我的订单

**功能**：当前用户的所有订单列表，按时间倒序

**数据流**：`onShow` → 读 Storage → for 循环筛选 → setData

#### `user/cylinderDetail/` — 气瓶详情

**功能**：展示单个气瓶的完整信息

**页面传参**：`wx.navigateTo({ url: '...?code=G001' })` → `options.code`

---

### pages/enterprise/ — 企业管理页

#### `enterprise/cylinders/` — 气瓶管理

**功能**：展示企业所有气瓶（添加功能开发中）

#### `enterprise/orders/` — 订单管理

**功能**：企业所有订单，顶部 Tabs 按状态筛选

| 状态 | 标签颜色 |
|------|---------|
| 待接单 | 橙色 `#E76F51` |
| 配送中 | 蓝色 `#1D3557` |
| 已完成 | 绿色 `#2D6A4F` |

**筛选逻辑**：`applyFilter()` 手动遍历数组，避免微信不支持 computed 属性

#### `enterprise/workers/` — 送气工管理

**功能**：添加/删除送气工

**流程**：填写姓名电话 → `WorkerService.add()` → 刷新列表

---

### pages/worker/ — 送气工功能页

#### `worker/taskDetail/` — 任务详情

**功能**：订单详情 + 状态操作

**状态流转**：
```
待接单 ──[接单]──→ 配送中 ──[送达]──→ 已完成
                 ↑──[确认配送中]
```

---

## 🎨 UI 设计规范

| 项目 | 值 | 用途 |
|------|----|------|
| 主色 | `#2D6A4F` 深绿 | 导航栏、按钮、标题 |
| 辅色 | `#52B788` 清新绿 | 选中态、标签 |
| 强调色 | `#F4A261` 暖橙 | 预警提示 |
| 背景 | `#F9F9FB` 极浅灰蓝 | 所有页面背景 |
| 卡片背景 | `rgba(255,255,255,0.85)` | 毛玻璃效果 |
| 文字主色 | `#1E2F3E` | 主标题 |
| 文字辅助 | `#8E9AAB` | 副文本 |
| 卡片圆角 | 32rpx | 柔和大气 |
| 按钮圆角 | 100rpx | 胶囊形 |
| 输入框圆角 | 48rpx | 圆润 |
| 阴影 | `0 8rpx 24rpx rgba(0,0,0,0.05)` | 微阴影 |

---

## 🔄 数据流总结

```
用户操作 → Page 事件函数 → setData() 更新本地数据
                          → 直接读写 wx Storage（当前）
                          → 未来可替换为 services/database.js 的 Promise 接口
```

**Storage 存储的键**：
| Key | 内容 | 格式 |
|-----|------|------|
| `db_users` | 所有用户 | JSON 数组 |
| `db_cylinders` | 所有气瓶 | JSON 数组 |
| `db_workers` | 所有送气工 | JSON 数组 |
| `db_orders` | 所有订单 | JSON 数组 |
| `db_inited` | 是否已初始化 | true/false |
| `userInfo` | 当前登录用户信息 | 对象 |

---

## 🔐 角色权限矩阵

| 功能 | 用户 | 企业 | 送气工 |
|------|------|------|--------|
| 查看自己的气瓶 | ✅ | ❌ | ❌ |
| 申请送气 | ✅ | ❌ | ❌ |
| 查看自己的订单 | ✅ | ❌ | ❌ |
| 查看企业全部气瓶 | ❌ | ✅ | ❌ |
| 管理订单（筛选） | ❌ | ✅ | ❌ |
| 管理送气工 | ❌ | ✅ | ❌ |
| 查看配送任务 | ❌ | ❌ | ✅ |
| 更新订单状态 | ❌ | ❌ | ✅ |
