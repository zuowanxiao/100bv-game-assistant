<a href="./README.md"><kbd>简体中文</kbd></a> · <a href="./README.en.md"><kbd>English</kbd></a>

# 100B VTubers 游戏助手

为网页版 [100B VTubers](https://laplace.live/100bv) 编写的非官方 Tampermonkey 脚本。当前版本为 **1.5.0**。

**[安装或更新脚本](https://raw.githubusercontent.com/zuowanxiao/100bv-game-assistant/refs/heads/main/100bv-auto-claim.user.js)**

## 安装

1. 在 Edge 或 Chrome 安装 Tampermonkey。[Edge 扩展商店](https://microsoftedge.microsoft.com/addons/detail/iikmkjmpaadaobahmlepeloendndfphd) · [Chrome 网上应用店](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
2. 如果扩展提示需要权限，在扩展详情页打开「允许用户脚本」。浏览器没有这个开关时，见 [Tampermonkey 官方说明](https://www.tampermonkey.net/faq.php?q=Q209)。
3. 用装了油猴的浏览器打开上方链接，在油猴页面点「安装」。已有旧版时点「覆盖更新」（Overwrite）。
4. 打开或刷新 [100B VTubers](https://laplace.live/100bv)，在网页右下角点「游戏助手」。

从 v1.4.21 起，油猴可以通过上方链接定期检查 GitHub 上的新版本。之前复制源码安装的用户，可以从上方链接覆盖一次。检查频率和是否自动安装由你的油猴设置决定。

## 功能

- **领包和开包。** 两项同时开启时，先开完手里的包，再到市场补包。升级宝箱在库存开完后集中领取。
- **快慢开包。** 快速模式缩短翻卡等待；慢速模式保留游戏原生动画，并给每张卡留出阅读时间。
- **超大稀有包。** 自动开包支持十张卡的独立结果页。快速模式使用游戏的「跳过」，慢速模式等卡片展示结束再收卡。
- **变速。** 普通变速为 300 倍。自动领包和开包同时开启时，目标攒 30 包，或在领到第一批后等待约 8 秒再返回开包。
- **奖杯辅助。** 包括凌晨、清晨和连续开包，以及收藏、分享卡片和兑换礼物。分享进度显示在右下角。
- **多存档。** 在本机新建、复制和切换存档，也可以导入或导出 JSON 备份。

换浏览器或清除站点数据之前，可以在「存档」菜单导出 JSON 备份。
