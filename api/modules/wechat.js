import request from '../request'

export default {
  // 获取小程序码
  getWxacode(params) {
    return request({
      url: '/api/wechat/wxacode',
      method: 'GET',
      data: params
    })
  },
  payReturn(params) {
    return request({
      url: '/api/wechat/payment/payreturn',
      method: 'GET',
      data: params
    })
  }
}