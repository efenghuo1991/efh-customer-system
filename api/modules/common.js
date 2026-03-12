import request from '../request'

export default {
    // 获取广告
    getAds(params) {
        return request({
            url: '/api/common/ads',
            method: 'GET',
            data: params
        })
    },
}