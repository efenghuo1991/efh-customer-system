import request from '../request'

// 判断是否使用模拟数据
const USE_MOCK = false// process.env.NODE_ENV !== 'production'

// 模拟数据
const mockStoreData = new Map()

// 模拟套餐数据
const mockPackages = {
  // 天河店套餐
  '1': [
    {
      id: '1001',
      storeId: '1',
      name: '基础护理套餐',
      price: '299.00',
      desc: '包含基础护理项目',
      createTime: '2024-03-18 12:00:00'
    },
    {
      id: '1002',
      storeId: '1',
      name: '高级护理套餐',
      price: '599.00',
      desc: '包含高级护理项目',
      createTime: '2024-03-17 14:20:00'
    }
  ],
  // 越秀店套餐
  '2': [
    {
      id: '2001',
      storeId: '2',
      name: '特色护理套餐',
      price: '399.00',
      desc: '包含特色护理项目',
      createTime: '2024-03-18 09:30:00'
    }
  ]
}

// 模拟营业统计数据
const mockStatistics = {
  // 天河店统计数据
  '1': {
    today: {
      orderCount: 20,
      totalAmount: '2000.00',
      newMembers: 5
    },
    week: {
      orderCount: 150,
      totalAmount: '15000.00',
      newMembers: 30
    },
    month: {
      orderCount: 600,
      totalAmount: '60000.00',
      newMembers: 100
    }
  },
  // 越秀店统计数据
  '2': {
    today: {
      orderCount: 15,
      totalAmount: '1500.00',
      newMembers: 3
    },
    week: {
      orderCount: 100,
      totalAmount: '10000.00',
      newMembers: 20
    },
    month: {
      orderCount: 400,
      totalAmount: '40000.00',
      newMembers: 80
    }
  }
}

// 模拟多个门店数据
const mockStores = [
  {
    id: '1',
    name: '天河店',
    address: '广州市天河区天河路123号',
    phone: '020-88888888',
    businessHours: '09:00-22:00',
    description: '天河旗舰店',
    status: 1 // 1: 营业中, 0: 已关闭
  },
  {
    id: '2',
    name: '越秀店',
    address: '广州市越秀区中山路456号',
    phone: '020-66666666',
    businessHours: '10:00-21:00',
    description: '越秀分店',
    status: 1
  }
]

// 模拟卡片类型数据
const mockCardTypes = {
  // 天河店的卡片类型
  '1': [
    {
      id: '1',
      storeId: '1',
      type: 'value',
      name: '储值金卡',
      price: '1000.00',
      rechargeAmount: '1000',
      giftAmount: '100',
      validity: 12,
      status: 1,
      createTime: '2024-03-18 12:00:00'
    },
    {
      id: '2',
      storeId: '1',
      type: 'times',
      name: '美容套餐卡',
      price: '2000.00',
      totalTimes: 10,
      validity: 6,
      status: 1,
      createTime: '2024-03-18 14:30:00'
    },
    {
      id: '3',
      storeId: '1',
      type: 'time',
      name: '按摩时间卡',
      price: '1500.00',
      totalTime: 10,
      validity: 3,
      status: 1,
      createTime: '2024-03-18 15:00:00'
    }
  ],
  // 越秀店的卡片类型
  '2': [
    // ... 类似的卡片数据
  ]
}

