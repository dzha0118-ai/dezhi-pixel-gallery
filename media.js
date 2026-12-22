// 补图：将照片放入 assets/photos/，按下面的格式添加到相应展位。
// 'termprep': [{src:'assets/photos/terms.webp',caption:'术语工作台实拍'}],
// 已有封面时，照片依次排在封面下方；列表中与封面相同的图片不会重复展示。
// 支持 JPG / PNG / WebP，建议长边 1600px 以内。空数组不显示占位框。
// 暑期实践专题网页地址：拿到链接后填在引号里，详情页会出现“查看专题网页 ↗”按钮。
window.PRACTICE_WEBSITE = 'https://dzha0118-ai.github.io/seu-brochure-demo';
window.EXHIBIT_PHOTOS = {
  'momenta-system': [],
  'momenta-culture': [],
  'termprep': [],
  'international': [
    {src:'assets/practice/infographic.webp',caption:'TRADE FLOWS 调研信息图'},
    {src:'assets/practice/short-video.webp',caption:'抖音短视频 · 团队合影'},
    {src:'assets/practice/night-flag.webp',caption:'夜色中的团队旗帜'},
    {src:'assets/practice/flags.webp',caption:'日内瓦万国旗长廊'},
    {src:'assets/practice/interview.webp',caption:'与机构专家现场交流'},
    {src:'assets/practice/reception.webp',caption:'傍晚 · 与国际组织代表会面'},
    {src:'assets/practice/booklet.webp',caption:'向外方代表介绍团队宣传册'},
    {src:'assets/practice/presentation.webp',caption:'驻地讲座 · 团队分享'},
    {src:'assets/practice/global-network.webp',caption:'专题网页 · 全球合作网络',fit:'contain'}
  ],
  'editorial': [],
  'profile': []
};
// 再加影片时，在下列数组中复制一项，用逗号隔开。首部影片的 poster 用作展墙画面。
window.ONBOARDING_FILMS = [
      { title: '文化三场景', version: 'V09', duration: '00:59.5',
        mobile: 'assets/fast/culture-v09-360.mp4', standard: 'assets/fast/culture-v09-480.mp4', hd: 'assets/fast/culture-v09-720.mp4',
        src: 'assets/momenta-culture-v09.mp4', poster: 'assets/culture-v09.webp' }
    ];
