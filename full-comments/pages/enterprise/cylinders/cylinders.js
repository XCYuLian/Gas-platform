/* ============================================================
   气瓶管理页 - 企业视角
   功能：展示企业管辖的所有气瓶
   学习重点：企业 ID 过滤、列表渲染
   ============================================================ */

Page({
  data: {
    cylinders: []   /* 气瓶列表 */
  },

  /**
   * onShow: 每次显示页面时重新加载
   * 确保添加/删除气瓶后数据实时更新
   */
  onShow: function() {
    var self = this
    var userInfo = wx.getStorageSync('userInfo')
    var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')

    /* 筛选属于当前企业的气瓶 */
    var myCylinders = []
    for (var i = 0; i < cylinders.length; i++) {
      if (cylinders[i].entId === userInfo.id) myCylinders.push(cylinders[i])
    }

    self.setData({ cylinders: myCylinders })
  }
})
