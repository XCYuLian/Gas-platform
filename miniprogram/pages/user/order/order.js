var database = require('../../../services/database')
var OrderService = database.OrderService
var CylinderService = database.CylinderService

Page({
  data: {
    userInfo: null,
    cylinders: [],
    cylinderNames: [],
    selectedIndex: -1,
    selectedCylinder: '',
    address: '',
    phone: '',
    submitting: false
  },

  onLoad: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    self.setData({ userInfo: userInfo, phone: userInfo.phone || '' })

    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var myCylinders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].ownerId === userInfo.id && cylinders[i].status === '正常') {
        myCylinders.push(cylinders[i])
      }
    }
    var names = []
    for (var j = 0; j < myCylinders.length; j++) {
      names.push(myCylinders[j].code)
    }
    self.setData({ cylinders: myCylinders, cylinderNames: names })
  },

  onCylinderChange: function(e) {
    var idx = e.detail.value
    var cylinder = this.data.cylinders[idx]
    this.setData({
      selectedIndex: idx,
      selectedCylinder: cylinder ? cylinder.code : ''
    })
  },

  onAddressInput: function(e) {
    this.setData({ address: e.detail.value })
  },

  onPhoneInput: function(e) {
    this.setData({ phone: e.detail.value })
  },

  handleSubmit: function() {
    var self = this
    var d = self.data
    if (!d.selectedCylinder || !d.address || !d.phone) {
      wx.showToast({ title: '请完善信息', icon: 'none' })
      return
    }

    self.setData({ submitting: true })
    OrderService.create({
      userId: d.userInfo.id,
      userName: d.userInfo.nickName,
      userPhone: d.phone,
      address: d.address,
      cylinderCode: d.selectedCylinder,
      entId: d.userInfo.id
    }).then(function() {
      wx.showToast({ title: '下单成功！' })
      setTimeout(function() { wx.navigateBack() }, 1500)
    })
  }
})
