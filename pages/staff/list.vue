<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="action-header card">
      <view class="staff-count"> 员工数量：{{ staffList.length }}人 </view>
      <button class="add-btn" type="primary" size="mini" @click="addStaff">
        <uni-icons type="plusempty" size="16" color="#FFFFFF"></uni-icons>
        添加员工
      </button>
    </view>

    <!-- 员工列表 -->
    <view class="staff-list">
      <view class="staff-item card" v-for="item in staffList" :key="item.id">
        <view class="staff-info">
          <view class="info-content">
            <view class="basic-info">
              <text class="name">{{ item.name }}</text>
              <text v-if="item.isOwner" class="role">店主</text>
              <text class="status" :class="'status-' + item.status.toLowerCase()">
                {{ getStatusText(item.status) }}
              </text>
            </view>
            <view class="contact-info">
              <text class="phone">{{ item.phone }}</text>
            </view>
          </view>
        </view>
        <view class="staff-actions">
          <view v-if="item.status === 'Pending'" class="action-btn" @click="updateStaffStatus(item, 'Active')">
            <text>审核</text>
          </view>
          <view v-if="!item.isOwner && item.status === 'Active'" class="action-btn"
            @click="updateStaffStatus(item, 'Inactive')">
            <text>设为离职</text>
          </view>
          <view v-if="!item.isOwner && item.status === 'Inactive'" class="action-btn"
            @click="updateStaffStatus(item, 'Active')">
            <text>设为在职</text>
          </view>
          <view class="action-btn" @click="editStaff(item)">
            <uni-icons type="edit" size="18" color="#07C160"></uni-icons>
            <text>编辑</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 添加小程序码弹层 -->
    <uni-popup ref="qrPopup" type="center">
      <view class="qr-popup">
        <view class="qr-header">
          <text class="title">邀请员工</text>
          <text class="close" @click="closeQrPopup">×</text>
        </view>
        <view class="qr-content">
          <image v-if="qrCode" :src="qrCode" mode="aspectFit" class="qr-image"></image>
          <view v-else class="loading">
            <uni-load-more status="loading" :content-text="{ contentdown: '加载中...' }"></uni-load-more>
          </view>
          <text class="tip">请让员工扫码加入</text>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import api from "@/api";
import storeMixin from "@/mixins/store";
import limitValidator from "@/mixins/limitValidator";

