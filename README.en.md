<a href="./README.md"><kbd>简体中文</kbd></a> · <a href="./README.en.md"><kbd>English</kbd></a>

# 100B VTubers Assistant

An unofficial Tampermonkey userscript for the browser game [100B VTubers](https://laplace.live/100bv). Current version: **1.4.18**.

**[Open the userscript](./100bv-auto-claim.user.js)**

## Installation

1. Install Tampermonkey in Edge or Chrome. [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/iikmkjmpaadaobahmlepeloendndfphd) · [Chrome Web Store](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
2. If Tampermonkey asks for permission, enable **Allow User Scripts** in its extension details. If your browser does not show that switch, see the [official Tampermonkey instructions](https://www.tampermonkey.net/faq.php?q=Q209).
3. Open the userscript above, click **Raw** on GitHub, and press **Ctrl+A**, then **Ctrl+C** to copy the entire script.
4. Click the Tampermonkey icon → **Create a new script**. Replace the editor template with the copied code and press **Ctrl+S** to save.
5. Open or refresh [100B VTubers](https://laplace.live/100bv), then click **游戏助手** (Game Assistant) in the bottom-right corner. The in-game assistant interface is in Simplified Chinese.

To update an existing copy, open **100B VTubers 市场自动领包** in the Tampermonkey dashboard, replace its code, save, and refresh the game.

## Features

- **Claim and open packs.** With both options enabled, the assistant opens the packs you already have before visiting the market. Level-up chests are claimed together after your inventory runs out.
- **Fast and slow opening.** Fast mode reduces the wait between card reveals. Slow mode keeps the game's animations and gives you time to read each card.
- **Speed control.** The standard speed setting is 300×. With both pack automations active, the assistant collects up to 30 packs or waits roughly eight seconds after the first claim before returning to open them.
- **Trophy assistance.** Covers late-night, early-morning, and consecutive-day openings, plus favoriting, sharing cards, and redeeming gifts. Progress for card sharing is shown in the bottom-right corner.
- **Multiple saves.** Create, duplicate, and switch between local saves. Import or export JSON backups.

Export a JSON backup from the **存档** (Saves) menu before switching browsers or clearing site data.
