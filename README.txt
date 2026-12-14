MONEO iPhone PWA 部署说明

文件内容
- index.html / styles.css / app.js：应用本体
- manifest.webmanifest：主屏幕应用配置
- sw.js：离线缓存
- icon-192.png / icon-512.png：应用图标

重要说明
1. 这是一个可部署的 PWA 项目，不是 Apple App Store 原生安装包。
2. 账单保存在当前浏览器/安装版的本地存储中。清理 Safari 网站数据、卸载/重置或更换设备可能导致本地数据丢失，请定期在「设置 > 导出备份」保存 JSON 文件。
3. 首次部署必须通过 HTTPS 地址访问，不能直接用 file:// 打开。
4. 建议用 GitHub Pages 或 Netlify 部署整个文件夹内容。部署后在 iPhone Safari 打开 HTTPS 地址，点分享 > 添加到主屏幕。
5. iOS 的 PWA 离线能力受系统缓存策略影响；首次需联网打开一次。

GitHub Pages 简要步骤
- 登录 GitHub，新建一个公开仓库，例如 moneo-app。
- 将本文件夹内所有文件上传到仓库根目录。
- 仓库 Settings > Pages > Deploy from a branch，选择 main / root 并保存。
- 等待生成 HTTPS 页面地址，再用 iPhone Safari 打开并添加到主屏幕。

主题
设置页可切换：雾白灰（默认）、暖白纸感、夜间深色。
主题设置只改变 App 页面，不改变桌面图标。
