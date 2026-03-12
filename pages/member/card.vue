<template>
  <view class="container">
    <!-- 添加模式切换 -->
    <!-- <view class="mode-switch">
      <view class="mode-item" :class="{ active: mode === 'staff' }" @click="switchMode('staff')">
        店员代办
      </view>
      <view class="mode-item" :class="{ active: mode === 'self' }" @click="switchMode('self')">
        客户自助
      </view>
    </view> -->

    <view class="member-card card" v-if="memberInfo">
      <view class="member-info">
        <view class="member-header">
          <view class="avatar" :style="{ backgroundColor: '#07C160' }">
            <text class="avatar-text">{{ memberInfo?.name?.substring(0, 1) || '未' }}</text>
          </view>
          <view class="basic-info">
            <view class="member-name">{{ memberInfo?.name }}</view>
            <view class="member-phone" v-if="memberInfo?.phone">{{ memberInfo.phone }}</view>
          </view>
          <view class="member-actions">
            <view class="level">{{ memberInfo?.levelName }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 会员卡选择区域 -->
    <view class="card-selection-area">
      <view v-if="!selectedCardType" class="empty-card" @click="showCardSelector">
        <view class="plus-icon">+</view>
        <text class="hint-text">点击选择要办理的会员卡</text>
      </view>
      <view v-else class="card-preview" :style="{ background: selectedCardType.backgroundColor }"
        @click="showCardSelector">
        <view class="card-type-tag">{{ getCardTypeText(selectedCardType.type) }}</view>
        <view class="card-info">
          <text class="card-name">{{ selectedCardType.name }}</text>
          <text class="card-price">¥{{ selectedCardType.sellingPrice }}</text>
        </view>
        <view class="card-usage-info">
          <text v-if="selectedCardType.type === 'StoredValue'">余额: ¥{{ selectedCardType.amount }}</text>
          <text v-if="selectedCardType.type === 'CountBased'">可用次数: {{ selectedCardType.amount }}次</text>
          <text v-if="selectedCardType.type === 'TimeBased'">可用时长: {{ formatDuration(selectedCardType.amount)
          }}</text>
        </view>
        <view class="card-validity">有效期：{{ getValidityText(selectedCardType) }}</view>
        <view class="custom-link" v-if="!showCustomForm" @click.stop="showCustomForm = true">
          <uni-icons type="compose" size="16" color="#fff"></uni-icons>
          <text>自定义卡内金额</text>
        </view>
      </view>
    </view>
    <!-- 会员卡选择区域后添加 -->
    <!-- 会员卡信息表单 -->
    <view class="card-info-form card" v-if="selectedCardType && showCustomForm">
      <text class="close-btn" @click="showCustomForm = false">×</text>
      <view class="form-item">
        <text class="label">{{ getCardAmountLabel(selectedCardType.type) }}</text>

        <uni-easyinput v-model="formData.amount" type="digit"
          :placeholder="'请输入' + getCardAmountLabel(selectedCardType.type)" />
      </view>
      <view class="form-item">
        <text class="label">实际收款</text>
        <uni-easyinput v-model="formData.actualPrice" type="digit" placeholder="请输入实际收款金额" />
      </view>
      <view class="form-item">
        <text class="label">备注内容</text>
        <uni-easyinput v-model="formData.cardRemark" placeholder="例如：现金支付" />
      </view>
      <view class="form-item" v-if="selectedCardType.validityType === 'Fixed'">
        <text class="label">有效期至</text>
        <text class="value">{{ getValidityText(selectedCardType) }}</text>
      </view>
    </view>

    <!-- 表单区域 -->
    <view class="form-section" v-if="!memberId">
      <!-- 自助模式说明 -->
      <!-- <view class="self-service-guide" v-if="mode === 'self'">
        <view class="guide-header">
          <text class="guide-title">会员卡办理</text>
          <text class="guide-subtitle">扫码添加到微信卡包</text>
        </view>
        <view class="qrcode-section">
          <image class="qrcode" :src="qrcodeUrl" mode="aspectFit" v-if="qrcodeUrl" />
          <view class="loading" v-else>二维码生成中...</view>
        </view>
        <view class="guide-steps">
          <view class="step-item">
            <text class="step-num">1</text>
            <text class="step-text">打开微信扫一扫</text>
          </view>
          <view class="step-item">
            <text class="step-num">2</text>
            <text class="step-text">填写个人信息</text>
          </view>
          <view class="step-item">
            <text class="step-num">3</text>
            <text class="step-text">支付并添加到卡包</text>
          </view>
        </view>
      </view> -->

      <view v-if="mode === 'staff'">

        <uni-forms ref="form" :model="formData" :rules="formRules">
          <uni-forms-item name="name">
            <view class="form-item">
              <text class="label">客户名字</text>
              <uni-easyinput v-model="formData.name" placeholder="客户名字" class="form-input" />
            </view>
          </uni-forms-item>

          <uni-forms-item name="phone">
            <view class="form-item">
              <text class="label">手机号码</text>
              <uni-easyinput v-model="formData.phone" placeholder="手机号码" class="form-input" />
            </view>
          </uni-forms-item>

          <view class="form-item">
            <text class="label">备注内容</text>
            <uni-easyinput v-model="formData.remark" placeholder="例如：李四推荐、现金支付" />
          </view>
        </uni-forms>
      </view>

    </view>
    <!-- 提交按钮 -->
    <view class="submit-section">
      <button class="submit-btn" type="primary" @click="submitForm" :loading="loading">
        {{ memberId ? '确认办卡' : '创建会员并办卡' }}
      </button>
    </view>
  </view>

  <!-- 修改卡片选择弹窗 -->
  <uni-popup ref="cardSelector" type="bottom">
    <view class="card-selector">
      <view class="selector-header">
        <text class="selector-title">请选择需要办理的会员卡</text>
        <text class="close-btn" @click="$refs.cardSelector.close()">×</text>
      </view>
      <scroll-view scroll-y class="card-list">
        <!-- 修改卡片选择弹窗中的卡片项 -->
        <view class="card-item" v-for="card in cardTypes" :key="card.id" @click="handleCardSelect(card)">
          <view class="card-icon" :style="{ background: card.backgroundColor }">
            <text>{{ getCardTypeText(card.type) }}</text>
          </view>
          <view class="card-info">
            <text class="card-name">{{ card.name }}</text>
            <view class="card-details">
              <text class="detail-item">{{ getCardAmountText(card) }}</text>
              <text class="detail-item">实际收款：¥{{ card.sellingPrice }}</text>
              <text class="detail-item">有效期：{{ getValidityText(card) }}</text>
            </view>
          </view>
          <view class="select-btn">选择</view>
        </view>
      </scroll-view>
    </view>
  </uni-popup>
</template>

<script>
import storeMixin from '@/mixins/store'
import api from '@/api'
import { formatDate, formatTime, formatDuration } from '@/utils/helper'
import { mapActions } from 'vuex';

export default {
  mixins: [storeMixin],
  data() {
    return {
      mode: 'staff', // 默认店员代办模式
      qrcodeUrl: '', // 二维码链接
      memberId: '',
      memberInfo: null,
      showCustomForm: false,
      formData: {
        phone: '',
        name: '',
        level: '',
        cardTypeId: '',
        actualPrice: 0,  // 实际收款金额
        amount: 0,       // 卡内金额
        remark: '',       // 备注
        times: '',
        time: '',
        birthday: '',
        remark: ''
      },
      formRules: {
        phone: {
          rules: [
            { required: true, errorMessage: '请输入手机号码' },
            { pattern: /^1[3-9]\d{9}$/, errorMessage: '手机号码格式不正确' }
          ]
        },
        name: {
          rules: [{ required: true, errorMessage: '请输入会员姓名' }]
        },
        cardTypeId: {
          rules: [
            { required: true, errorMessage: '请选择会员卡类型' }
          ]
        }
      },
      cardTypes: [],
      selectedCardType: null,
      loading: false
    }
  },

  // 组件加载时调用
  onLoad(options) {
    this.memberId = options.memberId || ''
    this.loadCardTypes()
    // 如果是为现有会员办卡，加载会员信息
    if (this.memberId) {
      this.loadMemberInfo()
    }
  },

  methods: {
    ...mapActions(['fetchStatistics']),
    formatDate,
    formatDuration,
    getCardAmountText(card) {
      switch (card.type) {
        case 'CountBased':
          return `可用次数：${card.amount}次`;
        case 'TimeBased':
          return `可用时长：${formatDuration(card.amount)}`;
        case 'StoredValue':
        default:
          return `卡内金额：¥${card.amount}`;
      }
    },
    // 切换模式
    switchMode(mode) {
      this.mode = mode
      if (mode === 'self') {
        this.generateQrCode()
      }
    },

    // 生成自助办卡二维码
    async generateQrCode() {
      try {
        const res = await api.card.generateSelfServiceQrCode({
          storeId: this.currentStore.id,
          cardTypeId: this.selectedCardType?.id
        })
        this.qrcodeUrl = res.qrcodeUrl
      } catch (error) {
        uni.showToast({
          title: error.message || '生成二维码失败',
          icon: 'none'
        })
      }
    },
    // 添加加载会员信息的方法
    async loadMemberInfo() {
      try {
        const member = await api.member.detail({
          storeId: this.currentStore.id,
          memberId: this.memberId
        })

        if (!member) {
          throw new Error('会员不存在')
        }

        this.memberInfo = member
      } catch (error) {
        console.error('获取会员信息失败:', error)
        uni.showToast({
          title: error.message || '获取会员信息失败',
          icon: 'none'
        })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    },
    // 加载卡类型
    async loadCardTypes() {
      try {
        const cardTypes = await api.store.getEnabledCardTypes({
          storeId: this.currentStore.id
        })
        this.cardTypes = cardTypes

      } catch (error) {
        console.error('获取卡类型失败:', error)
        uni.showToast({
          title: '获取卡类型失败',
          icon: 'none'
        })
      }
    },

    // 显示卡片选择器
    showCardSelector() {
      if (!this.cardTypes.length) {
        uni.showToast({
          title: '暂无可用卡类型',
          icon: 'none'
        })
        return
      }
      this.$refs.cardSelector.open()
    },

    // 处理卡片选择
    handleCardSelect(card) {
      this.selectedCardType = card;
      this.showCustomForm = false; // 重置表单显示状态

      // 设置默认值
      this.formData.cardTypeId = card.id;
      this.formData.amount = Number(card.amount);
      this.formData.actualPrice = Number(card.sellingPrice);
      this.formData.cardRemark = '';

      this.$refs.cardSelector.close();
    },
    // 计算有效期
    calculateValidityDate(card) {
      if (!card.validityValue || !card.validityUnit) return null;
      const now = new Date();
      let expiryDate;

      switch (card.validityUnit) {
        case 'Day':
          expiryDate = new Date(now.setDate(now.getDate() + Number(card.validityValue)));
          break;
        case 'Month':
          expiryDate = new Date(now.setMonth(now.getMonth() + Number(card.validityValue)));
          break;
        case 'Year':
          expiryDate = new Date(now.setFullYear(now.getFullYear() + Number(card.validityValue)));
          break;
        default:
          return null;
      }

      return Math.floor(expiryDate.getTime() / 1000);
    },

    getValidityText(item) {
      if (item.validityType === 'Permanent') {
        return "永久有效";
      }
      if (!item.validityValue || !item.validityUnit) {
        return '未知有效期';
      }

      let validityText = '';
      switch (item.validityUnit) {
        case 'Day':
          validityText = `${item.validityValue}天`;
          break;
        case 'Month':
          validityText = `${item.validityValue}个月`;
          break;
        case 'Year':
          validityText = `${item.validityValue}年`;
          break;
        default:
          return '未知有效期';
      }

      // 计算到期日期
      const expiryDate = this.calculateValidityDate(item);
      // if (expiryDate) {
      //   console.log(expiryDate);
      //   const dateStr = this.formatDate(expiryDate);
      //   return `${validityText}`;//（到期：${dateStr}）
      // }

      return validityText;
    },
    getCardAmountLabel(type) {
      const types = {
        "StoredValue": '卡内金额',
        "CountBased": '卡内次数',
        "TimeBased": '卡内时长'
      }
      return types[type] || '未知类型'
    },
    // 获取卡片类型文本
    getCardTypeText(type) {
      const types = {
        "StoredValue": '储值卡',
        "CountBased": '计次卡',
        "TimeBased": '计时卡'
      }
      return types[type] || '未知类型'
    },
    async submitForm() {
      try {
        // 检查是否选择了卡类型
        if (!this.selectedCardType) {
          uni.showToast({
            title: '请选择会员卡类型',
            icon: 'none'
          })
          return
        }

        // 如果是新建会员
        if (!this.memberId) {
          // 表单验证
          const valid = await this.$refs.form.validate()
          if (!valid) return

          this.loading = true

          // 检查手机号是否已存在会员
          const existingMembers = await api.member.exists({
            storeId: this.currentStore.id,
            phone: this.formData.phone
          })
          if (existingMembers === true) {
            uni.showToast({
              title: '该手机号已是会员',
              icon: 'none'
            })
            return
          }

          // 调用创建会员接口
          await api.member.create({
            storeId: this.currentStore.id,
            name: this.formData.name,
            phone: this.formData.phone,
            birthday: this.formData.birthday,
            gender: this.formData.gender,
            card: {
              cardTypeId: this.formData.cardTypeId,
              actualPrice: this.formData.actualPrice,
              amount: this.formData.amount,
              remark: this.formData.remark
            }
          })
        } else {
          // 为已有会员办卡
          await api.member.createCard({
            memberId: this.memberId,
            storeId: this.currentStore.id,
            cardTypeId: this.formData.cardTypeId,
            actualPrice: this.formData.actualPrice,
            amount: this.formData.amount,
            remark: this.formData.cardRemark
          })
        }
        // 提示成功
        uni.showToast({
          title: '办卡成功',
          icon: 'success'
        })

        if (typeof uni.$emit === 'function') {
          uni.$emit('member-added')
          uni.$emit('store-statistics')
        }
        // 返回上一页，如果上一页不存在则跳转到首页
        setTimeout(() => {
          const pages = getCurrentPages()
          if (pages.length > 1) {
            uni.navigateBack()
          } else {
            uni.reLaunch({
              url: '/pages/index/index'
            })
          }
        }, 1500)

      } catch (error) {
        uni.showToast({
          title: error.message || '办卡失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.mode-switch {
  display: flex;
  margin: 20rpx 30rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  padding: 6rpx;

  .mode-item {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    font-size: 28rpx;
    color: #666;
    border-radius: 8rpx;
    transition: all 0.3s;

    &.active {
      background: #fff;
      color: #07C160;
      font-weight: 500;
      box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
    }
  }
}

.self-service-guide {
  padding: 40rpx;
  text-align: center;

  .guide-header {
    margin-bottom: 40rpx;

    .guide-title {
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
      display: block;
      margin-bottom: 12rpx;
    }

    .guide-subtitle {
      font-size: 28rpx;
      color: #666;
    }
  }

  .qrcode-section {
    width: 400rpx;
    height: 400rpx;
    margin: 0 auto 40rpx;
    background: #fff;
    border-radius: 20rpx;
    padding: 20rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);

    .qrcode {
      width: 100%;
      height: 100%;
    }

    .loading {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
      font-size: 28rpx;
    }
  }

  .guide-steps {
    display: flex;
    justify-content: space-around;
    margin-top: 60rpx;

    .step-item {
      text-align: center;

      .step-num {
        width: 60rpx;
        height: 60rpx;
        line-height: 60rpx;
        background: #07C160;
        color: #fff;
        border-radius: 50%;
        display: block;
        margin: 0 auto 20rpx;
        font-size: 32rpx;
        font-weight: bold;
      }

      .step-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
}

.container {
  min-height: 100vh;
  background-color: #f7f7f7;
  padding: 20rpx;
}

.header {
  padding: 30rpx 20rpx;

  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }

  .subtitle {
    font-size: 24rpx;
    color: #999;
    margin-top: 10rpx;
  }
}

.card-selection-area {
  padding: 20rpx 30rpx;

  .empty-card {
    min-height: 180rpx;
    background-color: #f5f5f5;
    border-radius: 16rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 2rpx dashed #ddd;

    .plus-icon {
      font-size: 48rpx;
      color: #999;
      margin-bottom: 10rpx;
    }

    .hint-text {
      font-size: 28rpx;
      color: #999;
    }
  }

  .empty-card:active {
    opacity: 0.8;
  }

  .card-usage-info {
    display: flex;
    flex-direction: column;
    margin: 8px 0;
    color: rgba(255, 255, 255, 0.8);
    font-size: 14px;
  }

  .card-usage-info text {
    margin: 2px 0;
  }
}

.member-card {
  margin-bottom: 20rpx;

  .member-info {
    .member-header {
      display: flex;
      align-items: center;

      .avatar {
        width: 100rpx;
        height: 100rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 20rpx;

        .avatar-text {
          color: #fff;
          font-size: 40rpx;
        }
      }

      .basic-info {
        flex: 1;

        .member-name {
          font-size: 32rpx;
          font-weight: bold;
          margin-bottom: 8rpx;
        }

        .member-phone {
          font-size: 28rpx;
          color: #666;
        }
      }

      .member-actions {
        .level {
          color: #07C160;
          font-size: 28rpx;
        }
      }
    }
  }
}

.member-card-item {
  flex-shrink: 0;
  width: 600rpx;
  margin-right: 20rpx;
  height: 320rpx;
  border-radius: 16rpx;
  padding: 30rpx;
  position: relative;
  color: #fff;
  transition: all 0.3s;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}


.card-preview {
  padding: 20rpx 30rpx;
  position: relative;
  color: #fff;
  border-radius: 16rpx;
  min-height: 180rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
  border: 2rpx solid rgba(255, 255, 255, 0.2);

  .card-type-tag {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    padding: 6rpx 16rpx;
    border-radius: 8rpx;
    font-size: 24rpx;
    background: rgba(255, 255, 255, 0.2);
  }

  .card-info {
    margin: 20rpx 0;

    .card-name {
      font-size: 36rpx;
      font-weight: bold;
      margin-bottom: 20rpx;
      display: block;
    }

    .card-price {
      font-size: 48rpx;
      font-weight: bold;
      display: block;
    }
  }

  .card-validity {
    font-size: 26rpx;
    opacity: 0.8;
  }
}

.form-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx 20rpx;
  margin-top: 20rpx;

  .form-item {
    margin-bottom: 20rpx;

    .label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 12rpx;
      display: block;
    }

    .value {
      font-size: 32rpx;
      color: #333;
      font-weight: bold;
    }
  }

  :deep(.form-input) {
    .uni-easyinput__content {
      border-radius: 8rpx !important;
      padding: 0 20rpx !important;
      background-color: #f5f5f5 !important;
    }
  }
}

.card-selector {
  width: 100%;
  min-height: 60vh;
  max-height: 90vh;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;

  .selector-header {
    position: sticky;
    top: 0;
    z-index: 1;
    background: #fff;
    padding: 30rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1rpx solid #eee;

    .selector-title {
      font-size: 32rpx;
      font-weight: 500;
      color: #333;
    }

    .close-btn {
      font-size: 48rpx;
      color: #999;
      line-height: 1;
      padding: 20rpx;
      margin: -20rpx;
    }
  }

  .card-list {
    padding: 20rpx;
    max-height: calc(90vh - 100rpx);
  }

  .card-item {
    margin-bottom: 20rpx;
    padding: 30rpx;
    background: #fff;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

    .card-icon {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 30rpx;
      font-size: 32rpx;
      color: #fff;
    }

    .card-info {
      flex: 1;

      .card-name {
        font-size: 32rpx;
        color: #333;
        font-weight: 500;
        margin-bottom: 12rpx;
      }

      .card-desc {
        font-size: 26rpx;
        color: #999;
      }
    }

    .select-btn {
      padding: 12rpx 32rpx;
      background: #e1251b;
      border-radius: 32rpx;
      color: #fff;
      font-size: 28rpx;
    }

    &:active {
      opacity: 0.8;
    }
  }
}

.card-preview {
  padding: 30rpx;
  position: relative;
  color: #fff;
  border-radius: 12rpx;

  .card-type-tag {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    padding: 4rpx 12rpx;
    border-radius: 8rpx;
    font-size: 24rpx;
    background: rgba(255, 255, 255, 0.2);
  }

  .card-info {
    margin: 20rpx 0;
  }

  .card-name {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 16rpx;
    display: block;
  }

  .card-price {
    font-size: 40rpx;
    display: block;
  }

  .card-desc {
    font-size: 28rpx;
    margin-bottom: 16rpx;
  }

  .card-validity {
    font-size: 26rpx;
    opacity: 0.8;
  }

  .custom-link {
    position: absolute;
    right: 20rpx;
    bottom: 20rpx;
    display: flex;
    align-items: center;
    font-size: 24rpx;
    color: #fff;
    padding: 12rpx 24rpx;
    border-radius: 32rpx;
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(4px);
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);

    uni-icons {
      margin-right: 8rpx;
    }

    &:active {
      background: rgba(255, 255, 255, 0.35);
      transform: scale(0.98);
    }
  }
}

.card-info-form {
  position: relative;
  background: #fff;
  border-radius: 16rpx;
  padding: 40rpx 30rpx 30rpx;
  margin: 20rpx 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .close-btn {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    width: 40rpx;
    height: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: #999;
    border-radius: 20rpx;

    &:active {
      background: #f5f5f5;
    }
  }

  .form-item {
    margin-bottom: 24rpx;

    &:last-child {
      margin-bottom: 0;
    }

    .label {
      font-size: 28rpx;
      color: #666;
      margin-bottom: 12rpx;
      display: block;
    }

    .value {
      font-size: 32rpx;
      color: #333;
      font-weight: 500;
    }

    :deep(.uni-easyinput__content) {
      background-color: #f8f9fa !important;
      border-radius: 8rpx !important;
      padding: 0 24rpx !important;
      height: 84rpx !important;
      border: 1rpx solid #eee;
    }
  }
}

.custom-btn {
  margin: 20rpx 30rpx;
  padding: 24rpx 0;
  text-align: center;
  background: #f8f9fa;
  border-radius: 12rpx;
  color: #666;
  font-size: 28rpx;
  font-weight: 500;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  border: 1rpx solid #eee;

  &:active {
    background: #f1f3f5;
  }
}

.card-details {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  margin-top: 8rpx;

  .detail-item {
    font-size: 24rpx;
    color: #666;
  }
}
</style>