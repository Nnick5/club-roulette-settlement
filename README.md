# 俱乐部轮盘机台 · 1:1 复刻代按与零成本合单结算系统

纯离线、零服务器费用、1:1 复刻实体欧式单零电子轮盘机台的俱乐部代按合单与派彩结算成品（`1 CREDIT = RM2`），提供 **客人专用 APK**、**服务员总控 APK** 及 **HTTPS 网页直连版**。

## 安卓 APK 正式版下载（推荐）

打开手机下载中心：<https://nnick5.github.io/club-roulette-settlement/download.html> ，或点击下方直链直接下载安装（两款 App 包名独立，支持装在同一台手机上测试）：

| 应用版本 | 包名 / 桌面图标名 | 体积 | 权限要求 | 1 键直链下载 |
| :--- | :--- | :--- | :--- | :--- |
| **📱 客人下注端 APK** | `com.clubroulette.player` · **轮盘下注** | ~238 KB | **零权限**（无需相机/存储/定位） | [下载 ClubRoulette-Player-v1.0.apk](https://nnick5.github.io/club-roulette-settlement/downloads/ClubRoulette-Player-v1.0.apk) |
| **🎛️ 服务员总控端 APK** | `com.clubroulette.waiter` · **轮盘总控** | ~310 KB | 仅相机扫码权限（离线 `jsQR` 解码） | [下载 ClubRoulette-Waiter-v1.0.apk](https://nnick5.github.io/club-roulette-settlement/downloads/ClubRoulette-Waiter-v1.0.apk) |

> 备用 GitHub 仓库直链：[客人端 APK](https://github.com/Nnick5/club-roulette-settlement/raw/main/downloads/ClubRoulette-Player-v1.0.apk) · [服务员总控 APK](https://github.com/Nnick5/club-roulette-settlement/raw/main/downloads/ClubRoulette-Waiter-v1.0.apk)

### 双 APK 职责与操作说明
- **客人端（轮盘下注）**：界面彻底移除全部服务员后台功能，客人仅可点码下注、撤销/清空、生成**纯离线二维码**与 `R1|...` 注单短代码，并支持一键**复制代码**或调起系统分享面板**直接转发给服务员（微信 / WhatsApp）**。
- **服务员总控端（轮盘总控）**：启动默认受 **4 位 PIN 安全锁**保护（默认密码 `8888`，进入总控底部可改密码或关闭密码锁）。支持**相机纯离线扫码收单**（内置 `jsQR` 引擎，全品牌安卓免 Google 服务可用）、**一键读取剪贴板粘贴合单**、合并总和绿桌照按、点错号码自动回滚重算、**一键分享派彩总单**、历史账单导出至手机 `Downloads/ClubRoulette/`（CSV / JSON）及原生文件选择器恢复备份；顶部还可一键切换内置的**单机多客版**。

---

## 在线打开（GitHub Pages · HTTPS 手机直连）

| 版本 | 在线网址 | 适用场景 |
| :--- | :--- | :--- |
| **安卓 APK 下载中心** | <https://nnick5.github.io/club-roulette-settlement/download.html> | 手机一键下载客人端 / 服务员端 APK |
| **多手机双模式主入口** | <https://nnick5.github.io/club-roulette-settlement/> | 网页端自由切换玩家端与服务员总控 |
| **客人专用网页版** | <https://nnick5.github.io/club-roulette-settlement/player.html> | 发给 iPhone / 免安装客人直接点码出二维码 |
| **服务员总控网页版** | <https://nnick5.github.io/club-roulette-settlement/waiter.html> | 服务员浏览器直连扫码合单与派彩算账 |
| **单机多客下拉切换版** | <https://nnick5.github.io/club-roulette-settlement/single-desk.html> | 一台平板/手机现场切换多位客人落注、封盘、算账 |

---

## 核心亮点

### 1. 1:1 实体轮盘机画面与色彩重塑
- **无缝翡翠绿绒桌布 & 3 套配色一键切换**：经典原机绿 / 尊爵深翠 / 深夜高对比。
- **实体机同款四色筹码 + 高额合单色阶**：`1`（青柠白）、`2`（蓝）、`5`（橙）、`10`（紫）及合单大额色阶（`20+` / `50+` / `100+`）。
- **动态红/黑/绿开奖椭圆 & 轮盘 5 邻号高亮黄弧**：支持直注 (`36×`)、分注 (`18×`)、街注/三注 (`12×`)、角注/前四 (`9×`)、六线 (`6×`)、打/列 (`3×`)、红黑单双大小 (`2×`) 及 `GRAND SERIES`（零边 9粒）/ `ORPHELINS`（肚子边 5粒）/ `TIERS`（五边 6粒）。
- **透视号码模式**：一键半透明筹码，随时看清底号。

### 2. 商用级防错与账务安全
- **4 位服务员总控 PIN 密码锁**：防止误操作修改余额或解除封盘（默认密码 `8888`，总控底部支持改密、一键锁屏或切换免密）。
- **防误点自动回滚重算**：开奖点错号码直接改选即可，系统自动回滚上一笔派彩并重算，绝不重复加分。
- **合单归属即点即查**：服务员在合并绿桌点击任意筹码，立即展示由哪几位客人合压及各自粒数。
- **历史局次账单 & 导出恢复**：实时汇总累计总收、累计总派与场主净盈亏，支持导出 Excel 可直接打开的 **UTF-8 BOM `.csv` 报表**，以及完整账本 **`.json` 备份与导入恢复**。

---

## 本地重新打包 APK

如需自行修改界面并重新编译签名两份 APK（需本机具备 Android SDK `platforms/android-35` 与 `build-tools/35.0.0`、JDK 11+、Node.js 20+）：

```bash
node scripts/build-apks.mjs
```

打包产物会输出至 `dist/ClubRoulette-Player-v1.0.apk` 与 `dist/ClubRoulette-Waiter-v1.0.apk`，自动完成 `zipalign` 与 v2/v3 签名校验。
