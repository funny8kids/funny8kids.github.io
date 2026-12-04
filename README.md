# 器物志 · CABINET OF MADE THINGS

一个独立开发者的私人博物馆。展厅里只有一只抽屉柜，柜子里只有两件藏品：
**No. 01 ShadowSurf**（影子浏览器）与 **No. 02 AI Agent Handbook**（220 页 / 21 章）。
收而不列。

静态 HTML，无构建步骤，无第三方请求，无统计脚本。抽屉柜是 three.js 程序化建模，
没有 GLB；WebGL 不可用时退化成两张目录卡。

## 本地预览

```bash
python -m http.server 8123
# http://127.0.0.1:8123
```

## 页面

| 页面 | 房间 | 内容 |
| --- | --- | --- |
| `index.html` | 展厅 | 抽屉柜（WebGL）、馆藏目录、导览图、阅览室、馆长寄语 |
| `work/shadowsurf.html` | 01 展柜 | 真实截图展柜、展签、构造、出处 |
| `work/handbook.html` | 02 展柜 | 手册自绘的六张图解、展签、21 章构造、出处 |
| `about.html` | 馆长室 | 自述、四条工作准则（原话照录）、联系方式 |
| `lab.html` | 修复室 | 六个离线实验、本馆工具链、资产管线、本馆自检 |
| `contact.html` | 留言簿 | 只存在访客浏览器里的留言簿（localStorage） |

## 结构

| 路径 | 作用 |
| --- | --- |
| `assets/css/cabinet.css` | 全站唯一样式表：纸、橡木、绒布、黄铜、一处朱红 |
| `assets/js/cabinet3d.js` | 程序化抽屉柜：建模、材质、弹簧、拖拽、相机升降 |
| `assets/js/cabinet.js` | 抽屉按钮、展柜切换、留言簿、无 WebGL 兜底 |
| `assets/js/sound.js` | WebAudio 合成音（默认关闭） |
| `assets/js/specimens.js` | 两件藏品的展签数据（柜内图版读取） |
| `assets/img/tex/` | 四张程序化贴图：橡木、绒布、纸、黄铜 |
| `assets/fonts/` | 6 个本地 woff2，汉字按实际用字裁剪 |
| `tools/` | 开发期脚本：贴图生成、展品抓取、字体裁剪、无头验收 |
| `pipeline/` | 旧的 Blender 资产管线，留作方法记录（本馆不再使用） |
| `archive/` | 旧站备份，不参与新站，不进 sitemap |

## 数据

页面上的每个数字都来自 GitHub API 与各仓库自己的 README，读取于 2026-12-05。
仓库会变；改动事实时只需要改对应页面与 `assets/js/specimens.js`。

## 许可

站点代码 MIT。字体各自保留 OFL 许可文本（`assets/fonts/OFL-*.txt`）。
