<template>
  <view class="membership-page">
    <uni-load-more v-if="showLoading" status="loading" :show-text="false" />
  </view>
  <view class="container">
    <view class="header">
      <text class="title">选择适合您的会员等级</text>
      <text class="subtitle">认证会员享受更多特权</text>
      <view v-if="promoCode" class="promo-info">
        <text v-if="discountRate">已享专属优惠: {{ discountRate * 100 }}%</text>
      </view>
    </view>

    <view class="level-tag">{{ currentLevel.name }}</view>
    <view class="level-list">
      <view class="level-card" v-for="level in levels" :key="level.id"
        @click="level.currentPrice > 0 && level.id >= currentLevel.id && selectLevel(level)"
        :class="{ disabled: level.id < currentLevel.id }">
        <view class="level-header">
          <text class="level-name">
            {{ level.name }}
            <text v-if="level.id === currentLevel.id" class="current-tag">(当前等级)</text>
          </text>
          <text class="level-price" v-if="level?.currentPrice > 0">¥{{ level.currentPrice }}/年  
            <text v-if="promoCode" class="discount-tag">推广专属优惠</text>
          </text>
          <text class="level-price free" v-else>免费</text>
        </view>

        <view class="limit-list">
          <view class="limit-item">
            <text class="label">门店数量上限</text>
            <text class="value" v-if="level.storeLimit">{{ level.storeLimit }}个</text>
            <text class="value" v-else>不限</text>
          </view>
          <view class="limit-item">
            <text class="label">每店会员上限</text>
            <text class="value" v-if="level.memberLimit">{{ level.memberLimit }}人</text>
            <text class="value" v-else>不限</text>
          </view>
          <view class="limit-item">
            <text class="label">每店员工上限</text>
            <text class="value" v-if="level.staffLimit">{{ level.staffLimit }}人</text>
            <text class="value" v-else>不限</text>
          </view>
        </view>

        <view class="level-footer" v-if="level.currentPrice > 0">
          <view class="upgrade-hint">
            <text class="hint-text" v-if="level.id > currentLevel.id">点击卡片立即认证</text>
            <text class="hint-text" v-else-if="level.id === currentLevel.id">点击卡片立即续费</text>
            <text class="hint-arrow">→</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 添加购买弹窗 -->
    <uni-popup ref="buyPopup" type="bottom">
      <view class="buy-popup">
        <view class="popup-header">
          <text class="popup-title">选择购买年限</text>
          <text class="close-btn" @click="closeBuyPopup">×</text>
        </view>

        <view class="selected-level">
          <text class="level-name">{{ selectedLevel.name }}</text>
          <text class="expire-date" v-if="estimatedExpireTime">预计到期时间: {{ estimatedExpireTime }}</text>
        </view>

        <view class="year-options">
          <view class="year-item" v-for="year in [1, 2, 3]" :key="year" :class="{ active: selectedYears === year }"
            @click="selectedYears = year">
            <text class="year">{{ year }}年</text>
            <text class="original-price" v-if="selectedLevel.originalPrice > selectedLevel.currentPrice">¥{{
              selectedLevel.originalPrice * year }}</text>
            <text class="price">¥{{ getPriceByYear(year) }}</text>
            <text class="daily-price">仅需 ¥{{ (getPriceByYear(year) / (year * 365)).toFixed(2) }}/天</text>
            <text class="discount" v-if="selectedLevel.yearlyDiscounts && selectedLevel.yearlyDiscounts[year] != 1">
              折上{{ formatDiscountText(selectedLevel.yearlyDiscounts[year]) }}
            </text>
            <text class="save-price" v-if="year > 1 || selectedLevel.currentPrice < selectedLevel.originPrice">
              省¥{{
                (selectedLevel.originalPrice * year - getPriceByYear(year)).toFixed(2)
              }}</text>
          </view>
        </view>

        <button class="confirm-btn" @click="handleUpgrade">
          确认支付 ¥{{ this.finalPrice }}
        </button>
      </view>
    </uni-popup>

    <!-- 添加错误弹窗 -->
    <uni-popup ref="errorPopup" type="center">
      <view class="error-popup">
        <text class="error-title">{{ errorMessage }}</text>
        <button class="contact-btn" open-type="contact">购买遇到问题，请联系客服</button>
        <button class="retry-btn" @click="$refs.errorPopup.close()">暂不购买</button>
      </view>
    </uni-popup>

    <view class="tips">仅支持中国大陆的商家进行认证</view>
  </view>
</template>

<script>
import api from "@/api";

