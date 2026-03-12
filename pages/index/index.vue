<template>
  <view class="container">
    <!-- 选择门店弹窗 -->
    <uni-popup ref="storePopup" type="center">
      <view class="store-popup">
        <view class="popup-header">
          <text class="title">选择门店</text>
        </view>
        <view class="popup-content">
          <view class="store-item empty-tip" v-if="stores.length === 0">
            <text>还没有添加门店</text>
            <text class="sub-tip">添加门店开始经营</text>
          </view>
          <view class="store-item" v-for="store in stores" :key="store.id"
            :class="{ active: store.id === currentStore?.id }" @click="selectStore(store)">
            <view class="store-name">{{ store.name }}
              <uni-icons type="arrowright" size="16" color="#999" class="store-arrow" />
            </view>
            <view class="store-address">{{ store.address }}</view>
          </view>
        </view>
        <view class="popup-footer">
          <button class="add-store-btn" type="primary" @click="addStore">添加门店</button>
        </view>
      </view>
    </uni-popup>

    <!-- 合并后的头部信息 -->
    <view class="header-card card theme-bg">
      <view class="store-info" @click="showStorePopup">
        <text class="store-name">{{ currentStore?.name || "请选择门店" }}</text>
        <uni-icons type="bottom" size="12" color="#FFFFFF"></uni-icons>
      </view>
      <view class="statistics">
        <view class="stat-item">
          <text class="label">今日交易</text>
          <text class="value">{{
            (statistics?.consumeCount ?? 0) + (statistics?.rechargeCount ?? 0)
          }}
            笔</text>
        </view>
        <view class="stat-item">
          <text class="label">收款金额</text>
          <text class="value">¥{{ statistics?.totalRevenue ?? 0 }}</text>
        </view>
      </view>
    </view>

    <!-- 简化后的功能入口 -->
    <view class="quick-actions card" v-if="quickMenus.length > 0">
      <view class="action-item" v-for="menu in quickMenus" :key="menu.key" @click="handleMenuClick(menu)">
        <uni-icons :type="menu.icon" size="40" color="#07C160"></uni-icons>
        <text>{{ menu.title }}</text>
      </view>
    </view>

    <!-- 其他功能模块 -->
    <view class="function-grid card" v-if="managementMenus.length > 0">
      <view class="grid-item" v-for="menu in managementMenus" :key="menu.key" @click="handleMenuClick(menu)">
        <uni-icons :type="menu.icon" size="30" color="#07C160"></uni-icons>
        <text>{{ menu.title }}</text>
      </view>
    </view>
    <!-- 新增广告位 -->
    <!-- 轮播广告位 -->
    <swiper class="ad-banner" v-if="homeAds?.length > 0" :autoplay="true" :interval="3000" :circular="true">
      <swiper-item v-for="(ad, index) in homeAds" :key="index" @click="navigateToAd(ad)">
        <image :src="ad.image" mode="widthFix" />
      </swiper-item>
    </swiper>
  </view>
</template>

<script>
import api from "@/api";
import limitValidator from "@/mixins/limitValidator";
import { mapState, mapActions } from 'vuex';

