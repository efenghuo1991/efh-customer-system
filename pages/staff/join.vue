<template>
    <view class="container">
        <view class="header">
            <view class="store-card">
                <view class="store-name">{{ store.name }}</view>
                <view class="store-owner">店主：{{ store.owner?.name }}</view>
                <view class="store-address">{{ store.address }}</view>
            </view>
        </view>

        <view class="main-content">
            <view class="section-title">您的信息</view>
            <view class="user-info-card">
                <view class="avatar-section">
                    <button class="avatar-wrapper" open-type="chooseAvatar" @chooseavatar="onChooseAvatar"
                        :class="{ 'has-avatar': userInfo.avatarUrl }">
                        <image v-if="userInfo.avatarUrl" class="avatar" :src="userInfo.avatarUrl" mode="aspectFill">
                        </image>
                        <uni-icons v-else type="person" size="40" color="#CCCCCC"></uni-icons>
                    </button>
                </view>
                <view class="info-section">
                    <view class="info-item">
                        <input class="input" type="text" v-model="userInfo.name" placeholder="请输入姓名" />
                        <uni-icons type="person-filled" class="info-icon" size="20" color="#666"></uni-icons>
                    </view>
                    <view class="info-item">
                        <button class="button" open-type="getPhoneNumber" @getphonenumber="getPhoneNumber">
                            <view class="input-wrapper">
                                <input class="input" type="text" disabled v-model="userInfo.phone"
                                    placeholder="点击获取手机号" />
                                <uni-icons type="phone-filled" class="info-icon" size="20" color="#666"></uni-icons>
                            </view>
                        </button>
                    </view>
                </view>
            </view>
            <button class="submit-btn" :loading="loading" @click="handleJoin">
                确认加入
            </button>
        </view>
    </view>
</template>

<style lang="scss" scoped>
@import '@/uni.scss';

.container {
    min-height: 100vh;
    background: #f7f8fa;
    display: flex;
    flex-direction: column;
}

.header {
    background: $theme-color;
    padding: 40rpx 30rpx 60rpx;
    position: relative;
}

.store-card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-top: 20rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.store-name {
    font-size: 36rpx;
    font-weight: bold;
    color: $theme-color;
    margin-bottom: 16rpx;
}

.store-owner {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 8rpx;
}

.store-address {
    font-size: 24rpx;
    color: #999;
}

.main-content {
    margin-top: -20rpx;
    background: #ffffff;
    border-radius: 24rpx 24rpx 0 0;
    padding: 40rpx 30rpx;
    flex: 1;
}

.section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 40rpx;
}

.user-info-card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 30rpx;
    display: flex;
    align-items: center;
    box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.avatar-section {
    margin-right: 30rpx;
}

.avatar-wrapper {
    padding: 0;
    width: auto;
    background: none;
    border: none;
    line-height: 1;

    &::after {
        border: none;
    }
}

.avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: #07c160;
    display: flex;
    align-items: center;
    justify-content: center;
}

.info-section {
    flex: 1;
}

.info-item {
    display: flex;
    align-items: center;
    margin-bottom: 12rpx;
    font-size: 28rpx;
    color: #666;
    border: 4rpx solid #d0d0d0;
    border-radius: 8rpx;
    line-height: normal;

    .input {
        flex: 1;
        align-items: center;
        padding: 0 20rpx;
        height: 88rpx;
        border: none;
        outline: none;
        font-size: 28rpx;
        color: #333;
        font-weight: 500;
    }

    .info-icon {
        padding: 0 20rpx;
    }

    .button {
        text-align: left;
        background: none;
        width: 100%;
        height: auto;
        margin: 0;
        padding: 0;
        line-height: normal;
        border: none;

        &::after {
            border: none;
        }

        .input-wrapper {
            display: flex;
            color: $theme-color !important;
            align-items: center;
            width: 100%;
            background-color: #fff;
        }

    }
}

.get-phone-btn {
    background: none;
    font-size: 28rpx;
    color: $theme-color;
    padding: 0;
    text-align: left;
    line-height: 1.5;

    &::after {
        border: none;
    }
}

