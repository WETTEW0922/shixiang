/* ============================================================
   拾相 · 全站小助手「小相」（自包含组件）
   - 加载后自动向 body 注入右下角悬浮球 + 聊天面板（样式同样由本文件注入）
   - 全站 6 个页面共用：index / organize / knowledge / social / gallery / showcase
   - 回答统一走大模型网关：XIANG.AI.chat('assistant', …)
   - 网关返回异常（ok:false / 空文本 / 抛错）时，回退到本地关键词回答
   - 对外暴露 window.XIANG_ASSISTANT = { open, close, toggle }（供页面按钮调用）
   ============================================================ */
(function(){
  'use strict';
  if(window.__XIANG_ASSISTANT__) return;          // 防止重复注入
  window.__XIANG_ASSISTANT__ = true;

  /* ---------- 样式注入（自包含，不依赖页面内联样式） ---------- */
  const CSS = `
.xa-fab{position:fixed;right:26px;bottom:26px;z-index:130;width:64px;height:64px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;font-size:28px;border:none;cursor:pointer;
  background:linear-gradient(135deg,#7c3aed,#818cf8 55%,#60a5fa);
  box-shadow:0 14px 38px -8px rgba(124,58,237,.9),0 0 26px rgba(139,92,246,.55);transition:transform .3s;
  animation:xa-float 3.2s ease-in-out infinite}
@keyframes xa-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.xa-fab::before{content:"";position:absolute;inset:-6px;border-radius:50%;
  border:1.5px dashed rgba(240,171,252,.55);animation:xa-spin 14s linear infinite}
@keyframes xa-spin{to{transform:rotate(360deg)}}
.xa-fab:hover{transform:scale(1.08)}
.xa-panel{position:fixed;right:24px;bottom:106px;z-index:130;width:min(356px,calc(100vw - 40px));height:472px;
  border-radius:22px;display:none;flex-direction:column;overflow:hidden;
  background:linear-gradient(165deg,rgba(34,26,92,.96),rgba(16,14,52,.97));
  border:1px solid rgba(201,184,255,.5);box-shadow:0 30px 80px -18px rgba(90,50,220,.85)}
.xa-panel.open{display:flex;animation:xa-modalin .4s cubic-bezier(.2,.8,.25,1)}
@keyframes xa-modalin{from{opacity:0;transform:translateY(30px) scale(.96)}to{opacity:1;transform:none}}
.xa-head{display:flex;align-items:center;gap:12px;padding:15px 18px;
  border-bottom:1px solid rgba(167,139,250,.22);background:rgba(139,92,246,.1)}
.xa-ava{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:19px;background:linear-gradient(135deg,#8b5cf6,#60a5fa);box-shadow:0 0 14px rgba(139,92,246,.8)}
.xa-head b{font-size:14.5px;color:#f1ecff;letter-spacing:.08em}
.xa-head small{display:block;font-size:10.5px;color:#8be9c0;letter-spacing:.1em}
.xa-head small::before{content:"● ";}
.xa-badge{display:inline-block;margin-top:4px;font-size:10px;letter-spacing:.04em;padding:3px 10px;
  border-radius:99px;background:rgba(139,92,246,.18);border:1px solid rgba(167,139,250,.22);color:#c9b8ff}
.xa-close{margin-left:auto;background:none;border:none;color:#9494c2;font-size:19px;cursor:pointer;transition:color .3s}
.xa-close:hover{color:#fff}
.xa-chat{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:12px}
.xa-msg{display:flex;gap:9px;max-width:92%;animation:xa-msgin .35s ease}
@keyframes xa-msgin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.xa-msg .m-ava{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:14px}
.xa-msg.g .m-ava{background:linear-gradient(135deg,#8b5cf6,#60a5fa)}
.xa-msg.v{align-self:flex-end;flex-direction:row-reverse}
.xa-msg.v .m-ava{background:rgba(240,171,252,.25);border:1px solid rgba(240,171,252,.5)}
.xa-bubble{padding:10px 14px;border-radius:14px;font-size:13px;line-height:1.8;color:#eae6ff;
  white-space:pre-wrap;word-break:break-word}
.xa-msg.g .xa-bubble{background:rgba(139,92,246,.16);border:1px solid rgba(167,139,250,.3);border-top-left-radius:4px}
.xa-msg.v .xa-bubble{background:linear-gradient(120deg,rgba(139,92,246,.42),rgba(96,165,250,.35));
  border:1px solid rgba(240,171,252,.4);border-top-right-radius:4px}
.xa-bubble.dots{display:flex;gap:5px;align-items:center;padding:14px}
.xa-bubble.dots i{width:6px;height:6px;border-radius:50%;background:#c9b8ff;animation:xa-dotb 1s ease-in-out infinite}
.xa-bubble.dots i:nth-child(2){animation-delay:.18s}
.xa-bubble.dots i:nth-child(3){animation-delay:.36s}
@keyframes xa-dotb{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-5px);opacity:1}}
.xa-chips{display:flex;flex-wrap:wrap;gap:7px;padding:10px 14px 4px}
.xa-chips button{font-size:11px;padding:6px 12px;border-radius:99px;cursor:pointer;transition:all .3s;
  color:#c9b8ff;background:rgba(139,92,246,.1);border:1px solid rgba(167,139,250,.22);letter-spacing:.04em}
.xa-chips button:hover{color:#fff;border-color:#f0abfc;background:rgba(240,171,252,.14)}
.xa-input{display:flex;gap:10px;padding:12px 14px 14px}
.xa-input .field{flex:1;border-radius:99px;font-size:13px;padding:9px 16px;color:#eae6ff;
  background:rgba(20,18,60,.6);border:1px solid rgba(167,139,250,.22);outline:none;transition:border .3s}
.xa-input .field:focus{border-color:rgba(201,184,255,.5);box-shadow:0 0 0 3px rgba(139,92,246,.15)}
.xa-input .field::placeholder{color:#9494c2}
.xa-send{flex:none;width:42px;height:42px;border-radius:50%;border:none;font-size:17px;color:#fff;cursor:pointer;
  background:linear-gradient(135deg,#8b5cf6,#818cf8);box-shadow:0 8px 20px -6px rgba(124,58,237,.9);
  transition:transform .3s}
.xa-send:hover{transform:scale(1.1)}
@media(max-width:640px){
  .xa-fab{right:16px;bottom:16px;width:56px;height:56px;font-size:24px}
  .xa-panel{right:10px;bottom:88px;height:min(430px,68vh)}
}`;
  const styleEl=document.createElement('style');
  styleEl.textContent=CSS;
  document.head.appendChild(styleEl);

  /* ---------- DOM 注入：悬浮球 + 聊天面板 ---------- */
  const fab=document.createElement('button');
  fab.className='xa-fab'; fab.id='xa-fab';
  fab.title='召唤全站小助手'; fab.setAttribute('aria-label','召唤全站小助手');
  fab.textContent='🤖';

  const panel=document.createElement('div');
  panel.className='xa-panel'; panel.id='xa-panel';
  panel.innerHTML=`
    <div class="xa-head">
      <span class="xa-ava">🤖</span>
      <div><b>小相 · 全站小助手</b><small>在线 · 陪你逛拾相</small>
        <!-- 最近一次回答的来源徽章：回答生成后更新 -->
        <span class="xa-badge" id="xa-badge" style="display:none"></span></div>
      <button class="xa-close" id="xa-close" title="收起">✕</button>
    </div>
    <div class="xa-chat" id="xa-chat"></div>
    <div class="xa-chips" id="xa-chips"></div>
    <div class="xa-input">
      <input class="field" id="xa-text" placeholder="向小相提问…（回车发送）" maxlength="60">
      <button class="xa-send" id="xa-send" title="发送">➤</button>
    </div>`;
  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const chat=panel.querySelector('#xa-chat'),
        chipsBox=panel.querySelector('#xa-chips'),
        input=panel.querySelector('#xa-text'),
        badgeEl=panel.querySelector('#xa-badge');
  let welcomed=false;

  /* ---------- 上下文构造：当前页名 + 站内照片摘要 ---------- */
  const PAGE_NAMES={home:'首页',organize:'智能整理',knowledge:'AI 知识库',
                    social:'社交工坊',gallery:'图片集',showcase:'作品网站',hub:'功能中枢'};
  function pageName(){
    const k=(document.body&&document.body.dataset.page)||'';
    return PAGE_NAMES[k]||document.title||'拾相';
  }
  function photoDigest(){
    let ps=[];
    try{ ps=XIANG.loadPhotos(false)||[]; }catch(e){ ps=[]; }
    return ps.slice(0,8).map(p=>({name:p.name}));
  }

  /* ---------- 本地关键词回答（网关异常时的兜底） ---------- */
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  function localAnswer(q){
    if(/你好|您好|hi|hello|嗨|哈喽/i.test(q))
      return '你好呀 ✦ 我是小相，拾相的全站小助手——想了解哪块功能，直接问我就好。';
    if(/能做|做什么|功能|介绍|网站是什么/.test(q))
      return '拾相是一个 AI 智能相册管家：智能整理台帮你筛选分类照片，AI 知识库把课件变成笔记，社交工坊生成文案与表情包，图片集负责收藏配文，作品网站还能一键生成个人展示页 ✦';
    if(/导入|上传|照片哪里/.test(q))
      return '去「智能整理台」把照片倒进来即可：支持拖拽上传，也有一键倒入示例照片。之后所有 AI 功能都会基于这些照片工作 ✦';
    if(/哪些功能|用了大模型|哪里用.*模型/.test(q))
      return '笔记生成、显微镜判读、废片成精、表情包文案、盲盒卡片、朋友圈文案、回忆录短句、图片集配文、AI 导览员，还有我——都统一走大模型网关 ✦';
    if(/配置|模型|API|key/i.test(q))
      return '点击首页「配置大模型」按钮：选一个模型名称、填上 API Key 就能用——Base URL 与模型 ID 会自动填充，密钥只保存在你自己的浏览器里 ✦';
    if(/整理|分类|筛选/.test(q))
      return '智能整理台提供端侧预筛（模糊检测、相似度去重、场景初筛）与 AI 智能分类，拖入照片后点「开始整理」就能看到分组结果 ✦';
    if(/笔记|复习|知识|期末/.test(q))
      return '在「AI 知识库」上传课件照片，可以一键生成结构化笔记、思维导图与自测试题——期末复习利器 ✦';
    return pick([
      '这个问题让我想想……建议先去「智能整理台」倒入照片，站里很多功能都以它为起点 ✦',
      '我还在学习这句话的意思——换个问法试试，或直接点上方的问题标签快速上手 ✦',
      '好问题！每个页面顶部都有功能说明，也可以让我带你去对应页面看看 ✦']);
  }

  /* ---------- 消息渲染 ---------- */
  function addMsg(kind,text){
    const m=document.createElement('div');
    m.className='xa-msg '+kind;
    m.innerHTML=`<span class="m-ava">${kind==='g'?'🤖':'🙂'}</span><div class="xa-bubble"></div>`;
    m.querySelector('.xa-bubble').textContent=text;
    chat.appendChild(m); chat.scrollTop=chat.scrollHeight;
    return m;
  }
  function addThinking(){
    const m=document.createElement('div');
    m.className='xa-msg g';
    m.innerHTML='<span class="m-ava">🤖</span><div class="xa-bubble dots"><i></i><i></i><i></i></div>';
    chat.appendChild(m); chat.scrollTop=chat.scrollHeight;
    return m;
  }
  function setBadge(t){
    if(!badgeEl) return;
    if(t){ badgeEl.textContent=t; badgeEl.style.display=''; }
    else badgeEl.style.display='none';
  }

  /* ---------- 回答主流程：大模型网关优先，异常回退本地 ---------- */
  async function botReply(q){
    const thinking=addThinking();
    let text='';
    try{
      // 走中央大模型网关：assistant 模块（问题 + 当前页名 + 站内照片摘要）
      const [r]=await Promise.all([
        XIANG.AI.chat('assistant',{context:{question:q,page:pageName(),photos:photoDigest()}}),
        new Promise(res=>setTimeout(res,600))   // 至少保留 0.6s 的「思考」节奏
      ]);
      if(r&&r.ok&&r.text){
        text=String(r.text).trim();
        setBadge(XIANG.AI.badge(r));
      }
      if(r&&r.fallback===true) XIANG.toast('已回退内置体验模型');
    }catch(e){ /* 网关异常：静默回退本地关键词回答，不中断页面 */ }
    thinking.remove();
    if(!text){                                  // ok:false / 空文本 / 异常 → 本地兜底
      text=localAnswer(q);
      setBadge('✦ 本地关键词回答');
    }
    const m=document.createElement('div');
    m.className='xa-msg g';
    m.innerHTML='<span class="m-ava">🤖</span><div class="xa-bubble"></div>';
    chat.appendChild(m);
    XIANG.typewriter(m.querySelector('.xa-bubble'),text,18,()=>{chat.scrollTop=chat.scrollHeight;});
    chat.scrollTop=chat.scrollHeight;
  }
  function send(v){
    v=(v||input.value).trim();
    if(!v)return;
    addMsg('v',v);
    input.value='';
    botReply(v);
  }

  /* ---------- 建议问题 chips ---------- */
  const QUESTIONS=['这个网站能做什么？','怎么导入照片？','哪些功能用了大模型？','怎么配置我自己的模型？'];
  QUESTIONS.forEach(q=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=q;
    b.onclick=()=>send(q);
    chipsBox.appendChild(b);
  });
  panel.querySelector('#xa-send').onclick=()=>send();
  input.addEventListener('keydown',e=>{ if(e.key==='Enter')send(); });

  /* ---------- 开合控制 ---------- */
  function openPanel(){
    panel.classList.add('open');
    if(!welcomed){
      welcomed=true;
      const m=document.createElement('div');
      m.className='xa-msg g';
      m.innerHTML='<span class="m-ava">🤖</span><div class="xa-bubble"></div>';
      chat.appendChild(m);
      XIANG.typewriter(m.querySelector('.xa-bubble'),
        '你好呀，我是全站小助手「小相」✦ 我守在拾相每个页面的右下角——点下面的问题，或直接向我提问吧。',
        22,()=>{chat.scrollTop=chat.scrollHeight;});
    }
    setTimeout(()=>input.focus(),200);
  }
  function closePanel(){ panel.classList.remove('open'); }
  fab.onclick=()=>panel.classList.contains('open')?closePanel():openPanel();
  panel.querySelector('#xa-close').onclick=closePanel;

  /* ---------- 对外接口（供页面按钮召唤，如 showcase 的「召唤导览员」） ---------- */
  window.XIANG_ASSISTANT={ open:openPanel, close:closePanel,
    toggle:()=>panel.classList.contains('open')?closePanel():openPanel() };
})();
