# Aphelion 网站交接文档

核对日期为 2026-12-13。本文记录交接时的状态。后续如有新提交，以最新远端记录、Vercel 生产域名和用户最新要求为准。

## 新对话从这里开始

> 请接续我的个人网站 Aphelion，用中文和我沟通，网站界面沿用英文。先读 [交接文档](https://github.com/Aphlion-Fan/aphelion-website/blob/docs/aphelion-handoff/HANDOFF.md) 和 [V1 产品需求](https://github.com/Aphlion-Fan/aphelion-website/blob/main/V1.md)，核对 GitHub 远端和 [生产站](https://aphelion-website-inky.vercel.app/)。PR #1 已合并，开发从最新 origin/main 开新分支，先检查工作区有无未提交改动。保留首页粒子星云、首页下滚到 About、三个独立栏目和概览到详情的渐进式披露。按我这次提出的需求修改，验证桌面和移动端交互，说明 GitHub 提交与线上部署各自的状态。

把本次具体需求接在上段之后即可。新环境无需沿用旧对话的临时服务器、端口或工作目录。

## 版本与发布基线

| 项目 | 已核实状态 |
| --- | --- |
| GitHub | [Aphlion-Fan/aphelion-website](https://github.com/Aphlion-Fan/aphelion-website)，公开仓库 |
| 主分支 | [main · 5b36eba](https://github.com/Aphlion-Fan/aphelion-website/commit/5b36eba27084edae2b137ef9ed1d88aac8c904e6)，已合并 [PR #1](https://github.com/Aphlion-Fan/aphelion-website/pull/1) |
| 历史开发分支 | `experiment/stellar-current` 的 `0d9669f` 与上述合并提交的文件树一致。旧消息中“尚未合并”已过时 |
| Vercel | [项目控制台](https://vercel.com/fancphis-projects/aphelion-website) · [正式站点](https://aphelion-website-inky.vercel.app/) · Production READY |
| 线上版本 | 部署 `dpl_CnCJD9XeQgzJ4JegqPpk7eapaLNu`，从 `0d9669f` 手动上传。交接时逐一比对了生产域名返回的 17 个文件，全部吻合 |
| 发布方式 | 本次未配置 GitHub 自动部署。推送、合并、生产发布是三个独立动作。后续先核对 Vercel 的 Git 设置 |

本交接文档单独存放于 `docs/aphelion-handoff`，未改变线上内容。旧的 Cloud 预览链接曾返回 503，查看当前公开版本请用正式域名。

## 已确定的体验

- **首页**沿用航天仪表风格、Space Grotesk 与 Space Mono、暖色星尘和交互星云。保留两手指尖将触未触的构图，注意五指形态。不要恢复已移除的像素猫和像素月球。右下波形控制动画，初始状态跟随系统减少动态效果设置。可用 [经典模式](https://aphelion-website-inky.vercel.app/?classic) 对照。
- **[About](https://aphelion-website-inky.vercel.app/#about)** 是首页第二屏。标题为 Aphlion，站名为 Aphelion，拼写有意不同。保留简介、GitHub、三个直达入口和回顶。不要恢复“05 / About”、醒目的标题句点或入口序号。从入口进入栏目后，浏览器后退应回到个人介绍。
- **Projects、Blogs、Library 各自独立**。作品和文章没有绑定关系，不共享排序，不在详情互推。概览帮助选择，详情隐藏目录，优先显示作品或正文。详情里的上下滚动只阅读，左右键切换同栏目条目，Esc 返回当前条目的概览。
- **搜索与收藏**由放大镜、斜杠或 Ctrl／⌘ + K 打开。搜索和收藏结果直达详情。收藏保存在当前网站域名的浏览器本地存储 `aphelion-saved-v1`，换域名不会自动同步。保留旧 Notes 链接及收藏的映射。
- **内容真实性** 现有简介、4 篇示例文章和 5 本示例书不代表已确认的履历、原创发布或已读记录。替换时以作者提供的资料为准。仓库与生产站均公开，不提交凭据或私人笔记。

## 改哪里

纯静态 HTML、CSS、原生 JavaScript 和 Canvas 2D。无需 npm 构建或后端。脚本按 `index.html` 中的顺序加载。

| 任务 | 文件与注意点 |
| --- | --- |
| 改署名、简介、导航、英文文案 | `index.html`，响应式布局在 `style.css` |
| 改粒子、手部、星云、暂停逻辑 | `sky.js`、`current.js`。标志、星尘与字体在 `aphelion.svg`、`stardust.svg`、`fonts/` |
| 添加项目 | `projects.js` 的 works。确认 scene 与场景实现相符。默认选中第二项，重新排序时检查 `navigation.js` 中的 start |
| 添加文章 | `blogs.js` 的 posts，维护唯一 id、摘要、正文和插图。旧链接由 legacyPosts 迁移 |
| 改项目或文章的展示 | `journal.js` 共享渲染代码，数据仍然分开 |
| 换书、封面和阅读详情 | `library.js` 中的 books 与 reading 使用相同书籍 id，更新 `index.html` 的 shelfLabel |
| 改跳转和输入 | `navigation.js` 管理哈希路由、历史记录、阅读位置、滚轮和手势。`index-tools.js` 管理搜索、收藏、复制链接 |

已发布条目的 id 是外链的一部分。改名优先修改展示标题。若更换 id，同步处理旧链接、收藏和测试数据。

## 启动和验收

已有仓库先运行 `git status -sb` 和 `git fetch origin`。确认工作区安全后从最新 `origin/main` 创建任务分支。全新环境可运行以下命令，分支名按任务调整。

```bash
git clone https://github.com/Aphlion-Fan/aphelion-website.git
cd aphelion-website
git switch --no-track -c work/next-update origin/main
python3 -m http.server 3800 --bind 127.0.0.1
```

在仓库根目录另开终端。回归脚本使用 Python Playwright 和系统 Chromium，确保 `chromium` 在 PATH 中。只在缺少依赖时安装。若端口被占用，服务和 SITE_URL 一起修改。

```bash
SITE_URL=http://127.0.0.1:3800/ python3 tests/navigation.py
```

上次发布时七组交互检查通过。云端 Chromium 曾报告证书信任错误，当时只在临时测试副本中忽略该错误，系统 HTTPS 校验通过。保留仓库测试的默认证书校验。交接当天复核了生产状态及文件一致性，未重跑整套交互测试。

| 快速验收入口 | 重点 |
| --- | --- |
| [首页](https://aphelion-website-inky.vercel.app/) | 桌面滚轮、手机上滑进入 About，导航同步，回顶和刷新无偏移 |
| [作品](https://aphelion-website-inky.vercel.app/#projects/galaxy/detail) | 场景不遮挡说明，交互与暂停可用，返回后仍选中该作品 |
| [博客](https://aphelion-website-inky.vercel.app/#blogs/how-a-spiral-holds/detail) | 单栏阅读，滚到底不误翻页，切换再后退恢复位置 |
| [书架](https://aphelion-website-inky.vercel.app/#library/dune) | 滚轮、拖动、触屏切书，点击封面进入详情，Esc 返回原书 |
| [旧链接](https://aphelion-website-inky.vercel.app/#notes/tide) | 到达 Drawing a tide，检查收藏、搜索、复制和刷新 |

## 下次发布

1. 核对要发布的提交和差异，确认没有混入测试文件、草稿或敏感信息。若本次只要求改代码或写文档，保持当前生产版本。
2. 需要发布时选 Vercel 团队 `fancphis-projects` 下的 `aphelion-website`，不要覆盖其他个人站项目。沿用手动发布时，从目标提交提取 `index.html`、运行所需的 JS、CSS、SVG 及 `fonts/`（含许可证），保留相对路径。若新增资源，按实际依赖更新清单。
3. 等待 Production READY，核对正式域名实际返回的资源和目标提交一致，再验证上表入口。若需回滚，在该项目 Deployments 中选上一个已知正常的生产部署，并重新核对域名。

后续可选工作包括替换示例内容、配置 GitHub 自动部署和绑定自定义域名。交接时这些事项均未排期。
