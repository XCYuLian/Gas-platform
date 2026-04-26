/* ============================================================
   数据库服务层 - 数据访问接口
   作用：封装所有数据操作（用户、气瓶、订单、送气工、统计）
   设计：当前使用 wx.setStorageSync 本地模拟数据库，
         切换真实后端时只需将 MOCK_ENABLED 设为 false，
         并在 API_BASE_URL 填写真实服务器地址即可。
   学习重点：面向接口编程，业务层不关心数据存储细节
   ============================================================ */

/* ==================== 配置常量 ==================== */

/* 开关：true=使用本地模拟数据，false=请求真实后端接口 */
var MOCK_ENABLED = true

/* 后端 API 基础地址（MOCK_ENABLED=false 时生效） */
var API_BASE_URL = 'https://api.example.com'


/* ==================== 通用请求函数 ==================== */

/**
 * 通用 HTTP 请求封装
 * 未来切换真实后端时，所有接口都通过此函数发送请求
 * 当前 Mock 模式下只打印日志，不实际发送
 *
 * @param {string} method  - HTTP 方法（GET/POST/PUT/DELETE）
 * @param {string} path    - API 路径（如 /user/login）
 * @param {object} data    - 请求体数据
 * @returns {Promise}      - 返回 Promise 对象
 */
function request(method, path, data) {
  /* 如果是 Mock 模式，不发起真实请求 */
  if (MOCK_ENABLED) {
    console.warn('[DB] Mock 模式，未实际请求: ' + method + ' ' + path)
    return Promise.resolve(null)
  }

  /* 非 Mock 模式：通过 wx.request 发送真实 HTTP 请求 */
  return new Promise(function(resolve, reject) {
    wx.request({
      url: API_BASE_URL + path,       /* 拼接完整的请求 URL */
      method: method,                  /* 请求方法 */
      data: data,                      /* 请求参数 */
      success: function(res) { resolve(res.data) },  /* 成功时 resolve */
      fail: function(err) { reject(err) }             /* 失败时 reject */
    })
  })
}


/* ============================================================
   用户接口 - UserService
   管理用户的注册、登录和信息查询
   ============================================================ */
var UserService = {

  /**
   * 登录/注册
   * 如果已存在相同 code 的用户则更新信息，否则创建新用户
   *
   * @param {object} userInfo - 用户信息（昵称、头像、手机号、角色等）
   * @returns {Promise}       - 返回包含用户 id 的用户对象
   */
  login: function(userInfo) {
    if (MOCK_ENABLED) {
      /* 从 Storage 读取所有已注册用户 */
      var users = JSON.parse(wx.getStorageSync('db_users') || '[]')
      var existing = null

      /* 查找是否已存在相同 code（微信登录凭证）的用户 */
      for (var i = 0; i < users.length; i++) {
        if (users[i].code === userInfo.code) {
          existing = users[i]
          break
        }
      }

      if (existing) {
        /* 已存在：合并更新用户信息 */
        for (var key in userInfo) {
          existing[key] = userInfo[key]
        }
        wx.setStorageSync('db_users', JSON.stringify(users))
        return Promise.resolve(existing)
      } else {
        /* 不存在：创建新用户，生成唯一 id */
        userInfo.id = 'U' + Date.now()
        users.push(userInfo)
        wx.setStorageSync('db_users', JSON.stringify(users))
        return Promise.resolve(userInfo)
      }
    }
    return request('POST', '/user/login', userInfo)
  },

  /**
   * 根据用户 ID 获取用户信息
   *
   * @param {string} userId - 用户唯一标识
   * @returns {Promise}     - 返回用户对象，未找到返回 null
   */
  getInfo: function(userId) {
    if (MOCK_ENABLED) {
      var users = JSON.parse(wx.getStorageSync('db_users') || '[]')
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === userId) return Promise.resolve(users[i])
      }
      return Promise.resolve(null)
    }
    return request('GET', '/user/' + userId)
  }
}


