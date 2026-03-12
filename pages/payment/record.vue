<template>
  <view class="container">
    <!-- 顶部筛选条件 -->
    <view class="filter-card card">
      <view class="filter-item">
        <text class="label">时间范围</text>
        <picker mode="date" fields="month" @change="changeDate">
          <view class="value">{{currentDate}}</view>
        </picker>
      </view>
      <view class="filter-item">
        <text class="label">交易类型</text>
        <picker @change="changeType" :value="currentType" :range="typeList">
          <view class="value">{{typeList[currentType]}}</view>
        </picker>
      </view>
    </view>

    <!-- 收支列表 -->
    <view class="record-list">
      <view class="record-item card" v-for="item in recordList" :key="item.id">
        <view class="record-header">
          <text class="type" :class="item.type === 'income' ? 'income' : 'expense'">
            {{item.type === 'income' ? '收入' : '支出'}}
          </text>
          <text class="amount" :class="item.type === 'income' ? 'income' : 'expense'">
            {{item.type === 'income' ? '+' : '-'}}¥{{item.amount}}
          </text>
        </view>
        <view class="record-content">
          <text class="title">{{item.title}}</text>
          <text class="desc">{{item.desc}}</text>
        </view>
        <view class="record-footer">
          <text class="time">{{item.time}}</text>
          <text class="status" :class="item.status">{{item.statusText}}</text>
        </view>
      </view>
    </view>

    <!-- 加载更多 -->
    <uni-load-more :status="loadMoreStatus" />
  </view>
</template>

<script>
import api from '@/api'

export default {
  data() {
    return {
      currentDate: this.getCurrentMonth(),
      currentType: 0,
      typeList: ['全部', '收入', '支出'],
      recordList: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loadMoreStatus: 'more'
    }
  },
  onLoad() {
    this.loadRecords()
  },
  onReachBottom() {
    if (this.loadMoreStatus === 'more') {
      this.page++
      this.loadRecords()
    }
  },
  methods: {
    getCurrentMonth() {
      const date = new Date()
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      return `${year}-${month}`
    },
    async loadRecords() {
      try {
        this.loadMoreStatus = 'loading'
        const { total, list } = await api.payment.getRecords({
          page: this.page,
          pageSize: this.pageSize,
          date: this.currentDate,
          type: this.currentType > 0 ? this.typeList[this.currentType] : ''
        })
        
        if (this.page === 1) {
          this.recordList = list
        } else {
          this.recordList = [...this.recordList, ...list]
        }
        this.total = total
        
        this.loadMoreStatus = this.recordList.length >= total ? 'noMore' : 'more'
      } catch (error) {
        console.error('获取收支记录失败:', error)
        this.loadMoreStatus = 'more'
        uni.showToast({
          title: '获取收支记录失败',
          icon: 'none'
        })
      }
    },
    changeDate(e) {
      this.currentDate = e.detail.value
      this.page = 1
      this.recordList = []
      this.loadRecords()
    },
    changeType(e) {
      this.currentType = e.detail.value
      this.page = 1
      this.recordList = []
      this.loadRecords()
    }
  }
}
</script>

<style>
.filter-card {
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.filter-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #eee;
}

.filter-item:last-child {
  border-bottom: none;
}

.filter-item .label {
  font-size: 28rpx;
  color: #666;
}

.filter-item .value {
  font-size: 28rpx;
  color: #333;
}

.record-item {
  margin-bottom: 20rpx;
  padding: 20rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-header .type {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
}

.record-header .type.income {
  background: #E8F7ED;
  color: #07C160;
}

.record-header .type.expense {
  background: #FFEEEE;
  color: #FF6B6B;
}

.record-header .amount {
  font-size: 32rpx;
  font-weight: bold;
}

.record-header .amount.income {
  color: #07C160;
}

.record-header .amount.expense {
  color: #FF6B6B;
}

.record-content {
  margin-bottom: 20rpx;
}

.record-content .title {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.record-content .desc {
  font-size: 24rpx;
  color: #666;
}

.record-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 24rpx;
  color: #999;
}

.record-footer .status {
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
}

.record-footer .status.success {
  background: #E8F7ED;
  color: #07C160;
}

.record-footer .status.failed {
  background: #FFEEEE;
  color: #FF6B6B;
}
</style> 