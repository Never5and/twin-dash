# 双线飞驰 · Twin Dash

**[在线试玩](https://never5and.github.io/twin-dash/)**　·　[兼容版](https://never5and.github.io/twin-dash/lite/)　·　[下载与演示](https://github.com/Never5and/twin-dash/releases/tag/v3.0.0)　·　[上车与玩法](GUIDE.md)　·　[100 招与 40 种障碍](百招与障碍速查.md)

一块横屏，两名车手。选一辆车，在同一条随机赛道上躲障碍、抢闪电、挑战 Boss，跑得更远的一方获胜。也可以独自挑战最佳里程，或进车库练习任意一招。

![双线飞驰的双人选车和单人车库](preview/garage.jpg)

## 开始比赛

- **一块屏幕**　横屏打开[游戏](https://never5and.github.io/twin-dash/)，选择「双人对决」。左半屏归 P1，右半屏归 P2。先在「设置 → 触点测试」里试试四指同时按下。
- **两块独立屏幕**　下载并解压 [TwinDash-LAN.zip](https://github.com/Never5and/twin-dash/releases/download/v3.0.0/TwinDash-LAN.zip)，按[局域网说明](GUIDE.md#在车机打开)启动，在同一可信网络内分别选择左屏和右屏。公开试玩页支持单个窗口内的单人和双人模式。
- **离线游玩**　下载 [TwinDash.html](https://github.com/Never5and/twin-dash/releases/download/v3.0.0/TwinDash.html) 后用浏览器打开。设备性能有限时可用 [TwinDash-lite.html](https://github.com/Never5and/twin-dash/releases/download/v3.0.0/TwinDash-lite.html)。两份文件均自带模型或投影视图、音乐和音效。
- **单人练习**　在「单人挑战」中点地图的 Boss 头像，或打开「QTE 图鉴 100」选择某一招。点「重练」会重新生成目标。

左右滑动换道，上滑跳跃，下滑穿越。红叉需换道，橙色箭头需跳跃，紫色箭头需下滑。电脑上可用 WASD 和方向键驾驶，触控挑战可用鼠标完成。

> 仅在车辆安全停放时游玩。游戏已在桌面浏览器模拟超宽屏、多点触控和双窗口联机，尚未在理想实车上验证。

## 四条赛道

| 地图 | 关键动作 | Boss |
| --- | --- | --- |
| 晴湾海岸 | 判断快艇停在哪条车道，绕过水雷后跃出漩涡 | 潮钳大王 |
| 枫岚古道 | 看清刀阵的高低，换道后立刻下滑穿门 | 绯焰灵狐 |
| 极光雪谷 | 提前瞄准下一个雪门缺口，连续折返 | 冰川巨像 |
| 霓虹空港 | 等追踪光束锁定，再切到相邻车道 | 星环机皇 |

![四种赛道的双人分屏画面](preview/tracks.jpg)

## 五招击破 Boss

疾速是唯一难度。车速从约 109 km/h 逐渐接近 172 km/h，障碍也会越来越密。每完成两次赛道触控挑战，就会遇到一名 Boss。

每场 Boss 战从五个不同类别各抽一招，五招全中才能击破。同一局前 20 场 Boss 战会用完全部 100 招。每招还会改变目标位置、操作顺序、移动路线或判定时机。双人同题，各自计时。越快完成，越早回到赛道。

![海岸轨迹斩击、古道穿梭、雪谷双指和空港组合挑战](preview/boss.jpg)

[下载 2 分 08 秒游戏演示](https://github.com/Never5and/twin-dash/releases/download/v3.0.0/TwinDash-demo.mp4) · 2560 × 720，60 帧，浏览器脚本操作录制。

## 构建与验证

在仓库根目录用 Python 3.9 或更新版本运行。构建只依赖标准库。

```sh
python build.py
python build.py --lite
python build.py --lan
```

如需更新 GitHub Pages，在提交前运行以下两条命令。Pages 从 `main` 分支的 `/docs` 目录发布。

```sh
python build.py docs/index.html
python build.py --lite docs/lite/index.html
```

[开发说明](DEVELOPMENT.md) 包含代码结构、资源说明、抽题规则、自动化测试和演示录制步骤。下载文件的 SHA-256 校验值见 [SHA256SUMS.txt](https://github.com/Never5and/twin-dash/releases/download/v3.0.0/SHA256SUMS.txt)。

