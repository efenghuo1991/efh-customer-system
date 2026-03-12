<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="action-header card">
      <view class="package-count">
        套餐数量：{{ packageList.length }}个
      </view>
      <button class="add-btn" type="primary" size="mini" @click="addPackage">
        <uni-icons type="plusempty" size="16" color="#FFFFFF"></uni-icons>
        添加套餐
      </button>
    </view>

    <!-- 套餐列表 -->
    <view class="package-list">
      <view class="package-item card" v-for="item in packageList" :key="item.id">
        <view class="package-header">
          <view class="package-info">
            <text class="name">{{ item.name }}</text>
            <text class="status" :class="item.status ? 'active' : 'inactive'">
              {{ item.status ? '销售中' : '已下架' }}
            </text>
          </view>
          <view class="price-info">
            <text class="price">¥{{ item.price }}</text>
            <text class="original-price" v-if="item.originalPrice">¥{{ item.originalPrice }}</text>
          </view>
        </view>

        <view class="package-content">
          <view class="service-list">
            <view class="service-item" v-for="service in item.services" :key="service.id">
              <text class="service-name">{{ service.name }}</text>
              <text class="service-times">{{ service.times }}次</text>
            </view>
          </view>
          <view class="validity">
            <uni-icons type="calendar" size="14" color="#666666"></uni-icons>
            <text>有效期：{{ item.validity }}个月</text>
          </view>
        </view>

        <view class="package-footer">
          <view class="sales-info">
            <text>已售 {{ item.soldCount }} 份</text>
          </view>
          <view class="action-buttons">
            <button class="action-btn" :class="item.status ? 'warning' : 'primary'" size="mini"
              @click="toggleStatus(item)">
              {{ item.status ? '下架' : '上架' }}
            </button>
            <button class="action-btn" size="mini" @click="editPackage(item)">编辑</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import storeMixin from '@/mixins/store'
import api from '@/api'

export default {
  mixins: [storeMixin],
  data() {
    return {
      searchKeyword: '',
      packageList: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loadMoreStatus: 'more',
      showAddDialog: false,
      formData: {
        name: '',
        price: '',
        desc: ''
      }
    }
  },
  onReachBottom() {
    if (this.loadMoreStatus === 'more') {
      this.page++
      this.loadPackages()
    }
  },
  onLoad() {
    if (this.currentStore) {
      this.page = 1
      this.packageList = []
      this.loadPackages()
    }
  },
  methods: {
    async loadPackages() {
      try {
        if (!this.currentStore) {
          throw new Error('请先选择门店')
        }
        this.loadMoreStatus = 'loading'
        const { total, list } = await api.store.packageList({
          page: this.page,
          pageSize: this.pageSize,
          keyword: this.searchKeyword,
          storeId: this.currentStore.id
        })

        this.total = total

        if (this.page === 1) {
          this.packageList = list
        } else {
          this.packageList = [...this.packageList, ...list]
        }

        this.loadMoreStatus = this.packageList.length >= total ? 'noMore' : 'more'
      } catch (error) {
        console.error('加载套餐列表失败:', error)
        this.loadMoreStatus = 'more'
        uni.showToast({
          title: error.message || '加载失败',
          icon: 'none'
        })
      }
    },
    async handleSearch() {
      this.page = 1
      this.packageList = []
      this.loadPackages()
    },
    async addPackage() {
      if (!this.formData.name) {
        uni.showToast({
          title: '请输入套餐名称',
          icon: 'none'
        })
        return
      }

      if (!this.formData.price) {
        uni.showToast({
          title: '请输入套餐价格',
          icon: 'none'
        })
        return
      }

      if (Number(this.formData.price) <= 0) {
        uni.showToast({
          title: '套餐价格必须大于0',
          icon: 'none'
        })
        return
      }

      try {
        this.loadMoreStatus = 'loading'
        await api.store.addPackage({
          storeId: this.currentStore.id,
          name: this.formData.name,
          price: this.formData.price,
          desc: this.formData.desc
        })

        uni.showToast({
          title: '添加成功',
          icon: 'success'
        })

        this.showAddDialog = false
        this.formData = { name: '', price: '', desc: '' }
        this.loadPackages()
      } catch (error) {
        console.error('添加套餐失败:', error)
        uni.showToast({
          title: error.message || '添加套餐失败',
          icon: 'none'
        })
      } finally {
        this.loadMoreStatus = 'more'
      }
    },
    async editPackage(item) {
      uni.navigateTo({
        url: `/pages/store/package/edit?id=${item.id}`
      })
    },
    toggleStatus(item) {
      uni.showModal({
        title: item.status ? '确认下架' : '确认上架',
        content: `确定要${item.status ? '下架' : '上架'}该套餐吗？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.store.updatePackage({
                id: item.id,
                status: !item.status
              })
              uni.showToast({
                title: '操作成功',
                icon: 'success'
              })
              this.loadPackages()
            } catch (error) {
              console.error('更新套餐状态失败:', error)
              uni.showToast({
                title: '操作失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },
    async deletePackage(item) {
      uni.showModal({
        title: '提示',
        content: '确定要删除该套餐吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.store.deletePackage(item.id)
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
              this.loadPackages()
            } catch (error) {
              console.error('删除套餐失败:', error)
              uni.showToast({
                title: '删除失败',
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

<style>
.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.package-count {
  font-size: 28rpx;
  color: #666;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  background-color: #07C160;
}

.package-item {
  margin-bottom: 20rpx;
}

.package-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
}

.package-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.status {
  font-size: 24rpx;
  padding: 2rpx 12rpx;
  border-radius: 4rpx;
}

.status.active {
  background: #E8F7ED;
  color: #07C160;
}

.status.inactive {
  background: #F5F5F5;
  color: #999;
}

.price-info {
  text-align: right;
}

.price {
  font-size: 36rpx;
  font-weight: bold;
  color: #FF6B6B;
}

.original-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 8rpx;
}

.package-content {
  background: #F8F8F8;
  border-radius: 8rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.service-list {
  margin-bottom: 16rpx;
}

.service-item {
  display: flex;
  justify-content: space-between;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.validity {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 24rpx;
  color: #666;
}

.package-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20rpx;
  border-top: 1rpx solid #EBEEF5;
}

.sales-info {
  font-size: 24rpx;
  color: #666;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  min-width: 120rpx;
}

.action-btn.primary {
  background-color: #07C160;
  color: #fff;
}

.action-btn.warning {
  background-color: #FF6B6B;
  color: #fff;
}
</style>