/* ============================================================
   气瓶接口 - CylinderService
   管理气瓶的增删改查，支持按用户和企业两种维度查询
   ============================================================ */
var CylinderService = {

  /**
   * 获取某个用户的气瓶列表（用户视角）
   * 通过 ownerId 字段过滤
   *
   * @param {string} userId - 用户 ID
   * @returns {Promise}     - 返回气瓶数组
   */
  getByUser: function(userId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].ownerId === userId) result.push(list[i])
      }
      return Promise.resolve(result)
    }
    return request('GET', '/cylinders?userId=' + userId)
  },

  /**
   * 获取某个企业的所有气瓶（企业视角）
   * 通过 entId 字段过滤
   *
   * @param {string} entId - 企业 ID
   * @returns {Promise}    - 返回气瓶数组
   */
  getByEnterprise: function(entId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].entId === entId) result.push(list[i])
      }
      return Promise.resolve(result)
    }
    return request('GET', '/cylinders?entId=' + entId)
  },

  /**
   * 根据气瓶编号查询单个气瓶
   *
   * @param {string} code - 气瓶编号（如 G001）
   * @returns {Promise}   - 返回气瓶对象，未找到返回 null
   */
  getByCode: function(code) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      for (var i = 0; i < list.length; i++) {
        if (list[i].code === code) return Promise.resolve(list[i])
      }
      return Promise.resolve(null)
    }
    return request('GET', '/cylinders/' + code)
  },

  /**
   * 添加新气瓶
   * 自动生成气瓶 id
   *
   * @param {object} cylinder - 气瓶信息
   * @returns {Promise}       - 返回添加后的气瓶对象
   */
  add: function(cylinder) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      cylinder.id = 'C' + Date.now()
      list.push(cylinder)
      wx.setStorageSync('db_cylinders', JSON.stringify(list))
      return Promise.resolve(cylinder)
    }
    return request('POST', '/cylinders', cylinder)
  },

  /**
   * 更新气瓶信息（按编号）
   *
   * @param {string} code - 气瓶编号
   * @param {object} data - 要更新的字段
   * @returns {Promise}   - 返回 true
   */
  update: function(code, data) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      for (var i = 0; i < list.length; i++) {
        if (list[i].code === code) {
          /* 遍历 data 的每个字段，逐个更新到气瓶对象 */
          for (var key in data) {
            list[i][key] = data[key]
          }
          break
        }
      }
      wx.setStorageSync('db_cylinders', JSON.stringify(list))
      return Promise.resolve(true)
    }
    return request('PUT', '/cylinders/' + code, data)
  },

  /**
   * 删除气瓶（按编号）
   *
   * @param {string} code - 要删除的气瓶编号
   * @returns {Promise}   - 返回 true
   */
  remove: function(code) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      var result = []

      /* 遍历原数组，只保留编号不同的气瓶（即删除了目标气瓶） */
      for (var i = 0; i < list.length; i++) {
        if (list[i].code !== code) result.push(list[i])
      }

      wx.setStorageSync('db_cylinders', JSON.stringify(result))
      return Promise.resolve(true)
    }
    return request('DELETE', '/cylinders/' + code)
  },

  /**
   * 获取所有气瓶（企业管理员用）
   *
   * @returns {Promise} - 返回全部气瓶数组
   */
  getAll: function() {
    if (MOCK_ENABLED) {
      return Promise.resolve(JSON.parse(wx.getStorageSync('db_cylinders') || '[]'))
    }
    return request('GET', '/cylinders')
  }
}


/* ============================================================
   送气工接口 - WorkerService
   企业管理送气工的增删操作
   ============================================================ */
