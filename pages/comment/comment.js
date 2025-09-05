// pages/comment/comment.js
const db = wx.cloud.database()

Page({
  data: {
    postId: '',
    post: null,
    comments: [],
    newComment: '',
    loading: true,
    canSend: false
  },

  onLoad(options) {
    const postId = options.postId
    console.log('评论页面加载，动态ID:', postId)
    
    // 设置导航栏颜色，确保返回按钮样式正确
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#FF8A65'
    })
    
    this.setData({
      postId: postId
    })
    
    this.loadPostAndComments()
  },

  // 加载动态和评论
  async loadPostAndComments() {
    try {
      wx.showLoading({
        title: '加载中...'
      })

      // 获取动态详情
      const result = await wx.cloud.callFunction({
        name: 'getPosts',
        data: {
          postId: this.data.postId
        }
      })

      if (result.result.success && result.result.data.length > 0) {
        const post = result.result.data[0]
        
        // 获取当前用户openid
        const app = getApp()
        const currentUserOpenid = app.globalData.openid || wx.getStorageSync('openid')
        
        const postData = {
          id: post._id,
          user: post.authorInfo.nickName,
          avatar: post.authorInfo.avatarUrl || '/images/user1.svg',
          content: post.content,
          images: post.images,
          location: post.location,
          time: this.formatTime(post.createTime),
          likes: post.likes.length,
          comments: post.comments.length,
          isLiked: post.likes.includes(currentUserOpenid)
        }

        // 处理评论数据，需要获取评论者信息
        const comments = await Promise.all(
          post.comments.map(async (comment, index) => {
            try {
              // 获取评论者信息
              const userResult = await db.collection('users')
                .where({ openid: comment.author })
                .get()
              
              const authorInfo = userResult.data.length > 0 ? userResult.data[0] : null
              
              // 获取当前用户openid
              const app = getApp()
              const currentUserOpenid = app.globalData.openid || wx.getStorageSync('openid')
              
              const canDelete = comment.author === currentUserOpenid
              console.log('评论权限检查:', {
                commentAuthor: comment.author,
                currentUser: currentUserOpenid,
                canDelete: canDelete
              })
              
              return {
                id: index.toString(), // 使用数组索引作为ID
                author: comment.author,
                authorName: authorInfo ? authorInfo.nickName : '未知用户',
                authorAvatar: authorInfo ? authorInfo.avatarUrl : '/images/user1.svg',
                content: comment.content,
                time: this.formatTime(comment.createTime),
                canDelete: canDelete
              }
            } catch (error) {
              console.error('获取评论者信息失败:', error)
              // 获取当前用户openid
              const app = getApp()
              const currentUserOpenid = app.globalData.openid || wx.getStorageSync('openid')
              
              return {
                id: index.toString(), // 使用数组索引作为ID
                author: comment.author,
                authorName: '未知用户',
                authorAvatar: '/images/user1.svg',
                content: comment.content,
                time: this.formatTime(comment.createTime),
                canDelete: comment.author === currentUserOpenid
              }
            }
          })
        )

        this.setData({
          post: postData,
          comments: comments,
          loading: false
        })
        console.log('动态和评论加载成功:', postData, comments)
        console.log('评论数量:', comments.length)
      } else {
        throw new Error('动态不存在')
      }
    } catch (error) {
      console.error('加载动态和评论失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  },

  // 输入评论
  onCommentInput(e) {
    const value = e.detail.value
    this.setData({
      newComment: value,
      canSend: value && value.trim().length > 0
    })
  },

  // 发布评论
  async onPublishComment() {
    const { newComment, postId } = this.data
    
    if (!newComment.trim()) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      })
      return
    }

    try {
      wx.showLoading({
        title: '发布中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'addComment',
        data: {
          postId: postId,
          content: newComment.trim()
        }
      })

      if (result.result.success) {
        console.log('评论发布成功:', result.result)
        
        // 清空输入框
        this.setData({
          newComment: '',
          canSend: false
        })
        
        wx.showToast({
          title: '评论成功',
          icon: 'success'
        })
        
        // 直接更新评论列表，添加新评论
        const newCommentData = {
          id: this.data.comments.length.toString(), // 使用当前评论数量作为新ID
          author: result.result.comment.author,
          authorName: '微信用户', // 当前用户
          authorAvatar: '/images/user1.svg',
          content: newComment.trim(),
          time: '刚刚',
          canDelete: true // 自己发布的评论可以删除
        }
        
        // 更新评论列表
        const updatedComments = [...this.data.comments, newCommentData]
        const updatedPost = {
          ...this.data.post,
          comments: updatedComments.length
        }
        
        this.setData({
          comments: updatedComments,
          post: updatedPost
        })
        
        console.log('评论列表已更新，新评论数量:', updatedComments.length)
        console.log('更新后的评论列表:', updatedComments)
        
        // 通知猫咪详情页更新数据
        const pages = getCurrentPages()
        const prevPage = pages[pages.length - 2] // 获取上一个页面（猫咪详情页）
        console.log('页面栈信息:', pages.map(p => p.route))
        console.log('上一个页面:', prevPage ? prevPage.route : '无')
        
        if (prevPage && prevPage.route === 'pages/cat-detail/cat-detail') {
          // 如果上一个页面是猫咪详情页，通知它刷新数据
          console.log('通知猫咪详情页刷新数据')
          if (prevPage.loadPosts) {
            prevPage.loadPosts(prevPage.data.catId)
          }
        }
        
        // 强制刷新页面数据
        setTimeout(() => {
          this.loadPostAndComments()
        }, 500)
        
        wx.hideLoading()
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('发布评论失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '评论失败，请重试',
        icon: 'none'
      })
    }
  },

  // 删除评论
  onDeleteComment(e) {
    const commentId = e.currentTarget.dataset.commentId
    const comment = this.data.comments.find(c => c.id === commentId)
    
    if (!comment) {
      wx.showToast({
        title: '评论不存在',
        icon: 'none'
      })
      return
    }
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除这条评论吗？\n"${comment.content}"`,
      confirmText: '删除',
      confirmColor: '#FF4444',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({
              title: '删除中...'
            })
            
                            // 方案1：使用addComment云函数删除评论
                console.log('删除评论参数:', {
                  postId: this.data.postId,
                  commentId: commentId,
                  action: 'delete'
                })
                
                // 测试云函数是否支持删除操作
                console.log('开始调用addComment云函数进行删除操作...')
                
                const result = await wx.cloud.callFunction({
                  name: 'addComment',
                  data: {
                    postId: this.data.postId,
                    content: '', // 空内容表示删除
                    commentId: commentId, // 要删除的评论ID
                    action: 'delete' // 删除操作标记
                  }
                })
                
                console.log('删除评论结果:', result)
            
            if (result.result.success) {
              console.log('评论删除成功:', result.result)
              
              // 重新加载评论
              this.loadPostAndComments()
              
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              })
            } else {
              throw new Error(result.result.message)
            }
          } catch (error) {
            console.error('删除评论失败:', error)
            wx.hideLoading()
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 格式化时间
  formatTime(dateString) {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (minutes < 60) {
      return `${minutes}分钟前`
    } else if (hours < 24) {
      return `${hours}小时前`
    } else {
      return `${days}天前`
    }
  }
})
