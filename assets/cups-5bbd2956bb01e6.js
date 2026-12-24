// Three rounds on the Drinkit counter. Only finished guesses go into the
// scorecard. A reload during the shuffle starts the same round afresh.
(()=>{
'use strict';
const key='iskra.drinkit.cups.1';
// Keep a failed write across visits to the counter, until the tab reloads.
let pending=null;
function flush(raw){
  if(!pending||raw===undefined||raw!==(pending.source??null))return raw;
  const next=JSON.stringify({answers:pending.answers,best:pending.best});
  try{
    if(next!==raw)localStorage.setItem(key,next);
    pending=null;
    return next;
  }catch{return raw}
}
function retry(){
  if(pending)try{flush(localStorage.getItem(key))}catch{}
}
window.addEventListener('pagehide',retry);
window.iskraCups=function(root,tone){
  const events=new AbortController();
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  const names=['Маша','Павел','Лена','Никита'];
  const drinks=['Какао Маши','Кофе Павла','Чай Лены','Латте Никиты'];
  const pick=n=>Math.floor(Math.random()*n);
  const points=s=>s.split('1').length-1;
  let saved=pending?.answers||'',best=pending?.best||0,source=pending?.source;
  function sync(answerCard){
    let raw;
    try{raw=localStorage.getItem(key)}catch{}
    const before=saved;
    // A quota failure leaves our *own* previous score on disk. Only an
    // actual change there can supersede the answers held in this tab.
    if(raw!==undefined&&raw!==source){
      source=raw;
      let card;
      try{card=JSON.parse(raw)}catch{}
      if(card&&typeof card.answers==='string'&&/^[01]{0,3}$/.test(card.answers)&&
        Number.isInteger(card.best)&&card.best>=0&&card.best<=3){
        saved=card.answers;best=Math.max(best,card.best);
        pending=best===card.best?null:{answers:saved,best,source};
      }
    }
    const changed=saved!==before;
    // A failed read may hide a newer score. Keep playing in memory,
    // and retry only the latest answer when the card can be compared.
    if(answerCard!==undefined&&!changed){
      saved=answerCard;
      if(saved.length===3)best=Math.max(best,points(saved));
      pending={answers:saved,best,source};
    }
    if(pending&&raw!==undefined)source=flush(raw);
    return changed;
  }

  const game=document.createElement('section');
  game.className=calm?'coffeeGame cgStill':'coffeeGame';
  game.setAttribute('aria-label','Чей стакан?');
  game.innerHTML=`<style>
#night25 .coffeeGame{
  position:absolute;inset:0;isolation:isolate;display:grid;grid-template-rows:44px auto minmax(0,1fr) auto;
  padding:var(--safeT) var(--side) var(--safeB);text-align:center;color:#fffcf3;
  background:linear-gradient(180deg,#090e25df,#0d1637a6 47%,#1a102261 72%,#110d24);
  -webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px);font-variant-numeric:tabular-nums
}
#night25 .coffeeGame [hidden]{display:none!important}
#night25 .coffeeGame:before{
  content:'';position:absolute;z-index:-1;inset:49% 0 0;pointer-events:none;
  background:linear-gradient(#190f2d00 0%,#160e2f3d 38%,#070a1be6 98%),
    repeating-linear-gradient(1deg,#eccc8f08 0 1px,#200b2709 2px 3px,transparent 5px 8px),
    radial-gradient(ellipse at 50% 56%,#fbd9a8,#bc8358 55%,#452a2a);
  mask-image:linear-gradient(transparent,#000 24%)
}
#night25 .coffeeGame header{display:flex;align-items:center;gap:1em;font:690 clamp(12px,1.25vw,17px)/1.1 Onest,sans-serif;
  color:var(--gold);text-transform:uppercase;letter-spacing:.09em;text-shadow:0 2px 6px #121126}
#night25 .coffeeGame header b{font:inherit;letter-spacing:.03em;color:#fff}
#night25 .coffeeGame .cgBrief{align-self:center;text-shadow:0 2px 12px #070718;pointer-events:none}
#night25 .coffeeGame h2{margin:0;color:inherit;font:680 clamp(24px,min(5.5vh,5vw),56px)/1.08 Onest,sans-serif;letter-spacing:-.04em}
#night25 .coffeeGame p{margin:7px auto 0;min-height:2.48em;max-width:35em;text-wrap:balance;
  font:510 clamp(15px,min(2.55vh,2vw),24px)/1.24 Onest,sans-serif;color:#eeeefa}
#night25 .coffeeGame button{appearance:none;touch-action:manipulation;border:none;border-radius:0;box-shadow:none;
  margin:0;padding:0;min-width:0;min-height:44px;cursor:pointer;outline-offset:2px;color:inherit;background:none;
  transform:none;transition:none;font:640 clamp(16px,2vw,25px)/1.1 Onest,sans-serif}
#night25 .coffeeGame button:focus-visible{outline:2px solid #ffde74}
#night25 .coffeeGame button:disabled{opacity:1;cursor:default}
#night25 .cgField{--step:min(calc((100vw - 2 * var(--side)) / var(--count)),31vh,252px);
  align-self:center;justify-self:center;position:relative;display:flex;top:1vh;
  width:calc(var(--count) * var(--step));height:calc(var(--step) * 1.27)}
#night25 .cgField button,#night25 .cgCup{position:absolute;top:0;width:var(--step);height:100%}
#night25 .cgField button{z-index:5;display:flex;justify-content:center;align-items:end}
#night25 .cgField button span{display:grid;place-items:center;min-width:1.7em;height:1.55em;color:white;
  text-shadow:0 1px 3px #120b0e;box-sizing:border-box;border-bottom:2px solid #ffffff8a}
#night25 .cgField button:is(:enabled:hover,:focus-visible,.cgSwap) span{
  color:#272039;background:var(--gold);text-shadow:none;border-color:var(--gold);border-radius:1em}
#night25 .cgField button.cgRight span{background:#8dfbd4;color:#162342;text-shadow:none;border-color:#8dfbd4}
#night25 .cgField button.cgWrong span{background:#f48479;color:#20132e;text-shadow:none;border-color:#f48479}
#night25 .cgCup{pointer-events:none;transform-origin:50% 70%}
#night25 .cgCup svg{position:static;display:block;margin:auto;height:calc(100% - clamp(27px,3.6vw,42px));width:100%;overflow:visible}
#night25 .cgCup text{font:770 21px Onest,Arial,sans-serif;fill:#231f53;letter-spacing:-.055em}
#night25 .coffeeGame:is([data-phase=shuffle],[data-phase=paused],[data-phase=guess]) .cgTicket{visibility:hidden}
#night25 .coffeeGame:not(.cgStill):is([data-phase=shuffle],[data-phase=paused]) .cgField button{visibility:hidden}
#night25 .coffeeGame footer{display:grid;justify-items:center;gap:6px;z-index:6}
#night25 .coffeeGame .cgAction{color:var(--gold);border-bottom:2px solid currentColor;padding:0 10px;min-height:48px}
#night25 .coffeeGame .cgHint{font:640 clamp(15px,1.7vw,22px)/48px Onest,sans-serif;color:var(--gold)}
#night25 .coffeeGame .cgRecord{font:570 clamp(13px,1.3vw,18px)/1.25 Onest,sans-serif;color:#d4dcfa}
@media(max-aspect-ratio:9/10){
  #night25 .cgField{--step:min(calc((100vw - 14px) / var(--count)),27vh)}
  #night25 .coffeeGame{padding-inline:7px}
  #night25 .coffeeGame header{padding-left:12px;gap:10px;letter-spacing:.04em}
  #night25 .coffeeGame .cgBrief{padding:clamp(4px,4vh,8vh) 7px 0}
  #night25 .coffeeGame h2{font-size:clamp(24px,8vw,40px)}
  #night25 .coffeeGame p{font-size:clamp(15px,4.5vw,20px)}
  #night25 .coffeeGame .cgAction{font-size:19px;min-height:50px}
  #night25 .cgCup svg{height:calc(100% - 26px)}
}
@media(max-height:480px){
  #night25 .coffeeGame{padding-top:env(safe-area-inset-top,0px);padding-bottom:max(7px,env(safe-area-inset-bottom))}
  #night25 .coffeeGame .cgBrief{padding-top:6px}
  #night25 .coffeeGame .cgField{--step:min(calc((100vw - 20px) / var(--count)),22vh)}
  #night25 .coffeeGame footer{gap:4px}
  #night25 .coffeeGame h2{font-size:23px}
  #night25 .coffeeGame .cgCup svg{height:calc(100% - 25px)}
  #night25 .coffeeGame .cgRecord{font-size:13px}
}
@media(max-aspect-ratio:9/10) and (min-height:440px){
  #night25 .coffeeGame .cgField{height:min(calc(var(--step) * 1.62),33vh)}
}
@media(max-height:380px){
  #night25 .coffeeGame{grid-template-rows:36px auto minmax(0,1fr) auto}
  #night25 .coffeeGame p{margin-top:3px;font-size:14px}
  #night25 .coffeeGame .cgField{--step:min(calc((100vw - 20px) / var(--count)),25vh)}
  #night25 .coffeeGame .cgBrief{padding-top:0}
  #night25 .coffeeGame .cgAction,#night25 .coffeeGame .cgHint{font-size:16px;min-height:44px;line-height:44px}
}
</style>
<svg style="position:absolute;width:0;height:0" aria-hidden="true">
  <defs>
    <linearGradient id="cgPaper"><stop stop-color="#a48f85"/><stop offset=".16" stop-color="#fff4e2"/>
      <stop offset=".48" stop-color="#fffffa"/><stop offset=".83" stop-color="#deccbd"/><stop offset="1" stop-color="#99817d"/></linearGradient>
    <linearGradient id="cgSleeve" x2=".92" y2=".35"><stop stop-color="#371991"/><stop offset=".36" stop-color="#8250ff"/>
      <stop offset=".73" stop-color="#5d35ce"/><stop offset="1" stop-color="#26156a"/></linearGradient>
    <linearGradient id="cgLid"><stop stop-color="#161631"/><stop offset=".24" stop-color="#66677e"/>
      <stop offset=".56" stop-color="#2b2b4c"/><stop offset=".82" stop-color="#191932"/><stop offset="1" stop-color="#09091d"/></linearGradient>
    <radialGradient id="cgShadow"><stop stop-opacity=".7"/><stop offset="1" stop-opacity="0"/></radialGradient>
    <g id="cgDesign">
      <ellipse cx="75" cy="180" rx="82" ry="12" fill="url(#cgShadow)"/>
      <path d="M14 29H136L119 173Q115 188 75 188T31 173Z" fill="url(#cgPaper)"/>
      <path d="M17 58Q75 76 133 58L122 148Q75 166 28 148Z" fill="url(#cgSleeve)"/>
      <path d="M23 96Q60 128 128 76L122 148Q75 166 28 148Z" fill="#342089" opacity=".44"/>
      <path d="M27 134L45 111L55 124L86 83L104 107L120 95L125 122L122 148Q75 166 28 148Z" fill="#a48cfa" opacity=".6"/>
      <path d="M29 140Q97 91 124 133L122 148Q75 166 28 148Z" fill="#ece9ff"/>
      <path d="M35 171Q75 183 115 171" fill="none" stroke="#9e8e88" stroke-width="2"/>
      <path fill="#fff0b3" d="M62 72L66 82L76 86L66 90L62 100L58 90L48 86L58 82Z M106 72l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
      <path d="M15 32Q75 54 135 32L134 44Q75 65 16 44Z" fill="#201737" opacity=".28"/>
      <path d="M8 28L14 21L20 12Q75 -1 130 12L136 21L142 28V36Q75 60 8 36Z" fill="url(#cgLid)"/>
      <ellipse cx="75" cy="15" rx="56" ry="11" fill="#55526b"/>
      <ellipse cx="75" cy="15" rx="45" ry="8" fill="#24263d" stroke="#9791ad" stroke-width="1.4"/>
      <ellipse cx="74" cy="16" rx="38" ry="6" fill="#45465f"/>
      <ellipse cx="75" cy="22" rx="11" ry="2.8" fill="#121422"/>
      <path d="M9 28Q75 48 141 28" stroke="#aaa8c2" fill="none" stroke-width="2"/>
    </g>
  </defs>
</svg>
<header>Дринкит <b></b></header>
<div class="cgBrief" aria-live="polite"><h2></h2><p></p></div>
<div class="cgField" role="group" aria-label="Стаканы"></div>
<footer><button type="button" class="cgAction"></button><div class="cgHint" hidden></div><div class="cgRecord"></div></footer>`;
  const get=q=>game.querySelector(q),round=get('header b'),field=get('.cgField');
  const action=get('.cgAction'),hint=get('.cgHint'),record=get('.cgRecord');
  let cups=[],slots=[],target,requested,person,exchanges,phase,turn,elapsed,last,raf=0;
  function show(next,title,text,button){
    phase=game.dataset.phase=next;
    get('h2').textContent=title;
    get('p').textContent=text;
    action.hidden=!button;
    hint.hidden=!!button;
    action.textContent=button||'';
    hint.textContent=touch?'Коснись стакана':'Выбери цифрой от 1 до '+cups.length;
    record.textContent='Угадано '+points(saved)+' из 3  ·  Рекорд '+best+' из 3'+(pending?'  ·  До перезагрузки':'');
    if(button)action.focus({preventScroll:true});
  }
  function move(cup,position,depth=0){
    cup.style.transform='translate('+100*position+'%,'+depth*36+'%) scale('+(1+depth*.1)+')';
    cup.style.zIndex=depth>0?'3':depth<0?'1':'2';
  }
  function prepare(notice){
    const level=saved.length;
    if(level===3){
      round.textContent='Итоги';
      field.replaceChildren();
      field.style.setProperty('--count',3);
      for(const [i,answer] of [...saved].entries()){
        const cup=makeCup(i,answer==='1'?'✓':'×',answer==='1');
        move(cup,i);
      }
      const n=points(saved);
      show('complete',n===3?'Все с напитками!':'Угадано '+n+' из 3',notice||
        (n===3?'Павел · Ни одного перепутанного стакана!':'Бариста · Ещё раз? Теперь я поменяю порядок.'),'Сыграть ещё');
      return;
    }
    round.textContent='Раунд '+(level+1)+' из 3';
    const count=level?4:3;
    const people=names.map((_,i)=>i);
    for(let i=people.length-1;i>0;i--){
      const j=pick(i+1);
      [people[i],people[j]]=[people[j],people[i]];
    }
    field.replaceChildren();field.style.setProperty('--count',count);
    target=pick(count);person=people[target];
    cups=people.slice(0,count).map((id,i)=>makeCup(i,names[id],i===target));
    requested=cups[target];
    slots=cups.map((_,i)=>{
      const b=document.createElement('button');
      b.type='button';b.disabled=true;b.style.left=i*100/count+'%';
      b.innerHTML='<span>'+(i+1)+'</span>';b.setAttribute('aria-label','Стакан '+(i+1));
      b.onclick=()=>guess(i);field.append(b);
      return b;
    });
    show('ready',drinks[person],notice||'Найди жёлтую наклейку. Следи за стаканом, когда имена исчезнут.','Перемешать');
  }
  function makeCup(i,label,gold){
    const cup=document.createElement('div');
    cup.className='cgCup';cup.setAttribute('aria-hidden','true');
    cup.innerHTML=`<svg viewBox="0 0 150 202">
      <use href="#cgDesign"/>
      <g class="cgTicket" transform="rotate(-5 75 110)">
        <rect x="25" y="96" width="100" height="36" rx="4" fill="#170e42" opacity=".33"/>
        <rect x="25" y="93" width="100" height="36" rx="4" fill="${gold?'#ffdc42':'#fff9eb'}"/>
        <text text-anchor="middle" x="75" y="118">${label}</text>
      </g></svg>`;
    field.append(cup);move(cup,i);
    return cup;
  }
  function shuffle(){
    // The requested cup always moves. Later rounds can also swap two
    // decoys, but never undo an exchange on the very next step.
    const sequence=[],count=[2,3,5][saved.length];
    for(let i=0;i<count;i++){
      const pairs=[];
      for(let a=0;a<cups.length;a++)for(let b=a+1;b<cups.length;b++){
        if(!i&&target!==a&&target!==b)continue;
        if(i&&sequence[i-1][0]===a&&sequence[i-1][1]===b)continue;
        pairs.push([a,b]);
      }
      sequence.push(pairs[pick(pairs.length)]);
    }
    exchanges=sequence;turn=0;elapsed=0;
    if(calm)stepPrompt();
    else resume();
  }
  function resume(){
    show('shuffle',drinks[person],'Следи за стаканом','Пауза');
    last=0;raf=requestAnimationFrame(animate);
  }
  function pause(){
    if(phase!=='shuffle'||calm)return;
    cancelAnimationFrame(raf);
    show('paused','Пауза','Найди стакан · '+drinks[person],'Продолжить');
  }
  function stepPrompt(){
    const [a,b]=exchanges[turn];
    slots[a].classList.add('cgSwap');slots[b].classList.add('cgSwap');
    show('shuffle',drinks[person],'Шаг '+(turn+1)+' из '+exchanges.length+
      '. Поменяй местами стаканы '+(a+1)+' и '+(b+1)+' в уме.','Обменять '+(a+1)+' и '+(b+1));
  }
  function exchange(){
    const [a,b]=exchanges[turn++];
    [cups[a],cups[b]]=[cups[b],cups[a]];
    move(cups[a],a);move(cups[b],b);
    slots[a].classList.remove('cgSwap');slots[b].classList.remove('cgSwap');
    if(turn===exchanges.length){
      show('guess',drinks[person],'Под каким номером этот стакан?');
      for(const b of slots)b.disabled=false;
      slots[0].focus({preventScroll:true});
      tone(784,.13,.034);
    }else if(calm)stepPrompt();
  }
  function animate(now){
    if(phase!=='shuffle')return;
    // Limit the step after a stalled frame so the eye can follow the crossing.
    elapsed+=last?Math.min(54,now-last):0;last=now;
    const [a,b]=exchanges[turn];
    const span=[910,770,640][saved.length]+(b-a-1)*95;
    const t=Math.max(0,(elapsed-210)/span);
    if(t>=1){
      exchange();elapsed=0;tone(340+turn*50,.085,.025);
    }else if(t>0){
      const angle=t*Math.PI,dx=(b-a)*(.5-.5*Math.cos(angle)),depth=Math.sin(angle);
      move(cups[a],a+dx,depth);move(cups[b],b-dx,-depth);
    }
    if(phase==='shuffle')raf=requestAnimationFrame(animate);
  }
  function guess(i){
    if(phase!=='guess'||!slots[i])return;
    const actual=cups.indexOf(requested),hit=actual===i;
    if(sync(saved+(hit?'1':'0'))){prepare('В другой вкладке уже сыграли. Обновили счёт.');return}
    for(const b of slots)b.disabled=true;
    slots[actual].classList.add('cgRight');
    if(!hit)slots[i].classList.add('cgWrong');
    tone(hit?659:247,.27);if(hit)tone(988,.32,.04,.13);
    const done=saved.length===3;
    show('result',hit?'Верно!':'Нужен стакан № '+(actual+1),
      hit?names[person]+' · Спасибо, Искра!':'Жёлтая наклейка показывает правильный ответ.',
      done?'Итоги':'Дальше');
  }
  let previousClick=-Infinity;
  action.onclick=event=>{
    if(event.detail&&event.timeStamp-previousClick<190)return;
    previousClick=event.timeStamp;
    if(phase==='shuffle'){if(calm)exchange();else pause();return}
    if(phase==='paused'){resume();return}
    if(sync(phase==='complete'?'':undefined)){prepare('В другой вкладке уже сыграли. Обновили счёт.');return}
    if(phase==='ready')shuffle();
    else prepare();
  };
  const on=(node,name,fn)=>node.addEventListener(name,fn,{capture:true,signal:events.signal});
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.code==='Escape'||e.code==='Tab')return;
    const digit=e.code.match(/^(?:Digit|Numpad)([1-4])$/);
    const confirm=['Enter','NumpadEnter','Space'].includes(e.code);
    if(!confirm&&!digit&&!['KeyP','ArrowLeft','ArrowRight'].includes(e.code))return;
    if(confirm&&e.target===root.parentNode.querySelector('.n25Exit'))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.code==='KeyP'){
      if(phase==='paused')resume();else pause();
    }else if(phase==='guess'){
      const i=slots.indexOf(document.activeElement);
      if(digit)guess(Number(digit[1])-1);
      else if(confirm)guess(i);
      else slots[(i+(e.code==='ArrowRight'?1:-1)+slots.length)%slots.length].focus({preventScroll:true});
    }else if(confirm)action.click();
  });
  on(window,'blur',e=>{if(e.target===window)pause()});
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  on(window,'resize',pause);
  sync();
  root.append(game);
  root.querySelector('.sceneCaption').remove();root.querySelector('.n25Place').remove();
  prepare();
  return ()=>{cancelAnimationFrame(raf);events.abort();retry();game.remove()};
};
})();
