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
    const { catId, content, images, type, location } = event
    
    // 验证必要参数
    if (!content || content.trim() === '') {
      return {
        success: false,
        message: '动态内容不能为空'
      }
    }
    
    // 创建动态数据
    const postData = {
      catId: catId || null, // 关联的猫咪ID，可以为空
      author: wxContext.OPENID, // 发布者openid
      content: content.trim(),
      images: images || [], // 图片URL数组
      type: type || 'daily', // 动态类型：daily/health/play
      location: location || '', // 位置信息
      createTime: new Date(),
      likes: [], // 点赞用户openid数组
      comments: [] // 评论数组
    }
    
    // 保存到数据库
    const result = await db.collection('posts').add({
      data: postData
    })
    
    console.log('动态创建成功:', result._id)
    
    return {
      success: true,
      message: '动态发布成功',
      postId: result._id,
      data: {
        ...postData,
        _id: result._id
      }
    }
  } catch (error) {
    console.error('创建动态失败:', error)
    return {
      success: false,
      message: '发布失败，请重试',
      error: error.message
    }
  }
}
