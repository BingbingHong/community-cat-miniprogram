// app.js
App({
  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        // env 参数说明：
        //   env 参数决定接下来小程序发起的云开发调用（wx.cloud.xxx）会默认请求到哪个云环境的资源
        //   此处请填入环境 ID, 环境 ID 可打开云控制台查看
        //   如不填则使用默认环境（第一个创建的环境）
        // env: 'cloud1-8gkwyf23ebd9df21', // 暂时注释掉，使用默认环境
        traceUser: true,
      })
    }

    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 用户登录
    this.userLogin()
  },

  // 用户登录
  async userLogin() {
    try {
      // 获取微信登录凭证
      const loginRes = await wx.login()
      console.log('微信登录成功:', loginRes.code)

      // 获取用户信息
      const userInfoRes = await wx.getUserProfile({
        desc: '用于完善用户资料'
      })
      console.log('获取用户信息成功:', userInfoRes.userInfo)

      // 调用云函数进行用户登录/注册
      const result = await wx.cloud.callFunction({
        name: 'login',
        data: {
          nickName: userInfoRes.userInfo.nickName,
          avatarUrl: userInfoRes.userInfo.avatarUrl
        }
      })

      if (result.result.success) {
        console.log('用户登录/注册成功:', result.result)
        
        // 保存用户信息到全局数据
        this.globalData.userInfo = result.result.userInfo
        this.globalData.openid = result.result.openid
        
        // 保存到本地存储
        wx.setStorageSync('userInfo', result.result.userInfo)
        wx.setStorageSync('openid', result.result.openid)
        
        console.log('用户信息已保存到全局数据')
      } else {
        console.error('用户登录失败:', result.result.message)
      }
    } catch (error) {
      console.error('登录过程出错:', error)
      
      // 如果用户拒绝授权，使用默认信息
      if (error.errMsg && error.errMsg.includes('getUserProfile:fail')) {
        console.log('用户拒绝授权，使用默认信息')
        this.userLoginWithDefault()
      }
    }
  },

  // 使用默认信息登录
  async userLoginWithDefault() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'login',
        data: {
          nickName: '微信用户',
          avatarUrl: ''
        }
      })

      if (result.result.success) {
        this.globalData.userInfo = result.result.userInfo
        this.globalData.openid = result.result.openid
        
        wx.setStorageSync('userInfo', result.result.userInfo)
        wx.setStorageSync('openid', result.result.openid)
        
        console.log('默认用户登录成功')
      }
    } catch (error) {
      console.error('默认用户登录失败:', error)
    }
  },

  globalData: {
    userInfo: null,
    openid: null
  }
})
