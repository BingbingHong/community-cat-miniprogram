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
    const { postId, commentId } = event
    
    if (!postId || !commentId) {
      return {
        success: false,
        message: '参数不完整'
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
    const currentComments = post.comments || []
    
    // 查找要删除的评论
    console.log('查找评论:', commentId, '在评论列表中:', currentComments)
    
    // 前端传递的commentId是评论在数组中的索引
    const commentIndex = parseInt(commentId)
    
    console.log('评论索引:', commentIndex, '评论总数:', currentComments.length)
    
    if (commentIndex < 0 || commentIndex >= currentComments.length) {
      return {
        success: false,
        message: '评论不存在'
      }
    }
    
    const comment = currentComments[commentIndex]
    
    // 检查权限：只有评论作者可以删除
    if (comment.author !== wxContext.OPENID) {
      return {
        success: false,
        message: '没有权限删除此评论'
      }
    }
    
    // 从评论数组中移除该评论
    const updatedComments = currentComments.filter((_, index) => index !== commentIndex)
    
    // 更新动态的评论列表
    await db.collection('posts').doc(postId).update({
      data: {
        comments: updatedComments
      }
    })
    
    console.log('评论删除成功:', commentId)
    
    return {
      success: true,
      message: '评论删除成功',
      commentCount: updatedComments.length
    }
  } catch (error) {
    console.error('删除评论失败:', error)
    return {
      success: false,
      message: '删除失败，请重试',
      error: error.message
    }
  }
}
