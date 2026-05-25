# Air Control - 燃气安全管理小程序

大创赛项目。瓶装液化气（LPG）全链路安全管理微信小程序，三角色系统。

## 怎么跑

1. 装微信开发者工具
2. 导入项目，选 `miniprogram/` 目录
3. AppID 用测试号
4. 编译

数据全在本地 Storage，首次启动自动写入模拟数据。

## 三角色

| 角色 | 功能 |
|---|---|
| 用户 | 看气瓶、申请送气、查订单 |
| 企业 | 管气瓶/送气工、看所有订单、仪表盘 |
| 送气工 | 接单、配送、标记送达 |

登录页选角色，不同角色主页和入口不一样。

## 结构

```
miniprogram/
  app.js / app.json / app.wxss    入口
  services/database.js            数据层（本地 Storage，关掉 MOCK_ENABLED 切后端）
  pages/
    login/        登录（两步注册）
    index/        主页（按角色加载不同面板）
    user/         用户端（下单/订单/气瓶详情）
    enterprise/   企业端（气瓶管理/订单管理/送气工管理）
    worker/       送气工端（任务详情）
```

## 接后端

`services/database.js` 里把 `MOCK_ENABLED` 改成 `false`，填 `API_BASE_URL`。接口已封装 Promise，不用改页面。

## 已知问题

- 数据存本地，卸载就没了
- 企业端添加气瓶只做了 UI
- 没微信支付和定位
