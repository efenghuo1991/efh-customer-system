<template>
  <view class="register-container">
    <uni-forms ref="form" :modelValue="formData" :rules="rules">
      <!-- 用户名 -->
      <uni-forms-item label="用户名" required name="username">
        <uni-easyinput v-model="formData.username" placeholder="请输入用户名" />
      </uni-forms-item>

      <!-- 密码 -->
      <uni-forms-item label="密码" required name="password">
        <uni-easyinput v-model="formData.password" placeholder="请输入密码" type="password" />
      </uni-forms-item>

      <!-- 确认密码 -->
      <uni-forms-item label="确认密码" required name="confirmPassword">
        <uni-easyinput v-model="formData.confirmPassword" placeholder="请再次输入密码" type="password" />
      </uni-forms-item>

      <!-- 手机号 -->
      <uni-forms-item label="手机号" required name="phone">
        <uni-easyinput v-model="formData.phone" placeholder="请输入手机号" />
      </uni-forms-item>

      <!-- 注册按钮 -->
      <button type="primary" @click="handleRegister">注册</button>
    </uni-forms>
  </view>
</template>

<script>
import api from '@/api'
export default {
  data() {
    return {
      formData: {
        username: '',
        password: '',
        confirmPassword: '',
        phone: ''
      },
      rules: {
        username: {
          rules: [
            { required: true, errorMessage: '请输入用户名' },
            { minLength: 3, maxLength: 20, errorMessage: '用户名长度为3-20个字符' }
          ]
        },
        password: {
          rules: [
            { required: true, errorMessage: '请输入密码' },
            { minLength: 6, maxLength: 20, errorMessage: '密码长度为6-20个字符' }
          ]
        },
        confirmPassword: {
          rules: [
            { required: true, errorMessage: '请再次输入密码' },
            {
              validateFunction: (rule, value, data, callback) => {
                if (value !== data.password) {
                  callback('两次输入的密码不一致')
                }
                return true
              }
            }
          ]
        },
        phone: {
          rules: [
            { required: true, errorMessage: '请输入手机号' },
            {
              validateFunction: (rule, value, data, callback) => {
                if (!/^1[3-9]\d{9}$/.test(value)) {
                  callback('请输入有效的手机号')
                }
                return true
              }
            }
          ]
        }
      }
    }
  },
  methods: {
    // 处理注册
    async handleRegister() {
      try {
        console.log(api)
        // 表单验证
        await this.$refs.form.validate()
        // 调用注册接口
        const res = await api.account.register({
          userName: this.formData.username,
          password: this.formData.password,
          phoneNumber: this.formData.phone
        })

        // 注册成功提示
        uni.showToast({
          title: '注册成功',
          icon: 'success'
        })

        // 跳转到登录页
        uni.navigateTo({
          url: '/pages/account/login'
        })
      } catch (error) {
        uni.showToast({
          title: error.message || '注册失败',
          icon: 'none'
        })
      }
    }
  }
}
</script>

<style scoped>
.register-container {
  padding: 20px;
}
</style> 