// API 实现
const apiImpl = {
  // 获取门店限制信息
  getLimits(storeId) {
    return request({
      url: `/api/stores/${storeId}/limits`,
      method: 'GET'
    })
  },
  // 获取门店菜单
  getMenus: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/menus`,
      method: 'GET'
    })
  },
  // 获取门店信息
  getInfo: (data) => {

    return request({
      url: `/api/stores/${data.storeId}`,
      method: 'GET'
    })
  },

  // 更新门店信息
  updateInfo: (data) => {
    return request({
      url: `/api/stores/${data.storeId}`,
      method: 'PUT',
      data
    })
  },

  // 获取营业统计
  getStatistics: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/statistics`,
      method: 'GET',
      data: params
    })
  },

  // 获取营业统计
  getMonthlyStatistics: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/statistics/month`,
      method: 'GET',
      data: params
    })
  },

  // 获取门店列表
  list: () => {
    return request({
      url: '/api/stores',
      method: 'GET'
    })
  },

  // 创建门店
  create: (data) => {
    return request({
      url: '/api/stores',
      method: 'POST',
      data
    })
  },

  // 删除门店
  delete: (params) => {
    return request({
      url: `/api/stores/${params.storeId}`,
      method: 'DELETE'
    })
  },

  // 更新门店状态
  updateStatus: (data) => {
    return request({
      url: `/api/stores/updateStatus/${data.id}`,
      method: 'POST',
      data
    })
  },

  // 获取卡片类型列表
  getCardType: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/cardTypes/${params.cardTypeId}`,
      method: 'GET'
    })
  },

  // 获取卡片类型列表
  getCardTypes: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/cardTypes`,
      method: 'GET'
    })
  },

  // 获取启用的卡片类型列表
  getEnabledCardTypes: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/cardTypes/enabled`,
      method: 'GET'
    })
  },

  // 创建卡片类型
  createCardType: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/cardTypes`,
      method: 'POST',
      data
    })
  },

  // 更新卡片类型
  updateCardType: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/cardTypes/${data.id}`,
      method: 'PUT',
      data
    })
  },

  // 更新卡片类型状态
  updateCardTypeStatus: (data) => {
    const { storeId, id: cardTypeId, status } = data
    return request({
      url: `/api/stores/${storeId}/cardTypes/${cardTypeId}/status`,
      method: 'POST',
      data: status
    })
  },
  // 生成二维码
  generateQrcode: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/qrcode/generate`,
      method: 'POST',
      data: params
    })
  },
  // 获取门店收款设置
  getPaymentSettings: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/payment-settings`,
      method: 'GET'
    })
  },

  // 保存门店收款设置
  savePaymentSetting: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/payment-settings/${params.type}`,
      method: 'POST',
      data: params.settings
    })
  },
  getRecords(params) {
    return request({
      url: `/api/stores/${params.storeId}/records`,
      method: 'GET',
      data: params
    })
  }
}

// Mock 实现
const mockImpl = {
  // 获取门店信息
  getInfo: async ({ storeId }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const store = mockStores.find(s => s.id === storeId)
    if (!store) {
      throw new Error('门店不存在')
    }
    return store
  },

  // 更新门店信息
  updateInfo: async ({ id, ...data }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockStores.findIndex(s => s.id === id)
    if (index === -1) {
      throw new Error('门店不存在')
    }
    mockStores[index] = {
      ...mockStores[index],
      ...data
    }
    return { success: true }
  },

  // 获取营业统计
  getStatistics: async ({ storeId, type = 'today' }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    // 获取指定门店的统计数据
    const storeStats = mockStatistics[storeId]
    if (!storeStats) {
      throw new Error('门店不存在')
    }

    return {
      ...storeStats[type],
      storeId
    }
  },

  // 获取门店菜单
  getMenus: async ({ storeId }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      data: [
        {
          key: 'quick',
          icon: 'shop',
          title: '商家中心',
          children: [
            {
              key: 'createCard',
              icon: 'vip',
              title: '办卡',
              children: null,
              permission: 'CreateCard'
            },
            {
              key: 'consume',
              icon: 'shop',
              title: '消费',
              children: null,
              permission: 'Consume'
            },
            {
              key: 'recharge',
              icon: 'wallet',
              title: '充值',
              children: null,
              permission: 'Recharge'
            },
            {
              key: 'collect',
              icon: 'scan',
              title: '收款',
              children: null,
              permission: 'Collect'
            }
          ],
          permission: 0
        },
        {
          key: 'management',
          icon: 'setting',
          title: '管理中心',
          children: [
            {
              key: 'memberList',
              icon: 'staff',
              title: '会员列表',
              children: null,
              permission: 'ViewMembers'
            },
            {
              key: 'storeManage',
              icon: 'shop-filled',
              title: '门店管理',
              children: null,
              permission: 'ManageStore'
            },
            {
              key: 'cardManage',
              icon: 'vip-filled',
              title: '卡片管理',
              children: null,
              permission: 'ManageCards'
            },
            {
              key: 'staffManage',
              icon: 'person-filled',
              title: '员工管理',
              children: null,
              permission: 'ManageStaff'
            }
          ],
          permission: 0
        }
      ],
      code: 200,
      message: '操作成功'
    }
  },

  // 套餐列表
  packageList: async ({ storeId }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const packages = mockPackages[storeId] || []
    return {
      list: packages
    }
  },

  // 添加套餐
  addPackage: async ({ storeId, name, price, desc }) => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const newPackage = {
      id: Date.now().toString(),
      storeId,
      name,
      price,
      desc,
      createTime: new Date().toISOString().replace('T', ' ').split('.')[0]
    }

    if (!mockPackages[storeId]) {
      mockPackages[storeId] = []
    }
    mockPackages[storeId].unshift(newPackage)

    return newPackage
  },

  // 更新套餐
  updatePackage: async ({ storeId, id, ...data }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockPackages[storeId].findIndex(p => p.id === id)
    if (index === -1) {
      throw new Error('套餐不存在')
    }
    mockPackages[storeId][index] = { ...mockPackages[storeId][index], ...data }
    return { success: true }
  },

  // 删除套餐
  deletePackage: async ({ storeId, id }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockPackages[storeId].findIndex(p => p.id === id)
    if (index === -1) {
      throw new Error('套餐不存在')
    }
    mockPackages[storeId].splice(index, 1)
    return { success: true }
  },

  // 获取门店列表
  list: async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      list: mockStores
    }
  },

  // 创建门店
  create: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newStore = {
      id: Date.now().toString(),
      ...data
    }
    mockStores.unshift(newStore)
    return { success: true }
  },

  // 删除门店
  delete: async ({ storeId }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockStores.findIndex(store => store.id === storeId)
    if (index === -1) {
      throw new Error('门店不存在')
    }
    mockStores.splice(index, 1)
    return { success: true }
  },

  // 更新门店状态
  updateStatus: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockStores.findIndex(s => s.id === data.id)
    if (index === -1) {
      throw new Error('门店不存在')
    }
    mockStores[index].status = data.status
    return { success: true }
  },

  // 获取卡片类型列表
  getCardTypes: async ({ storeId }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockCardTypes[storeId] || []
  },

  // 创建卡片类型
  createCardType: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newCard = {
      id: Date.now().toString(),
      storeId: data.storeId,
      ...data,
      status: 1,
      createTime: new Date().toISOString().replace('T', ' ').split('.')[0]
    }

    if (!mockCardTypes[data.storeId]) {
      mockCardTypes[data.storeId] = []
    }
    mockCardTypes[data.storeId].push(newCard)

    return newCard
  },

  // 更新卡片类型
  updateCardType: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const cards = mockCardTypes[data.storeId]
    if (!cards) throw new Error('门店不存在')

    const index = cards.findIndex(c => c.id === data.id)
    if (index === -1) throw new Error('套餐类型不存在')

    cards[index] = { ...cards[index], ...data }
    return cards[index]
  },

  // 更新卡片状态
  updateCardTypeStatus: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const allCards = Object.values(mockCardTypes).flat()
    const card = allCards.find(c => c.id === data.id)
    if (!card) throw new Error('套餐类型不存在')

    card.status = data.status
    return { success: true }
  }
}

// 导出根据环境选择的实现
export default USE_MOCK ? mockImpl : apiImpl
