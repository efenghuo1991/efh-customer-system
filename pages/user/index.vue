<template>
  <view class="container">
    <!-- 添加环境标签 -->
    <view class="env-tag-container" v-if="accountInfo?.miniProgram?.envVersion !== 'release'">
      <text class="env-tag">{{ accountInfo?.miniProgram?.envVersion }}</text>
    </view>
    <!-- 用户信息卡片 -->
    <view class="user-card card">
      <view class="user-info">
        <!-- #ifdef MP-WEIXIN -->
        <button class="avatar-wrapper" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <view class="avatar">
            <image v-if="userInfo.avatarUrl" class="avatar" :src="userInfo.avatarUrl" mode="aspectFill">
            </image>
            <text v-else class="avatar-text">{{
              userInfo?.name?.substring(0, 1) || "未"
            }}</text>
          </view>
        </button>
        <!-- #endif -->

        <!-- #ifndef MP-WEIXIN -->
        <view class="avatar" @click="handleAvatarClick">
          <image v-if="userInfo.avatarUrl" class="avatar" :src="userInfo.avatarUrl" mode="aspectFill">
          </image>
          <text v-else class="avatar-text">{{
            userInfo?.name?.substring(0, 1) || "未"
          }}</text>
        </view>
        <!-- #endif -->

        <view class="info-content">
          <text class="name">{{ userInfo.name || "未登录" }}</text>
          <text class="phone" v-if="userInfo.phone">{{ userInfo.phone }}</text>
        </view>
      </view>
    </view>

    <!-- 会员等级卡片 -->
    <view class="member-card card" @click="navigateTo('/pages/user/membership')">
      <view class="member-info">
        <view class="level-info">
          <text class="level-name">{{ currentLevel.name || '普通会员' }}</text>
          <view class="expire-info" v-if="currentLevel.expireTime">
            <text class="expire-date">{{ formatDate(currentLevel.expireTime) }} 到期</text>
            <text class="expire-days">(剩余{{ getRemainingDays(currentLevel.expireTime) }}天)</text>
          </view>
        </view>
        <view class="level-benefits">
          <text class="benefit-text">{{ currentLevel.benefits || '开通会员享受更多权益' }}</text>
          <view class="upgrade-btn">
            <text>{{ currentLevel.level == "Regular" ? '立即认证' : '续费认证' }}</text>
            <uni-icons type="right" size="14" color="#ffffff"></uni-icons>
          </view>
        </view>
      </view>
    </view>

    <!-- 我的门店 -->
    <view class="section card">
      <view class="section-header">
        <text class="title">我的门店</text>
        <text class="more" @click="navigateTo('/pages/store/manage')">查看全部 ></text>
      </view>
      <view class="store-list" v-if="stores.length > 0">
        <view class="store-item" v-for="store in stores.slice(0, 2)" :key="store.id" @click="viewStoreDetail(store)">
          <text class="store-name">{{ store.name }}</text>
          <text class="store-address">{{ store.address }}</text>
        </view>
      </view>
      <view class="empty-tip" v-else>
        <text>暂无关联门店</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-list card">
      <view class="menu-item" v-for="menu in menuList" :key="menu.key" @click="handleMenuClick(menu)">
        <uni-icons :type="menu.icon" size="24" color="#07C160"></uni-icons>
        <text class="menu-text">{{ menu.title }}</text>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>
    </view>
  </view>
</template>

<script>
import api from "@/api";
import { mapActions } from 'vuex';
import { formatDate } from '@/utils/helper'

