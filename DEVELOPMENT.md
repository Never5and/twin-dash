# 双线飞驰 · 疾速版

本项目面向横向 32∶9 多点触屏。单人模式提供全景跑酷和四场 Boss 练习，双人模式可在同一窗口分屏对决或使用局域网的两个窗口。三辆主车复用了先前《末路狂飙》项目的外观模型，本包包含可直接构建游戏的车身网格和所有运行时资源。

## 构建

解压后在此目录运行。只需 Python 3.9 或更新版本及其标准库。

```sh
python build.py
python build.py --lite
python build.py --lan
```

- `TwinDash.html` 是完整的单文件离线游戏。WebGL 2 或模型解压不可用时会自动使用兼容画面。在文件地址末尾加 `#lite` 也可以指定兼容画面。
- `TwinDash-lite.html` 只包含兼容画面所需的素材，不加载车身三维顶点数据。
- `--lan` 在 `lan/` 生成 `game.html` 与 `index.html`，和同目录的 `start.py`、`room.py`、`双击启动.cmd` 放在一起。可将轻量文件复制为 `lan/game-lite.html`。使用方法见 `lan/先读我.txt`。
- 用 `python -I -B -X utf8 lan/start.py --local` 仅在电脑自身开启局域网版测试入口。使用两个同时可见的浏览器窗口选择 P1 和 P2。去掉 `--local` 后可选择私有局域网地址。启动程序仅提供游戏和本次会话的同步，不提供文件夹浏览。
- 如在 macOS 或 Linux 上使用，Python 命令可能是 `python3`。

## 代码与素材

| 文件 | 用途 |
| --- | --- |
| `src/shell.html`、`src/style.css`、`src/ui.js`、`src/icons.js` | 页面外壳、选车、HUD、QTE、设置、触点测试、结算 |
| `src/sim.js` | 1/120 秒固定步长、逐车状态、碰撞、追分与胜负 |
| `src/tracks.js` | 4 张地图、40 种障碍、动态锁定、分组生成与追赶回收 |
| `src/skills100.js`、`src/trial.js` | 100 条独立规则、抽取和随机参数、触屏手势判定、分步输入与限时 |
| `src/encounter.js` | 每场 Boss 的五个触控任务、赛道突袭、反击、击破与撤退 |
| `src/guardians.js` | 潮钳大王、绯焰灵狐、冰川巨像、星环机皇的三维网格，独立关节和战斗动作 |
| `src/battleui.js`、`src/trialview.js` | 五次命中状态、触控目标、剩余时间、轨迹、时机带、打击特效和结果提示 |
| `src/forms.js`、`src/engine.js`、`src/glsl.js` | 几何生成、车辆数据解包、实例化绘制、分屏投影、动画渲染材质、实时阴影 |
| `src/landscapes.js`、`src/details.js` | 四组不同的地形、建筑、植被、路面和移动景物 |
| `src/obstacles.js`、`src/special.js`、`src/trackmeshes.js` | 40 种分地图障碍的几何、运动、预警标志及闪电 |
| `src/lite.js`、`assets/atlas.json` | Canvas 兼容渲染。183 张带透明通道的投影视图来自同一套程序化模型及车辆网格 |
| `src/effects.js`、`src/sound.js` | 路面粒子、速度线、碰撞反馈、Web Audio 配乐与分侧声像 |
| `src/game.js` | 触点归属、手势、键盘、控制流程、自适应分辨率和图形设备恢复 |
| `assets/fleet.json`、`assets/fleet.gz` | 先前车辆网格的压缩外观数据、量化参数、车长、轴距及轮胎半径 |
| `assets/sky0.webp` 至 `assets/sky3.webp` | 内置 ImageGen 生成的海岸、古道、雪谷和空港远景。依次对应 `assets/art-prompts.txt` 的四条完整提示词 |
| `assets/sprint.mp3`、`assets/actions.mp3` | Sound 生成并为本作整理的原创配乐循环与动作音效 |
| `lan/link.js`、`lan/link.css`、`lan/welcome.html` | 可选双窗口客户端和选择入口，只在局域网版本构建时合入 |

### 车辆层次

