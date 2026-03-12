import request from '../request'

const USE_MOCK = false
// API 实现
const apiImpl = {
    // 提交反馈
    async submit(data) {
        var result = await request({
            url: '/api/feedback',
            method: 'POST',
            data
        })
        return result;
    }
}

// Mock 实现
const mockImpl = {
    async submit(data) {
        await new Promise(resolve => setTimeout(resolve, 500))
        return { success: true }
    }
}

export default USE_MOCK ? mockImpl : apiImpl