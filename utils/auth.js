export const isTokenExpiringSoon = (expirationTime, bufferMinutes = 5) => {
    if (!expirationTime) return false;
    const now = new Date().getTime();
    const expiration = new Date(expirationTime).getTime();
    const bufferTime = bufferMinutes * 60 * 1000; // 缓冲时间（默认 5 分钟）
    return expiration - now <= bufferTime;
}; 