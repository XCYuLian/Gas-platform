/* ============================================================
   送气工管理页 - 企业视角
   功能：查看所有送气工、添加新送气工、删除送气工
   学习重点：表单双向绑定、企业数据管理
   ============================================================ */

var database = require('../../../services/database')
var WorkerService = database.WorkerService

Page({
  data: {
    workers: [],   /* 送气工列表 */
    name: '',      /* 新增送气工的姓名 */
    phone: ''      /* 新增送气工的电话 */
  },

  /* onShow: 每次显示页面时重新加载送气工列表 */
  onShow: function() {
    this.loadWorkers()
  },

  /**
   * 加载当前企业的送气工列表
   * 直接从 Storage 读取并过滤
   */
  loadWorkers: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var workers = JSON.parse(wx.getStorageSync('db_workers') || '[]')
    var myWorkers = []
    for (var i = 0; i < workers.length; i++) {
      if (workers[i].entId === userInfo.id) myWorkers.push(workers[i])
    }
    self.setData({ workers: myWorkers })
  },

  /* 输入姓名 */
  onNameInput: function(e) {
    this.setData({ name: e.detail.value })
  },

  /* 输入电话 */
  onPhoneInput: function(e) {
    this.setData({ phone: e.detail.value })
  },

  /**
   * 添加送气工
   * 验证 → 调用 WorkerService.add → 刷新列表
   */
  handleAdd: function() {
    var self = this
    if (!self.data.name || !self.data.phone) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }
    var userInfo = wx.getStorageSync('userInfo')
    WorkerService.add({
      name: self.data.name,
      phone: self.data.phone,
      entId: userInfo.id
    }).then(function() {
      wx.showToast({ title: '添加成功' })
      self.setData({ name: '', phone: '' })
      self.loadWorkers()
    })
  },

  /**
   * 删除送气工
   * 弹出确认框 → 调用 WorkerService.remove → 刷新列表
   */
  handleDelete: function(e) {
    var self = this
    wx.showModal({
      title: '提示',
      content: '确定要删除吗？',
      success: function(res) {
        if (res.confirm) {
          WorkerService.remove(e.currentTarget.dataset.id).then(function() {
            wx.showToast({ title: '已删除' })
            self.loadWorkers()
          })
        }
      }
    })
  }
})
