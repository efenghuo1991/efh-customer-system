<template>
  <view class="container">
    <view class="form-card card">
      <uni-forms ref="form" :model="form" :rules="rules">
        <uni-forms-item label="姓名" required name="name">
          <uni-easyinput v-model="form.name" placeholder="请输入员工姓名" />
        </uni-forms-item>

        <uni-forms-item label="手机号" required name="phone">
          <uni-easyinput v-model="form.phone" type="number" placeholder="请输入手机号" maxlength="11" disabled />
        </uni-forms-item>
      </uni-forms>
    </view>

    <view class="submit-btn-wrapper">
      <button type="primary" @click="handleSubmit" :loading="loading">
        {{ isEdit ? '保存修改' : '确认添加' }}
      </button>
    </view>
  </view>
</template>

<script>
import api from '@/api'
import storeMixin from '@/mixins/store'

export default {
  mixins: [storeMixin],

  data() {
    return {
      isEdit: false,
      staffId: '',
      form: {
        name: '',
        phone: '',
        isOwner: false
      },
      rules: {
        name: {
          rules: [
            { required: true, errorMessage: '请输入员工姓名' }
          ]
        },
        phone: {
          rules: [
            { required: true, errorMessage: '请输入手机号' },
            { pattern: /^1\d{10}$/, errorMessage: '手机号格式不正确' }
          ]
        }
      },
      loading: false
    }
  },
  onLoad(options) {
    if (options.id) {
      this.isEdit = true
      this.staffId = options.id
      debugger
      this.loadStaffDetail();
      uni.setNavigationBarTitle({
        title: '编辑员工'
      })
    } else {
      uni.setNavigationBarTitle({
        title: '添加员工'
      })
    }
  },

  methods: {
    // 加载员工详情
    async loadStaffDetail() {
      const detail = await api.staff.detail({
        storeId: this.currentStore.id,
        id: this.staffId
      })
      this.form = {
        name: detail.name,
        phone: detail.phone,
        isOwner: detail.isOwner
      }
    },

    async handleSubmit() {
      try {
        // 表单验证
        await this.$refs.form.validate()

        this.loading = true
        if (this.isEdit) {
          await api.staff.update({
            id: this.staffId,
            storeId: this.currentStore.id,
            ...this.form
          })
          uni.showToast({
            title: '修改成功',
            icon: 'success'
          })
          // 发送刷新事件
          if (typeof uni.$emit === 'function') {
            uni.$emit('staff-updated')
          }
        } else {
          await api.staff.create({
            storeId: this.currentStore.id,
            ...this.form
          })
          uni.showToast({
            title: '添加成功',
            icon: 'success'
          })
        }
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style>
.container {
  padding: 20rpx;
  min-height: 100vh;
  background-color: #F5F5F5;
}

.form-card {
  background-color: #FFFFFF;
  border-radius: 12rpx;
  padding: 30rpx;
}

.submit-btn {
  padding: 30rpx;
  margin-top: 20rpx;
}

.submit-btn-wrapper {
  margin: 40rpx 30rpx;
}

.submit-btn-wrapper button {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 32rpx;
  background-color: #07C160;
  border-radius: 44rpx;
  padding: 0;
  margin: 0;
}

/* 覆盖按钮的默认点击区域 */
.submit-btn-wrapper button::after {
  border: none;
  padding: 0;
  margin: 0;
}
</style>