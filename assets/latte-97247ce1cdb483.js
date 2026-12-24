// A pour is timed on release, independently of the display refresh rate.
window.iskraLatte=function(root,tone){
  'use strict';
  const recipes=[
    {name:'Сердце',marks:[.64,.38],width:.115,ms:2100},
    {name:'Тюльпан',marks:[.46,.73,.32],width:.095,ms:1950},
    {name:'Ёлочка',marks:[.7,.4,.57,.27],width:.08,ms:1850}
  ];
  const key='iskra.latte.v1',best=[0,0,0];
  let pending=false;
  // Other tabs can finish a recipe during a pour. A saved sequence
  // unlocks recipes only up to the first missing or invalid result.
  function syncBest(index,result){
    let raw,saved;
    try{raw=localStorage.getItem(key)}catch{}
    if(raw)try{saved=JSON.parse(raw)}catch{}
    if(Array.isArray(saved)){
      for(let i=0;i<best.length;i++){
        const score=saved[i];
        if(!Number.isInteger(score)||score<=0||score>100)break;
        best[i]=Math.max(best[i],score);
      }
    }
    const higher=index!==undefined&&result>best[index];
    if(higher){best[index]=result;pending=true}
    // A failed read can hide a newer record. Keep this result in memory
    // until a retry can merge all three recipes before writing.
    if(pending&&raw!==undefined){
      const merged=JSON.stringify(best);
      try{
        if(merged!==raw)localStorage.setItem(key,merged);
        pending=false;
      }catch{}
    }
    return higher;
  }
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  const listen=new AbortController(),signal=listen.signal;
  const on=(node,name,fn)=>node.addEventListener(name,fn,{signal,capture:true});
  const clamp=x=>Math.max(0,Math.min(1,x));
  const game=document.createElement('section');
  game.className='latte';
  game.setAttribute('aria-label','Латте-арт');
  game.innerHTML=`<style>
#night25 .latte{
 position:absolute;inset:0;isolation:isolate;
 display:grid;grid-template-columns:41% 59%;grid-template-rows:auto 1fr auto;
 padding:var(--safeT) var(--side) var(--safeB);box-sizing:border-box;
 color:#fffcf2;text-shadow:0 2px 6px #04061780;font-variant-numeric:tabular-nums
}
#night25 .latte:before{
 content:"";position:absolute;inset:0;z-index:-1;
 background:linear-gradient(96deg,#061027ed 0%,#0b1431cd 37%,#0a123982 79%),linear-gradient(0deg,#030b22ac,transparent 50%);
 -webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px)
}
#night25 .latte [hidden]{display:none!important}
#night25 .latte header{grid-column:1;display:flex;align-items:center;height:44px;
 font-size:clamp(12px,1.1vw,17px);font-weight:680;color:var(--gold);letter-spacing:.12em;text-transform:uppercase}
#night25 .latte .laCup{grid-column:2;grid-row:1/4;display:grid;place-items:center;min-height:0}
#night25 .latte canvas{position:static;inset:auto;height:auto;display:block;width:min(55vw,91dvh,850px);aspect-ratio:1;touch-action:none}
#night25 .latte .laCopy{align-self:center;grid-column:1;grid-row:2}
#night25 .latte h2{margin:0;font:600 clamp(29px,4.8vw,82px)/1.06 Onest,sans-serif;letter-spacing:-.045em}
#night25 .latte .laRow{display:flex;min-height:46px;gap:.55em;align-items:center}
#night25 .latte p{margin:0;font:530 clamp(15px,min(1.8vw,3.7vh),27px)/1.32 Onest,sans-serif;
 max-width:22em;text-wrap:pretty;min-height:2.64em}
#night25 .latte .laStat{color:#b9d7fb;font-size:clamp(13px,1.28vw,22px);margin:.9em 0}
#night25 .latte .laScore{font-weight:660;color:var(--gold)}
#night25 .latte footer{grid-column:1;grid-row:3;display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;padding-bottom:2vh}
#night25 .latte button{
 background:none;border:0;border-radius:0;box-shadow:none;padding:0;margin:0;
 color:inherit;font:580 clamp(15px,1.55vw,24px)/1.2 Onest,sans-serif;
 text-shadow:inherit;min-width:44px;min-height:46px;touch-action:none;-webkit-touch-callout:none;
 cursor:pointer;outline-offset:3px;transition:none;transform:none
}
#night25 .latte button:focus-visible{outline:2px solid var(--gold)}
#night25 .latte .laSwitch{font-size:26px;color:var(--gold)}
#night25 .latte .laPour,#night25 .latte .laNext{
 display:flex;gap:.7em;align-items:center;justify-content:center;min-height:54px;
 color:var(--gold);border-bottom:2px solid currentColor;padding:0 10px
}
#night25 .latte .laPour{min-width:min(235px,100%);font-size:clamp(18px,1.9vw,29px)}
#night25 .latte .laPour svg{height:1.14em;width:1em;fill:currentColor}
#night25 .latte[data-hit] .laPour{color:#8af9e3}
#night25 .latte .laNext[hidden]+.laRetry{color:var(--gold)}
@media(aspect-ratio > 9/10) and (max-width:460px){
 #night25 .latte{grid-template-columns:44% 56%}
 #night25 .latte .laCup{grid-template-columns:100%}
 #night25 .latte canvas{max-width:100%}
 #night25 .latte .laRow{gap:0}
 #night25 .latte h2{font-size:clamp(18px,10vw - 14px,29px)}
}
@media(max-aspect-ratio:9/10){
 #night25 .latte{grid-template-columns:100%;grid-template-rows:44px 1fr auto auto}
 #night25 .latte .laCup{grid-column:1;grid-row:2;grid-template-columns:100%}
 #night25 .latte canvas{width:min(96vw,calc(100dvh - 249px),640px)}
 #night25 .latte .laCopy{grid-row:3;text-align:center}
 #night25 .latte h2{font-size:clamp(26px,4.6dvh,50px)}
 #night25 .latte .laRow,#night25 .latte footer{justify-content:center}
 #night25 .latte .laStat{margin:.48em 0}
 #night25 .latte p{margin:auto;max-width:22em;font-size:clamp(15px,2.2dvh,25px)}
 #night25 .latte footer{grid-row:4;padding:6px 0 0;gap:0 12px}
 #night25 .latte .laPour{min-height:50px}
 #night25 .latte .laNext{padding:0 4px;min-height:50px}
}
@media(min-aspect-ratio:9/10) and (max-height:480px){
 #night25 .latte{padding-bottom:max(10px,env(safe-area-inset-bottom))}
 #night25 .latte .laStat{margin:6px 0}
 #night25 .latte footer{padding:0}
 #night25 .latte .laNext,#night25 .latte .laPour{min-height:44px}
}
</style>
<header>Дринкит　/　Латте-арт</header>
<div class="laCup"><canvas role="img"></canvas></div>
<div class="laCopy">
 <div class="laRow"><h2></h2><button class="laSwitch" aria-label="Сменить рисунок">›</button></div>
 <div class="laStat"></div>
 <p aria-live="polite"></p>
</div>
<footer>
 <button class="laPour"><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1C9 6 1 12 1 17a9 9 0 1 0 18 0C19 12 11 6 10 1Z"/><path d="M5 16q-1 4 4 6" fill="none" stroke="#1e3352" stroke-width="2" stroke-linecap="round"/></svg><span></span></button>
 <button class="laNext" hidden></button><button class="laRetry" hidden>Ещё раз</button>
</footer>`;
  const find=sel=>game.querySelector(sel);
  const title=find('h2'),stat=find('.laStat'),tip=find('p'),pour=find('.laPour'),action=find('.laPour span');
  const next=find('.laNext'),again=find('.laRetry'),change=find('.laSwitch');
  const canvas=find('canvas'),ctx=canvas.getContext('2d');
  const base=document.createElement('canvas'),g=base.getContext('2d');
  const tau=2*Math.PI,{sin,cos}=Math;
  let level=0,recipe,values,holder=null,start=0,frame=0,done=false;
  const radius=198;
  function disc(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
  }
  function gradient(ramp,...stops){
    stops.forEach((s,i)=>ramp.addColorStop(i/(stops.length-1),s));
    return ramp;
  }
  // Bake glazed ceramic, reflections and crema under the milk layers.
  function bake(){
    let seed=17;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const gloss=(...stops)=>gradient(g.createLinearGradient(-150,-220,156,216),...stops);
    g.save();
    g.shadowColor='#020619d9';g.shadowBlur=base.width*.046;g.shadowOffsetY=base.width*.04;
    disc(g,0,0,264,gloss('#7bceff','#224991','#122957','#496ccc'));
    g.restore();
    disc(g,0,0,260,gloss('#3466d8','#1b357d','#142657','#37529a'));
    disc(g,0,0,248,gloss('#1a356b','#1740b0','#3469ce','#2950ae'));
    for(let j=0;j<3;j++){
      g.beginPath();g.arc(0,0,258-j*2,3.35+j*.25,4.63-j*.15);
      g.strokeStyle='#efffff79';g.lineWidth=1.2;g.stroke();
    }
    g.save();g.rotate(.46);
    const handle=new Path2D('M172 -44 C220 -32 296 -65 296 0 C296 67 229 31 172 44Z M205 -19 Q274 -33 274 0 Q274 31 205 20Z');
    g.shadowColor='#0a102db3';g.shadowBlur=base.width*.03;g.shadowOffsetY=base.width*.023;
    g.fillStyle=gradient(g.createLinearGradient(0,-46,0,47),'#b9c4de','#fffef3','#e9e4da','#8c94b6');
    g.fill(handle,'evenodd');g.restore();
    g.save();g.shadowColor='#070f39d9';g.shadowBlur=base.width*.037;g.shadowOffsetY=base.width*.025;
    disc(g,0,0,216,gloss('#fffef4','#fdf8ee','#dcd6c8','#a69988'));g.restore();
    disc(g,0,0,212,gloss('#d8dae3','#fffef4','#fcfeff'));
    disc(g,0,0,205,gloss('#908782','#e5d8c2','#fffdee'));
    disc(g,0,0,radius+1,'#683218');
    disc(g,0,0,radius,gradient(g.createRadialGradient(-51,-58,7,0,0,radius),
      '#c58447','#bc7139','#b2622e','#ac5a27','#a25123','#cc8244'));
    g.save();g.beginPath();g.arc(0,0,radius,0,tau);g.clip();
    for(let i=0;i<105;i++){
      const a=rand()*tau,r=130+rand()*75;
      g.strokeStyle=i%3?'#ffda9421':'#782b191f';g.lineWidth=.35+rand()*2.3;
      g.beginPath();g.ellipse(0,0,r,r*.93,a,0,rand()*3);g.stroke();
    }
    for(let i=0;i<4200;i++){
      const a=rand()*tau,r=radius*Math.sqrt(1-rand()**3),size=.25+rand()**4*1.6;
      const x=cos(a)*r,y=sin(a)*r;
      disc(g,x,y,size,i%2?'#fff8b735':'#4821034d');
      if(size>1.48)disc(g,x-size*.22,y-size*.42,size*.32,'#fff6ccaa');
    }
    g.restore();
  }
  const layers=[
    [[-6,144,149],[-10,94,95]],
    [[49,138,93],[-13,104,90],[-76,66,62]],
    [[78,137,60],[22,112,63],[-32,86,62],[-86,57,56]]
  ];
  const leaf=new Path2D('M0 .98 C-.36 .56 -1.02 .58 -1 -.36 Q-.62 -.02 -.36 -.68 Q0 -1.44 .36 -.68 Q.62 -.02 1 -.36 C1.02 .58 .36 .56 0 .98Z');
  const heart=new Path2D('M0 1 C-.22 .77 -1 .57 -1 -.32 C-1 -1 .018 -1.32 0 -.35 C-.018 -1.32 1 -1 1 -.32 C1 .57 .22 .77 0 1Z');
  function petal(c,amount,i){
    if(!amount)return;
    const f=Math.min(1.32,Math.sqrt(amount/recipe.marks[i]));
    const [y,w,h]=layers[level][i];
    // Layered milk pushes the preceding pour outwards. A fine stream
    // cuts through the centres on the final stroke.
    c.save();c.beginPath();c.arc(0,0,radius-2,0,tau);c.clip();
    c.translate(0,y);c.scale(w*f,h*f);
    const shape=level===2?leaf:heart;
    for(const [factor,color] of [[1.095,'#e2a25f'],[1.065,'#f5cd8e'],[1.044,'#ad5828'],[1,'#fff2cd'],[.94,'#fffae7']]){
      c.save();c.scale(factor,factor);c.fillStyle=color;c.fill(shape);c.restore();
    }
    for(let i=0;i<4;i++){
      c.translate(0,.01);c.scale(.87,.84);
      c.lineWidth=.015;c.strokeStyle='#d595424a';c.stroke(shape);
    }
    c.restore();
  }
  function draw(flow=0){
    const size=canvas.width,scale=size/600;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,size,size);
    ctx.drawImage(base,0,0);ctx.setTransform(scale,0,0,scale,size/2,size/2);
    const index=values.length,marks=recipe.marks;
    // The base holds all completed layers. Animate only the current one.
    if(flow)petal(ctx,flow,index);
    if(done&&values.some(Boolean)){
      ctx.fillStyle='#fff7d9';ctx.beginPath();
      ctx.moveTo(-5,-102);ctx.quadraticCurveTo(-10,42,0,165);
      ctx.quadraticCurveTo(14,42,5,-102);ctx.fill();
      if(level===2&&values.every((_,i)=>accurate(i))){
        for(const [x,y] of [[-109,12],[108,-37],[75,86],[-74,-80],[0,-154]]){
          ctx.beginPath();
          for(let i=0;i<10;i++){
            const a=tau*i/10-Math.PI/2,r=(i%2?.46:1)*(x?10:18);
            ctx.lineTo(x+r*cos(a),y+r*sin(a));
          }
          ctx.fill();
        }
      }
    }
    if(done)return;
    const angle=f=>Math.PI*(.72+1.56*f);
    const arc=(a,b,width,color)=>{
      ctx.beginPath();ctx.arc(0,0,240,angle(a),angle(b));ctx.lineWidth=width;
      ctx.lineCap='round';ctx.strokeStyle=color;ctx.stroke();
    };
    const mark=marks[index],hit=inside(flow);
    arc(0,1,12,'#0b1945');
    arc(0,1,3,'#9fb7d9');
    arc(mark-width(),mark+width(),16,'#ffcf4f');
    if(flow)arc(0,flow,5,'#fffef3');
    const x=240*cos(angle(flow)),y=240*sin(angle(flow));
    disc(ctx,x,y,16,'#152346');disc(ctx,x,y,12,hit?'#77ffe5':'#fffdf6');
    for(let i=0;i<marks.length;i++){
      const pos=(i-(marks.length-1)/2)*27;
      disc(ctx,pos,239,8,'#0f2054');
      disc(ctx,pos,239,5.8,i===index?'#ffe28a':i>index?'#6982ae':accurate(i)?'#85ffe3':'#ff9679');
    }
  }
  const width=()=>recipe.width*(calm?1.35:1);
  const accurate=i=>Math.abs(values[i]-recipe.marks[i])<=width();
  const inside=f=>Math.abs(f-recipe.marks[values.length])<=width();
  function fit(){
    const size=Math.min(1050,Math.max(360,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))));
    if(canvas.width===size&&canvas.height===size)return;
    cancel();
    base.width=base.height=canvas.width=canvas.height=size;
    g.setTransform(size/600,0,0,size/600,size/2,size/2);
    bake();
    if(recipe){
      values.forEach((value,i)=>petal(g,value,i));
      draw();
    }
  }
  function record(){
    return best[level]?'　·　Рекорд '+best[level]+' / 100':'';
  }
  const idle=touch?'Держи «Лить»':'Держи пробел';
  function refresh(message=''){
    const count=values.length;
    canvas.setAttribute('aria-label',recipe.name+'. Слой '+(count+1)+' из '+recipe.marks.length);
    stat.textContent='Слой '+(count+1)+' из '+recipe.marks.length+record();
    tip.textContent=message||idle+' и отпусти на золотой дуге.';
    action.textContent=touch?'Лить':'Лить · пробел';
    change.hidden=!!count||!best.some(Boolean);
    draw();
  }
  function begin(i){
    syncBest();
    if(i===undefined)i=Math.max(0,best.indexOf(0));
    if(values?.some(Boolean)){
      g.clearRect(-300,-300,600,600);
      bake();
    }
    level=i;recipe=recipes[level];done=false;values=[];
    title.textContent=recipe.name;
    next.hidden=again.hidden=true;pour.hidden=false;
    game.dataset.mode='ready';refresh();
    pour.focus({preventScroll:true});
  }
  function finish(){
    done=true;game.dataset.mode='result';pour.hidden=change.hidden=true;
    const count=values.filter((_,i)=>accurate(i)).length;
    const error=values.reduce((sum,v,i)=>sum+Math.abs(v-recipe.marks[i]),0)/values.length;
    const score=Math.round(100*clamp(1-error*2.4));
    const won=count===values.length;
    const higher=syncBest(level,won?score:0);
    canvas.setAttribute('aria-label','Рисунок на пенке «'+recipe.name+'»');
    stat.innerHTML='<span class="laScore">'+score+' / 100</span>'+record();
    const target=(level+1)%recipes.length;
    next.textContent=level===2?'К сердцу':'Дальше · '+recipes[target].name;
    next.hidden=!won;again.hidden=false;
    tip.textContent=won?(pending?'Получилось! Не удалось сохранить рекорд.':
      best.every(Boolean)?'Все три рисунка готовы!':higher?'Все слои в цель! Новый рекорд.':'Все слои в цель!'):
      'В цель '+count+' из '+values.length+'. Попади в дугу на каждом слое.';
    draw();(won?next:again).focus({preventScroll:true});
    tone(won?880:330,.22,.04);
    if(won)tone(1175,.4,.025,.13);
  }
  function sample(now){
    const elapsed=Math.max(0,now-start);
    // Hold briefly before the marker moves. Slow devices still score the
    // event timestamp, even if release and press land on the same frame.
    return clamp((elapsed-120)/(recipe.ms*(calm?1.25:1)));
  }
  function animate(){
    const flow=sample(performance.now()),hit=inside(flow);
    const label=hit?'Отпусти!':flow>recipe.marks[values.length]?'Перелив':'Лью…';
    if(action.textContent!==label){
      action.textContent=label;game.toggleAttribute('data-hit',hit);
      if(hit)tone(659,.11,.03);
    }
    // The cup is unchanged during the initial 120 ms hold.
    if(flow)draw(flow);
    if(flow<1)frame=requestAnimationFrame(animate);
  }
  function press(id,e){
    if(done||holder!==null)return;
    holder=id;start=e.timeStamp;game.dataset.mode='pouring';
    change.hidden=true;
    tip.textContent='Отпусти на золотой дуге.';
    animate();
  }
  function stop(){
    cancelAnimationFrame(frame);holder=null;game.removeAttribute('data-hit');
  }
  function cancel(){
    if(holder===null)return;
    stop();game.dataset.mode='ready';refresh('Слой не засчитан. '+idle+' ещё раз.');
  }
  function release(id,e){
    if(holder!==id)return;
    const flow=sample(e.timeStamp),hit=inside(flow);
    stop();petal(g,flow,values.length);values.push(flow);
    if(values.length===recipe.marks.length)return finish();
    game.dataset.mode='ready';
    refresh(hit?'Точно! Теперь следующий слой.':flow<recipe.marks[values.length-1]?'Рано. В следующий раз подержи дольше.':'Перелив. Отпусти чуть раньше.');
    tone(hit?784:294,.17,.034);
  }
  // Touch browsers can dispatch a click to the new button under the
  // finger when the final release hides the pour control.
  let pressed=null;
  on(game,'pointerdown',e=>{pressed=e.target.closest('button')});
  on(game,'click',e=>{
    if(e.detail&&pressed!==e.target.closest('button')){
      e.preventDefault();e.stopImmediatePropagation();
    }
  });
  pour.onpointerdown=e=>{
    if(e.button!==0||holder!==null)return;
    e.preventDefault();pour.setPointerCapture(e.pointerId);press(e.pointerId,e);
  };
  pour.onpointerup=e=>release(e.pointerId,e);
  pour.onpointercancel=pour.onlostpointercapture=e=>{if(holder===e.pointerId)cancel()};
  pour.oncontextmenu=e=>e.preventDefault();
  function switchRecipe(direction){
    if(holder!==null||values.length)return;
    syncBest();
    const locked=best.indexOf(0);
    const count=locked<0?recipes.length:locked+1;
    begin((level+direction+count)%count);
  }
  change.onclick=()=>switchRecipe(1);
  next.onclick=()=>begin((level+1)%recipes.length);
  again.onclick=()=>begin(level);
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault();e.stopImmediatePropagation();
      if(!change.hidden)switchRecipe(e.code==='ArrowLeft'?-1:1);
      else if(done&&!next.hidden)(document.activeElement===next?again:next).focus();
      return;
    }
    if(!['Space','Enter','NumpadEnter'].includes(e.code))return;
    if(e.repeat){e.preventDefault();e.stopImmediatePropagation();return}
    if(done||e.target!==pour&&e.target.closest?.('button'))return;
    e.preventDefault();e.stopImmediatePropagation();press(e.code,e);
  });
  on(window,'keyup',e=>{
    if(e.code===holder){e.preventDefault();e.stopImmediatePropagation();release(e.code,e)}
  });
  // Rotation can move the button without changing the backing pixel size.
  on(window,'resize',cancel);
  // A key held across Tab belongs to the old control. Pointer pours use capture.
  on(window,'blur',e=>{if(e.target===window||typeof holder==='string')cancel()});
  on(document,'visibilitychange',()=>{if(document.hidden)cancel()});
  const watch=new ResizeObserver(fit);
  function dispose(){
    if(pending)syncBest();
    stop();watch.disconnect();listen.abort();base.width=canvas.width=0;game.remove();
  }
  root.append(game);
  try{
    fit();begin();watch.observe(canvas);
    root.querySelector('.sceneCaption').remove();
    root.querySelector('.n25Place').remove();
  }catch(err){dispose();throw err}
  return dispose;
};
