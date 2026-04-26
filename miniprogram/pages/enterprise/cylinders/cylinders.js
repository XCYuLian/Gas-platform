Page({
  data: { cylinders: [] },

  onShow: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var myCylinders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].entId === userInfo.id) myCylinders.push(cylinders[i])
    }
    self.setData({ cylinders: myCylinders })
  }
})