var WorkerService = {

  /**
   * 获取企业的所有送气工
   *
   * @param {string} entId - 企业 ID
   * @returns {Promise}    - 返回送气工数组
   */
  getByEnterprise: function(entId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_workers') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].entId === entId) result.push(list[i])
      }
      return Promise.resolve(result)
    }
    return request('GET', '/workers?entId=' + entId)
  },

  /**
   * 添加送气工
   *
   * @param {object} worker - 送气工信息（姓名、电话、所属企业）
   * @returns {Promise}     - 返回添加后的送气工对象
   */
  add: function(worker) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_workers') || '[]')
      worker.id = 'W' + Date.now()
      list.push(worker)
      wx.setStorageSync('db_workers', JSON.stringify(list))
      return Promise.resolve(worker)
    }
    return request('POST', '/workers', worker)
  },

  /**
   * 删除送气工
   *
   * @param {string} workerId - 送气工 ID
   * @returns {Promise}       - 返回 true
   */
  remove: function(workerId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_workers') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].id !== workerId) result.push(list[i])
      }
      wx.setStorageSync('db_workers', JSON.stringify(result))
      return Promise.resolve(true)
    }
    return request('DELETE', '/workers/' + workerId)
  }
}


/* ============================================================
   订单接口 - OrderService
   管理送气订单的创建、查询、状态更新和分配
   ============================================================ */
var OrderService = {

  /**
   * 创建新订单
   * 自动生成订单编号、设置初始状态为"待接单"
   *
   * @param {object} order - 订单信息
   * @returns {Promise}    - 返回创建后的订单对象
   */
  create: function(order) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_orders') || '[]')

      /* 自动生成订单号：ORD + 时间戳，保证唯一 */
      order.id = 'ORD' + Date.now()

      /* 新订单默认状态为"待接单" */
      order.status = '待接单'

      /* 记录下单时间 */
      order.createTime = new Date().toLocaleString()

      /* 插入到数组最前面（最新的订单在最上面） */
      list.unshift(order)

      wx.setStorageSync('db_orders', JSON.stringify(list))
      return Promise.resolve(order)
    }
    return request('POST', '/orders', order)
  },

  /**
   * 获取某个用户的订单
   *
   * @param {string} userId - 用户 ID
   * @returns {Promise}     - 返回订单数组
   */
  getByUser: function(userId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_orders') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].userId === userId) result.push(list[i])
      }
      return Promise.resolve(result)
    }
    return request('GET', '/orders?userId=' + userId)
  },

  /**
   * 获取某个企业的所有订单
   *
   * @param {string} entId - 企业 ID
   * @returns {Promise}    - 返回订单数组
   */
  getByEnterprise: function(entId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_orders') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].entId === entId) result.push(list[i])
      }
      return Promise.resolve(result)
    }
    return request('GET', '/orders?entId=' + entId)
  },

  /**
   * 获取某个送气工的任务（被分配的订单）
   *
   * @param {string} workerId - 送气工 ID
   * @returns {Promise}       - 返回订单数组
   */
  getByWorker: function(workerId) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_orders') || '[]')
      var result = []
      for (var i = 0; i < list.length; i++) {
        if (list[i].workerId === workerId) result.push(list[i])
      }
      return Promise.resolve(result)
    }
    return request('GET', '/orders?workerId=' + workerId)
  },

  /**
   * 更新订单状态
   * 状态流转：待接单 → 配送中 → 已完成
   * 完成后自动记录完成时间
   *
   * @param {string} orderId    - 订单 ID
   * @param {string} status     - 目标状态
   * @param {object} workerInfo - 送气工信息（分配时传入）
   * @returns {Promise}         - 返回 true
   */
  updateStatus: function(orderId, status, workerInfo) {
    if (MOCK_ENABLED) {
      var list = JSON.parse(wx.getStorageSync('db_orders') || '[]')

      for (var i = 0; i < list.length; i++) {
        if (list[i].id === orderId) {
          /* 更新状态 */
          list[i].status = status

          /* 如果有送气工信息，一并更新 */
          if (workerInfo) {
            list[i].workerId = workerInfo.workerId
            list[i].workerName = workerInfo.workerName
          }

          /* 状态变为"已完成"时，记录完成时间 */
          if (status === '已完成') {
            list[i].completeTime = new Date().toLocaleString()
          }

          break
        }
      }

      wx.setStorageSync('db_orders', JSON.stringify(list))
      return Promise.resolve(true)
    }
    return request('PUT', '/orders/' + orderId + '/status', { status: status })
  },

  /**
   * 分配送气工（接单操作）
   * 实质是调用 updateStatus 将状态改为"配送中"
   *
   * @param {string} orderId   - 订单 ID
   * @param {string} workerId  - 送气工 ID
   * @param {string} workerName - 送气工姓名
   * @returns {Promise}        - 返回 true
   */
  assign: function(orderId, workerId, workerName) {
    return this.updateStatus(orderId, '配送中', {
      workerId: workerId,
      workerName: workerName
    })
  }
}


