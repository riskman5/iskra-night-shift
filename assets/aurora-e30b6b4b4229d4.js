// Power both banks of screens from the pink booth in T-Space.
window.iskraAurora=({root,touch,sky,stored,done,chime,preview,save})=>{
  // Ports clockwise from north. Each solved tree uses all nine sections.
  const plans=[
    [10,12,6,6,11,9,3,10,10], [12,6,10,5,7,12,3,9,3],
    [6,10,10,13,6,12,3,9,3], [6,12,6,13,3,9,3,10,10],
    [6,12,6,5,7,9,9,3,10], [6,10,14,3,12,5,10,9,3]
  ];
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const panel=document.createElement('section');
  panel.className='aur';panel.setAttribute('aria-label','Северное сияние');
  panel.innerHTML=`<style>
#liminal[data-aurora] > :is(header,footer,.lGuide,.lStick,.lExit){display:none}
#liminal .aur{
  position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(14px,1.7vw,17px);
  padding:var(--top) 10px var(--foot);text-shadow:none;
  background:linear-gradient(#05122480,#060f20bb);font-variant-numeric:tabular-nums
}
#liminal .auCase{
  --u:min(24vw,16vh,102px);padding:13px 10px 18px;width:min(100%,calc(3 * var(--u) + 112px));
  border:1px solid #b0ecff46;border-radius:22px;box-shadow:0 14px 60px #01101d91;
  background:radial-gradient(ellipse at 90% -13%,#755989,transparent 43%),
    radial-gradient(ellipse at 0 0,#116366,transparent 52%),#0c192b
}
#liminal .auTop{display:flex;justify-content:space-between;align-items:center;padding-left:8px;gap:6px}
#liminal .auTop small{font-weight:700;font-size:.72em;letter-spacing:.13em;color:#9ffff1}
#liminal .auTop h2{margin:2px 0 0;font:750 1.43em/1.12 Onest,Arial,sans-serif;color:white;letter-spacing:-.03em}
#liminal .auClose{border-radius:50%;background:#09162770;font:400 26px Arial;align-self:flex-start}
#liminal .auCase p{margin:14px auto 0;text-align:center;line-height:1.32;color:#edfaff}
#liminal .auGrid{
  position:relative;display:grid;grid-template-columns:repeat(3,var(--u));width:max-content;
  margin:19px auto 17px;border-radius:12px;background:#071221;box-shadow:0 0 0 2px #081321
}
#liminal .auCell{
  height:var(--u);position:relative;color:#90a4bd;border:2px solid #0a1627;border-radius:12px;
  background:linear-gradient(130deg,#2c425b,#1a2c41);box-shadow:inset 0 1px #abcfff30
}
#liminal .auCell[data-live]{color:#73ffe3;background:linear-gradient(140deg,#155464,#133446)}
#liminal .auCell:focus-visible{outline:2px solid #ffdb42;outline-offset:-3px;z-index:1}
#liminal .auCell svg{width:100%;height:100%;overflow:visible;display:block;fill:none;stroke:currentColor;
  stroke-width:10;stroke-linecap:butt;stroke-linejoin:round}
#liminal .auCell svg circle{fill:#101e32;stroke-width:4}
#liminal .auCell[data-live] svg circle{fill:white}
#liminal .auCell small{position:absolute;left:8%;top:5%;font-size:.74em;font-weight:600}
#liminal .auJack{position:absolute;width:29px;height:33.3333%;top:0;display:grid;align-items:center;color:#a0b9d5}
#liminal .auJack svg{display:block;width:100%;height:32px;overflow:visible;fill:none;stroke:currentColor;stroke-width:2}
#liminal .auJack[data-live]{color:#6dffde}
#liminal .auJack:first-of-type{right:100%;color:#ffdf42}
#liminal .auJack:not(:first-of-type){left:100%}
#liminal .auStatus{display:flex;gap:6px;align-items:center;justify-content:space-between;
  color:#abc2d8;font-size:.9em;margin:0 7px}
#liminal .auStatus b{color:#83ffe0;font-size:1.09em}
#liminal .aur[data-result]{
  display:flex;flex-direction:column;justify-content:flex-end;align-items:center;
  background:linear-gradient(transparent 47%,#071322ed 100%)
}
#liminal .auResult{width:100%;text-align:center;text-shadow:0 1px 5px #000}
#liminal .auResult strong{font-size:1.4em}
#liminal .auResult p{margin:3px auto 12px}
#liminal .auButtons{display:flex;justify-content:center;gap:6px}
#liminal .auButtons button{background:#172d41;border-radius:10px;padding:0 .9em;text-shadow:none;font-weight:650}
#liminal .auButtons button:last-child{color:#102136;background:#ffdd36}
@media(max-width:380px){#liminal .auButtons button{padding:0 .62em}}
@media(max-height:430px) and (orientation:landscape){
 #liminal .auCase{--u:min(16vw,24vh,88px);width:min(100%,700px);display:grid;
   grid-template-columns:1fr calc(3 * var(--u) + 62px);align-items:center;gap:6px;padding:7px}
 #liminal .auGrid{grid-area:1/2/4/3;margin:0 auto}
 #liminal .auTop h2{font-size:1.15em}
 #liminal .auCase p{margin:0}
 #liminal .auStatus{flex-wrap:wrap;justify-content:center;gap:3px 12px}
}
@media(max-height:430px) and (orientation:portrait){#liminal .auCase{--u:14vh}}
</style>
<div class="auCase">
 <div class="auTop"><div><small>T-SPACE  /  17</small><h2>Северное сияние</h2></div>
 <button class="auClose" aria-label="К кабинке">×</button></div>
 <p>${touch?'Касайся секций, чтобы их повернуть.':'Поворачивай секции клавишами 1–9.'} Подай ток от молнии к обоим экранам.</p>
 <div class="auGrid">
  <span class="auJack"><svg viewBox="0 0 30 32"><path d="M18 16 H32"/><path fill="currentColor" d="M14 3 3 17H10L7 29 19 13H12Z"/></svg></span>
  ${[0,2].map(y=>'<span class="auJack" style="top:'+y*100/3+'%"><svg viewBox="0 0 30 32"><path d="M-2 16H8M12 26H24M18 22V26"/><rect x="8" y="8" width="20" height="14" rx="2"/></svg></span>').join('')}
 </div>
 <div class="auStatus" role="status"><b></b><span></span><span></span></div>
</div>
<div class="auResult" hidden>
 <strong></strong><p role="status"></p>
 <div class="auButtons"><button></button><button>Ещё раз</button><button>К кабинке</button></div>
</div>`;
  const grid=panel.querySelector('.auGrid'),box=panel.querySelector('.auCase'),result=panel.querySelector('.auResult');
  const [power,upper,lower]=grid.children;
  const [count,score,record]=panel.querySelector('.auStatus').children;
  const [toggle,retry,leave]=result.querySelectorAll('button');
  const close=panel.querySelector('.auClose');
  const cells=[],paths=['M50 50V-4','M50 50H104','M50 50V104','M50 50H-4'];
  const names=['вверх','вправо','вниз','влево'];
  let source,board,moves,layout;
  root.dataset.aurora='';root.append(panel);
  function show(){
    preview();
    toggle.textContent=sky.on?'Погасить':'Включить';
    result.querySelector('strong').textContent=sky.on?'Северное сияние':'Обычный свет';
    result.querySelector('p').textContent=(moves?'Ходы · '+moves+'   /   ':'')+'Рекорд · '+sky.best+
      (stored?'':' · До выхода с этажа');
  }
  function complete(){
    panel.dataset.result='';box.hidden=true;result.hidden=false;
    show();leave.focus({preventScroll:true});
  }
  function trace(){
    const live=new Set();
    if(board[source]&8)live.add(source);
    for(const i of live){
      const bits=board[i];
      if(i>=3&&(bits&1)&&(board[i-3]&4))live.add(i-3);
      if(i%3<2&&(bits&2)&&(board[i+1]&8))live.add(i+1);
      if(i<6&&(bits&4)&&(board[i+3]&1))live.add(i+3);
      if(i%3&&(bits&8)&&(board[i-1]&2))live.add(i-1);
    }
    for(const [i,button] of cells.entries()){
      const lit=live.has(i),has=(_,d)=>board[i]&(1<<d);
      button.toggleAttribute('data-live',lit);
      const port=i===source?', вход слева':i===2||i===8?', экран справа':'';
      button.setAttribute('aria-label','Секция '+(i+1)+', '+names.filter(has).join(', ')+port+(lit?', под током':''));
      const line=button.querySelector('path');
      line.setAttribute('d',paths.filter(has).join(''));
    }
    const a=live.has(2)&&!!(board[2]&2),b=live.has(8)&&!!(board[8]&2);
    upper.toggleAttribute('data-live',a);lower.toggleAttribute('data-live',b);
    count.textContent='Экраны · '+(Number(a)+Number(b))+'/2';
    score.textContent='Ходы · '+moves;
    if(moves)chime(a&&b?2:a||b?1:0);
    if(!a||!b)return;
    sky.best=sky.best?Math.min(sky.best,moves):moves;sky.on=true;stored=save();complete();
  }
  function rotate(i){
    if(box.hidden)return;
    board[i]=((board[i]<<1)&15)|(board[i]>>3);moves++;trace();
  }
  function start(){
    delete panel.dataset.result;box.hidden=false;result.hidden=true;
    layout=pick(plans.filter(p=>p!==layout));board=layout.slice();moves=0;
    source=board.findIndex((mask,i)=>i%3===0&&(mask&8));
    power.style.top=source/9*100+'%';
    // Scramble by exactly nine reverse turns. A straight has two
    // orientations, an elbow or fork has four. Never wrap a piece around.
    const left=board.map(m=>m===5||m===10?1:3);
    for(let k=0;k<9;k++){
      const i=pick(cells.map((_,j)=>j).filter(j=>left[j]));
      left[i]--;board[i]=(board[i]>>1)|((board[i]&1)<<3);
    }
    record.textContent=sky.best?'Рекорд · '+sky.best:'Цель · 9';
    trace();cells[source].focus({preventScroll:true});
  }
  for(let i=0;i<9;i++){
    const button=document.createElement('button');
    button.className='auCell';
    button.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path/><circle cx="50" cy="50" r="9"/></svg><small>'+(i+1)+'</small>';
    button.onclick=()=>rotate(i);grid.append(button);cells.push(button);
  }
  close.onclick=leave.onclick=done;retry.onclick=start;
  toggle.onclick=()=>{sky.on=!sky.on;stored=save();show();chime(sky.on?1:0)};
  if(sky.best)complete();else start();
  return {
    back:done,dispose(){panel.remove();delete root.dataset.aurora},
    resize(){if(!result.hidden)preview()},
    key(e){
      if(e.code==='Tab'||e.altKey||e.ctrlKey||e.metaKey)return;
      e.stopImmediatePropagation();e.preventDefault();
      if(e.repeat)return;
      if(e.code==='Escape'){done();return}
      const i=cells.indexOf(document.activeElement);
      if(['Space','Enter','NumpadEnter'].includes(e.code)){
        if(panel.contains(document.activeElement))document.activeElement.click();
      }else if(!box.hidden){
        const d=/^(?:Numpad|Digit)([1-9])$/.exec(e.code);
        if(d){
          const k=Number(d[1])-1;
          cells[k].focus({preventScroll:true});rotate(k);
        }
        const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3}[e.code];
        if(step)cells[(Math.max(i,0)+step+9)%9].focus({preventScroll:true});
      }
    }
  };
};
