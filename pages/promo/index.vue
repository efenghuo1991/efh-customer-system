<template>
    <view class="promo-container">

        <view v-if="!isPromoter" class="apply-form">
            <view v-if="hasApplication" class="application-alert">
                {{ '您已有推广申请记录，请耐心等待审核' }}
            </view>
            <view v-else>
                <view class="form-title">申请成为推广员</view>
                <uni-forms ref="form" :rules="formRules" :modelValue="applyForm">
                    <uni-forms-item required label="姓名" name="name">
                        <uni-easyinput v-model="applyForm.name" placeholder="请输入真实姓名" />
                    </uni-forms-item>
                    <uni-forms-item required label="手机号" name="phone">
                        <uni-easyinput v-model="applyForm.phone" placeholder="请输入手机号" />
                    </uni-forms-item>
                    <uni-forms-item required label="计划推广方式" name="promotionMethod">
                        <uni-data-select v-model="applyForm.promotionMethod"
                            :localdata="[{ value: '1', text: '线上推广' }, { value: '2', text: '线下推广' }, { value: '3', text: '其他方式' }]"
                            placeholder="请选择推广方式" />
                    </uni-forms-item>
                    <!-- 在现有表单中添加以下字段 -->
                    <uni-forms-item required label="推广地区" name="promotionArea">
                        <uni-data-picker v-model="applyForm.area" placeholder="请选择省市区" :localdata="areaData"
                            popup-title="请选择地区" :step-searh="true" />
                    </uni-forms-item>
                    <uni-forms-item label="推广经验">
                        <uni-easyinput type="textarea" v-model="applyForm.experience" placeholder="请简要描述您的推广经验" />
                    </uni-forms-item>
                    <button type="primary" @click="submitApply">提交申请</button>
                </uni-forms>
            </view>
        </view>

        <!-- 非推广员提示 -->
        <view v-else class="promoter-tip">
            <!-- 非推广员提示 -->
            <!-- <view v-if="!this.promoter" class="promoter-tip">
                <text>您还不是推广员</text>
                <button open-type="getPhoneNumber" @getphonenumber="getPhoneNumber">成为推广员</button>

            </view> -->
            <view>
                <view class="discount-setting">
                    <view class="discount-control">
                        <button @click="toggleDiscountSetting" class="discount-btn">
                            {{ showDiscountSetting ? '收起' : '查看专属优惠码' }}
                        </button>
                        <text class="discount-display">
                            (当前优惠比例：<text class="highlight">{{ discountRate }}%</text>)
                        </text>
                    </view>

                    <view class="qr-content" v-if="showDiscountSetting">
                        <view class="discount-setting-detail">
                            <view class="discount-tip">
                                <text>专属优惠码让用户扫码认证会员后可享受优惠</text>
                                <text>您设置的优惠比例将从您的佣金中扣除</text>
                            </view>
                            <text>设置优惠比例：</text>
                            <uni-number-box v-model="discountRate" :min="0"
                                :max="promoter?.totalCommissionRate * 100" />
                            <text>%</text>
                            <!-- 新增佣金试算 -->
                            <view class="commission-preview">
                                <text>佣金试算：</text>
                                <text>365元 × ({{ promoter?.totalCommissionRate * 100 }}% - {{ discountRate }}%) =
                                </text>
                                <text class="highlight">¥{{ (365 * (promoter?.totalCommissionRate -
                                    discountRate / 100)).toFixed(2) }}</text>
                            </view>
                        </view>
                        <button @click="generatePromoCode" class="generate-btn">生成会员优惠码</button>
                    </view>
                    <!-- 添加推广码弹层 -->
                    <uni-popup ref="promoPopup" type="center">
                        <view class="qr-popup">
                            <view class="qr-header">
                                <text class="title">我的专属优惠码（一天有效期）</text>
                                <text class="close" @click="closePromoPopup">×</text>
                            </view>
                            <view class="qr-content">
                                <image v-if="promoCode" :src="promoCodeUrl" mode="aspectFit" class="qr-image"></image>

                                <button @click="savePromoCode">保存优惠码</button>
                            </view>
                        </view>
                    </uni-popup>
                </view>
                <!-- 佣金信息 -->
                <view class="commission-info">
                    <view class="commission-item">
                        <text>佣金比例</text>
                        <text class="highlight">{{ promoter?.commissionRate * 100 }}%
                            <text v-if="promoter?.campaignBonusRate > 0" class="bonus-rate">
                                (活动+{{ promoter?.campaignBonusRate * 100 }}%)
                            </text>
                        </text>
                    </view>
                    <view class="commission-item">
                        <text>总佣金比例</text>
                        <text class="highlight">{{ promoter?.totalCommissionRate * 100
                            }}%</text>
                    </view>
                    <view class="commission-item">
                        <text>累计佣金</text>
                        <text class="highlight">¥{{ promoter?.totalCommission ?? 0 }}</text>
                    </view>
                </view>
                <!-- Tab切换 -->
                <view class="tab-container">
                    <view v-for="tab in tabs" :key="tab.key" class="tab-item"
                        :class="{ active: currentTab === tab.key }" @click="switchTab(tab.key)">
                        {{ tab.name }}
                    </view>
                </view>

                <!-- 统计数据 -->
                <!-- <view class="stats-card">
                    <view class="stats-item">
                        <text class="label">推广用户数</text>
                        <text class="value">{{ currentStats?.userCount ?? 0 }}</text>
                    </view>
                    <view class="stats-item">
                        <text class="label">结算佣金</text>
                        <text class="value">¥{{ currentStats?.commission ?? 0 }}</text>
                    </view>
                </view> -->
                <!-- 记录列表 -->
                <view class="record-list">
                    <view class="record-header">
                        <text>用户名称</text>
                        <text>推广时间</text>
                        <text>认证等级</text>
                        <text>认证时间</text>
                    </view>
                    <view v-for="record in records" :key="record.id" class="record-item">
                        <text>{{ record.user?.name }}</text>
                        <text>{{ formatTime(record.createdAt) }}</text>
                        <text>{{ record.isValid ? record.certificationLevel : '未认证' }}</text>
                        <text>{{ record.certificationTime }}</text>
                    </view>
                    <!-- 记录列表下方 -->
                    <view class="loading-more" v-if="loadingMore">
                        <text>加载中...</text>
                    </view>
                    <view class="no-more" v-if="noMoreData">
                        <text>没有更多数据了</text>
                    </view>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
