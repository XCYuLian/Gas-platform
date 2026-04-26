var database = require('../../services/database')
var UserService = database.UserService
var initMockData = database.initMockData

Page({
  data: {
    step: 1,
    avatarUrl: '',
    nickName: '',
    phone: '',
    role: '',
    roleName: '',
    canSubmit: false
  },

  onLoad: function() {
    initMockData()
  },

  onChooseAvatar: function(e) {
    this.setData({ avatarUrl: e.detail.avatarUrl })
    this.checkStep1()
  },

  onNicknameInput: function(e) {
    this.setData({ nickName: e.detail.value })
    this.checkStep1()
  },

  onPhoneInput: function(e) {
    this.setData({ phone: e.detail.value })
    this.checkStep1()
  },

  checkStep1: function() {
    var d = this.data
    this.setData({
      canSubmit: !!(d.nickName && d.avatarUrl && d.phone && d.phone.length === 11 && d.role)
    })
  },

  selectRole: function(e) {
    var role = e.currentTarget.dataset.role
    var roleMap = {
      user: { name: '个人用户', desc: '使用燃气、申请送气' },
      enterprise: { name: '企业', desc: '管理气瓶、送气工、订单' },
      worker: { name: '送气工', desc: '配送任务、更新状态' }
    }
    this.setData({
      role: role,
      roleName: roleMap[role].name
    })
    this.checkStep1()
  },

  confirmRole: function() {
    if (!this.data.role) {
      wx.showToast({ title: '请选择一个角色', icon: 'none' })
      return
    }
    this.setData({ step: 2 })
  },

  backToStep1: function() {
    this.setData({ step: 1 })
  },

  handleLogin: function() {
    var self = this
    var d = self.data
    if (!d.nickName || !d.avatarUrl || !d.phone || !d.role) {
      wx.showToast({ title: '请完善信息', icon: 'none' })
      return
    }

    wx.showLoading({ title: '登录中...' })

    wx.login({
      success: function(res) {
        if (res.code) {
          var userInfo = {
            nickName: d.nickName,
            avatarUrl: d.avatarUrl,
            phone: d.phone,
            role: d.role,
            roleName: d.roleName,
            code: res.code,
            loginTime: new Date().toLocaleString()
          }

          UserService.login(userInfo).then(function(saved) {
            userInfo.id = saved.id
            wx.setStorageSync('userInfo', userInfo)
            wx.hideLoading()
            wx.redirectTo({ url: '/pages/index/index' })
          }).catch(function(err) {
            wx.hideLoading()
            console.error('登录失败:', err)
            wx.showToast({ title: '登录失败', icon: 'none' })
          })
        } else {
          wx.hideLoading()
          wx.showToast({ title: '登录失败，请重试', icon: 'none' })
        }
      },
      fail: function() {
        wx.hideLoading()
        wx.showToast({ title: '网络异常', icon: 'none' })
      }
    })
  }
})
