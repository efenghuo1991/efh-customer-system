import { BASE_URL } from './config'

// 创建请求实例
const instance = (config) => {
  console.log(BASE_URL + config.url)
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + config.url,
      method: config.method || 'GET',
      data: config.data,
      header: config.header,
      success: (response) => {
        console.log(response)
        resolve(response);
      },
      fail: (error) => {
        reject(error);
      }
    });
  });
};

// 创建文件上传实例
const uploadInstance = (config) => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: BASE_URL + config.url,
      filePath: config.filePath,
      name: config.name || 'file',
      formData: config.formData,
      header: config.header,
      success: (response) => {
        // uploadFile 的响应数据是字符串，需要手动解析
        response.data = JSON.parse(response.data);
        resolve(response);
      },
      fail: (error) => {
        reject(error);
      }
    });
  });
};

// 微信登录
const wxLogin = async () => {
  const promoCode = uni.getStorageSync("promoCode")
  var loginResData = await new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: async (res) => {
        if (res.code) {
          try {
            resolve(await request({
              url: '/api/account/wx-login',
              method: 'POST',
              data: { code: res.code, promoCode }
            }));
          } catch (error) {
            uni.showToast({
              title: '登录失败，请重试',
              icon: 'none'
            });
            reject(error);
          }
        } else {
          uni.showToast({
            title: '微信登录失败',
            icon: 'none'
          });
          reject(new Error('微信登录失败'));
        }
      },
      fail: (error) => {
        uni.showToast({
          title: '微信登录失败',
          icon: 'none'
        });
        reject(error);
      }
    });
  });
  if (loginResData.data.accessToken) {
    uni.setStorageSync('userId', loginResData.data.userId);
    uni.setStorageSync('accessToken', loginResData.data.accessToken);
    uni.setStorageSync('refreshToken', loginResData.data.refreshToken);
    uni.setStorageSync('accessTokenExpiration', loginResData.data.accessTokenExpiration);
    uni.setStorageSync('refreshTokenExpiration', loginResData.data.refreshTokenExpiration);
  }
};

// 请求拦截
const requestInterceptor = async (config) => {
  // 判断是否为账号相关接口
  const isAccountApi = config?.url?.includes('/api/account/');

  // 获取小程序环境信息
  // #ifdef MP-WEIXIN
  const accountInfo = uni.getAccountInfoSync()
  config.header = {
    ...config.header,
    'x-mp-env': accountInfo.miniProgram.envVersion
  }
  // #endif

  if (isAccountApi) {
    return config;
  }

  let accessToken = uni.getStorageSync('accessToken');
  const accessTokenExpiration = uni.getStorageSync('accessTokenExpiration');

  if (accessToken && accessTokenExpiration) {
    const now = Math.floor(Date.now() / 1000);
    const bufferTime = 5 * 60;

    if (accessTokenExpiration - now <= bufferTime) {
      try {
        await refreshToken();
        accessToken = uni.getStorageSync('accessToken');
      } catch (error) {
        try {
          await wxLogin();
          accessToken = uni.getStorageSync('accessToken');
        } catch (error) {
          clearToken();
          return Promise.reject(error);
        }
      }
    }
  } else {
    await wxLogin();
    accessToken = uni.getStorageSync('accessToken');
  }

  // 添加 accessToken 到请求头
  config.header = config.header || {};  // 修正：header 而不是 headers
  config.header.Authorization = `Bearer ${accessToken}`;
  return config;
};

// 响应处理
const handleResponse = async (response, config) => {
  const isAccountApi = config?.url?.includes('/api/account/');

  if (response.statusCode === 200) {
    const responseData = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    if (isAccountApi) {
      return responseData;
    }
    return responseData.data;
  }

  if (response.statusCode === 401) {
    try {
      await refreshToken();
      return request(config);
    } catch (refreshError) {
      clearToken();
      return request(config);
    }
  }

  uni.showToast({
    title: response.data?.message || '请求失败',
    icon: 'none',
  });
  return Promise.reject(new Error(response.data?.message || '请求失败'));
};

const clearToken = () => {
  uni.removeStorageSync('userId');
  uni.removeStorageSync('accessToken');
  uni.removeStorageSync('refreshToken');
  uni.removeStorageSync('accessTokenExpiration');
  uni.removeStorageSync('refreshTokenExpiration');
};


// 跳转到登录页
const navigateToLogin = () => {
  uni.removeStorageSync('accessToken');
  uni.removeStorageSync('refreshToken');
  uni.removeStorageSync('accessTokenExpiration');
  uni.removeStorageSync('refreshTokenExpiration');
  uni.navigateTo({ url: '/pages/account/login' });
};

// 刷新 Token
const refreshToken = async () => {
  const refreshToken = uni.getStorageSync('refreshToken');
  const refreshTokenExpiration = uni.getStorageSync('refreshTokenExpiration');

  if (!refreshToken || Date.now() / 1000 >= refreshTokenExpiration) {
    throw new Error('refreshToken 不存在或已过期');
  }

  try {
    const res = await request({
      url: '/api/account/refresh-token',
      method: 'POST',
      data: { refreshToken }
    });

    if (res.data) {
      uni.setStorageSync('userId', res.data.userId);
      uni.setStorageSync('accessToken', res.data.accessToken);
      uni.setStorageSync('refreshToken', res.data.refreshToken);
      uni.setStorageSync('accessTokenExpiration', res.data.accessTokenExpiration);
      uni.setStorageSync('refreshTokenExpiration', res.data.refreshTokenExpiration);
    }

    return res.data;
  } catch (error) {
    throw error;
  }
};

// 封装请求方法
const request = async (options) => {
  try {
    const config = await requestInterceptor(options);
    // 根据是否有 filePath 判断是否为文件上传
    const response = config.filePath
      ? await uploadInstance(config)
      : await instance(config);
    return handleResponse(response, config);
  } catch (error) {
    const message = error.message || '请求失败';
    uni.showToast({
      title: message,
      icon: 'none'
    });
    return Promise.reject(error);
  }
};

export default request;