import { formatDate, formatTime } from '@/utils/helper'

export default {
  data() {
    return {
      showLoading: false,
      currentLevel: {},
      levels: [],
      selectedLevel: {},
      selectedYears: 1,
      errorMessage: '支付失败',
      promoCode: null,
      discountRate: null,
    };
  },
  onLoad(options) {
    if (options.scene) {
      const scene = decodeURIComponent(options.scene)
      if (scene.startsWith('promo_')) {
        const promoCode = scene.split('_')[1]
        uni.setStorageSync('promoCode', promoCode)
      }
    }
    this.loadData();    
  },

  computed: {
    // 示例1：计算最终价格
    finalPrice() {
      if (!this.selectedLevel.yearlyDiscounts) return this.selectedLevel.currentPrice * this.selectedYears;
      const discount = this.selectedLevel.yearlyDiscounts[this.selectedYears] || 1;
      return (this.selectedLevel.currentPrice * this.selectedYears * discount).toFixed(2);
    },
    // 示例2：计算预计到期时间
    estimatedExpireTime() {
      if (!this.selectedLevel || !this.selectedYears) return '';
      if (this.selectedLevel.id === this.currentLevel.id && this.currentLevel.expireTime) {
        const expireTime = new Date(this.currentLevel.expireTime * 1000);
        expireTime.setFullYear(expireTime.getFullYear() + this.selectedYears);
        return formatDate(Math.floor(expireTime.getTime() / 1000));
      }
      const expireTime = new Date();
      expireTime.setFullYear(expireTime.getFullYear() + this.selectedYears);
      return formatDate(Math.floor(expireTime.getTime() / 1000));
    }
  },
  methods: {
    async handlePromoCode() {
      const promoCode = uni.getStorageSync('promoCode');
      try {
        const res = await api.promo.getPromoCodeDetail(promoCode);
        if(res == null || res.discount == 0) 
          return;
        this.promoCode = promoCode;
        this.discountRate = res.discount;
        // 应用优惠到会员价格
        this.levels = this.levels.map(level => ({
          ...level,
          currentPrice: (level.currentPrice * (1 - this.discountRate)).toFixed(2)
        }));
      } catch (error) {
        console.error('获取推荐码信息失败:', error);
      }
    },
    async loadData() {
      try {
        const [currentLevel, levels] = await Promise.all([
          api.user.getCurrentLevel(),
          api.user.getLevels(),
        ]);
        this.currentLevel = currentLevel;
        this.levels = levels;
        await this.handlePromoCode();
      } catch (error) {
        console.error("获取会员等级信息失败:", error);
        uni.showToast({
          title: "获取会员等级信息失败",
          icon: "none",
        });
      }
    },
    getPriceByYear(year) {
      if (!this.selectedLevel.yearlyDiscounts) return this.selectedLevel.currentPrice * year;
      const discount = this.selectedLevel.yearlyDiscounts[year] || 1;
      return (this.selectedLevel.currentPrice * year * discount).toFixed(2);
    },
    selectLevel(level) {
      this.selectedLevel = level;
      this.selectedYears = 1;
      this.$refs.buyPopup.open();
    },

    closeBuyPopup() {
      this.$refs.buyPopup.close();
    },

    async handleUpgrade() {
      try {
        // 1. 创建订单
        const orderRes = await api.user.createUpgradeOrder({
          levelId: this.selectedLevel.id,
          years: this.selectedYears,
          promoCode: this.promoCode,
        });

        // 2. 调起微信支付
        await uni.requestPayment({
          provider: "wxpay",
          orderInfo: orderRes.payParams, // 后端返回的支付参数
          timeStamp: orderRes.timeStamp,
          nonceStr: orderRes.nonceStr,
          package: orderRes.package,
          signType: orderRes.signType,
          paySign: orderRes.paySign,
          success: (res) => {
            this.showLoading = true;
            setTimeout(async () => {
              // 1. 创建订单
              const payReturnRes = await api.wechat.payReturn({
                orderId: orderRes.orderId,
              });

              this.showLoading = false;
              if (payReturnRes.success) {
                uni.showToast({ title: '支付成功', icon: 'success' });

                if (typeof uni.$emit === 'function') {
                  uni.$emit('currentLevel-updated')
                }
                this.closeBuyPopup();
                this.loadData();
              } else {
                uni.showToast({ title: payReturnRes.message || '支付结果查询失败', icon: 'none' });
              }
            }, 1000);
          },
          fail: (error) => {
            if (error.errMsg && error.errMsg.includes("requestPayment:fail cancel")) {
              uni.showToast({
                title: "支付已取消",
                icon: "none",
              });
            }
          },
        });
      } catch (error) {
        this.errorMessage = error.message || "支付失败";
        this.$refs.errorPopup.open();
      }
    },
    formatDiscountText(discount) {
      const discountValue = discount * 10;
      return discountValue % 1 === 0 ? `${discountValue}折` : `${discountValue.toFixed(1)}折`;
    },
  },
};
</script>

