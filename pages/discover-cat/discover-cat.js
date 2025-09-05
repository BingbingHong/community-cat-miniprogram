// pages/discover-cat/discover-cat.js
Page({
  data: {
    catName: '',
    catAppearance: '',
    catHabits: '',
    catArea: '',
    images: []
  },

  onLoad() {
    console.log('发现新猫咪页面加载')
  },

  // 选择图片
  onChooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          images: res.tempFilePaths
        })
      }
    })
  },

  // 输入猫咪姓名
  onNameInput(e) {
    this.setData({
      catName: e.detail.value
    })
  },

  // 输入猫咪长相特征
  onAppearanceInput(e) {
    this.setData({
      catAppearance: e.detail.value
    })
  },

  // 输入猫咪习惯
  onHabitsInput(e) {
    this.setData({
      catHabits: e.detail.value
    })
  },

  // 输入出现区域
  onAreaInput(e) {
    this.setData({
      catArea: e.detail.value
    })
  },

  // 创建猫咪档案
  async onCreateCat() {
    const { catName, catAppearance, catHabits, catArea, images } = this.data
    
    if (!catName.trim()) {
      wx.showToast({
        title: '请输入猫咪姓名',
        icon: 'none'
      })
      return
    }

    if (!catAppearance.trim()) {
      wx.showToast({
        title: '请输入猫咪长相特征',
        icon: 'none'
      })
      return
    }

    if (!catHabits.trim()) {
      wx.showToast({
        title: '请输入猫咪习惯',
        icon: 'none'
      })
      return
    }

    if (!catArea.trim()) {
      wx.showToast({
        title: '请输入出现区域',
        icon: 'none'
      })
      return
    }

    if (images.length === 0) {
      wx.showToast({
        title: '请上传猫咪照片',
        icon: 'none'
      })
      return
    }

    try {
      wx.showLoading({
        title: '创建中...'
      })

      // 上传猫咪头像到云存储
      const avatarUrl = await this.uploadCatAvatar(images[0])
      console.log('猫咪头像上传完成:', avatarUrl)

      // 调用云函数创建猫咪档案
      const result = await wx.cloud.callFunction({
        name: 'createCat',
        data: {
          name: catName.trim(),
          avatar: avatarUrl,
          description: catHabits.trim(),
          area: catArea.trim(),
          habits: catHabits.trim(),
          appearance: catAppearance.trim()
        }
      })

      if (result.result.success) {
        console.log('猫咪档案创建成功:', result.result)
        
        wx.hideLoading()
        wx.showToast({
          title: '提交成功，等待审核！',
          icon: 'success'
        })

        // 返回首页
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('创建猫咪档案失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: error.message || '创建失败，请重试',
        icon: 'none'
      })
    }
  },

  // 上传猫咪头像
  async uploadCatAvatar(imagePath) {
    try {
      // 生成唯一的文件名
      const timestamp = Date.now()
      const randomStr = Math.random().toString(36).substring(2, 8)
      const fileExtension = imagePath.split('.').pop() || 'jpg'
      const app = getApp()
      const openid = app.globalData.openid || wx.getStorageSync('openid') || 'anonymous'
      const cloudPath = `cats/${openid}/${timestamp}_${randomStr}.${fileExtension}`
      
      // 上传到云存储
      const result = await wx.cloud.uploadFile({
        cloudPath: cloudPath,
        filePath: imagePath
      })

      console.log('猫咪头像上传成功:', result.fileID)
      return result.fileID
    } catch (error) {
      console.error('猫咪头像上传失败:', error)
      throw error
    }
  }
})
