# 部署到手机使用说明

## 方法一：本地部署（推荐用于测试）

### 1. 在Mac/Windows上部署
使用Python简单HTTP服务器：

```bash
# Python 3
python3 -m http.server 8000

# 或 Python 2
python -m SimpleHTTPServer 8000
```

然后在手机浏览器访问：`http://电脑IP地址:8000`

### 2. 查看电脑IP地址
- Mac: `ifconfig | grep "inet "` 
- Windows: `ipconfig`

## 方法二：免费托管（永久可用）

### 推荐平台：
1. **GitHub Pages** (免费，最简单)
2. **Vercel** (免费，自动部署)
3. **Netlify** (免费，拖拽部署)
4. **Firebase Hosting** (免费)

## 方法三：打包成手机应用（iOS/Android）

### 使用 Tauri (推荐，轻量级)
```bash
# 安装 Tauri CLI
npm install -g @tauri-apps/cli

# 创建应用
tauri init

# 构建应用
tauri build
```

## PWA 安装到手机

应用已经配置为 PWA (渐进式Web应用)，支持：

### iOS (iPhone/iPad)
1. 用Safari打开网页
2. 点击底部"分享"按钮
3. 选择"添加到主屏幕"
4. 现在可以像原生应用一样使用

### Android
1. 用Chrome打开网页
2. 点击右上角"菜单"
3. 选择"添加到主屏幕"或"安装应用"
4. 现在可以像原生应用一样使用

## 访问方式

### 本地网络访问
- 确保手机和电脑在同一WiFi
- 访问电脑IP地址：`http://192.168.x.x:8000`

### 在线访问
部署到云端后，直接用手机浏览器访问域名即可

## 文件结构

```
计时报数/
├── index.html          # 主页面
├── style.css          # 样式
├── script.js          # 逻辑
├── sound-config.js    # 音效配置
├── manifest.json      # PWA配置
├── service-worker.js  # 离线支持
└── sounds/            # 音效文件夹
```

## 完整部署流程（GitHub Pages示例）

```bash
# 1. 创建GitHub仓库
git init
git add .
git commit -m "初始提交"
git remote add origin https://github.com/用户名/仓库名.git
git push -u origin main

# 2. 在GitHub设置中启用Pages
# 3. 访问 https://用户名.github.io/仓库名/
```

## 注意
- PWA需要HTTPS才能安装（GitHub Pages自动提供）
- 本地测试需要启用HTTPS或使用localhost

