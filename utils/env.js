// 判断是否是小程序环境
export const isMiniProgram = () => {
    // #ifdef MP-WEIXIN
    return true;
    // #endif
    return false;
};