import api from "@/api"
import { formatTime } from "@/utils/helper"
import areaData from "@/static/areaData.json"

export default {
    data() {
        return {
            commissionRate: 0,
            totalCommission: 0,
            showPhoneBtn: false,
            isPromoter: false,
            promoCode: '',
            promoCodeUrl: '',
            loading: false,
            userInfo: null,
            promoter: null,
            showDiscountSetting: false,
            discountRate: 0, // 默认0%优惠
            currentTab: 'today',
            tabs: [
                { key: 'today', name: '今日' },
                { key: 'yesterday', name: '昨日' },
                { key: 'thisMonth', name: '本月' },
                { key: 'lastMonth', name: '上月' }
            ],
            stats: {
                today: { userCount: 0, commission: 0 },
                yesterday: { userCount: 0, commission: 0 },
                thisMonth: { userCount: 0, commission: 0 },
                lastMonth: { userCount: 0, commission: 0 }
            },
            records: null,
            pageSize: 10,
            currentPage: 1,
            total: 0,
            loadingMore: false,
            noMoreData: false,
            shareConfig: {
                shareTitle: '推荐您使用XX卡包，让会员管理更简单', // 分享标题
                shareImage: '/static/images/share.jpg', // 分享图片路径
            },
            hasApplication: false,
            areaData: areaData,
            applyForm: {
                name: '',
                phone: '',
                area: '',
                promotionMethod: '',
                experience: '',
            },
            formRules: {
                name: {
                    rules: [
                        {
                            required: true,
                            errorMessage: '请输入姓名',
                        }
                    ]
                },
                phone: {
                    rules: [
                        {
                            required: true,
                            errorMessage: '请输入手机号',
                        },
                        {
                            pattern: /^1[3-9]\d{9}$/,
                            errorMessage: '手机号格式不正确',
                        }
                    ]
                },
                promotionMethod: {
                    rules: [
                        {
                            required: true,
                            errorMessage: '请选择推广方式',
                        }
                    ]
                },
                area: {
                    rules: [
                        {
                            required: true,
                            errorMessage: '请选择推广地区',
                        }
                    ]
                }
            }
        }
    },
    watch: {
        discountRate(newVal) {
            uni.setStorageSync('discountRate', newVal);
        }
    },
    async onLoad() {
        try {
            // 检查推广员状态
            this.userInfo = await api.user.info()
            this.isPromoter = await this.userInfo.isPromoter
            if (!this.isPromoter) {
                // 检查是否有申请记录
                const promoterApplication = await api.promo.getPromoterApplication()
                if (promoterApplication) {
                    this.hasApplication = true
                }
                return;
            }
            this.promoter = await api.promo.promoter()
            if (this.promoter) {
                const savedRate = uni.getStorageSync('discountRate');
                if (Number(savedRate) <= this.promoter.totalCommissionRate * 100) {
                    this.discountRate = Number(savedRate);
                } else {
                    this.discountRate = 0;
                }
                this.loadPromoRecords()
            }
        } catch (error) {
            console.error('获取推广员状态失败:', error)
        }
    },
    onReachBottom() {
        if (!this.noMoreData) {
            this.loadPromoRecords();
        }
    },
    onShareAppMessage() {
        const currentPath = '/pages/index/index?scene=promo_' + this.promoCode
        console.log('分享路径:', currentPath)
        return {
            title: this.shareConfig?.shareTitle || '分享页面',
            path: currentPath,
            imageUrl: this.shareConfig?.shareImage
        }
    },
    methods: {
        formatTime,
        toggleDiscountSetting() {
            this.showDiscountSetting = !this.showDiscountSetting;
        },
        async generatePromoCode() {
            const qrRes = await api.promo.generateCode({
                discount: (this.discountRate / 100).toFixed(2),
                path: 'pages/user/membership'
            });

            this.promoCode = qrRes.promoCode;
            this.promoCodeUrl = qrRes.promoCodeUrl;

            this.$refs.promoPopup.open();
        },
        async submitApply() {
            try {
                await this.$refs.form.validate()
                const formData = { ...this.applyForm };
                console.log('提交的表单数据:', formData)
                const res = await api.promo.apply(formData)
                uni.showToast({
                    title: '申请提交成功',
                    success: () => {
                        setTimeout(() => {
                            uni.reLaunch({ url: '/pages/promo/index' })
                        }, 1500)
                    }
                })

            } catch (error) {
                console.error('申请提交失败:', error)
            }
        },
        // onShareTimeline() {
        //     return {
        //         title: this.shareConfig?.shareTitle || '分享页面',
        //         query: "",
        //         imageUrl: this.shareConfig?.shareImage,
        //         path: currentPage,
        //     }
        // },
        switchTab(tab) {
            this.currentTab = tab
            this.currentPage = 1
            this.noMoreData = false
            this.records = null
            this.loadPromoRecords()
        },
        async loadData() {
            // 从API加载数据
            const res = await api.promo.getStats(this.currentTab)
            this.stats[this.currentTab] = res.stats
            this.records = res.records
        },
        async loadPromoRecords() {
            if (this.loadingMore) return;
            this.loadingMore = true;

            try {
                console.log('加载推广记录:', this.currentPage, this.pageSize, this.currentTab); // 调试日志
                const res = await api.promo.getRecords({
                    page: this.currentPage,
                    pageSize: this.pageSize,
                    date: this.currentTab
                });

                this.records = this.records ? [...this.records, ...res.records] : res.records;
                this.total = res.total;
                this.noMoreData = this.records.length >= this.total;
                this.currentPage++;
            } finally {
                this.loadingMore = false;
            }
        },
        savePromoCode() {
            uni.downloadFile({
                url: this.promoCodeUrl,
                success: (res) => {
                    if (res.statusCode === 200) {
                        uni.saveImageToPhotosAlbum({
                            filePath: res.tempFilePath,
                            success: () => {
                                uni.showToast({ title: '保存成功' });
                            },
                            fail: (err) => {
                                console.error('保存图片失败:', err);
                                uni.showToast({
                                    title: '保存失败',
                                    icon: 'none'
                                });
                            }
                        });
                    }
                }
            });
        },
        closePromoPopup() {
            this.$refs.promoPopup.close()
        },
        async applyPromoter() {
            console.log('开始申请推广员'); // 调试日志
            try {
                await api.promo.apply();
                this.promoter = await api.promo.promoter();
                uni.showToast({ title: '申请成功' });
            } catch (error) {
                console.error('申请推广员失败:', error);
                uni.showToast({
                    title: '申请失败: ' + (error.message || '未知错误'),
                    icon: 'none'
                });
            }
        },
        checkPhoneAndApply() {
            // 确保这个方法是通过@click等用户交互事件调用的
            if (!this.userInfo.phone) {
                this.showPhoneModal();
            } else {
                this.applyPromoter();
            }
        },
        showPhoneModal() {
            const aaarefs = this.$refs
            uni.showModal({
                title: '提示',
                content: '需要获取您的手机号才能申请成为推广员',
                confirmText: '获取',
                success: (res) => {
                    if (res.confirm) {
                        debugger
                        if (aaarefs.phoneBtn) {
                            // For WeChat Mini Programs
                            if (typeof aaarefs.phoneBtn.$mp === 'object') {
                                aaarefs.phoneBtn.$el.click();
                            } else {
                                // Fallback for other platforms
                                aaarefs.phoneBtn.click();
                            }
                        }


                    }
                },
                fail: (err) => {
                    console.error('showModal调用失败:', err);
                    uni.showToast({ title: '操作失败，请重试', icon: 'none' });
                }
            });
        },

        // async getPhoneNumber(e) {
        //     try {
        //         const { code } = e.detail;
        //         if (code) {
        //             const phoneInfo = await api.user.getPhoneNumber({
        //                 code: e.detail.code
        //             })
        //             this.userInfo = await api.user.info();
        //             uni.showToast({ title: '手机号获取成功' });
        //             this.applyPromoter(); // 重新尝试申请
        //         }
        //     } catch (error) {
        //         console.error('获取手机号失败:', error);
        //         uni.showToast({ title: '获取手机号失败', icon: 'none' });
        //     }
        // },
    }
}
</script>

