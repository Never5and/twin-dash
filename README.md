# 双线飞驰 · Twin Dash

**[在线试玩](https://never5and.github.io/twin-dash/)**　·　[兼容版](https://never5and.github.io/twin-dash/lite/)　·　[触屏图鉴](https://never5and.github.io/twin-dash/guide/)　·　[下载 v4.0.0](https://github.com/Never5and/twin-dash/releases/tag/v4.0.0)　·　[上车与玩法](GUIDE.md)

一块横屏，两名车手。各自在自己的半屏滑动，躲障碍、抢闪电、迎战守关者，跑得更远的一方获胜。也可以独自挑战最佳里程，或练习 100 种触控招式。

![写实版双人和单人车库，赛道上方可以切换难度](preview/garage.jpg)

## 先选难度

在车库赛道列表上方点「简单」或「疾速」。第一次玩默认选中简单，浏览器会记住上次选择。两档成绩分开保存，旧版纪录保留在疾速。

| 规则 | 简单 | 疾速 |
| --- | --- | --- |
| 起始耐久 | 5 格 | 3 格 |
| 起步与常规速度上限 | 72 → 120 km/h | 109 → 约 172 km/h |
| 每升一级的行驶时间 | 24 秒 | 15 秒 |
| 触控挑战 | 时间更长，移动靶更慢，部分题有操作提示 | 保留原版节奏 |
| BOSS 战 | 五招至少命中三招，前两次超时免伤 | 五招全中 |

两档都会逐渐加速、增加障碍密度。每完成两次赛道触控挑战就会遇到一位 BOSS。两名车手拿到同一组随机题，各自计时。每场打满五招，同一局前 20 场会用完全部 100 招。

## 开始比赛

- **同屏双人**　打开[游戏](https://never5and.github.io/twin-dash/)，选择「双人对决」。P1 在左，P2 在右。在「设置 → 触点测试」试试四指同时按下。触点有限时可开启单指辅助。
- **单人挑战**　在超宽屏上可选左侧、居中或右侧操作。点 BOSS 头像直接练习五招，或打开「QTE 图鉴 100」任选一招。
- **双窗口联机**　下载并完整解压 [TwinDash-LAN.zip](https://github.com/Never5and/twin-dash/releases/download/v4.0.0/TwinDash-LAN.zip)，按[车机说明](GUIDE.md#在车机打开)启动。两个窗口连接同一个本地房间，P1 选择赛道、难度和单指辅助，双方各自准备。公开试玩页支持单窗口的单人和同屏双人。
- **离线游玩**　下载 [TwinDash.html](https://github.com/Never5and/twin-dash/releases/download/v4.0.0/TwinDash.html) 或 [TwinDash-lite.html](https://github.com/Never5and/twin-dash/releases/download/v4.0.0/TwinDash-lite.html) 后用浏览器打开。两份文件均内置画面和声音。

车辆自动前进。红叉要左右换道，橙箭头要上滑跳跃，紫箭头要下滑穿过。电脑上可用 WASD 和方向键驾驶，用鼠标操作触控挑战。

> 请仅在车辆安全停放后游玩。已在桌面浏览器模拟超宽屏、多点触控和双窗口联机，尚未在理想实车上验证。

## 四条赛道与守关者

写实版更新了四条赛道的植被、建筑、路面、倒影和光照，并重做了四位守关者与战斗图标。打开车库中的「BOSS 图鉴」可以拖动查看模型、双指缩放、点招式看动作。

| 赛道 | 关键动作 | BOSS |
| --- | --- | --- |
| 晴湾海岸 | 判断快艇停在哪条车道，绕过水雷后跃出漩涡 | 潮钳大王 |
| 枫岚古道 | 看清刀阵高低，换道后立刻下滑穿门 | 绯焰灵狐 |
| 极光雪谷 | 提前瞄准下一个雪门缺口，连续折返 | 冰川巨像 |
| 霓虹空港 | 等追踪光束锁定，再切到相邻车道 | 星环机皇 |

![四条赛道的双人分屏画面](preview/tracks.jpg)

## 看懂触控招式

第 008 招「图形电码」下方只有四枚宝石。按上方提示从左到右点，重练会随机换图形、顺序和位置。简单模式下，停顿片刻会出现提示圈。记忆题与配对题仍需自己判断。

![图形电码的四枚宝石与金色提示圈](preview/shapes.jpg)

- [在线触屏图鉴](https://never5and.github.io/twin-dash/guide/) 可搜索、慢放和切换难度，另有 [100 招与 40 种障碍速查](百招与障碍速查.md)。
- 将[离线触屏图鉴](https://github.com/Never5and/twin-dash/releases/download/v4.0.0/TwinDash-guide.html)与 `TwinDash.html` 放在同一目录，点击图鉴里的「打开游戏」即可进入车库。
- [四赛道演示视频](https://github.com/Never5and/twin-dash/releases/download/v4.0.0/TwinDash-demo.mp4) 为写实版疾速模式的浏览器脚本录制，长约 85 秒，2560 × 720，60 帧。录制时尚未加入难度切换。

## 构建与验证

在仓库根目录用 Python 3.9 或更新版本构建游戏。离线触屏图鉴另需 Node.js 22。

```sh
python build.py
python build.py --lite
python build.py --lan
node handbook/build.cjs
```

GitHub Pages 从 `main` 的 `/docs` 目录发布。更新内容后先构建以下三个入口，再提交。

```sh
python build.py docs/index.html
python build.py --lite docs/lite/index.html
node handbook/build.cjs docs/guide/index.html
```

[开发说明](DEVELOPMENT.md)　·　[素材来源](素材来源.md)　·　[下载文件 SHA-256 校验值](https://github.com/Never5and/twin-dash/releases/download/v4.0.0/SHA256SUMS.txt)
