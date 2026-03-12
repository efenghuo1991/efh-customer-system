// 刷新 Token 的接口
export const refreshToken = async () => {
    const refreshToken = uni.getStorageSync('refreshToken');
    if (!refreshToken) {
        throw new Error('RefreshToken 不存在');
    }

    const res = await request({
        url: '/api/account/refresh-token',
        method: 'POST',
        data: { refreshToken }
    });

    if (res.data) {
        // 保存新的 Token 和过期时间
        uni.setStorageSync('accessToken', res.data.accessToken);
        uni.setStorageSync('refreshToken', res.data.refreshToken);
        uni.setStorageSync('accessTokenExpiration', res.data.accessTokenExpiration);
        uni.setStorageSync('refreshTokenExpiration', res.data.refreshTokenExpiration);
    }

    return res.data;
}; 