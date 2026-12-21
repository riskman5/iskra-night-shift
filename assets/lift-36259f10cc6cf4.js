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
  const notice=root.querySelector('strong'),pause=root.querySelector('#floorPause');
  const skip=root.querySelector('#floorSkip');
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
  pause.onclick=()=>hold(!paused);
  skip.onclick=finish;
  hold(false);
  const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
  const ease=f=>f*f*(3-2*f);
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
    const progress=ease(clamp((time-closeTime)/duration,0,1));
    const arriving=time>=arrival;
    root.classList.toggle('waiting',arriving&&!loaded);
    if(loaded&&time>=arrival+openTime)return true;
    const door=ease(clamp(arriving?(time-arrival)/openTime:1-time/closeTime,0,1));
    const number=Math.round(from+(to-from)*progress);
    const label=arriving?(loaded?'Этаж '+to:'Открываем этаж '+to+'…'):
      (direction===1?'↑　':'↓　')+'Этаж '+number;
    if(notice.textContent!==label)notice.textContent=label;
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
    view.ride(actor,clock,number,arriving?0:direction,door,progress,to);
    return false;
  }
  function key(code){
    if(code==='KeyP'||(paused&&code==='Escape'))hold(!paused);
    else if(['Escape','Enter','Space','KeyE'].includes(code))finish();
  }
  function dispose(){
    document.removeEventListener('visibilitychange',resetClock);
    root.classList.remove('waiting');
    controls(false);root.hidden=true;
    skip.onclick=pause.onclick=null;
  }
  return {tick,key,dispose};
}
window.iskraLift={controls,axis,journey};
})();
