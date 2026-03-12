<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="action-header">
      <view class="store-count">门店数量：{{ stores.length }}家</view>
      <button class="add-btn" type="primary" size="mini" @click="addStore">
        + 添加门店
      </button>
    </view>

    <!-- 门店列表 -->
    <view class="store-list">
      <view class="store-item" v-for="item in stores" :key="item.id">
        <view class="store-info" @click="viewStoreDetail(item)">
          <!-- Logo区域 -->
          <view class="logo-box">
            <image v-if="item.logo" :src="item.logo" mode="aspectFill" class="store-logo"></image>
            <view v-else class="default-logo">{{ item.name?.[0] || "S" }}</view>
          </view>

          <view class="info-content">
            <text class="name">{{ item.name }}</text>
            <text class="owner" v-if="item.owner?.name">店主：{{ item.owner?.name }}</text>
            <text class="address" v-if="item.address">{{ item.address }}</text>
          </view>

          <view class="edit-btn" v-if="item.ownerId === this.getCurrentUserId()" @click.stop="editStore(item)">编辑
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import api from "@/api";
import limitValidator from "@/mixins/limitValidator";
import storeMixin from "@/mixins/store";
import { mapState, mapActions } from 'vuex';

export default {
  mixins: [limitValidator, storeMixin],
  computed: {
    ...mapState(['stores'])
  },
  methods: {
    ...mapActions(['fetchStores']),

    // 修改添加门店方法
    async addStore() {
      if (await this.checkLimit("store")) {
        return;
      }
      // 原有的跳转逻辑
      uni.navigateTo({
        url: "/pages/store/edit",
      });
    },
    editStore(store) {
      uni.navigateTo({
        url: `/pages/store/edit?id=${store.id}`,
      });
    },
    viewStoreDetail(store) {
      uni.navigateTo({
        url: `/pages/store/detail?id=${store.id}`,
      });
    },
    async toggleStatus(store) {
      uni.showModal({
        title: store.status === 1 ? "确认关闭" : "确认开启",
        content: `确定要${store.status === 1 ? "关闭该门店" : "开启该门店"}吗？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.store.updateStatus({
                id: store.id,
                status: store.status === 1 ? 0 : 1,
              });
              store.status = store.status === 1 ? 0 : 1;
              uni.showToast({
                title: "操作成功",
                icon: "success",
              });
            } catch (error) {
              console.error("操作失败:", error);
              uni.showToast({
                title: "操作失败",
                icon: "none",
              });
            }
          }
        },
      });
    },
  },
};
</script>

<style>
.container {
  min-height: 100vh;
  background: #f7f7f7;
  padding: 20rpx;
}

.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  margin-bottom: 20rpx;
}

.store-count {
  font-size: 28rpx;
  color: #666;
}

.add-btn {
  background: #07c160;
  border-radius: 30rpx;
  font-size: 28rpx;
  padding: 0 30rpx;
}

.store-list {
  padding: 0 10rpx;
}

.store-item {
  background: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.store-info {
  position: relative;
  display: flex;
  align-items: center;
  padding: 30rpx;
  gap: 24rpx;
}

.logo-box {
  width: 80rpx;
  height: 80rpx;
  flex-shrink: 0;
}

.store-logo {
  width: 100%;
  height: 100%;
  border-radius: 8rpx;
}

.default-logo {
  width: 100%;
  height: 100%;
  background: #e8f7ed;
  color: #07c160;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
}

.info-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  overflow: hidden;
}

.name {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.owner {
  font-size: 26rpx;
  color: #666;
}

.address {
  font-size: 24rpx;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.edit-btn {
  position: absolute;
  right: 30rpx;
  top: 50%;
  transform: translateY(-50%);
  font-size: 26rpx;
  color: #07c160;
}
</style>
