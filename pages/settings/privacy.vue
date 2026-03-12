<template>
  <view class="container">
    <view class="privacy-section">
      <!-- 隐私协议 -->
      <view class="privacy-item" @click="navigateToPrivacyPolicy">
        <view class="item-left">
          <uni-icons type="shield" size="20" color="#07C160"></uni-icons>
          <text class="item-title">隐私政策</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <!-- 用户协议 -->
      <view class="privacy-item" @click="navigateToUserAgreement">
        <view class="item-left">
          <uni-icons type="paperplane" size="20" color="#07C160"></uni-icons>
          <text class="item-title">用户协议</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <!-- 数据授权管理 -->
      <view class="privacy-item">
        <view class="item-left">
          <uni-icons type="gear" size="20" color="#07C160"></uni-icons>
          <text class="item-title">数据授权管理</text>
        </view>
        <switch :checked="dataAuthorized" @change="handleDataAuthChange" color="#07C160" />
      </view>

      <!-- 消息通知设置 -->
      <view class="privacy-item">
        <view class="item-left">
          <uni-icons type="notification" size="20" color="#07C160"></uni-icons>
          <text class="item-title">消息通知</text>
        </view>
        <switch :checked="notificationEnabled" @change="handleNotificationChange" color="#07C160" />
      </view>
    </view>

    <!-- 退出登录 -->
    <button class="logout-btn" @click="handleLogout">退出登录</button>
  </view>
</template>

<script>
import api from '@/api'

export default {
  data() {
    return {
      dataAuthorized: true,
      notificationEnabled: true
    }
  },

  methods: {
    navigateToPrivacyPolicy() {
      uni.navigateTo({
        url: '/pages/settings/privacy-policy'
      })
    },

    navigateToUserAgreement() {
      uni.navigateTo({
        url: '/pages/settings/user-agreement'
      })
    },

    async handleDataAuthChange(e) {
      try {
        await api.user.updatePrivacySettings({
          dataAuthorized: e.detail.value
        })
        this.dataAuthorized = e.detail.value
      } catch (error) {
        uni.showToast({
          title: error.message || '设置失败',
          icon: 'none'
        })
      }
    },

    async handleNotificationChange(e) {
      try {
        await api.user.updatePrivacySettings({
          notificationEnabled: e.detail.value
        })
        this.notificationEnabled = e.detail.value
      } catch (error) {
        uni.showToast({
          title: error.message || '设置失败',
          icon: 'none'
        })
      }
    },

    async handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.auth.logout()
              uni.reLaunch({
                url: '/pages/login/index'
              })
            } catch (error) {
              uni.showToast({
                title: error.message || '退出失败',
                icon: 'none'
              })
            }
          }
        }
      })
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

.privacy-section {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 30rpx;
}

.privacy-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  .item-left {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }

  .item-title {
    font-size: 28rpx;
    color: #333;
  }
}

.logout-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  background: #fff;
  border-radius: 16rpx;
  color: #e1251b;
  font-size: 28rpx;
  margin-top: 40rpx;
  border: none;

  &:active {
    opacity: 0.8;
  }
}
</style>