/* ============================================================
   统计接口 - StatsService
   为企业提供仪表盘所需的统计数据
   ============================================================ */
var StatsService = {

  /**
   * 获取企业仪表盘数据
   * 统计内容包括：总气瓶数、过期气瓶数、待配送订单数、送气工人数
   *
   * @param {string} entId - 企业 ID
   * @returns {Promise}    - 返回统计对象
   */
  getDashboard: function(entId) {
    if (MOCK_ENABLED) {
      /* 分别读取气瓶、订单、送气工数据 */
      var cylinders = JSON.parse(wx.getStorageSync('db_cylinders') || '[]')
      var orders = JSON.parse(wx.getStorageSync('db_orders') || '[]')
      var workers = JSON.parse(wx.getStorageSync('db_workers') || '[]')

      /* 按企业 ID 过滤数据 */
      var myCylinders = []
      var myOrders = []
      var myWorkers = []

      for (var i = 0; i < cylinders.length; i++) {
        if (cylinders[i].entId === entId) myCylinders.push(cylinders[i])
      }
      for (var j = 0; j < orders.length; j++) {
        if (orders[j].entId === entId) myOrders.push(orders[j])
      }
      for (var w = 0; w < workers.length; w++) {
        if (workers[w].entId === entId) myWorkers.push(workers[w])
      }

      /* 计算今天的日期字符串（YYYY-MM-DD 格式） */
      var today = new Date()
      var y = today.getFullYear()
      var m = (today.getMonth() + 1 < 10 ? '0' : '') + (today.getMonth() + 1)
      var d = (today.getDate() < 10 ? '0' : '') + today.getDate()
      var todayStr = y + '-' + m + '-' + d

      /* 统计过期气瓶数量 */
      var expiredCount = 0
      for (var k = 0; k < myCylinders.length; k++) {
        if (myCylinders[k].expireDate < todayStr) expiredCount++
      }

      /* 统计待配送订单数量 */
      var pendingCount = 0
      for (var l = 0; l < myOrders.length; l++) {
        if (myOrders[l].status === '待接单') pendingCount++
      }

      /* 组装并返回统计数据 */
      return Promise.resolve({
        totalCylinders: myCylinders.length,    /* 总气瓶数 */
        expiredCylinders: expiredCount,         /* 已过期数 */
        pendingOrders: pendingCount,            /* 待配送数 */
        totalWorkers: myWorkers.length,         /* 送气工人数 */
        deliveringOrders: 0,                    /* 配送中数（预留） */
        completedOrders: 0                      /* 已完成数（预留） */
      })
    }
    return request('GET', '/stats/dashboard?entId=' + entId)
  }
}


/* ============================================================
   模拟数据初始化函数
   作用：首次启动时向 Storage 写入预置的示例数据
   条件：仅在 MOCK_ENABLED=true 且未初始化过时执行
   学习重点：理解小程序本地数据持久化方式
   ============================================================ */

