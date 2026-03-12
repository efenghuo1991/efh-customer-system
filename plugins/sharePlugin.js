export default {
    install(app) {
        app.mixin({
            onLoad() {
                const page = getCurrentPages().pop()
                if (page) {
                    const route = page.route || page.__route__
                    const allowedRoutes = [
                        'pages/user/membership'
                    ]

                    if (allowedRoutes.includes(route)) {
                        uni.showShareMenu({
                            withShareTicket: false,
                            menus: ['shareAppMessage', 'shareTimeline'],
                            title: "XX卡包，让会员管理更简单",
                            path: "/pages/index/index",
                            imageUrl: "/static/images/share.jpg"
                        })
                    }
                }
            },
            methods: {
                // onShareAppMessage() {
                //     debugger;
                //     const currentPath = this.$route.path || '/pages/index/index'
                //     return {
                //         title: this.shareConfig?.shareTitle || '分享页面',
                //         path: currentPath,
                //         imageUrl: this.shareConfig?.shareImage
                //     }
                // },
                // onShareTimeline() {
                //     return {
                //         title: this.shareConfig?.shareTitle || '分享页面',
                //         query: this.$route.query,
                //         imageUrl: this.shareConfig?.shareImage
                //     }
                // }
            }
        })
    }
}