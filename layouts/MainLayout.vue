<template>
  <view>
    <!-- 页面内容 -->
    <router-view />
    <!-- 登录组件 -->
    <LoginComponent />
  </view>
</template>

<script>
import Login from '@/pages/account/login.vue'

export default {
  components: {
    LoginComponent: Login
  }
}
</script> 