import request from '../request'

// 判断是否使用模拟数据
const USE_MOCK = false// process.env.NODE_ENV !== 'production'
// 模拟会员数据
const mockMembers = {
  // 天河店会员
  '1': [
    {
      id: '1001',
      storeId: '1',
      name: '张三',
      phone: '13800138001',
      balance: '2000.00',
      level: '2',
      levelName: '黄金会员',
      createTime: '2024-03-18 12:00:00',
      totalConsume: '5000.00',
      lastConsumeTime: '2024-03-18 15:30:00'
    },
    {
      id: '1002',
      storeId: '1',
      name: '李四',
      phone: '13800138002',
      balance: '5000.00',
      level: '3',
      levelName: '钻石会员',
      createTime: '2024-03-17 14:20:00',
      totalConsume: '10000.00',
      lastConsumeTime: '2024-03-18 16:45:00'
    },
    {
      id: '1003',
      storeId: '1',
      name: '王五',
      phone: '13800138003',
      balance: '800.00',
      level: '1',
      levelName: '普通会员',
      createTime: '2024-03-16 10:30:00',
      totalConsume: '2000.00',
      lastConsumeTime: '2024-03-17 11:20:00'
    }
  ],
  // 越秀店会员
  '2': [
    {
      id: '2001',
      storeId: '2',
      name: '赵六',
      phone: '13800138004',
      balance: '1500.00',
      level: '2',
      levelName: '黄金会员',
      createTime: '2024-03-18 09:30:00',
      totalConsume: '3000.00',
      lastConsumeTime: '2024-03-18 14:20:00'
    },
    {
      id: '2002',
      storeId: '2',
      name: '钱七',
      phone: '13800138005',
      balance: '3000.00',
      level: '2',
      levelName: '黄金会员',
      createTime: '2024-03-17 16:40:00',
      totalConsume: '6000.00',
      lastConsumeTime: '2024-03-18 10:15:00'
    }
  ]
}

// 模拟消费记录数据
const mockConsumeRecords = {
  '1001': [
    {
      id: '1',
      type: 'consume',
      amount: '-200.00',
      desc: '护理服务',
      createTime: '2024-03-18 15:30:00'
    },
    {
      id: '2',
      type: 'recharge',
      amount: '+1000.00',
      desc: '充值',
      createTime: '2024-03-18 14:20:00'
    }
  ]
}

// 模拟会员卡数据
const mockMemberCards = {
  // 会员ID为1001的卡片
  '1001': [
    {
      id: '1',
      type: 'value',
      name: '储值卡',
      balance: '2000.00',
      validityDate: '2025-03-20',
      status: 1
    },
    {
      id: '2',
      type: 'times',
      name: '美容套餐卡',
      remainingTimes: 10,
      validityDate: '2024-09-20',
      status: 1
    },
    {
      id: '3',
      type: 'time',
      name: '按摩时间卡',
      remainingTime: 5,
      validityDate: '2024-06-20',
      status: 1
    }
  ],
  // 其他会员的卡片数据...
}

// API 实现
const apiImpl = {
  // 获取会员列表
  list: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members?page=${params.page}&pageSize=${params.pageSize}&keyword=${params.keyword}`,
      method: 'GET'
    })
  },

  // 创建会员
  create: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/members`,
      method: 'POST',
      data
    })
  },

  delete(storeId, memberId) {
    return request({
      url: `/api/stores/${storeId}/members/${memberId}`,
      method: 'delete'
    })
  },

  // 获取会员详情
  detail: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/${params.memberId}`,
      method: 'GET'
    })
  },

  // 会员消费
  consume: (storeId, memberId, memberCardId, data) => {
    return request({
      url: `/api/stores/${storeId}/members/${memberId}/cards/${memberCardId}/consume`,
      method: 'POST',
      data
    })
  },

  // 会员充值
  recharge: (storeId, memberId, memberCardId, data) => {
    return request({
      url: `/api/stores/${storeId}/members/${memberId}/cards/${memberCardId}/recharge`,
      method: 'POST',
      data
    })
  },

  // 获取会员卡片
  getCards: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/${params.memberId}/cards`,
      method: 'GET'
    })
  },
  // Get member card detail
  getCard: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/${params.memberId}/cards/${params.cardId}`,
      method: 'GET'
    })
  },

  // Get card transactions
  getCardTransactions: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/${params.memberId}/cards/${params.cardId}/transactions`,
      method: 'GET'
    })
  },
  // 创建会员卡片
  createCard: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/members/${data.memberId}/cards`,
      method: 'POST',
      data
    })
  },

  // 获取会员卡片消费记录
  getCardConsumeRecords: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/${params.memberId}/cards/${params.cardId}/consumeRecords?page=${params.page}&pageSize=${params.pageSize}`,
      method: 'GET'
    })
  },

  // 搜索会员
  search: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/search?phone=${params.phone}`,
      method: 'GET',
    })
  },

  // 搜索会员
  exists: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/members/exists?phone=${params.phone}`,
      method: 'GET'
    })
  },

  deleteCard(storeId, memberId, cardId) {
    return request({
      url: `/api/stores/${storeId}/members/${memberId}/cards/${cardId}`,
      method: 'delete'
    })
  }
}