export default {
  mixins: [limitValidator],
  computed: {
    ...mapState(['stores', 'statistics'])
  },
  data() {
    return {
      currentStoreId: "",
      currentStore: null,
      switching: false,
      menus: [],
      quickMenus: [],
      managementMenus: [],
      homeAds: null,
      shareConfig: {
        shareTitle: 'XX卡包，让会员管理更简单', // 分享标题
        shareImage: '/static/images/share.jpg', // 分享图片路径
      }
    };
  },
  created() {
    uni.$on('store-updated', this.fetchStores)
    uni.$on('store-statistics', this.fetchStatistics)
  },
  beforeDestroy() {
    uni.$off('store-updated', this.fetchStores)
    uni.$off('store-statistics', this.fetchStatistics)
  },
  async onLoad(options) {
    try {
      if (options.scene) {
        const scene = decodeURIComponent(options.scene)
        if (scene.startsWith('promo_')) {
          const promoCode = scene.split('_')[1]
          this.handlePromoCode(promoCode)
        }
      }

      await this.loadStoreList();
      await this.loadHomeAd();
    } catch (error) {
      console.error("初始化失败:", error);
      uni.showToast({
        title: "系统初始化失败",
        icon: "none",
      });
    }
  },
  onShareAppMessage() {
    const currentPath = '/pages/index/index'
    return {
      title: this.shareConfig?.shareTitle || '分享页面',
      path: currentPath,
      imageUrl: this.shareConfig?.shareImage,
      success() {
        // 分享完成，请注意此时不一定是成功分享
        uni.showToast({
          title: "分享成功",
          duration: 3500,
          icon: "success"
        });
      },
      fail() {
        // 分享失败
        uni.showToast({
          title: "分享失败",
          duration: 3500,
          icon: "error"
        });
      }
    }
  },
  onShareTimeline() {
    return {
      title: this.shareConfig?.shareTitle || '分享页面',
      query: this.$route.query,
      imageUrl: this.shareConfig?.shareImage
    }
  },
  methods: {
    ...mapActions(['fetchStores', 'fetchStatistics']),

    handlePromoCode(promoCode) {
      uni.setStorageSync('promoCode', promoCode)
    },
    // 修改后的loadStoreList方法
    async loadStoreList() {
      try {
        await this.fetchStores();

        // 获取上次选择的门店ID
        const lastStoreId = uni.getStorageSync("currentStoreId");

        if (lastStoreId && this.stores.find((s) => s.id === lastStoreId)) {
          // 如果有上次选择的门店且仍然存在，则使用该门店
          this.selectStore(this.stores.find((s) => s.id === lastStoreId));
        } else if (this.stores.length === 1) {
          // 如果只有一个门店，自动选中
          this.selectStore(this.stores[0]);
        } else if (!this.currentStore) {
          this.$store.dispatch('selectStore', null)
          // 显示选择弹窗
          this.showStorePopup();
        }
      } catch (error) {
        uni.showToast({
          title: error.message,
          icon: "none",
        });
      }
    },
    async loadHomeAd() {
      try {
        const ads = await api.common.getAds({ type: 'home', limit: 5 });
        if (!ads || ads.length === 0)
          return;
        this.homeAds = ads;
      } catch (error) {
        console.error('获取广告失败:', error);
      }
    },
    navigateToAd(ad) {
      uni.navigateTo({
        url: '/pages/webview/webview?url=' + encodeURIComponent(ad.link)
      });
    },
    showStorePopup() {
      this.$refs.storePopup.open();
    },
    // 加载菜单数据
    async loadMenus() {
      try {
        const data = await api.store.getMenus({
          storeId: this.currentStore.id,
        });

        this.menus = data;
        // 分离快捷菜单和管理菜单
        const quickMenu = data.find((m) => m.key === "quick");
        const managementMenu = data.find((m) => m.key === "management");

        this.quickMenus = quickMenu?.children || [];
        this.managementMenus = managementMenu?.children || [];
      } catch (error) {
        console.error("获取菜单失败:", error);
        uni.showToast({
          title: "获取菜单失败",
          icon: "none",
        });
      }
    },
    // 修改菜单点击处理方法
    async handleMenuClick(menu) {
      const routeMap = {
        createCard: "/pages/member/card",
        consume: "/pages/member/card-operation",
        recharge: "/pages/member/card-operation",
        collect: "/pages/payment/qrcode",
        memberList: "/pages/member/list",
        storeManage: "/pages/store/manage",
        cardManage: "/pages/store/card-manage",
        staffManage: "/pages/staff/list",
      };

      const url = routeMap[menu.key];
      if (!url) return;

      if (menu.key === "createCard") {
        const isLimit = await this.checkLimit("member", this.currentStore.id);
        if (isLimit) return;
      }

      // 对于需要传参的路由，使用对象形式
      if (menu.key === "consume" || menu.key === "recharge") {
        this.navigateTo({
          url,
          params: {
            type: menu.key,
          },
        });
      } else {
        this.navigateTo(url);
      }
    },
    // 修改 navigateTo 方法以支持对象参数
    navigateTo(options) {
      if (!this.currentStore) {
        uni.showToast({
          title: "请先选择门店",
          icon: "none",
        });
        this.showStorePopup();
        return;
      }

      // 处理不同的参数类型
      if (typeof options === "string") {
        uni.navigateTo({ url: options });
      } else {
        const { url, params = {} } = options;
        const query = Object.entries(params)
          .map(([key, value]) => `${key}=${value}`)
          .join("&");
        uni.navigateTo({
          url: query ? `${url}?${query}` : url,
        });
      }
    },
    async selectStore(store) {
      // 如果选择的是当前门店，直接关闭弹窗
      if (this.currentStore && store.id === this.currentStore.id) {
        this.loadOtherData()
        this.$refs.storePopup.close();
        return;
      }

      this.switching = true;
      this.currentStore = store;
      this.currentStoreId = store.id;
      this.$store.dispatch('selectStore', store)
      // // 保存选择的门店ID
      // uni.setStorageSync("currentStoreId", store.id);
      // 加载统计数据
      try {
        this.loadOtherData()
      } finally {
        this.switching = false;
      }
      this.$refs.storePopup.close();
    },
    async loadOtherData() {
      await this.loadStatistics();
      await this.loadMenus(); // 加载菜单数据
    },
    async addStore() {
      if (await this.checkLimit("store")) {
        return;
      }

      this.$refs.storePopup.close();
      uni.navigateTo({
        url: "/pages/store/edit",
      });
    },

    // 加载统计数据
    async loadStatistics() {
      try {
        await this.fetchStatistics('today')
      } catch (error) {
        console.error("获取统计数据失败:", error);
        uni.showToast({
          title: "获取统计数据失败",
          icon: "none",
        });
      }
    }
  },
};
</script>

