Page({
  data: {
    userInfo: null,
    role: '',
    userCylinders: [],
    userOrders: [],
    userWarnings: [],
    pendingOrders: 0,
    normalCount: 0,
    expiredCount: 0,
    deliveringCount: 0,
    totalCylinders: 0,
    totalExpired: 0,
    totalPending: 0,
    totalWorkers: 0,
    workerTasks: [],
    workerDone: 0
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    try {
      const userInfo = wx.getStorageSync('userInfo')
      console.log('[index] userInfo:', JSON.stringify(userInfo))
      if (!userInfo || !userInfo.id) {
        console.log('[index] 无用户信息，跳转登录页')
        wx.redirectTo({ url: '/pages/login/login' })
        return
      }
      this.setData({ userInfo: userInfo, role: userInfo.role })
      var loadFn = 'load' + userInfo.role
      console.log('[index] 调用加载函数:', loadFn)
      if (typeof this[loadFn] === 'function') {
        this[loadFn]()
      } else {
        console.error('[index] 未找到加载函数:', loadFn)
      }
    } catch (err) {
      console.error('[index] loadData 错误:', err)
    }
  },

  loaduser: function() {
    var self = this
    var userInfo = this.data.userInfo
    // 直接读取 Storage 而不是通过 service（避免 require 引用问题）
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var myCylinders = []
    var myOrders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].ownerId === userInfo.id) myCylinders.push(cylinders[i])
    }
    for (var j = 0; j < orders.length; j++) {
      if (orders[j].userId === userInfo.id) myOrders.push(orders[j])
    }
    var warnings = self.getWarnings(myCylinders)
    var normalCount = 0, expiredCount = 0, deliveringCount = 0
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

  loadenterprise: function() {
    var self = this
    var userInfo = this.data.userInfo
    var entId = userInfo.id
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var workers = JSON.parse(wx.getStorageSync('db_workers') || '[]')
    var myCylinders = [], myOrders = []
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
    var expiredCount = 0, pendingCount = 0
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

  loadworker: function() {
    var self = this
    var userInfo = this.data.userInfo
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var myTasks = [], doneCount = 0
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].workerId === userInfo.id) {
        if (orders[i].status !== '已完成') myTasks.push(orders[i])
        else doneCount++
      }
    }
    self.setData({ workerTasks: myTasks, workerDone: doneCount })
  },

  getWarnings: function(cylinders) {
    var today = this.getToday()
    var warnings = []
    var expiredCount = 0, uncheckCount = 0
    var oneYearAgo = this.getOneYearAgo(today)
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].expireDate < today) expiredCount++
      if (cylinders[i].lastCheck < oneYearAgo) uncheckCount++
    }
    if (expiredCount > 0) warnings.push('⚠️ ' + expiredCount + ' 个气瓶已过期')
    if (uncheckCount > 0) warnings.push('⚠️ ' + uncheckCount + ' 个气瓶长期未安检')
    return warnings
  },

  getToday: function() {
    var d = new Date()
    return d.getFullYear() + '-' + this.pad(d.getMonth() + 1) + '-' + this.pad(d.getDate())
  },

  getOneYearAgo: function(today) {
    var parts = today.split('-')
    var d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
    d.setFullYear(d.getFullYear() - 1)
    return d.getFullYear() + '-' + this.pad(d.getMonth() + 1) + '-' + this.pad(d.getDate())
  },

  pad: function(n) {
    return n < 10 ? '0' + n : '' + n
  },

  goTo: function(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.path })
  },

  goToCylinderDetail: function(e) {
    var c = e.currentTarget.dataset.cylinder
    wx.navigateTo({ url: '/pages/user/cylinderDetail/cylinderDetail?code=' + c.code })
  },

  goToOrderDetail: function(e) {
    var o = e.currentTarget.dataset.order
    wx.navigateTo({ url: '/pages/worker/taskDetail/taskDetail?orderId=' + o.id })
  },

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
