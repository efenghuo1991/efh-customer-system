<template>
  <view class="container">
    <view class="form-card card">
      <uni-forms ref="form" :modelValue="formData" :rules="rules">
        <!-- 卡片类型 -->
        <uni-forms-item label="套餐类型" required name="type">
          <uni-data-select v-model="formData.type" :localdata="typeOptions" placeholder="请选择套餐类型"
            @change="handleTypeChange" />
        </uni-forms-item>

        <!-- 卡片名称 -->
        <uni-forms-item label="套餐名称" required name="name">
          <uni-easyinput v-model="formData.name" placeholder="请输入套餐名称" />
        </uni-forms-item>

        <!-- 售价 -->
        <uni-forms-item label="售价（元）" required name="sellingPrice">
          <uni-easyinput v-model="formData.sellingPrice" type="number" placeholder="请输入售价（元）" />
        </uni-forms-item>

        <!-- 储值卡特有字段 -->
        <template v-if="formData.type === 'StoredValue'">
          <uni-forms-item label="充值金额（元）" required name="amount">
            <uni-easyinput v-model="formData.amount" type="number" placeholder="请输入充值金额（元）" />
          </uni-forms-item>
          <!-- <uni-forms-item label="赠送金额" required name="giftAmount">
            <uni-easyinput v-model="formData.giftAmount" type="number" placeholder="请输入赠送金额" />
          </uni-forms-item> -->
        </template>

        <!-- 计次卡特有字段 -->
        <template v-if="formData.type === 'CountBased'">
          <uni-forms-item label="服务次数" required name="amount">
            <uni-easyinput v-model="formData.amount" type="number" placeholder="请输入服务次数" />
          </uni-forms-item>
        </template>

        <!-- 计时卡特有字段 -->
        <template v-if="formData.type === 'TimeBased'">
          <uni-forms-item label="服务时长（分钟）" required name="amount">
            <uni-easyinput v-model="formData.amount" type="number" placeholder="请输入服务时长（分钟）" />
          </uni-forms-item>
        </template>

        <!-- 有效期 -->
        <uni-forms-item label="有效期设置" required name="validityType">
          <uni-data-select v-model="formData.validityType" :localdata="validityTypeOptions" placeholder="请选择有效期类型"
            @change="handleValidityTypeChange" />

        </uni-forms-item>

        <template v-if="formData.validityType === 'Fixed'">
          <uni-forms-item label="有效期时长" required name="validityValue">
            <uni-easyinput v-model="formData.validityValue" type="number" placeholder="请输入有效期时长" />
          </uni-forms-item>

          <uni-forms-item label="时长单位" required name="validityUnit">
            <uni-data-select v-model="formData.validityUnit" :localdata="validityUnitOptions" placeholder="请选择时长单位" />
          </uni-forms-item>
        </template>
        <!-- 背景颜色选择 -->
        <uni-forms-item label="背景颜色" required name="backgroundColor">
          <view class="color-picker">
            <view v-for="color in colorOptions" :key="color.value" class="color-item"
              :class="{ active: formData.backgroundColor === color.value }" :style="{ backgroundColor: color.value }"
              @click="selectColor(color.value)"></view>
          </view>
        </uni-forms-item>
      </uni-forms>
    </view>

    <!-- 提交按钮 -->
    <view class="submit-btn">
      <button type="primary" @click="submitForm" :loading="submitting">
        {{ isEdit ? '保存修改' : '创建套餐' }}
      </button>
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
      cardId: '',
      isEdit: false,
      submitting: false,
      formData: {
        type: '',
        name: '',
        sellingPrice: 0,
        amount: 0,
        giftAmount: 0,
        validityType: 'Permanent',
        validityValue: null,
        validityUnit: 'Month',
        backgroundColor: '#07C160', // 添加默认背景色
      },
      typeOptions: [
        { value: 'StoredValue', text: '储值卡' },
        { value: 'CountBased', text: '计次卡' },
        { value: 'TimeBased', text: '计时卡' }
      ],
      validityTypeOptions: [
        { value: 'Permanent', text: '永久有效' },
        { value: 'Fixed', text: '自定义有效期' }
      ],
      validityUnitOptions: [
        { value: 'Day', text: '天' },
        { value: 'Month', text: '月' }
      ],
      colorOptions: [
        { value: '#4CAF50', text: '绿色' },
        { value: '#2196F3', text: '蓝色' },
        { value: '#FF5722', text: '橙色' },
        { value: '#FF6666', text: '红色' },
        { value: '#8B2BE2', text: '紫色' },
      ],
      rules: {
        type: {
          rules: [{ required: true, errorMessage: '请选择套餐类型' }]
        },
        name: {
          rules: [{ required: true, errorMessage: '请输入套餐名称' }]
        },
        sellingPrice: {
          rules: [
            { required: true, errorMessage: '请输入售价' },
            { format: 'number', errorMessage: '请输入正确的金额' }
          ]
        },
        amount: {
          rules: [
            { required: true, errorMessage: '请输入数值' },
            { format: 'number', errorMessage: '请输入正确的数值' }
          ]
        },
        giftAmount: {
          rules: [
            { required: true, errorMessage: '请输入赠送金额' },
            { format: 'number', errorMessage: '请输入正确的金额' }
          ]
        },
        totalTimes: {
          rules: [
            { required: true, errorMessage: '请输入服务次数' },
            { format: 'number', errorMessage: '请输入正确的次数' }
          ]
        },
        totalTime: {
          rules: [
            { required: true, errorMessage: '请输入服务时长' },
            { format: 'number', errorMessage: '请输入正确的时长' }
          ]
        },
        validityType: {
          rules: [{ required: true, errorMessage: '请选择有效期类型' }]
        },
        validityValue: {
          rules: [
            {
              required: true,
              errorMessage: '请输入有效期时长',
              validateFunction: (rule, value, data) => {
                if (data.validityType === 'Permanent') {
                  return !!value
                }
                return true
              }
            },
            { format: 'number', errorMessage: '请输入正确的数值' }
          ]
        },
        validityUnit: {
          rules: [
            {
              required: true,
              errorMessage: '请选择时长单位',
              validateFunction: (rule, value, data) => {
                if (data.validityType === 'Permanent') {
                  return !!value
                }
                return true
              }
            }
          ]
        }
      }
    }
  },
  async onLoad(options) {
    if (options.id) {
      this.cardId = options.id
      this.isEdit = true
      this.loadCardInfo()
    } else {
      // 新建时设置默认颜色
      this.selectColor(this.colorOptions[0].value)
    }
  },
  methods: {
    selectColor(color) {
      this.formData.backgroundColor = color
    },
    async loadCardInfo() {
      try {
        if (!this.currentStore?.id) {
          throw new Error('请先选择店铺')
        }

        const card = await api.store.getCardType({
          storeId: this.currentStore.id,
          cardTypeId: this.cardId,
        })
        if (!card) {
          throw new Error('套餐不存在')
        }

        this.formData = {
          ...card,
          backgroundColor: card.backgroundColor || this.colorOptions[0].value // 确保有默认颜色
        }
        console.log(this.formData)
      } catch (error) {
        console.error('获取套餐信息失败:', error)
        uni.showToast({
          title: error.message || '获取套餐信息失败',
          icon: 'none'
        })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    },

    handleTypeChange() {
      // 切换类型时清空特定字段
      this.formData.amount = ''
      this.formData.giftAmount = ''
    },

    handleValidityTypeChange(value) {
      if (value !== 'Fixed') {
        this.formData.validityValue = -1
        this.formData.validityUnit = 'Month'
      } else {
        this.formData.validityValue = 12
        this.formData.validityUnit = 'Month'
      }
    },

    // 将有效期转换为天数
    convertValidityToDays(value, unit) {
      if (unit === 'Day') {
        return Number(value)
      } else {
        return Number(value) * 30 // 按每月30天计算
      }
    },

    async submitForm() {
      try {
        if (!this.currentStore?.id) {
          throw new Error('请先选择店铺')
        }

        await this.$refs.form.validate()

        this.submitting = true
        const data = {
          ...this.formData,
          storeId: this.currentStore.id
        }

        if (this.isEdit) {
          await api.store.updateCardType(data)
          uni.showToast({
            title: '修改成功',
            icon: 'success'
          })
        } else {
          await api.store.createCardType(data)
          uni.showToast({
            title: '创建成功',
            icon: 'success'
          })
        }

        setTimeout(() => {
          const pages = getCurrentPages()
          const prevPage = pages[pages.length - 2]
          if (prevPage && prevPage.$vm.loadCardList) {
            prevPage.$vm.loadCardList()
          }
          uni.navigateBack()
        }, 1500)
      } catch (error) {
        console.error('提交失败:', error)
        uni.showToast({
          title: error.message || '提交失败',
          icon: 'none'
        })
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style>
.container {
  padding: 20rpx;
}

.form-card {
  padding: 30rpx;
}

/* 新增样式 */
.uni-forms-item {
  display: block !important;
}

.uni-forms-item__label {
  display: block;
  margin-bottom: 10rpx;
  font-size: 28rpx;
  color: #666;
  width: auto !important;
}

.uni-forms-item__content {
  margin-left: 0 !important;
}

.submit-btn {
  margin-top: 40rpx;
  padding: 0 30rpx;
}

.submit-btn button {
  width: 100%;
}

.color-picker {
  display: flex;
  gap: 20rpx;
  padding: 10rpx 0;
}

.color-item {
  width: 60rpx;
  height: 60rpx;
  border-radius: 12rpx;
  border: 2rpx solid #eee;
  transition: all 0.3s;
}

.color-item.active {
  transform: scale(1.1);
  border: 4rpx solid #fff;
  box-shadow: 0 0 0 2rpx #07C160;
}
</style>