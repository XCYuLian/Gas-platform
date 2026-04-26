Page({
  data: { cylinder: null, code: '' },

  onLoad: function(options) {
    var self = this
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
    var cylinder = null
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].code === options.code) {
        cylinder = cylinders[i]
        break
      }
    }
    self.setData({ cylinder: cylinder, code: options.code })
  }
})
