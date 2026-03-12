<template>
    <view class="container">
        <!-- 卡片信息 -->
        <view class="card-info card" :style="{ backgroundColor: cardInfo?.cardType?.backgroundColor }">
            <view class="card-header">
                <text class="card-name">{{ cardInfo?.cardType?.name }}</text>
                <text class="card-type-tag">{{ getCardTypeText(cardInfo?.cardType?.type) }}</text>
            </view>
            <view class="card-balance">
                <text class="balance-label">{{ getBalanceLabel }}</text>
                <text class="balance-value">{{ cardInfo?.amount }}</text>
                <text class="balance-unit">{{ getBalanceUnit }}</text>
            </view>
            <text class="card-validity">{{ getValidityText(cardInfo) }}</text>
        </view>

        <!-- 交易记录 -->
        <view class="transactions card">
            <view class="section-header">
                <text class="title">交易记录</text>
            </view>
            <view class="transaction-list">
                <view class="transaction-item" v-for="item in transactions" :key="item.id">
                    <view class="transaction-info">
                        <text class="transaction-type">{{ item.type === 'Consume' ? '消费' : '充值' }}</text>
                        <text class="transaction-time">{{ formatTime(item.createTime) }}</text>
                    </view>
                    <view class="transaction-amount" :class="{ 'amount-positive': item.type === 'Recharge' }">
                        <text>{{ item.type === 'Consume' ? '-' : '+' }}{{ item.amount }}</text>
                        <text class="amount-unit">{{ getBalanceUnit }}</text>
                    </view>
                </view>
            </view>
            <view class="empty-tip" v-if="transactions.length === 0">
                <text>暂无交易记录</text>
            </view>
        </view>
    </view>
</template>

<script>
import api from '@/api'
import storeMixin from '@/mixins/store'

import { formatDate, formatTime } from '@/utils/helper'

export default {
    mixins: [storeMixin],
    data() {
        return {
            cardId: null,
            memberId: null,
            cardInfo: null,
            transactions: [],
            loading: false
        }
    },
    computed: {
        getBalanceLabel() {
            const typeMap = {
                'StoredValue': '余额',
                'CountBased': '剩余次数',
                'TimeBased': '剩余时长'
            }
            return typeMap[this.cardInfo?.cardType?.type] || '余额'
        },
        getBalanceUnit() {
            const typeMap = {
                'StoredValue': '元',
                'CountBased': '次',
                'TimeBased': '分钟'
            }
            return typeMap[this.cardInfo?.cardType?.type] || ''
        }
    },
    onLoad(options) {
        this.cardId = options.id
        this.memberId = options.memberId
        this.loadCardDetail();
    },
    methods: {
        formatDate,
        formatTime,
        getCardTypeText(type) {
            const types = {
                'StoredValue': '储值卡',
                'CountBased': '计次卡',
                'TimeBased': '计时卡'
            }
            return types[type] || '未知类型'
        },
        getValidityText(card) {
            if (!card) return ''
            return card.validityType === 'Fixed'
                ? `有效期至：${formatDate(card.validityDate)}`
                : '永久有效'
        },
        async loadCardDetail() {
            try {
                this.loading = true
                // 加载卡片信息
                const cardInfo = await api.member.getCard({
                    storeId: this.currentStore.id,
                    memberId: this.memberId,
                    cardId: this.cardId
                })
                this.cardInfo = cardInfo
                // 加载交易记录
                const transactions = await api.member.getCardTransactions({
                    storeId: this.currentStore.id,
                    memberId: this.memberId,
                    cardId: this.cardId
                })
                this.transactions = transactions.list
            } catch (error) {
                console.error('加载卡片详情失败:', error)
                uni.showToast({
                    title: error.message || '加载失败',
                    icon: 'none'
                })
            } finally {
                this.loading = false
            }
        }
    }
}
</script>

<style scoped>
.container {
    padding: 20rpx;
}

.card {
    background: #fff;
    border-radius: 12rpx;
    margin-bottom: 20rpx;
    overflow: hidden;
}

.card-info {
    padding: 30rpx;
    color: #fff;
    position: relative;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
}

.card-name {
    font-size: 36rpx;
    font-weight: bold;
}

.card-type-tag {
    padding: 4rpx 12rpx;
    border-radius: 8rpx;
    font-size: 24rpx;
    background: rgba(255, 255, 255, 0.2);
}

.card-balance {
    margin-bottom: 20rpx;
}

.balance-label {
    font-size: 28rpx;
    opacity: 0.8;
    margin-right: 10rpx;
}

.balance-value {
    font-size: 48rpx;
    font-weight: bold;
}

.balance-unit {
    font-size: 28rpx;
    margin-left: 10rpx;
}

.card-validity {
    position: absolute;
    bottom: 20rpx;
    right: 20rpx;
    font-size: 24rpx;
    opacity: 0.8;
}

.transactions {
    padding: 30rpx;
}

.section-header {
    margin-bottom: 20rpx;
}

.title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
}

.transaction-list {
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

.transaction-time {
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
</style>