<template>
  <view class="container">
    <!-- 基本信息卡片 -->
    <view class="info-card card">
      <view class="store-header">
        <!-- Logo区域 -->
        <view class="store-logo">
          <image v-if="storeInfo.logo" :src="storeInfo.logo" mode="aspectFill" class="logo-image"></image>
          <view v-else class="default-logo">{{ storeInfo.name?.[0] || 'S' }}</view>
        </view>
        <!-- 基本信息 -->
        <view class="store-basic">
          <view class="name-wrap">
            <text class="store-name">{{ storeInfo.name }}</text>
            <view class="edit-btn" v-if="storeInfo.owner?.id === getCurrentUserId()" @click="editStore">
              <uni-icons type="edit" size="18" color="#07C160"></uni-icons>
              <text>编辑</text>
            </view>
          </view>
          <view class="store-info">
            <view class="info-item" v-if="storeInfo.address">
              <uni-icons type="location" size="16" color="#666666"></uni-icons>
              <text>{{ storeInfo.address }}</text>
            </view>
            <view class="info-item" v-if="storeInfo.phone">
              <uni-icons type="phone" size="16" color="#666666"></uni-icons>
              <text>{{ storeInfo.phone }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="record-btn" @click="viewStoreRecords">
        <uni-icons type="list" size="18" color="#07C160"></uni-icons>
        <text>收支记录</text>
      </view>

    </view>
    <!-- 营业统计卡片 -->
    <view class="stats-card card">
      <view class="card-header">
        <view class="card-title">营业统计</view>
      </view>
      <view class="stats-tabs">
        <view class="tab-item" v-for="tab in tabs" :key="tab.value" :class="{ active: currentTab === tab.value }"
          @click="switchTab(tab.value)">
          {{ tab.label }}
        </view>
      </view>
      <view class="stats-content">
        <!-- 主要数据行 -->
        <view class="stats-main">
          <view class="main-item">
            <text class="label">总收款金额</text>
            <text class="value highlight">¥{{ statistics.totalRevenue || '0.00' }}</text>
          </view>
          <view class="main-item">
            <text class="label">新增会员</text>
            <text class="value highlight">{{ statistics.memberCount || 0 }}</text>
          </view>
        </view>

        <!-- 次要数据行 -->
        <view class="stats-container">
          <!-- 储值卡统计 -->
          <view class="card-stats" v-if="statistics.storedValue && (
            statistics.storedValue.rechargeAmount ||
            statistics.storedValue.consumeAmount ||
            statistics.storedValue.totalRevenue
          )">
            <view class="card-header">
              <text class="card-title">储值卡</text>
            </view>
            <view class="card-content">
              <view class="stats-row">
                <view class="stats-col">
                  <text class="label">充值金额</text>
                  <text class="amount">¥{{ statistics.storedValue.rechargeAmount || '0.00' }}</text>
                </view>
                <view class="stats-col">
                  <text class="label">消费金额</text>
                  <text class="amount">¥{{ statistics.storedValue.consumeAmount || '0.00' }}</text>
                </view>
                <view class="stats-col highlight">
                  <text class="label">实际收款金额</text>
                  <text class="amount">¥{{ statistics.storedValue.totalRevenue }}</text>
                </view>
              </view>
            </view>
          </view>
          <!-- 次卡统计 -->
          <view class="card-stats" v-if="statistics.countBased && (
            statistics.countBased.rechargeAmount ||
            statistics.countBased.consumeAmount ||
            statistics.countBased.totalRevenue
          )">
            <view class="card-header">
              <text class="card-title">次卡</text>
            </view>
            <view class="card-content">
              <view class="stats-row">
                <view class="stats-col">
                  <text class="label">充值次数</text>
                  <text class="amount">{{ statistics.countBased.rechargeAmount || 0 }}次</text>
                </view>
                <view class="stats-col">
                  <text class="label">消费次数</text>
                  <text class="amount">{{ statistics.countBased.consumeAmount || 0 }}次</text>
                </view>
                <view class="stats-col highlight">
                  <text class="label">实际收款金额</text>
                  <text class="amount">¥{{ statistics.countBased.totalRevenue }}</text>
                </view>
              </view>
            </view>
          </view>
          <!-- 计时卡统计 -->
          <view class="card-stats" v-if="statistics.timeBased && (
            statistics.timeBased.rechargeAmount ||
            statistics.timeBased.consumeAmount ||
            statistics.timeBased.totalRevenue
          )">
            <view class="card-header">
              <text class="card-title">计时卡</text>
            </view>
            <view class="card-content">
              <view class="stats-row">
                <view class="stats-col">
                  <text class="label">充值时长</text>
                  <text class="amount">{{ statistics.timeBased.rechargeAmount || 0 }}分钟</text>
                </view>
                <view class="stats-col">
                  <text class="label">消费时长</text>
                  <text class="amount">{{ statistics.timeBased.consumeAmount || 0 }}分钟</text>
                </view>
                <view class="stats-col highlight">
                  <text class="label">实际收款金额</text>
                  <text class="amount">¥{{ statistics.timeBased.totalRevenue }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

  </view>
</template>

<script>
import api from '@/api'

export default {
  data() {
    return {
      storeId: '',
      storeInfo: {},
      statistics: {},
      currentTab: 'today',
      tabs: [
        { label: '今日', value: 'today' },
        { label: '本周', value: 'week' },
        { label: '本月', value: 'month' }
      ],
      loading: false
    }
  },
  onLoad(options) {
    uni.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160',
    })
    this.storeId = options.id
    this.loadCurrentStoreInfo()
    this.loadStatistics()
  },
  created() {
    uni.$on('store-updated', this.loadCurrentStoreInfo)
  },
  beforeDestroy() {
    uni.$off('store-updated', this.loadCurrentStoreInfo)
  },
  methods: {
    getCurrentUserId() {
      // 这里假设用户ID存储在uni.getStorageSync中
      return uni.getStorageSync('userId') || null;
    },
    async loadCurrentStoreInfo() {
      try {
        this.loading = true
        const info = await api.store.getInfo({
          storeId: this.storeId
        })
        this.storeInfo = info
      } catch (error) {
        console.error('获取门店信息失败:', error)
        uni.showToast({
          title: '获取门店信息失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    async loadStatistics() {
      try {
        const stats = await api.store.getStatistics({
          storeId: this.storeId,
          type: this.currentTab
        })
        this.statistics = stats
      } catch (error) {
        console.error('获取统计数据失败:', error)
        uni.showToast({
          title: '获取统计数据失败',
          icon: 'none'
        })
      }
    },
    switchTab(tab) {
      this.currentTab = tab
      this.loadStatistics()
    },
    editStore() {
      uni.navigateTo({
        url: `/pages/store/edit?id=${this.storeId}`
      })
    },
    viewStoreRecords() {
      uni.navigateTo({
        url: `/pages/store/records?id=${this.storeId}`
      })
    }
  }
}
</script>

<style>
/* 新增样式 */
.info-card,
.stats-card {
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.store-header {
  display: flex;
  gap: 24rpx;
  margin-bottom: 20rpx;
}

.store-logo {
  width: 120rpx;
  height: 120rpx;
  flex-shrink: 0;
}

.logo-image {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
}

.default-logo {
  width: 100%;
  height: 100%;
  background: #E8F7ED;
  color: #07C160;
  font-size: 48rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
}

.store-basic {
  flex: 1;
}

.store-name {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.store-info {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 28rpx;
  color: #666;
}

.card-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
}

.stats-tabs {
  display: flex;
  border-bottom: 1rpx solid #EBEEF5;
  margin-bottom: 20rpx;
}

.tab-item {
  padding: 20rpx 40rpx;
  font-size: 28rpx;
  color: #666;
  position: relative;
  cursor: pointer;
}

.tab-item.active {
  color: #07C160;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -2rpx;
  left: 0;
  right: 0;
  height: 4rpx;
  background: #07C160;
}

.stats-content {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.stats-main {
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #EBEEF5;
}

.main-item {
  text-align: center;
}

.main-item .label {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
  display: block;
}

.main-item .value {
  font-size: 44rpx;
  font-weight: bold;
  color: #07C160;
  display: block;
}

.name-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.edit-btn,
.record-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  font-size: 26rpx;
  color: #07C160;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  margin-top: 16rpx;
}

.stats-container {
  background: #f8f9fa;
}

.card-stats {
  background: #ffffff;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  background: #4CAF50;
}

.card-content {
  padding: 20px;
}

.stats-row {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  margin: -10px;
}

.stats-col {
  flex: 1;
  min-width: 33%;
  padding: 10px;
  text-align: center;
}

.stats-col.highlight {
  background: rgba(76, 175, 80, 0.1);
  border-radius: 8px;
}

.label {
  color: #666;
  font-size: 13px;
  margin-bottom: 8px;
  display: block;
}

.amount {
  color: #333;
  font-size: 16px;
  font-weight: 600;
  display: block;
}

.highlight .amount {
  color: #4CAF50;
}
</style>