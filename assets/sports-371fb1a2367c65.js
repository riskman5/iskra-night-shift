/* One modal and one disposable rendering context for the selected team outing. */
window.iskraSports.open=function(opts){
  'use strict';
  const {id,sound,skin,close}=opts;
  const sports=window.iskraSports,def=sports[id],kit=window.iskraInteriorKit,T=kit.T;
  const dialog=document.createElement('dialog'),events=new AbortController();
  const touch=!!navigator.maxTouchPoints,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let eco=false;
  try{eco=localStorage.getItem('iskra.visual.1')==='0'}catch{}
  dialog.id='sports';dialog.setAttribute('aria-label',def.title);
  dialog.innerHTML=`<style>
  #sports{position:fixed;inset:0;isolation:isolate;margin:0;padding:0;border:none;border-radius:0;background:#091425;color:white;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;font:500 16px/1.35 Onest,sans-serif;--gold:#ffdc54;--top:max(5px,env(safe-area-inset-top));--edge:max(12px,env(safe-area-inset-left),env(safe-area-inset-right))}
  #sports::backdrop{background:#091425}
  #sports [hidden]{display:none!important}
  :where(#sports) button{font:inherit;border:0;border-radius:0;background:none;color:inherit;padding:0;box-shadow:none;outline-offset:3px;cursor:pointer;min-width:0;min-height:0;margin:0;touch-action:none}
  #sports button:focus-visible{outline:2px solid white}
  #sports canvas,#sportPlay,#sportIntro{position:absolute;inset:0;width:100%;height:100%}
  #sports canvas{display:block;touch-action:none}
  #sportPlay{pointer-events:none}
  #sportPlay button{pointer-events:auto}
  #sportBar{position:absolute;inset:0 0 auto;z-index:2;height:calc(88px + var(--top));background:linear-gradient(#050f22b8,#050f2200);pointer-events:none;text-shadow:0 1px 5px #121827}
  #sportX,#sportPause{pointer-events:auto;position:absolute;top:var(--top);width:44px;height:44px;font:400 28px/1 Onest;color:#fff;text-shadow:0 1px 4px #0e162a;display:grid;place-items:center}
  #sportX{right:calc(var(--edge) - 6px)}
  #sportPause{right:calc(var(--edge) + 38px)}
  #sportPause svg{height:20px;fill:currentColor}
  #sportName{position:absolute;top:calc(var(--top) + 14px);left:var(--edge);font-size:clamp(12px,1.2vw,17px)}
  #sportScore{position:absolute;top:var(--top);left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;line-height:1.13}
  #sportScore strong{font:650 clamp(20px,2.4vw,27px)/1.2 Unbounded,sans-serif;font-variant-numeric:tabular-nums}
  #sportScore strong:first-child{color:var(--gold)}
  #sportScore small{display:block;font:600 clamp(11px,1.1vw,14px)/1.35 Onest}
  #sportIntro{display:flex;align-items:safe flex-end;padding:max(60px,10vh) max(6vw,var(--edge)) max(8vh,env(safe-area-inset-bottom),17px);background:linear-gradient(90deg,#050e21cf,transparent 85%),linear-gradient(0deg,#020817c9,transparent 80%);text-shadow:0 2px 6px #051128aa;overflow:auto;touch-action:pan-y}
  #sportCopy{max-width:min(510px,100%);margin-top:auto;touch-action:pan-y}
  #sportCopy *{touch-action:pan-y}
  #sportIntro h2{color:white;font:650 clamp(24px,5vw,57px)/1.12 Unbounded,sans-serif;margin:9px 0 15px;letter-spacing:-.043em;text-wrap:balance}
  #sportIntro p{color:white;font:500 clamp(15px,1.65vw,20px)/1.4 Onest,sans-serif;margin:0 0 10px;text-wrap:pretty}
  #sportIntro #sportHelp{font-size:clamp(13px,1.35vw,16px);color:#e2edfa}
  #sportIntro #sportKicker,#sportIntro #sportRecord{color:var(--gold);font:680 clamp(11px,1.25vw,14px)/1.4 Onest,sans-serif}
  #sportKicker{text-transform:uppercase;letter-spacing:.14em}
  #sportRecord:empty,#sportOptions:empty{display:none}
  #sportOptions{display:flex;gap:12px 20px;flex-wrap:wrap;margin-top:12px}
  #sportOptions button{font-size:clamp(13px,1.35vw,17px);border-bottom:1px solid #ffdc5499;color:#ffe690;min-height:38px;display:inline-flex;gap:7px;align-items:center}
  #sportOptions button:after{content:'↻';font-size:1.23em}
  #sportStart{margin-top:16px;display:flex;align-items:center;justify-content:center;gap:25px;padding:12px 21px;color:#0f1524;background:var(--gold);font:720 clamp(16px,1.55vw,19px)/1.25 Onest;border-radius:3px;min-height:46px}
  #sportStart:after{content:'→';font:600 1.24em Onest}
  #sportResultActions{display:flex;flex-wrap:wrap;gap:10px 24px;align-items:baseline}
  #sportOther{border-bottom:1px solid #fff9;border-radius:0;color:white;min-height:40px;font:620 15px Onest,sans-serif}
  #sports[data-mode=result] #sportKicker{display:flex;align-items:center;gap:9px;color:#ffdf72;letter-spacing:.07em}
  #sportKicker svg{fill:none;stroke:currentColor;stroke-linejoin:round;stroke-width:1.7;width:1.7em;height:1.7em}
  @media(max-width:350px){#sportResultActions{gap:4px 14px}#sportOther{font-size:14px}}
  #sportStart:hover{background:#ffe994}
  @media(max-width:570px){
   #sportName{font-size:12px;max-width:25%;text-overflow:ellipsis;overflow:hidden}
   #sportIntro{padding-inline:max(5vw,var(--edge));background:linear-gradient(0deg,#020918f5,#041024c0 52%,transparent 100%)}
   #sportIntro h2{font-size:clamp(23px,7vw,39px)}
   #sportOptions{gap:6px 15px}
  }
  @media(max-height:500px){
   #sportIntro{padding-block:46px max(13px,env(safe-area-inset-bottom));padding-inline:max(4vw,var(--edge))}
   #sportIntro h2{margin:4px 0 6px;font-size:25px}
   #sportIntro p{font-size:14px;margin-bottom:5px}
   #sportIntro #sportKicker,#sportIntro #sportRecord{font-size:11px}
   #sportIntro #sportOptions,#sportStart{margin-top:7px}
   #sportStart{padding:9px 17px;min-height:41px}
  }
  </style><style id="sportStyle"></style>
  <canvas tabindex="-1"></canvas>
  <div id="sportPlay" hidden></div>
  <div id="sportIntro"><div id="sportCopy">
   <div id="sportKicker"></div><h2></h2>
   <p id="sportText"></p><p id="sportHelp"></p><div id="sportRecord"></div>
   <div id="sportOptions"></div><div id="sportResultActions"><button id="sportStart"></button><button id="sportOther" hidden>К выездам</button></div>
  </div></div>
  <div id="sportBar"><span id="sportName"></span>
    <div id="sportScore" hidden><strong></strong>  :  <strong></strong><small></small></div>
    <button id="sportPause" aria-label="Пауза" hidden><svg viewBox="0 0 20 20"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg></button>
    <button id="sportX" aria-label="Вернуться">×</button></div>`;
  const $=q=>dialog.querySelector(q),ui=$('#sportPlay'),canvas=$('canvas'),start=$('#sportStart'),
    menu=$('#sportIntro'),pause=$('#sportPause'),scorePanel=$('#sportScore'),options=$('#sportOptions');
  let renderer,actors,game,raf=0,mode='intro',last=0,audio,lost=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.04,240);
  function listen(el,name,fn){el.addEventListener(name,fn,{signal:events.signal})}
  function score(a,b,caption='',separator='  :  '){
    const c=scorePanel.children;
    if(c[0].nextSibling.data!==separator)c[0].nextSibling.data=separator;
    for(const [i,s] of [a,b,caption].entries())if(c[i].textContent!==String(s))c[i].textContent=String(s);
  }
  function tone(hz,len=.1,type='sine',volume=.045){
    if(!sound||!audio||audio.state!=='running')return;
    const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    o.frequency.value=hz;o.type=type;
    gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+len);
    o.connect(gain);gain.connect(audio.destination);o.start(now);o.stop(now+len+.01);
  }
  function release(){
    mode='closed';cancelAnimationFrame(raf);events.abort();audio?.close().catch(()=>{});
    game?.dispose?.();
    const resources=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.isLight)o.shadow?.dispose();
      if(o.geometry)resources.add(o.geometry);
      for(const m of [o.material].flat())if(m&&!resources.has(m)){
        resources.add(m);
        for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
      }
    });
    resources.forEach(v=>v.dispose());
    if(scene.background?.isTexture)scene.background.dispose();
    actors?.dispose?.();
    renderer?.dispose();renderer?.forceContextLoss();
    dialog.close();dialog.remove();
  }
  function exit(){if(mode!=='closed'){release();close()}}
  function resize(){
    const w=dialog.clientWidth||innerWidth,h=dialog.clientHeight||innerHeight;
    const maxPixels=eco?540000:touch?965000:1630000;
    renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,eco?.9:1.65,Math.sqrt(maxPixels/(w*h)),4096/Math.max(w,h)));
    camera.aspect=w/h;camera.updateProjectionMatrix();game.resize(w,h);
  }
  function draw(){
    if(!lost){game.draw();actors.prepare?.(camera);renderer.render(scene,camera)}
  }
  function tick(now){
    if(mode!=='playing'||lost)return;
    const dt=last?Math.max(0,Math.min(.06,(now-last)/1000)):0;last=now;
    game.update(dt);draw();
    if(mode==='playing')raf=requestAnimationFrame(tick);
  }
  function show(next,title,text,help,button){
    mode=dialog.dataset.mode=next;
    menu.hidden=false;ui.hidden=true;pause.hidden=true;
    scorePanel.hidden=next==='intro';
    options.hidden=next!=='intro';$('#sportOther').hidden=next!=='result';
    $('#sportName').textContent='';
    $('#sportKicker').textContent=def.place;
    $('h2').textContent=title;
    $('#sportText').textContent=text;
    $('#sportHelp').textContent=help;$('#sportHelp').hidden=!help;
    $('#sportRecord').textContent='';
    start.textContent=button;start.focus({preventScroll:true});
  }
  const recordKey=challenge=>'iskra.sports.'+id+(challenge?'.'+challenge.id:'')+'.1';
  function finish({title,detail,value,unit,won}){
    if(mode!=='playing')return;
    show('result',title,detail,'','Ещё матч');
    const challenge=game.challenge?.();
    if(challenge){
      $('#sportKicker').textContent=challenge.title;
      start.textContent=challenge.again||'Ещё атака';
    }else{
      const wins=sports.cup(won?id:undefined);
      const total=Object.keys(window.iskraFloorFiles.sports).length;
      const label=wins.size===total?'Кубок команды получен':'Кубок команды · '+wins.size+' / '+total;
      $('#sportKicker').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#tripCup"/></svg>';
      $('#sportKicker').append(label);
    }
    if(Number.isFinite(value))try{
      const key=recordKey(challenge);
      const old=Number(localStorage.getItem(key))||0;
      const best=Math.max(old,value);
      localStorage.setItem(key,String(best));
      $('#sportRecord').textContent=(value>old?'Новый рекорд':'Личный рекорд')+' · '+best+' '+(typeof unit==='function'?unit(best):unit);
    }catch{}
  }
  function play(){
    if(lost||mode==='playing'||mode==='closed')return;
    if(sound)try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      audio.resume().catch(()=>{});
    }catch{}
    if(mode==='result')game.reset();
    mode=dialog.dataset.mode='playing';last=0;
    menu.hidden=true;pause.hidden=false;scorePanel.hidden=false;ui.hidden=false;
    $('#sportName').textContent=def.title;
    canvas.focus({preventScroll:true});tone(660);
    raf=requestAnimationFrame(tick);
  }
  function freeze(){
    if(mode!=='playing')return;
    cancelAnimationFrame(raf);game.cancel?.();
    show('pause','Пауза',game.help?.()||def.intro,game.controls?.()||def.controls(touch),'Продолжить');
  }
  try{
    document.body.append(dialog);dialog.showModal();
    renderer=new T.WebGLRenderer({canvas,antialias:!eco,alpha:false,powerPreference:'high-performance'});
    actors=sports.actors({T,kit,scene,id,skin,eco});
    game=def.create({id,kit,T,scene,camera,renderer,skin,canvas,ui,style:$('#sportStyle'),options,touch,reduce,eco,
      score,finish,tone,person:actors.person,goat:actors.goat});
    resize();game.reset();draw();
    listen(options,'click',()=>{
      if(mode==='intro'){
        $('#sportText').textContent=game.help?.()||def.intro;
        $('#sportHelp').textContent=game.controls?.()||def.controls(touch);
        const challenge=game.challenge?.();
        start.textContent=challenge?(challenge.start||'Начать атаку'):'Начать матч';
        $('#sportKicker').textContent=challenge?.title||def.place;
        $('#sportRecord').textContent='';
        if(challenge)try{
          const best=Number(localStorage.getItem(recordKey(challenge)));
          if(best>0)$('#sportRecord').textContent=challenge.record?.(best)||'Лучшая серия · '+best;
        }catch{}
        draw();
      }
    });
    show('intro',def.title,def.intro,def.controls(touch),'Начать матч');
    listen($('#sportOther'),'click',()=>{exit();window.iskraTeamTrips(sound,skin)});
    listen(start,'click',play);listen(pause,'click',freeze);listen($('#sportX'),'click',exit);
    // A second finger can pause while the first one is still charging a shot.
    listen(pause,'pointerdown',e=>{if(e.button===0&&!e.isPrimary){e.preventDefault();freeze()}});
    listen(dialog,'cancel',e=>{e.preventDefault();exit()});
    listen(window,'blur',freeze);listen(document,'visibilitychange',()=>{if(document.hidden)freeze()});
    listen(window,'resize',()=>{
      if(mode==='playing')game.cancel?.();
      resize();if(mode!=='playing')draw();
    });
    let savedKicker;
    listen(canvas,'webglcontextlost',e=>{
      e.preventDefault();lost=true;freeze();start.disabled=true;
      savedKicker=Array.from($('#sportKicker').childNodes);
      $('#sportKicker').textContent='Восстанавливаем 3D…';
    });
    listen(canvas,'webglcontextrestored',()=>{
      lost=false;start.disabled=false;resize();draw();
      $('#sportKicker').replaceChildren(...savedKicker);start.focus();
    });
    function key(e){
      e.stopPropagation();
      // Always release held movement/charge keys, even after Ctrl or Alt.
      if(e.type==='keydown'&&(e.altKey||e.ctrlKey||e.metaKey))return;
      const code=e.code==='NumpadEnter'?'Enter':e.code,down=e.type==='keydown';
      if(code==='Tab')return;
      if(code==='Escape'){e.preventDefault();if(down&&!e.repeat)exit();return}
      if(code==='KeyP'){
        e.preventDefault();if(down&&!e.repeat){if(mode==='pause')play();else freeze()}
        return;
      }
      if(mode!=='playing'){
        if(e.repeat)e.preventDefault();
        return;
      }
      // Volleyball's buttons already handle native keyboard clicks, including aim.
      if(['Space','Enter'].includes(code)&&(e.target.matches('#sportPause,#sportX')||
          id==='volleyball'&&e.target.matches('#sportPlay button'))){
        // A held paint trigger can be released after Tab moves focus to the toolbar.
        if(!down&&id==='paintball')game.key(code,false);
        if(e.repeat)e.preventDefault();
        return;
      }
      e.preventDefault();if(!e.repeat)game.key?.(code,down);
    }
    listen(dialog,'keydown',key);listen(dialog,'keyup',key);
    listen(dialog,'pointerdown',e=>{if(mode==='playing'&&e.target.closest('#sportPlay button'))e.preventDefault()});
  }catch(err){release();throw err}
};
