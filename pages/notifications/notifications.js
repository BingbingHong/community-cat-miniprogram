// pages/notifications/notifications.js
Page({
  data: {
    notifications: [
      {
        id: 1,
        type: 'like',
        user: '小红',
        avatar: '/images/user2.svg',
        content: '点赞了你的动态',
        postContent: '今天小橘很乖，吃了很多',
        time: '2小时前',
        isRead: false
      },
      {
        id: 2,
        type: 'comment',
        user: '小李',
        avatar: '/images/user1.svg',
        content: '评论了你的动态',
        postContent: '在花园晒太阳，很舒服',
        time: '5小时前',
        isRead: false
      },
      {
        id: 3,
        type: 'like',
        user: '小王',
        avatar: '/images/user2.svg',
        content: '点赞了你的动态',
        postContent: '发现了一只小黑',
        time: '1天前',
        isRead: true
      }
    ]
  },

  onLoad() {
    console.log('通知页面加载')
    // 进入通知页面时，将所有未读通知标记为已读
    this.markAllAsRead()
  },

  // 标记所有通知为已读
  markAllAsRead() {
    const notifications = this.data.notifications.map(item => {
      if (!item.isRead) {
        item.isRead = true
      }
      return item
    })
    
    this.setData({
      notifications: notifications
    })
    
    // 通知个人中心页面更新未读数量
    const pages = getCurrentPages()
    const prevPage = pages[pages.length - 2] // 获取上一个页面（个人中心）
    if (prevPage && prevPage.route === 'pages/profile/profile') {
      prevPage.setData({
        unreadCount: 0
      })
    }
  },

  // 点击通知
  onNotificationTap(e) {
    const notificationId = e.currentTarget.dataset.id
    console.log('点击通知:', notificationId)
    
    // 标记为已读
    const notifications = this.data.notifications.map(item => {
      if (item.id === notificationId) {
        item.isRead = true
      }
      return item
    })
    
    this.setData({
      notifications: notifications
    })
  }
})