export default {
  mixins: [storeMixin, limitValidator],

  data() {
    return {
      staffList: [],
      qrCode: null,
      loading: false,
      storeLimits: null,
    };
  },
  created() {
    uni.$on('staff-updated', this.loadStaffList)
  },
  beforeDestroy() {
    uni.$off('staff-updated', this.loadStaffList)
  },
  methods: {
    async loadStaffList() {
      if (!this.currentStore) return;

      try {
        this.loading = true;
        const data = await api.staff.list({
          storeId: this.currentStore.id,
        });
        // 处理员工数据
        this.staffList = data.list.map((item) => ({
          id: item.id,
          name: item.name,
          phone: item.phone,
          isOwner: item.isOwner,
          status: item.status, // 直接使用原始状态值
          monthlyPerformance: item.monthlyPerformance?.toFixed(2) ?? 0.0,
          serviceCount: item.serviceCount ?? 0,
        }));
      } finally {
        this.loading = false;
      }
    },

    // 根据角色获取角色名称
    getRoleName(role) {
      const roleMap = {
        OWNER: "店主",
        MANAGER: "店长",
        STAFF: "店员",
      };
      return roleMap[role] || "未知角色";
    },
    async addStaff() {
      if (!this.currentStore) {
        uni.showToast({
          title: "请先选择门店",
          icon: "none",
        });
        return;
      }

      if (await this.checkLimit("staff", this.currentStore.id)) {
        return;
      }
      try {
        // 1. 先请求订阅消息权限
        const res = await uni.requestSubscribeMessage({
          tmplIds: ['EVJHvPVK5cXslt7KK9oB5SzHj3BzFtNqOxoS2-j3qB0']
        });

        // 2. 生成邀请二维码
        const scene = `store_${this.currentStore.id}`;
        const qrRes = await api.wechat.getWxacode({
          path: "pages/staff/join",
          scene: scene,
          width: 280,
        });

        this.qrCode = qrRes.aCode.startsWith("data:image")
          ? qrRes.aCode
          : `data:image/png;base64,${qrRes.aCode}`;
        this.$refs.qrPopup.open();
      } catch (error) {
        console.error("操作失败:", error);
        uni.showToast({
          title: error.message || "操作失败",
          icon: "none",
        });
      }
    },

    // 关闭弹层
    closeQrPopup() {
      this.$refs.qrPopup.close();
      this.qrCode = ""; // 清空小程序码
    },

    // 编辑员工
    editStaff(staff) {
      if (!this.currentStore) {
        uni.showToast({
          title: "请先选择门店",
          icon: "none",
        });
        return;
      }

      uni.navigateTo({
        url: `/pages/staff/edit?id=${staff.id}`,
      });
    },
    getStatusText(status) {
      const statusMap = {
        'Pending': '待审核',
        'Active': '在职',
        'Inactive': '离职'
      };
      return statusMap[status] || status;
    },
    updateStaffStatus(staff, newStatus) {
      const statusMessages = {
        'Active': '设为在职状态',
        'Inactive': '设为离职状态',
        'Pending': '审核通过'
      };

      uni.showModal({
        title: '确认操作',
        content: `确定要将员工 ${staff.name} ${statusMessages[newStatus]}吗？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.staff.updateStatus({
                staffId: staff.id,
                storeId: this.currentStore.id,
                status: newStatus
              });
              uni.showToast({
                title: '操作成功',
                icon: 'success'
              });
              this.loadStaffList();
            } catch (error) {
              console.error('操作失败:', error);
              uni.showToast({
                title: error.message || '操作失败',
                icon: 'none'
              });
            }
          }
        }
      });
    },
  },
};
</script>

<style lang="scss">
.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.staff-count {
  font-size: 28rpx;
  color: #666;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  background-color: #07c160;
}

.staff-item {
  margin-bottom: 20rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  background: #ffffff;
}

.staff-info {
  margin-bottom: 20rpx;
}

.basic-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 12rpx;
}

.name {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.role {
  font-size: 24rpx;
  color: $theme-color;
  background: #e8f7ed;
  padding: 4rpx 16rpx;
  border-radius: 4rpx;
}

.status {
  font-size: 24rpx;
  padding: 4rpx 16rpx;
  border-radius: 4rpx;
}

.status-pending {
  background: #fff8e6;
  color: #fa8c16;
}

.status-active {
  background: #e8f7ed;
  color: $theme-color;
}

.status-inactive {
  background: #f5f5f5;
  color: #999;
}

.contact-info {
  font-size: 28rpx;
  color: #666;
}

.staff-data {
  display: flex;
  justify-content: space-around;
  padding: 24rpx 0;
  margin: 20rpx 0;
  border-top: 1rpx solid #ebeef5;
  border-bottom: 1rpx solid #ebeef5;
  background: #fafafa;
  border-radius: 8rpx;
}

.data-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.data-item .label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.data-item .value {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.staff-actions {
  display: flex;
  justify-content: flex-end;
  gap: 40rpx;
  margin-top: 24rpx;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-left: 20rpx;
}

.action-btn text {
  font-size: 28rpx;
  color: $theme-color;
}

.qr-popup {
  background: #ffffff;
  border-radius: 12rpx;
  width: 600rpx;
  padding: 30rpx;
}

.qr-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.qr-header .title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.qr-header .close {
  font-size: 40rpx;
  color: #999;
  padding: 10rpx;
}

.qr-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-image {
  width: 280rpx;
  height: 280rpx;
  margin: 20rpx 0;
}

.loading {
  width: 280rpx;
  height: 280rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tip {
  font-size: 28rpx;
  color: #666;
  margin-top: 20rpx;
}
</style>