车库使用精细外观，比赛使用轻量外观和实时转动的轮组。下表为各运行时网格包含车轮后的三角形数量。

| 车型 | 车库 | 比赛 |
| --- | ---: | ---: |
| MEGA Home | 413,376 | 93,658 |
| L9 Livis | 216,016 | 51,785 |
| i6 Max | 150,783 | 70,402 |

`fleet.gz` 包含经差分及字节分组的顶点与索引。解包入口是 `carsFrom`。本包保存游戏所用的模型数据，不依赖旧工程路径，也不需要下载外部库。建模、车辆涂装或材质发生变化时，先构建开发页，再运行 `node test/bake.cjs` 重新生成兼容画面素材，然后重新构建正式版。

### 行驶、赛道和出招

- 只有疾速一个难度。普通行驶用时记为 `t`。速度和赛道间距使用同一条曲线 `f = 1 − exp(−t / 49)`。基础速度为 `30.4 + 17.4 × f` 米每秒，间距系数为 `1 − 0.244 × f`。等级显示每 15 秒升一级，最高 LV.7。冲刺额外提速 21.2%，仍要避障。
- 实际里程 `z` 加上 `v × dt`，赛道坐标 `roadZ` 加上 `v × dt / space`。渲染、提示、碰撞共用 `ahead`。双方共用赛道种子，按最慢存活玩家的位置回收越过的对象。
- 每排的三个格子 `cells` 从左到右表示开放、换道、上滑或下滑，用 `.`、`X`、`U`、`D` 表示。雪门在相邻车道间生成两到三步折返。空港追踪束和双锁在临近车辆时分别锁住每名玩家的位置。重复跳跃或下滑、连续换两道后立刻跳跃等组合都有额外间隔。
- 按「赛道突袭、赛道突袭、Boss」循环。首轮三段分别至少有 3、4、4 排障碍，随后增加到每段 5 或 6 排，雪门可生成额外排。两次连续赛道 QTE 成功给一层护盾，反击或碰撞先消耗护盾。
- `SKILLS` 中每条记录包含名字、训练说明和独立生成函数。分 10 大类，每类 10 招。判定层复用点选、沿线绘制、滑动、拖放、时机、长按和双指七类输入，游戏规则可组合多个步骤。随机内容包括布局、轨迹、时序、读取规则内的指令、正确集合、目标运动和节拍。
- `dealBoss` 在每轮内随机排列 10 类，每类内部各自洗牌，取前五类和后五类分别组成两次 Boss 战。同一局连续 20 场 Boss 战用完 100 招，之后重新洗牌。`dealRoad` 独立取样，避开本轮另一次突袭、上场和下场 Boss 的招式。`handSeed` 根据局种子、地图、场次、题号及模式生成实际操作。两个玩家采用相同输入参数，计时、手势和响应分别处理。
- 每场 Boss 必定出完 5 招。少一次成功就无法击破。最后一格耐久被反击耗尽时，在本场结束时再出局。Boss 练习有 5 格练习耐久。首战时限系数 0.979，此后每场降低 0.041，最低 0.842。预览时长不会随难度压缩。练习只记五招全中的最快时间，单招练习记录是否通过。
- 画布局部坐标纵向按 1000 单位计算，横向以玩家视图中心为原点。屏幕较窄时按同一系数压缩场内横坐标并逆变换触点。Pointer Events 以起点分配玩家并捕获指针，抬起、系统取消和暂停各自处理。单指辅助在双指题中临时锁住先完成的一侧，操作时间不变。
- 32∶9 等超宽屏的单人操作区可以左移或右移。双人同屏使用一个 WebGL 上下文和分区裁剪。触点测试可以检查同屏四指。控制键只在行驶时使用。游戏、图鉴和练习不需要网络请求。
- 版本使用独立本地存储键 `twindash.duet.3`。如果旧版设置可见，会沿用选车、涂装、地图、控制方式、声音和画质。旧版历史成绩与新版分开。

### 双窗口局域网

