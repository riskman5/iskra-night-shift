/* Shared input for the office lift and the short Moscow visits. */
(()=>{
'use strict';
const keys=new Set();
const moves=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD']);
let pad=null, finger=null, dx=0, dy=0;
function reset(){
  keys.clear();finger=null;dx=dy=0;
  if(pad)pad.firstChild.style.transform='';
}
function controls(active,root=document.getElementById('elevate')){
  if(!active||!root){
    reset();pad?.parentElement.remove();pad=null;return;
  }
  if(pad?.closest('#elevate,#floorRide')===root)return;
  controls(false);
  const helm=document.createElement('div');
  helm.className='liftHelm';
  helm.innerHTML='<div class="liftStick" aria-label="Джойстик в лифте"><b></b></div><span>WASD　/　Стрелки · ходить по кабине</span>';
  root.append(helm);
  const stick=pad=helm.firstChild;
  function steer(e){
    if(finger!==e.pointerId||pad!==stick)return;
    const rect=stick.getBoundingClientRect();
    const x=e.clientX-rect.x-rect.width*.5,y=e.clientY-rect.y-rect.height*.5;
    const radius=rect.width*.31,len=Math.max(radius,Math.hypot(x,y));
    dx=x/len;dy=-y/len;
    stick.firstChild.style.transform='translate('+dx*radius+'px,'+-dy*radius+'px)';
  }
  stick.onpointerdown=e=>{
    if(finger!==null||pad!==stick)return;
    finger=e.pointerId;stick.setPointerCapture(finger);steer(e);
  };
  stick.onpointermove=steer;
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(pad===stick&&finger===e.pointerId){
      finger=null;dx=dy=0;stick.firstChild.style.transform='';
    }
  };
}
window.addEventListener('keydown',e=>{
  if(!pad||!moves.has(e.code)||e.ctrlKey||e.altKey||e.metaKey)return;
  keys.add(e.code);e.preventDefault();e.stopImmediatePropagation();
},true);
window.addEventListener('keyup',e=>keys.delete(e.code),true);
window.addEventListener('blur',reset);
document.addEventListener('visibilitychange',reset);
function axis(){
  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=dx+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
  const y=dy+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
  const length=Math.max(1,Math.hypot(x,y));
  return {x:x/length,y:y/length};
}

// The same destinations, order, labels and panel for the office and its satellites.
const stops=[[17,5,4,3,2,1,-2,-3,-4],[5,2,1]];
const names={17:'Рабочий этаж',5:'T-Pay',4:'Долями',3:'Дринкит и столовая',2:'Тренажёрный зал',1:'Лобби',
  '-2':'Дрифт · Подкова','-3':'Дрифт · Змейка','-4':'Дрифт · Шпильки'};
function label(n,north=false){
  return north?({5:'Рабочий этаж',2:'Игротека',1:'Вестибюль'})[n]:names[n];
}
function deck({from,north=false,onSelect,suggested,limited=false,mission=false}){
  const list=document.getElementById('deckswitch');
  list.replaceChildren();
  for(const n of stops[+north]){
    const b=document.createElement('button'),here=n===from;
    const locked=limited&&[17,2,1].includes(n);
    b.id='deck'+n;b.dataset.n=n;
    b.disabled=here||locked||(mission&&n!==suggested);
    b.innerHTML='<b>'+n+'</b><span>'+label(n,north)+(here?' · здесь':locked?' · полная смена':'')+'</span>';
    if(n===suggested)b.classList.add('nextStop');
    b.onclick=()=>onSelect(n);
    list.append(b);
  }
  return list;
}
// A modal floor makes the underlying game's controls inert. Mount the
// office template above it, without duplicating IDs or office input handlers.
let activeUI;
window.addEventListener('keydown',e=>{
  // Backrooms can hide the focused action and leave focus on body.
  // The lift below it is still modal, but must not consume those keys.
  if(!activeUI||activeUI.nested||e.ctrlKey||e.altKey||e.metaKey||!activeUI.dialog.matches(':modal'))return;
  if(document.activeElement!==document.body&&!activeUI.dialog.contains(document.activeElement))return;
  e.stopImmediatePropagation();
  if(e.code==='Tab')return;
  if(['Enter','Space','NumpadEnter'].includes(e.code)&&e.target.closest?.('button')){
    // A held key must not click the newly focused floor or Resume button.
    if(e.repeat)e.preventDefault();
    return;
  }
  e.preventDefault();
  if(!e.repeat)activeUI.key(e.code);
},true);
function mount(){
  const original=document.getElementById('elevate'),root=original.cloneNode(true);
  const marker=document.createComment('lift'),dialog=document.createElement('dialog');
  dialog.id='liftPanel';dialog.setAttribute('aria-label','Лифт');
  original.replaceWith(marker);
  root.hidden=false;root.classList.remove('held');
  root.querySelector('.liftHelm')?.remove();
  const id=name=>root.querySelector('#'+name);
  id('inside').hidden=id('eSkip').hidden=id('callActions').hidden=id('eEnter').hidden=true;
  id('deckswitch').replaceChildren();
  dialog.append(root);document.body.append(dialog);
  const ui={dialog,root,id,nested:false,key(){},dispose(){
    if(activeUI!==ui)return;
    activeUI=null;dialog.close();dialog.remove();marker.replaceWith(original);
  }};
  activeUI=ui;
  dialog.oncancel=e=>{e.preventDefault();ui.key('Escape')};
  return ui;
}
function panel({from,north=false,limited=false,onEnter,onSelect,onCancel,onBackrooms,extra,suggested,mission}){
  const ui=mount(),{dialog,root,id}=ui;
  const notice=id('eNotice'),pause=id('ePause'),enter=id('eEnter'),inside=id('inside');
  let held=false,time=0,stamp=performance.now(),entered=null;
  function clock(){
    const t=performance.now();
    if(!held&&!ui.nested&&!document.hidden)time+=(t-stamp)/1000;
    stamp=t;return time;
  }
  function resetClock(){stamp=performance.now()}
  document.addEventListener('visibilitychange',resetClock);
  function dispose(){
    document.removeEventListener('visibilitychange',resetClock);
    ui.dispose();
  }
  function finish(fn){
    if(held||ui.nested||activeUI!==ui)return;
    dispose();fn();
  }
  // Pointer activation can focus Pause before its click fires. Remember
  // the actual cabin selection across either keyboard or touch pauses.
  let selection;
  inside.addEventListener('focusin',e=>{selection=e.target.closest('button')});
  function hold(value){
    clock();held=value;
    pause.setAttribute('aria-pressed',String(held));pause.textContent=held?'Продолжить':'Пауза';
    root.classList.toggle('held',held);
    inside.inert=id('callActions').inert=held;
    if(dialog.open){
      const target=held?pause:!inside.hidden?(selection||first()):!id('callActions').hidden&&!enter.hidden?enter:dialog;
      (target||dialog).focus({preventScroll:target!==selection});
    }
  }
  hold(false);
  root.dataset.phase='call';
  // Calling the lift from the walking stick hides the stick but does not
  // release the first thumb. The other thumb then gets no native click.
  dialog.onpointerup=e=>{
    if(e.isPrimary||e.pointerType!=='touch'||e.button!==0)return;
    const button=e.target.closest('button');
    if(button?.contains(document.elementFromPoint(e.clientX,e.clientY))){
      e.preventDefault();button.click();
    }
  };
  id('eCity').textContent=(north?'Санкт-Петербург':'Москва')+'  ·  Лифт';
  notice.textContent='Лифт вызван';id('callActions').hidden=false;
  pause.onclick=()=>hold(!held);
  id('eExit').onclick=id('eCancel').onclick=()=>finish(onCancel);
  enter.onclick=()=>{
    if(held||enter.hidden||entered!==null)return;
    entered=clock();root.dataset.phase='enter';id('callActions').hidden=true;
    notice.textContent='Двери открыты';dialog.focus({preventScroll:true});onEnter();
  };
  const secret=id('eStrange');
  secret.hidden=!onBackrooms;
  secret.onclick=()=>{
    if(held||ui.nested)return;
    clock();ui.nested=true;
    onBackrooms(()=>{resetClock();ui.nested=false;secret.focus({preventScroll:true})});
  };
  if(extra){
    const button=document.createElement('button');button.textContent=extra.label;
    button.onclick=()=>finish(extra.run);button.className='liftExtra';id('eExit').before(button);
  }
  const list=deck({from,north,limited,suggested,mission,onSelect:n=>finish(()=>onSelect(n))});
  const first=()=>list.querySelector('.nextStop:enabled')||list.querySelector('#deck'+(from===1?17:1)+':enabled')||list.querySelector('button:enabled');
  ui.key=code=>{
    if(ui.nested)return;
    if(code==='KeyP'||(held&&code==='Escape'))return hold(!held);
    if(held)return;
    if(code==='Escape')return finish(onCancel);
    const use=['KeyE','Enter','NumpadEnter','Space'].includes(code);
    if(root.dataset.phase==='call'){if(use&&!enter.hidden)enter.click();return}
    if(inside.hidden)return;
    const items=[...inside.querySelectorAll('button:enabled:not([hidden])')];
    const index=items.indexOf(document.activeElement);
    const dir=['KeyW','ArrowUp','ArrowLeft'].includes(code)?-1:['KeyS','ArrowDown','ArrowRight'].includes(code)?1:0;
    if(dir)items[(Math.max(0,index)+dir+items.length)%items.length]?.focus();
    else if(use)(items[index]||first())?.click();
    else if(/^(Digit|Numpad)\d$/.test(code)){
      const n=Number(code.slice(-1));
      id('deck'+(!north&&(n===7||n===1&&from===1)?17:n))?.click();
    }
  };
  dialog.showModal();dialog.focus({preventScroll:true});
  return {dispose,get elapsed(){return clock()},get entered(){return entered===null?-1:clock()-entered},
    get paused(){return held||ui.nested},
    ready(){
      enter.hidden=false;notice.textContent='Можно войти';
      if(!held)enter.focus({preventScroll:true});
    },
    choose(){
      root.dataset.phase='select';notice.textContent=from==null?'Лифт':'Этаж '+from;
      id('callActions').hidden=true;inside.hidden=false;inside.scrollTop=0;
      if(!matchMedia('(pointer:coarse)').matches)first()?.focus({preventScroll:true});
      else dialog.focus({preventScroll:true});
    }
  };
}

// The parking uses the same trip controls, but renders its own cabin.
function parkingRide(view,from,to,skin,sound){
  const ui=mount(),{root,dialog,id}=ui;
  root.dataset.phase='ride';id('eSkip').hidden=false;
  const trip=journey(root,view,from,to,skin,()=>{},sound);
  ui.key=trip.key;
  dialog.showModal();dialog.focus({preventScroll:true});
  return {tick:dt=>trip.tick(dt,true),redraw:trip.redraw,dispose(){trip.dispose();ui.dispose()}};
}


// One trip owns the controls until the destination is ready. The original
// campaign uses its own doors, floor geometry and animation timeline.
function journey(root,view,from,to,skin,cancel,sound){
  const direction=Math.sign(to-from),duration=1.15+.07*Math.abs(to-from);
  const closeTime=.4,arrival=closeTime+duration,openTime=.48;
  // A slow frame must not turn a short trip into a long one. Only the
  // movement of the passenger is integrated with a capped physics step.
  let stamp=performance.now();
  function resetClock(){stamp=performance.now()}
  document.addEventListener('visibilitychange',resetClock);
  const actor={x:0,z:.24,angle:Math.PI,stride:0,skin};
  let time=0,paused=false,skipped=false,clock=0,announced=false;
  const notice=root.querySelector('strong'),pause=root.querySelector('#floorPause,#ePause');
  const skip=root.querySelector('#floorSkip,#eSkip');
  Object.assign(root.dataset,{from,to,direction:direction>0?'up':'down'});
  root.querySelector('small').textContent='Москва　/　Лифт　·　'+from+' → '+to;
  root.hidden=false;
  skip.textContent='Пропустить';
  function hold(value){
    paused=value;resetClock();
    pause.textContent=paused?'Продолжить':'Пауза';
    pause.setAttribute('aria-pressed',String(paused));
    root.classList.toggle('held',value);
    controls(!value,root);
  }
  function finish(){
    if(paused)return;
    if(skipped&&skip.textContent==='Вернуться')cancel();
    else skipped=true;
  }
  // While walking, a tap with the other hand may not generate a click.
  // Accept that pointer here once, even if the browser also sends a click.
  let handled=null;
  function activate(button){
    if(button===pause)hold(!paused);else finish();
  }
  pause.onpointerdown=skip.onpointerdown=e=>{
    handled=null;
    // Pausing and switching from the deck panel both replace the stick.
    if(e.isPrimary||e.pointerType!=='touch'||e.button!==0)return;
    e.preventDefault();handled=e.pointerId;activate(e.currentTarget);
  };
  pause.onclick=skip.onclick=e=>{
    if(e.pointerId!==handled)activate(e.currentTarget);
  };
  hold(false);
  const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
  const ease=f=>f*f*(3-2*f);
  // Resizing the WebGL drawing buffer erases the frozen frame. Rebuild
  // only its projection, without advancing the clock, input or audio.
  function draw(){
    const progress=ease(clamp((time-closeTime)/duration,0,1));
    const arriving=time>=arrival;
    const door=ease(clamp(arriving?(time-arrival)/openTime:1-time/closeTime,0,1));
    const number=Math.round(from+(to-from)*progress);
    view.ride(actor,clock,number,arriving?0:direction,door,progress,to,from);
    return number;
  }
  function redraw(){if(paused)draw()}
  function tick(dt,loaded){
    if(paused)return false;
    const now=performance.now(),elapsed=(now-stamp)/1000;
    stamp=now;
    if(!announced&&(skipped||time+elapsed>=arrival)){
      announced=true;sound('arrival');
    }
    if(skipped){
      if(loaded)return true;
      if(skip.textContent!=='Вернуться')skip.textContent='Вернуться';
    }
    clock+=dt;time=skipped?arrival:time+elapsed;
    // At a slow connection stay here, in control, until the room is ready.
    if(!loaded)time=Math.min(arrival,time);
    const arriving=time>=arrival;
    root.classList.toggle('waiting',arriving&&!loaded);
    if(loaded&&time>=arrival+openTime)return true;
    const {x,y}=axis(),distance=dt*1.72;
    const nx=clamp(actor.x+x*distance,-1.16,1.16),nz=clamp(actor.z-y*distance,-1.10,1.14);
    const stride=distance?Math.hypot(nx-actor.x,nz-actor.z)/distance:0;
    if(stride>.08)sound('steel');
    actor.stride+=(stride-actor.stride)*(1-Math.exp(-dt*17));
    if(x||y){
      const angle=Math.atan2(x,-y)-actor.angle;
      actor.angle+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*15));
    }
    actor.x=nx;actor.z=nz;
    const number=draw();
    const label=arriving?(loaded?'Этаж '+to:'Открываем этаж '+to+'…'):
      (direction===1?'↑　':'↓　')+'Этаж '+number;
    if(notice.textContent!==label)notice.textContent=label;
    return false;
  }
  function key(code){
    if(code==='KeyP'||(paused&&code==='Escape'))hold(!paused);
    else if(['Escape','Enter','NumpadEnter','Space','KeyE'].includes(code))finish();
  }
  function dispose(){
    document.removeEventListener('visibilitychange',resetClock);
    root.classList.remove('waiting');
    controls(false);root.hidden=true;
    skip.onclick=pause.onclick=skip.onpointerdown=pause.onpointerdown=null;
  }
  return {tick,key,redraw,dispose};
}
window.iskraLift={controls,axis,journey,deck,label,stops,panel,parkingRide};
})();
