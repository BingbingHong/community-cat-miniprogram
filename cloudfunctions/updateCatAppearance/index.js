// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 获取所有猫咪
    const catsResult = await db.collection('cats').get()
    const cats = catsResult.data
    
    console.log('找到猫咪数量:', cats.length)
    
    // 为每个猫咪添加样貌特征
    const updatePromises = cats.map(async (cat) => {
      let appearance = ''
      
      // 根据猫咪名称设置默认样貌特征
      if (cat.name === '小橘2号') {
        appearance = '橘色短毛，体型中等，左耳有一个小缺口，尾巴末端有白色斑点，眼睛是绿色的'
      } else if (cat.name === '小橘') {
        appearance = '橘色短毛，体型中等，性格温顺，喜欢晒太阳'
      } else if (cat.name === '小黑') {
        appearance = '黑色长毛，体型偏瘦，比较胆小，喜欢躲在暗处'
      } else if (cat.name === '小白') {
        appearance = '白色短毛，体型圆润，很亲人，喜欢被抚摸'
      } else {
        // 其他猫咪根据描述生成样貌特征
        if (cat.description) {
          appearance = `${cat.description}，体型中等，性格友善`
        } else {
          appearance = '毛色未知，体型中等，性格友善'
        }
      }
      
      // 更新猫咪信息
      return db.collection('cats').doc(cat._id).update({
        data: {
          appearance: appearance,
          updateTime: new Date()
        }
      })
    })
    
    // 等待所有更新完成
    await Promise.all(updatePromises)
    
    console.log('所有猫咪样貌特征更新完成')
    
    return {
      success: true,
      message: '猫咪样貌特征更新成功',
      updatedCount: cats.length
    }
  } catch (error) {
    console.error('更新猫咪样貌特征失败:', error)
    return {
      success: false,
      message: '更新失败，请重试',
      error: error.message
    }
  }
}
