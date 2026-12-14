# 庆庆 · 任务完成庆祝桌宠

**dsh-celebrate-buddy** 是一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件：窗口角落住着一只小团子「庆庆」，它跟着 Agent 的状态变表情，一轮任务跑完就满屏撒彩带和 emoji。

让 AI 跑长任务时，人总忍不住盯着屏幕。有了庆庆，余光扫一眼就知道它在干活、在等你、出错了，还是已经搞定。

## 支持范围

| 软件 | 支持吗 |
|---|---|
| DeepSeek Harness 网页版（`dsh web`） | ✅ 只为它写的 |
| DeepSeek Harness 终端版 / 桌面端 | ❌ 没做 |
| Codex、Claude Code、Cursor、Kimi Code、WorkBuddy | ❌ 不支持（插件格式不同） |

**测试情况**：只在仓库自带的模拟宿主（`preview/`）里测过，还没在真实的 DeepSeek Harness 里跑过一轮对话。代码按已发布的同类插件的格式写，大概率能加载，但没有实测，欢迎试用后反馈。

![庆庆的六种表情](docs/states.png)

![任务完成时撒彩带](docs/celebrate.png)

## 它会做什么

| Agent 状态 | 庆庆的反应 |
|---|---|
| 空闲 | 慢慢呼吸、偶尔眨眼；2 分钟没动静会打瞌睡 |
| 运行中 | 头顶灯泡变青色闪烁，眼睛左右看，身体轻快起伏 |
| 等你确认（审批、提问） | 灯泡琥珀色闪烁，举手，头顶冒感叹号，气泡提示"等你确认一下" |
| 出错 | 灯泡变红，眼睛打叉、流汗，抖两下，气泡提示"出错了，去看看？" |
| **一轮跑完** | **跳起来、双手举高、眯眼大笑，满屏撒彩带和 emoji** |

还可以和它玩：

- **单击**：打招呼，说一句话
- **双击**：提前预演一次庆祝
- **拖动**：换个位置，会记住
- **Ctrl + Shift + B**：隐藏 / 叫回来（鼠标移上去右上角也有 × 按钮）

系统开启"减弱动态效果"时，所有动画和彩带自动关闭，只保留表情切换。

## 安装

需要 DeepSeek Harness 网页版（`dsh web`）。还没发布到 npm，从 GitHub 装：

```bash
dsh plugin --profile web add github:humiture/dsh-celebrate-buddy
```

或者先把仓库下载到本地，用本地路径装：

```bash
dsh plugin --profile web add file:/你的路径/dsh-celebrate-buddy
```

（`dsh plugin` 会把参数转给 pnpm，所以这两种写法都是 pnpm 的标准用法；作者还没实测过安装这一步。）

装好后重新打开 `dsh web`，庆庆会出现在窗口右下角。

## 本地预览

不装 DeepSeek Harness 也能看效果：仓库里的 `preview/index.html` 模拟了宿主，加载的是真实的 `lib/client.js`。

```bash
python -m http.server 8777
```

然后在浏览器打开 `http://localhost:8777/preview/index.html`，用页面上的按钮切换 Agent 状态。

## 实现说明

- 纯浏览器端插件：宿主一半是空的（`lib/index.js`），所有逻辑在 `lib/client.js`。
- 会话状态来自 `conversation.composer.dock` 槽位里的 `useSession` / `useSessionStatus`；桌宠挂在 `shell.overlay` 槽位，DOM 直接放在 `body` 上，不受布局容器影响。
- 外部依赖只有平台自带的 `react`，没有打包工具，代码直接可读。
- 庆祝前会等 0.4 秒：如果紧接着出错，就不报喜。

## 已知限制

- **取消也会被当成完成**：浏览器端只能看到"从运行中变成空闲"，分不出是跑完了还是被你停掉了。以后可以加一个宿主端的回合边界流来区分。
- 目前只在模拟宿主（`preview/`）里测过表情、拖动、隐藏、庆祝和"出错不报喜"，还没在真实的 DeepSeek Harness 里跑过一轮。欢迎反馈。

## 致谢

思路受 [kenz1117/dsh-ui-rainbowspeak](https://github.com/kenz1117/dsh-ui-rainbowspeak)（MIT）启发；本插件的代码和角色「庆庆」均为原创。

## 许可

[MIT](LICENSE) © 2026 Humiture

---

## English

**dsh-celebrate-buddy** is a DeepSeek Harness plugin. A small original character, Qingqing, lives in the corner of the window and reacts to the agent's state: it watches while the agent runs, raises a hand when the agent waits for your approval, sweats when something fails, and throws confetti and emoji when a turn finishes.

**Supported:** DeepSeek Harness web (`dsh web`) only. Not supported: the DeepSeek Harness terminal or desktop apps, Codex, Claude Code, Cursor, Kimi Code, WorkBuddy.

Install with `dsh plugin --profile web add github:humiture/dsh-celebrate-buddy` (not on npm yet). Click to say hi, double-click to preview the celebration, drag to move, and press Ctrl+Shift+B to hide or show it. Animations respect `prefers-reduced-motion`.

Known limits: a cancelled turn also looks like a finished one from the browser side, and the plugin has so far been tested only in the bundled mock host (`preview/`), not in a live DeepSeek Harness session. MIT licensed.
