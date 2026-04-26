Page({
  data: { orders: [] },

  onShow: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var myOrders = []
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].userId === userInfo.id) myOrders.push(orders[i])
    }
    myOrders.sort(function(a, b) { return a.createTime > b.createTime ? -1 : 1 })
    self.setData({ orders: myOrders })
  }
})
