var database = require('../../../services/database')
var OrderService = database.OrderService

Page({
  data: {
    order: null,
    userInfo: null,
    orderStatusClass: ''
  },

  onLoad: function(options) {
    var userInfo = wx.getStorageSync('userInfo')
    this.setData({ userInfo: userInfo })
    this.loadOrder(options.orderId)
  },

  loadOrder: function(orderId) {
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var order = null
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === orderId) { order = orders[i]; break }
    }
    var classMap = { '待接单': 'pending', '配送中': 'delivering', '已完成': 'done' }
    this.setData({
      order: order,
      orderStatusClass: classMap[order ? order.status : ''] || ''
    })
  },

  handleAccept: function() {
    var self = this
    var order = self.data.order
    var userInfo = self.data.userInfo
    OrderService.assign(order.id, userInfo.id, userInfo.nickName).then(function() {
      wx.showToast({ title: '已接单' })
      self.loadOrder(order.id)
    })
  },

  handleDeliver: function() {
    var self = this
    var order = self.data.order
    OrderService.updateStatus(order.id, '配送中').then(function() {
      wx.showToast({ title: '状态已更新' })
      self.loadOrder(order.id)
    })
  },

  handleComplete: function() {
    var self = this
    var order = self.data.order
    OrderService.updateStatus(order.id, '已完成').then(function() {
      wx.showToast({ title: '送达确认成功' })
      self.loadOrder(order.id)
    })
  }
})