<style scoped>
.promo-container {
    padding: 20rpx;
    background: #f5f5f5;
}

.tab-container {
    display: flex;
    background: #fff;
    padding: 20rpx;
    margin-bottom: 20rpx;
    border-radius: 8rpx;
}

.tab-item {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    font-size: 28rpx;
    color: #666;
    position: relative;
}

.tab-item.active {
    color: #07C160;
    font-weight: bold;
}

.tab-item.active:after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 40rpx;
    height: 4rpx;
    background: #07C160;
    border-radius: 2rpx;
}

.stats-card {
    background: #fff;
    padding: 30rpx;
    margin-bottom: 20rpx;
    border-radius: 8rpx;
    display: flex;
    justify-content: space-around;
}

.stats-item {
    text-align: center;
}

.stats-item .label {
    font-size: 24rpx;
    color: #999;
    margin-bottom: 10rpx;
    display: block;
}

.stats-item .value {
    font-size: 36rpx;
    color: #333;
    font-weight: bold;
}

.record-list {
    background: #fff;
    border-radius: 8rpx;
    padding: 20rpx;
}

.record-header {
    display: flex;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #eee;
}

.record-header text {
    flex: 1;
    text-align: center;
    font-size: 24rpx;
    color: #999;
}

.record-item {
    display: flex;
    padding: 30rpx 0;
    border-bottom: 1rpx solid #eee;
}

