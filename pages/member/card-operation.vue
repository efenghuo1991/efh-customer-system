<template>
    <view class="container">

        <!-- 会员信息卡片 -->
        <view class="member-card card" v-if="memberInfo">
            <view class="avatar">
                <text class="avatar-text">{{ memberInfo?.name?.substring(0, 1) || '未' }}</text>
            </view>
            <view class="basic-info">
                <view class="member-name">{{ memberInfo.name }}</view>
                <view class="member-phone">{{ memberInfo?.phone }}</view>
            </view>
        </view>

        <!-- 搜索会员 -->
        <view class="search-box card" v-if="!memberInfo">
            <view class="search-input">
                <input type="text" v-model="searchKeyword" placeholder="请输入会员手机号" @confirm="searchMember" />
                <view class="search-btn" @click="searchMember">搜索</view>
            </view>
        </view>

        <!-- 加载中状态 -->
        <view class="loading-content" v-if="loading && !memberInfo">
            <uni-load-more status="loading" :iconSize="24" />
        </view>

        <!-- 搜索结果列表 -->
        <view class="member-list" v-if="!memberInfo && memberList.length > 0">
            <view class="member-item card" v-for="item in memberList" :key="item.id" @click="selectMember(item)">
                <view class="member-info">
                    <view class="name">{{ item.name }}</view>
                    <view class="phone">{{ item.phone }}</view>
                </view>
                <view class="member-extra">
                    <view class="card-count">{{ item.cardCount || 0 }}张卡</view>
                </view>
            </view>
            <!-- 加载更多 -->
            <uni-load-more :status="loadMoreStatus" />
        </view>

        <!-- 空状态 -->
        <view class="empty-state" v-if="!loading && !memberInfo && memberList.length === 0">
            <text>暂无会员数据</text>
        </view>

        <!-- 会员卡片列表 -->
        <view class="cards-section card" v-if="memberInfo">
            <view class="section-header" v-if="!fromDetail">
                <view class="section-title">
                    {{ currentCard ? '已选会员卡' : '选择会员卡' }}
                </view>
                <view class="section-action" v-if="currentCard" @click="resetCardSelection">
                    重新选择
                </view>
            </view>
            <view class="section-header" v-else>
                <view class="section-title">当前会员卡</view>
            </view>

            <!-- 已选卡片 -->
            <view class="selected-card" v-if="currentCard"
                :style="{ backgroundColor: currentCard.cardType.backgroundColor }">
                <view class="card-type-tag">{{ currentCard.cardType.name }}</view>
                <view class="card-info">
                    <text class="card-name">{{ currentCard.cardType.name }}</text>
                    <text class="card-balance" v-if="currentCard.cardType.type === 'StoredValue'">
                        余额：¥{{ currentCard.amount }}
                    </text>
                    <text class="card-balance" v-if="currentCard.cardType.type === 'CountBased'">
                        剩余次数：{{ currentCard.amount }}次
                    </text>
                    <text class="card-balance" v-if="currentCard.cardType.type === 'TimeBased'">
                        剩余时长：{{ formatDuration(currentCard.amount) }}
                    </text>
                </view>
            </view>

            <!-- 卡片列表 -->
            <view class="cards-list" v-else>
                <radio-group @change="selectCard">
                    <label class="card-item" v-for="card in memberCards" :key="card.id">
                        <radio :value="String(card.id)" :checked="currentCard?.id === card.id" />
                        <view class="card-info">
                            <text class="card-name">{{ card.cardType.name }}</text>
                            <text class="card-balance" v-if="card.cardType.type === 'StoredValue'">
                                余额：¥{{ card.amount }}
                            </text>
                            <text class="card-balance" v-if="card.cardType.type === 'CountBased'">
                                剩余次数：{{ card.amount }}次
                            </text>
                            <text class="card-balance" v-if="card.cardType.type === 'TimeBased'">
                                剩余时长：{{ formatDuration(card.amount) }}
                            </text>
                            <text class="card-type">{{ getCardTypeText(card.cardType.type) }}</text>
                        </view>
                    </label>
                </radio-group>
            </view>
        </view>

        <!-- 操作金额 -->
        <view class="amount-card card" v-if="memberInfo && currentCard">
            <!-- 操作金额区域 -->
            <view class="amount-section">
                <!-- 主要金额输入 -->
                <view class="input-group">
                    <text class="label">{{ getAmountTitle(currentCard.cardType.type) }}</text>
                    <view class="input-wrapper">
                        <text v-if="currentCard.cardType.type === 'StoredValue'" class="currency">¥</text>
                        <input type="digit" v-model="amount"
                            :placeholder="getAmountPlaceholder(currentCard.cardType.type)" />
                    </view>
                </view>

                <!-- 实收金额输入 -->
                <view class="input-group" v-if="isRecharge">
                    <text class="label">实际收款金额</text>
                    <view class="input-wrapper">
                        <text class="currency">¥</text>
                        <input type="digit" v-model="actualPrice" placeholder="请输入实际收款金额" />
                    </view>
                </view>

                <!-- 备注输入 -->
                <view class="input-group">
                    <text class="label">备注</text>
                    <view class="input-wrapper">
                        <input type="text" v-model="remark" placeholder="请输入备注（选填）" />
                    </view>
                </view>
            </view>
        </view>

        <!-- 提交按钮 -->
        <view class="submit-btn" v-if="memberInfo">
            <button type="primary" @click="handleSubmit">{{ isRecharge ? '确认充值' : '确认消费' }}</button>
        </view>
    </view>