function initMockData() {
  /* Mock 模式关闭时跳过 */
  if (!MOCK_ENABLED) return

  /* 已初始化过则跳过（防止重复写入） */
  if (wx.getStorageSync('db_inited')) return

  console.log('[DB] 初始化模拟数据...')

  /* ===== 预置气瓶数据（5个） ===== */
  var cylinders = [
    {
      id: 'C001',                    /* 气瓶唯一标识 */
      code: 'G001',                  /* 气瓶编号（用户可见） */
      ownerId: 'U001',               /* 所属用户 ID */
      ownerName: '张三',             /* 所属用户姓名 */
      address: '阳光小区3栋502',      /* 安装地址 */
      entId: 'E001',                 /* 所属企业 ID */
      expireDate: '2025-12-31',      /* 有效期（用于到期提醒） */
      status: '正常',                /* 状态：正常 / 过期 */
      lastCheck: '2024-01-15'        /* 上次安检日期 */
    },
    { id: 'C002', code: 'G002', ownerId: 'U001', ownerName: '张三', address: '阳光小区3栋502', entId: 'E001', expireDate: '2024-01-01', status: '过期', lastCheck: '2022-12-10' },
    { id: 'C003', code: 'G003', ownerId: 'U002', ownerName: '李四', address: '幸福路12号', entId: 'E001', expireDate: '2026-03-15', status: '正常', lastCheck: '2024-02-20' },
    { id: 'C004', code: 'G004', ownerId: 'U002', ownerName: '李四', address: '幸福路12号', entId: 'E001', expireDate: '2025-06-30', status: '正常', lastCheck: '2023-06-15' },
    { id: 'C005', code: 'G005', ownerId: 'U003', ownerName: '王五', address: '人民路55号', entId: 'E001', expireDate: '2024-01-15', status: '过期', lastCheck: '2023-01-10' }
  ]

  /* ===== 预置送气工数据（2人） ===== */
  var workers = [
    { id: 'W001', name: '小刘', phone: '13800138001', entId: 'E001' },
    { id: 'W002', name: '小陈', phone: '13800138002', entId: 'E001' }
  ]

  /* ===== 预置订单数据（3条，覆盖所有状态） ===== */
  var orders = [
    { id: 'ORD1712345678', userId: 'U001', userName: '张三', userPhone: '13900139001', address: '阳光小区3栋502', cylinderCode: 'G001', status: '待接单', entId: 'E001', workerId: '', workerName: '', createTime: '2024-03-20 14:30', completeTime: '' },
    { id: 'ORD1712345679', userId: 'U002', userName: '李四', userPhone: '13900139002', address: '幸福路12号', cylinderCode: 'G003', status: '配送中', entId: 'E001', workerId: 'W001', workerName: '小刘', createTime: '2024-03-19 10:00', completeTime: '' },
    { id: 'ORD1712345680', userId: 'U003', userName: '王五', userPhone: '13900139003', address: '人民路55号', cylinderCode: 'G005', status: '已完成', entId: 'E001', workerId: 'W002', workerName: '小陈', createTime: '2024-03-18 09:00', completeTime: '2024-03-18 15:30' }
  ]

  /* 写入 Storage，数据持久化到本地 */
  wx.setStorageSync('db_cylinders', JSON.stringify(cylinders))
  wx.setStorageSync('db_workers', JSON.stringify(workers))
  wx.setStorageSync('db_orders', JSON.stringify(orders))
  wx.setStorageSync('db_inited', true)  /* 标记已初始化 */

  console.log('[DB] 模拟数据初始化完成')
}


/* ============================================================
   导出模块接口
   其他页面通过 require() 引入这些服务
   示例：var db = require('../../services/database')
   ============================================================ */

module.exports = {
  MOCK_ENABLED: MOCK_ENABLED,    /* Mock 开关 */
  UserService: UserService,       /* 用户服务 */
  CylinderService: CylinderService, /* 气瓶服务 */
  WorkerService: WorkerService,   /* 送气工服务 */
  OrderService: OrderService,     /* 订单服务 */
  StatsService: StatsService,     /* 统计服务 */
  initMockData: initMockData      /* 数据初始化函数 */
}