.record-item text {
    flex: 1;
    text-align: center;
    font-size: 28rpx;
    color: #333;
}

.record-item .commission {
    color: #07C160;
    font-weight: bold;
}

.qr-popup {
    background: #ffffff;
    border-radius: 12rpx;
    width: 600rpx;
    padding: 30rpx;
}

.qr-header {
    display: flex;
    justify-content: space-between;
    padding: 20rpx;
    background-color: #f8f8f8;
    margin-bottom: 20rpx;
    border-radius: 10rpx;
}

.commission-info {
    display: flex;
    justify-content: space-around;
    padding: 20rpx 0;
    margin: 20rpx 0;
    background: linear-gradient(135deg, #f5faf7 0%, #c3e2d1 100%);
    border-radius: 16rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.commission-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16rpx 32rpx;
    border-radius: 12rpx;
    background-color: rgba(255, 255, 255, 0.7);
}

.commission-item text:first-child {
    font-size: 28rpx;
    margin-bottom: 8rpx;
}

.highlight {
    color: #07C160;
    font-weight: bold;
    font-size: 36rpx;
}

.qr-content {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.qr-image {
    width: 280rpx;
    height: 280rpx;
    margin: 20rpx 0;
}

.loading-more,
.no-more {
    text-align: center;
    padding: 20rpx 0;
    color: #999;
    font-size: 28rpx;
}

.apply-form {
    padding: 20rpx;
    background: #fff;
    border-radius: 8rpx;
    margin-bottom: 20rpx;
}

.form-title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 30rpx;
    text-align: center;
}

.application-alert {
    padding: 15px;
    background-color: #f8f9fa;
    border-left: 4px solid #ffc107;
    margin-bottom: 20px;
    color: #856404;
}

.qr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 24px;
    background: #ffffff;
    color: #07C160;
    border-radius: 12px 12px 0 0;
    box-shadow: 0 2px 8px rgba(45, 127, 249, 0.1);
    border-bottom: 1px solid #f0f6ff;
}

