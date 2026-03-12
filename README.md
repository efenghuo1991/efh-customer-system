# XX卡包会员管理系统

一个基于 uni-app 开发的会员管理系统，支持微信小程序，帮助商家轻松管理会员、门店、员工及收支记录。

## 项目简介

XX卡包会员管理系统是一个功能完善的商家端应用，提供会员办卡、门店管理、员工管理、支付收款等一站式解决方案。

## 主要功能

### 会员管理
- 会员办卡
- 会员操作
- 会员列表
- 会员详情
- 卡片明细

### 门店管理
- 门店管理
- 门店详情
- 编辑门店
- 套餐管理
- 编辑套餐
- 门店收支记录

### 员工管理
- 员工管理
- 编辑员工
- 加入门店

### 支付收款
- 收款码
- 收支记录

### 其他功能
- 推广管理
- 个人中心
- 会员认证
- 隐私设置
- 通知设置

## 技术栈

- **框架**: uni-app (Vue 3)
- **UI组件**: @dcloudio/uni-ui
- **HTTP请求**: axios
- **地区数据**: china-area-data

## 运行环境

- **开发工具**: HBuilderX
- **运行平台**: 微信小程序（使用微信开发者工具）
- **Node.js**: 建议使用 Node.js 14.x 或更高版本

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置项目

#### 配置微信小程序 AppID

在 `manifest.json` 中配置您的微信小程序 AppID：

```json
"mp-weixin": {
    "appid": "your_appid_here",
    ...
}
```

#### 配置服务器地址

在 `api/config.js` 中根据环境配置服务器地址：

```javascript
switch (accountInfo.miniProgram.envVersion) {
    case 'release':
        baseUrl = 'https://your-production-api.com'
        break
    case 'develop':
        baseUrl = 'http://192.168.x.x:port'
        break
    default:
        baseUrl = 'https://your-production-api.com'
}
```

### 3. 运行项目

#### 使用 HBuilderX 运行

1. 使用 HBuilderX 打开项目
2. 点击菜单 `运行` -> `运行到小程序模拟器` -> `微信开发者工具`

#### 使用命令行运行

```bash
npm run dev:mp-weixin
```

### 4. 在微信开发者工具中预览

1. 打开微信开发者工具
2. 导入项目，选择项目根目录
3. 点击编译运行

## 项目结构

```
efh-customer-system/
├── api/                    # API 接口
│   ├── modules/           # 各模块接口
│   ├── config.js          # API 配置
│   ├── index.js           # API 入口
│   └── request.js         # 请求封装
├── layouts/               # 布局组件
├── mixins/                # 混入
├── pages/                 # 页面
│   ├── account/          # 账户相关
│   ├── index/            # 首页
│   ├── member/           # 会员管理
│   ├── payment/          # 支付收款
│   ├── promo/            # 推广
│   ├── settings/         # 设置
│   ├── staff/            # 员工管理
│   ├── store/            # 门店管理
│   └── user/             # 用户中心
├── plugins/              # 插件
├── router/               # 路由
├── static/               # 静态资源
├── store/                # 状态管理
├── uni_modules/          # uni-app 模块
├── App.vue               # 应用入口
├── main.js               # 主入口文件
├── manifest.json         # 应用配置
├── pages.json            # 页面配置
└── package.json          # 项目配置
```

## 注意事项

1. **后端服务**: 本项目仅包含前端代码，不包含后端服务。如需后端服务，请联系作者。
2. **权限配置**: 微信小程序需要配置位置权限，用于门店地址选择。
3. **小程序插件**: 项目使用了微信小程序插件 `materialPlugin`，请确保在微信小程序后台配置相关权限。
4. **环境区分**: 开发环境和生产环境使用不同的服务器地址，请在 `api/config.js` 中正确配置。

## 示例

2026年3月19日前，可联系作者获取示例小程序名字。
关注公众号名称：咸鱼Q仔，发送"XX卡包"即可获取。

## 许可证

本项目仅供学习和参考使用。

## 联系方式

如需后端服务或有其他问题，请联系作者。