.wechat-btn {
    background: #07c160;
    color: #fff;
    border-radius: 12rpx;
    font-size: 28rpx;
    padding: 24rpx 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
}

.footer {
    padding: 30rpx;
    background: #fff;
}

.submit-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    background: $theme-color;
    color: #fff;
    font-size: 32rpx;
    font-weight: bold;
    border-radius: 44rpx;
    transition: opacity 0.3s ease;

    &[loading] {
        opacity: 0.7;
    }
}
</style>

<script>
import api from '@/api'
export default {
    data() {
        return {
            store: {},
            userInfo: {
                name: '',
                phone: '',
                avatarUrl: ''
            },
            loading: false,
            storeId: ''
        }
    },

    onLoad(options) {
        // 从小程序码的 scene 参数中获取门店ID
        const scene = decodeURIComponent(options.scene || '')
        this.storeId = scene.replace('store_', '')
        this.loadData()
    },

    methods: {
        // 微信小程序选择头像
        async onChooseAvatar(e) {
            try {
                const { avatarUrl } = e.detail;
                const newAvatarUrl = await api.user.updateAvatar({ avatarUrl });
                this.userInfo.avatarUrl = newAvatarUrl;
                uni.showToast({
                    title: "头像更新成功",
                    icon: "success",
                });
            } catch (error) {
                console.error("更新头像失败:", error);
                uni.showToast({
                    title: "更新失败",
                    icon: "none",
                });
            }
        },

        async loadData() {
            try {
                // 并行加载数据
                const [storeInfo, userInfo] = await Promise.all([
                    api.store.getInfo({ storeId: this.storeId }),
                    api.user.info()
                ])
                this.store = storeInfo
                this.userInfo = userInfo
                // 检查是否已加入该门店
                const data = await api.staff.check({
                    storeId: this.storeId
                })

                if (data) {
                    var msg = '您已是该门店员工'
                    if (data.status === 'Pending') {
                        msg = '您的加入申请正在审核中'
                    } else if (data.status === 'Inactive') {
                        msg = '您的加入申请已被拒绝'
                    }
                    uni.showToast({
                        title: msg,
                        icon: 'none'
                    })
                    // 延迟跳转到首页
                    setTimeout(() => {
                        uni.reLaunch({
                            url: '/pages/index/index'
                        })
                    }, 1500)
                }
            } catch (error) {
                console.error('加载数据失败:', error)
                uni.showToast({
                    title: '加载失败',
                    icon: 'none'
                })
            }
        },

        async handleJoin() {
            if (!this.userInfo.name?.trim()) {
                uni.showToast({
                    title: '请输入姓名',
                    icon: 'none'
                })
                return
            }
            if (!this.userInfo.phone || !/^1\d{10}$/.test(this.userInfo.phone)) {
                uni.showToast({
                    title: '请输入正确的手机号',
                    icon: 'none'
                })
                return
            }

            try {
                this.loading = true
                await api.staff.join({
                    storeId: this.storeId,
                    name: this.userInfo.name.trim(),
                    phone: this.userInfo.phone
                })

                uni.showToast({
                    title: '加入成功',
                    icon: 'success'
                })

                // 延迟关闭页面
                setTimeout(() => {
                    uni.reLaunch({
                        url: '/pages/index/index'
                    })
                }, 1500)
            } catch (error) {
                console.error('加入失败:', error)
                uni.showToast({
                    title: error.message || '加入失败',
                    icon: 'none'
                })
            } finally {
                this.loading = false
            }
        },

        async getPhoneNumber(e) {
            try {
                if (e.detail.errMsg !== 'getPhoneNumber:ok') {
                    throw new Error(e.detail.errMsg)
                }

                const phoneInfo = await api.user.getPhoneNumber({
                    code: e.detail.code
                })
                this.userInfo.phone = phoneInfo.phoneNumber.toString()
                uni.showToast({
                    title: '获取成功',
                    icon: 'success'
                })
            } catch (error) {
                console.error('获取手机号失败:', error)
                uni.showToast({
                    title: error.message || '获取手机号失败',
                    icon: 'none'
                })
            }
        }
    }
}
</script>