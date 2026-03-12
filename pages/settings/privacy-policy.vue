<template>
  <view class="container">
    <view class="policy-content">
      <view class="section">
        <view class="title">隐私政策</view>
        <view class="update-time">更新日期：2025年06月01日</view>
        
        <view class="paragraph">
          <view class="subtitle">1. 信息收集</view>
          <text class="text">我们收集的信息包括：</text>
          <view class="list">
            <text class="item">• 基本信息：姓名、手机号码</text>
            <text class="item">• 门店信息：门店名称、地址、营业时间</text>
            <text class="item">• 会员信息：会员卡类型、余额、消费记录</text>
            <text class="item">• 设备信息：设备型号、操作系统版本</text>
          </view>
        </view>

        <view class="paragraph">
          <view class="subtitle">2. 信息使用</view>
          <text class="text">我们使用收集的信息用于：</text>
          <view class="list">
            <text class="item">• 提供会员管理服务</text>
            <text class="item">• 改进产品和服务质量</text>
            <text class="item">• 发送服务通知和活动信息</text>
            <text class="item">• 处理支付交易</text>
          </view>
        </view>

        <view class="paragraph">
          <view class="subtitle">3. 信息保护</view>
          <text class="text">我们采取严格的数据安全措施，包括：</text>
          <view class="list">
            <text class="item">• 数据加密传输和存储</text>
            <text class="item">• 访问权限控制</text>
            <text class="item">• 定期安全审计</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #fff;
  padding: 30rpx;
}

.policy-content {
  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }

  .update-time {
    font-size: 24rpx;
    color: #999;
    margin-bottom: 40rpx;
  }

  .paragraph {
    margin-bottom: 40rpx;

    .subtitle {
      font-size: 32rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 20rpx;
    }

    .text {
      font-size: 28rpx;
      color: #666;
      line-height: 1.6;
      margin-bottom: 16rpx;
    }

    .list {
      padding-left: 20rpx;

      .item {
        font-size: 28rpx;
        color: #666;
        line-height: 1.8;
        display: block;
      }
    }
  }
}
</style>