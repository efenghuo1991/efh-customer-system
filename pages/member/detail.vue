<template>
  <view class="container">
    <!-- 会员基本信息卡片 -->
    <view class="member-card card">
      <!-- 会员信息内容 -->
      <view class="member-info">
        <view class="member-header">
          <view class="avatar" :style="{ backgroundColor: '#07C160' }">
            <text class="avatar-text">{{ memberInfo?.name?.substring(0, 1) ||
              '未' }}</text>
          </view>
          <view class="basic-info">
            <view class="member-name">{{ memberInfo?.name }}</view>
            <view class="member-phone" v-if="memberInfo?.phone">{{ memberInfo.phone }}</view>
          </view>
          <view class="member-actions">
            <view class="level">{{ memberInfo?.levelName }}</view>
            <view class="delete-btn" @click="handleDeleteMember" v-if="isStoreOwner">
              <uni-icons type="trash" size="20" color="#FF5252"></uni-icons>
            </view>
          </view>
        </view>
      </view>
    </view>
    <!-- 卡片列表 -->
    <view class="section card">
      <view class="section-header">
        <text class="title">卡片列表</text>
        <view class="add-card-btn" @click="handleAddCard">
          <uni-icons type="plusempty" size="18" color="#07C160"></uni-icons>
          <text class="add-card-text">办卡</text>
        </view>
      </view>
      <view class="card-list" v-if="memberCards.length > 0">
        <view class="card-item" v-for="card in memberCards" :key="card.id"
          :style="{ backgroundColor: card.cardType.backgroundColor }"> <!-- 添加点击事件 -->
          <view class="card-preview" :style="{ backgroundColor: card.cardType.backgroundColor }">
            <view class="card-type-tag">{{ card.cardType.name }}</view>
            <text class="card-validity" v-if="card.validityType === 'Fixed'">{{ formatDate(card.validityDate)
            }}</text>
            <text class="card-validity" v-else>
              永久有效
            </text>
            <view class="card-content">
              <view class="card-left">
                <text class="card-name">{{ card.cardType.name }}</text>
                <view class="card-balance">
                  <text class="balance-label">{{ getCardBalanceLabel(card.cardType.type) }}</text>
                  <text class="balance-value">{{ card.amount }}</text>
                  <text class="balance-unit">{{ getCardBalanceUnit(card.cardType.type) }}</text>
                </view>
              </view>
            </view>
          </view>
          <view class="card-actions">
            <view class="action-btn" @click="handleAction(card, 'consume')">
              <uni-icons type="shop" size="18" color="#fff"></uni-icons>
              <text>消费</text>
            </view>
            <view class="divider"></view>
            <view class="action-btn" @click="handleAction(card, 'recharge')">
              <uni-icons type="wallet" size="18" color="#fff"></uni-icons>
              <text>充值</text>
            </view>
            <view class="divider"></view>
            <view class="action-btn" @click="handleCardDetail(card)">
              <uni-icons type="list" size="18" color="#fff"></uni-icons>
              <text>明细</text>
            </view>
          </view>
        </view>
      </view>
      <view class="empty-tip" v-else>
        <text>暂无会员卡</text>
      </view>
    </view>
  </view>
</template>

<script>
import storeMixin from '@/mixins/store'
import api from '@/api'
import { formatDate, formatTime } from '@/utils/helper'

