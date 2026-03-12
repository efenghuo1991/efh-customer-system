<template>
  <view class="container">
    <!-- 顶部提示 -->
    <view class="tip-bar">
      <uni-icons type="info" size="16" color="#FF9900"></uni-icons>
      <text class="tip-text">收款码只能由店主设置</text>
    </view>

    <!-- 收款码展示 -->
    <view class="qrcode-section">
      <view class="qrcode-tabs">
        <view v-for="item in paymentTypes" :key="item.value" class="tab-item"
          :class="{ active: currentType === item.value }" @click="switchType(item.value)">
          <text>{{ item.label }}</text>
        </view>
      </view>

      <view class="qrcode-display" @click="isStoreOwner && scanQrcode">
        <template v-if="currentQrcode">
          <image class="qrcode" :src="currentQrcode" mode="aspectFit"></image>
        </template>
        <view v-else class="qrcode-placeholder">
          <uni-icons type="camera" size="48" color="#999"></uni-icons>
          <!-- <image class="placeholder-icon" src="/static/icons/qrcode-placeholder.png" mode="aspectFit"></image> -->
          <text class="placeholder-text">未设置收款码</text>
        </view>
      </view>

      <!-- 设置按钮 -->
      <button class="setup-btn" v-if="isStoreOwner" @click="scanQrcode">
        设置收款码
      </button>

      <!-- 帮助链接 -->
      <!-- <view class="help-link">
        <text>查看如何设置</text>
      </view> -->
    </view>
  </view>
</template>

<script>
import storeMixin from "@/mixins/store"
import api from '@/api'

export default {
  mixins: [storeMixin],
  data() {
    return {
      currentType: 'wechat',
      loading: false,
      paymentTypes: [
        { label: '微信收款码', value: 'wechat' },
        { label: '支付宝收款码', value: 'alipay' },
        { label: '其他收款码', value: 'other' }
      ],
      paymentInfo: {
        wechat: { account: '', qrcode: '', remark: '' },
        alipay: { account: '', qrcode: '', remark: '' },
        other: { account: '', qrcode: '', remark: '' }
      }
    }
  },
  onLoad: function (options) {
    this.loadPaymentSettings()
  },
  computed: {
    isStoreOwner() {
      const store = this.currentStore || {}
      const userId = this.getCurrentUserId()
      return store.ownerId === userId
    },
    currentQrcode() {
      return this.paymentInfo[this.currentType].qrcode
    },
    getAccountPlaceholder() {
      const placeholders = {
        wechat: '请输入微信收款账号',
        alipay: '请输入支付宝账号',
        other: '请输入收款账号'
      }
      return placeholders[this.currentType]
    }
  },
  methods: {
    switchType(type) {
      this.currentType = type
    },
    async scanQrcode() {
      try {
        const { result } = await uni.scanCode({
          scanType: ['qrCode']
        })

        // 调用后端接口生成二维码
        const qrcodeRes = await api.store.generateQrcode({
          storeId: this.currentStore.id,
          content: result,
          width: 450
        })

        // 保存生成的二维码图片
        this.paymentInfo[this.currentType].qrcode = qrcodeRes.qrcode

        // 直接保存当前类型的收款码
        await this.saveCurrentTypeSettings()

        uni.showToast({
          title: '保存成功',
          icon: 'success'
        })
      } catch (error) {
        console.log(error)
        uni.showToast({
          title: '扫码失败',
          icon: 'none'
        })
      }
    },

    // 保存当前类型的收款设置
    async saveCurrentTypeSettings() {
      try {
        this.loading = true
        await api.store.savePaymentSetting({
          storeId: this.currentStore.id,
          type: this.currentType,
          settings: this.paymentInfo[this.currentType]
        })
      } finally {
        this.loading = false
      }
    },

    async loadPaymentSettings() {
      try {
        const settings = await api.store.getPaymentSettings({
          storeId: this.currentStore.id
        })
        this.paymentInfo = settings
      } catch (error) {
        uni.showToast({
          title: '加载设置失败',
          icon: 'none'
        })
      }
    }
  }
}
</script>

<style>
.container {
  min-height: 100vh;
  background: #F7F7F7;
  padding: 0;
}

.tip-bar {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 32rpx;
  background: #FFF7E6;
}

.tip-text {
  font-size: 26rpx;
  color: #FF9900;
}

.qrcode-section {
  padding: 0;
}

.qrcode-tabs {
  display: flex;
  padding: 0;
  background: #fff;
  border-bottom: 1rpx solid #EEEEEE;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 32rpx 0;
  font-size: 28rpx;
  color: #333333;
  position: relative;
}

.tab-item.active {
  color: #07C160;
  background: #fff;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background: #07C160;
  border-radius: 2rpx;
}

.qrcode-display {
  width: 100%;
  height: 450rpx;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40rpx 0;
}

.qrcode {
  width: 450rpx;
  height: 450rpx;
  border-radius: 8rpx;
}

.qrcode-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
}

.placeholder-icon {
  width: 160rpx;
  height: 160rpx;
  opacity: 0.5;
}

.placeholder-text {
  font-size: 28rpx;
  color: #999999;
}

.setup-btn {
  width: 686rpx;
  height: 88rpx;
  line-height: 88rpx;
  background: #07C160;
  border-radius: 44rpx;
  color: #fff;
  font-size: 32rpx;
  margin: 40rpx auto;
  border: none;
}

.setup-btn.disabled {
  background: #CCCCCC;
  color: #999999;
}

.help-link {
  text-align: center;
  padding: 20rpx 0;
}

.help-link text {
  font-size: 26rpx;
  color: #666666;
  text-decoration: underline;
}
</style>