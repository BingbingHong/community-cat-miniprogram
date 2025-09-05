// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV // 使用当前云环境
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    // 获取用户信息
    const { nickName, avatarUrl } = event
    
    // 检查用户是否已存在
    const userResult = await db.collection('users').where({
      openid: wxContext.OPENID
    }).get()
    
    if (userResult.data.length > 0) {
      // 用户已存在，更新最后登录时间
      await db.collection('users').doc(userResult.data[0]._id).update({
        data: {
          lastLoginTime: new Date(),
          nickName: nickName || userResult.data[0].nickName,
          avatarUrl: avatarUrl || userResult.data[0].avatarUrl
        }
      })
      
      return {
        success: true,
        message: '用户登录成功',
        openid: wxContext.OPENID,
        isNewUser: false,
        userInfo: {
          ...userResult.data[0],
          nickName: nickName || userResult.data[0].nickName,
          avatarUrl: avatarUrl || userResult.data[0].avatarUrl
        }
      }
    } else {
      // 新用户，创建用户记录
      const createResult = await db.collection('users').add({
        data: {
          openid: wxContext.OPENID,
          nickName: nickName || '微信用户',
          avatarUrl: avatarUrl || '',
          createTime: new Date(),
          lastLoginTime: new Date()
        }
      })
      
      return {
        success: true,
        message: '新用户注册成功',
        openid: wxContext.OPENID,
        isNewUser: true,
        userInfo: {
          _id: createResult._id,
          openid: wxContext.OPENID,
          nickName: nickName || '微信用户',
          avatarUrl: avatarUrl || '',
          createTime: new Date(),
          lastLoginTime: new Date()
        }
      }
    }
  } catch (error) {
    console.error('登录失败:', error)
    return {
      success: false,
      message: '登录失败',
      error: error.message
    }
  }
}
