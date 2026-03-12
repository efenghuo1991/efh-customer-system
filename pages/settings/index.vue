<template>
  <view class="container">
    <!-- 账号与安全 -->
    <!-- <view class="settings-section">
      <view class="section-title">账号与安全</view>
      <view class="settings-list">
        <view class="settings-item" @click="handleOpenPrivacyContract()">
          <view class="item-left">
            <uni-icons type="locked" size="20" color="#07C160"></uni-icons>
            <text class="item-title">隐私协议</text>
          </view>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>

        <view class="settings-item" @click="navigateTo('/pages/settings/user-agreement')">
          <view class="item-left">
            <uni-icons type="compose" size="20" color="#07C160"></uni-icons>
            <text class="item-title">用户协议</text>
          </view>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>
    </view> -->

    <!-- 通知设置 -->
    <!--<view class="settings-section">
      <view class="section-title">通知设置</view>
      <view class="settings-list">
        <view class="settings-item" @click="navigateTo('/pages/settings/notification')">
          <view class="item-left">
            <uni-icons type="notification" size="20" color="#07C160"></uni-icons>
            <text class="item-title">消息通知</text>
          </view>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>
    </view> -->

    <!-- 关于和协议 -->
    <view class="settings-section">
      <view class="section-title">关于我们</view>

      <view class="settings-list">
        <!-- 加入群聊 -->
        <view class="settings-item" style="position:relative;">
          <view class="item-left">
            <uni-icons type="chat" size="20" color="#07C160"></uni-icons>
            <text class="item-title">加入群聊</text>
          </view>
          <view class="group-cell">
            <cell @startmessage='onStartMessage' @completemessage="onCompleteMessage" paddingStyle="0"
              :url='groupChatUrl' />
          </view>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>

        <!-- 意见反馈 -->
        <view class="settings-item" @click="handleFeedback">
          <view class="item-left">
            <uni-icons type="help" size="20" color="#07C160"></uni-icons>
            <text class="item-title">意见反馈</text>
          </view>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>
    </view>

    <!-- 其他设置 -->
    <!-- <view class="settings-section">
      <view class="section-title">其他设置</view>
      <view class="settings-list">
        <view class="settings-item" @click="handleClearCache">
          <view class="item-left">
            <uni-icons type="trash" size="20" color="#07C160"></uni-icons>
            <text class="item-title">清除缓存</text>
          </view>
          <text class="cache-size">{{ cacheSize }}</text>
        </view>
        <view class="settings-item" @click="handleCheckUpdate">
          <view class="item-left">
            <uni-icons type="refresh" size="20" color="#07C160"></uni-icons>
            <text class="item-title">检查更新</text>
          </view>
          <text class="version">v{{ version }}</text>
        </view>
      </view>
    </view> -->

    <!-- 退出登录 -->
    <button class="logout-btn" @click="handleLogout" v-if="!isWechatMp">退出登录</button>

    <!-- 意见反馈弹窗 -->
    <uni-popup ref="feedbackPopup" type="center">
      <view class="feedback-popup">
        <view class="popup-header">
          <text class="popup-title">意见反馈</text>
          <text class="close-btn" @click="$refs.feedbackPopup.close()">×</text>
        </view>
        <view class="feedback-content">
          <textarea class="feedback-input" v-model="feedbackContent" placeholder="请输入您的意见或建议" maxlength="500" />
          <text class="feedback-count">{{ feedbackContent.length }}/500</text>
          <button class="submit-btn" @click="submitFeedback">提交反馈</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import api from '@/api'

