var database = require('../../../services/database')
var WorkerService = database.WorkerService

Page({
  data: { workers: [], name: '', phone: '' },

  onShow: function() {
    this.loadWorkers()
  },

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

  onNameInput: function(e) {
    this.setData({ name: e.detail.value })
  },

  onPhoneInput: function(e) {
    this.setData({ phone: e.detail.value })
  },

  handleAdd: function() {
    var self = this
    if (!self.data.name || !self.data.phone) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }
    var userInfo = wx.getStorageSync('userInfo')
    WorkerService.add({ name: self.data.name, phone: self.data.phone, entId: userInfo.id }).then(function() {
      wx.showToast({ title: '添加成功' })
      self.setData({ name: '', phone: '' })
      self.loadWorkers()
    })
  },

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
