// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 获取猫咪列表，只返回已审核通过的猫咪，按创建时间倒序
    const result = await db.collection('cats')
      .where({
        status: 'approved'
      })
      .orderBy('createTime', 'desc')
      .get()
    
    return {
      success: true,
      data: result.data,
      message: '获取猫咪列表成功'
    }
  } catch (error) {
    console.error('获取猫咪列表失败:', error)
    return {
      success: false,
      message: '获取猫咪列表失败',
      error: error.message
    }
  }
}
