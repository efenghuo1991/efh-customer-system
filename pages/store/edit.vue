<template>
  <view class="container">
    <!-- 表单内容 -->
    <view class="form-card card">
      <uni-forms ref="form" :modelValue="formData" :rules="rules">
        <uni-forms-item label="门店名称" required name="name">
          <uni-easyinput v-model="formData.name" placeholder="请输入门店名称" />
        </uni-forms-item>

        <uni-forms-item label="门店电话" required name="phone">
          <uni-easyinput v-model="formData.phone" placeholder="请输入门店电话" />
        </uni-forms-item>

        <uni-forms-item label="门店地址" name="address">
          <view @click="openAddressSelector">
            <uni-easyinput v-model="formData.address" placeholder="请选择门店地址" disabled style="pointer-events: none;" />
          </view>
        </uni-forms-item>

        <uni-forms-item label="门店简介" name="description">
          <uni-easyinput v-model="formData.description" type="textarea" placeholder="请输入门店简介" />
        </uni-forms-item>
        <!-- Logo上传 -->
        <uni-forms-item label="门店Logo" name="logo">
          <view class="logo-uploader" @click="chooseImage">
            <image v-if="formData.logo" :src="formData.logo" mode="aspectFit" class="logo-image"></image>
            <view v-else class="upload-placeholder">
              <uni-icons type="camera-filled" size="24" color="#999"></uni-icons>
              <text class="upload-text">上传Logo</text>
            </view>
          </view>
        </uni-forms-item>
      </uni-forms>
    </view>

    <!-- 提交按钮 -->
    <view class="submit-btn">
      <button type="primary" @click="handleSubmit" :loading="submitting">
        {{ isAdd ? "添加" : "保存" }}
      </button>
    </view>
  </view>
</template>

<style>
.container {
  padding: 20rpx;
  min-height: 100vh;
  background-color: #f5f5f5;
}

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

.form-card {
  padding: 30rpx;
}

.submit-btn {
  padding: 30rpx;
  margin-top: 20rpx;
}

.submit-btn button {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 32rpx;
  background-color: #07c160;
  border-radius: 44rpx;
}

.loading-content {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60rpx 0;
}

.logo-uploader {
  width: 160rpx;
  height: 160rpx;
  border: 2rpx dashed #ddd;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f8f8f8;
}

.logo-image {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.upload-text {
  font-size: 24rpx;
  color: #999;
}
</style>

<script>
import api from "@/api";

export default {
  data() {
    return {
      loading: true,
      submitting: false,
      isAdd: false,
      storeId: "",
      logoFile: null, // 保存选择的图片文件
      formData: {
        name: "",
        phone: "",
        address: "",
        description: "",
        logo: "", // 添加logo字段
      },
      rules: {
        name: {
          rules: [{ required: true, errorMessage: "请输入门店名称" }],
        },
        ownerName: {
          rules: [{ required: true, errorMessage: "请输入店主姓名" }],
        },
        phone: {
          rules: [
            { required: true, errorMessage: "请输入门店电话" },
            {
              pattern: /^(1\d{10}|0\d{2,3}-\d{7,8}|0\d{10,11})$/,
              errorMessage: "请输入正确的手机号或固定电话"
            },
          ],
        },
      },
    };
  },
  onLoad(options) {
    // 如果没有传入id，则为添加模式
    this.isAdd = !options.id;
    if (this.isAdd) {
      uni.setNavigationBarTitle({
        title: "添加门店",
      });
    } else {
      this.storeId = options.id;
      uni.setNavigationBarTitle({
        title: "编辑门店",
      });
      this.loadStoreInfo();
    }
  },
  methods: {
    async loadStoreInfo() {
      try {
        this.loading = true;
        const info = await api.store.getInfo({
          storeId: this.storeId,
        });
        if (info) {
          this.formData = {
            ...info,
            ownerName: info.owner?.name,
            ownerPhone: info.owner?.phone,
          };
        }
      } catch (error) {
        console.error("获取门店信息失败:", error);
        uni.showToast({
          title: "获取门店信息失败",
          icon: "none",
        });
        // 加载失败时返回上一页
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
      } finally {
        this.loading = false;
      }
    },
    // 选择图片
    async chooseImage() {
      try {
        const { tempFiles } = await uni.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          sourceType: ["album", "camera"],
        });

        const tempFile = tempFiles[0];
        this.logoFile = tempFile;
        // 读取图片为base64
        const base64 = await new Promise((resolve, reject) => {
          uni.getFileSystemManager().readFile({
            filePath: tempFile.path,
            encoding: "base64",
            success: (res) => {
              resolve("data:image/png;base64," + res.data);
            },
            fail: (err) => {
              reject(err);
            },
          });
        });

        // 预览显示base64图片
        this.formData.logo = base64;
      } catch (error) {
        console.error("选择图片失败:", error);
        uni.showToast({
          title: "选择图片失败",
          icon: "none",
        });
      }
    },
    openAddressSelector() {
      // 检查是否已获得位置权限
      uni.authorize({
        scope: "scope.userLocation",
        success: (res) => {
          uni.chooseLocation({
            success: (res) => {
              console.log("选择的地址:", res);
              this.formData.address = res.address;
            },
            fail: (err) => {
              console.error("地址选择失败:", err);
            },
          });
        },
      });
    },
    async handleSubmit() {
      if (this.submitting) return;

      try {
        await this.$refs.form.validate();

        this.submitting = true;
        const formData = { ...this.formData };

        // 如果有选择新的logo文件，添加到表单数据中
        if (this.logoFile) {
          formData.logoFile = this.logoFile;
        }

        if (this.isAdd) {
          await api.store.create(formData);
        } else {
          await api.store.updateInfo({
            ...formData,
            storeId: this.storeId,
          });
        }

        if (typeof uni.$emit === 'function') {
          uni.$emit('store-updated')
        }
        uni.showToast({
          title: this.isAdd ? "添加成功" : "保存成功",
          icon: "success",
        });

        setTimeout(() => {
          // 返回上一页并刷新数据
          const pages = getCurrentPages();
          const prevPage = pages[pages.length - 2];
          if (prevPage && prevPage.$vm.loadStoreList) {
            prevPage.$vm.loadStoreList();
          }
          uni.navigateBack();
        }, 1500);
      } catch (error) {
        console.error("保存门店信息失败:", error);
        if (error.errorMessage) {
          // 表单验证错误
          uni.showToast({
            title: error.errorMessage,
            icon: "none",
          });
        } else {
          // API 错误
          uni.showToast({
            title: this.isAdd ? "添加失败" : "保存失败",
            icon: "none",
          });
        }
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>
