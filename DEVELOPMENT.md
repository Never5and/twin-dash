# 理想大逃亡 · 写实版

面向横向 32∶9 多点触屏的三车道竞速游戏。单人挑战、同屏双人、双窗口对决共用四条路线，车库赛道上方可选「简单」和「疾速」。新开游戏默认简单，之后记住选择。开赛前请先停稳车辆。

## 看新版

- 在单窗口车库点「BOSS 图鉴」。四个模型使用与比赛相同的几何、关节和灯光。单指拖动、双指缩放、点招式名演示，眼睛按钮可隐藏控制栏。「复位」恢复视角。退出不改变原来的选车和选图。
- 点「QTE 图鉴」第一类第 008 招「图形电码」。从符号库随机取四个不同图案，打乱键位和顶部密码。上排提示仅用于阅读，点下面的四个宝石按钮。多组题分步呈现，配对每次两对，纯数字题保持原规则。
- 远山和天空采用四张专门生成的远景图。近、中景及 BOSS 由 WebGL 2 实时渲染。车身环境反射、湿地与海面倒影、阴影和植被细节随渲染档位变化。兼容画面由原模型的透明切片组装，图鉴支持平移和缩放，不能转到背面。
- 首次进入会按设备选择流畅、均衡或高画质。可在车库齿轮里随时换档。旧版「精细」对应「高画质」。画质只影响渲染，触控坐标和比赛进度独立管理。
- 选车时可拖动三款车查看轮毂。高画质只对车辆区域提高采样密度，两个玩家轮流复用同一块渲染缓冲。单人在大连屏或已配对的全景画面首次使用时，操作区默认靠左，可改为居中或靠右。双人比赛按暂停时，整张菜单跟随发起暂停的玩家，避免「继续比赛」跨过中缝。
- 车身使用原《末路狂飙》工程转换的三辆车，部分材质、场景组件和扫描模型来自本地《林间来信·四季版》工程。详细来源见 [素材来源](素材来源.md)。

## 构建

解压后在此目录运行。只需 Python 3.9 或更新版本及其标准库。

```sh
python build.py
python build.py --lite
python build.py --lan
```

- `TwinDash.html` 内置设备选择页和完整游戏。无法启用 WebGL 2 时会自动切换为兼容画面。单机可离线游玩。联网时主动点「双屏联机」才会从本地文件进入在线游戏厅配对。
- 网页版保留 `docs/index.html`、`docs/lite/index.html` 的设备入口和 `docs/lite/run.html` 的跳转。使用 `python build.py --pages docs/run.html` 生成它们共用的游戏本体。
- `TwinDash-lite.html` 只包含兼容画面所需的素材，不加载车身三维顶点数据。打开完整离线文件时也可在地址末尾加 `#lite`。
- `--lan` 在 `lan/` 生成 `game.html` 与 `index.html`，和同目录的 `start.py`、`room.py`、`双击启动.cmd` 放在一起。可将轻量文件复制为 `lan/game-lite.html`。使用方法见 `lan/先读我.txt`。
- 用 `python -I -B -X utf8 lan/start.py --local` 仅在电脑自身开启局域网版测试入口。使用两个同时可见的浏览器窗口选择 P1 和 P2。去掉 `--local` 后可选择私有局域网地址。启动程序仅提供游戏和本次会话的同步，不提供文件夹浏览。
- 如在 macOS 或 Linux 上使用，Python 命令可能是 `python3`。

## 可选的离线触屏图鉴

安装 Node.js 22 后在项目根目录运行 `node handbook/build.cjs`，生成 `TwinDash-guide.html`。打开它即可看全部招式的原速或慢动作演示。可切换简单和疾速、启用单指辅助、拖动进度、随机出题、搜索招式和查看 40 种障碍实战图。图鉴不写入游戏存档。「打开游戏」链接指向同目录的 `TwinDash.html`。

