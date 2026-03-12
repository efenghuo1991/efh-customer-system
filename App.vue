<template></template>
<script>
import api from "@/api";

export default {
  components: {},
  data() {
    return {
      loginPromise: null,
    };
  },
  onLoad(options) {
  },
  onLaunch() {
    // 初始化登录状态
    this.loginPromise = Promise.resolve();
    // 检查更新
    // #ifdef MP-WEIXIN
    const updateManager = uni.getUpdateManager();
    updateManager.onCheckForUpdate(function (res) {
      if (res.hasUpdate) {
        updateManager.onUpdateReady(function () {
          uni.showModal({
            title: "更新提示",
            content: "新版本已经准备好，是否重启应用？",
            success: function (res) {
              if (res.confirm) {
                updateManager.applyUpdate();
              }
            },
          });
        });
      }
    });
    // #endif
  },
  onShow: function () {
    console.log("App Show");
  },
  onHide: function () {
    console.log("App Hide");
  },
  methods: {
  }
};
</script>

<style lang="scss">
@import "@/uni.scss";

/*每个页面公共css */
/* uni-icons 图标 */
/* 全局样式 */
page {
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Segoe UI,
    Arial, Roboto, "PingFang SC", "miui", "Hiragino Sans GB", "Microsoft Yahei",
    sans-serif;
  background-color: #f8f8f8;
}

/* 通用容器样式 */
.container {
  padding: 20rpx;
}


/* 通用容器样式 */
.container-full {
  background-color: #f8f8f8;
}

/* 卡片样式 */
.card {
  background: #ffffff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

/* 主要文字颜色 */
.text-primary {
  color: #333333;
}

/* 次要文字颜色 */
.text-secondary {
  color: #666666;
}

/* 描述文字颜色 */
.text-desc {
  color: #999999;
}

/* 主题色（绿色）*/
.theme-color {
  color: $theme-color;
}

/* 主题背景色 */
.theme-bg {
  background-color: $theme-color;
}

/* 主题按钮 */
.theme-btn {
  background-color: $theme-color;
  color: #fff;
}

/* 通用flex布局 */
.flex {
  display: flex;
}

.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 图标尺寸 */
.icon {
  width: 48rpx;
  height: 48rpx;
}

uni-icons {
  color: $theme-color !important;
}

/* 主按钮 */
uni-button[type="primary"] {
  background-color: $theme-color !important;
  border-color: $theme-color !important;
}

/* 默认按钮 */
uni-button[type="default"] {
  background-color: #fff !important;
  border-color: #ddd !important;
  color: #333 !important;
}

/* 警告按钮 */
uni-button[type="warn"] {
  background-color: #ff5a5f !important;
  border-color: #ff5a5f !important;
}

/* 禁用按钮 */
uni-button[disabled] {
  opacity: 0.6 !important;
}

uni-view.is-focused {
  border-color: $theme-color !important;
}

/* uni-text 默认边框颜色 */
uni-text {
  border-color: $theme-color !important;
}

/* uniui-clear 跟随主题 */
.uniui-clear {
  color: $theme-color !important;
}
</style>
