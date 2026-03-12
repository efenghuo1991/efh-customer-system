<template>
  <view class="container-full">
    <!-- 月份统计卡片 -->
    <view class="month-card">
      <view class="month-header">
        <view class="month-selector">
          <picker mode="date" fields="month" :value="currentMonth" @change="onMonthChange">
            <view class="month-title">
              <uni-icons type="calendar" size="20" color="#fff"></uni-icons>
              {{ currentMonth }}
            </view>
          </picker>
        </view>
        <!-- <view class="stats-header">
          <text>统计</text>
          <uni-icons type="arrowright" size="16" color="#fff"></uni-icons>
        </view> -->
      </view>
      <view class="month-stats" v-if="showStats">
        <view class="stat-row">
            <view class="stat-item">
                <text class="stat-label">总笔数：</text>
                <text class="stat-value">{{ totalCount ?? 0 }}笔</text>
            </view>   
            <view class="stat-item">
                <text class="stat-label">总收款金额：</text>
                <text class="stat-value">¥{{ totalRevenue?.toFixed(2) ??0.00}}</text>
            </view>     
        </view>
      </view>
    </view>

    <!-- 记录列表 -->
    <view class="record-list">
      <!-- 日期分组 -->
      <view v-for="group in groupedRecords" :key="group.date" class="record-group">
        <view class="date-header">
          <text class="date">{{ group.date }}</text>
          <view class="date-summary">
            <text class="summary-item">总笔数：{{ (group?.consumeCount ?? 0) + (group?.rechargeCount ?? 0) }}笔</text>
            <text class="summary-item">总收款金额: ¥{{ group.totalRevenue?.toFixed(2)??0.00 }}</text>
          </view>
        </view>        
        <!-- 交易记录 -->
        <view class="transaction-list">
          <view class="transaction-item" v-for="item in group.records" :key="item.id">
              <view class="transaction-info">
                  <text class="transaction-type">{{ item.memberName }} | {{ item.memberCardName }}</text>
                  <text class="transaction-sub">{{ formatTime(item.createAt, 'MM月dd日 HH:mm') }} {{ item.createUserName }}</text>

              </view>
              <view class="transaction-amount" :class="{ 'amount-positive': item.type === 'Recharge' }">
                  <text>{{ item.type === 'Consume' ? '-' : '+' }}{{ item.amount }}</text>
                  <text class="amount-unit">{{ getBalanceUnit(item) }}</text>
              </view>
          </view>
        </view>
      </view>
    </view>
    <view class="loading-more" v-if="loading">
      <uni-load-more :status="loadMoreStatus"></uni-load-more>
    </view>
    <view class="no-more" v-if="noMoreData">
      <text>没有更多数据了</text>
    </view>
  </view>
</template>

<script>
import api from '@/api'
import { formatTime } from '@/utils/helper'

