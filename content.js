// 共享策展目录：主页索引与校园环廊使用相同的项目描述。
window.PORTFOLIO = [
  {
    id: 'momenta-system', poster: 'assets/collection/oil.webp', title: 'Momenta 视觉资产体系',
    kicker: '01 / VISUAL SYSTEM', role: 'Momenta · 视觉资产建设 · 2026',
    summary: '我为 Momenta 搭建了视觉资产库，统一角色编号和服饰标识，首批归档 42 套角色三视图，并按用途整理了 25 张场景图。团队制作海报或动画时，可以直接复用角色和场景，切换材质与画风，同时保留小 m 的造型和品牌细节。',
    teaser: '从角色三视图到办公场景，让同一套视觉资产能在海报和动画中反复使用。',
    // 第一件是主画，其他四件按左上、右上、左下、右下排列。
    collection: [
      {id:'oil',     title:'总部夜色', kind:'靛蓝厚涂油画'},
      {id:'paper',   title:'门口迎新', kind:'翡翠剪纸'},
      {id:'wood',    title:'办公一隅', kind:'柿红木版'},
      {id:'wool',    title:'午后小憩', kind:'手织羊毛'},
      {id:'ceramic', title:'展厅导览', kind:'雾蓝陶瓷'}
    ]
  },
  {
    id: 'momenta-culture', poster: window.ONBOARDING_FILMS[0].poster, title: 'Momenta AIGC 赋能入职内容',
    kicker: '02 / ONBOARDING FILMS', role: 'Momenta · 叙事编排、转场与声音剪辑 · 2026',
    metric: '59.5 秒 · 1080p · 24 fps', meta: '黑板片头 · 三场景连剪 · 配乐入点',
    summary: '把入职培训里的文化主题做成办公室情境短片，让新同事从具体的对话和动作里理解抽象的概念。',
    caption: 'V09 成片画面，本地预览。',
    tags: ['动效叙事', '剪辑', '声音设计', '成片交付'],
    films: window.ONBOARDING_FILMS
  },
  {
    id: 'termprep', poster: 'assets/termprep-home.webp', title: 'TermPrep',
    website: 'https://dzha0118-termprep.hf.space/',
    kicker: '03 / INDEPENDENT PRODUCT', role: '独立产品设计与全栈实现 · 2026',
    metric: '术语抽取 → 双语术语表 → 一致性检查', meta: '术语管理 · 多代理工作流 · 翻译质量',
    summary: '把散落在字典、表格和聊天里的译前术语准备，做成一个能贯穿翻译前后的工作台。',
    caption: 'TermPrep · 译前术语准备平台首页。',
    tags: ['产品设计', '翻译技术', '全栈', '工作流'],
    accordion: [
      ['问题', '医学和技术翻译需要在动笔前统一术语，而原有的抽取、对齐和核查经常分散在多个工具中。'],
      ['我做了什么', '把术语抽取、双语术语表和翻译串成一条流程，把审定的术语带入后续翻译，并增加一致性检查。'],
      ['交付', '独立实现 6 个前端页面与 15 个以上后端接口。同事开始在日常翻译任务中使用这套工作台。']
    ]
  },
  {
    id: 'international', poster: 'assets/practice/canva-brochure.webp', title: '暑期实践项目负责人',
    kicker: '04 / GLOBAL FIELD PROJECT', role: '东南大学“至善视界”暑期实践团 · 项目负责人 · 2026',
    metric: '罗马 · 日内瓦 · 12 个国际组织', meta: 'WTO · FAO · WFP · 欧盟议会体验馆',
    summary: '担任东南大学暑期实践项目主要负责人，带队赴罗马与日内瓦探访 WTO、FAO、WFP 等国际组织总部，代表学校与意大利前总理府经济司司长及国际组织负责人交流。团队获评东南大学 2026 A 级社会实践。',
    caption: '至善视界 · 团队画册跨页',
    tags: ['国际组织', '实地调研', '项目负责', '跨文化沟通'],
    stats: [['2 国 · 12 机构', '实地走访范围'], ['6w+', '短视频累计播放'], ['10+', '短视频作品'], ['3 篇', '原创推文']],
    accordion: [
      ['角色', '作为项目负责人统筹选题、行程与对外交流，代表学校与国际组织负责人进行宣传交流。'],
      ['过程', '横跨欧亚大陆往返约两万公里，实地走访罗马与日内瓦两地 12 个国际组织，围绕粮食安全、贸易规则、技术与标准等议题展开对话。'],
      ['可视化成果', '至善三分钟纪录片；至善故事专题网页；“东大青年说”报道；TRADE FLOWS ACROSS THE LAND 调研信息图；实体团队宣传册；抖音 #至善视界# 国际纵队话题与 10+ 条短视频（累计播放 6.4 万）；原创推文 3 篇；文字实践报告 1 篇。']
    ]
  },
  {
    id: 'editorial', poster: 'assets/seu-campus-papercut.webp', title: '新媒体中心负责人',
    kicker: '05 / CAMPUS MEDIA', role: '东南大学苏州校区 · 融媒体中心 · 2025–2026',
    metric: '10+ 篇原创 · 1 篇校级选用', meta: '官方账号运营 · 文案 · 排版 · 发布',
    summary: '担任东南大学苏州校区融媒体中心负责人，负责校区官方新媒体平台内容全流程运营，聚焦校园动态、学术活动与学子风采板块，累计独立编辑发布原创推文 10 余篇，1 篇优质原创经校级筛选审核后发布于东南大学研究生会官方微信公众号。',
    caption: '东南大学苏州校区 · 纸雕插画', coverKind: '新媒体中心',
    tags: ['平台运营', '选题策划', '采访写作', '编辑排版'],
    accordion: [
      ['运营职责', '2025–2026 学年担任校区融媒体中心负责人，统筹官方新媒体平台内容全流程运营，聚焦校园动态、学术活动、学子风采等核心板块。'],
      ['内容产出', '独立完成原创推文的选题策划、文案撰写、格式排版，累计独立编辑发布原创推文 10 余篇，覆盖校园重大活动纪实、学术讲座复盘、传统文化宣传等主题。'],
      ['成果', '1 篇优质原创内容经校级筛选审核，发布于东南大学研究生会官方微信公众号。']
    ]
  },
  {
    id: 'profile', poster: 'assets/honors/wall-preview.webp', title: '张德智 · 个人档案',
    kicker: '00 / PROFILE', role: '产品运营 · 双语内容 · AI 工作流',
    metric: 'CATTI 二级笔译 · 英语专业八级优秀', meta: '东南大学 · 英语笔译 · 2025–2028',
    summary: '我是张德智，东南大学英语笔译硕士在读。我运营校区融媒体中心和 Momenta talent 账号，擅长文案撰写与推文排版，产出 10 余篇原创推文，1 篇经校级审核发布于研究生会官方公众号；借助 CATTI 二级笔译和 AI 工具，独立开发术语工作台 TermPrep，已支持团队日常翻译流程。荣誉墙收录我的证书、竞赛奖项与任职聘书。',
    caption: '荣誉墙 · 证书与奖项精选。',
    tags: ['产品运营', '双语内容', '翻译技术', '新媒体运营', 'AI 工作流'],
    internships: [
      {
        company: 'Momenta 魔门塔（苏州）科技有限公司', role: '品牌国际传播与翻译管理',
        period: '2026.11 — 至今',
        description: '从 0 到 1 搭建内部视觉素材库：统一角色编号、服饰标识与场景分类标准，首批归档 42 套角色三视图、25 张场景图，让海报和动画制作可以直接调用、切换材质与画风，减少重复绘制，同时保留小 m 的造型与品牌细节。',
        description2: '同时管理内部翻译项目，承担日常翻译，搭建 AI 翻译 Skill 并优化跨团队协作流程；运营飞书 Momenta 公告，策划品牌图文，参与入职短片的脚本设计和 AIGC 素材制作。',
        metrics: [['42 套', '角色三视图'], ['25 张', '场景图'], ['0 → 1', '搭建视觉素材库']],
        project: 'momenta-system'
      },
      {
        company: '苏州工业园区蒙纳士科学技术研究院', role: '英语翻译',
        period: '2026.06 — 2026.11',
        description: '为医疗与科技行业客户提供笔译和口译服务，使用计算机辅助翻译工具（CAT）编辑、校对并交付译稿，核对专业术语和技术表述。'
      },
      {
        company: '江苏集萃工业过程模拟与优化研究所有限公司', role: '科研助理',
        period: '2026.02 — 2026.08',
        description: '统筹报表制作、报销与会议安排，承担会议口译、文件翻译和商务接洽，累计接待政府机关及企业来宾 10 余位。'
      },
      {
        company: '江南布衣服饰（北京）有限公司', role: '直播运营',
        period: '2024.07 — 2024.08',
        description: '面向北美市场运营 TikTok 直播，借助大模型研究流行趋势和用户需求，策划、拍摄短视频并参与直播互动。日均观看人数 80–200 人，日均成交额约 100–200 美元。'
      }
    ],
    honors: [
      {src:'./assets/honors/c21-national-second.webp', title:'“21世纪杯”全国总决赛 二等奖', short:'“21世纪杯”全国二等奖', kind:'国家级奖项', year:'2024-10'},
      {src:'./assets/honors/c21-zhejiang-first.webp', title:'“21世纪杯”浙江赛区 一等奖', short:'“21世纪杯”浙江一等奖', kind:'省级奖项', year:'2024-05'},
      {src:'./assets/honors/catti-qualification.webp', title:'英语二级笔译', short:'CATTI 2笔证书', kind:'CATTI 2笔证书', year:'2026'},
      {src:'./assets/honors/tem8-excellence.webp', title:'英语专业八级 优秀', short:'英语专业八级 · 优秀', kind:'资格证书', year:'2025-03'},
      {src:'./assets/honors/graduate-exemplar.webp', title:'东南大学 三好研究生', short:'东南大学三好研究生', kind:'校级荣誉', year:'2026-10'},
      {src:'./assets/honors/media-center-lead.webp', title:'融媒体中心负责人 聘书', short:'融媒体中心负责人聘书', kind:'任职聘书', year:'2026-09'},
      {src:'./assets/honors/award-speech-zj.webp', title:'浙江省大学生英语演讲比赛 三等奖', short:'省大学生英语演讲比赛三等奖', kind:'省级奖项', year:'2022-12'},
      {src:'./assets/honors/award-fltrp.webp', title:'外研社·国才杯 省级三等奖', short:'外研社·国才杯省三等奖', kind:'省级奖项', year:'2022-11'}
    ],
    accordion: [
      ['教育背景', '东南大学 英语笔译硕士（2025–2028，专业排名前 15%，2026 年度三好研究生）；浙江科技大学 英语本科（2021–2025，专业排名前 5%，专四专八优秀）。'],
      ['资格证书', 'CATTI 英语二级笔译 · 英语专业八级（优秀）· 英语专业四级（优秀）· 普通话二级甲等 · LSCAT 江苏省笔译大赛省二等奖。'],
      ['奖项荣誉', '中国日报社“21世纪杯”全国英语演讲比赛 全国总决赛二等奖、浙江赛区一等奖；“外研社·国才杯”省级三等奖；2022 亚运之星大学生英语演讲比赛浙江省赛区一等奖；亚运会、亚残运会 优秀志愿者。'],
      ['学术与实践', '以第一作者在外刊发表论文 1 篇，取得软件著作权 1 项；担任 2026 东南大学“至善视界”国际实践项目负责人，实践获评校级 A 等；长期志愿服务时长 100+ 小时，参与亚运会、GIG 国际研学、尚湖马拉松等志愿项目。']
    ]
  }
];
for (const project of window.PORTFOLIO) {
  project.photos = window.EXHIBIT_PHOTOS[project.id] || [];
  // An explicit poster is an art-directed cover and must win over the first gallery photo.
  if (project.photos.length && !project.films && !project.collection && !project.poster) {
    project.poster = project.photos[0].src;
    project.caption = project.photos[0].caption || project.title;
  }
}
