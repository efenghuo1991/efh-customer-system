import request from '../request'

// 判断是否使用模拟数据
const USE_MOCK = false

// 模拟用户数据
const mockUserInfo = {
  id: '1',
  nickname: '张三',
  phone: '13800138000'
}

// 模拟会员卡数据
const mockCards = [
  {
    id: '1',
    name: '储值金卡',
    type: 'StoredValue',
    balance: '1000.00',
    validityDate: '2025-03-20'
  },
  {
    id: '2',
    name: '美容套餐卡',
    type: 'Times',
    balance: 8,
    validityDate: '2024-09-20'
  }
]

// 模拟消费记录
const mockOrders = Array.from({ length: 20 }, (_, i) => ({
  id: `order_${i + 1}`,
  type: 'consume',
  amount: (Math.random() * 1000).toFixed(2),
  createTime: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').split('.')[0],
  storeName: i % 2 === 0 ? '天河店' : '越秀店',
  status: 'completed'
}))

// 模拟充值记录
const mockRechargeRecords = Array.from({ length: 10 }, (_, i) => ({
  id: `recharge_${i + 1}`,
  type: 'recharge',
  amount: (Math.random() * 2000).toFixed(2),
  createTime: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').split('.')[0],
  storeName: i % 2 === 0 ? '天河店' : '越秀店',
  status: 'completed'
}))

// API 实现
const apiImpl = {
  // 获取用户限制信息
  getLimits: () => {
    return request({
      url: '/api/user/limits',
      method: 'GET'
    })
  },

  // 获取当前会员等级
  getCurrentLevel: () => {
    return request({
      url: '/api/user/level/current',
      method: 'GET'
    })
  },

  // 获取所有会员等级
  getLevels: () => {
    return request({
      url: '/api/user/levels',
      method: 'GET'
    })
  },

  // 升级会员
  upgrade: (levelId) => {
    return request({
      url: '/api/user/level/upgrade',
      method: 'POST',
      data: { levelId }
    })
  },

  // 获取用户信息
  info: () => {
    return request({
      url: '/api/user/info',
      method: 'GET'
    })
  },

  // 获取消费记录
  getOrders: (params) => {
    return request({
      url: '/api/user/orders',
      method: 'GET',
      data: params
    })
  },

  // 获取充值记录
  getRechargeRecords: (params) => {
    return request({
      url: '/api/user/recharge-records',
      method: 'GET',
      data: params
    })
  },

  // 更新用户信息
  updateUserInfo: (data) => {
    return request({
      url: '/api/user/info',
      method: 'PUT',
      data
    })
  },

  // 更新用户头像
  updateAvatar: (data) => {
    return request({
      url: '/api/user/avatar',
      method: 'POST',
      filePath: data.avatarUrl ? data.avatarUrl : data.file,
      name: 'file'
    })
  },

  // 创建会员升级订单
  createUpgradeOrder(data) {
    return request({
      url: '/api/user/level/upgrade/order',
      method: 'POST',
      data
    })
  },

  // 更新隐私设置
  updatePrivacySettings(data) {
    return request({
      url: '/api/user/privacy-settings',
      method: 'PUT',
      data
    })
  },
  // 获取手机号
  getPhoneNumber: (data) => {
    return request({
      url: '/api/user/phone',
      method: 'POST',
      data
    })
  },
}

// Mock 实现也需要添加对应的方法
const mockImpl = {
  // 获取用户信息
  async info() {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockUserInfo
  },

  // 获取用户的会员卡列表
  async getCards() {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockCards
  },

  // 获取消费记录
  async getOrders(params = {}) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const { page = 1, pageSize = 10 } = params
    const start = (page - 1) * pageSize
    const end = start + pageSize

    return {
      list: mockOrders.slice(start, end),
      total: mockOrders.length,
      page,
      pageSize
    }
  },

  // 获取充值记录
  async getRechargeRecords(params = {}) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const { page = 1, pageSize = 10 } = params
    const start = (page - 1) * pageSize
    const end = start + pageSize

    return {
      list: mockRechargeRecords.slice(start, end),
      total: mockRechargeRecords.length,
      page,
      pageSize
    }
  },

  // 更新用户信息
  async updateUserInfo(data) {
    await new Promise(resolve => setTimeout(resolve, 500))
    Object.assign(mockUserInfo, data)
    return { success: true }
  },

  // 更新用户头像
  async updateAvatar(data) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const avatarUrl = data.avatarUrl || 'https://example.com/mock-avatar.jpg'
    mockUserInfo.avatarUrl = avatarUrl
    return avatarUrl
  },

  // 创建会员升级订单
  async createUpgradeOrder(data) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      orderId: 'mock_order_' + Date.now(),
      timeStamp: '' + Math.floor(Date.now() / 1000),
      nonceStr: 'mock_nonce_' + Date.now(),
      package: 'prepay_id=mock_prepay_id',
      signType: 'MD5',
      paySign: 'mock_sign_' + Date.now()
    }
  },

  // 更新隐私设置
  async updatePrivacySettings(data) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return { success: true }
  },

  // 获取手机号
  async getPhoneNumber() {
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      phoneNumber: '13800138000'
    }
  },
}

// 导出根据环境选择的实现
export default USE_MOCK ? mockImpl : apiImpl