import api from '@/api'
export default {
    methods: {
        /**
         * 检查资源是否超过限制
         * @param {String} resourceType - 资源类型 (store|member|staff)
         * @param {Number} storeId - 门店ID
         * @returns {Promise<Boolean>} - 是否超限
         */
        async checkLimit(resourceType, storeId) {
            try {
                // 根据资源类型选择不同的API
                const limits = resourceType === 'store'
                    ? await api.user.getLimits()
                    : await api.store.getLimits(storeId)

                // 构建字段名
                const limitField = `${resourceType}Limit`
                const currentField = `current${resourceType.charAt(0).toUpperCase()}${resourceType.slice(1)}Count`
                // 检查限制
                if (limits[limitField] && limits[currentField] >= limits[limitField]) {
                    await this.showLimitAlert(resourceType)
                    return true // 已超限
                }
                return false // 未超限
            } catch (error) {
                console.error(`检查${resourceType}限制失败:`, error)
                uni.showToast({
                    title: `检查${resourceType}限制失败`,
                    icon: 'none'
                })
                return false
            }
        },

        /**
         * 显示超限提示弹窗
         * @param {String} resourceType - 资源类型
         */
        async showLimitAlert(resourceType) {
            const resourceName = {
                store: '门店',
                member: '会员',
                staff: '员工'
            }[resourceType] || '资源'

            return new Promise((resolve) => {
                uni.showModal({
                    title: '提示',
                    content: `${resourceName}数量已达上限，认证会员可提升限制`,
                    confirmText: '立即认证',
                    success: (res) => {
                        if (res.confirm) {
                            uni.navigateTo({ url: '/pages/user/membership' })
                        }
                        resolve()
                    }
                })
            })
        }
    }
}