</template>

<script>
import storeMixin from '@/mixins/store'
import api from '@/api'
import { formatDuration } from '@/utils/helper'

export default {
    mixins: [storeMixin],
    data() {
        return {
            isRecharge: false, // 是否为充值操作
            searchKeyword: '',
            loading: false,
            memberInfo: null,
            memberList: [],
            page: 1,
            pageSize: 5,
            total: 0,
            loadMoreStatus: 'more',
            amount: null,
            actualPrice: null, // 实收金额，仅充值时使用
            memberId: '',
            memberCards: [],
            currentCard: null,
            fromDetail: false,
            remark: ''
        }
    },
    onReachBottom() {
        if (this.loadMoreStatus === 'more') {
            this.page++
            this.loadMembers()
        }
    },
    onLoad(options) {
        this.isRecharge = options.type === 'recharge'
        // 动态设置标题
        uni.setNavigationBarTitle({
            title: this.isRecharge ? '会员充值' : '会员消费'
        })

        if (options.id) {
            this.memberId = options.id
            this.cardId = options.cardId
            this.fromDetail = !!options.cardId
            if (this.memberId) {
                this.loadMemberInfo()
            }
        }
    },
    methods: {
        formatDuration,
        async loadMemberInfo() {
            try {
                if (!this.currentStore) {
                    throw new Error('请先选择门店')
                }
                const member = await api.member.detail({
                    storeId: this.currentStore.id,
                    memberId: this.memberId
                })
                this.memberInfo = member
                await this.loadMemberCards()
            } catch (error) {
                console.error('获取会员信息失败:', error)
                uni.showToast({
                    title: error.message || '获取会员信息失败',
                    icon: 'none'
                })
                setTimeout(() => {
                    uni.navigateBack()
                }, 1500)
            }
        },
        async loadMembers(e) {
            try {
                if (this.page === 1) {
                    this.loading = true
                }
                this.loadMoreStatus = 'loading'
                const { total, list } = await api.member.list({
                    page: this.page,
                    pageSize: this.pageSize,
                    keyword: this.searchKeyword,
                    storeId: this.currentStore.id
                })

                if (this.page === 1) {
                    this.memberList = list
                } else {
                    this.memberList = [...this.memberList, ...list]
                }
                this.total = total

                this.loadMoreStatus = this.memberList.length >= total ? 'noMore' : 'more'
            } catch (error) {
                console.error('搜索会员失败:', error)
                this.loadMoreStatus = 'more'
                uni.showToast({
                    title: '搜索会员失败',
                    icon: 'none'
                })
            } finally {
                this.loading = false
            }
        },
        // 搜索会员
        searchMember() {
            this.loading = true
            this.page = 1
            this.memberList = []
            this.loadMoreStatus = 'more'
            this.loadMembers()
        },
        async selectMember(member) {
            this.memberInfo = member
            this.memberId = member.id
            this.memberList = []  // 清空搜索结果列表
            await this.loadMemberCards()
        },
        selectCard(e) {
            const cardId = Number(e.detail.value)  // 转换回数字类型
            this.currentCard = this.memberCards.find(card => card.id === cardId)
        },
        getCardTypeText(type) {
            const types = {
                'StoredValue': '储值卡',
                'CountBased': '计次卡',
                'TimeBased': '计时卡'
            }
            return types[type] || '未知类型'
        },
        // 新增加载会员卡列表方法
        async loadMemberCards() {
            try {
                const cards = await api.member.getCards({
                    storeId: this.currentStore.id,
                    memberId: this.memberId
                })
                this.memberCards = cards
                if (this.cardId) {
                    this.currentCard = cards.find(card => card.id === Number(this.cardId))
                } else {
                    if (this.memberCards.length == 1) {
                        this.currentCard = cards[0]
                    }
                }
            } catch (error) {
                console.error('获取会员卡列表失败:', error)
                uni.showToast({
                    title: '获取会员卡列表失败',
                    icon: 'none'
                })
            }
        },

        resetCardSelection() {
            this.currentCard = null
            this.amount = ''  // 清空消费金额
        },

        getAmountTitle(type) {
            const prefix = this.isRecharge ? '充值' : '消费'
            const titles = {
                'StoredValue': `${prefix}金额（单位：元）`,
                'CountBased': `${prefix}次数`,
                'TimeBased': `${prefix}时长（单位：分钟）`
            }
            return titles[type] || `${prefix}金额`
        },

        getAmountPlaceholder(type) {
            const prefix = this.isRecharge ? '充值' : '消费'
            const placeholders = {
                'StoredValue': `请输入${prefix}金额`,
                'CountBased': `请输入${prefix}次数`,
                'TimeBased': `请输入${prefix}分钟`
            }
            return placeholders[type] || `请输入${prefix}金额`
        },

        // 验证输入金额
        validateAmount() {
            const { type } = this.currentCard.cardType
            const amountTitle = this.getAmountTitle(type)

            // 验证是否大于0
            if (!this.amount || Number(this.amount) <= 0) {
                throw new Error(`${amountTitle}必须大于0`)
            }

            if (this.isRecharge) {
                if (!this.actualPrice || Number(this.actualPrice) <= 0) {
                    throw new Error('实收金额必须大于0')
                }
            } else {
                // 消费时验证余额
                if (Number(this.amount) > Number(this.currentCard.amount)) {
                    const errorMsg = type === 'StoredValue' ? '余额不足' : '剩余次数/时长不足'
                    throw new Error(errorMsg)
                }
            }
        },

        async handleSubmit() {
            if (!this.currentCard) {
                uni.showToast({
                    title: '请选择会员卡',
                    icon: 'none'
                })
                return
            }

            try {
                // 验证输入金额
                this.validateAmount()

                this.loading = true
                const params = {
                    amount: this.amount,
                    remark: this.remark
                }

                if (this.isRecharge) {
                    params.actualPrice = this.actualPrice
                }

                const api_method = this.isRecharge ? api.member.recharge : api.member.consume
                await api_method(
                    this.currentStore.id,
                    this.memberInfo.id,
                    this.currentCard.id,
                    params
                )

                uni.showToast({
                    title: this.isRecharge ? '充值成功' : '消费成功',
                    icon: 'success'
                })
                if (typeof uni.$emit === 'function') {
                    uni.$emit('card-updated')
                    uni.$emit('store-statistics')
                }
                setTimeout(() => {
                    uni.navigateBack()
                }, 1500)
            } catch (error) {
                console.error(this.isRecharge ? '充值失败:' : '消费失败:', error)
                uni.showToast({
                    title: error.message || (this.isRecharge ? '充值失败' : '消费失败'),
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
/* 会员卡片基础样式 */
.member-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx;
    margin-top: 20rpx;
}

.basic-info {
    flex: 1;
}

.member-name {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 8rpx;
}

.member-phone {
    font-size: 28rpx;
    color: #666;
}

/* 会员信息样式 */
.member-info {
    margin-bottom: 20rpx;
}

/* 搜索框样式 */
.search-box {
    margin-top: 20rpx;
}

.search-input {
    display: flex;
    align-items: center;
    background: #F5F5F5;
    border-radius: 8rpx;
    padding: 0 20rpx;
}

.search-input input {
    flex: 1;
    height: 80rpx;
    font-size: 28rpx;
}

.search-btn {
    padding: 0 30rpx;
    height: 80rpx;
    line-height: 80rpx;
    color: #07C160;
    font-size: 28rpx;
}

/* 搜索结果样式 */
.search-result {
    margin-top: 20rpx;
    overflow-y: auto;
}

.member-item {
    padding: 20rpx;
    margin: 20rpx;
    cursor: pointer;
}

.member-item:active {
    background-color: #f5f5f5;
}

.member-info {
    margin-bottom: 10rpx;
}

.name {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 10rpx;
}

.phone {
    font-size: 28rpx;
    color: #666;
}

.member-extra {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-top: 10rpx;
}

.card-count {
    font-size: 24rpx;
    color: #666;
    background: #F5F5F5;
    padding: 4rpx 16rpx;
    border-radius: 20rpx;
}

/* 卡片区域样式 */
.cards-section {
    margin-top: 20rpx;
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx;
    border-bottom: 1rpx solid #EBEEF5;
}

.section-title {
    font-size: 28rpx;
    color: #666;
}

.section-action {
    font-size: 28rpx;
    color: #07C160;
    margin-left: auto;
}

.selected-card {
    padding: 20rpx;
    color: #fff;
    background: #fff;
    border-radius: 12rpx;
    overflow: hidden;
    position: relative;
    min-height: 120rpx;
    display: flex;
    align-items: center;
}

.selected-card .card-name {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 10rpx;
}

.selected-card .card-balance {
    font-size: 28rpx;
    margin-bottom: 6rpx;
}

.selected-card .card-type {
    font-size: 24rpx;
}

.selected-card .card-type-tag {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    padding: 4rpx 12rpx;
    border-radius: 8rpx;
    font-size: 24rpx;
    background: rgba(255, 255, 255, 0.2);
}

/* 卡片列表样式 */
.cards-list {
    padding: 20rpx;
}

.cards-list .card-name {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 10rpx;
}

.cards-list .card-balance {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 6rpx;
}

.cards-list .card-type {
    font-size: 24rpx;
    color: #07C160;
}

.card-item {
    display: flex;
    align-items: center;
    padding: 20rpx;
    margin-bottom: 20rpx;
    background: #f8f8f8;
    border-radius: 8rpx;
}

.card-item:last-child {
    margin-bottom: 0;
}

.card-info {
    margin-left: 20rpx;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

/* 金额输入区域样式 */
.amount-card {
    margin-top: 20rpx;
}

.amount-title {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 20rpx;
}

.amount-input {
    display: flex;
    align-items: center;
}

.amount-input .symbol {
    font-size: 40rpx;
    margin-right: 10rpx;
}

.amount-input input {
    font-size: 40rpx;
    flex: 1;
}

/* 备注输入框样式 */
.desc-input {
    margin-top: 20rpx;
    border-top: 1rpx solid #EBEEF5;
    padding-top: 20rpx;
}

.desc-input input {
    font-size: 28rpx;
    width: 100%;
    color: #666;
}

/* 提交按钮样式 */
.submit-btn {
    margin: 40rpx 20rpx;
}

.avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background: #07C160;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20rpx;
}

.avatar-text {
    color: #fff;
    font-size: 40rpx;
}

.amount-section {
    padding: 30rpx;
}

.input-group {
    margin-bottom: 30rpx;
}

.input-group:last-child {
    margin-bottom: 0;
}

.label {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 16rpx;
    display: block;
}

.input-wrapper {
    display: flex;
    align-items: center;
    background-color: #F8F8F8;
    padding: 20rpx;
    border-radius: 8rpx;
}

.currency {
    font-size: 36rpx;
    color: #333;
    margin-right: 10rpx;
    font-weight: bold;
}

.input-wrapper input {
    flex: 1;
    font-size: 32rpx;
    height: 44rpx;
    line-height: 44rpx;
}

.empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 100rpx 0;
    color: #999;
    font-size: 28rpx;
}
</style>