/* ============================================================
   我的订单页 - 用户视角
   功能：展示当前用户的所有订单，按时间倒序排列
   学习重点：wx:for 列表渲染、时间排序
   ============================================================ */

Page({
  data: {
    orders: []   /* 订单列表 */
  },

  /**
   * onShow: 每次显示页面时重新加载数据
   * 从其他页面返回时自动刷新列表
   */
  onShow: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')

    /* 筛选当前用户的订单 */
    var myOrders = []
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].userId === userInfo.id) myOrders.push(orders[i])
    }

    /* 按创建时间倒序排列（最新的在上面） */
    myOrders.sort(function(a, b) {
      return a.createTime > b.createTime ? -1 : 1
    })

    self.setData({ orders: myOrders })
  }
})