export default {
  data() {
    return {
      storeId: '',
      totalRevenue: 0,
      totalCount: 0,
      currentMonth: this.getCurrentMonth(),
      showStats: true,
      pageSize: 10,
      page: 1,
      loading: false,
      noMoreData: false,
      loadMoreStatus: "more",
      groupedRecords: [],
    }
  },
  onReachBottom() {
    if (this.loadMoreStatus === "more") {
      this.page++;
      this.loadData();
    }
  },
  onLoad(options) {
    uni.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160',
    })
    this.storeId = options.id
    this.loadData();
    this.loadMonthlyStatistics(this.currentMonth)
  },
  methods: {
    formatTime,
    
    // 新增获取统计数据的action
    async loadMonthlyStatistics(month) {
      const stats = await api.store.getMonthlyStatistics({
        storeId: this.storeId,
        month
      })
      this.totalRevenue = stats.totalRevenue || 0  
      this.totalCount= (stats?.consumeCount ?? 0) + (stats?.rechargeCount ?? 0)
    },
    getCurrentMonth() {
      const now = new Date()
      return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`
    },
    onMonthChange(e) {
      this.currentMonth = e.detail.value
      this.page = 1
      this.groupedRecords = []
      this.noMoreData = false
      this.loadData()
      this.loadMonthlyStatistics(this.currentMonth)
    },
    getBalanceUnit(record) {
        const typeMap = {
            'StoredValue': '元',
            'CountBased': '次',
            'TimeBased': '分钟'
        }
        return typeMap[record.cardType] || ''
    },
    async loadData() {
      if (this.loading || this.noMoreData) return
      
      this.loading = true
      try {
        this.loadMoreStatus = "loading";
        const { total, groupedRecords } = await api.store.getRecords({ 
          storeId: this.storeId,
          month: this.currentMonth,
          page: this.page,
          pageSize: this.pageSize
        })
        
        if (groupedRecords.length === 0) {
          this.noMoreData = true
          return
        }

        if (this.page === 1) {
          this.groupedRecords = groupedRecords;
        } else {
          // 检查是否有相同日期的分组
          const lastGroupDate = this.groupedRecords[this.groupedRecords.length - 1]?.date;
          const newGroupDate = groupedRecords[0]?.date;
          
          if (lastGroupDate === newGroupDate) {
            // 相同日期分组，直接追加记录
            this.groupedRecords[this.groupedRecords.length - 1].records.push(
              ...groupedRecords[0].records
            );
            // 如果有更多分组，继续添加
            if (groupedRecords.length > 1) {
              this.groupedRecords.push(...groupedRecords.slice(1));
            }
          } else {
            // 不同日期分组，直接添加所有新分组
            this.groupedRecords.push(...groupedRecords);
          }
        }
        this.loadMoreStatus = this.groupedRecords.length >= total ? "noMore" : "more";
  
      } catch (error) {
        console.error('加载数据失败:', error)
        uni.showToast({
          title: '加载数据失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.nav-bar {
  display: flex;
  align-items: center;
  height: 44rpx;
  padding: 0 16rpx;
  background-color: $theme-color;
  color: #fff;
}

.nav-left, .nav-right {
  width: 40rpx;
}

.nav-title {
  flex: 1;
  text-align: center;
  font-size: 18rpx;
  font-weight: 500;
}

.month-card {
  padding: 24rpx;
  background: linear-gradient(135deg, $theme-color, #0ab956);
  color: #fff;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(7, 193, 96, 0.2);
}

.month-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.month-title {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 28rpx;
  color: #fff;
  padding: 12rpx 20rpx;
  background: rgba(255,255,255,0.15);
  border-radius: 8rpx;
}

.stats-header {
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: #fff;
  font-size: 26rpx;
  padding: 10rpx 16rpx;
  background: rgba(255,255,255,0.1);
  border-radius: 8rpx;
}

.month-stats {
  padding: 16rpx;
  margin-top: 16rpx;
}

.stat-row {
  display: flex;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-label {
  font-size: 24rpx;
  color: rgba(255,255,255,0.8);
  margin-bottom: 4rpx;
}

.stat-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #fff;
}
.month-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  font-size: 28rpx;
  margin-bottom: 24rpx;
  color: #fff;
  padding: 12rpx 20rpx;
  background: rgba(255,255,255,0.2);
  border-radius: 8rpx;
}

.month-summary {
  display: flex;
  justify-content: space-between;
  font-size: 28rpx;
}
.month-selector{
  display: flex;
  flex-direction: column;
  align-items: center;
}

.date {
  font-size: 28rpx;
  color: #666;
}

.date-summary {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}

.record-name {
  font-size: 30rpx;
  font-weight: 500;
}

.record-amount {
  font-size: 30rpx;
  font-weight: bold;
}

.record-sub {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
}

.record-list {
}

.transaction-list {
    padding:30rpx;
    background-color: #fff;
    display: flex;
    flex-direction: column;
    gap: 20rpx;
}
.transaction-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #eee;
}

.transaction-item:last-child {
    border-bottom: none;
}

.transaction-info {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
}

.transaction-type {
    font-size: 30rpx;
    color: #333;
}

.transaction-sub{
    font-size: 24rpx;
    color: #999;
}

.transaction-amount {
    font-size: 32rpx;
    color: #FF5252;
    font-weight: bold;
}
.amount-positive {
    color: #07C160;
}

.amount-unit {
    font-size: 24rpx;
    margin-left: 4rpx;
}

.empty-tip {
    text-align: center;
    padding: 40rpx 0;
    color: #999;
    font-size: 28rpx;
}
.record-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #fff;
  border-radius: 12rpx;
  margin-bottom: 12rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}

.record-icon {
  margin-right: 16rpx;
}

.record-content {
  flex: 1;
}

.record-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.record-amount {
  font-size: 28rpx;
  font-weight: bold;
}

.income {
  color: #07C160;
}

.expense {
  color: #FF6B6B;
}

.record-sub {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}
.record-group {
  margin-bottom: 20rpx;
}

.date-header {
  margin-bottom: 12rpx;
  padding:30rpx;
}

.date {
  font-size: 28rpx;
  color: #666;
}

.date-summary {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.record-icon {
  margin-right: 12rpx;
}

.record-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4rpx;
}

.record-name {
  font-size: 32rpx;
  font-weight: 500;
}

.record-amount {
  font-size: 32rpx;
  font-weight: bold;
}

.income {
  color: #07C160;
}

.expense {
  color: #FF6B6B;
}

.record-sub {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
}

.loading-more,
.no-more {
  text-align: center;
  padding: 20rpx;
  color: #999;
  font-size: 24rpx;
}
</style>
