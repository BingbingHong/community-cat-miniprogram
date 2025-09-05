// pages/index/index.js
Page({
  data: {
    cats: [],
    loading: true,
    isAdmin: false
  },

  onLoad() {
    console.log('首页加载完成')
    this.checkAdminPermission()
    this.loadCats()
  },

  onShow() {
    // 页面显示时重新加载猫咪列表（用于显示新发现的猫咪）
    console.log('首页显示，重新加载猫咪列表')
    this.loadCats()
  },

  // 加载猫咪列表
  async loadCats() {
    try {
      wx.showLoading({
        title: '加载中...'
      })

      // 调用云函数获取猫咪数据
      console.log('尝试调用云函数获取猫咪数据...')
      
      const result = await wx.cloud.callFunction({
        name: 'getCats'
      })

      if (result.result.success) {
        console.log('云函数调用成功，获取到数据:', result.result.data)
        console.log('猫咪数量:', result.result.data.length)
        
        // 处理猫咪数据，确保格式正确
        const cats = result.result.data.map(cat => ({
          _id: cat._id,
          name: cat.name,
          avatar: cat.avatar,
          description: cat.description,
          area: cat.area,
          appearance: cat.appearance,
          lastUpdate: this.formatTime(cat.createTime)
        }))
        
        this.setData({
          cats: cats,
          loading: false
        })
        console.log('处理后的猫咪数据:', JSON.stringify(cats, null, 2))
        console.log('猫咪样貌特征检查:', cats.map(cat => ({ name: cat.name, appearance: cat.appearance })))
        console.log('原始猫咪数据:', JSON.stringify(result.result.data, null, 2))
      } else {
        console.error('获取猫咪列表失败:', result.result.message)
        // 如果云函数失败，使用本地数据作为备用
        this.setData({
          cats: this.getDefaultCats(),
          loading: false
        })
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      this.setData({
        cats: this.getDefaultCats(),
        loading: false
      })
    } finally {
      wx.hideLoading()
    }
  },

  // 获取默认猫咪数据（备用）
  getDefaultCats() {
    return [
      {
        _id: 'default1',
        name: '小橘',
        avatar: '/images/cat1.svg',
        description: '橘色短毛，性格温顺',
        area: '花园、停车场',
        appearance: '橘色短毛，体型中等，性格温顺',
        lastUpdate: '2小时前'
      },
      {
        _id: 'default2',
        name: '小黑',
        avatar: '/images/cat2.svg',
        description: '黑色长毛，比较胆小',
        area: '后门、垃圾箱',
        appearance: '黑色长毛，体型偏瘦，比较胆小',
        lastUpdate: '1天前'
      },
      {
        _id: 'default3',
        name: '小白',
        avatar: '/images/cat3.svg',
        description: '白色短毛，很亲人',
        area: '前门、花坛',
        appearance: '白色短毛，体型圆润，很亲人',
        lastUpdate: '3天前'
      }
    ]
  },

  // 点击猫咪卡片
  onCatTap(e) {
    const catId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/cat-detail/cat-detail?id=${catId}`
    })
  },

  // 检查管理员权限
  checkAdminPermission() {
    // 获取当前用户的openid
    const app = getApp()
    const userInfo = app.globalData.userInfo
    
    if (userInfo && userInfo.openid) {
      // 这里设置你的openid作为管理员
      // 你需要替换成你自己的openid
      const adminOpenids = [
        'oiAw-13ftBIgj5n_Y9DsxxWDLIDA', // 你的openid，从控制台日志中获取
        // 可以添加更多管理员openid
      ]
      
      const isAdmin = adminOpenids.includes(userInfo.openid)
      this.setData({
        isAdmin: isAdmin
      })
      
      console.log('管理员权限检查:', {
        openid: userInfo.openid,
        isAdmin: isAdmin
      })
      
      // 如果不是管理员，显示当前openid供参考
      if (!isAdmin) {
        console.log('当前用户openid:', userInfo.openid, '(如需添加管理员权限，请将此openid添加到adminOpenids数组中)')
      }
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

  // 发现新猫咪
  onDiscoverTap() {
    wx.navigateTo({
      url: '/pages/discover-cat/discover-cat'
    })
  },

  // 更新猫咪样貌特征
  async onUpdateAppearance() {
    try {
      wx.showLoading({
        title: '更新中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'updateCatAppearance'
      })

      if (result.result.success) {
        wx.hideLoading()
        wx.showToast({
          title: '更新成功！',
          icon: 'success'
        })
        
        console.log('样貌特征更新成功:', result.result)
        
        // 重新加载猫咪数据
        setTimeout(() => {
          this.loadCats()
        }, 1000)
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('更新样貌特征失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: error.message || '更新失败',
        icon: 'none'
      })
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
  }
})
