<template>
  <view class="container">
    <view class="agreement-content">
      <view class="section">
        <view class="title">用户协议</view>
        <view class="update-time">更新日期：2025年06月01日</view>

        <view class="paragraph">
          <view class="subtitle">1. 服务内容</view>
          <text class="text">本平台提供以下服务：</text>
          <view class="list">
            <text class="item">• 会员管理系统使用权限</text>
            <text class="item">• 门店管理功能</text>
            <text class="item">• 会员卡制作和管理</text>
            <text class="item">• 会员卡交易和支付处理</text>
          </view>
        </view>

        <view class="paragraph">
          <view class="subtitle">2. 用户责任</view>
          <text class="text">用户在使用本服务时应：</text>
          <view class="list">
            <text class="item">• 遵守相关法律法规</text>
            <text class="item">• 保护会员隐私信息</text>
            <text class="item">• 确保提供信息真实准确</text>
            <text class="item">• 妥善保管账号密码</text>
          </view>
        </view>

        <view class="paragraph">
          <view class="subtitle">3. 费用说明</view>
          <text class="text">服务费用包括：</text>
          <view class="list">
            <text class="item">• 基础服务费</text>
            <text class="item">• 增值服务费</text>
          </view>
        </view>

        <view class="paragraph">
          <view class="subtitle">4. 免责声明</view>
          <text class="text">在以下情况下，平台不承担责任：</text>
          <view class="list">
            <text class="item">• 因不可抗力导致的服务中断</text>
            <text class="item">• 用户操作不当造成的损失</text>
            <text class="item">• 第三方服务引起的问题</text>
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

.agreement-content {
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