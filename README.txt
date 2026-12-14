MONEO v2 - iPhone PWA

文件：
index.html / styles.css / app.js / manifest.webmanifest / sw.js / icons

升级功能：
- 每日账单分组（按日期汇总当天收入和支出）
- 本期支出预算、使用比例、剩余金额和80%/100%状态提示
- 自定义周期开始日期与结束日期；每期由用户手动设置
- 本地 localStorage 保存；Service Worker 离线缓存
- 旧版 moneo_data_v1 数据兼容，原有交易、存款、负债和主题保留

更新：
把本文件夹内所有文件上传到原 GitHub 仓库根目录并覆盖同名文件，提交后等待 Pages 自动部署。
建议升级前在旧版设置中先导出 JSON 备份。升级后首次打开需联网加载新版；如仍显示旧页面，关闭主屏幕应用并重新打开，或在 Safari 刷新一次。
离线使用需先在线成功打开新版一次。数据保存在当前设备浏览器本地，请定期导出备份。