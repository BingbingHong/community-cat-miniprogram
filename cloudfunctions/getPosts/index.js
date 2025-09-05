// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { catId, postId, limit = 20, skip = 0 } = event
    
    let query = db.collection('posts')
    
    // 如果指定了动态ID，获取单个动态
    if (postId) {
      query = query.where({
        _id: postId
      })
    }
    // 如果指定了猫咪ID，只获取该猫咪的动态
    else if (catId) {
      query = query.where({
        catId: catId
      })
    }
    
    // 获取动态列表，按创建时间倒序
    const result = await query
      .orderBy('createTime', 'desc')
      .skip(skip)
      .limit(limit)
      .get()
    
    // 获取动态作者信息
    const postsWithUserInfo = await Promise.all(
      result.data.map(async (post) => {
        try {
          // 获取作者信息
          const userResult = await db.collection('users')
            .where({ openid: post.author })
            .get()
          
          const author = userResult.data.length > 0 ? userResult.data[0] : null
          
          // 获取关联的猫咪信息
          let catInfo = null
          if (post.catId) {
            const catResult = await db.collection('cats')
              .doc(post.catId)
              .get()
            catInfo = catResult.data
          }
          
          return {
            ...post,
            authorInfo: author ? {
              nickName: author.nickName,
              avatarUrl: author.avatarUrl
            } : {
              nickName: '未知用户',
              avatarUrl: ''
            },
            catInfo: catInfo
          }
        } catch (error) {
          console.error('获取用户信息失败:', error)
          return {
            ...post,
            authorInfo: {
              nickName: '未知用户',
              avatarUrl: ''
            },
            catInfo: null
          }
        }
      })
    )
    
    return {
      success: true,
      data: postsWithUserInfo,
      message: '获取动态列表成功'
    }
  } catch (error) {
    console.error('获取动态列表失败:', error)
    return {
      success: false,
      message: '获取动态列表失败',
      error: error.message
    }
  }
}
