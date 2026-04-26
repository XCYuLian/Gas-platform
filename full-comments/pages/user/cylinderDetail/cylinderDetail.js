/* ============================================================
   气瓶详情页
   功能：展示单个气瓶的完整信息
   学习重点：页面间参数传递（options）、数据查找
   ============================================================ */

Page({
  data: {
    cylinder: null,   /* 气瓶对象 */
    code: ''           /* 气瓶编号（URL 参数） */
  },

  /**
   * onLoad: 页面加载时从 options 获取气瓶编号
   * 然后在 Storage 中查找对应的气瓶数据
   */
  onLoad: function(options) {
    var self = this
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')

    /* 遍历查找指定编号的气瓶 */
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
