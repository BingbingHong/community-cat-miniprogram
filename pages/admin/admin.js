// pages/admin/admin.js
Page({
  data: {
    pendingCats: [],
    isAdmin: false
  },

  onLoad() {
    console.log('审核管理页面加载')
    this.checkAdminPermission()
  },

  onShow() {
    // 页面显示时重新加载待审核猫咪
    if (this.data.isAdmin) {
      this.loadPendingCats()
    }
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
      
      console.log('审核页面管理员权限检查:', {
        openid: userInfo.openid,
        isAdmin: isAdmin
      })
      
      if (isAdmin) {
        this.loadPendingCats()
      } else {
        wx.showModal({
          title: '权限不足',
          content: '您没有权限访问此页面',
          showCancel: false,
          success: () => {
            wx.navigateBack()
          }
        })
      }
    } else {
      wx.showModal({
        title: '权限不足',
        content: '请先登录',
        showCancel: false,
        success: () => {
          wx.navigateBack()
        }
      })
    }
  },

  // 加载待审核猫咪列表
  async loadPendingCats() {
    try {
      wx.showLoading({
        title: '加载中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'manageCats',
        data: {
          action: 'getPendingCats'
        }
      })

      if (result.result.success) {
        const cats = result.result.data.map(cat => ({
          ...cat,
          createTime: this.formatTime(cat.createTime)
        }))
        
        this.setData({
          pendingCats: cats
        })
        console.log('待审核猫咪加载成功:', cats)
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('加载待审核猫咪失败:', error)
      wx.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  },

  // 审核通过
  async onApprove(e) {
    const catId = e.currentTarget.dataset.id
    const catName = e.currentTarget.dataset.name
    const cat = this.data.pendingCats.find(c => c._id === catId)
    
    if (!cat) return

    try {
      wx.showModal({
        title: '🎉 审核通过',
        content: `确定要通过"${catName}"的审核吗？\n\n通过后，这只猫咪将显示在首页供大家查看。`,
        confirmText: '通过',
        confirmColor: '#4CAF50',
        success: async (res) => {
          if (res.confirm) {
            await this.approveCat(catId, catName)
          }
        }
      })
    } catch (error) {
      console.error('审核通过失败:', error)
    }
  },

  // 拒绝审核
  async onReject(e) {
    const catId = e.currentTarget.dataset.id
    const catName = e.currentTarget.dataset.name
    const cat = this.data.pendingCats.find(c => c._id === catId)
    
    if (!cat) return

    try {
      wx.showModal({
        title: '❌ 拒绝审核',
        content: `确定要拒绝"${catName}"的审核吗？\n\n拒绝后，这只猫咪将不会显示在首页。`,
        confirmText: '拒绝',
        confirmColor: '#F44336',
        success: async (res) => {
          if (res.confirm) {
            await this.rejectCat(catId, catName)
          }
        }
      })
    } catch (error) {
      console.error('拒绝审核失败:', error)
    }
  },

  // 执行审核通过
  async approveCat(catId, catName) {
    try {
      wx.showLoading({
        title: '审核通过中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'manageCats',
        data: {
          action: 'approveCat',
          catId: catId
        }
      })

      if (result.result.success) {
        wx.hideLoading()
        wx.showToast({
          title: `"${catName}"审核通过！`,
          icon: 'success',
          duration: 2000
        })
        
        // 重新加载待审核列表
        setTimeout(() => {
          this.loadPendingCats()
        }, 1000)
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('审核通过失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: error.message || '操作失败',
        icon: 'none'
      })
    }
  },

  // 执行拒绝审核
  async rejectCat(catId, catName) {
    try {
      wx.showLoading({
        title: '拒绝审核中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'manageCats',
        data: {
          action: 'rejectCat',
          catId: catId
        }
      })

      if (result.result.success) {
        wx.hideLoading()
        wx.showToast({
          title: `"${catName}"已拒绝`,
          icon: 'success',
          duration: 2000
        })
        
        // 重新加载待审核列表
        setTimeout(() => {
          this.loadPendingCats()
        }, 1000)
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('拒绝审核失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: error.message || '操作失败',
        icon: 'none'
      })
    }
  },

  // 批量更新现有猫咪为已审核状态
  async onBatchUpdateExisting() {
    try {
      wx.showModal({
        title: '批量更新确认',
        content: '确定要将所有现有猫咪记录更新为"已审核通过"状态吗？\n\n这将让它们显示在首页。',
        confirmText: '确定更新',
        confirmColor: '#4CAF50',
        success: async (res) => {
          if (res.confirm) {
            await this.batchUpdateExistingCats()
          }
        }
      })
    } catch (error) {
      console.error('批量更新失败:', error)
    }
  },

  // 执行批量更新
  async batchUpdateExistingCats() {
    try {
      wx.showLoading({
        title: '更新中...'
      })

      const result = await wx.cloud.callFunction({
        name: 'updateExistingCats',
        data: {}
      })

      if (result.result.success) {
        wx.hideLoading()
        wx.showModal({
          title: '更新成功！',
          content: result.result.message,
          showCancel: false,
          success: () => {
            // 重新加载待审核列表
            this.loadPendingCats()
          }
        })
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('批量更新失败:', error)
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