<style>
.container {
  min-height: 100vh;
  background: #f8f8f8;
  padding: 30rpx;
}

.header {
  text-align: center;
  margin-bottom: 40rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
  display: block;
}

.subtitle {
  font-size: 28rpx;
  color: #666;
}

.level-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.level-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05); 
  position: relative;
}

.level-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.level-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.level-price {
  font-size: 32rpx;
  color: #ff6b6b;
  font-weight: bold;
}

.level-price.free {
  color: #07c160;
}

.limit-list {
  margin-bottom: 30rpx;
}

.limit-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.limit-item .label {
  font-size: 28rpx;
  color: #666;
}

.limit-item .value {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.level-footer {
  margin-top: 20rpx;
  text-align: right;
}

.upgrade-hint {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 16rpx;
  background: rgba(7, 193, 96, 0.1);
  border-radius: 20rpx;
}

.hint-text {
  font-size: 24rpx;
  color: #07c160;
}

.hint-arrow {
  font-size: 24rpx;
  color: #07c160;
  font-weight: bold;
}

.upgrade-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background: #07c160;
  color: #ffffff;
  border-radius: 40rpx;
  font-size: 28rpx;
  border: none;
}

.upgrade-btn.current {
  background: #e0e0e0;
}

.tips {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  margin-top: 40rpx;
}

.level-tag {
  position: absolute;
  right: 0;
  top: 0;
  background: #07c160;
  color: #fff;
  font-size: 24rpx;
  padding: 8rpx 20rpx;
  border-radius: 0 16rpx 0 16rpx;
}

.tap-hint {
  font-size: 26rpx;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.tap-hint .icon {
  font-size: 32rpx;
}

/* 弹窗样式 */
.buy-popup {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 30rpx;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.close-btn {
  font-size: 40rpx;
  color: #999;
  padding: 10rpx;
}

.selected-level {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  margin-bottom: 30rpx;
}

.year-options {
  display: flex;
  gap: 20rpx;
  margin-bottom: 40rpx;
}

.year-item {
  flex: 1;
  border: 2rpx solid #eee;
  border-radius: 12rpx;
  padding: 20rpx;
  text-align: center;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.original-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
}

.price {
  font-size: 36rpx;
  color: #ff6b6b;
  font-weight: bold;
}

.daily-price {
  font-size: 22rpx;
  color: #666;
}

.save-price {
  font-size: 22rpx;
  color: #ff6b6b;
  margin-top: 4rpx;
}

.year-item.active {
  border-color: #07c160;
  background: #f0fff5;
}

.year {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 4rpx;
}

.discount {
  position: absolute;
  right: -2rpx;
  top: -2rpx;
  background: #ff6b6b;
  color: #fff;
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 0 12rpx 0 12rpx;
}

.confirm-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  background: #07c160;
  color: #fff;
  border-radius: 45rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
}

.expire-date {
  font-size: 24rpx;
  color: #666;
  margin-top: 10rpx;
  display: block;
}

.level-card.disabled {
  opacity: 0.6;
  pointer-events: none;
}

.error-popup {
  background: #fff;
  padding: 40rpx;
  border-radius: 16rpx;
  width: 80%;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.1);
}

.error-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
  display: block;
  text-align: center;
  margin-bottom: 30rpx;
}

.contact-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background: #07C160;
  color: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
  margin-bottom: 20rpx;
  border: none;
}

.retry-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background: transparent;
  color: #666;
  border-radius: 40rpx;
  font-size: 28rpx;
  border: 1rpx solid #e0e0e0;
}

.current-tag {
  color: #07C160;
  font-size: 24rpx;
  margin-left: 10rpx;
}

.promo-info {
  margin-top: 20rpx;
  padding: 15rpx;
  background: #f0f8ff;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #333;
}

.promo-info text {
  display: block;
  margin-bottom: 10rpx;
}

.discount-tag {
  position: absolute;
  top: -10px;
  right: 10px;
  padding: 2px 6px;
  background-color: #07c160;
  color: #fff;
  border-radius: 4px;
  font-size: 12px;
}
</style>
