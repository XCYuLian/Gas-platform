/* ============================================================
   任务详情页 - 送气工视角
   功能：查看订单详情、接单、更新配送状态、确认送达
   状态流转：待接单 → 配送中 → 已完成
   学习重点：订单状态机、角色感知操作按钮
   ============================================================ */

var database = require('../../../services/database')
var OrderService = database.OrderService

Page({
  data: {
    order: null,              /* 当前订单对象 */
    userInfo: null,           /* 当前送气工信息 */
    orderStatusClass: ''      /* 状态标签的 CSS 类名（pending/delivering/done） */
  },

  /**
   * onLoad: 页面加载时通过 URL 参数获取订单 ID
   * @param {object} options - 页面参数 { orderId: 'xxx' }
   */
  onLoad: function(options) {
    var userInfo = wx.getStorageSync('userInfo')
    this.setData({ userInfo: userInfo })
    this.loadOrder(options.orderId)
  },

  /**
   * 加载订单详情
   * 从 Storage 查找指定 ID 的订单
   * 同时计算状态标签的 CSS 类名
   */
  loadOrder: function(orderId) {
    var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
    var order = null
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === orderId) {
        order = orders[i]
        break
      }
    }

    /* 状态中文名 → CSS 类名的映射 */
    var classMap = {
      '待接单': 'pending',
      '配送中': 'delivering',
      '已完成': 'done'
    }

    this.setData({
      order: order,
      orderStatusClass: classMap[order ? order.status : ''] || ''
    })
  },

  /**
   * 接单：送气工接受配送任务
   * 调用 assign 将订单状态改为"配送中"并分配送气工
   */
  handleAccept: function() {
    var self = this
    var order = self.data.order
    var userInfo = self.data.userInfo
    OrderService.assign(order.id, userInfo.id, userInfo.nickName).then(function() {
      wx.showToast({ title: '已接单' })
      self.loadOrder(order.id)
    })
  },

  /**
   * 确认配送中：送气工开始配送
   * 将订单状态从"配送中"更新为"配送中"（保留操作入口）
   */
  handleDeliver: function() {
    var self = this
    var order = self.data.order
    OrderService.updateStatus(order.id, '配送中').then(function() {
      wx.showToast({ title: '状态已更新' })
      self.loadOrder(order.id)
    })
  },

  /**
   * 确认送达：送气工完成配送
   * 状态变为"已完成"，自动记录完成时间
   */
  handleComplete: function() {
    var self = this
    var order = self.data.order
    OrderService.updateStatus(order.id, '已完成').then(function() {
      wx.showToast({ title: '送达确认成功' })
      self.loadOrder(order.id)
    })
  }
})
