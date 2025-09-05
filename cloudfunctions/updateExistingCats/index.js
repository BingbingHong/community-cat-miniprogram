// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 查找所有没有status字段或status为空的猫咪记录
    const result = await db.collection('cats')
      .where({
        $or: [
          { status: db.command.exists(false) }, // 没有status字段
          { status: '' }, // status为空字符串
          { status: null } // status为null
        ]
      })
      .get()
    
    console.log('找到需要更新的猫咪记录:', result.data.length)
    
    if (result.data.length === 0) {
      return {
        success: true,
        message: '没有需要更新的猫咪记录',
        updatedCount: 0
      }
    }
    
    // 批量更新这些记录
    const updatePromises = result.data.map(cat => {
      return db.collection('cats').doc(cat._id).update({
        data: {
          status: 'approved',
          updateTime: new Date()
        }
      })
    })
    
    await Promise.all(updatePromises)
    
    return {
      success: true,
      message: `成功更新 ${result.data.length} 只猫咪为已审核状态`,
      updatedCount: result.data.length
    }
  } catch (error) {
    console.error('批量更新猫咪状态失败:', error)
    return {
      success: false,
      message: '批量更新失败，请重试',
      error: error.message
    }
  }
}