export default {
  mixins: [storeMixin],
  data() {
    return {
      memberId: null,
      memberInfo: null,
      memberCards: [],
      loading: true,
      switching: false
    }
  },
  computed: {
    isStoreOwner() {
      return this.currentStore.ownerId === this.getCurrentUserId()
    }
  },
  async onLoad(options) {
    this.memberId = options.id
    if (this.currentStore?.id) {
      await this.loadMemberInfo()
      await this.loadMemberCards()
    }
  },
  created() {
    uni.$on('card-updated', this.loadMemberCards)
  },
  beforeDestroy() {
    uni.$off('card-updated', this.loadMemberCards)
  },
  methods: {

    // 将 formatDate 添加到 methods 中
    formatDate(date) {
      // 如果导入的 formatDate 可用，则使用导入的函数
      return formatDate(date);
    },
    async loadMemberCards() {
      // 加载会员卡列表
      const cards = await api.member.getCards({
        memberId: this.memberId,
        storeId: this.currentStore.id
      })

      this.memberCards = cards
    },
    async loadMemberInfo() {
      try {
        if (!this.currentStore?.id) {
          throw new Error('请先选择门店')
        }
        if (!this.memberId) {
          throw new Error('会员ID不能为空')
        }

        this.loading = true
        const member = await api.member.detail({
          storeId: this.currentStore.id,
          memberId: this.memberId
        })

        if (!member) {
          throw new Error('会员不存在')
        }

        this.memberInfo = member

      } catch (error) {
        console.error('获取会员信息失败:', error)
        if (!this.currentStore?.id) {
          uni.showToast({
            title: '请先选择门店',
            icon: 'none'
          })
        } else {
          uni.showToast({
            title: error.message || '获取会员信息失败',
            icon: 'none'
          })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      } finally {
        this.loading = false
      }
    },
    async handleDeleteMember() {
      try {
        const res = await uni.showModal({
          title: '提示',
          content: '确定要删除该会员吗？删除后将无法恢复',
          confirmColor: '#FF5252'
        });

        if (res && res.confirm) {
          await api.member.delete(this.currentStore.id, this.memberId);

          uni.showToast({
            title: '删除成功',
            icon: 'success'
          });

          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        }
      } catch (error) {
        console.error('删除会员失败:', error);
        uni.showToast({
          title: '删除失败',
          icon: 'none'
        });
      }
    },
    async handleAddCard() {
      uni.navigateTo({
        url: `/pages/member/card?memberId=${this.memberId}`
      })
    },
    async handleCardCreated() {
      try {
        await this.loadMemberCards()
        uni.showToast({
          title: '创建会员卡成功',
          icon: 'success'
        })
      } catch (error) {
        uni.showToast({
          title: '刷新会员卡列表失败',
          icon: 'none'
        })
      }
    },
    async handleAction(card, type) {
      uni.navigateTo({
        url: `/pages/member/card-operation?type=${type}&id=${this.memberInfo.id}&cardId=${card.id}`
      })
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
    },
    // 添加卡片详情处理方法
    handleCardDetail(card) {
      uni.navigateTo({
        url: `/pages/member/card-detail?id=${card.id}&memberId=${this.memberId}`
      })
    },
    getCardBalanceLabel(type) {
      const typeMap = {
        'StoredValue': '余额',
        'CountBased': '剩余次数',
        'TimeBased': '剩余时长'
      }
      return typeMap[type] || '余额'
    },

    getCardBalanceUnit(type) {
      const typeMap = {
        'StoredValue': '元',
        'CountBased': '次',
        'TimeBased': '分钟'
      }
      return typeMap[type] || ''
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
}

/* 合并卡片通用样式 */
.card {
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  padding: 30rpx;
}

.member-card {
  margin-top: 20rpx;
}

/* 合并flex布局通用样式 */
.member-header,
.member-actions,
.avatar,
.delete-btn,
.add-card-btn,
.section-header {
  display: flex;
  align-items: center;
}

/* 合并文本样式 */
.member-name,
.title {
  font-size: 32rpx;
  font-weight: bold;
}

.member-phone,
.more {
  font-size: 28rpx;
  color: #666;
}

/* 头像样式 */
.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  justify-content: center;
  margin-right: 20rpx;
}

.avatar-text {
  color: #fff;
  font-size: 40rpx;
}

.basic-info {
  flex: 1;
}

.member-name {
  margin-bottom: 8rpx;
}

.level {
  color: #07C160;
  font-size: 28rpx;
}

.member-actions {
  gap: 20rpx;
}

/* 按钮样式 */
.delete-btn {
  width: 60rpx;
  height: 60rpx;
  justify-content: center;
  background: rgba(255, 82, 82, 0.1);
  border-radius: 50%;
}

.delete-btn:active {
  background: rgba(255, 82, 82, 0.2);
}

.add-card-btn {
  gap: 8rpx;
  padding: 12rpx 24rpx;
  background: rgba(7, 193, 96, 0.1);
  border-radius: 32rpx;
}

.add-card-btn:active {
  background: rgba(7, 193, 96, 0.2);
}

.add-card-text {
  font-size: 26rpx;
  color: #07C160;
}

/* 卡片列表区域 */
.section-header {
  justify-content: space-between;
  margin-bottom: 20rpx;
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

.card-balance {
  margin-top: 8rpx;
  display: flex;
  align-items: baseline;
}

.balance-label {
  font-size: 28rpx;
  opacity: 0.8;
  margin-right: 10rpx;
}

.balance-value {
  font-size: 36rpx;
  font-weight: bold;
}

.balance-unit {
  font-size: 28rpx;
  margin-left: 4rpx;
  opacity: 0.8;
}

.card-preview {
  padding: 20rpx;
  position: relative;
  color: #fff;
  min-height: 120rpx;
  display: flex;
  align-items: center;
}

.card-content {
  display: flex;
  align-items: center;
  width: 100%;
  padding-right: 120rpx;
  /* 为右侧有效期留出空间 */
}

.card-left {
  margin-left: 20rpx;
}

.card-validity {
  position: absolute;
  bottom: 20rpx;
  right: 20rpx;
  font-size: 24rpx;
  opacity: 0.8;
}

.card-sub {
  font-size: 28rpx;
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

.card-actions {
  display: flex;
  padding: 0;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 24rpx 0;
  font-size: 28rpx;
  color: #fff;
}
</style>