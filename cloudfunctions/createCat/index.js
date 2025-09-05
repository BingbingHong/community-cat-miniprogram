// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    const { name, avatar, description, area, habits, appearance } = event
    
    // 验证必要参数
    if (!name || name.trim() === '') {
      return {
        success: false,
        message: '猫咪姓名不能为空'
      }
    }
    
    if (!description || description.trim() === '') {
      return {
        success: false,
        message: '猫咪描述不能为空'
      }
    }
    
    if (!appearance || appearance.trim() === '') {
      return {
        success: false,
        message: '猫咪长相特征不能为空'
      }
    }
    
    // 检查是否已存在同名猫咪
    const existingCat = await db.collection('cats').where({
      name: name.trim()
    }).get()
    
    if (existingCat.data.length > 0) {
      return {
        success: false,
        message: '已存在同名猫咪，请使用不同的名字'
      }
    }
    
    // 创建猫咪数据
    const catData = {
      name: name.trim(),
      avatar: avatar || '/images/cat-default.svg',
      description: description.trim(),
      area: area ? area.trim() : '',
      habits: habits ? habits.trim() : '',
      appearance: appearance ? appearance.trim() : '',
      discoverer: wxContext.OPENID,
      status: 'pending', // 审核状态：pending(待审核), approved(已通过), rejected(已拒绝)
      discoverTime: new Date(),
      createTime: new Date(),
      updateTime: new Date()
    }
    
    // 保存到数据库
    const result = await db.collection('cats').add({
      data: catData
    })
    
    console.log('猫咪创建成功:', result._id)
    
    return {
      success: true,
      message: '猫咪发现成功',
      catId: result._id,
      data: {
        ...catData,
        _id: result._id
      }
    }
  } catch (error) {
    console.error('创建猫咪失败:', error)
    return {
      success: false,
      message: '创建失败，请重试',
      error: error.message
    }
  }
}
