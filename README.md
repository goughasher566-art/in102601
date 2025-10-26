# AI-Powered Stocks Analysis Landing Page

这是一个AI股票分析落地页，专为GitHub + Vercel部署优化。

## 部署说明

### 方法1: 直接部署到Vercel

1. 将整个`gver1`文件夹上传到GitHub仓库
2. 在Vercel中导入GitHub仓库
3. 选择`gver1`作为根目录
4. 点击部署

### 方法2: 使用Vercel CLI

```bash
# 安装Vercel CLI
npm i -g vercel

# 在gver1目录下运行
cd gver1
vercel

# 按照提示完成部署
```

## 文件结构

```
gver1/
├── index.html          # 主页面文件
├── vercel.json         # Vercel配置文件
├── README.md           # 说明文档
└── assets/             # 资源文件目录
    ├── 1.js           # 跳转链接管理脚本
    ├── app.js         # 应用逻辑脚本
    ├── all.min.css    # 样式文件
    ├── 1882857329140768 # 其他资源
    ├── fbevents.js.下载 # Facebook事件脚本
    └── icons/         # 图标文件
        ├── chart-line.svg
        ├── custom-icons.css
        ├── report.svg
        └── whatsapp.svg
```

## 功能特性

- ✅ 响应式设计，支持移动端
- ✅ Google Ads转换追踪
- ✅ 跳转链接统一管理
- ✅ 性能优化
- ✅ 安全头部配置

## 配置说明

### 修改跳转链接

编辑 `assets/1.js` 文件中的 `JUMP_CONFIG.mainUrl` 配置：

```javascript
const JUMP_CONFIG = {
    mainUrl: 'https://your-target-url.com', // 修改这里
    // ... 其他配置
};
```

### Google Ads转换追踪

在 `assets/1.js` 中配置您的Google Ads转换ID和标签：

```javascript
googleAds: {
    conversionId: 'AW-XXXXXXXXXX', // 替换为您的转换ID
    conversionLabel: 'xxxxxxxxxxxxxxxx', // 替换为您的转换标签
    // ... 其他配置
}
```

## 注意事项

1. 确保所有资源文件路径正确
2. 部署前测试所有功能
3. 配置正确的Google Ads转换追踪
4. 定期更新跳转链接

## 技术支持

如有问题，请检查：
- 浏览器控制台错误信息
- Vercel部署日志
- 网络连接状态
