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
    const currentLikes = post.likes || []
    const userOpenid = wxContext.OPENID
    
    // 检查用户是否已经点赞
    const isLiked = currentLikes.includes(userOpenid)
    
    let newLikes
    let action
    
    if (isLiked) {
      // 取消点赞
      newLikes = currentLikes.filter(openid => openid !== userOpenid)
      action = 'unlike'
    } else {
      // 点赞
      newLikes = [...currentLikes, userOpenid]
      action = 'like'
    }
    
    // 更新动态的点赞列表
    await db.collection('posts').doc(postId).update({
      data: {
        likes: newLikes
      }
    })
    
    // 如果是点赞操作，创建通知
    if (action === 'like' && post.author !== userOpenid) {
      try {
        await db.collection('notifications').add({
          data: {
            receiver: post.author,
            type: 'like',
            sender: userOpenid,
            postId: postId,
            content: '点赞了你的动态',
            isRead: false,
            createTime: new Date()
          }
        })
        console.log('点赞通知创建成功')
      } catch (error) {
        console.error('创建点赞通知失败:', error)
        // 通知创建失败不影响点赞功能
      }
    }
    
    console.log(`用户${action}动态成功:`, postId)
    
    return {
      success: true,
      message: action === 'like' ? '点赞成功' : '取消点赞成功',
      action: action,
      likeCount: newLikes.length,
      isLiked: action === 'like'
    }
  } catch (error) {
    console.error('点赞操作失败:', error)
    return {
      success: false,
      message: '操作失败，请重试',
      error: error.message
    }
  }
}
