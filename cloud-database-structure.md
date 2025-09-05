# 云数据库结构设计

## 集合（Collections）

### 1. users - 用户信息
```json
{
  "_id": "用户唯一ID",
  "openid": "微信openid",
  "nickName": "用户昵称",
  "avatarUrl": "头像URL",
  "createTime": "创建时间",
  "lastLoginTime": "最后登录时间"
}
```

### 2. cats - 猫咪信息
```json
{
  "_id": "猫咪唯一ID",
  "name": "猫咪姓名",
  "avatar": "猫咪头像URL",
  "habits": "生活习惯",
  "area": "出现区域",
  "discoverer": "发现者openid",
  "discoverTime": "发现时间",
  "createTime": "创建时间",
  "updateTime": "更新时间"
}
```

### 3. posts - 动态信息
```json
{
  "_id": "动态唯一ID",
  "catId": "关联的猫咪ID",
  "author": "发布者openid",
  "content": "动态内容",
  "images": ["图片URL数组"],
  "type": "动态类型：daily/health/play",
  "location": "位置信息",
  "createTime": "发布时间",
  "likes": ["点赞用户openid数组"],
  "comments": [
    {
      "author": "评论者openid",
      "content": "评论内容",
      "createTime": "评论时间"
    }
  ]
}
```

### 4. notifications - 通知信息
```json
{
  "_id": "通知唯一ID",
  "receiver": "接收者openid",
  "type": "通知类型：like/comment",
  "sender": "发送者openid",
  "postId": "相关动态ID",
  "content": "通知内容",
  "isRead": "是否已读",
  "createTime": "创建时间"
}
```

## 数据库索引

### users 集合
- openid: 唯一索引

### cats 集合
- discoverer: 普通索引
- createTime: 普通索引

### posts 集合
- catId: 普通索引
- author: 普通索引
- createTime: 普通索引

### notifications 集合
- receiver: 普通索引
- isRead: 普通索引
- createTime: 普通索引
