/* ============================================================
   申请送气页 - 用户下单
   功能：选择气瓶 → 填写地址和电话 → 提交订单
   学习重点：picker 选择器、表单验证、OrderService.create 的使用
   ============================================================ */

var database = require('../../../services/database')
var OrderService = database.OrderService

Page({
  /* ============================
     页面数据
     ============================ */
  data: {
    userInfo: null,          /* 当前用户信息 */
    cylinders: [],            /* 当前用户的正常气瓶列表 */
    cylinderNames: [],        /* 气瓶编号数组（供 picker 使用） */
    selectedIndex: -1,        /* 选中的气瓶索引 */
    selectedCylinder: '',     /* 选中的气瓶编号 */
    address: '',              /* 送气地址 */
    phone: '',                /* 联系电话 */
    submitting: false         /* 是否正在提交（防止重复点击） */
  },

  /* ============================
     onLoad: 页面加载时读取用户的气瓶列表
     ============================ */
  onLoad: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    self.setData({ userInfo: userInfo, phone: userInfo.phone || '' })

    /* 从 Storage 读取所有气瓶，筛选属于当前用户且状态为"正常"的 */
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var myCylinders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].ownerId === userInfo.id && cylinders[i].status === '正常') {
        myCylinders.push(cylinders[i])
      }
    }

    /* 提取气瓶编号列表供 picker 渲染 */
    var names = []
    for (var j = 0; j < myCylinders.length; j++) {
      names.push(myCylinders[j].code)
    }
    self.setData({ cylinders: myCylinders, cylinderNames: names })
  },

  /* ============================
     事件处理函数
     ============================ */

  /**
   * picker 选择器变更事件
   * e.detail.value 是选中项的索引
   */
  onCylinderChange: function(e) {
    var idx = e.detail.value
    var cylinder = this.data.cylinders[idx]
    this.setData({
      selectedIndex: idx,
      selectedCylinder: cylinder ? cylinder.code : ''
    })
  },

  /* 输入送气地址 */
  onAddressInput: function(e) {
    this.setData({ address: e.detail.value })
  },

  /* 输入联系电话 */
  onPhoneInput: function(e) {
    this.setData({ phone: e.detail.value })
  },

  /**
   * 提交订单
   * 验证 → 调用 OrderService.create → 成功提示并返回
   */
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
      /* 1.5秒后返回上一页 */
      setTimeout(function() { wx.navigateBack() }, 1500)
    })
  }
})
