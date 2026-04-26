/* ============================================================
   订单管理页 - 企业视角
   功能：展示企业所有订单，支持按状态筛选
   学习重点：tabs 筛选、filter 逻辑、手动排序
   ============================================================ */

var database = require('../../../services/database')

Page({
  data: {
    orders: [],          /* 全部订单 */
    filter: '全部',       /* 当前筛选标签 */
    filteredOrders: []   /* 筛选后的订单列表 */
  },

  /**
   * onShow: 每次显示页面时加载数据
   */
  onShow: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')

    /* 筛选当前企业的订单 */
    var myOrders = []
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].entId === userInfo.id) myOrders.push(orders[i])
    }

    /* 按时间倒序 */
    myOrders.sort(function(a, b) {
      return a.createTime > b.createTime ? -1 : 1
    })

    self.setData({ orders: myOrders })
    self.applyFilter()
  },

  /**
   * 切换筛选标签
   * 点击 tab 时触发，更新 filter 并重新筛选
   */
  setFilter: function(e) {
    this.setData({ filter: e.currentTarget.dataset.filter })
    this.applyFilter()
  },

  /**
   * 执行筛选逻辑
   * filter=全部 直接返回全部订单
   * 否则按状态字段匹配
   */
  applyFilter: function() {
    var filter = this.data.filter
    var orders = this.data.orders
    var result = []

    if (filter === '全部') {
      result = orders
    } else {
      for (var i = 0; i < orders.length; i++) {
        if (orders[i].status === filter) result.push(orders[i])
      }
    }

    this.setData({ filteredOrders: result })
  }
})
