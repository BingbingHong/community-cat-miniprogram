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
    const { postId } = event
    
    if (!postId) {
      return {
        success: false,
        message: '动态ID不能为空'
      }
    }
    
    // 获取动态信息
    const postResult = await db.collection('posts').doc(postId).get()
    
    if (!postResult.data) {
      return {
        success: false,
        message: '动态不存在'
      }
    }
    
    const post = postResult.data
    
    // 检查权限：只有动态作者可以删除
    if (post.author !== wxContext.OPENID) {
      return {
        success: false,
        message: '没有权限删除此动态'
      }
    }
    
    // 删除动态
    await db.collection('posts').doc(postId).remove()
    
    console.log('动态删除成功:', postId)
    
    return {
      success: true,
      message: '动态删除成功'
    }
  } catch (error) {
    console.error('删除动态失败:', error)
    return {
      success: false,
      message: '删除失败，请重试',
      error: error.message
    }
  }
}
