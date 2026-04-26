/* ============================================================
   登录页逻辑
   功能：两步式注册流程
         第一步：选择头像、输入昵称、手机号、选择角色
         第二步：确认信息、调用微信登录、保存用户数据
   学习重点：表单验证、wx.login 流程、wx.setStorageSync 持久化
   ============================================================ */

/* 引入数据库服务层，用于登录时保存用户信息 */
var database = require('../../services/database')
var UserService = database.UserService
var initMockData = database.initMockData

Page({
  /* ============================
     页面数据
     所有在 WXML 中使用的变量都需要在 data 中声明
     ============================ */
  data: {
    step: 1,                /* 当前步骤：1=填写信息，2=确认登录 */
    avatarUrl: '',           /* 用户选择的头像 URL */
    nickName: '',            /* 用户输入的昵称 */
    phone: '',               /* 用户输入的手机号 */
    role: '',                /* 用户选择的角色（user/enterprise/worker） */
    roleName: '',            /* 角色的中文名称（个人用户/企业/送气工） */
    canSubmit: false         /* 信息是否完整，控制"下一步"按钮是否可点击 */
  },

  /* ============================
     onLoad: 页面加载时触发
     只执行一次，适合做初始化工作
     ============================ */
  onLoad: function() {
    /* 初始化模拟数据（首次使用时写入预置数据） */
    initMockData()
  },

  /* ------------------------------------------
     事件处理函数
     每个函数对应 WXML 中的一个 bind/bindtap 事件
     ------------------------------------------ */

  /**
   * 监听头像选择组件
   * open-type="chooseAvatar" 是微信官方头像填写能力
   * 用户点击头像按钮后会触发此事件
   */
  onChooseAvatar: function(e) {
    /* e.detail.avatarUrl 是用户选择的头像临时路径 */
    this.setData({ avatarUrl: e.detail.avatarUrl })
    /* 每次修改后检查表单是否完整 */
    this.checkStep1()
  },

  /**
   * 监听昵称输入
   * type="nickname" 是微信官方昵称填写能力
   * 键盘会弹出昵称快捷输入
   */
  onNicknameInput: function(e) {
    /* e.detail.value 是输入框当前内容 */
    this.setData({ nickName: e.detail.value })
    this.checkStep1()
  },

  /**
   * 监听手机号输入
   * type="number" 确保只弹出数字键盘
   */
  onPhoneInput: function(e) {
    this.setData({ phone: e.detail.value })
    this.checkStep1()
  },

  /**
   * 检查第一步信息是否完整
   * 四个条件同时满足才能继续：头像、昵称、11位手机号、角色
   * 学习重点：!! 的用法——将值转为布尔类型
   */
  checkStep1: function() {
    var d = this.data
    this.setData({
      canSubmit: !!(d.nickName && d.avatarUrl && d.phone && d.phone.length === 11 && d.role)
    })
  },

  /**
   * 选择角色
   * 角色卡片点击时触发，e.currentTarget.dataset.role 获取角色标识
   * 学习重点：data-xxx 自定义属性的取值方式
   */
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
    /* 选择角色后也要检查表单完整性 */
    this.checkStep1()
  },

  /**
   * 点击"下一步"按钮，进入确认信息步骤
   * 按钮已通过 disabled 属性控制，但这里仍有二次验证
   */
  confirmRole: function() {
    if (!this.data.role) {
      wx.showToast({ title: '请选择一个角色', icon: 'none' })
      return
    }
    this.setData({ step: 2 })
  },

  /**
   * 返回修改：从确认页回到信息填写页
   */
  backToStep1: function() {
    this.setData({ step: 1 })
  },

  /**
   * 执行微信登录，保存用户信息，跳转到主页
   *
   * 登录流程：
   * 1. 检查本地信息完整性
   * 2. 调用 wx.login 获取临时 code
   * 3. 将用户信息写入 UserService（模拟/真实后端）
   * 4. 保存到 Storage 供其他页面使用
   * 5. 跳转到主页
   *
   * 学习重点：wx.login 的用途和完整的登录链路
   */
  handleLogin: function() {
    var self = this
    var d = self.data

    /* 最后一道防线：检查信息是否完整 */
    if (!d.nickName || !d.avatarUrl || !d.phone || !d.role) {
      wx.showToast({ title: '请完善信息', icon: 'none' })
      return
    }

    /* 显示加载提示，防止重复点击 */
    wx.showLoading({ title: '登录中...' })

    /* wx.login：获取微信临时登录凭证 code */
    wx.login({
      success: function(res) {
        if (res.code) {
          /* 组装用户信息对象 */
          var userInfo = {
            nickName: d.nickName,       /* 昵称 */
            avatarUrl: d.avatarUrl,      /* 头像 URL */
            phone: d.phone,              /* 手机号 */
            role: d.role,                /* 角色标识 */
            roleName: d.roleName,        /* 角色名称 */
            code: res.code,              /* 微信登录凭证 */
            loginTime: new Date().toLocaleString()  /* 登录时间 */
          }

          /* 调用 UserService.login 保存用户（存到 Storage 或发到后端） */
          UserService.login(userInfo).then(function(saved) {
            /* 服务端返回的 id 覆盖本地（新用户时生成） */
            userInfo.id = saved.id

            /* 存入 Storage，后续页面可通过 wx.getStorageSync('userInfo') 读取 */
            wx.setStorageSync('userInfo', userInfo)

            wx.hideLoading()

            /* 跳转到主页，使用 redirectTo 确保不能返回登录页 */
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
