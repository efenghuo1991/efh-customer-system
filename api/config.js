// API 配置文件
const accountInfo = uni.getAccountInfoSync()

let baseUrl
switch (accountInfo.miniProgram.envVersion) {
    case 'release':
        baseUrl = 'https://xxx.xxx.cn'
        break
    case 'develop':
        baseUrl = 'http://192.168.3.42:8001'
        break
    default:
        baseUrl = 'https://xxx.xxx.cn'
}

export const BASE_URL = baseUrl
// export const BASE_URL = 'https://api.example.com/api'  // 生产环境