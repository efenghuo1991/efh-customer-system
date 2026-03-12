import api from '@/api'
import storeMixin from '@/mixins/store'

export default {
    mixins: [storeMixin],
    
    data() {
        return {
            searchKeyword: '',
            memberInfo: null,
            memberList: [],
            amount: '',
            remark: '',
            loading: false,
            memberId: '',
            memberCards: [],
            currentCard: null
        }
    },

    beforeCreate() {
        // 在组件实例初始化之前检查store
        if (!this.currentStore) {
            uni.redirectTo({
                url: '/pages/store/select'
            })
            return
        }
    },

    onLoad(options) {
        // 确保在页面加载时再次检查store
        if (!this.currentStore) {
            uni.redirectTo({
                url: '/pages/store/select'
            })
            return
        }

        if (options.id) {
            this.memberId = options.id
            this.$nextTick(() => {
                this.loadMemberInfo()
            })
        }
    },

    onReady() {
        try {
            const eventChannel = this.getOpenerEventChannel()
            eventChannel.on('setMemberInfo', async (data) => {
                this.memberInfo = data
                this.memberId = data.id
                await this.loadMemberCards()
            })
        } catch (error) {
            console.log('无事件通道')
        }
    },

    methods: {
        async loadMemberInfo() {
            try {
                if (!this.currentStore) {
                    throw new Error('请先选择门店')
                }
                const member = await api.member.detail({
                    storeId: this.currentStore.id,
                    memberId: this.memberId
                })
                this.memberInfo = member
                await this.loadMemberCards()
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

        data() {
            return {
                searchKeyword: '',
                memberInfo: null,
                memberList: [], // 确保初始化为空数组
                amount: '',
                remark: '',
                loading: false,
                memberId: '',
                memberCards: [], // 确保初始化为空数组
                currentCard: null,
                initialized: false // 添加初始化标志
            }
        },
    },

    created() {
        // 初始化检查
        this.initialized = true
        if (!this.currentStore) {
            uni.redirectTo({
                url: '/pages/store/select'
            })
        }
    },

    methods: {
        async searchMember() {
            try {
                if (!this.initialized) return // 添加初始化检查
                if (!this.searchKeyword) {
                    uni.showToast({
                        title: '请输入会员手机号',
                        icon: 'none'
                    })
                    return
                }

                if (!this.currentStore) {
                    uni.showToast({
                        title: '请先选择门店',
                        icon: 'none'
                    })
                    return
                }

                const members = await api.member.search({
                    storeId: this.currentStore.id,
                    phone: this.searchKeyword
                })

                if (members && members.length > 0) {
                    this.memberList = members
                    this.memberInfo = null
                } else {
                    uni.showToast({
                        title: '未找到该会员',
                        icon: 'none'
                    })
                    this.memberList = []
                }
            } catch (error) {
                console.error('搜索会员失败:', error)
                uni.showToast({
                    title: '搜索会员失败',
                    icon: 'none'
                })
            }
        },

        async selectMember(member) {
            this.memberInfo = member
            this.memberId = member.id
            this.memberList = []
            await this.loadMemberCards()
        },

        selectCard(e) {
            const cardId = Number(e.detail.value)
            this.currentCard = this.memberCards.find(card => card.id === cardId)
        },

        getCardTypeText(type) {
            const types = {
                'StoredValue': '储值卡',
                'CountBased': '计次卡',
                'TimeBased': '计时卡'
            }
            return types[type] || '未知类型'
        },

        async loadMemberCards() {
            try {
                const cards = await api.member.getCards({
                    storeId: this.currentStore.id,
                    memberId: this.memberId
                })
                this.memberCards = cards
            } catch (error) {
                console.error('获取会员卡列表失败:', error)
                uni.showToast({
                    title: '获取会员卡列表失败',
                    icon: 'none'
                })
            }
        },

        resetCardSelection() {
            this.currentCard = null
            this.amount = ''
        },

        validateAmount() {
            if (!this.currentCard) {
                uni.showToast({
                    title: '请选择会员卡',
                    icon: 'none'
                })
                return false
            }

            if (!this.amount) {
                uni.showToast({
                    title: this.getAmountTitle(this.currentCard.cardType.type) + '不能为空',
                    icon: 'none'
                })
                return false
            }

            if (Number(this.amount) <= 0) {
                uni.showToast({
                    title: this.getAmountTitle(this.currentCard.cardType.type) + '必须大于0',
                    icon: 'none'
                })
                return false
            }

            return true
        }
    }
}