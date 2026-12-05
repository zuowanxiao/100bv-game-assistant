<a href="./README.md"><kbd>简体中文</kbd></a> · <a href="./README.en.md"><kbd>English</kbd></a>

# 100B VTubers 游戏助手

为网页版 [100B VTubers](https://laplace.live/100bv) 编写的非官方 Tampermonkey 脚本。当前版本为 **1.4.19**。

**[打开脚本文件](./100bv-auto-claim.user.js)**

## 安装

1. 在 Edge 或 Chrome 安装 Tampermonkey。[Edge 扩展商店](https://microsoftedge.microsoft.com/addons/detail/iikmkjmpaadaobahmlepeloendndfphd) · [Chrome 网上应用店](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
2. 如果扩展提示需要权限，在扩展详情页打开「允许用户脚本」。浏览器没有这个开关时，见 [Tampermonkey 官方说明](https://www.tampermonkey.net/faq.php?q=Q209)。
3. 打开上方脚本文件，点 GitHub 的 **Raw** 查看源码，然后按 **Ctrl+A、Ctrl+C** 复制整份代码。
4. 点击油猴图标 →「添加新脚本」。选中编辑器模板，粘贴代码，再按 **Ctrl+S** 保存。
5. 打开或刷新 [100B VTubers](https://laplace.live/100bv)，在网页右下角点「游戏助手」。

已有旧版时，在油猴管理面板打开「100B VTubers 市场自动领包」，用新版代码替换后保存并刷新游戏页面。

## 功能

- **领包和开包。** 两项同时开启时，先开完手里的包，再到市场补包。升级宝箱在库存开完后集中领取。
- **快慢开包。** 快速模式缩短翻卡等待；慢速模式保留游戏原生动画，并给每张卡留出阅读时间。
- **变速。** 普通变速为 300 倍。自动领包和开包同时开启时，目标攒 30 包，或在领到第一批后等待约 8 秒再返回开包。
- **奖杯辅助。** 包括凌晨、清晨和连续开包，以及收藏、分享卡片和兑换礼物。分享进度显示在右下角。
- **多存档。** 在本机新建、复制和切换存档，也可以导入或导出 JSON 备份。

换浏览器或清除站点数据之前，可以在「存档」菜单导出 JSON 备份。
