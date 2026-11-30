/* ============================================================
   拾相 · 共享脚本：背景/导航/工具函数/模拟AI/照片库
   ============================================================ */
window.XIANG = (function(){
  'use strict';

  /* ---------- 触屏 / 移动端检测 ---------- */
  const IS_TOUCH = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------- 导航 ---------- */
  const IC = {
    home:     `<path d="M3.5 10.6 L12 3.8 L20.5 10.6 V19.4 a1.3 1.3 0 0 1 -1.3 1.3 H4.8 a1.3 1.3 0 0 1 -1.3 -1.3 Z"/><path d="M9.7 20.7 v-5.2 a1.3 1.3 0 0 1 1.3 -1.3 h2 a1.3 1.3 0 0 1 1.3 1.3 v5.2"/>`,
    organize: `<path d="M21.5 12.5 h-5.2 l-1.8 2.8 h-5 l-1.8 -2.8 H2.5"/><path d="M5.6 5.4 L2.5 12.5 V18.6 a2 2 0 0 0 2 2 h15 a2 2 0 0 0 2 -2 v-6.1 L18.4 5.4 A1.9 1.9 0 0 0 16.7 4.4 H7.3 A1.9 1.9 0 0 0 5.6 5.4 Z"/>`,
    knowledge:`<rect x="4.3" y="3.7" width="15.4" height="16.6" rx="1.9"/><path d="M9.2 3.7 v16.6"/><path d="M15 8.2 l.62 1.5 1.5 .62 -1.5 .62 -.62 1.5 -.62 -1.5 -1.5 -.62 1.5 -.62 Z" fill="url(#nicg)" stroke="none"/>`,
    social:   `<path d="M12 3.6 a8.4 8.4 0 0 1 8.4 8.4 a8.4 8.4 0 0 1 -8.4 8.4 c-1.5 0 -2.9 -.37 -4.1 -1.03 L3.6 20.4 4.9 16.6 A8.4 8.4 0 0 1 3.6 12 a8.4 8.4 0 0 1 8.4 -8.4 Z"/><path d="M8.6 12 h.01 M12 12 h.01 M15.4 12 h.01" stroke-width="2.2"/>`,
    hub:      `<rect x="8.35" y="8.35" width="7.3" height="7.3" rx="1.4" transform="rotate(45 12 12)"/><path d="M12 2.4 v3.4 M12 18.2 v3.4 M2.4 12 h3.4 M18.2 12 h3.4"/><circle cx="12" cy="12" r="1.3" fill="url(#nicg)" stroke="none"/>`,
  };
  const PAGES = [
    {key:'home',    href:'index.html',    icon:'home',     label:'首页'},
    {key:'organize',href:'organize.html', icon:'organize', label:'智能整理'},
    {key:'knowledge',href:'knowledge.html',icon:'knowledge',label:'AI 知识库'},
    {key:'social',  href:'social.html',   icon:'social',   label:'社交工坊'},
    {key:'hub',     href:'hub.html',      icon:'hub',      label:'光影枢纽'},
  ];
  // gallery / showcase 已合并进「光影枢纽」，导航高亮归属 hub
  const NAV_ALIAS = {gallery:'hub', showcase:'hub'};
  function buildNav(active){
    const host = document.getElementById('site-nav');
    if(!host) return;
    const key = NAV_ALIAS[active] || active;
    const logo = `<svg class="logo" viewBox="0 0 48 48" fill="none">
      <defs><linearGradient id="navlg" x1="0" y1="0" x2="48" y2="48">
        <stop offset="0" stop-color="#c9b8ff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#60a5fa"/>
      </linearGradient></defs>
      <rect x="4" y="8" width="40" height="32" rx="8" stroke="url(#navlg)" stroke-width="2.4" fill="rgba(139,92,246,.08)"/>
      <circle cx="17" cy="19" r="3.6" fill="#f0abfc" class="spark"/>
      <path d="M6 34 L18 24 L27 31 L34 25 L43 33" stroke="url(#navlg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M24 3 L25.6 7.4 L30 9 L25.6 10.6 L24 15 L22.4 10.6 L18 9 L22.4 7.4 Z" fill="#ffd9a0" class="spark"/>
    </svg>`;
    const links = PAGES.map(p =>
      `<a href="${p.href}" class="${p.key===key?'active':''}"><span class="nav-ic"><svg viewBox="0 0 24 24" fill="none" stroke="url(#nicg)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[p.icon]}</svg></span>${p.label}</a>`).join('');
    host.innerHTML = `
      <svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="nicg" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#c9b8ff"/><stop offset=".55" stop-color="#a78bfa"/><stop offset="1" stop-color="#60a5fa"/>
      </linearGradient></defs></svg>
      <div class="nav-inner">
        <a class="brand" href="index.html">${logo}<span><b>拾相</b><small>SHI XIANG · AI KEEPER</small></span></a>
        <div class="navlinks">${links}</div>
        <div class="nav-right"><a class="navcta" href="organize.html">导入照片</a>
          <button class="nav-burger" aria-label="打开导航"><i></i><i></i><i></i></button>
        </div>
      </div>`;
    // 移动端汉堡菜单
    const burger = host.querySelector('.nav-burger');
    if(burger){
      burger.addEventListener('click', ()=>{
        const open = host.classList.toggle('nav-open');
        burger.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
      });
      host.querySelectorAll('.navlinks a').forEach(a=>a.addEventListener('click', ()=>host.classList.remove('nav-open')));
    }
  }

  /* ---------- 梦幻背景（按页面生成不同元素，非仅色调） ---------- */
  function buildBackground(page){
    if(document.querySelector('.bg-stage')) return;
    page = page || document.body.dataset.page || 'home';
    const st = document.createElement('div');
    st.className = 'bg-stage bg-'+page; st.setAttribute('aria-hidden','true');
    let extra = '';
    if(page === 'home'){
      let s1='',s2='',s3='';
      for(let i=0;i<30;i++)  s1+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(6)}s;animation-duration:${(3+Math.random()*4).toFixed(1)}s"></i>`;
      for(let i=0;i<50;i++)  s2+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(6)}s"></i>`;
      for(let i=0;i<12;i++)  s3+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(6)}s"></i>`;
      extra = `<div class="aurora a1"></div><div class="aurora a2"></div><div class="aurora a3"></div>
        <div class="stars">${s1}</div><div class="stars2">${s2}</div><div class="stars3">${s3}</div>
        <div class="shooting s1"></div><div class="shooting s2"></div><div class="shooting s3"></div>
        <div class="mist"></div>`;
    }
    else if(page === 'organize'){
      let bits='';
      for(let i=0;i<26;i++) bits+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(6)}s;animation-duration:${(5+Math.random()*5).toFixed(1)}s"></i>`;
      extra = `<div class="bg-grid"></div><div class="bg-scan"></div><div class="bg-bits">${bits}</div><div class="mist"></div>`;
    }
    else if(page === 'knowledge'){
      const W=1440,H=900, pts=[];
      for(let i=0;i<22;i++) pts.push([rnd(W),rnd(H)]);
      let lines='', dots='';
      for(let i=0;i<pts.length;i++){
        dots+=`<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="${(1.6+Math.random()*1.8).toFixed(1)}"/>`;
        for(let j=i+1;j<pts.length;j++){
          if(Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])<270)
            lines+=`<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}"/>`;
        }
      }
      let nodes='';
      for(let i=0;i<16;i++) nodes+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(4)}s"></i>`;
      extra = `<svg class="bg-net" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${lines}${dots}</svg>
        <div class="bg-nodes">${nodes}</div><div class="mist"></div>`;
    }
    else if(page === 'social'){
      let bubbles='';
      for(let i=0;i<22;i++){ const s=8+rnd(38); bubbles+=`<i style="left:${rnd(100)}%;width:${s}px;height:${s}px;animation-delay:${rnd(8)}s;animation-duration:${(7+Math.random()*7).toFixed(1)}s"></i>`; }
      extra = `<div class="bg-bubbles">${bubbles}</div><div class="mist"></div>`;
    }
    else if(page === 'gallery'){
      const rots=['-9deg','7deg','-4deg','11deg','-6deg','8deg','-8deg','5deg'];
      let frames='';
      for(let i=0;i<8;i++) frames+=`<i style="left:${rnd(88)}%;top:${rnd(86)}%;--rot:${rots[i]};animation-delay:${rnd(6)}s;animation-duration:${(7+Math.random()*6).toFixed(1)}s"></i>`;
      extra = `<div class="bg-frames">${frames}</div><div class="mist"></div>`;
    }
    else if(page === 'hub'){
      const rots=['-9deg','7deg','-4deg','11deg','-6deg','8deg'];
      let frames='';
      for(let i=0;i<6;i++) frames+=`<i style="left:${rnd(88)}%;top:${rnd(86)}%;--rot:${rots[i]};animation-delay:${rnd(6)}s;animation-duration:${(7+Math.random()*6).toFixed(1)}s"></i>`;
      let conf='';
      for(let i=0;i<14;i++) conf+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(7)}s"></i>`;
      extra = `<div class="bg-cones"><i></i><i></i></div><div class="bg-floor"></div>
        <div class="bg-frames">${frames}</div><div class="bg-confetti">${conf}</div><div class="mist"></div>`;
    }
    else { // showcase
      let conf='';
      for(let i=0;i<18;i++) conf+=`<i style="left:${rnd(100)}%;top:${rnd(100)}%;animation-delay:${rnd(7)}s"></i>`;
      extra = `<div class="bg-cones"><i></i><i></i><i></i></div><div class="bg-floor"></div>
        <div class="bg-confetti">${conf}</div><div class="mist"></div>`;
    }
    st.innerHTML = `<div class="deep"></div>${extra}<div class="noise"></div>`;
    document.body.prepend(st);
  }
  const rnd = n => Math.round(Math.random()*n);

  /* ---------- 滚动显现 ---------- */
  function initReveal(){
    const io = new IntersectionObserver(es=>{
      es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
    },{threshold:.1,rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  }

  /* ---------- toast ---------- */
  function toast(msg, ms=2600){
    let box = document.getElementById('toast-box');
    if(!box){ box=document.createElement('div'); box.id='toast-box'; document.body.appendChild(box); }
    const t=document.createElement('div'); t.className='toast'; t.textContent=msg;
    box.appendChild(t);
    setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),520); }, ms);
  }

  /* ---------- 模态 ---------- */
  function modal(html, opts={}){
    const mask=document.createElement('div'); mask.className='modal-mask';
    mask.innerHTML=`<div class="modal">${opts.closable===false?'':'<button class="m-close" aria-label="关闭">✕</button>'}${html}</div>`;
    document.body.appendChild(mask);
    if(opts.closable!==false){
      mask.querySelector('.m-close').onclick=()=>mask.remove();
      mask.addEventListener('click',e=>{ if(e.target===mask) mask.remove(); });
    }
    return mask;
  }

  /* ---------- 打字机 ---------- */
  function typewriter(el, text, speed=28, done){
    el.textContent=''; let i=0;
    clearInterval(el._tw);
    el._tw = setInterval(()=>{
      el.textContent += text[i++];
      if(i>=text.length){ clearInterval(el._tw); done&&done(); }
    }, speed);
  }

  /* ---------- 下载 / 复制 ---------- */
  function doDownload(url, filename){
    const a=document.createElement('a');
    a.href=url; a.download=filename; a.click();
    setTimeout(()=>{ if(!a.href.startsWith('data:')) URL.revokeObjectURL(a.href); },3000);
  }
  function download(filename, data){
    const url = typeof data==='string' && data.startsWith('data:') ? data : URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));
    // 移动端：图片结果优先调起系统分享面板，可一键「存储图像」存入手机相册
    if(IS_TOUCH && navigator.canShare && typeof data==='string' && /^data:image\//.test(data)){
      fetch(data).then(r=>r.blob()).then(blob=>{
        const file=new File([blob],filename,{type:blob.type||'image/png'});
        if(!navigator.canShare({files:[file]})){ doDownload(url,filename); return; }
        return navigator.share({files:[file],title:filename})
          .then(()=>toast('已通过系统面板保存 · 检查手机相册即可看到 ✦'))
          .catch(()=>{ /* 用户取消分享，不打扰 */ });
      }).catch(()=>doDownload(url,filename));
      return;
    }
    doDownload(url,filename);
  }
  function copyText(text){
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(()=>toast('已复制到剪贴板 ✦'),()=>fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text){
    const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta);
    ta.select(); try{document.execCommand('copy');toast('已复制到剪贴板 ✦');}catch(e){toast('复制失败，请手动复制');}
    ta.remove();
  }

  /* ============================================================
     模拟 AI 分类
     ============================================================ */
  const CATS = {
    study:   {name:'学习与生产力', icon:'📚', desc:'课件翻拍、错题、PPT 截图', next:'knowledge.html'},
    research:{name:'科研照片',    icon:'🔬', desc:'电泳图、细胞图、仪器读数', next:'knowledge.html'},
    life:    {name:'社交与生活',  icon:'🌈', desc:'废片、丑照、日常碎片',     next:'social.html'},
    other:   {name:'其他相册',    icon:'🗂️', desc:'可自定义类别二次归档',     next:'gallery.html'},
    junk:    {name:'建议删除',    icon:'🗑️', desc:'明显废片、高度重复截图',   next:''},
  };
  function classify(photo){
    const n = photo.name||'';
    const kw = [
      [/(课件|ppt|讲义|课堂|chapter|lecture|高数|英语|专业课)/i,'study'],
      [/(错题|订正|笔记|作业|习题)/i,'study'],
      [/(实验|电泳|凝胶|细胞|样本|读数|仪器|plate|gel)/i,'research'],
      [/(聊天|微信|qq|群聊|截图|screenshot)/i,'life'],
      [/(生活|食堂|自拍|落叶|朋友|表情|抓拍|手办|书)/i,'life'],
      [/\(\d\)/i,'junk'],
      [/^img_|^dsc_|^dji_/i,'other'],
    ];
    for(const [re,cat] of kw) if(re.test(n)) return cat;
    return 'other';
  }

  /* ============================================================
     智能整理分类依据（源自「照片分类依据.txt」）
     大类型选择 → 依据该大类型下的规则分类
     ============================================================ */
  const SCHEMES = {
    subject: {
      name: '按拍摄题材分',
      hint: '人像 · 风景 · 建筑 · 生活记录 · 静物 · 纪实 · 艺术 · 运动',
      default: 'life',
      cats: {
        portrait:    {name:'人像',       icon:'🙋', desc:'自拍、合影、全家福、儿童、情侣、证件照', next:'social.html'},
        landscape:   {name:'风景',       icon:'🏞️', desc:'自然风光、城市景观、夜景、星空、日出日落', next:'gallery.html'},
        architecture:{name:'建筑',       icon:'🏛️', desc:'室内、室外、街景、桥梁、古建', next:'gallery.html'},
        life:        {name:'生活记录',   icon:'🍜', desc:'美食、宠物、日常、旅行打卡', next:'social.html'},
        still:       {name:'静物/产品',  icon:'🌸', desc:'商品、花草、物件、美食摆拍', next:'gallery.html'},
        doc:         {name:'纪实/新闻',  icon:'📰', desc:'街头纪实、活动记录、新闻现场', next:'knowledge.html'},
        art:         {name:'艺术创作',   icon:'🎨', desc:'观念摄影、创意合成、微距、长曝光', next:'showcase.html'},
        sport:       {name:'运动/舞台',  icon:'🎭', desc:'体育、演出、舞蹈、赛事', next:'gallery.html'},
      },
      rules: [
        [/(人像|肖像|自拍|合影|全家福|儿童|情侣|证件照|妆容|大头照)/i,'portrait'],
        [/(风景|自然|城市景观|夜景|星空|日出|日落|落叶|银杏|海|山|晚霞|天空|云海)/i,'landscape'],
        [/(建筑|室内|室外|街景|桥梁|古建|校园|宿舍|图书馆|教学楼|房屋|楼)/i,'architecture'],
        [/(美食|宠物|日常|旅行|打卡|食堂|猫|狗|聚餐|探店|外卖)/i,'life'],
        [/(商品|花草|物件|摆拍|静物|手办|产品|花|香水|咖啡|书本|书桌)/i,'still'],
        [/(纪实|街头|活动|新闻|现场|会议|仪式|演出前)/i,'doc'],
        [/(观念|创意|合成|微距|长曝光|艺术|展览|后期|调色)/i,'art'],
        [/(体育|演出|舞蹈|赛事|运动|舞台|比赛|篮球|足球|演唱会)/i,'sport'],
      ],
    },
    purpose: {
      name: '按用途分',
      hint: '生活纪念 · 社交分享 · 工作商业 · 证件 · 艺术创作 · 新闻纪实',
      default: 'memory',
      cats: {
        memory: {name:'生活纪念',  icon:'👨‍👩‍👧', desc:'家庭、旅行、聚会', next:'social.html'},
        social: {name:'社交分享',  icon:'📱', desc:'头像、朋友圈配图、封面图', next:'social.html'},
        work:   {name:'工作/商业', icon:'💼', desc:'产品图、宣传图、广告图、会议记录', next:'knowledge.html'},
        id:     {name:'证件/正式', icon:'🪪', desc:'证件照、签证照、报名照', next:'gallery.html'},
        art:    {name:'艺术/创作', icon:'🖼️', desc:'作品集、展览、参赛', next:'showcase.html'},
        news:   {name:'新闻/纪实', icon:'📰', desc:'报道配图、事件记录', next:'knowledge.html'},
      },
      rules: [
        [/(家庭|旅行|聚会|纪念|日常|生活|回忆|成长)/i,'memory'],
        [/(头像|朋友圈|配图|封面|自拍|表情包|分享|聊天|微信|群聊|qq)/i,'social'],
        [/(产品|宣传|广告|会议|记录|课件|笔记|报告|工作|方案|合同|文档|实验|科研|错题|讲义)/i,'work'],
        [/(证件|签证|报名照|准考证|身份证|护照)/i,'id'],
        [/(作品集|展览|参赛|创作|艺术|摄影展)/i,'art'],
        [/(报道|事件|纪实|新闻)/i,'news'],
      ],
    },
    method: {
      name: '按拍摄方式/设备分',
      hint: '手机 · 相机 · 胶片 · 拍摄技法 · 特殊拍摄 · 截图翻拍',
      default: 'phone',
      cats: {
        phone:    {name:'手机照片',  icon:'📱', desc:'手机随手拍', next:'gallery.html'},
        camera:   {name:'相机照片',  icon:'📷', desc:'单反 / 微单 / 卡片机', next:'gallery.html'},
        film:     {name:'胶片扫描',  icon:'🎞️', desc:'胶片、底片扫描', next:'gallery.html'},
        technique:{name:'拍摄技法',  icon:'🌀', desc:'自拍、合影、连拍、全景、长曝光', next:'social.html'},
        special:  {name:'特殊拍摄',  icon:'🚁', desc:'航拍、水下、微距、夜景、HDR', next:'gallery.html'},
        screen:   {name:'截图/翻拍', icon:'🖥️', desc:'截图、扫描件、屏幕翻拍', next:'gallery.html'},
      },
      rules: [
        [/(^img_|手机|phone|iphone|安卓)/i,'phone'],
        [/(^dsc_|^dji_|相机|camera|单反|微单|卡片机)/i,'camera'],
        [/(胶片|film|底片|负片)/i,'film'],
        [/(自拍|合影|连拍|全景|长曝光)/i,'technique'],
        [/(航拍|水下|微距|夜景|hdr|延时)/i,'special'],
        [/(截图|截屏|扫描件|翻拍|screenshot)/i,'screen'],
      ],
    },
    file: {
      name: '按照片文件/管理分',
      hint: '处理阶段 · 文件格式 · 文件类型 · 管理状态',
      default: 'stage',
      cats: {
        stage:    {name:'处理阶段', icon:'⚙️',  desc:'原图 / 修图后 / 成片', next:'gallery.html'},
        format:   {name:'文件格式', icon:'🗃️', desc:'JPEG / RAW / PNG / HEIC', next:'gallery.html'},
        filetype: {name:'文件类型', icon:'🖼️', desc:'截图 / 表情包 / 壁纸 / 证件扫描件', next:'gallery.html'},
        status:   {name:'管理状态', icon:'🗂️', desc:'待整理 / 已精选 / 已归档 / 可删除', next:'gallery.html'},
      },
      rules: [
        [/(截图|截屏|表情包|壁纸|扫描件|screenshot|emoji|wallpaper)/i,'filetype'],
        [/(精选|归档|删除|favorite|archive|trash)/i,'status'],
        [/(修图|成片|精修|调色|retouch|final)/i,'stage'],
        [/\.(raw|dng|cr2|nef|arw|heic)$/i,'format'],
      ],
    },
    source: {
      name: '按来源和版权分',
      hint: '原创 · 转载 · 图库素材 · 授权 · 收藏 · 下载',
      default: 'original',
      cats: {
        original:{name:'原创拍摄', icon:'✨', desc:'自己拍摄的作品', next:'showcase.html'},
        repost:  {name:'他人转载', icon:'🔁', desc:'转载自他人的内容', next:'gallery.html'},
        stock:   {name:'图库素材', icon:'🗃️', desc:'图库 / 素材网站下载', next:'gallery.html'},
        licensed:{name:'授权使用', icon:'📜', desc:'商业授权、CC授权、公共领域', next:'gallery.html'},
        collect: {name:'个人收藏', icon:'⭐', desc:'收藏的图片', next:'gallery.html'},
        download:{name:'网络下载', icon:'⬇️', desc:'工作素材、网络下载', next:'gallery.html'},
      },
      rules: [
        [/(转载|转自|repost|转发)/i,'repost'],
        [/(图库|素材|stock|pixabay|unsplash|pexels)/i,'stock'],
        [/(授权|license|cc0|公共领域)/i,'licensed'],
        [/(收藏|favorite|collect)/i,'collect'],
        [/(下载|download)/i,'download'],
      ],
    },
    smart: {
      name: '智能综合归档',
      hint: '时间 + 地点 + 人物/事件 + 用途（相册管理常用）',
      default: 'event',
      cats: {
        time:  {name:'按时间',    icon:'🕐', desc:'时间维度归档', next:'gallery.html'},
        place: {name:'按地点',    icon:'📍', desc:'地点维度归档', next:'gallery.html'},
        event: {name:'人物/事件', icon:'👥', desc:'人物、事件维度归档', next:'social.html'},
        use:   {name:'按用途',    icon:'🎯', desc:'用途维度归档', next:'knowledge.html'},
      },
      rules: [
        [/(旅行|云南|校园|宿舍|食堂|图书馆|城市|海边|家乡|北京|上海|成都|景区)/i,'place'],
        [/(自拍|合影|聚会|家庭|朋友|情侣|活动|婚礼|生日|比赛)/i,'event'],
        [/(课件|笔记|错题|报告|会议|证件|产品|工作)/i,'use'],
      ],
    },
  };
  function classifyByScheme(photo, key){
    const s = SCHEMES[key];
    if(!s) return '';
    const n = (photo && photo.name) || '';
    for(const [re,cat] of s.rules) if(re.test(n)) return cat;
    return s.default;
  }

  /* ============================================================
     照片库：localStorage 共享状态
     ============================================================ */
  const LS_KEY='xiang_photos_v1';
  function savePhotos(list){ try{ localStorage.setItem(LS_KEY, JSON.stringify(list)); }catch(e){} }
  function loadPhotos(){
    try{ const raw=localStorage.getItem(LS_KEY);
      if(raw){ const arr=JSON.parse(raw);
        if(Array.isArray(arr)){
          const own=arr.filter(p=>p && p.src!=='demo');   // 丢弃历史遗留的内置示例照片
          if(own.length) return own;
        } }
    }catch(e){}
    return [];
  }

  /* ---------- 文件读取 ---------- */
  function readFiles(files, cb){
    const out=[]; let pending=files.length;
    if(!pending){ cb(out); return; }
    Array.from(files).forEach(f=>{
      if(!/^image\//.test(f.type)){ pending--; if(!pending) cb(out); return; }
      const r=new FileReader();
      r.onload=e=>{
        out.push({id:'u'+Date.now()+rnd(999), name:f.name, url:e.target.result, size:f.size, src:'upload'});
        pending--; if(!pending) cb(out);
      };
      r.readAsDataURL(f);
    });
  }

  /* ---------- 图片裁剪导出 ---------- */
  function exportCanvas(c, name){
    download(name, c.toDataURL('image/png'));
  }

  /* ---------- 统一上传按钮：桌面悬停展开「本机图片 / 手机图片」 ---------- */
  function bindUpload(btn, input){
    if(!btn || btn._upBound) return;
    btn._upBound = true;
    // 包一层容器，便于在按钮下方挂出纵向下拉
    const wrap = document.createElement('span');
    wrap.className = 'up-wrap';
    // 保持按钮原有的撑满宽度（如 width:100%）
    if(/%\s*$/.test(btn.style.width||'')) wrap.style.flex='1 1 auto';
    btn.parentNode.insertBefore(wrap, btn);
    wrap.appendChild(btn);
    btn.textContent = '上传照片';
    btn.classList.add('up-btn');
    // 触屏设备（手机端）：点按按钮即直连系统相册选择器，无需来源选择
    if(IS_TOUCH){ return; }
    const menu = document.createElement('span');
    menu.className = 'up-menu';
    menu.innerHTML = '<span class="up-opt" data-t="local" tabindex="0">本机图片</span>' +
                     '<span class="up-opt" data-t="phone" tabindex="0">手机图片</span>';
    wrap.appendChild(menu);
    menu.addEventListener('click', e=>e.stopPropagation());
    menu.querySelector('[data-t="local"]').addEventListener('click', e=>{
      e.stopPropagation(); input && input.click();
    });
    menu.querySelector('[data-t="phone"]').addEventListener('click', e=>{
      e.stopPropagation();
      toast('手机相册直连 · 传输方案确认中，敬请期待 ✦');
    });
  }

  /* ---------- 回到顶部 ---------- */
  function buildBackTop(){
    if(document.getElementById('back-top')) return;
    const b = document.createElement('button');
    b.id = 'back-top';
    b.setAttribute('aria-label','回到顶部');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19 V5"/><path d="M5 12 l7 -7 7 7"/></svg>';
    b.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));
    document.body.appendChild(b);
    window.addEventListener('scroll', ()=> b.classList.toggle('show', window.scrollY > 500), {passive:true});
  }

  /* ============================================================
     端侧预筛（本地算力 · 不联网）
     模糊检测 / 相似度去重 / 场景初筛 —— 只把精选图交给云端
     ============================================================ */
  function loadImage(src){
    return new Promise((res,rej)=>{
      const img=new Image();
      img.onload=()=>res(img);
      img.onerror=()=>rej(new Error('load fail'));
      img.src=src;
    });
  }
  function grayscale(img,w,h){
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const x=c.getContext('2d',{willReadFrequently:true});
    x.drawImage(img,0,0,w,h);
    const d=x.getImageData(0,0,w,h).data, g=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++){ const o=i*4; g[i]=(d[o]*299+d[o+1]*587+d[o+2]*114)/1000|0; }
    return g;
  }
  // 模糊检测：Laplacian 方差，越大越清晰
  async function blurScore(src){
    try{
      const img=await loadImage(src), w=64, h=48, g=grayscale(img,w,h);
      let sum=0, ss=0;
      for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){
        const lap=4*g[y*w+x]-g[y*w+x-1]-g[y*w+x+1]-g[(y-1)*w+x]-g[(y+1)*w+x];
        sum+=lap; ss+=lap*lap;
      }
      const n=(w-2)*(h-2), mean=sum/n;
      return ss/n-mean*mean;
    }catch(e){ return 0; }
  }
  // 相似度去重：dHash（9x8 灰度 → 64bit）
  async function dHash(src){
    try{
      const img=await loadImage(src), w=9, h=8, g=grayscale(img,w,h);
      let hex='';
      for(let y=0;y<h;y++){
        let nib=0, c=0;
        for(let x=0;x<w-1;x++){
          nib=(nib<<1)|(g[y*w+x]>g[y*w+x+1]?1:0);
          if(++c===4){ hex+=nib.toString(16); nib=0; c=0; }
        }
      }
      return hex;
    }catch(e){ return ''; }
  }
  const POPCNT=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];
  function hamming(a,b){
    if(!a||!b||a.length!==b.length) return 64;
    let d=0; for(let i=0;i<a.length;i++) d+=POPCNT[parseInt(a[i],16)^parseInt(b[i],16)];
    return d;
  }
  // 场景初筛：颜色直方图启发式
  async function sceneOf(src){
    try{
      const img=await loadImage(src), w=48, h=36;
      const c=document.createElement('canvas'); c.width=w; c.height=h;
      const x=c.getContext('2d',{willReadFrequently:true});
      x.drawImage(img,0,0,w,h);
      const d=x.getImageData(0,0,w,h).data, n=w*h;
      let r=0,g=0,b=0;
      for(let i=0;i<n;i++){ const o=i*4; r+=d[o]; g+=d[o+1]; b+=d[o+2]; }
      r/=n; g/=n; b/=n;
      if(r<70&&g<70&&b<70) return 'night';
      if(g>r*1.12&&g>b*1.03) return 'landscape';
      if(r>b*1.22&&r>g*1.08) return 'food';
      if(b>r*1.08&&b>g*1.03) return 'night';
      if(r>110&&g>80&&b>70&&Math.abs(r-g)<30&&Math.abs(r-b)>20) return 'portrait';
      return 'other';
    }catch(e){ return 'other'; }
  }
  /* ============================================================
     人脸检测：MediaPipe BlazeFace（端侧 · 面向大批量）
     - 模型懒加载、单例复用、加载失败自动降级为启发式
     - 检测前降采样 + 并发受限，避免大量图片时内存/CPU 峰值
     ============================================================ */
  const FaceDetect = {
    detector:null, loading:null, failed:false,
    MAX:2,      // 并发上限（冗余度：防止海量图片同时推理）
    SIZE:256,   // 检测前降采样到该尺寸，控制单张内存与耗时
    async _load(){
      if(this.failed) return null;
      if(this.detector) return this.detector;
      if(this.loading) return this.loading;
      this.loading = (async()=>{
        try{
          const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
          const fileset = await vision.FilesetResolver.forVisionTasks(
            'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
          this.detector = await vision.FaceDetector.createFromOptions(fileset, {
            baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite', delegate:'CPU' },
            runningMode:'IMAGE',
            minDetectionConfidence:0.5,
          });
          return this.detector;
        }catch(e){ this.failed=true; return null; }
        finally{ this.loading=null; }
      })();
      return this.loading;
    },
    async detect(src){
      const det = await this._load();
      if(!det) return null;
      try{
        const img = await loadImage(src);
        const c = document.createElement('canvas');
        const scale = Math.min(1, this.SIZE / Math.max(img.width, img.height));
        c.width  = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const res = det.detect(c);
        return (res && res.detections) ? res.detections.length : 0;
      }catch(e){ return null; }
    },
    // 批量：并发受限地逐张写入 faces / portrait
    async run(list){
      if(!list.length) return;
      const det = await this._load();
      if(!det) return; // 模型不可用 → 保留启发式兜底，不阻塞
      let i = 0;
      const worker = async()=>{
        while(i < list.length){
          const p = list[i++];
          const n = await this.detect(p.url);
          if(n != null && n > 0){ p.local.faces = n; p.local.scene = 'portrait'; }
        }
      };
      await Promise.all(Array.from({length:Math.min(this.MAX, list.length)}, worker));
    },
  };

  async function preScreen(photos, opts){
    opts=opts||{};
    const sharpTh=opts.sharpTh==null?60:opts.sharpTh;
    const dupTh=opts.dupTh==null?10:opts.dupTh;
    const seen=[], out=[];
    for(const p of photos){
      const [score, hash, scene] = await Promise.all([blurScore(p.url), dHash(p.url), sceneOf(p.url)]);
      const sharp = score>=sharpTh, dup = seen.some(h=>hamming(hash,h)<=dupTh);
      if(hash) seen.push(hash);
      const flag = !sharp?'blurry':(dup?'duplicate':'ok');
      out.push({...p, local:{score:Math.round(score), hash, scene, sharp, dup, flag, faces:0}});
    }
    // 人脸检测：只对「清晰且未重复」的精选图执行，降低大批量时的算力开销
    await FaceDetect.run(out.filter(p=>p.local.flag==='ok'));
    return out;
  }

  /* ---------- 页头插画拖拽换页（图片集 ↔ 作品网站） ---------- */
  const ART_SWAP = {
    gallery: { href:'showcase.html', name:'作品网站' },
    showcase:{ href:'gallery.html',  name:'图片集'   },
  };
  function initArtSwipe(active){
    const conf = ART_SWAP[active];
    if(!conf) return;
    const art = document.querySelector('.page-art');
    const svg = art && art.querySelector('svg');
    if(!svg) return;
    // 拖拽提示胶囊
    const hint = document.createElement('div');
    hint.className = 'art-swipe-hint';
    hint.setAttribute('aria-hidden','true');
    hint.innerHTML = `<i>←</i>左右拖拽插画 · 穿梭到「${conf.name}」<i>→</i>`;
    art.appendChild(hint);
    let x0=0, dx=0, dragging=false, flew=false;
    svg.addEventListener('pointerdown',e=>{
      if(flew) return;
      dragging=true; x0=e.clientX; dx=0;
      art.classList.add('dragging');
      svg.style.transition='none';
      try{svg.setPointerCapture(e.pointerId);}catch(_){}
    });
    svg.addEventListener('pointermove',e=>{
      if(!dragging) return;
      dx=e.clientX-x0;
      svg.style.transform=
        `translateX(${dx}px) rotate(${(dx*0.05).toFixed(2)}deg) scale(${(1+Math.min(Math.abs(dx)/700,.05)).toFixed(3)})`;
    });
    const end=()=>{
      if(!dragging) return;
      dragging=false;
      art.classList.remove('dragging');
      if(Math.abs(dx)>80){                       // 超过阈值 → 飞向目标板块
        flew=true;
        const sign = dx>0 ? 1 : -1;
        svg.style.transition='transform .5s cubic-bezier(.5,0,.75,.4), opacity .45s ease-in';
        svg.style.transform=`translateX(${sign*72}vw) rotate(${sign*28}deg) scale(.7)`;
        svg.style.opacity='0';
        toast('✦ 穿梭到「'+conf.name+'」…');
        setTimeout(()=>{ window.location.href=conf.href; },460);
      }else{                                     // 未达阈值 → 回弹
        svg.style.transition='transform .55s cubic-bezier(.2,.8,.3,1.25)';
        svg.style.transform='';
      }
    };
    svg.addEventListener('pointerup',end);
    svg.addEventListener('pointercancel',end);
  }

  /* ---------- 初始化 ---------- */
  function init(active){
    buildNav(active);
    buildBackground(active);
    initReveal();
    buildBackTop();
    initArtSwipe(active);
  }
  document.addEventListener('DOMContentLoaded',()=>{
    buildBackground(document.body.dataset.page);
    initReveal();
    buildBackTop();
  });

  return { PAGES, CATS, SCHEMES, init, toast, modal, typewriter, download, copyText,
           readFiles, classify, classifyByScheme, savePhotos, loadPhotos, exportCanvas, bindUpload,
           preScreen, blurScore, dHash, sceneOf,
           IS_TOUCH };
})();
