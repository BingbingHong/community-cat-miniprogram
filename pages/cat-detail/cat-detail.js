// pages/cat-detail/cat-detail.js
Page({
  data: {
    cat: {
      id: 1,
      name: '小橘',
      avatar: '/images/cat1.svg',
      description: '橘色短毛，性格温顺，喜欢晒太阳，比较亲人，不怕人',
      area: '小区花园、停车场附近，经常在下午2-4点出现',

      discoverTime: '3天前'
    },
    posts: [
      {
        id: 1,
        user: '小明',
        avatar: '/images/user1.svg',
        content: '今天小橘很乖，吃了很多',
        images: ['/images/post1.svg'],
        location: '小区花园',
        time: '2小时前',
        likes: 5,
        comments: 2
      },
      {
        id: 2,
        user: '小红',
        avatar: '/images/user2.svg',
        content: '在花园晒太阳，很舒服',
        images: ['/images/post2.svg'],
        location: '停车场附近',
        time: '1天前',
        likes: 8,
        comments: 1
      }
    ]
  },

  onLoad(options) {
    const catId = options.id
    console.log('猫咪详情页，ID:', catId)
    
    // 获取状态栏高度
    const systemInfo = wx.getSystemInfoSync()
    const statusBarHeight = systemInfo.statusBarHeight
    
    this.setData({
      statusBarHeight: statusBarHeight
    })
    
    // 设置导航栏颜色
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#FF8A65'
    })
    
    this.loadCatDetail(catId)
    this.loadPosts(catId)
  },

  onShow() {
    // 页面显示时重新加载数据，确保从评论页面返回时能看到最新评论
    console.log('猫咪详情页 onShow 被调用')
    console.log('页面栈长度:', getCurrentPages().length)
    const catId = this.data.catId
    console.log('当前 catId:', catId)
    if (catId) {
      console.log('开始重新加载动态数据')
      this.loadPosts(catId)
    } else {
      console.log('catId 为空，无法重新加载数据')
    }
  },

  // 加载猫咪详情
  async loadCatDetail(catId) {
    try {
      // 从云数据库获取猫咪信息
      const result = await wx.cloud.callFunction({
        name: 'getCats'
      })

      if (result.result.success) {
        const cats = result.result.data
        const cat = cats.find(c => c._id === catId)
        
        if (cat) {
          this.setData({
            cat: {
              id: cat._id,
              name: cat.name,
              avatar: cat.avatar,
              description: cat.description,
              area: cat.area,
              discoverTime: cat.discoverTime
            }
          })
        } else {
          console.log('未找到猫咪信息，使用默认数据')
        }
      }
    } catch (error) {
      console.error('加载猫咪详情失败:', error)
    }
  },

  // 加载动态列表
  async loadPosts(catId) {
    try {
      wx.showLoading({
        title: '加载中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'getPosts',
        data: {
          catId: catId
        }
      })

      if (result.result.success) {
        // 获取当前用户openid
        const app = getApp()
        const currentUserOpenid = app.globalData.openid || wx.getStorageSync('openid')
        
        const posts = result.result.data.map(post => ({
          id: post._id,
          user: post.authorInfo.nickName,
          avatar: post.authorInfo.avatarUrl || '/images/user1.svg',
          content: post.content,
          images: post.images,
          location: post.location,
          time: this.formatTime(post.createTime),
          likes: post.likes.length,
          comments: post.comments.length,
          isLiked: post.likes.includes(currentUserOpenid),
          canDelete: post.author === currentUserOpenid // 判断是否可以删除
        }))

        this.setData({
          posts: posts
        })
        console.log('动态加载成功:', posts)
        console.log('图片数据检查:', posts.map(p => ({ id: p.id, images: p.images })))
        console.log('评论数量检查:', posts.map(p => ({ id: p.id, comments: p.comments })))
      } else {
        console.error('获取动态失败:', result.result.message)
      }
    } catch (error) {
      console.error('加载动态失败:', error)
    } finally {
      wx.hideLoading()
    }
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
  },

  // 发布动态
  onPublishTap() {
    wx.navigateTo({
      url: `/pages/publish/publish?catId=${this.data.cat.id}`
    })
  },

  // 点赞
  async onLikeTap(e) {
    const postId = e.currentTarget.dataset.id
    console.log('点赞动态:', postId)
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'toggleLike',
        data: {
          postId: postId
        }
      })

      if (result.result.success) {
        console.log('点赞操作成功:', result.result)
        
        // 更新本地数据
        const posts = this.data.posts.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              likes: result.result.likeCount,
              isLiked: result.result.isLiked
            }
          }
          return post
        })
        
        this.setData({
          posts: posts
        })
        
        // 显示反馈
        wx.showToast({
          title: result.result.message,
          icon: 'success',
          duration: 1000
        })
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('点赞操作失败:', error)
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      })
    }
  },

  // 评论
  onCommentTap(e) {
    const postId = e.currentTarget.dataset.id
    console.log('评论动态:', postId)
    wx.navigateTo({
      url: `/pages/comment/comment?postId=${postId}`
    })
  },

  // 返回按钮
  onBackTap() {
    wx.navigateBack()
  },

  // 删除动态
  onDeletePost(e) {
    const postId = e.currentTarget.dataset.id
    const post = this.data.posts.find(p => p.id === postId)

    if (!post) {
      wx.showToast({
        title: '动态不存在',
        icon: 'none'
      })
      return
    }

    wx.showModal({
      title: '确认删除',
      content: `确定要删除这条动态吗？\n"${post.content}"`,
      confirmText: '删除',
      confirmColor: '#FF4444',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({
              title: '删除中...'
            })

            // 调用云函数删除动态
            const result = await wx.cloud.callFunction({
              name: 'deletePost',
              data: {
                postId: postId
              }
            })

            if (result.result.success) {
              console.log('动态删除成功:', result.result)

              // 重新加载动态
              this.loadPosts(this.data.catId)

              wx.showToast({
                title: '删除成功',
                icon: 'success'
              })
            } else {
              throw new Error(result.result.message)
            }
          } catch (error) {
            console.error('删除动态失败:', error)
            wx.hideLoading()
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none'
            })
          }
        }
      }
    })
  }

})
