// pages/publish/publish.js
Page({
  data: {
    catId: '',
    catName: '小橘',
    images: [],
    content: '',
    type: 'daily',
    location: ''
  },

  onLoad(options) {
    const catId = options.catId
    this.setData({
      catId: catId
    })
    console.log('发布页面，猫咪ID:', catId)
    
    // 如果有catId，获取猫咪信息
    if (catId) {
      this.loadCatInfo(catId)
    }
  },

  // 加载猫咪信息
  async loadCatInfo(catId) {
    try {
      const result = await wx.cloud.callFunction({
        name: 'getCats'
      })
      
      if (result.result.success) {
        const cats = result.result.data
        const cat = cats.find(c => c._id === catId)
        
        if (cat) {
          this.setData({
            catName: cat.name
          })
          console.log('获取到猫咪信息:', cat.name)
        } else {
          console.log('未找到猫咪信息，使用默认名称')
        }
      }
    } catch (error) {
      console.error('获取猫咪信息失败:', error)
    }
  },

  // 选择图片
  onChooseImage() {
    wx.chooseImage({
      count: 9,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          images: res.tempFilePaths
        })
      }
    })
  },

  // 输入内容
  onContentInput(e) {
    this.setData({
      content: e.detail.value
    })
  },

  // 选择类型
  onTypeChange(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      type: type
    })
  },

  // 输入位置
  onLocationInput(e) {
    this.setData({
      location: e.detail.value
    })
  },

  // 发布
  async onPublish() {
    const { catId, images, content, type, location } = this.data
    
    if (images.length === 0) {
      wx.showToast({
        title: '请上传照片',
        icon: 'none'
      })
      return
    }

    if (!content.trim()) {
      wx.showToast({
        title: '请输入分享内容',
        icon: 'none'
      })
      return
    }

    try {
      wx.showLoading({
        title: '发布中...'
      })

      // 上传图片到云存储
      const uploadedImages = await this.uploadImages(images)
      console.log('图片上传完成:', uploadedImages)

      // 调用云函数创建动态
      const result = await wx.cloud.callFunction({
        name: 'createPost',
        data: {
          catId: catId || null,
          content: content.trim(),
          images: uploadedImages,
          type: type,
          location: location.trim()
        }
      })

      if (result.result.success) {
        console.log('动态发布成功:', result.result)
        
        wx.hideLoading()
        wx.showToast({
          title: '发布成功',
          icon: 'success'
        })

        // 通知猫咪详情页刷新数据
        const pages = getCurrentPages()
        const prevPage = pages[pages.length - 2] // 获取上一个页面（猫咪详情页）
        console.log('页面栈信息:', pages.map(p => p.route))
        console.log('上一个页面:', prevPage ? prevPage.route : '无')
        
        if (prevPage && prevPage.route === 'pages/cat-detail/cat-detail') {
          console.log('通知猫咪详情页刷新数据')
          if (prevPage.loadPosts) {
            prevPage.loadPosts(prevPage.data.catId)
          }
        }
        
        // 返回上一页
        setTimeout(() => {
          console.log('准备返回上一页')
          wx.navigateBack()
        }, 1500)
      } else {
        throw new Error(result.result.message)
      }
    } catch (error) {
      console.error('发布失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '发布失败，请重试',
        icon: 'none'
      })
    }
  },

  // 上传图片到云存储
  async uploadImages(imagePaths) {
    const uploadPromises = imagePaths.map(async (imagePath, index) => {
      try {
        // 生成唯一的文件名
        const timestamp = Date.now()
        const randomStr = Math.random().toString(36).substring(2, 8)
        const fileExtension = imagePath.split('.').pop() || 'jpg'
        const app = getApp()
        const openid = app.globalData.openid || wx.getStorageSync('openid') || 'anonymous'
        const cloudPath = `posts/${openid}/${timestamp}_${index}_${randomStr}.${fileExtension}`
        
        // 使用微信小程序原生云存储上传
        const result = await wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: imagePath
        })

        console.log('图片上传成功:', result.fileID)
        return result.fileID
      } catch (error) {
        console.error('单张图片上传失败:', error)
        throw error
      }
    })

    return Promise.all(uploadPromises)
  }
})