.qr-header .title {
    font-size: 17px;
    font-weight: 600;
    color: #333;
}

.qr-header .close {
    font-size: 22px;
    color: #999;
    cursor: pointer;
    transition: color 0.2s;
}

.qr-header .close:hover {
    color: #07C160;
}

.discount-btn {
    color: #07C160;
    font-size: 14px;
    padding: 4px 8px;
    border-radius: 4px;
    background: rgba(45, 249, 130, 0.1);
    transition: all 0.2s;
}

.discount-btn:hover {
    background: rgba(45, 249, 130, 0.1);
}

.discount-setting {
    display: flex;
    align-items: center;
    margin: 15px 0;
    flex-wrap: wrap;
    background: #fff;
    padding: 15px;
    border-radius: 8px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

.discount-setting-detail {
    display: flex;
    flex-wrap: wrap;
}

.discount-tip {
    width: 100%;

    margin-bottom: 12px;
    padding: 8px 0;
    border-bottom: 1px dashed #eee;
}

.discount-tip text {
    display: block;
    font-size: 13px;
    color: #666;
    line-height: 1.6;
}

.discount-setting text {
    margin: 0 5px;
    font-size: 14px;
}

.generate-btn {
    margin-top: 15px;
    background: linear-gradient(135deg, #55b986, #07C160);
    color: white;
    border: none;
    border-radius: 25px;
    padding: 10px 20px;
    font-size: 15px;
    box-shadow: 0 4px 8px rgba(45, 127, 249, 0.2);
}

.commission-preview {
    margin-top: 15px;
    padding: 12px;
    background: #f8faff;
    border-radius: 8px;
    font-size: 14px;
    color: #666;
}

.commission-preview .highlight {
    color: #07C160;
    font-weight: bold;
}

.discount-control {
    display: flex;
    align-items: center;
    gap: 10px;
}

.discount-display {
    font-size: 14px;
    color: #666;
}

.bonus-rate {
    color: #ff9900;
    font-weight: bold;
}
</style>