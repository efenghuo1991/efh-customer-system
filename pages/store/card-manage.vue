<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="action-header card">
      <view class="card-count">
        套餐类型：{{ cardList.length }}种
      </view>
      <button class="add-btn" type="primary" size="mini" @click="addCard">
        <uni-icons type="plusempty" size="16" color="#FFFFFF"></uni-icons>
        添加套餐
      </button>
    </view>

    <!-- 卡片类型列表 -->
    <view class="card-list">
      <view class="card-item" v-for="item in cardList" :key="item.id">
        <view class="card-preview" :style="{ background: item.backgroundColor }">
          <view class="card-type-tag">{{ getCardTypeText(item.type) }}</view>
          <view class="card-info">
            <text class="card-name">{{ item.name }}</text>
            <text class="card-price">¥{{ item.sellingPrice }}</text>
          </view>
          <!-- 新增卡片使用信息 -->
          <view class="card-usage">
            <text v-if="item.type === 'StoredValue'" class="usage-item">
              <uni-icons type="wallet" size="16" color="rgba(255,255,255,0.8)"></uni-icons>
              卡内金额: ¥{{ item.amount || 0 }}
            </text>
            <text v-if="item.type === 'CountBased'" class="usage-item">
              <uni-icons type="list" size="16" color="rgba(255,255,255,0.8)"></uni-icons>
              可用次数: {{ item.amount || 0 }}次
            </text>
            <text v-if="item.type === 'TimeBased'" class="usage-item">
              <uni-icons type="clock" size="16" color="rgba(255,255,255,0.8)"></uni-icons>
              可用时长: {{ formatDuration(item.amount) }}
            </text>
          </view>
          <view class="card-validity">有效期：{{ getValidityText(item) }}</view>
        </view>

        <view class="card-actions">
          <view class="action-btn" @click="editCard(item)">
            <uni-icons type="edit" size="18" color="#07C160"></uni-icons>
            <text>编辑</text>
          </view>
          <view class="action-btn" :class="{ 'disabled': !item.status }" @click="toggleStatus(item)">
            <uni-icons :type="item.status ? 'checkmarkempty' : 'clear'" size="18"
              :color="item.status ? '#07C160' : '#FF4D4F'"></uni-icons>
            <text :style="{ color: item.status ? '#07C160' : '#FF4D4F' }">{{ item.status ? '已启用' : '已停用' }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import storeMixin from '@/mixins/store'
import api from '@/api'
import { formatDate, formatDuration } from '@/utils/helper'

export default {
  mixins: [storeMixin],
  data() {
    return {
      cardList: []
    }
  },
  onLoad() {
    if (this.currentStore) {
      this.loadCardList()
    }
  },
  methods: {
    formatDate,
    formatDuration,
    async loadCardList() {
      try {
        const list = await api.store.getCardTypes({
          storeId: this.currentStore.id
        })
        this.cardList = list
      } catch (error) {
        console.error('获取套餐列表失败:', error)
        uni.showToast({
          title: '获取套餐列表失败',
          icon: 'none'
        })
      }
    },

    getCardTypeText(type) {
      const types = {
        "StoredValue": '储值卡',
        "CountBased": '计次卡',
        "TimeBased": '计时卡'
      }
      return types[type] || '未知类型'
    },

    addCard() {
      uni.navigateTo({
        url: '/pages/store/card-edit'
      })
    },

    editCard(card) {
      uni.navigateTo({
        url: `/pages/store/card-edit?id=${card.id}`
      })
    },
    async toggleStatus(card) {
      try {
        await api.store.updateCardTypeStatus({
          id: card.id,
          storeId: this.currentStore.id,
          status: card.status ? 0 : 1
        })

        card.status = !card.status
        uni.showToast({
          title: card.status ? '启用成功' : '停用成功',
          icon: 'success'
        })
      } catch (error) {
        console.error('更新状态失败:', error)
        uni.showToast({
          title: '操作失败',
          icon: 'none'
        })
      }
    },


    getValidityText(item) {
      if (item.validityType == 'Permanent')
        return "永久有效";
      if (!item.validityValue || !item.validityUnit)
        return '未知有效期';

      switch (item.validityUnit) {
        case 'Day':
          return `${item.validityValue}天`;
        case 'Month':
          return `${item.validityValue}个月`;
        case 'Year':
          return `${item.validityValue}年`;
        default:
          return '未知有效期';
      }
    }
  }
}
</script>

<style>
.container {
  padding: 20rpx;
}

.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.card-count {
  font-size: 28rpx;
  color: #666;
}

.add-btn {
  display: flex;
  align-items: center;
  font-size: 28rpx;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.card-item {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
}

.card-preview {
  padding: 30rpx;
  position: relative;
  color: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.card-type-tag {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  background: rgba(255, 255, 255, 0.2);
}

.card-info {
  margin: 20rpx 0;
}

.card-name {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
  display: block;
}

.card-price {
  font-size: 40rpx;
  display: block;
}

.card-desc {
  font-size: 28rpx;
  margin-bottom: 16rpx;
}

.card-validity {
  position: absolute;
  bottom: 20rpx;
  right: 20rpx;
  font-size: 24rpx;
  opacity: 0.8;
}

.card-actions {
  display: flex;
  padding: 20rpx;
  border-top: 1rpx solid #EBEEF5;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-right: 30rpx;
  font-size: 28rpx;
  color: #666;
}

.action-btn.disabled {
  opacity: 0.6;
}

.card-usage {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin: 20rpx 0;
  font-size: 28rpx;
  opacity: 0.9;
}

.usage-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
</style>
