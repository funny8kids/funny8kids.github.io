# DOMINIC JAMIL — Electric Editorial v2

> 新方向：彻底离开“紫色温室”，转向高对比、编辑感、技术感的个人作品站。目标不是复制某个获奖站，而是吸收当代顶尖案例的共同规律。

## 1. 研究依据

2025—2026 的 Awwwards / FWA 头部作品呈现几个稳定信号：

- **一个概念占满首屏**：Lando Norris 用酸性黄与加载动作建立赛车人格；Messenger 用一颗微缩星球讲完整故事。
- **排版即主视觉**：Casa Momo、Daddy Yankee 用超大衬线/无衬线字体完成记忆点，不依赖装饰。
- **技术签名交互**：WebGL、3D、声音、鼠标手势通常只保留一个核心，而不是每屏都换特效。
- **电影化节奏**：加载、转场、章节切换有明确起承转合；内容区反而安静。
- **界面有“物质性”**：CRT、纸张、金属、塑料、扫描线成为触感来源，而不是泛化的玻璃拟态。
- **性能与可访问性是底线**：减少动态效果、移动端降级、清晰焦点、语义结构不可妥协。

参考站点：

- Lando Norris — https://landonorris.com/
- Messenger — https://messenger.abeto.co
- Casa Momo — https://www.casamomo.at/
- Daddy Yankee — https://daddyyankee.com/
- Chande Bootcamp — http://chandebootcamp.com/
- Arc Portfolio — https://www.arcmarumo.com/

## 2. 核心概念

**“Complex, made playful.”**

把复杂系统、代码与 3D 转译成清晰、有趣、可触摸的数字体验。网站本身是一件作品，也是作品的索引。

品牌从 `Violet Garden` 转为 `DOMINIC JAMIL`，保留 `funny8kids` 作为开源身份。

## 3. 视觉系统

### 色彩

| Token | 值 | 角色 |
| --- | --- | --- |
| `--paper` | `#F2F0E9` | 主背景、纸感 |
| `--ink` | `#111014` | 主文字、深色区 |
| `--cobalt` | `#2C43F5` | 品牌蓝、交互、WebGL |
| `--acid` | `#D9FF43` | 唯一高亮、状态、签名时刻 |
| `--orange` | `#FF5C35` | 极小面积警示/强调 |
| `--muted` | `#6E6A73` | 次级文字 |
| `--line` | `rgba(17,16,20,.16)` | 分割线 |

禁止：紫色渐变、泛光玻璃卡片、无意义噪点、彩色 emoji。

### 字体

- Display: `Clash Display` 500/600，巨型标题、项目名、按钮。
- Serif: `Instrument Serif Italic`，只用于诗意反差点。
- Body: `LXGW WenKai` + 系统栈，中文正文。
- Mono: 系统等宽，标签、编号、时间、技术注解。

### 网格

- 12 栏桌面网格，移动端 4 栏。
- 大留白与粗细分隔线交替，卡片不是默认容器。
- 首屏非对称：左侧巨型标题，右侧 WebGL 核心。
- 项目区使用“索引行 + 悬浮预览”，避免传统三卡片模板。

## 4. 签名交互

### Digital Core

一个程序化 WebGL 物体：

- 由变形二十面体、轨道环与点云组成。
- 钴蓝/酸性黄/骨白 Fresnel 着色。
- 指针控制旋转与视差。
- 点击产生脉冲。
- 滚动改变形态与转速。
- 离屏、后台、reduced-motion 自动暂停或静态化。
- WebGL 不可用时显示 CSS 备用图形。

### 其他动效

- 首屏文字按行遮罩入场。
- 项目列表 hover 显示跟随指针的预览。
- 章节标题滚动揭示。
- 页面进度使用顶部 2px 线。
- 不使用自定义光标，保证可用性。

## 5. 页面结构

1. **Boot**：极短加载页，品牌标记 + 0—100。
2. **Hero**：巨型 `COMPLEX / MADE / PLAYFUL.` + Digital Core。
3. **Ticker**：能力关键词。
4. **Manifesto**：编辑式大段落 + 肖像/图形。
5. **Selected Work**：三个项目索引行与预览。
6. **Principles**：酸性黄绿全幅章节，三条法则。
7. **Notes**：短文/手记。
8. **Contact**：超大 CTA 与本地信件。
9. **Footer**：时间、社交、旧版档案。

## 6. 可访问性与性能

- 所有交互有键盘等价操作。
- 焦点环使用酸性黄绿或钴蓝。
- 动画尊重 `prefers-reduced-motion`。
- Canvas DPR 上限 1.75，移动端降低粒子数。
- 离屏暂停 WebGL。
- 图片 lazy load，首屏无大图依赖。
- 无框架、无外部运行时请求。

## 7. 完成标准

- 首屏在 1440×1000 与 390×844 都成立。
- 三个项目信息完整且链接正确。
- 中 / 英切换、主题切换、移动菜单、本地信件可用。
- 控制台零错误，资源零 404。
- 视觉上不再出现旧版紫色温室语言。
