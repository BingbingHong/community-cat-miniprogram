// pages/profile/profile.js
Page({
  data: {
    userInfo: {
      nickname: '小明',
      avatar: '/images/user1.svg'
    },
    stats: {
      posts: 12
    },
    unreadCount: 3, // 未读通知数量
    isAdmin: false, // 管理员权限
    myPosts: [
      {
        id: 1,
        catName: '小橘',
        content: '今天小橘很乖，吃了很多',
        time: '2小时前'
      },
      {
        id: 2,
        catName: '发现新猫咪',
        content: '发现了一只小黑',
        time: '1天前'
      }
    ]
  },

  onLoad() {
    console.log('个人中心页面加载')
    this.loadUserInfo()
    this.checkAdminPermission()
  },

  // 加载用户信息
  loadUserInfo() {
    // 从全局数据获取用户信息
    const app = getApp()
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: {
          nickname: app.globalData.userInfo.nickName,
          avatar: app.globalData.userInfo.avatarUrl || '/images/user1.svg'
        }
      })
      console.log('从全局数据加载用户信息:', app.globalData.userInfo)
    } else {
      // 从本地存储获取用户信息
      const userInfo = wx.getStorageSync('userInfo')
      if (userInfo) {
        this.setData({
          userInfo: {
            nickname: userInfo.nickName,
            avatar: userInfo.avatarUrl || '/images/user1.svg'
          }
        })
        console.log('从本地存储加载用户信息:', userInfo)
      } else {
        console.log('未找到用户信息，使用默认信息')
      }
    }
  },

  onShow() {
    // 页面显示时重新计算未读通知数量和加载发布记录
    this.updateUnreadCount()
    this.loadMyPosts()
  },

  // 更新未读通知数量
  updateUnreadCount() {
    // 这里应该从实际的通知数据中计算未读数量
    // 目前使用模拟数据
    const unreadCount = 0 // 进入通知页面后应该为0
    this.setData({
      unreadCount: unreadCount
    })
  },

  // 加载我的发布记录
  async loadMyPosts() {
    try {
      const app = getApp()
      const openid = app.globalData.openid || wx.getStorageSync('openid')
      
      if (!openid) {
        console.log('未找到用户openid')
        return
      }

      const result = await wx.cloud.callFunction({
        name: 'getPosts',
        data: {
          author: openid
        }
      })

      if (result.result.success) {
        const posts = result.result.data.map(post => ({
          id: post._id,
          catName: post.catInfo ? post.catInfo.name : '未关联猫咪',
          content: post.content,
          time: this.formatTime(post.createTime)
        }))

        this.setData({
          myPosts: posts,
          'stats.posts': posts.length
        })
        console.log('我的发布记录加载成功:', posts)
      } else {
        console.error('获取发布记录失败:', result.result.message)
      }
    } catch (error) {
      console.error('加载发布记录失败:', error)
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

  // 通知
  onNotifications() {
    wx.navigateTo({
      url: '/pages/notifications/notifications'
    })
  },

  // 检查管理员权限
  checkAdminPermission() {
    // 获取当前用户的openid
    const app = getApp()
    const userInfo = app.globalData.userInfo
    
    if (userInfo && userInfo.openid) {
      // 这里设置你的openid作为管理员
      const adminOpenids = [
        'oiAw-13ftBIgj5n_Y9DsxxWDLIDA', // 你的openid
        // 可以添加更多管理员openid
      ]
      
      const isAdmin = adminOpenids.includes(userInfo.openid)
      this.setData({
        isAdmin: isAdmin
      })
      
      console.log('个人中心管理员权限检查:', {
        openid: userInfo.openid,
        isAdmin: isAdmin
      })
    }
  },

  // 跳转到审核管理页面
  onGoToAdmin() {
    if (!this.data.isAdmin) {
      wx.showToast({
        title: '权限不足',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: '/pages/admin/admin'
    })
  },

  // 删除发布
  onDeletePost(e) {
    const postId = e.currentTarget.dataset.id
    const postIndex = this.data.myPosts.findIndex(item => item.id === postId)
    const post = this.data.myPosts[postIndex]
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除这条动态吗？\n"${post.content}"`,
      confirmText: '删除',
      confirmColor: '#FF4444',
      success: (res) => {
        if (res.confirm) {
          // 从数组中移除该项
          const newPosts = this.data.myPosts.filter(item => item.id !== postId)
          const newStats = {
            posts: this.data.stats.posts - 1
          }
          
          this.setData({
            myPosts: newPosts,
            stats: newStats
          })
          
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          })
          
          console.log('删除动态:', postId)
        }
      }
    })
  }
})
