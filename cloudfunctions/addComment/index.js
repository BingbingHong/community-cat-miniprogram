// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 删除评论函数
async function deleteComment(postId, commentId, wxContext) {
  try {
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
    
    // 前端传递的commentId是评论在数组中的索引
    const commentIndex = parseInt(commentId)
    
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

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    const { postId, content, commentId, action } = event
    
    console.log('addComment云函数接收到的参数:', { postId, content, commentId, action })
    
    if (!postId) {
      return {
        success: false,
        message: '动态ID不能为空'
      }
    }
    
    // 如果是删除操作
    if (action === 'delete') {
      console.log('执行删除操作')
      return await deleteComment(postId, commentId, wxContext)
    }
    
    if (!content || content.trim() === '') {
      return {
        success: false,
        message: '评论内容不能为空'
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
    
    // 创建新评论
    const newComment = {
      author: wxContext.OPENID,
      content: content.trim(),
      createTime: new Date()
    }
    
    // 添加评论到动态
    const updatedComments = [...currentComments, newComment]
    
    await db.collection('posts').doc(postId).update({
      data: {
        comments: updatedComments
      }
    })
    
    // 创建评论通知（如果不是自己评论自己）
    if (post.author !== wxContext.OPENID) {
      try {
        await db.collection('notifications').add({
          data: {
            receiver: post.author,
            type: 'comment',
            sender: wxContext.OPENID,
            postId: postId,
            content: '评论了你的动态',
            isRead: false,
            createTime: new Date()
          }
        })
        console.log('评论通知创建成功')
      } catch (error) {
        console.error('创建评论通知失败:', error)
        // 通知创建失败不影响评论功能
      }
    }
    
    console.log('评论添加成功:', postId)
    
    return {
      success: true,
      message: '评论成功',
      comment: newComment,
      commentCount: updatedComments.length
    }
  } catch (error) {
    console.error('添加评论失败:', error)
    return {
      success: false,
      message: '评论失败，请重试',
      error: error.message
    }
  }
}