- `handbook/preview.js` 使用游戏本身的手势规则、画面和 `test/hand-pilot.cjs` 的触点回放。每轮通过判定后才显示。示范速度只影响播放。
- `handbook/plates/hz00.webp` 等 20 张图来自 `node test/hazards.cjs` 生成的左右分屏截图，每张对应两个障碍。替换素材时保留 1600 × 450 像素和原图顺序。
- 修改题库后先运行 `node test/catalog.cjs 百招与障碍速查.md` 更新说明，再构建图鉴。图鉴与游戏可分开构建。

## 代码与素材

| 文件 | 用途 |
| --- | --- |
| `src/shell.html`、`src/style.css`、`src/ui.js`、`src/icons.js` | 页面外壳、选车、HUD、QTE、设置、触点测试、结算 |
| `src/sim.js` | 1/120 秒固定步长、逐车状态、碰撞、追分与胜负 |
| `src/tracks.js` | 4 张地图、40 种障碍、动态锁定、分组生成与追赶回收 |
| `src/skills100.js`、`src/trial.js` | 100 条独立规则、抽取和随机参数、触屏手势判定、分步输入与限时 |
| `src/encounter.js` | 每场 Boss 的五个触控任务、赛道突袭、反击、击破与撤退 |
| `src/guardians.js`、`src/carapace.js`、`src/vulpes.js`、`src/glacier.js`、`src/astral.js`、`src/gallery.js` | 潮钳大王、绯焰灵狐、冰川巨像、星环机皇的三维网格，独立关节和战斗动作 |
| `src/battleui.js`、`src/trialview.js`、`src/jewels.js`、`src/sigils.js` | 五次命中状态、触控目标、剩余时间、轨迹、时机带、打击特效和结果提示 |
| `src/forms.js`、`src/wheels.js`、`src/engine.js`、`src/glsl.js` | 几何生成、车辆数据解包、实例化绘制、分屏投影和着色器共用函数 |
| `src/optics.js`、`src/pipeline.js`、`src/levels.js`、`src/post.js` | 纹理阵列、反射、阴影、远近网格、抗锯齿及屏幕空间遮蔽 |
| `src/paint.js`、`src/asphalt.js`、`src/surfaces.js`、`src/shells.js` | 车漆、路面、海水、植被、建筑和 BOSS 的材质着色 |
| `src/sculpt.js`、`src/library.js`、`assets/scan.gz`、`assets/light/` | 共享网格工具、自然模型、扫描与材质数据 |
| `src/landscapes.js`、`src/details.js`、`src/shrine.js`、`src/alps.js`、`src/terminal.js` | 四组不同的地形、建筑、植被、路面和移动景物 |
| `src/obstacles.js`、`src/special.js`、`src/trackmeshes.js`、`src/hardware.js` | 40 种分地图障碍的几何、运动、预警标志及闪电 |
| `src/lite.js`、`assets/atlas.json` | Canvas 兼容渲染。213 张带透明通道的投影视图来自同一套程序化模型及车辆网格 |
| `src/effects.js`、`src/sound.js` | 路面粒子、速度线、碰撞反馈、Web Audio 配乐与分侧声像 |
| `src/game.js` | 触点归属、手势、键盘、控制流程、自适应分辨率和图形设备恢复 |
| `assets/fleet.json`、`assets/fleet.gz`、`assets/wheels.gz` | 先前车辆网格的压缩外观数据、量化参数、车长、轴距及轮胎半径 |
| `assets/sky0.webp` 至 `assets/sky3.webp` | 内置 ImageGen 生成的海岸、古道、雪谷和空港远景。依次对应 `assets/art-prompts.txt` 的四条完整提示词 |
| `assets/sprint.mp3`、`assets/actions.mp3` | Sound 生成并为本作整理的原创配乐循环与动作音效 |
| `lan/link.js`、`lan/link.css`、`lan/welcome.html` | 可选双窗口客户端和选择入口，只在局域网版本构建时合入 |

### 车辆层次

