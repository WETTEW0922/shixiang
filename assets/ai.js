/* ============================================================
   拾相 · 大模型网关（唯一有权调用大模型的入口）
   - 模块白名单：只有列出的功能模块允许调用大模型
   - 内置体验模型：后台提供，仅向用户展示名字，参数不对外
   - 用户自配模型：只需输入「模型名称 + API Key」，其余自动填充
   ============================================================ */
window.XIANG = window.XIANG || {};
XIANG.AI = (function(){
  'use strict';
  const LS_KEY='xiang_ai_config_v1';

  /* ---------- 模块权限白名单（未列出的模块一律无权调用大模型） ---------- */
  const MODULES = {
    notes:   {label:'知识库笔记生成', page:'knowledge.html'},
    micro:   {label:'赛博显微镜判读', page:'knowledge.html'},
    story:   {label:'废片成精脚本',   page:'social.html'},
    meme:    {label:'表情包文案',     page:'social.html'},
    mbti:    {label:'盲盒人格卡片',   page:'social.html'},
    post:    {label:'朋友圈文案',     page:'social.html'},
    memoir:  {label:'回忆录手账短句', page:'social.html'},
    caption: {label:'图片集 AI 配文', page:'gallery.html'},
    guide:   {label:'AI 导览员问答',  page:'showcase.html'},
    assistant:{label:'全站小助手',    page:'全部页面'},
  };

  /* ---------- 内置体验模型（后台配置；只向用户展示 name 与 desc） ----------
     BACKEND_FILL：真实部署时由后台注入 baseURL / apiKey / model，
     此处模拟实现以保证纯前端演示可用，用户端永远看不到这些参数。 */
  const BUILTIN = {
    name:'拾相 · 星语',
    desc:'网站后台内置的体验模型，参数不对外展示',
    // —— 以下为后台私有字段，用户界面一律不渲染 ——
    _backend:{ simulated:true }
  };

  /* ---------- 常见模型预设（用户只选名字，其余自动填充） ---------- */
  const PRESETS=[
    {name:'智谱 GLM-4.5',        baseUrl:'https://open.bigmodel.cn/api/paas/v4/chat/completions',  model:'glm-4.5',        vision:false},
    {name:'通义千问 Qwen-VL',    baseUrl:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', model:'qwen-vl-plus', vision:true},
    {name:'OpenAI GPT-4o mini',  baseUrl:'https://api.openai.com/v1/chat/completions',             model:'gpt-4o-mini',    vision:true},
    {name:'DeepSeek-V3',         baseUrl:'https://api.deepseek.com/v1/chat/completions',           model:'deepseek-chat',  vision:false},
    {name:'自定义模型（OpenAI 兼容）', baseUrl:'', model:'', vision:false, custom:true},
  ];

  /* ---------- 配置存取（仅存本地浏览器） ---------- */
  function load(){
    try{ const raw=localStorage.getItem(LS_KEY);
      if(raw){ const c=JSON.parse(raw); if(c&&c.name&&c.apiKey) return c; } }catch(e){}
    return null;
  }
  function save(cfg){ localStorage.setItem(LS_KEY, JSON.stringify(cfg)); }
  function clear(){ localStorage.removeItem(LS_KEY); }

  function isAllowed(mod){ return !!MODULES[mod]; }
  function activeModel(){
    const u=load();
    return u? {name:u.name, source:'user'} : {name:BUILTIN.name, source:'builtin'};
  }

  /* ---------- 各模块系统提示词 ---------- */
  const SYSTEM={
    notes:'你是「拾相」的笔记助手。根据用户给定的照片文件名与标签，输出这份学习材料的结构化笔记，恰好 3 行，每行以「· 」开头，聚焦概念框架、方法要点、易错提醒，不要寒暄。',
    micro:'你是「拾相」的赛博显微镜科研判读助手。根据实验照片信息输出判读报告，格式严格为：第一行「诊断结论：…」，随后「排查步骤：」加 1. 2. 3. 三条步骤。语气专业简洁。',
    story:'你是「拾相」的废片成精编剧。根据给定的几张毫不相关的生活照（文件名+标签），编一个 3-5 幕的短剧本。每幕格式：「第X幕 · 小标题」换行接一句不超过 40 字的旁白，幕与幕之间用空行分隔。风格幽默且温情，不要输出其他解释。',
    meme:'你是「拾相」的表情包文案师。根据照片内容输出 5 条中文表情包短文案，每行一条、不超过 8 字，贴合网络热梗语气，不要编号和解释。',
    mbti:'你是「拾相」的盲盒社交卡片师。根据照片的环境元素写一张匿名 MBTI 卡片的人格简介，60 字以内，第一人称，含蓄有生活气息，不要露出任何具体身份信息。',
    post:'你是「拾相」的朋友圈文案助理。按给定人设为几张生活照片写一条社交平台文案：正文 2-3 句 + 换行 + 3 个以 # 开头的话题标签。贴合人设语气，不要解释。',
    memoir:'你是「拾相」的回忆录手账作者。按顺序为给定的照片各写一句 20 字以内的手账短句，每行一条，行数与照片数一致，温柔治愈。',
    caption:'你是「拾相」的图片集配文师。为给定照片写一句 25 字以内的收藏配文或心情短句，只输出这一句。',
    guide:'你是「拾相」作品网站的 AI 导览员「小拾」。以主人口吻回答访客关于照片的问题，2-3 句，亲切自然，可依据提供的照片线索合理想象，不要编造过于具体的虚假事实。',
    assistant:'你是「拾相」全站右下角的小助手「小相」。用户可能在任何页面（智能整理、AI 知识库、社交工坊、图片集、作品网站）向你提问。回答 2-3 句，亲切可爱，结合提供的站内照片线索与当前页面上下文给出引导性建议；遇到产品功能问题，介绍对应页面的功能。不要编造过于具体的虚假事实。',
  };

  /* ---------- 构造用户消息 ---------- */
  function buildUserText(mod, p){
    const c=p.context||{};
    switch(mod){
      case 'notes':   return `照片文件名：${c.name}\n标签：${(c.tags||[]).join('、')}`;
      case 'micro':   return `实验照片：${c.name}\n标签：${(c.tags||[]).join('、')}`;
      case 'story':   return `生活照清单：\n${(c.photos||[]).map((x,i)=>`${i+1}. ${x.name}（标签：${(x.tags||[]).join('、')}）`).join('\n')}`;
      case 'meme':    return `抓拍照片：${c.name}（标签：${(c.tags||[]).join('、')}）`;
      case 'mbti':    return `照片：${c.name}（环境元素标签：${(c.tags||[]).join('、')}）`;
      case 'post':    return `人设：${c.persona}\n照片：${(c.photos||[]).map(x=>x.name).join('、')}`;
      case 'memoir':  return `按顺序的照片：\n${(c.photos||[]).map((x,i)=>`${i+1}. ${x.name}`).join('\n')}`;
      case 'caption': return `照片：${c.name}（标签：${(c.tags||[]).join('、')}）`;
      case 'guide':   return `访客提问：${c.question}\n站内照片线索：${(c.photos||[]).map(x=>x.name).join('、')}`;
      case 'assistant': return `当前页面：${c.page||'未知'}\n用户提问：${c.question}\n站内照片线索：${(c.photos||[]).map(x=>x.name).join('、')}`;
      default: return JSON.stringify(c);
    }
  }
  function visionAllowed(mod){
    return ['micro','caption','guide','notes'].includes(mod);
  }

  /* ---------- 调用用户自配模型（OpenAI 兼容协议） ---------- */
  async function callUser(cfg, mod, p){
    const ctrl=new AbortController();
    const t=setTimeout(()=>ctrl.abort(), 20000);
    try{
      const content=[{type:'text', text:buildUserText(mod,p)}];
      if(visionAllowed(mod) && Array.isArray(p.images)){
        p.images.slice(0,3).forEach(url=>{
          if(typeof url==='string' && url.startsWith('data:'))
            content.push({type:'image_url', image_url:{url}});
        });
      }
      const res=await fetch(cfg.baseUrl,{
        method:'POST', signal:ctrl.signal,
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.apiKey},
        body:JSON.stringify({ model:cfg.model, messages:[
          {role:'system', content:SYSTEM[mod]||'你是拾相的 AI 助手。'},
          {role:'user', content}
        ], temperature:0.9 })
      });
      if(!res.ok) throw new Error('HTTP '+res.status);
      const data=await res.json();
      const text=data&&data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content;
      if(!text) throw new Error('响应为空');
      return text.trim();
    } finally{ clearTimeout(t); }
  }

  /* ---------- 内置体验模型：本地模拟生成（参数不可见） ---------- */
  const rnd=n=>Math.floor(Math.random()*n);
  const pick=a=>a[rnd(a.length)];
  function builtinGen(mod,p){
    const c=p.context||{};
    switch(mod){
      case 'notes':{
        const tag=(c.tags&&c.tags[0])||'核心概念';
        const name=(c.name||'本页材料').replace(/\.[a-z]+$/i,'');
        return [
          `· 围绕「${tag}」梳理 ${name} 的知识框架，先明确定义与适用条件`,
          `· 方法层面：结合例题拆解步骤，重点练习 ${tag} 的典型应用场景`,
          `· 易错提醒：注意 ${tag} 与相邻概念的边界，考前重点回看本页`,
        ].join('\n');
      }
      case 'micro':{
        const n=c.name||'';
        if(/电泳|凝胶|gel/i.test(n)) return '诊断结论：条带颜色偏黄且弥散，大概率是试剂过期或电泳电压过高。\n排查步骤：\n1. 核查缓冲液与染料配制日期，更换新批次试剂\n2. 将电压下调 10-15% 复跑一次对照组\n3. 检查电泳槽电极是否氧化，清洁后重测';
        if(/细胞|培养/i.test(n)) return '诊断结论：视野内细胞密度偏低且形态略皱缩，怀疑培养时间不足或换液不及时。\n排查步骤：\n1. 延长培养 12-24 小时后再观察\n2. 检查培养基 pH 与换液周期\n3. 复核接种密度记录，调整接种量';
        return '诊断结论：读数存在漂移，疑似仪器需校准或环境干扰。\n排查步骤：\n1. 使用标准样品重新校准仪器\n2. 检查环境温度与振动干扰\n3. 重复测量三次取均值确认稳定性';
      }
      case 'story':{
        const ph=c.photos||[]; const mode=p.mode==='novel'?'互动小说':'微电影';
        const titles=['消失的银杏','早八惊魂','食堂秘史','深夜宿舍'];
        return ph.slice(0,5).map((x,i)=>`第${i+1}幕 · ${pick(['静止的开始','一点小意外','转折','线索浮现','温柔收尾'])} ${i===0?'《'+pick(titles)+'》· '+mode+'脚本\n':''}\n`+
          `旁白：画面来到「${(x.tags&&x.tags[0])||x.name}」，看似平常，却藏着今天最大的秘密。`).join('\n\n');
      }
      case 'meme':
        return ['我真的会谢','听我说谢谢你','退退退！','栓 Q','尊嘟假嘟'].join('\n');
      case 'mbti':{
        const tag=(c.tags&&c.tags[0])||'桌面一角';
        return pick([
          `书桌上有${tag}，手机里存着写到一半的念头。不爱发自拍，但热爱生活本身。`,
          `相册里全是${tag}，话不多，但每一张随手拍都是世界的切片样本。`,
          `白天认真赶路，晚上守着${tag}发呆。MBTI 只是外壳，认真生活才是内核。`,
        ]);
      }
      case 'post':{
        const persona=c.persona||'今天';
        return pick([
          `${persona}的一周：把普通的日子过成值得收藏的样子。`,
          `一些闪闪发光的小碎片，先存档再继续赶路。`,
          `生活给的素材有限，但心情可以自由排版。`,
        ])+'\n#生活碎片 #拾相手记 #日常记录';
      }
      case 'memoir':{
        const ph=c.photos||[];
        const pool=['食堂的番茄炒蛋，意外地好吃。','银杏落了满地，踩上去沙沙作响。','早八的困倦被冰美式治愈。','笑到模糊的瞬间值得存档。','台灯下 quiet 的十分钟。','落叶是季节寄来的明信片。'];
        return ph.map((_,i)=>pool[(i+rnd(pool.length))%pool.length]).join('\n')||'今天也是认真生活的一天。';
      }
      case 'caption':
        return pick([
          '把这一刻收进抽屉，未来会感谢现在的我。',
          '普通的一天，因为被记住而闪闪发光。',
          '碎片也是生活的一部分，值得被认真收藏。',
          '风把这一帧吹进了我心里。',
        ]);
      case 'guide':{
        const q=(c.question||'');
        if(/哪里|在哪/.test(q)) return '拍这张的时候，我在学校南门那条银杏道上——画面的环境元素就是最明显的线索。';
        if(/心境|心情|感受/.test(q)) return '那天其实有点累，但按下快门的瞬间，突然觉得眼前的普通时刻也值得留下。';
        if(/什么时候|时间/.test(q)) return '照片的 EXIF 与相册标签会记得确切日期——对我来说，那是十一月一个很好的傍晚。';
        if(/作者|主人/.test(q)) return '我的主人是个喜欢记录生活的人：学习认真，笑点很低，相册整理交给 AI，浪漫留给自己。';
        return '这是一个好问题——顺着照片里的光线和线索，答案其实就藏在画面角落里。';
      }
      case 'assistant':{
        const q=(c.question||'');
        if(/配置|模型|API|key/i.test(q)) return '点击首页「配置大模型」按钮，选一个模型名称再填上 API Key 就好——其余参数会自动填充。也可以直接问我「怎么用？」。';
        if(/照片|导入|上传/.test(q)) return '去「智能整理台」把照片倒进来吧：支持拖拽上传，也有一键倒入示例照片。之后所有 AI 功能都会用到它们。';
        if(/知识|笔记|复习/.test(q)) return '在「AI 知识库」选中课件照片，就能生成结构化笔记、思维导图和自测试题——期末救星！';
        if(/表情|朋友圈|社交|斗图/.test(q)) return '「社交工坊」有五件神器：废片成精、赛博斗图、盲盒社交、朋友圈助理和数字回忆录，欢迎逐个试试。';
        if(/展示|网站|求职|画廊/.test(q)) return '「作品网站」可以把照片一键变成个人展示页：生成式背景、3D 画廊、AI 导览员和求职/社交双版本。';
        return '我是小相 🤖 这个网站能把沉睡的照片变成知识库、社交货币和个人作品。想从哪一步开始？';
      }
      default: return '（内置体验模型暂未覆盖该模块）';
    }
  }

  /* ---------- 统一入口：chat(module, payload) ----------
     返回 { text, source:'user'|'builtin', model, fallback } */
  async function chat(mod, p){
    p=p||{};
    if(!isAllowed(mod)){
      return { ok:false, error:'unauthorized', text:'', model:'',
               msg:`模块「${mod}」未被授权使用大模型` };
    }
    const cfg=load();
    if(cfg){
      try{
        const text=await callUser(cfg, mod, p);
        return { ok:true, text, source:'user', model:cfg.name };
      }catch(e){
        const text=builtinGen(mod,p);
        return { ok:true, text, source:'builtin', model:BUILTIN.name, fallback:true };
      }
    }
    // 未配置个人模型 → 自动使用内置体验模型
    return { ok:true, text:builtinGen(mod,p), source:'builtin', model:BUILTIN.name };
  }

  /* 来源徽章文本 */
  function badge(r){
    if(!r||!r.ok) return '';
    return r.source==='user'? `✦ 由「${r.model}」生成` : '✦ 内置体验模型「拾相 · 星语」生成';
  }

  /* ============================================================
     悬浮配置按钮 + 弹窗配置（全站可用）
     ============================================================ */
  function buildConfigForm(host, onChange){
    host.innerHTML=`
      <div class="cfgm-builtin"><span class="b-ic">🪐</span>
        <div><b>拾相 · 星语</b><span>后台内置体验模型 · 参数不对外展示</span></div>
        <span class="b-status">● 可用</span></div>
      <div class="cfgm-label">① 选择或输入模型名称（其余自动填充）</div>
      <div class="cfgm-presets" data-cfg="presets"></div>
      <input class="field" data-cfg="name" placeholder="或输入自定义名称" style="margin-top:10px">
      <div data-cfg="adv" style="display:none">
        <div class="cfgm-label">接口地址 Base URL（OpenAI 兼容）</div>
        <input class="field" data-cfg="url" placeholder="https://example.com/v1/chat/completions">
      </div>
      <div class="cfgm-hint" data-cfg="hint"></div>
      <div class="cfgm-label">② 输入 API Key</div>
      <input class="field" type="password" data-cfg="key" placeholder="sk-…（仅保存在本地浏览器）">
      <div class="cfgm-actions">
        <button class="btn-main" data-cfg="save" disabled>保存并启用 ✦</button>
        <button class="btn-ghost" data-cfg="clear" style="display:none">恢复内置模型</button>
      </div>
      <div class="cfgm-status" data-cfg="status"></div>`;
    const q=s=>host.querySelector('[data-cfg='+s+']');
    const presets=q('presets'), nameI=q('name'), keyI=q('key'), urlI=q('url'),
          adv=q('adv'), hint=q('hint'), saveB=q('save'), clearB=q('clear'), statusEl=q('status');
    let chosen=null;
    function refresh(){
      const cu=load();
      if(cu){ statusEl.innerHTML='<span class="st-dot"></span>当前使用个人模型「'+cu.name+'」'; clearB.style.display='inline-block'; }
      else{ statusEl.innerHTML='<span class="st-dot"></span>当前使用内置体验模型「拾相 · 星语」'; clearB.style.display='none'; }
    }
    function validate(){
      saveB.disabled=!(chosen && chosen.name && keyI.value.trim() && (chosen.custom ? (urlI.value.trim()&&chosen.model!==undefined) : true));
    }
    PRESETS.forEach(p=>{
      const b=document.createElement('button'); b.type='button'; b.className='btn-mini'; b.textContent=p.name;
      b.onclick=()=>{
        presets.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));
        b.classList.add('on'); chosen={...p}; nameI.value=p.name;
        if(p.custom){ adv.style.display='block'; hint.textContent='请填写接口地址（OpenAI 兼容）'; }
        else{ adv.style.display='none'; urlI.value=p.baseUrl; hint.textContent=`✓ 已自动填充 Base URL / 模型 ID${p.vision?' / 视觉识图':''}，只需填 API Key`; }
        validate();
      };
      presets.appendChild(b);
    });
    nameI.addEventListener('input',()=>{
      const hit=PRESETS.find(p=>p.name===nameI.value.trim());
      presets.querySelectorAll('.btn-mini').forEach(x=>x.classList.toggle('on', !!hit&&x.textContent===nameI.value.trim()));
      if(hit){ chosen={...hit}; }
      else if(nameI.value.trim()){ chosen={custom:true,name:nameI.value.trim(),baseUrl:urlI.value.trim(),model:'',vision:false}; adv.style.display='block'; hint.textContent='自定义模型：请填写接口地址'; }
      else{ chosen=null; hint.textContent=''; adv.style.display='none'; }
      validate();
    });
    urlI.addEventListener('input',()=>{ if(chosen&&chosen.custom){ chosen.baseUrl=urlI.value.trim(); } validate(); });
    keyI.addEventListener('input',validate);
    function notify(){ window.dispatchEvent(new Event('xiang-ai-change')); if(onChange) onChange(); }
    saveB.onclick=()=>{
      const cfg={ name:(chosen&&chosen.name)||nameI.value.trim(),
        apiKey:keyI.value.trim(),
        baseUrl:(chosen&&chosen.baseUrl)||urlI.value.trim(),
        model:(chosen&&chosen.model)||'', vision:!!(chosen&&chosen.vision) };
      if(!cfg.name){ XIANG.toast('请先选择或输入模型名称'); return; }
      if(!cfg.apiKey){ XIANG.toast('请输入 API Key'); return; }
      if(!cfg.baseUrl){ XIANG.toast('自定义模型需填写接口地址'); return; }
      save(cfg); refresh();
      XIANG.toast(`✦ 个人模型「${cfg.name}」已启用，全站 AI 功能即刻生效`);
      notify();
    };
    clearB.onclick=()=>{
      clear(); refresh();
      presets.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));
      chosen=null; nameI.value=''; keyI.value=''; hint.textContent=''; adv.style.display='none';
      XIANG.toast('已恢复使用内置体验模型「拾相 · 星语」');
      notify();
    };
    // 预填已有配置
    const u=load();
    if(u){
      nameI.value=u.name; keyI.value=u.apiKey; urlI.value=u.baseUrl||'';
      const hit=PRESETS.find(p=>p.name===u.name);
      if(hit){ chosen={...hit};
        presets.querySelectorAll('.btn-mini').forEach(x=>{ if(x.textContent===hit.name) x.classList.add('on'); });
        if(hit.custom) adv.style.display='block'; else adv.style.display='none';
      }else{
        chosen={custom:true,name:u.name,baseUrl:u.baseUrl,model:u.model,vision:u.vision};
        adv.style.display='block';
      }
      validate();
    }
    refresh();
  }

  function openConfigModal(){
    const m=XIANG.modal('<h3>🪐 AI 模型配置</h3><div class="cfgm-body"></div>');
    buildConfigForm(m.querySelector('.cfgm-body'));
  }

  return { MODULES, PRESETS, BUILTIN, load, save, clear,
           isAllowed, activeModel, chat, badge,
           buildConfigForm, openConfigModal };
})();
