var database = require('../../../services/database')

Page({
  data: {
    orders: [],
    filter: '全部',
    filteredOrders: []
  },

  onShow: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var myOrders = []
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].entId === userInfo.id) myOrders.push(orders[i])
    }
    myOrders.sort(function(a, b) { return a.createTime > b.createTime ? -1 : 1 })
    self.setData({ orders: myOrders })
    self.applyFilter()
  },

  setFilter: function(e) {
    this.setData({ filter: e.currentTarget.dataset.filter })
    this.applyFilter()
  },

  applyFilter: function() {
    var self = this
    var filter = self.data.filter
    var orders = self.data.orders
    var result = []
    if (filter === '全部') {
      result = orders
    } else {
      for (var i = 0; i < orders.length; i++) {
        if (orders[i].status === filter) result.push(orders[i])
      }
    }
    self.setData({ filteredOrders: result })
  }
})
