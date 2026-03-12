<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-box card">
      <view class="search-input">
        <input type="text" v-model="searchKeyword" placeholder="请输入会员手机号" @confirm="searchMember" />
        <view class="search-btn" @click="searchMember">搜索</view>
      </view>
    </view>

    <!-- 加载中状态 -->
    <view class="loading-content" v-if="loading">
      <uni-load-more status="loading" :iconSize="24" />
    </view>
    <!-- 会员列表 -->
    <view class="member-list" v-else>
      <view class="member-item card" v-for="item in memberList" :key="item.id" @click="goToDetail(item)">
        <view class="member-info">
          <view class="name">{{ item.name }}</view>
          <view class="phone">{{ item.phone }}</view>
        </view>
        <view class="member-extra">
          <view class="card-count">{{ item.cardCount || 0 }}张卡</view>
        </view>
      </view>
    </view>

    <!-- 加载更多 -->
    <uni-load-more :status="loadMoreStatus" />

    <!-- 空状态 -->
    <view class="empty-state" v-if="!loading && memberList.length === 0">
      <text>暂无会员数据</text>
    </view>

    <!-- 办卡按钮 -->
    <button class="add-member-btn" type="primary" size="mini" @click="addMember">
      <uni-icons type="plusempty" size="16" color="#FFFFFF"></uni-icons>
      添加会员
    </button>
  </view>
</template>

<style>
.search-box {
  margin-top: 20rpx;
}

.search-input {
  display: flex;
  align-items: center;
  background: #f5f5f5;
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
  color: #07c160;
  font-size: 28rpx;
}

.member-item {
  padding: 20rpx;
  margin: 20rpx;
  cursor: pointer;
  /* 添加手型光标 */
}

.member-item:active {
  background-color: #f5f5f5;
  /* 点击时的背景色 */
}

.member-info {
  margin-bottom: 20rpx;
}

.basic-info {
  display: flex;
  align-items: center;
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

.loading-content {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx 0;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;
}

.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.action-header .search-input {
  flex: 1;
  margin-right: 20rpx;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  background-color: #07c160;
  white-space: nowrap;
}

.add-member-btn {
  position: fixed;
  right: 40rpx;
  bottom: 40rpx;
  display: flex;
  align-items: center;
  gap: 4rpx;
  background-color: #07c160;
  padding: 16rpx 32rpx;
  border-radius: 32rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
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
  background: #f5f5f5;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}
</style>

<script>
import storeMixin from "@/mixins/store";
import limitValidator from "@/mixins/limitValidator";
import api from "@/api";

export default {
  mixins: [storeMixin, limitValidator],
  data() {
    return {
      searchKeyword: "",
      loading: false,
      memberList: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loadMoreStatus: "more",
    };
  },
  onReachBottom() {
    if (this.loadMoreStatus === "more") {
      this.page++;
      this.loadMembers();
    }
  },
  created() {
    uni.$on('member-added', this.loadMembers)
  },
  beforeDestroy() {
    uni.$off('member-added', this.loadMembers)
  },
  methods: {
    // 跳转到会员详情
    goToDetail(member) {
      uni.navigateTo({
        url: `/pages/member/detail?id=${member.id}`,
      });
    },
    async loadMembers() {
      try {
        if (this.page === 1) {
          this.loading = true;
        }
        this.loadMoreStatus = "loading";
        const { total, list } = await api.member.list({
          page: this.page,
          pageSize: this.pageSize,
          keyword: this.searchKeyword,
          storeId: this.currentStore.id,
        });

        if (this.page === 1) {
          this.memberList = list;
        } else {
          this.memberList = [...this.memberList, ...list];
        }
        this.total = total;

        this.loadMoreStatus = this.memberList.length >= total ? "noMore" : "more";
      } catch (error) {
        console.error("获取会员列表失败:", error);
        this.loadMoreStatus = "more";
        uni.showToast({
          title: "获取会员列表失败",
          icon: "none",
        });
      } finally {
        this.loading = false;
      }
    },
    // 搜索会员
    searchMember() {
      this.loading = true;
      this.page = 1;
      this.memberList = [];
      this.loadMoreStatus = "more";
      this.loadMembers();
    },
    // 办卡
    async addMember() {
      if (!this.currentStore) {
        uni.showToast({
          title: "请先选择门店",
          icon: "none",
        });
        return;
      }

      if (await this.checkLimit("member", this.currentStore.id)) {
        return;
      }
      // 原有的跳转逻辑
      uni.navigateTo({
        url: "/pages/member/card",
        events: {
          refresh: () => {
            this.page = 1;
            this.memberList = [];
            this.loadMembers();
          },
        },
      });
    },
  },
};
</script>
