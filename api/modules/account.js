import request from '../request'

const apiImpl = {
  // 账号密码注册
  register: (data) => {
    return request({
      url: '/api/account/register',
      method: 'POST',
      data
    })
  },
  // 账号密码登录
  login: (data) => {
    return request({
      url: '/api/account/login',
      method: 'POST',
      data
    }, true)
  },
  // 匿名登录
  anonymousLogin: () => {
    return request({
      url: '/api/account/anonymous-login',
      method: 'POST'
    }, true)
  }
}
// 导出根据环境选择的实现
export default apiImpl