// Mock 实现
const mockImpl = {
  // 获取会员列表
  list: async (params) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockMembers[params.storeId]?.filter(member =>
      member.name.includes(params.keyword) || member.phone.includes(params.keyword)
    )
  },

  // 创建会员
  create: async ({ storeId, name, phone, amount }) => {
    await new Promise(resolve => setTimeout(resolve, 500))

    // 检查手机号是否已存在
    const allMembers = Object.values(mockMembers).flat()
    if (allMembers.some(m => m.phone === phone)) {
      throw new Error('该手机号已注册')
    }

    const newMember = {
      id: Date.now().toString(),
      storeId,
      name,
      phone,
      balance: amount || '0.00',
      level: '1',
      levelName: '普通会员',
      createTime: new Date().toISOString().replace('T', ' ').split('.')[0],
      totalConsume: '0.00',
      lastConsumeTime: null
    }

    if (!mockMembers[storeId]) {
      mockMembers[storeId] = []
    }
    mockMembers[storeId].unshift(newMember)

    return newMember
  },

  // 获取会员详情
  detail: async (params) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const members = mockMembers[params.storeId]
    if (!members) {
      throw new Error('会员不存在')
    }
    return members.find(m => m.id === params.id)
  },

  // 会员消费
  consume: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const members = mockMembers[data.storeId]
    if (!members) {
      throw new Error('会员不存在')
    }
    const member = members.find(m => m.id === data.id)
    if (!member) {
      throw new Error('会员不存在')
    }

    const newBalance = Number(member.balance) - Number(data.amount)
    if (newBalance < 0) {
      throw new Error('余额不足')
    }

    member.balance = newBalance.toFixed(2)
    member.totalConsume = (Number(member.totalConsume) + Number(data.amount)).toFixed(2)
    member.lastConsumeTime = new Date().toISOString().replace('T', ' ').split('.')[0]

    const record = {
      id: Date.now().toString(),
      type: 'consume',
      amount: `-${data.amount}`,
      desc: data.desc || '消费',
      createTime: member.lastConsumeTime
    }

    if (!mockConsumeRecords[member.id]) {
      mockConsumeRecords[member.id] = []
    }
    mockConsumeRecords[member.id].unshift(record)

    return { success: true }
  },

  // 会员充值
  recharge: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const members = mockMembers[data.storeId]
    if (!members) {
      throw new Error('会员不存在')
    }
    const member = members.find(m => m.id === data.id)
    if (!member) {
      throw new Error('会员不存在')
    }

    member.balance = (Number(member.balance) + Number(data.amount)).toFixed(2)

    const record = {
      id: Date.now().toString(),
      type: 'recharge',
      amount: `+${data.amount}`,
      desc: data.desc || '充值',
      createTime: new Date().toISOString().replace('T', ' ').split('.')[0]
    }

    if (!mockConsumeRecords[member.id]) {
      mockConsumeRecords[member.id] = []
    }
    mockConsumeRecords[member.id].unshift(record)

    return { success: true }
  },

  // 获取会员卡片
  getCards: async (params) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockMemberCards[params.memberId] || []
  },

  // 创建会员卡片
  createCard: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newCard = {
      id: Date.now().toString(),
      ...data
    }

    if (!mockMemberCards[data.memberId]) {
      mockMemberCards[data.memberId] = []
    }
    mockMemberCards[data.memberId].push(newCard)

    return newCard
  },

  // 获取会员卡片消费记录
  getCardConsumeRecords: async (params) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockConsumeRecords[params.cardId] || []
  },

  // 搜索会员
  search: async (params) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockMembers[params.storeId]?.filter(member =>
      member.phone.includes(params.phone)
    )
  }
}

// 导出根据环境选择的实现
export default USE_MOCK ? mockImpl : apiImpl