---
title: Dezhi Zhang · 像素环廊
emoji: 🌆
colorFrom: indigo
colorTo: pink
sdk: static
app_file: index.html
fullWidth: true
---

# 张德智 · 像素环廊

[进入像素环廊](https://dzha0118-ai.github.io/dezhi-pixel-gallery/) · [Hugging Face 镜像](https://dzha0118-dezhi-pixel-gallery.static.hf.space/index.html)

东南大学四牌楼的傍晚，五件作品和一份个人档案。全站以原生 HTML、CSS、Canvas 和 JavaScript 实现，不需要安装前端依赖。解压后双击 index.html 即可离线浏览，在线作品除外。不要把 HTML 单独移出目录。可选的 Windows 启动脚本使用本机 Node.js，仅监听本机。

## 逛展

- 手机和电脑首次进入首页时播放约 2.5 秒的「画外一滴水」，可以点击、滑动或按 Esc 跳过。微信等内置浏览器在后台预加载时，动画等窗口可见再开始。当前标签页已看过开场时直接进入首页，可用 [重播开场](https://dzha0118-ai.github.io/dezhi-pixel-gallery/?intro=1) 或本地 `index.html?intro=1` 再看。直接打开作品、索引或个人资料链接、通过浏览器前进后退、启用系统减少动态效果时跳过。

- 首页向下滚动、手指上划、向下键或「进入展厅」进入弧形走廊。点击人物看个人档案；「作品索引」直达作品列表。
- 在展厅滚动、拖拽或按方向键漫游，点击画框会靠近并展开，Esc 关闭当前层。竖屏默认用「全景」看两侧展墙，点「近景」看细节。切换视角会保留当前展位。
- TermPrep：点击画框、选中时点击「访问网站」或按回车，镜头先靠近，画面展开后再在当前标签打开网站。浏览器返回可继续参观。作品索引和上一件作品底部的入口也有展开动效。Esc 可在动效中取消，系统开启减少动态效果时会缩短过渡。
- 视觉资产展板：点任一幅作品放大，点击箭头或按左右方向键换图，Esc 返回展板。音效默认关闭。
- Momenta 影像目录在点选影片后才加载视频。手机和慢速连接默认播放 360p，电脑默认播放 720p，也可以切换至 480p，手动切换清晰度会延续播放位置。连续缓冲没有进展或播放失败时会尝试切换到备用站并保留播放进度。在线播放时手动切换画质，先在后台下载所选的短片版本，原版本可以继续播放。成功后从当前位置切换，下载失败时保留当前版本。关闭播放器或重新选择画质会取消未完成的切换。仍无法播放可手动重试，也可以单独打开 1080p 原片。
- 关于区的「荣誉档案」是 3D 轮播：自动巡展，悬停或键盘聚焦时暂停，可用左右按钮与 AUTO 开关控制；点击中间证书跳到完整荣誉墙，点击两侧证书先切到该张。
- 手机与平板：已适配 320px 起的竖屏、常见全面屏与横屏。小屏荣誉墙为两列紧凑展墙，个人档案与各项目详情可整页上下滚动。

## 后续维护

### 首页、长廊和图集

「弧光」Arc Pixel Display 用于首页署名、作品标题、画框展签与主要栏目标题。网页用字库为 `fonts/arc-pixel-display.woff2`（62 个中文标题字、英文字母、数字及部分符号），构建时随首页内嵌；正文及小号操作文字沿用系统字体。新增中文标题时请检查字形覆盖和窄屏断行，未收录的字由系统字体补齐。

首页文件包含样式、交互代码、开场动画素材、校园背景、六个展位的 288 像素封面和 22 张图集预览。开场在首页下载过程中即可启动。手机和电脑均可在封面、图集的清晰版本下载前浏览全部展位。首页在空闲时最多同时预取两张展示图，检测到慢速或省流量模式时只逐张预取封面。打开作品或播放视频后暂停后台队列。图片解码成功后才替换预览，网络异常时尝试备用站，恢复联网后自动补图。放大时再取原图。视频、原图及外部网站需要网络或本地对应文件。

修改模板 `tools/page.html`、首屏布局脚本 `tools/hero.js`、其他脚本、样式、内容或素材后，在装有 Node.js 和 sharp 的环境中，从项目根目录运行 `node tools/gallery-covers.cjs`。它重新生成 `index.html`、`assets/gallery/` 和 `assets/fast/` 中的展示图。请连同修改后的源码和素材一并提交。直接修改 `index.html` 会在下次构建时被覆盖。只有公开清单内指定目录的 WebP 图片会自动生成图集缩略图。下架作品时请同时检查原图、预览、缩略图及镜像。

### 作品与素材

1. 照片放在 assets/photos/（JPG、PNG、WebP），打开 media.js，按示例把相对路径和图注写进对应项目数组。普通展位优先使用 content.js 的 poster；只有未指定封面时才使用首张照片。独立封面和下方照片共用一个可放大图集，封面不会重复显示。暑期实践用团队画册跨页作封面，另有九张图，末张为全球合作图。精选墙和影厅保留主展品，照片组追加在下方。留空就不显示。
2. 在 media.js 的 ONBOARDING_FILMS 中新增影片，填写 title、version、duration、src 和 poster。可选的 mobile、standard、hd 分别指定 360p、480p 和 720p 播放文件，src 保留原片地址。更新当前 V09 原片后，可用支持 libx264 的 FFmpeg 在项目根目录运行 `./tools/encode-video.ps1 -FFmpeg "ffmpeg"`，重新生成三档支持边下边播的 MP4。
3. 荣誉墙：证书图片放在 assets/honors/，在 content.js 的 profile.honors 中按顺序维护 {src,title,short,kind,year}。详情页自动排成四列紧凑展墙（手机两列），第一项为重点奖项，可继续增加条目；关于区轮播自动读取同一份清单，short 是轮播里显示的短标题。CATTI 项的 short 与 kind 同为“CATTI 2笔证书”，轮播副标题仍显示“英语二级笔译 · 2026”。profile.poster 仍用于环廊画框与首页索引封面，当前为 honors/wall-preview.webp 合成图，更新关键奖项后可同步重做。
4. 暑期实践专题网页：media.js 的 PRACTICE_WEBSITE 已填入 https://dzha0118-ai.github.io/seu-brochure-demo （由用户提供的二维码解码得到）。详情页会在项目角色下方显示“查看至善故事专题网页 ↗”，新窗口打开；换网址只改这一处。实践照片在 EXHIBIT_PHOTOS.international 中增删。
5. content.js 是项目介绍、成果与展位顺序。视觉资产 collection 清单引用 assets/collection/ 下的 5 件精选成品。顺序是主画、左上、右上、左下、右下。更换主画时同步修改 poster 路径。
6. dusk.js 负责校园水面和灯光，gallery.js 负责环廊镜头和灯光，exhibits.js 负责精选墙、荣誉墙、照片及系列影片，main.js 负责交互和详情，style.css 负责原版排版，exhibition.css 和 voyage.js 为详情页共用的浮动点阵（明暗采样来自首页大礼堂图的缩略版 assets/print-tones.webp）。桌面鼠标划过可扰动点阵，右上角能暂停；开启系统减少动态效果后背景静止。修改后重新生成首页再刷新浏览器。
7. TermPrep 的网站地址在 content.js 的 website 字段，展墙和索引共用 assets/termprep-home.webp 首页截图。移除 website 字段可恢复原来的本地项目详情页。
8. 个人档案的实习经历在 content.js 的 profile.internships 中按时间倒序维护，每项为 {company,role,period,description}；可选 description2（补充段落）、metrics（[[数值,说明],…] 成果指标）与 project（跳转的项目 id）。Momenta 首项已按项目经历写法加入视觉素材库成果（42 套角色三视图、25 张场景图、0 → 1 搭建），并提供直达“Momenta 视觉资产体系”的项目链接。桌面端个人档案为左侧实习时间线、右侧荣誉墙；960px 以下改为上下布局，700px 以下实习区顶部提供“荣誉墙 ↓”快捷按钮。直接打开 #case/profile、从首页轮播中间证书进入、点击普通“个人档案”入口，三种路径都已覆盖。

## 证书脱敏（发布前必读）

- 网页只使用 assets/honors/ 下的展示副本，原始照片保留在 work/honors-assets/，不进入交付 ZIP。
- `work/honors-assets/public_proofs.py` 是可重复运行的发布脚本：从 work/honors-assets/optional/ 的两张原始副本重建 `award-speech-zj.webp` 与 `award-fltrp.webp`，用马赛克覆盖指导教师的中英文姓名，并覆盖 FLTRP 右上角证书编号；其余证书的编号、学号同样在副本上遮挡或清除，展示副本保留本人姓名。
- 不要运行旧的 `build_honors.py` 或 `crops.py` 去“更新”成品，它们会从未脱敏原图重建并覆盖当前处理结果。需要调整遮挡区域时，只修改 `public_proofs.py` 后重新运行。
- `public_proofs.py` 会顺带重建 `wall-preview.webp` 环廊封面，并校验 9 张展示图均为单帧 WebP、不含 EXIF/XMP/ICC 元数据。

## 发布与维护

本站使用 `dzha0118-ai/dezhi-pixel-gallery` 的 `main` 分支发布。GitHub Pages 与静态 Space `dzha0118/dezhi-pixel-gallery` 共享同一份网页和媒体。请保留固定的 Pages 地址，便于复用已印刷的二维码。更换主站域名时，需同步修改首页分享元数据和二维码。

### 在其他账号部署

先核对公开范围。请逐张检查 assets/honors 下的证书原图是否露出证件号、考号等信息；确认团队合照、公司图片和影片可以公开。公开仓库里的文件可直接下载，即使网页没有展示。请在首次提交前完成必要的脱敏。

1. 在 GitHub 新建空仓库（建议名 dezhi-pixel-gallery）。只将解压后的 portfolio 目录作为仓库根目录，确保 index.html 和 .github 在仓库顶层。不要提交外层工作目录、ZIP、个人简历或素材源文件。
2. 用 Git 或 GitHub Desktop 将审核后的项目推到 main。当前 MP4 约 39.4 MiB，超过 GitHub 网页上传的 25 MiB 限制，可用普通 Git 一并推送。无需另外配置视频服务器。
3. 仓库 Settings → Pages → Source 选择 GitHub Actions。到 Actions → Publish gallery on GitHub Pages → Run workflow，选择 main。成功后使用部署记录中的页面地址。后续推送到 main 会自动更新。先用无痕窗口测试首页、影片拖动、手机展厅、个人档案及 TermPrep 返回。
4. 可选：在自己的 Hugging Face 账号下新建独立的公开 Static Space，名称为 `dezhi-pixel-gallery`，不要使用现有的 TermPrep Space。仓库根目录的 README 已有 Static SDK 配置。
5. 在新 Space 的 Settings → Trusted Publishers 添加 GitHub Actions，授权写入。将 repository 限定为 GitHub 用户名/仓库名、branch 为 `main`、workflow 为 `space.yml`。本配置不需要填写长期令牌。
6. 在 GitHub 仓库 Settings → Secrets and variables → Actions → Variables 添加变量 `HF_OWNER`（HF 用户名）。手动运行 Publish gallery to Hugging Face。之后如需自动更新，将变量 `HF_AUTO_SYNC` 设为 `true`。同步不会清除 HF 上多出来的文件；如果撤下过公开素材，需同时单独核查并清理镜像。

## 素材说明

- 大礼堂背景是东南大学四牌楼校区的像素插画，参考东大校友总会「静谧时光之四牌楼」与校友会画册第 125 页的大礼堂喷泉实景。它并非苏州校区照片。
  https://seuaa.seu.edu.cn/2023/1228/c51495a477423/pagem.htm
  https://seuaa.seu.edu.cn/_upload/article/files/a8/9e/632b5bdb412c8d15413c3b95bb78/24242644-3946-4fe7-a622-76621584bfc9.pdf#page=125
- 新媒体中心封面为根据所提供的东南大学苏州校区校门照片生成的正面纸雕插画，使用黄绿色校标。展厅、作品索引、详情和放大视图共用 assets/seu-campus-papercut.webp。教育经历仅在关于区及个人档案中展示。东南大学校标来源：https://www.seu.edu.cn/p47323c47313/list.psp 。教育入口指向外国语学院官网：https://sfl.seu.edu.cn/ 。
- 浙江科技大学黄黑校标取自学校官网页眉，按原比例展示：https://www.zust.edu.cn/wh/xb.htm
- 展出原始成品的缩小副本和 V09 原片。荣誉墙为本人证书与奖项照片（含裁切）；暑期实践照片摘自本人“至善视界”社会实践汇报 PPT。TermPrep 封面截自 https://dzha0118-termprep.hf.space/ 。未附私人参考照片、简历 PDF 或工作日志。仅供本地预览；对外发布前请确认公司素材、视频及学校素材的使用授权。
