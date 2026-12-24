// T-Space wall display. Editing is local to this panel until the player applies it.
window.iskraMosaic=({root,touch,inks,pixels,save,preview,done})=>{
  const panel=document.createElement('section');
  panel.className='mStudio';panel.setAttribute('aria-label','Заставка T-Space');
  panel.innerHTML=`<style>
#liminal[data-mosaic] > :is(header,footer,.lExit,.lStick,.lGuide){display:none}
#liminal .mStudio{position:absolute;inset:0;display:grid;place-items:center;text-shadow:none;
  background:linear-gradient(135deg,#070f1be8,#0e1a2af2);font:550 clamp(14px,1.6vw,17px)/1.25 Onest,Arial,sans-serif;
  --side:min(88vw,calc(100dvh - 198px),410px)}
#liminal .mEdit{display:grid;grid-template-areas:'title' 'grid' 'palette' 'buttons';justify-items:center;
  gap:10px;width:min(94vw,420px);margin:auto}
#liminal .mTitle{grid-area:title;display:grid;grid-template-columns:1fr auto;align-items:center;width:100%}
#liminal .mTitle b{color:#ffdc44;letter-spacing:.11em;font-size:12px}
#liminal .mTitle h2{font:720 24px/1.12 Onest,Arial,sans-serif;letter-spacing:-.03em;color:white;margin:1px 0 0}
#liminal .mTitle p{grid-column:1/-1;margin:6px 0 0;color:#dae6f7;font-size:.95em;max-width:100%}
#liminal .mStudio button{border-radius:10px;background:#253448;font-weight:650}
#liminal .mStudio button:focus-visible{outline:2px solid white;outline-offset:1px;z-index:1}
#liminal .mStudio .mClose{font-size:26px;font-weight:400;border-radius:50%}
#liminal .mPixels{grid-area:grid;display:grid;grid-template-columns:repeat(8,1fr);background:#091222;
  width:var(--side);aspect-ratio:1;touch-action:none;box-shadow:0 0 0 3px #0a1526;border-radius:6px}
#liminal .mPixels button{min-width:0;min-height:0;background:var(--tile-color,#21344b);cursor:crosshair;
  border:1px solid #0a1526;border-radius:4px;box-shadow:inset 0 2px #ffffff0b}
#liminal .mPixels button:focus-visible{outline:3px solid white;outline-offset:-3px;box-shadow:inset 0 0 0 5px #081725}
#liminal .mPalette{grid-area:palette;display:flex;width:min(100%,284px);justify-content:space-between}
#liminal .mPalette button{background:none;display:grid;place-items:center;color:#121a26;border:2px solid transparent}
#liminal .mPalette span{display:grid;place-items:center;width:30px;height:30px;background:var(--tile-color);border-radius:7px}
#liminal .mPalette [aria-pressed=true]{border-color:var(--tile-color);background:#354659}
#liminal .mButtons{grid-area:buttons;display:flex;gap:8px;width:100%}
#liminal .mButtons button{flex:1}
#liminal .mStudio .mApply,#liminal .mResult button{background:#ffdb36;color:#111e32;padding:0 12px;flex:1.3}
#liminal .mStudio[data-view]{background:linear-gradient(transparent 58%,#020a16e8);align-items:end;text-align:center;
  padding:0 var(--edge) var(--foot)}
#liminal .mResult p{font-weight:650;text-shadow:0 1px 5px black;margin-bottom:10px}
#liminal .mResult button{min-width:146px}
@media(max-height:560px) and (orientation:portrait){
 #liminal .mEdit{gap:6px;width:91vw}
 #liminal .mTitle h2{font-size:21px}
 #liminal .mTitle p{font-size:13px}
}
@media(min-aspect-ratio:6/5),(max-height:430px) and (orientation:landscape){
 #liminal .mStudio{--side:min(49vw,calc(100dvh - 34px),420px)}
 #liminal .mEdit{width:auto;grid-template-areas:'grid title' 'grid palette' 'grid buttons';
   column-gap:3vw;grid-template-columns:var(--side) min(42vw,312px);align-items:center}
 #liminal .mButtons{flex-wrap:wrap}
 #liminal .mApply{white-space:nowrap}
}
</style>
<div class="mEdit">
 <div class="mTitle"><div><b>T-SPACE　/　8 × 8</b><h2>Заставка</h2></div>
 <button class="mClose" aria-label="Выйти без изменений">×</button>
 <p>${touch?'Веди пальцем. Повтори, чтобы стереть.':'Стрелки и пробел или мышь. Цвета 1–4.'}</p></div>
 <div class="mPixels" role="group" aria-label="Рисунок 8 на 8"></div>
 <div class="mPalette" role="group" aria-label="Цвет"></div>
 <div class="mButtons"><button class="mClear">Очистить</button><button class="mApply" aria-keyshortcuts="E"></button></div>
</div>
<div class="mResult" hidden><p role="status"></p><button>В офис</button></div>`;
  const q=s=>panel.querySelector(s),grid=q('.mPixels'),palette=q('.mPalette'),apply=q('.mApply');
  const names=['Пусто','Жёлтый','Мятный','Розовый','Белый'],data=Array.from(pixels,Number);
  const cells=[],swatches=[];
  let index=0,brush=1,stroke=null,shown=false,result;
  function label(){
    const text=(data.some(Boolean)?'На экраны':'Выключить')+(touch?'':' · E');
    if(apply.textContent!==text)apply.textContent=text;
  }
  function paint(i,value){
    data[i]=value;
    const b=cells[i];
    b.style.setProperty('--tile-color',inks[value]);
    b.setAttribute('aria-label',`Ряд ${1+(i>>3)}, столбец ${1+(i%8)}. ${names[value]}`);
  }
  function choose(value){
    brush=value;
    swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===brush)));
  }
  function focus(i){
    cells[index].tabIndex=-1;index=i;
    cells[index].tabIndex=0;cells[index].focus({preventScroll:true});
  }
  for(let i=0;i<64;i++){
    const b=document.createElement('button');
    b.tabIndex=i?-1:0;
    b.onclick=e=>{if(!e.detail){paint(i,data[i]===brush?0:brush);label()}};
    cells.push(b);grid.append(b);paint(i,data[i]);
  }
  for(let i=1;i<inks.length;i++){
    const b=document.createElement('button');
    b.style.setProperty('--tile-color',inks[i]);b.setAttribute('aria-label',names[i]);
    b.setAttribute('aria-keyshortcuts',String(i));
    b.innerHTML='<span>'+(touch?'':i)+'</span>';
    b.onclick=()=>choose(i);swatches.push(b);palette.append(b);
  }
  choose(1);label();
  // Interpolate coalesced touches so a quick swipe leaves a continuous stroke.
  grid.onpointerdown=e=>{
    const i=cells.indexOf(e.target);
    if(i<0||stroke||e.button!==0||!e.isPrimary)return;
    e.preventDefault();grid.setPointerCapture(e.pointerId);
    stroke={id:e.pointerId,i,value:data[i]===brush?0:brush};
    focus(i);paint(i,stroke.value);label();
  };
  grid.onpointermove=e=>{
    if(e.pointerId!==stroke?.id)return;
    const i=cells.indexOf(document.elementFromPoint(e.clientX,e.clientY));
    if(i<0||i===stroke.i)return;
    const a=stroke.i,x=a%8,y=a>>3,dx=i%8-x,dy=(i>>3)-y;
    const n=Math.max(Math.abs(dx),Math.abs(dy));
    for(let j=1;j<=n;j++)paint(8*Math.round(y+dy*j/n)+Math.round(x+dx*j/n),stroke.value);
    stroke.i=i;label();
  };
  grid.onlostpointercapture=grid.onpointerup=grid.onpointercancel=e=>{
    if(stroke?.id===e.pointerId)stroke=null;
  };
  q('.mClear').onclick=()=>{data.forEach((_,i)=>paint(i,0));label();focus(0)};
  q('.mClose').onclick=q('.mResult button').onclick=done;
  apply.onclick=()=>{
    if(shown)return;
    shown=true;result=data.some(Boolean)?data.join(''):'';
    const saved=save(result);
    panel.dataset.view='';q('.mEdit').hidden=true;q('.mResult').hidden=false;
    q('.mResult p').textContent=(result?'Твой рисунок на экранах T-Space.':'Заставка выключена.')+
      (saved?'':' До выхода с этажа.');
    preview(result);
    q('.mResult button').focus({preventScroll:true});
  };
  root.dataset.mosaic='';root.append(panel);focus(0);
  return {
    key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      const k=e.code;
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Enter','NumpadEnter','Space'].includes(k))return;
      e.preventDefault();
      if(k==='Escape'&&!e.repeat)return done();
      if(shown)return;
      if(k==='KeyE'&&!e.repeat)return apply.click();
      if(k==='Delete'&&!e.repeat)return q('.mClear').click();
      if(/^(Digit|Numpad)[1-4]$/.test(k)){choose(Number(k.at(-1)));focus(index)}
      if(k==='ArrowLeft'||k==='ArrowRight')focus((index&56)+((index+(k==='ArrowLeft'?7:1))%8));
      if(k==='ArrowUp'||k==='ArrowDown')focus((index+(k==='ArrowUp'?56:8))%64);
    },
    back:done,resize(){if(shown)preview(result)},
    dispose(){panel.remove();delete root.dataset.mosaic}
  };
};
