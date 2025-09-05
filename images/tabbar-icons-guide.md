# TabBar图标说明

## 当前状态
- 已配置底部Tab导航，但暂时没有图标
- 使用纯文字显示：首页、我的

## 如何添加图标

### 1. 图标要求
- 格式：只支持 .png、.jpg、.jpeg
- 尺寸：建议 40x40px 或 81x81px
- 颜色：灰色（未选中）、橙色（选中）

### 2. 需要的图标文件
```
images/
├── home.png          # 首页图标（灰色）
├── home-active.png   # 首页图标（橙色）
├── profile.png       # 我的图标（灰色）
└── profile-active.png # 我的图标（橙色）
```

### 3. 添加图标后的配置
在 app.json 中更新 tabBar 配置：
```json
"tabBar": {
  "color": "#999999",
  "selectedColor": "#FF8A65",
  "backgroundColor": "#FFFFFF",
  "borderStyle": "white",
  "list": [
    {
      "pagePath": "pages/index/index",
      "text": "首页",
      "iconPath": "images/home.png",
      "selectedIconPath": "images/home-active.png"
    },
    {
      "pagePath": "pages/profile/profile",
      "text": "我的",
      "iconPath": "images/profile.png",
      "selectedIconPath": "images/profile-active.png"
    }
  ]
}
```

### 4. 图标设计建议
- 使用简单的线条图标
- 保持一致的视觉风格
- 确保在小尺寸下清晰可见
- 可以使用在线图标生成工具

### 5. 临时方案
目前使用纯文字显示，功能完全正常，只是没有图标装饰。
