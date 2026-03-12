console.log('ShareMixin loaded');
export default {
    methods: {
        onShareAppMessage() {
            return {
                title: this.shareConfig?.shareTitle || '分享页面',
                path: this.$route.path,
                imageUrl: this.shareConfig?.shareImage
            };
        },
        onShareTimeline() {
            return {
                title: this.shareConfig?.shareTitle || '分享页面',
                query: this.$route.query,
                imageUrl: this.shareConfig?.shareImage
            };
        }
    }
};