三维车库始终使用精细车辆。比赛在流畅档或自动降档时切换到轻量模型，均衡和高画质沿用精细车辆。下表为包含四个车轮后的三角形数量。

| 车型 | 精细 | 轻量 |
| --- | ---: | ---: |
| MEGA Home | 473,167 | 93,658 |
| L9 Livis | 273,348 | 51,785 |
| i6 Max | 241,796 | 70,402 |

车库使用模型自带的遮蔽、轮下接触阴影和地面反射。后期处理只在赛道读取深度纹理，避免移动 GPU 对低精度深度图的采样误差画出等深线。车库高画质对车辆区域做最高 2×2 采样，限制在 820 万像素以内。降低画质或开赛时会释放这块缓冲。

`fleet.gz` 保存车身和轻量车辆。`wheels.gz` 为每款车各保存一只精细轮组。解包入口是 `carsFrom` 和 `wheelMeshes`，由 `fitWheels` 对齐四个轮轴，轮辐、刹车盘和轮胎跟随车速转动，卡钳固定在车身上。本包保存游戏所用的模型数据，不依赖旧工程路径，也不需要下载外部库。建模、车辆涂装或材质发生变化时，先构建开发页，再运行 `node test/bake.cjs` 重新生成兼容画面素材。仅更新选车图可运行 `node test/bake.cjs --garage`。`node test/landcards.cjs` 生成实景选关图，`node test/keyart.cjs` 生成封面。三个命令都使用浏览器中的同一个三维引擎。完成后重新构建正式版。

### 行驶、赛道和出招

- `PACES` 定义两套数值，在车库切换。比赛用开局时的难度，返回车库才能换档。单招、Boss 练习跟随所选难度。渲染质量独立于难度。
- 设普通行驶时间为 `t` 秒，令 `f = 1 − exp(−t / ramp)`。基础速度和障碍间距按同一个 `f` 从起始值插值到上限。阶段最高 LV.7，冲刺额外提速 21.2%，仍要避障。
- 简单有 5 格耐久，`ramp = 78`，基础速度为 20 到 100/3 米每秒，间距系数从 1.24 降到 1。每行驶 24 秒升一级。疾速有 3 格耐久，`ramp = 49`，速度为 30.4 到 47.8 米每秒，间距系数从 1 降到 0.756。每行驶 15 秒升一级。
- 实际里程 `z` 加上 `v × dt`，赛道坐标 `roadZ` 加上 `v × dt / space`。渲染、提示、碰撞共用 `ahead`。双方共用赛道种子，按最慢存活玩家的位置回收越过的对象。
- 每排的三个格子 `cells` 从左到右表示开放、换道、上滑或下滑，用 `.`、`X`、`U`、`D` 表示。雪门在相邻车道间生成折返，简单为两步，疾速为两到三步。空港追踪束和双锁在临近车辆时分别锁住每名玩家的位置。重复跳跃或下滑、连续换两道后立刻跳跃等组合都有额外间隔。
- 按「赛道突袭、赛道突袭、Boss」循环。简单首轮三段各有 2、3、3 组障碍，最先是换道，再跳跃或下滑。第二轮每段 3 组，此后每段 4 组。疾速首轮为 3、4、4 组，随后增加到每段 5 或 6 组。雪门会生成额外排。两次连续赛道 QTE 成功给一层护盾，反击或碰撞先消耗护盾。
- `SKILLS` 中每条记录包含名字、训练说明和独立生成函数。分 10 大类，每类 10 招。判定层复用点选、沿线绘制、滑动、拖放、时机、长按和双指七类输入，游戏规则可组合多个步骤。随机内容包括布局、轨迹、时序、读取规则内的指令、正确集合、目标运动和节拍。
- `dealBoss` 在每轮内随机排列 10 类，每类内部各自洗牌，取前五类和后五类分别组成两次 Boss 战。同一局连续 20 场 Boss 战用完 100 招，之后重新洗牌。`dealRoad` 独立取样，避开本轮另一次突袭、上场和下场 Boss 的招式。`handSeed` 根据局种子、地图、场次、题号及模式生成实际操作。两个玩家采用相同输入参数，计时、手势和响应分别处理。
- 每场 Boss 必定出完 5 招。简单至少命中三招，前两次未命中进入 `grace` 免伤，保留护盾和耐久。疾速要求全中。最后一格耐久被反击耗尽时，在本场结束时再出局。练习有 5 格耐久，只记录成功击败 Boss 的最快时间。赛道突袭没有免伤。
- 简单的赛道 QTE 时间系数从 1.70 降至 1.52，Boss 从 1.70 降至 1.50。移动靶速度乘 0.61，记忆预览时长乘 1.5，失误扣时乘 0.4，放宽操作判定。打开动作提示时，普通顺序点按和方向题停顿 0.85 秒会获得提示。疾速的 Boss 首战系数 0.979，此后每场降低 0.041，最低 0.842。
- 画布局部坐标纵向按 1000 单位计算，横向以玩家视图中心为原点。屏幕较窄时按同一系数压缩场内横坐标并逆变换触点。Pointer Events 以起点分配玩家并捕获指针，抬起、系统取消和暂停各自处理。单指辅助在双指题中临时锁住先完成的一侧，操作时间不变。
- 32∶9 等超宽屏的单人操作区可以左移或右移。双人同屏使用一个 WebGL 上下文和分区裁剪。触点测试可以检查同屏四指。控制键只在行驶时使用。游戏、图鉴和练习不需要网络请求。
- 本地存储仍沿用 `twindash.duet.3`。根对象的原有成绩属于疾速。简单使用独立的 `easyRecords`，两档分开记录单人、双人、练习和招式进度。浏览器能读取同一存储区时会继承原版设置和成绩。文件路径、浏览器或网址改变后可能使用独立存档。