export default {
  data() {
    return {
      version: '1.0.0',
      cacheSize: '0MB',
      isWechatMp: false,
      feedbackContent: '',
      groupChatUrl: 'https://work.weixin.qq.com/gm/59348478b4876ea509a6da6eea3d2159', // 替换为企业提供的 URL

    }
  },

  onLoad() {
    this.getCacheSize()
    // 判断是否为微信小程序环境
    // #ifdef MP-WEIXIN
    this.isWechatMp = true
    // #endif
  },

  methods: {
    onStartMessage() {
      console.log('开始加入群聊...');
    },
    onCompleteMessage(res) {
      if (res.errcode !== 0) {
        let errorMessage = '未知错误';
        switch (res.errcode) {
          case -3002:
            errorMessage = '获取插件配置信息失败';
            break;
          case -3004:
            errorMessage = '用户信息授权失败';
            break;
          case -3005:
            errorMessage = '消息发送失败';
            break;
          case -3006:
            errorMessage = '用户已经加入群聊';
            break;
          case -3009:
            errorMessage = '群聊已满员';
            break;
          case -3010:
            errorMessage = '群聊已解散';
            break;
          case -3011:
            errorMessage = '用户命中企业群聊黑名单';
            break;
          case -3012:
            errorMessage = '用户已在群里且群已满员';
            break;
          default:
            break;
        }

        uni.showToast({
          title: errorMessage,
          icon: 'none'
        });
      }
    },
    handleFeedback() {
      this.$refs.feedbackPopup.open()
    },

    async submitFeedback() {
      if (!this.feedbackContent.trim()) {
        uni.showToast({
          title: '请输入反馈内容',
          icon: 'none'
        })
        return
      }

      try {
        await api.feedback.submit({
          content: this.feedbackContent
        })

        this.$refs.feedbackPopup.close()
        this.feedbackContent = ''

        uni.showToast({
          title: '提交成功',
          icon: 'success'
        })
      } catch (error) {
        uni.showToast({
          title: error.message || '提交失败',
          icon: 'none'
        })
      }
    },
    navigateTo(url) {
      uni.navigateTo({ url })
    },

    async handleChangePwd() {
      // 实现修改密码逻辑
    },

    async handleClearCache() {
      uni.showModal({
        title: '提示',
        content: '确定要清除缓存吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await uni.clearStorage()
              this.getCacheSize()
              uni.showToast({
                title: '清除成功',
                icon: 'success'
              })
            } catch (error) {
              uni.showToast({
                title: '清除失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },

    async handleCheckUpdate() {
      // 实现检查更新逻辑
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
                url: '/pages/account/login'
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
    },

    async getCacheSize() {
      try {
        const res = await uni.getStorageInfo()
        // 向上取整到小数点后两位
        this.cacheSize = Math.ceil(res.currentSize / 1024 * 100) / 100 + 'MB'
      } catch (error) {
        this.cacheSize = '0MB'
      }
    },
    async handleOpenPrivacyContract() {
      // 打开隐私协议页面
      wx.openPrivacyContract({
        success: (res) => { }, // 打开成功
        fail: () => { }, // 打开失败
        complete: () => { }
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

.settings-section {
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
      display: flex;
      align-items: center;
      gap: 20rpx;
    }

    .item-title {
      font-size: 28rpx;
      color: #333;
    }

    .cache-size,
    .version {
      font-size: 26rpx;
      color: #999;
    }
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

.feedback-popup {
  background: #fff;
  border-radius: 16rpx;
  width: 600rpx;
  padding: 30rpx;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;

    .popup-title {
      font-size: 32rpx;
      font-weight: 500;
      color: #333;
    }

    .close-btn {
      font-size: 40rpx;
      color: #999;
      padding: 10rpx;
    }
  }

  .feedback-content {
    .feedback-input {
      width: 100%;
      height: 300rpx;
      padding: 20rpx;
      box-sizing: border-box;
      border: 1rpx solid #eee;
      border-radius: 8rpx;
      font-size: 28rpx;
      line-height: 1.5;
    }

    .feedback-count {
      display: block;
      text-align: right;
      font-size: 24rpx;
      color: #999;
      margin: 10rpx 0 30rpx;
    }

    .submit-btn {
      width: 100%;
      height: 80rpx;
      line-height: 80rpx;
      text-align: center;
      background: #07C160;
      color: #fff;
      border-radius: 8rpx;
      font-size: 28rpx;
      border: none;

      &:active {
        opacity: 0.8;
      }
    }
  }

  /* webview 弹窗样式 */
  .popup-webview {
    width: 90%;
    height: 70vh;
    border-radius: 16rpx;
    overflow: hidden;
  }

  .popup-webview webview {
    width: 100%;
    height: 100%;
  }
}

.group-cell {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}
</style>