# Aphelion · V1 收尾与 V2 交接

核对日期 2026-12-13。V1 已上线。当前最重要的反馈是切换图片时等待明显，未来还会持续增加图文。**下一步先讨论使用需求和性能目标，再决定是否引入后端。** 本轮只更新交接文档。

## 新对话从这里开始

> 请接续我的个人网站 Aphelion。先读 [V1 交接](https://github.com/Aphlion-Fan/aphelion-website/blob/main/HANDOFF.md) 和 [初版需求](https://github.com/Aphlion-Fan/aphelion-website/blob/main/V1.md)，核对最新 main 和[正式站](https://aphelion-website-inky.vercel.app/)。用中文沟通，网站界面保持英文。V2 先讨论两个问题：图片在哪一步慢，以及我以后希望怎样上传、编辑和发布图文。先了解我的使用场景，再比较方案、成本和迁移顺序。这一轮先讨论，暂不写代码或开通服务。

## 版本与发布基线

| 项目 | 交接时的状态 |
| --- | --- |
| 公开仓库 | [Aphlion-Fan/aphelion-website](https://github.com/Aphlion-Fan/aphelion-website) · [main 7d80bd4](https://github.com/Aphlion-Fan/aphelion-website/commit/7d80bd4046d5f5de0d225c330f666c3c758e0d04) |
| 已合并 | [#1 首页与浏览体验](https://github.com/Aphlion-Fan/aphelion-website/pull/1) · [#2 Sci-Fi、Movies 和前两部电影](https://github.com/Aphlion-Fan/aphelion-website/pull/2) · [#3 Oppenheimer](https://github.com/Aphlion-Fan/aphelion-website/pull/3) |
| 生产环境 | [Vercel 项目](https://vercel.com/fancphis-projects/aphelion-website) · [正式域名](https://aphelion-website-inky.vercel.app/) · Production READY · `dpl_ArLPaUcE5WUBXorZjhmTEiRSP8mp` |
| 验证 | 生产域名返回的 23 个运行文件与上述提交逐一比对，SHA-1 全部一致。含 6 张 WebP、字体和许可证 |
| 发布方式 | 项目未关联 Git 仓库，当前手动发布。推送分支、合并 main、生产部署分开执行 |

本文维护在 `main` 根目录，原 [V1 交接快照](https://github.com/Aphlion-Fan/aphelion-website/blob/6988f909d008704223a5932dc32f43f180fb5b94/HANDOFF.md) 可供追溯。文档提交可能晚于生产版本，核对时请比较运行文件。开发从最新 `origin/main` 开新分支。初版 V1.md 早于 Movies，后续变化见本文。新会话应复核远端和线上状态，临时预览地址可能失效。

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
| 换书、封面和阅读详情 | `library.js` 中的 books 与 reading 使用相同书籍 id，保留已发布书籍 id |
| 添加电影 | `library.js` 的 `movies` 数组与 `showLibrary`。顺序决定编号。填写唯一 id、标题、导演、年份、简介、两张图、海报替代文本、强调色、主题、海报解读和问题。同步更新测试中的片单与搜索预期 |
| 改跳转和输入 | `navigation.js` 管理哈希路由、历史记录、阅读位置、滚轮和手势。`index-tools.js` 管理搜索、收藏、复制链接 |

已发布条目的 id 是外链的一部分。改名优先修改展示标题。若更换 id，同步处理旧链接、收藏和测试数据。

## Library 现状

默认进入 Sci-Fi 的 Dune，五本书保留原地址。Movies 按下表排序。点击封面或 Film details 打开详情，电影详情显示海报、Poster notes、思考题、收藏和复制。概览可用滚轮、箭头及横滑，详情上下只阅读。切换限定在当前子领域并首尾循环。Esc 回当前概览。切回 Sci-Fi 会读取本标签页的 `aphelion-last-book`。搜索可输入电影名或 `movies nolan`。

| 电影 | 概览图 · 4:3 | 详情图 · 竖幅 |
| --- | --- | --- |
| 01 The Odyssey · 陶红 | [白马拼贴](https://aphelion-website-inky.vercel.app/#library/movies/odyssey) · `odyssey.webp` | [头盔版画](https://aphelion-website-inky.vercel.app/#library/movies/odyssey/detail) · `ithaca.webp` |
| 02 Interstellar · 冷蓝 | [飞船与星流](https://aphelion-website-inky.vercel.app/#library/movies/interstellar) · `interstellar.webp` | [宇航员头盔](https://aphelion-website-inky.vercel.app/#library/movies/interstellar/detail) · `interstellar-poster.webp` |
| 03 Oppenheimer · 银灰 | [颗粒侧影](https://aphelion-website-inky.vercel.app/#library/movies/oppenheimer) · `oppenheimer.webp` | [半脸与问句](https://aphelion-website-inky.vercel.app/#library/movies/oppenheimer/detail) · `oppenheimer-poster.webp` |

六张图均为依据用户参考图生成的适配版，可能存在字形和构图差异。仓库没有归档原始上传文件。电影解读是英文展示文案，未经作者确认为个人影评。以后上传时可考虑保存原件、来源与使用权限记录。

## 图片切换性能 · 尚未优化

六张 WebP 合计 2,331,430 字节，单张约 226–534 kB。三张概览为 1448 × 1086。进入电影时，`showLibrary` 给同一个 `#filmFrame img` 设置当前图片的 `src`。当前没有多尺寸候选、相邻预取或等待解码后再切图的逻辑。六张图不会在首页一次下载。抽查 `odyssey.webp` 响应为 `x-vercel-cache: HIT` 和 `cache-control: public, max-age=0, must-revalidate`。边缘缓存命中和浏览器复用是两个环节。

一次云端 Chromium 采样，390 × 844 视口，全新浏览器上下文，未限速。从 Dune 点击 Movies，连续翻页，打开第一部详情再返回。用 `performance.now()` 记录触发点击至 `img.decode()` 完成，含事件调度。各次之间等待两帧。

| 动作 | 毫秒 |
| --- | ---: |
| 第一次进入 The Odyssey | 132 |
| 切到 Interstellar | 104 |
| 切到 Oppenheimer | 111 |
| 循环回 The Odyssey | 13 |
| 打开该片详情 | 165 |
| 返回概览 | 5 |

回看第一张时未增加资源请求记录。上述结果仅为单次样本，不代表用户设备或实际绘制完成时间。用户报告的延迟仍待在其访问地区、设备和网络条件下复现。首次、反复切换、硬刷新和连续快速翻页要分开测。

建议先记录请求等待、传输、解码、首帧和布局变化。对照测试手机小图、预解码后原位切换、空闲时仅预取下一张、带版本号的资源长期缓存。验证省流量模式、快速翻页不串图、总流量与内存。未验证前不全量预取，不给会原名覆盖的文件加永久缓存。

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

本轮在正式域名复测的 8 组均通过，覆盖栏目、搜索与收藏、阅读、连续滚轮、触屏、链接、首页和电影。系统 HTTPS 校验通过。云端 Chromium 报证书信任错误，仅在临时测试副本中忽略该错误，并在手机详情滚动断言前等待图片解码和字体就绪。仓库脚本未改，网络较慢时该断言仍可能过早执行。后续建议将资源就绪等待纳入测试，保留默认 TLS 校验。

| 快速验收入口 | 重点 |
| --- | --- |
| [首页](https://aphelion-website-inky.vercel.app/) | 桌面滚轮、手机上滑进入 About，导航同步，回顶和刷新无偏移 |
| [作品](https://aphelion-website-inky.vercel.app/#projects/galaxy/detail) | 场景不遮挡说明，交互与暂停可用，返回后仍选中该作品 |
| [博客](https://aphelion-website-inky.vercel.app/#blogs/how-a-spiral-holds/detail) | 单栏阅读，滚到底不误翻页，切换再后退恢复位置 |
| [书架](https://aphelion-website-inky.vercel.app/#library/dune) | 滚轮、拖动、触屏切书，点击封面进入详情，Esc 返回原书 |
| [旧链接](https://aphelion-website-inky.vercel.app/#notes/tide) | 到达 Drawing a tide，检查收藏、搜索、复制和刷新 |

## 下次发布

1. 核对要发布的提交和差异，确认没有混入测试文件、草稿或敏感信息。若本次只要求改代码或写文档，保持当前生产版本。
2. 需要发布时选 Vercel 团队 `fancphis-projects` 下的 `aphelion-website`，不要覆盖其他个人站项目。沿用手动发布时，从目标提交提取 `index.html`、运行所需的 JS、CSS、SVG、WebP 及 `fonts/`（含许可证），保留相对路径。若新增资源，按实际依赖更新清单。
3. 等待 Production READY，核对正式域名实际返回的资源和目标提交一致，再验证上表入口。若需回滚，在该项目 Deployments 中选上一个已知正常的生产部署，并重新核对域名。

后续可选工作包括替换示例内容、配置 GitHub 自动部署和绑定自定义域名。交接时这些事项均未排期。

## V2 决策清单 · 尚未定案

先让作者描述一次理想的发布过程，例如在手机上新增一部电影，上传两张图，写短评，预览后发布。以此确定真正需要的后台功能。

1. **体验**　在哪个地区、设备和网络下最慢？首次进入、翻片、开详情还是刷新？希望多快看到正确图片？是否愿意用少量预取流量换取即时切换？
2. **内容**　未来一年预计多少篇文章、多少张图、原图多大？是否需要批量上传、裁切、替代文本、草稿、定时发布、版本恢复和 Markdown？
3. **权限**　仅本人还是多人编辑？是否有私密内容？访客需要账号、评论或跨设备收藏吗？目前无账号和后台，公开仓库不适合存私密草稿或密钥。
4. **运维**　可接受的月预算、维护时间、访问地区、备份频率、导出和恢复要求是什么？

| 可选路径 | 适合场景 | 主要代价 |
| --- | --- | --- |
| 静态站 + 独立内容文件 + 图片处理 | 单人低频更新，接受 Git 发布 | 仍需构建或部署，需处理图片版本 |
| 静态前端 + 托管 CMS 或对象存储 | 高频上传或需要网页编辑，想减少维护 | 媒体流量、权限和迁移成本，需明确发布与缓存刷新方式 |
| 自建管理端 + API + 数据库 | 需要细分权限、复杂工作流或跨设备数据 | 认证、数据权限、备份、安全更新和长期运维 |

此前提过 Supabase、Cloudflare R2、Markdown 与 `/admin`，都只是候选。先比较延迟、成本、编辑步骤和可迁移性。图片性能可独立改善，是否建后端取决于发布与权限需求。若开始迁移，先以一部电影试点，保留现有哈希、收藏键、前端样式和可回滚的静态版本。
