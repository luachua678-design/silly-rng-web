
(function(){
  const $=id=>document.getElementById(id);
  const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

  /* 1) Toast thay cho alert chặn màn hình */
  function toast(msg,type){
    const box=$('rx-toasts'); if(!box) return;
    const t=document.createElement('div'); t.className='rx-toast'+(type?' rx-'+type:''); t.textContent=String(msg);
    box.appendChild(t); while(box.children.length>4) box.firstChild.remove();
    setTimeout(()=>{t.classList.add('rx-out');setTimeout(()=>t.remove(),260)},Math.min(6000,2200+String(msg).length*40));
  }
  window.rxToast=toast;
  window.alert=function(m){ const s=String(m); toast(s,/không đủ|chưa|hết|lỗi/i.test(s)?'bad':(/🎉|🌟|💗|thành công|nhận/i.test(s)?'good':'')); };

  /* 2) Số vàng nhảy + hiện +/- nổi */
  const gc=$('gold-count'); let lastGold=parseInt(gc&&gc.textContent)||0;
  if(gc) new MutationObserver(()=>{
    const g=parseInt(gc.textContent); if(isNaN(g)) return; const d=g-lastGold; lastGold=g; if(!d) return;
    gc.classList.remove('rx-bump'); void gc.offsetWidth; gc.classList.add('rx-bump');
    const r=gc.getBoundingClientRect(), f=document.createElement('div');
    f.className='rx-float'; f.textContent=(d>0?'+':'')+d+' 💰'; f.style.color=d>0?'#5df0a8':'#ff7a8a';
    f.style.left=Math.max(8,r.left)+'px'; f.style.top=(r.bottom+4)+'px'; document.body.appendChild(f); setTimeout(()=>f.remove(),1150);
  }).observe(gc,{childList:true,characterData:true,subtree:true});

  /* QUESTS */
  /* Quà đăng nhập hằng ngày, chuỗi 7 ngày */
  const today=()=>{const d=new Date(Date.now()+7*36e5);return d.toISOString().slice(0,10)}; // giờ Việt Nam
  const dayDiff=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
  const REW=[60,80,100,120,150,200,400];
  function drawDaily(){
    const s=ls.get('rngx_daily',{last:null,streak:0}), b=$('rx-daily'), done=s.last===today();
    b.classList.toggle('rx-done',done);
    const next=done?s.streak:(s.last&&dayDiff(s.last,today())===1?s.streak:0);
    b.textContent=done?'✅ Đã nhận · chuỗi '+s.streak:'🎁 Quà ngày '+(next+1)+'/7 · +'+REW[next%7]+'G';
  }
  $('rx-daily').onclick=function(){
    const s=ls.get('rngx_daily',{last:null,streak:0}), t=today();
    if(s.last===t) return toast('Hôm nay bạn đã nhận rồi. Quay lại vào ngày mai!');
    s.streak=(s.last&&dayDiff(s.last,t)===1)?s.streak+1:1; s.last=t;
    const amt=REW[(s.streak-1)%7]; gold+=amt; ls.set('rngx_daily',s);
    if(typeof updateUI==='function') updateUI(); if(typeof save==='function') save();
    drawDaily(); toast('🎁 +'+amt+'G · chuỗi '+s.streak+' ngày'+(s.streak%7===0?' (mốc 7 ngày!)':''),'good');
  };
  drawDaily();

  /* Nhiệm vụ ngày */
  const QS=[
    {id:'r10',t:'Roll 10 lần',n:10,g:80,v:()=>rollCount-Q.base.rolls},
    {id:'r30',t:'Roll 30 lần',n:30,g:1000,v:()=>rollCount-Q.base.rolls},
    {id:'my1',t:'Quay ra 1 nhân vật Mythic',n:1,g:2000,v:()=>Q.my||0},
    {id:'g',t:'Kiếm thêm 300 vàng',n:300,g:100,v:()=>Math.max(0,gold-Q.base.gold)}
  ];
  let Q=ls.get('rngx_quests',null);
  function freshQ(){Q={day:today(),base:{rolls:rollCount,level:level,gold:gold},done:[],claimed:[],my:0};ls.set('rngx_quests',Q);}
  if(!Q||Q.day!==today()) freshQ();
  function drawQ(){
    const ready=QS.filter(q=>q.v()>=q.n&&!Q.claimed.includes(q.id)).length, d=$('rx-qdot');
    d.style.display=ready?'inline':'none'; d.textContent=ready;
    $('rx-qlist').innerHTML=QS.map(q=>{
      const v=Math.min(q.n,Math.max(0,q.v())), ok=v>=q.n, got=Q.claimed.includes(q.id);
      return '<div class="rx-q '+(got?'rx-got':ok?'rx-ready':'')+'"><div class="rx-row"><span>'+q.t+' <span style="color:#9a97b0">('+v+'/'+q.n+')</span></span><button data-q="'+q.id+'">'+(got?'Đã nhận':ok?'Nhận +'+q.g+'G':'+'+q.g+'G')+'</button></div><div class="rx-bar"><i style="width:'+(v/q.n*100)+'%"></i></div></div>';
    }).join('');
  }
  $('rx-qlist').onclick=e=>{
    const id=e.target.dataset&&e.target.dataset.q, q=QS.find(x=>x.id===id);
    if(!q||Q.claimed.includes(id)||q.v()<q.n) return;
    Q.claimed.push(id); ls.set('rngx_quests',Q); gold+=q.g;
    if(typeof updateUI==='function') updateUI(); if(typeof save==='function') save();
    toast('📋 Hoàn thành "'+q.t+'" · +'+q.g+'G','good'); drawQ();
  };
  $('rx-qbtn').onclick=()=>{ if(Q.day!==today()) freshQ(); drawQ(); $('rx-qm').style.display='flex'; };
  $('rx-qclose').onclick=()=>{ $('rx-qm').style.display='none'; };
  $('rx-qm').onclick=e=>{ if(e.target.id==='rx-qm') $('rx-qm').style.display='none'; };
  ['count-text','level-display','gold-count'].forEach(id=>{ const el=$(id); if(el) new MutationObserver(()=>{ if(Q.day!==today()) freshQ(); drawQ(); }).observe(el,{childList:true,characterData:true,subtree:true}); });
  const _d0=window.doRoll;
  if(typeof _d0==='function') window.doRoll=function(){
    const r=_d0.apply(this,arguments);
    if(r&&(r.class==='c_mythic'||r.class==='c_exclusive')){
      if(Q.day!==today()) freshQ();
      Q.my=(Q.my||0)+1; ls.set('rngx_quests',Q); drawQ();
      if(Q.my===1&&!Q.claimed.includes('my1')) toast('🌟 Quay ra Mythic! Mở 📋 Nhiệm vụ để nhận +2000G','good');
    }
    return r;
  };
  drawQ();
})();
