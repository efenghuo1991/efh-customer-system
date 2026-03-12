import api from '@/api'
import { mapState, mapActions } from 'vuex'

export default {
  data() {
    return {
      switching: false,
      initialLoading: true // 用于区分初始加载和切换门店
    }
  },
  computed: {
    ...mapState(['currentStore', 'statistics'])
  },

  onLoad() {
    // 获取当前选择的门店
    if (!this.currentStore) {
      // 如果没有选择门店，返回首页
      uni.showToast({
        title: '请先选择门店',
        icon: 'none'
      })
      setTimeout(() => {
        uni.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
      return
    }

    this.refreshPageData()
  },

  methods: {
    // 刷新页面数据的通用方法
    refreshPageData() {
      // 根据页面不同的数据加载方法进行调用
      const methods = [
        'loadData',
        'loadMembers',
        'loadStores',
        'loadStaffList',
        'loadStatistics',
        'loadMenus'
      ]

      methods.forEach(method => {
        if (typeof this[method] === 'function') {
          this[method]()
        }
      })
    },

    getCurrentUserId() {
      // 这里假设用户ID存储在uni.getStorageSync中
      return uni.getStorageSync('userId') || null;
    }
  }
}