### 双窗口局域网

两个窗口运行各自的碰撞和 QTE 逻辑。主机同步起跑时刻、随机种子、地图、选车、辅助设置、准备状态、里程、耐久、Boss 命中和结算。P1 选择地图、难度与单指辅助，切换难度会重置双方的准备状态，双方都准备后开赛。短时断线会暂停，重载游戏页会回到选车。每次启动生成六位会话编号，所有房间状态都在内存中。服务使用局域网 HTTP，仅用于可信私人环境，不要映射到公网。没有防作弊服务器。

## 验证

解压后可在项目根目录用 Node.js 22 执行逻辑回归测试。第一组无需浏览器或额外 npm 包。

```sh
node test/rules.cjs
node test/easy.cjs 128
node test/boss-rules.cjs
node test/sim.cjs
node test/four.cjs
node test/deck.cjs 1024
node test/endurance.cjs 48 6200
node test/catalog.cjs
```

- `easy` 测简单路线、五招所有命中组合、免伤、两档耐久和练习。用 `EASY=1` 跑 `endurance` 可复核简单长途驾驶。
- `rules` 遍历四张地图和不同种子，验证障碍种类、可用车道、动态锁定、相邻排次间隔、速度和冲刺碰撞。
- `boss-rules` 检查 2,840 组抽取、468 场成功或失败的战斗、100 个单招练习、双人状态隔离、单触点限制与提前触发。
- `sim` 覆盖双人过关、一侧出局后继续、收下胜利、同米平局与单人结算。
- `four` 检查 12,288 个点选界面的四个可点位置、配对和移动间距。
- `deck` 使用 1,024 个随机种子分别按双指和单指辅助操作每一招，在最紧时限下模拟 204,800 次成功输入和 102,400 次超时。检查命中、点选目标位置、操作生成差异、同种子复现和首次 20 场不重复。
- `endurance` 在 192 局中模拟行驶约 119 万米，通过 25,831 排障碍与 1,485 场 Boss 战。参考输入延迟 246 毫秒，采样 60 Hz。数字用于检查能否通过，无法预测真实玩家的成绩。
- `catalog` 从当前题库与赛道定义输出 `catalog.md`，可同附带的「百招与障碍速查.md」对照。

