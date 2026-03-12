<template>
  <view class="container">
    <!-- 通知类型设置 -->
    <view class="notification-section">
      <view class="section-title">通知类型</view>
      <view class="settings-list">
        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">订单消息</text>
            <text class="item-desc">新订单、退款等消息提醒</text>
          </view>
          <switch :checked="settings.order" @change="(e) => handleChange('order', e)" color="#07C160" />
        </view>

        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">会员卡提醒</text>
            <text class="item-desc">会员卡到期、余额不足提醒</text>
          </view>
          <switch :checked="settings.memberCard" @change="(e) => handleChange('memberCard', e)" color="#07C160" />
        </view>

        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">营销活动</text>
            <text class="item-desc">优惠活动、节日促销提醒</text>
          </view>
          <switch :checked="settings.marketing" @change="(e) => handleChange('marketing', e)" color="#07C160" />
        </view>
      </view>
    </view>

    <!-- 通知方式设置 -->
    <view class="notification-section">
      <view class="section-title">通知方式</view>
      <view class="settings-list">
        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">微信通知</text>
            <text class="item-desc">接收微信服务通知</text>
          </view>
          <switch :checked="settings.wechat" @change="(e) => handleChange('wechat', e)" color="#07C160" />
        </view>

        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">短信通知</text>
            <text class="item-desc">接收手机短信通知</text>
          </view>
          <switch :checked="settings.sms" @change="(e) => handleChange('sms', e)" color="#07C160" />
        </view>

        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">系统通知</text>
            <text class="item-desc">接收小程序内消息提醒</text>
          </view>
          <switch :checked="settings.system" @change="(e) => handleChange('system', e)" color="#07C160" />
        </view>
      </view>
    </view>

    <!-- 免打扰时间设置 -->
    <view class="notification-section">
      <view class="section-title">免打扰时间</view>
      <view class="settings-list">
        <view class="settings-item">
          <view class="item-left">
            <text class="item-title">夜间免打扰</text>
            <text class="item-desc">22:00 - 08:00 期间不接收通知</text>
          </view>
          <switch :checked="settings.quietHours" @change="(e) => handleChange('quietHours', e)" color="#07C160" />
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
      settings: {
        order: true,
        memberCard: true,
        marketing: true,
        wechat: true,
        sms: true,
        system: true,
        quietHours: false
      }
    }
  },

  onLoad() {
    this.loadSettings()
  },

  methods: {
    async loadSettings() {
      try {
        const res = await api.user.getNotificationSettings()
        this.settings = { ...this.settings, ...res }
      } catch (error) {
        uni.showToast({
          title: '加载设置失败',
          icon: 'none'
        })
      }
    },

    async handleChange(key, event) {
      try {
        await api.user.updateNotificationSettings({
          [key]: event.detail.value
        })
        this.settings[key] = event.detail.value
      } catch (error) {
        uni.showToast({
          title: '设置失败',
          icon: 'none'
        })
        // 恢复原值
        this.settings[key] = !event.detail.value
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f7f7f7;
  padding: 20rpx;
}

.notification-section {
  margin-bottom: 20rpx;

  .section-title {
    font-size: 28rpx;
    color: #999;
    padding: 20rpx;
  }

  .settings-list {
    background: #fff;
    border-radius: 16rpx;
    overflow: hidden;
  }

  .settings-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .item-left {
      flex: 1;
      padding-right: 20rpx;

      .item-title {
        font-size: 28rpx;
        color: #333;
        display: block;
        margin-bottom: 6rpx;
      }

      .item-desc {
        font-size: 24rpx;
        color: #999;
        display: block;
      }
    }
  }
}
</style>