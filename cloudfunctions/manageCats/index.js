// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    const { action, catId, status } = event
    
    // 这里可以添加管理员权限验证
    // 暂时允许所有操作，实际使用时应该验证管理员身份
    
    if (action === 'getPendingCats') {
      // 获取待审核的猫咪列表
      const result = await db.collection('cats')
        .where({
          status: 'pending'
        })
        .orderBy('createTime', 'desc')
        .get()
      
      return {
        success: true,
        data: result.data,
        message: '获取待审核猫咪列表成功'
      }
    }
    
    if (action === 'approveCat') {
      // 审核通过猫咪
      if (!catId) {
        return {
          success: false,
          message: '猫咪ID不能为空'
        }
      }
      
      await db.collection('cats').doc(catId).update({
        data: {
          status: 'approved',
          updateTime: new Date()
        }
      })
      
      return {
        success: true,
        message: '猫咪审核通过'
      }
    }
    
    if (action === 'rejectCat') {
      // 拒绝猫咪
      if (!catId) {
        return {
          success: false,
          message: '猫咪ID不能为空'
        }
      }
      
      await db.collection('cats').doc(catId).update({
        data: {
          status: 'rejected',
          updateTime: new Date()
        }
      })
      
      return {
        success: true,
        message: '猫咪已拒绝'
      }
    }
    
    return {
      success: false,
      message: '未知操作'
    }
  } catch (error) {
    console.error('管理猫咪失败:', error)
    return {
      success: false,
      message: '操作失败，请重试',
      error: error.message
    }
  }
}
