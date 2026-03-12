import request from '../request'

// API 实现
const apiImpl = {
    // 检查推广员状态
    promoter() {
        return request({
            url: '/api/promo/promoter',
            method: 'GET'
        })
    },

    // 获取推广统计数据
    getStats(timeRange) {
        return request({
            url: '/api/promo/stats',
            method: 'GET',
            data: {
                timeRange // today, yesterday, thisMonth, lastMonth
            }
        })
    },

    // 获取推广记录
    getRecords(params) {
        return request({
            url: '/api/promo/records',
            method: 'GET',
            data: params
        })
    },

    // 申请成为推广员
    apply(params) {
        return request({
            url: '/api/promo/apply',
            method: 'POST',
            data: params
        })
    },
    // 获取推广员申请记录
    getPromoterApplication() {
        return request({
            url: '/api/promo/application',
            method: 'GET'
        })
    },
    // 生成推广码
    generateCode(params) {
        return request({
            url: '/api/promo/generate',
            method: 'POST',
            data: params
        })
    },
    getPromoCodeDetail(promoCode) {
        return request({
            url: `/api/promo/code/${promoCode}`,
            method: 'GET'
        })
    },
}

export default apiImpl