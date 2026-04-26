# UI 改造计划 - 燃气安全 V2

## 一、需要你找的图片素材

建议使用 **SVG 格式**（体积小、不失真、适配所有屏幕）

### 1. 登录页
| 图片 | 用途 | 建议来源 |
|------|------|---------|
| app_logo.svg | 登录页顶部Logo（代替 🛡️） | 燃气盾牌/安全图标，扁平风格 |
| avatar_placeholder.svg | 未选头像时显示的默认头像 | 灰色人物剪影 |

### 2. 主页/导航
| 图片 | 用途 | 建议来源 |
|------|------|---------|
| icon_cylinder.svg | 气瓶管理入口图标 | 液化气瓶/天然气瓶剪影 |
| icon_order.svg | 订单管理入口图标 | 订单/清单剪影 |
| icon_worker.svg | 送气工入口图标 | 人物/工人剪影 |
| icon_delivery.svg | 配送/送气入口图标 | 货车/配送剪影 |

### 3. 状态/占位
| 图片 | 用途 | 建议来源 |
|------|------|---------|
| empty_state.svg | 列表为空时的占位图 | 空盒子/数据无剪影 |
| success_icon.svg | 操作成功图标 | 绿色对勾 |
| warning_icon.svg | 预警图标 | 橙色三角感叹号 |

> **建议**: 去 [icons8.com](https://icons8.com) 或 [iconfont.cn](https://www.iconfont.cn) 搜 "gas cylinder" "gas safety" "delivery"，选免费版下载 SVG

---

## 二、UI 改造内容清单

### 2.1 全局变量（app.wxss）

```css
/* 颜色 */
--primary: #2D6A4F;
--secondary: #52B788;
--accent: #F4A261;
--bg: #F9F9FB;
--card-bg: rgba(255,255,255,0.85);
--text-primary: #1E2F3E;
--text-secondary: #4A5B6E;
--text-hint: #8E9AAB;

/* 圆角 */
--radius-card: 32rpx;
--radius-btn: 100rpx;
--radius-input: 48rpx;

/* 阴影 */
--shadow-card: 0 8rpx 24rpx rgba(0,0,0,0.05);

/* 间距 */
--padding-card: 40rpx;
--margin-item: 30rpx;

/* 毛玻璃 */
--glass-bg: rgba(255,255,255,0.7);
--glass-blur: blur(20px);
```

### 2.2 涉及文件（按优先级）

| 优先级 | 文件 | 改动内容 |
|--------|------|---------|
| P0 | app.wxss | 新增全局 CSS 变量 |
| P0 | app.json | 导航栏颜色改为 #2D6A4F |
| P0 | pages/login/login.wxss | 全新设计：大圆角输入框、胶囊按钮、毛玻璃卡片 |
| P0 | pages/login/login.wxml | Logo 替换为图片 + 布局微调 |
| P0 | pages/index/index.wxss | 全新设计：毛玻璃卡片组、新颜色系统、动效 |
| P0 | pages/index/index.wxml | 调整结构、加毛玻璃容器 |
| P1 | pages/user/order/* | 统一新颜色、圆角、字体 |
| P1 | pages/user/orders/* | 同上 |
| P1 | pages/user/cylinderDetail/* | 同上 |
| P1 | pages/enterprise/cylinders/* | 同上 |
| P1 | pages/enterprise/orders/* | 同上 |
| P1 | pages/enterprise/workers/* | 同上 |
| P1 | pages/worker/taskDetail/* | 同上 |

### 2.3 动效方案

```css
/* 按钮点击 */
.btn:active {
  opacity: 0.8;
  transform: scale(0.97);
}

/* 页面切换（app.json） */
"pageTransition": {
  "type": "fade",
  "duration": 200
}
```

### 2.4 毛玻璃降级方案

```css
.card {
  /* 基础：半透明背景（所有设备） */
  background-color: rgba(255,255,255,0.85);
  /* 增强：毛玻璃效果（仅 iOS） */
  @supports (backdrop-filter: blur(20px)) {
    background-color: rgba(255,255,255,0.7);
    backdrop-filter: blur(20px);
  }
}
```

### 2.5 图片使用方法

所有图片放在 `images/` 目录下，WXML 中引用：
```html
<image src="/images/app_logo.svg" mode="aspectFit" style="width:120rpx;height:120rpx;"></image>
```

---

## 三、执行步骤

| 步骤 | 内容 |
|------|------|
| 1 | 你找图片放到 `d:\air\miniprogram-1\images\` |
| 2 | 更新 app.wxss（全局变量） |
| 3 | 更新 app.json（导航栏颜色） |
| 4 | 重写 login.wxss + 微调 login.wxml |
| 5 | 重写 index.wxss + 微调 index.wxml |
| 6 | 逐一更新7个子页面的 WXSS |
| 7 | 验证所有页面效果 |

---

## 四、你可以开始找的图片

**目前最急需的 3 张**（登录页用）：
1. `app_logo.svg` - 燃气安全 logo（盾牌+火焰风格）
2. `cylinder_icon.svg` - 气瓶图标

其他可以后续再补。找到后放到 `d:\air\miniprogram-1\images\` 目录即可。
