# 云函数说明

## 云函数列表

### 1. login - 用户登录
- 功能：处理用户登录，获取openid
- 触发：用户首次进入小程序

### 2. createCat - 创建猫咪信息
- 功能：添加新发现的猫咪
- 触发：用户点击"发现新猫咪"

### 3. createPost - 发布动态
- 功能：发布猫咪动态
- 触发：用户发布内容

### 4. getNotifications - 获取通知
- 功能：获取用户通知列表
- 触发：用户进入通知页面

### 5. markNotificationRead - 标记通知已读
- 功能：标记通知为已读状态
- 触发：用户查看通知

## 部署说明

1. 在微信开发者工具中右键点击 cloudfunctions 文件夹
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成

## 调用方式

```javascript
// 调用云函数
wx.cloud.callFunction({
  name: 'login',
  success: res => {
    console.log(res.result)
  }
})
```