export default {
  data() {
    return {
      accountInfo: uni.getAccountInfoSync(),
      loading: true, // 添加加载状态     
      menuList: [{ key: "settings", title: "设置", icon: "gear" }],
      shareConfig: {
        shareTitle: 'XX卡包，让会员管理更简单', // 分享标题
        shareImage: '/static/images/share.jpg', // 分享图片路径
      }
    };
  },
  created() {
    uni.$on('currentLevel-updated', this.fetchCurrentLevel)
  },
  beforeDestroy() {
    uni.$off('currentLevel-updated', this.fetchCurrentLevel)
  },
  computed: {
    userInfo() {
      return (this.$store && this.$store.state && this.$store.state.userInfo) || {}
    },
    stores() {
      return (this.$store && this.$store.state && this.$store.state.stores) || []
    },
    currentLevel() {
      return (this.$store && this.$store.state && this.$store.state.currentLevel) || {}
    }
  },
  onLoad() {
    this.loading = true;
    try {
      this.fetchUserInfo(); // 加载用户信息;
      this.fetchCurrentLevel(); // 加载会员等级信息;
    } finally {
      this.loading = false;
    }
  },
  onShareAppMessage() {
    const currentPath = '/pages/index/index'
    return {
      title: this.shareConfig?.shareTitle || '分享页面',
      path: currentPath,
      imageUrl: this.shareConfig?.shareImage
    }
  },
  onShareTimeline() {
    return {
      title: this.shareConfig?.shareTitle || '分享页面',
      query: this.$route.query,
      imageUrl: this.shareConfig?.shareImage
    }
  },
  methods: {
    ...mapActions(['fetchUserInfo', 'fetchStores', 'fetchCurrentLevel']),
    formatDate,
    async loadCurrentLevel() {
      try {
        const currentLevel = await api.user.getCurrentLevel();
        this.currentLevel = currentLevel;
      } catch (error) {
        console.error("获取会员等级信息失败:", error);
        uni.showToast({
          title: "获取会员等级信息失败",
          icon: "none",
        });
      }
    },
    viewStoreDetail(store) {
      uni.navigateTo({
        url: `/pages/store/detail?id=${store.id}`,
      });
    },
    // 微信小程序选择头像
    async onChooseAvatar(e) {
      try {
        const { avatarUrl } = e.detail;
        const newAvatarUrl = await api.user.updateAvatar({ avatarUrl });
        this.userInfo.avatarUrl = newAvatarUrl;
        uni.showToast({
          title: "头像更新成功",
          icon: "success",
        });
      } catch (error) {
        console.error("更新头像失败:", error);
        uni.showToast({
          title: "更新失败",
          icon: "none",
        });
      }
    },

    // 其他环境头像点击处理
    handleAvatarClick() {
      uni.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: async (res) => {
          try {
            const tempFilePath = res.tempFilePaths[0];
            // 检查文件大小
            const { size } = await uni.getFileInfo({
              filePath: tempFilePath,
            });

            if (size > 5 * 1024 * 1024) {
              uni.showToast({
                title: "图片大小不能超过5MB",
                icon: "none",
              });
              return;
            }

            const newAvatarUrl = await api.user.updateAvatar({
              file: tempFilePath,
            });
            this.userInfo.avatarUrl = newAvatarUrl;
            uni.showToast({
              title: "上传成功",
              icon: "success",
            });
          } catch (error) {
            console.error("上传头像失败:", error);
            uni.showToast({
              title: "上传失败",
              icon: "none",
            });
          }
        },
      });
    },

    // 删除原有的 uploadFile 方法，因为已经封装到 api 中

    // 统一的文件上传方法（用于非微信环境）
    uploadFile(filePath) {
      return new Promise((resolve, reject) => {
        uni.uploadFile({
          url: "/api/user/avatar",
          filePath: filePath,
          name: "file",
          success: (uploadRes) => {
            const result = JSON.parse(uploadRes.data);
            if (result.code === 200) {
              resolve(result.data);
            } else {
              reject(new Error(result.message));
            }
          },
          fail: (error) => {
            reject(error);
          },
        });
      });
    },
    handleMenuClick(menu) {
      const routeMap = {
        orders: "/pages/user/orders",
        recharge: "/pages/user/recharge",
        settings: "/pages/settings/index",
      };

      const url = routeMap[menu.key];
      if (url) {
        uni.navigateTo({ url });
      }
    },
    navigateTo(url) {
      uni.navigateTo({ url });
    },
    getRemainingDays(expireDate) {
      const now = new Date()
      const expire = new Date(expireDate * 1000)
      const diffTime = expire - now
      return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
    },
  },
};
</script>

<style>
.container {
  padding: 20rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.card {
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  padding: 30rpx;
}

.user-card {
  margin-top: 20rpx;
}

.user-info {
  display: flex;
  align-items: center;
}

.info-content {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.name {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.phone {
  font-size: 28rpx;
  color: #666;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
}

.more {
  font-size: 28rpx;
  color: #666;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.card-item {
  background: #f8f8f8;
  padding: 20rpx;
  border-radius: 8rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-name {
  font-size: 28rpx;
  color: #333;
}

.card-balance {
  font-size: 32rpx;
  color: #07c160;
  font-weight: bold;
}

.empty-tip {
  text-align: center;
  color: #999;
  font-size: 28rpx;
  padding: 40rpx 0;
}

.menu-list {
  padding: 0;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-text {
  flex: 1;
  margin-left: 20rpx;
  font-size: 30rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: #07c160;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  color: #fff;
  font-size: 40rpx;
}

.store-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.store-item {
  background: #f8f8f8;
  padding: 20rpx;
  border-radius: 8rpx;
  display: flex;
  flex-direction: column;
}

.store-name {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.store-address {
  font-size: 24rpx;
  color: #666;
}

/* 添加新样式 */
.avatar-wrapper {
  padding: 0;
  width: auto;
  background: none;
  border: none;
  line-height: 1;
}

.avatar-wrapper::after {
  border: none;
}

.nickname-input {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  padding: 0;
}

.loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}

/* 会员等级卡片样式 */
.member-card {
  background: linear-gradient(to right, #07c160, #0ab956);
  color: #ffffff;
  position: relative;
  overflow: hidden;
}

.member-info {
  position: relative;
  z-index: 1;
}

.level-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.level-name {
  font-size: 36rpx;
  font-weight: bold;
}

.env-tag-container {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  z-index: 999;
}

.env-tag {
  display: inline-block;
  padding: 4rpx 12rpx;
  background-color: #ffcc00;
  color: #333;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: bold;
}

.expire-date {
  font-size: 24rpx;
  opacity: 0.9;
}

.expire-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.expire-days {
  font-size: 22rpx;
  opacity: 0.8;
}

.level-benefits {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.benefit-text {
  font-size: 26rpx;
  opacity: 0.9;
}

.upgrade-btn {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.2);
  padding: 10rpx 20rpx;
  border-radius: 30rpx;
}

.upgrade-btn text {
  font-size: 24rpx;
  margin-right: 6rpx;
}
</style>