两个窗口运行各自的碰撞和 QTE 逻辑。主机同步起跑时刻、随机种子、地图、选车、辅助设置、准备状态、里程、耐久、Boss 命中和结算。P1 选择地图与单指辅助，双方都准备后开赛。短时断线会暂停，重载游戏页会回到选车。每次启动生成六位会话编号，所有房间状态都在内存中。服务使用局域网 HTTP，仅用于可信私人环境，不要映射到公网。没有防作弊服务器。

## 验证

解压后可在项目根目录用 Node.js 22 执行逻辑回归测试。第一组无需浏览器或额外 npm 包。

```sh
node test/rules.cjs
node test/boss-rules.cjs
node test/sim.cjs
node test/deck.cjs 512
node test/endurance.cjs 96 9700
node test/catalog.cjs
```

- `rules` 遍历四张地图和不同种子，验证障碍种类、可用车道、动态锁定、相邻排次间隔、速度和冲刺碰撞。
- `boss-rules` 检查 2,840 组抽取、468 场成功或失败的战斗、100 个单招练习、双人状态隔离、单触点限制与提前触发。
- `sim` 覆盖双人过关、一侧出局后继续、收下胜利、同米平局与单人结算。
- `deck` 使用 512 个随机种子分别按双指和单指辅助操作每一招，在最紧时限下模拟 102,400 次成功输入和 51,200 次超时。检查命中、点选目标位置、操作生成差异、同种子复现和首次 20 场不重复。
- `endurance` 在 384 局中模拟行驶约 372 万米，通过 83,761 排障碍与 4,713 场 Boss 战。参考输入延迟 246 毫秒，采样 60 Hz。数字用于检查能否通过，无法预测真实玩家的成绩。
- `catalog` 从当前题库与赛道定义输出 `catalog.md`，可同附带的「百招与障碍速查.md」对照。

可选的浏览器测试需要 Playwright for Node.js 与 Chromium 或 Chrome。可用 `PLAYWRIGHT_PATH` 指向本机 Playwright 模块，`CHROME` 指向浏览器，`PYTHON` 指向 Python。开发构建会载入测试入口，正式构建不会。局域网测试通过本机回环地址启动临时服务，完成后停止服务。

```sh
python build.py --dev
node test/qa.cjs
node test/hands-dom.cjs
node test/battle-touch.cjs
node test/hazards.cjs
node test/layout.cjs
node test/seat.cjs
node test/compat.cjs
node test/recovery.cjs
node test/bench.cjs
node test/cards.cjs
python build.py --lan --dev
node test/lan-boss.cjs
node test/reconnect.cjs
python build.py
python build.py --lan
node test/offline.cjs
node test/boss-release.cjs
node test/lan-release.cjs
```

- `hands-dom` 用 Pointer Events 遍历五种横屏布局和单人左右操作区。`battle-touch` 用浏览器触控模拟协议分屏执行所有 100 招。设置环境变量 `LITE=1` 可复测兼容渲染。`qa` 测试跨中线滑动、同时四指、触点取消、暂停、图鉴重练与车型模式恢复。
- `hazards` 逐一渲染 40 种障碍。`layout` 检查多个分辨率的触控中心与内容边界。`compat` 和 `recovery` 验证降级路径。`cards` 录制从正常操作得到的选车、赛道、Boss 画面。`bench` 的帧率只反映运行测试的设备。
- `lan-boss` 同时打开 3D 和兼容窗口，以输入回放通过两次突袭和五次 Boss 攻击，核对两个页面的题号和分数。`reconnect` 验证断网暂停和恢复。`offline`、`boss-release`、`lan-release` 直接打开正式版。`boss-release` 从已绘制的画面中定位两枚目标，完成双指练习并检查再抽取。
- 生成演示可先运行 `python build.py --dev` 和 `node test/storyboard.cjs`。随后运行 `node test/movie.cjs` 录制 2560 × 720 画面，再运行 `python video/mix.py` 按实际事件时刻混入游戏原声。预览时分别添加 `--preview`。视频步骤需要 FFmpeg 和 NumPy，离线游戏不依赖它们。演示由脚本操作游戏，触点标记仅供观看。

仅限车辆安全停放时游玩。尚未在理想车机上实测。浏览器权限、触点数量、跨屏方式与实际渲染性能以设备为准。
