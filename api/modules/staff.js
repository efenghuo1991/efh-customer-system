import request from '../request'

// 判断是否使用模拟数据
const USE_MOCK = false// process.env.NODE_ENV !== 'production'
// 模拟员工数据
const mockStaffs = [
  {
    id: '1',
    storeId: '1',
    name: '张三',
    phone: '13800138000',
    role: 'manager',
    roleName: '店长',
    status: 1,
    avatar: '/static/avatar/1.png',
    createTime: '2024-03-18 12:00:00'
  },
  {
    id: '2',
    storeId: '1',
    name: '李四',
    phone: '13800138001',
    role: 'staff',
    roleName: '店员',
    status: 1,
    avatar: '/static/avatar/2.png',
    createTime: '2024-03-18 12:00:00'
  },
  {
    id: '3',
    storeId: '2',
    name: '王五',
    phone: '13800138002',
    role: 'staff',
    roleName: '店员',
    status: 1,
    avatar: '/static/avatar/3.png',
    createTime: '2024-03-18 12:00:00'
  }
]

// API 实现
const apiImpl = {
  // 获取员工列表
  list: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/staff`,
      method: 'GET',
      params: {
        page: params.page,
        pageSize: params.pageSize,
        keyword: params.keyword
      }
    })
  },

  // 添加员工
  create: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/staff`,
      method: 'POST',
      data
    })
  },

  // 获取员工详情
  detail: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/staff/${params.id}`,
      method: 'GET'
    })
  },

  // 更新员工信息
  update: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/staff/${data.id}`,
      method: 'PUT',
      data
    })
  },

  // 删除员工
  delete: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/staff/${params.id}`,
      method: 'DELETE'
    })
  },

  // 切换员工状态
  toggleStatus: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/staff/${data.id}/toggleStatus`,
      method: 'POST',
      data
    })
  },

  // 获取员工业绩
  performance: (params) => {
    return request({
      url: `/api/stores/${params.storeId}/staff/${params.id}/performance?startDate=${params.startDate}&endDate=${params.endDate}`,
      method: 'GET'
    })
  },

  // 更新员工状态
  updateStatus: (data) => {
    return request({
      url: `/api/stores/${data.storeId}/staff/${data.staffId}/status`,
      method: 'PUT',
      data: {
        status: data.status
      }
    })
  },
  // 员工加入门店
  join(data) {
    return request({
      url: `/api/stores/${data.storeId}/staff/join`,
      method: 'POST',
      data: data
    })
  },
  check(data) {
    return request({
      url: `/api/stores/${data.storeId}/staff/current`,
      method: 'GET'
    })
  },
}

// Mock 实现
const mockImpl = {
  // 获取员工列表
  list: async ({ storeId, page = 1, pageSize = 10, keyword = '' }) => {
    await new Promise(resolve => setTimeout(resolve, 500))

    // 根据门店ID过滤员工
    let list = mockStaffs.filter(s => s.storeId === storeId)

    if (keyword) {
      list = list.filter(item =>
        item.name.includes(keyword) ||
        item.phone.includes(keyword)
      )
    }

    const start = (page - 1) * pageSize
    const end = start + pageSize

    return {
      total: list.length,
      list: list.slice(start, end)
    }
  },

  // 添加员工
  create: async ({ storeId, ...data }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newStaff = {
      id: Date.now().toString(),
      storeId,
      status: 1,
      createTime: new Date().toISOString().replace('T', ' ').split('.')[0],
      ...data
    }
    mockStaffs.unshift(newStaff)
    return { success: true }
  },

  // 更新员工信息
  update: async ({ storeId, id, ...data }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockStaffs.findIndex(s => s.id === id && s.storeId === storeId)
    if (index === -1) {
      throw new Error('员工不存在')
    }
    mockStaffs[index] = { ...mockStaffs[index], ...data }
    return { success: true }
  },

  // 删除员工
  delete: async ({ storeId, id }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = mockStaffs.findIndex(s => s.id === id && s.storeId === storeId)
    if (index === -1) {
      throw new Error('员工不存在')
    }
    mockStaffs.splice(index, 1)
    return { success: true }
  },

  // 更新员工状态
  updateStatus: async ({ storeId, staffId, status }) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const staff = mockStaffs.find(s => s.id === staffId && s.storeId === storeId)
    if (!staff) {
      throw new Error('员工不存在')
    }
    staff.status = status
    return { success: true }
  },
}

// 导出根据环境选择的实现
export default USE_MOCK ? mockImpl : apiImpl