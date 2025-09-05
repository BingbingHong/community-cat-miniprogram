// pages/settings/settings.js
Page({
  data: {
    settings: [
      {
        id: 'profile',
        title: '个人资料',
        icon: '👤',
        desc: '修改头像、昵称等'
      },
      {
        id: 'privacy',
        title: '隐私设置',
        icon: '🔒',
        desc: '控制动态可见性'
      },
      {
        id: 'notification',
        title: '通知设置',
        icon: '🔔',
        desc: '管理推送通知'
      },
      {
        id: 'about',
        title: '关于我们',
        icon: 'ℹ️',
        desc: '应用信息、版本等'
      }
    ]
  },

  onLoad() {
    console.log('设置页面加载')
  },

  // 点击设置项
  onSettingTap(e) {
    const settingId = e.currentTarget.dataset.id
    console.log('点击设置项:', settingId)
    
    switch(settingId) {
      case 'profile':
        wx.showToast({
          title: '个人资料功能开发中',
          icon: 'none'
        })
        break
      case 'privacy':
        wx.showToast({
          title: '隐私设置功能开发中',
          icon: 'none'
        })
        break
      case 'notification':
        wx.showToast({
          title: '通知设置功能开发中',
          icon: 'none'
        })
        break
      case 'about':
        wx.showToast({
          title: '关于我们功能开发中',
          icon: 'none'
        })
        break
    }
  }
})
