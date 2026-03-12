import request from '../request'

// 判断是否使用模拟数据
const USE_MOCK = process.env.NODE_ENV !== 'production'

// 模拟数据
const mockRecords = [
  {
    id: '1',
    type: 'income',
    amount: '200.00',
    title: '会员充值',
    desc: '会员张三充值200元',
    time: '2024-03-18 14:30:00',
    status: 'success',
    statusText: '成功'
  },
  {
    id: '2',
    type: 'expense',
    amount: '50.00',
    title: '员工工资',
    desc: '支付员工李四工资',
    time: '2024-03-18 12:00:00',
    status: 'success',
    statusText: '成功'
  }
]

// API 实现
const apiImpl = {
  // 获取收支记录
  getRecords: (params) => {
    return request({
      url: '/payment/records',
      method: 'GET',
      data: params
    })
  }
}

// Mock 实现
const mockImpl = {
  // 获取收支记录
  getRecords: async (params) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    let list = mockRecords
    if (params.type) {
      list = list.filter(item => item.type === params.type.toLowerCase())
    }
    const start = (params.page - 1) * params.pageSize
    const end = start + params.pageSize
    return {
      total: list.length,
      list: list.slice(start, end)
    }
  }
}

// 导出根据环境选择的实现
export default USE_MOCK ? mockImpl : apiImpl