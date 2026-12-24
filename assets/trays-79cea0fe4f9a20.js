/* A lunch rush at the third-floor counter. The real order stays on the floor. */
(()=>{
'use strict';
const artwork=new WeakMap();
const bestKey='iskra.trays.best.v1';
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1000000;
const read=key=>{try{return localStorage.getItem(key)}catch{return undefined}};
let best=0,pending=false;
// Replay replaces the finished board. Keep a failed record in memory and
// check for a better result in another tab before retrying the write.
function syncBest(score){
  const raw=read(bestKey);
  if(raw!==undefined){
    let saved;
    try{saved=JSON.parse(raw)}catch{}
    if(!valid(saved)||saved<6)saved=0;
    if(!pending||saved&&saved<=best){best=saved;pending=false}
  }
  if(valid(score)&&score>=6&&(!best||score<best)){best=score;pending=true}
  if(pending&&raw!==undefined){
    try{
      localStorage.setItem(bestKey,String(best));
      pending=false;
    }catch{}
  }
}
function retryBest(){if(pending)syncBest()}
window.addEventListener('pagehide',retryBest);
window.iskraTrays=function(drawDish,sound,done){
  const friends=['Павел','Маша','Лена'],food=['Суп','Паста','Сырники','Салат'];
  // Pairs are unordered. The three shortest solutions take 1, 2 and 3 swaps.
  const rounds=[
    {start:'103212',goal:['13','02','12'],orders:['Пасту с салатом','Суп и сырники','Пасту и сырники']},
    {start:'230213',goal:['03','12','23'],orders:['Салат и суп','Пасту и десерт','Салат и сырники']},
    {start:'220013',goal:['01','23','02'],orders:['Суп, потом пасту','Салат и десерт','К супу сырники']}
  ];
  const slotKey='iskra.trays.v1';
  function saveRound(){
    if(!roundReadable)return;
    try{
      const raw=JSON.stringify(state);
      localStorage.setItem(slotKey,raw);
      lastRead=raw;
    }catch{}
  }
  const sorted=s=>[...s].sort().join('');
  const fresh=(round=0,previous=0)=>({round,previous,moves:0,slots:rounds[round].start});
  const validSave=saved=>saved&&valid(saved.round)&&saved.round<rounds.length&&valid(saved.previous)&&
    saved.previous>=[0,1,3][saved.round]&&valid(saved.moves)&&typeof saved.slots==='string'&&
    saved.slots.length===6&&sorted(saved.slots)===sorted(rounds[saved.round].start);
  let state=fresh(),selected=-1,lastRead=null,roundReadable=false;
  function restore(){
    const raw=read(slotKey);
    roundReadable=raw!==undefined;
    if(!roundReadable||raw===lastRead)return false;
    try{
      const saved=raw===null?fresh():JSON.parse(raw);
      if(!validSave(saved))return false;
      lastRead=raw;state=saved;
      return true;
    }catch{return false}
  }
  restore();
  const game=document.createElement('dialog');
  game.id='lunchTrays';game.setAttribute('aria-labelledby','lunchTitle');
  game.innerHTML=`
    <style>
      #lunchTrays::backdrop{background:linear-gradient(122deg,#071b1bec,#071d20c9 62%,#081219ce);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      #lunchTrays[open]{--gold:#ffdc84;--mint:#9ef5ca;--plate:clamp(43px,min(20vw,19vh - 27px),114px);
        inset:0;margin:auto;box-sizing:border-box;width:min(96vw,680px);max-width:none;max-height:100%;height:fit-content;
        padding:max(9px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));
        background:none;color:#fffaf0;border:none;box-shadow:none;overflow:auto;overscroll-behavior:contain;
        font:500 clamp(14px,2.1vh,19px)/1.25 Onest,sans-serif;text-align:left}
      #lunchTrays [hidden]{display:none}
      #lunchTrays button{font:inherit;color:inherit;background:none;min-width:44px;min-height:44px;padding:0;border:0;border-radius:8px;box-shadow:none;touch-action:manipulation;cursor:pointer;transform:none}
      #lunchTrays button:focus-visible{outline:2px solid white;outline-offset:1px}
      #lunchTrays .ltTop,#lunchTrays .ltFoot{display:flex;align-items:center;justify-content:space-between;gap:6px}
      #lunchTrays .ltOver{color:var(--gold);letter-spacing:.14em;font-size:.8em;font-weight:650;text-transform:uppercase}
      #lunchTitle{margin:.13em 0 0;font:680 clamp(24px,min(6.8vw,5.6vh),44px)/1.05 Onest,sans-serif;letter-spacing:-.045em}
      #lunchTrays .ltExit{font-size:26px;border-radius:50%;border:1px solid #fff5dc5e}
      #lunchTrays .ltHint{margin:clamp(7px,1.8vh,20px) 0;color:#f4ebd8;min-height:1.25em}
      #lunchTrays .ltBoard{display:grid;gap:clamp(6px,1.45vh,16px)}
      #lunchTrays .ltRow{display:grid;grid-template-columns:40fr 60fr;align-items:center;gap:6px}
      #lunchTrays .ltWish{color:#d1d9d6;font-size:clamp(13px,1em,18px)}
      #lunchTrays .ltWish b{display:block;color:#fff7e4;font-size:1.27em;letter-spacing:-.02em;margin-bottom:.18em}
      #lunchTrays .ltRight .ltWish b,#lunchTrays .ltSolved{color:var(--mint)}
      #lunchTrays .ltRight .ltWish b::after{content:'  ✓'}
      #lunchTrays .ltPair{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px;border:1px solid #94bdb37d;border-radius:16px;
        background:linear-gradient(155deg,#365c55,#1a3534 75%);box-shadow:inset 0 2px 1px #e7fff51f,inset 0 -3px 2px #0004,0 5px 9px #00181952}
      #lunchTrays .ltRight .ltPair{border-color:#9ef5cad4;background:linear-gradient(160deg,#327661,#16443c)}
      #lunchTrays .ltDish{position:relative;display:grid;justify-items:center;align-content:center;gap:1px;padding:2px 0 4px;
        border:1px solid transparent;font-size:clamp(12px,.85em,16px);line-height:1.1;background:#00151640;opacity:1}
      #lunchTrays .ltDish:disabled{cursor:default}
      #lunchTrays .ltDish[aria-pressed=true]{border-color:var(--gold);color:var(--gold);background:#5b4e27;box-shadow:inset 0 0 0 1px var(--gold)}
      #lunchTrays .ltDish canvas{position:relative;inset:auto;display:block;width:var(--plate);height:var(--plate);pointer-events:none}
      #lunchTrays .ltDish i{position:absolute;left:6px;top:5px;color:var(--gold);font-style:normal}
      #lunchTrays .ltFoot{margin-top:clamp(7px,1.8vh,20px);font-variant-numeric:tabular-nums}
      #lunchTrays .ltFoot small{display:block;color:#d1d9d6;font-size:.86em}
      #lunchTrays .ltReset{font-size:.9em;color:#ffe3a3}
      #lunchTrays .ltNext{background:var(--gold);color:#102824;padding:0 1.15em;border-radius:24px;font-weight:700}
      @media(hover:hover){#lunchTrays button:hover:not(:disabled){box-shadow:inset 0 0 0 2px #ffdb85}}
      @media(pointer:coarse),(max-width:550px){#lunchTrays .ltDish i{display:none}}
      @media(max-width:440px){#lunchTrays .ltHint{min-height:2.5em}#lunchTrays .ltRow{grid-template-columns:38fr 62fr}}
      @media(min-height:431px) and (max-height:500px){
        #lunchTrays[open]{--plate:clamp(40px,25vh - 60px,65px)}
        #lunchTrays .ltHint,#lunchTrays .ltFoot{margin:6px 0}
      }
      @media(max-height:430px){
        #lunchTrays[open]{padding-block:4px;--plate:clamp(34px,12vh,48px)}
        #lunchTrays .ltOver{font-size:10px}#lunchTitle{font-size:21px}
        #lunchTrays .ltHint,#lunchTrays .ltFoot{margin:3px 0}
        #lunchTrays .ltBoard{gap:4px}#lunchTrays .ltPair{padding:3px}
        #lunchTrays .ltDish{display:flex;gap:3px;padding:0;align-items:center;justify-content:center}
        #lunchTrays .ltDish i{display:none}#lunchTrays .ltWish b{font-size:15px;margin:0}
      }
    </style>
    <div class="ltTop"><div><div class="ltOver"></div><h2 id="lunchTitle">Обед на троих</h2></div>
      <button class="ltExit" aria-label="Вернуться на этаж">×</button></div>
    <div class="ltHint" role="status"></div>
    <div class="ltBoard"></div>
    <div class="ltFoot"><div><strong></strong><small></small></div>
      <button class="ltReset">Заново</button><button class="ltNext" hidden></button></div>`;
  const el=css=>game.querySelector(css),next=el('.ltNext'),reset=el('.ltReset'),hint=el('.ltHint');
  const rows=friends.map(name=>{
    const row=document.createElement('div');row.className='ltRow';
    row.innerHTML='<div class="ltWish"><b>'+name+'</b><span></span></div><div class="ltPair"><button></button><button></button></div>';
    el('.ltBoard').append(row);return row;
  });
  // Share only the four downscaled plates during this visit to the floor.
  const floor=document.getElementById('floors');
  let images=artwork.get(floor);
  if(!images){
    images=food.map((_,i)=>{
      const full=document.createElement('canvas'),img=document.createElement('canvas');
      drawDish(full,i);img.width=img.height=192;
      img.getContext('2d').drawImage(full,0,0,192,192);
      full.width=0;return img;
    });
    if(floor)artwork.set(floor,images);
  }
  const buttons=Array.from(game.querySelectorAll('.ltPair button'));
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  buttons.forEach((button,i)=>{
    button.className='ltDish';
    button.innerHTML='<i>'+(i+1)+'</i><canvas width="192" height="192"></canvas><span></span>';
    button.onclick=()=>pick(i);
  });
  function exchange(i,j){
    if(calm.matches||!game.animate)return;
    const plates=[i,j].map(k=>buttons[k].querySelector('canvas'));
    for(const plate of plates)plate.getAnimations().forEach(a=>a.cancel());
    const [from,to]=plates.map(p=>p.getBoundingClientRect());
    const dx=to.x-from.x,dy=to.y-from.y;
    plates.forEach((plate,k)=>{
      const dir=k?-1:1;
      plate.animate([
        {transform:'translate('+dx*dir+'px,'+dy*dir+'px)',zIndex:2},
        {transform:'translate('+(dx/2+18)*dir+'px,'+dy*dir/2+'px) scale(1.08)',zIndex:2},
        {transform:'translate(0,0)',zIndex:2}
      ],{duration:245,easing:'ease-in-out'});
    });
  }
  // A pending plate, restart or next button belongs to the displayed round.
  // Consume the stale action instead of applying it to another tab's board.
  function syncRound(){
    if(!restore())return false;
    showRound();
    if(next.hidden)hint.textContent='Обед продолжили в другой вкладке.';
    return true;
  }
  const pickHint=()=>selected<0?'Поменяй местами два блюда с разных подносов.':
    food[state.slots[selected]]+' · выбери блюдо на другом подносе';
  function pick(i){
    if(syncRound())return;
    const other=selected;
    if(selected===-1||i===selected||(selected>>1)===(i>>1)){
      selected=i===selected?-1:i;
      sound('click');
    }else{
      const slots=[...state.slots];
      if(slots[i]!==slots[selected]){
        [slots[i],slots[selected]]=[slots[selected],slots[i]];
        state.slots=slots.join('');state.moves++;
        saveRound();sound('slide');
        selected=-1;render();exchange(i,other);return;
      }
      selected=-1;
    }
    // Only the active plate and hint change until two portions actually swap.
    if(other!==-1)buttons[other].setAttribute('aria-pressed','false');
    if(selected!==-1)buttons[selected].setAttribute('aria-pressed','true');
    hint.textContent=pickHint();
  }
  function render(){
    const {round,previous,moves,slots}=state,level=rounds[round],total=previous+moves;
    let correct=0;
    rows.forEach((row,i)=>{
      const right=sorted(slots.slice(i*2,i*2+2))===level.goal[i];
      if(right)correct++;
      row.classList.toggle('ltRight',right);
      row.querySelector('span').textContent=level.orders[i];
    });
    const solved=correct===3,finished=solved&&round===rounds.length-1;
    buttons.forEach((b,i)=>{
      const dish=slots[i];
      if(b.dataset.food!==dish){
        const ctx=b.querySelector('canvas').getContext('2d');
        ctx.clearRect(0,0,192,192);ctx.drawImage(images[dish],0,0);
        b.querySelector('span').textContent=food[dish];
        b.dataset.food=dish;
        b.setAttribute('aria-label',friends[i>>1]+', '+food[dish]+', '+(i+1));
      }
      b.setAttribute('aria-pressed',i===selected);
      b.disabled=solved;
    });
    el('.ltOver').textContent='Столовая  /  '+(round+1)+' из '+rounds.length;
    hint.classList.toggle('ltSolved',solved);
    hint.textContent=finished?(total===6?'Все за столом! Меньше обменов не бывает.':'Все за столом! Попробуй за 6 обменов.') :
      solved?'Три заказа готовы!':pickHint();
    syncBest(finished?total:0);
    el('.ltFoot strong').textContent='Обменов · '+total;
    el('.ltFoot small').textContent=best?'Рекорд · '+best:'Цель · 6 за три раунда';
    next.hidden=!solved;reset.hidden=solved;
    next.textContent=finished?'Сыграть ещё':'Дальше';
    if(solved&&game.open){sound('arrival');next.focus({preventScroll:true})}
  }
  function showRound(){
    game.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
    selected=-1;render();
    if(next.hidden)buttons[0].focus({preventScroll:true});
  }
  function start(value){
    if(syncRound())return;
    state=value;saveRound();showRound();
  }
  reset.onclick=()=>start(fresh(state.round,state.previous));
  next.onclick=()=>start(state.round===rounds.length-1?fresh():fresh(state.round+1,state.previous+state.moves));
  function close(){if(game.open){retryBest();game.close();game.remove();done()}}
  el('.ltExit').onclick=close;
  game.oncancel=e=>{e.preventDefault();close()};
  game.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    e.stopPropagation();
    if(e.code==='Escape'){e.preventDefault();if(!e.repeat)close();return}
    if(e.repeat&&['Enter','NumpadEnter','Space'].includes(e.code)){e.preventDefault();return}
    if(!next.hidden)return;
    const digit=e.code.match(/^(?:Digit|Numpad)([1-6])$/);
    const shift={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.code];
    if(digit){
      e.preventDefault();
      if(!e.repeat){const b=buttons[digit[1]-1];b.focus();b.click()}
    }else if(shift){
      e.preventDefault();
      buttons[(Math.max(0,buttons.indexOf(e.target))+shift+6)%6].focus();
    }
  };
  render();document.body.append(game);game.showModal();
  (next.hidden?buttons[0]:next).focus({preventScroll:true});
};
})();
