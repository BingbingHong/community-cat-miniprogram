// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    const { fileContent, fileName } = event
    
    // 生成唯一的文件名
    const timestamp = Date.now()
    const randomStr = Math.random().toString(36).substring(2, 8)
    const fileExtension = fileName.split('.').pop() || 'jpg'
    const cloudFileName = `posts/${wxContext.OPENID}/${timestamp}_${randomStr}.${fileExtension}`
    
    // 上传到云存储
    const result = await cloud.uploadFile({
      cloudPath: cloudFileName,
      fileContent: Buffer.from(fileContent, 'base64')
    })
    
    console.log('图片上传成功:', result.fileID)
    
    return {
      success: true,
      message: '图片上传成功',
      fileID: result.fileID,
      cloudPath: cloudFileName
    }
  } catch (error) {
    console.error('图片上传失败:', error)
    return {
      success: false,
      message: '图片上传失败，请重试',
      error: error.message
    }
  }
}