可选的浏览器测试需要 Playwright for Node.js 与 Chromium 或 Chrome。可用 `PLAYWRIGHT_PATH` 指向本机 Playwright 模块，`CHROME` 指向浏览器，`PYTHON` 指向 Python。开发构建会载入测试入口，正式构建不会。局域网测试通过本机回环地址启动临时服务，完成后停止服务。

```sh
python build.py --dev
node test/qa.cjs
node test/garage-depth.cjs
node test/garage-wheels.cjs
node test/garage-insets.cjs
node test/difficulty-ui.cjs
node test/coach.cjs
node test/book.cjs
node test/gallery.cjs
node test/budget.cjs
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
node test/shape-release.cjs
node test/boss-release.cjs
node test/lan-release.cjs
node handbook/build.cjs
node test/handbook.cjs
```

- `garage-depth` 用双指分别转动两辆车，再让三款车以每步 15° 转满一周。它在单人和双人、均衡和高画质下，对比正常采样、半精度和 10 位、6 位量化的 288 组车库画面，要求各组像素完全一致。
- `garage-wheels` 从 GPU 缓冲检查轮心、轮胎边界、材质、法线、固定卡钳和轮组索引。另测 288 次旋转边界、分屏复用和原分辨率回退。
- `garage-insets` 用支持安全区模拟的新版 Chrome 检查不同设备尺寸、系统栏、换档、触控中心和中缝。以上均为桌面浏览器测试。
- `difficulty-ui` 通过触摸操作切换车库难度、检查暂停重开、五招中三、旧档导入和分档存储。`coach` 读取提示区域的像素差异，核对简单的延迟提示、记忆题隐藏和疾速原有显示。`battle-touch` 和 `lan-boss` 默认测试简单，设置环境变量 `FAST=1` 可复测疾速。
- `hands-dom` 用 Pointer Events 遍历五种横屏布局和单人左右操作区。`battle-touch` 用浏览器触控模拟协议分屏执行所有 100 招。设置环境变量 `LITE=1` 可复测兼容渲染。`qa` 测试跨中线滑动、同时四指、触点取消、暂停、图鉴重练与车型模式恢复。
- `book` 核对 100 个动作预览。`gallery` 检查旋转、双指缩放、动作、复位及退出后车库状态。`shape-release` 只读取正式版画面上的颜色并发送触摸事件，连续完成四轮 008。
- `handbook` 检查八种布局、两档百招播放、换题、单指辅助、进度跳转、40 种障碍和本地链接。
- `hazards` 逐一渲染 40 种障碍。`layout` 检查多个分辨率的触控中心与内容边界。`compat` 和 `recovery` 验证降级路径。`cards` 录制从正常操作得到的选车、赛道、Boss 画面。`bench` 的帧率只反映运行测试的设备。
- `lan-boss` 同时打开 3D 和兼容窗口，以输入回放通过两次突袭和五次 Boss 攻击，核对两个页面的题号和分数。`reconnect` 验证断网暂停和恢复。`offline`、`boss-release`、`lan-release` 直接打开正式版。`boss-release` 从已绘制的画面中定位两枚目标，完成双指练习并检查再抽取。
- 生成演示可先运行 `python build.py --dev` 和 `node test/storyboard.cjs`。随后运行 `node test/movie.cjs` 录制 2560 × 720 画面，再运行 `python video/mix.py` 按实际事件时刻混入游戏原声。预览时分别添加 `--preview`。视频步骤需要 FFmpeg 和 NumPy，离线游戏不依赖它们。演示由脚本操作游戏，触点标记仅供观看。

仅限车辆安全停放时游玩。尚未在理想车机上实测。浏览器权限、触点数量、跨屏方式与实际渲染性能以设备为准。
