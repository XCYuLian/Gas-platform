/* ============================================================
   主页逻辑 - 角色感知的动态仪表盘
   根据登录角色（user/enterprise/worker）加载不同数据和界面
   学习重点：动态函数调用 this[loadXxx]()、条件渲染、数据过滤
   ============================================================ */

Page({
  /* ============================
     页面数据
     ============================ */
  data: {
    userInfo: null,          /* 当前登录用户信息 */
    role: '',                /* 用户角色标识 */

    /* 通用 */
    userCylinders: [],       /* 气瓶列表 */
    userOrders: [],          /* 订单列表 */
    userWarnings: [],        /* 预警信息数组 */
    pendingOrders: 0,        /* 待接订单数量（红点提醒） */

    /* 用户视角统计数字 */
    normalCount: 0,          /* 正常气瓶数 */
    expiredCount: 0,         /* 过期气瓶数 */
    deliveringCount: 0,      /* 配送中订单数 */

    /* 企业视角统计数字 */
    totalCylinders: 0,       /* 总气瓶数 */
    totalExpired: 0,         /* 总过期数 */
    totalPending: 0,         /* 待配送数 */
    totalWorkers: 0,         /* 送气工人数 */

    /* 送气工视角 */
    workerTasks: [],         /* 待处理任务列表 */
    workerDone: 0            /* 已完成任务数 */
  },

  /* ============================
     生命周期函数
     ============================ */

  /**
   * onLoad: 页面首次加载时触发
   * onShow: 页面每次显示时触发（包括从其他页面返回时）
   * 两个都调用 loadData 确保数据实时刷新
   */
  onLoad: function() {
    this.loadData()
  },

  onShow: function() {
    this.loadData()
  },

  /* ============================
     数据加载主函数
     ============================ */

  /**
   * loadData: 主页数据加载入口
   * 1. 检查用户登录状态
   * 2. 根据角色调用对应的加载函数
   * 学习重点：this[动态字符串]() 的调用模式
   */
  loadData: function() {
    try {
      /* 从 Storage 读取用户信息 */
      var userInfo = wx.getStorageSync('userInfo')

      /* 如果没有用户信息说明未登录，跳回登录页 */
      if (!userInfo || !userInfo.id) {
        wx.redirectTo({ url: '/pages/login/login' })
        return
      }

      /* 更新数据并调用对应角色的加载函数 */
      this.setData({ userInfo: userInfo, role: userInfo.role })

      /* 动态拼接函数名并调用：loaduser / loadenterprise / loadworker */
      var loadFn = 'load' + userInfo.role
      if (typeof this[loadFn] === 'function') {
        this[loadFn]()
      }
    } catch (err) {
      console.error('[index] loadData 错误:', err)
    }
  },

  /* ============================
     用户视角 - loaduser()
     读取当前用户的气瓶和订单，计算统计数据
     ============================ */
  loaduser: function() {
    var self = this
    var userInfo = this.data.userInfo

    /* 直接从 Storage 读取，避免 require 潜在问题 */
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')

    /* 筛选属于当前用户的气瓶和订单 */
    var myCylinders = []
    var myOrders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].ownerId === userInfo.id) myCylinders.push(cylinders[i])
    }
    for (var j = 0; j < orders.length; j++) {
      if (orders[j].userId === userInfo.id) myOrders.push(orders[j])
    }

    /* 生成预警信息 */
    var warnings = self.getWarnings(myCylinders)

    /* 统计数字 */
    var normalCount = 0
    var expiredCount = 0
    var deliveringCount = 0
    for (var k = 0; k < myCylinders.length; k++) {
      if (myCylinders[k].status === '正常') normalCount++
      else if (myCylinders[k].status === '过期') expiredCount++
    }
    for (var l = 0; l < myOrders.length; l++) {
      if (myOrders[l].status !== '已完成') deliveringCount++
    }

    self.setData({
      userCylinders: myCylinders,
      userOrders: myOrders,
      userWarnings: warnings,
      normalCount: normalCount,
      expiredCount: expiredCount,
      deliveringCount: deliveringCount
    })
  },

  /* ============================
     企业视角 - loadenterprise()
     读取企业管辖的所有气瓶、订单、送气工数据
     ============================ */
  loadenterprise: function() {
    var self = this
    var entId = this.data.userInfo.id

    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var workers = JSON.parse(wx.getStorageSync('db_workers') || '[]')

    /* 按企业 ID 过滤 */
    var myCylinders = []
    var myOrders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].entId === entId) myCylinders.push(cylinders[i])
    }
    for (var j = 0; j < orders.length; j++) {
      if (orders[j].entId === entId) myOrders.push(orders[j])
    }
    var myWorkers = []
    for (var w = 0; w < workers.length; w++) {
      if (workers[w].entId === entId) myWorkers.push(workers[w])
    }

    var warnings = self.getWarnings(myCylinders)
    var expiredCount = 0
    var pendingCount = 0
    var today = self.getToday()
    for (var k = 0; k < myCylinders.length; k++) {
      if (myCylinders[k].expireDate < today) expiredCount++
    }
    for (var l = 0; l < myOrders.length; l++) {
      if (myOrders[l].status === '待接单') pendingCount++
    }

    self.setData({
      userCylinders: myCylinders,
      userOrders: myOrders,
      userWarnings: warnings,
      pendingOrders: pendingCount,
      totalCylinders: myCylinders.length,
      totalExpired: expiredCount,
      totalPending: pendingCount,
      totalWorkers: myWorkers.length
    })
  },

  /* ============================
     送气工视角 - loadworker()
     读取分配给当前送气工的订单任务
     ============================ */
  loadworker: function() {
    var self = this
    var userInfo = this.data.userInfo
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')

    var myTasks = []
    var doneCount = 0
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].workerId === userInfo.id) {
        if (orders[i].status !== '已完成') {
          myTasks.push(orders[i])
        } else {
          doneCount++
        }
      }
    }
    self.setData({ workerTasks: myTasks, workerDone: doneCount })
  },

  /* ============================
     预警计算函数
     ============================ */

  /**
   * 遍历气瓶列表，检查过期和长期未安检的情况
   * @param {array} cylinders - 气瓶数组
   * @returns {array} - 预警消息数组
   */
  getWarnings: function(cylinders) {
    var today = this.getToday()
    var warnings = []
    var expiredCount = 0
    var uncheckCount = 0
    var oneYearAgo = this.getOneYearAgo(today)
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].expireDate < today) expiredCount++
      if (cylinders[i].lastCheck < oneYearAgo) uncheckCount++
    }
    if (expiredCount > 0) warnings.push('⚠️ ' + expiredCount + ' 个气瓶已过期')
    if (uncheckCount > 0) warnings.push('⚠️ ' + uncheckCount + ' 个气瓶长期未安检')
    return warnings
  },

  /* 获取今天的 YYYY-MM-DD 格式字符串 */
  getToday: function() {
    var d = new Date()
    return d.getFullYear() + '-' + this.pad(d.getMonth() + 1) + '-' + this.pad(d.getDate())
  },

  /* 获取一年前的日期字符串 */
  getOneYearAgo: function(today) {
    var parts = today.split('-')
    var d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
    d.setFullYear(d.getFullYear() - 1)
    return d.getFullYear() + '-' + this.pad(d.getMonth() + 1) + '-' + this.pad(d.getDate())
  },

  /* 数字补零工具函数 */
  pad: function(n) {
    return n < 10 ? '0' + n : '' + n
  },

  /* ============================
     页面跳转函数
     ============================ */

  /* 通用跳转：从 data-path 属性读取目标路径 */
  goTo: function(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.path })
  },

  /* 跳转到气瓶详情页，传递气瓶编码作为参数 */
  goToCylinderDetail: function(e) {
    var c = e.currentTarget.dataset.cylinder
    wx.navigateTo({ url: '/pages/user/cylinderDetail/cylinderDetail?code=' + c.code })
  },

  /* 跳转到订单详情页（送气工使用），传递订单 ID */
  goToOrderDetail: function(e) {
    var o = e.currentTarget.dataset.order
    wx.navigateTo({ url: '/pages/worker/taskDetail/taskDetail?orderId=' + o.id })
  },

  /* ============================
     退出登录
     清除 Storage 中的所有数据并跳回登录页
     ============================ */
  handleLogout: function() {
    var self = this
    wx.showModal({
      title: '退出登录',
      content: '确定要退出吗？',
      success: function(res) {
        if (res.confirm) {
          wx.clearStorageSync()
          wx.redirectTo({ url: '/pages/login/login' })
        }
      }
    })
  }
})