<style scoped>
.ad-banner {
  border-radius: 16rpx;
  max-height: 240rpx;
  overflow: hidden;
}

.ad-banner image {
  width: 100%;
  height: auto;
}

.statistics-card {
  background: linear-gradient(to right, #07c160, #0ab956);
  color: #ffffff;
  padding: 30rpx;
}

.today-trade {
  display: flex;
  justify-content: space-between;
  font-size: 28rpx;
}

.amount {
  margin: 30rpx 0;
}

.amount .symbol {
  font-size: 40rpx;
  margin-right: 8rpx;
}

.amount .number {
  font-size: 60rpx;
  font-weight: bold;
}

.trade-record {
  font-size: 28rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.section-title {
  font-size: 28rpx;
  color: #666;
  padding: 30rpx 20rpx 20rpx;
}

.grid-section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30rpx;
  padding: 30rpx;
}

.grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.grid-item text {
  font-size: 26rpx;
  color: #333;
}

.grid-item .icon {
  width: 64rpx;
  height: 64rpx;
}

.current-store {
  padding: 20rpx;
  background: #fff;
  margin-bottom: 20rpx;
}

.store-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 30rpx;
  padding: 16rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8rpx;
}

.store-name {
  font-size: 36rpx;
  font-weight: bold;
}

.store-popup {
  width: 600rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.1);
}

.popup-header {
  padding: 30rpx;
  text-align: center;
  border-bottom: 1rpx solid #eee;
  background: #f8f8f8;
}

.popup-header .title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.popup-content {
  max-height: 600rpx;
  overflow-y: auto;
}

.store-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
  transition: all 0.2s ease;
  cursor: pointer;
}

.store-item:hover {
  background-color: #f8f8f8;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.store-item.active {
  background-color: #f0faf3;
  border-left: 4rpx solid #07c160;
  box-shadow: 0 4rpx 12rpx rgba(7, 193, 96, 0.2);
}

.store-item .store-name {
  font-size: 30rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.store-item .store-address {
  font-size: 26rpx;
  color: #666;
}

.popup-footer {
  padding: 20rpx;
}

.add-store-btn {
  background: #07c160;
  color: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
  padding: 20rpx 0;
}

.add-store-btn[type="primary"] {
  background: #07c160;
}

.empty-store {
  padding: 100rpx 40rpx;
  text-align: center;
}

.empty-tip text {
  display: block;
  font-size: 30rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.empty-tip .sub-tip {
  font-size: 23rpx;
  color: #999;
}

.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.container {
  padding: 20rpx;
}

/* 新增样式 */
.header-card {
  background: linear-gradient(to right, #07c160, #0ab956);
  color: #ffffff;
  padding: 30rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.store-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 30rpx;
}

.store-name {
  font-size: 36rpx;
  font-weight: bold;
}

.statistics {
  display: flex;
  justify-content: space-between;
}

.stat-item {
  text-align: center;
}

.label {
  font-size: 24rpx;
  opacity: 0.8;
}

.value {
  font-size: 32rpx;
  padding-left: 10rpx;
  font-weight: bold;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.action-item text {
  font-size: 24rpx;
  color: #333;
}

.function-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 30rpx;
}

.grid-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 20rpx;
  background: #f8f8f8;
  border-radius: 8rpx;
}

.grid-item text {
  font-size: 26rpx;
  color: #333;
}

.store-item:active {
  transform: scale(0.98);
  opacity: 0.9;
}
</style>
