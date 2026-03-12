import { createStore } from 'vuex'
import api from '@/api'

const store = createStore({
  state: {
    userInfo: {},
    stores: [],
    currentLevel: {},
    currentStore: null,
    statistics: {}  // 新增统计状态
  },
  mutations: {
    setUserInfo(state, payload) {
      state.userInfo = payload
    },
    setStores(state, payload) {
      state.stores = payload
    },
    setCurrentLevel(state, payload) {
      state.currentLevel = payload
    },
    setCurrentStore(state, payload) {
      state.currentStore = payload
    },
    // 新增设置统计数据的mutation
    setStatistics(state, payload) {
      state.statistics = payload
    }
  },
  actions: {
    async fetchUserInfo({ commit }) {
      const userInfo = await api.user.info()
      commit('setUserInfo', userInfo)
    },
    async fetchStores({ commit }) {
      const stores = await api.store.list()
      commit('setStores', stores)
    },
    async fetchCurrentLevel({ commit }) {
      const currentLevel = await api.user.getCurrentLevel()
      commit('setCurrentLevel', currentLevel)
    },
    async selectStore({ commit }, store) {
      commit('setCurrentStore', store)
      if (store) {
        uni.setStorageSync("currentStoreId", store.id)
      }
      else {
        uni.removeStorageSync("currentStoreId");
      }
    },
    // 新增获取统计数据的action
    async fetchStatistics({ commit, state }, type = 'today') {
      if (!state.currentStore) {
        throw new Error('请先选择门店')
      }
      const stats = await api.store.getStatistics({
        storeId: state.currentStore.id,
        type
      })
      commit('setStatistics', stats)
      return stats
    }
  }
})

export default store