/* One third-person controller for the two outdoor activities. Distances in metres. */
window.iskraPromenade=function(opts){
  const {canvas,garage,direct,waypoints}=opts,kit=window.iskraInteriorKit,T=kit.T;
  const {max,min,sin,cos,atan2,PI,hypot}=Math;
  const clamp=(n,lo,hi)=>min(hi,max(lo,n)),delta=a=>atan2(sin(a),cos(a));
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const camera=new T.PerspectiveCamera(58,1,.035,185),hero=kit.walker();
  const panel=document.createElement('dialog');
  panel.id='promenade';panel.dataset.place=garage?'parking':'garden';panel.dataset.renderer='3d';
  panel.setAttribute('aria-label',garage?'Подземная парковка':'Зимний сад');
  panel.innerHTML=`
<style>
#promenade[open]{
  --edge:max(clamp(18px,3vw,54px),env(safe-area-inset-left));
  --end:max(var(--edge),env(safe-area-inset-right));
  --top:max(clamp(14px,2.4vh,32px),env(safe-area-inset-top));
  --foot:max(clamp(18px,3.8vh,44px),env(safe-area-inset-bottom));
  --gold:#ffe16a;--shade:0 1px 3px #050917,0 1px 9px #060e22be;
  display:block;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;
  padding:0;margin:0;border:0;overflow:hidden;background:#101726;color:white;
  font:500 clamp(15px,1.3vw,20px)/1.28 Onest,Arial,sans-serif;
  text-shadow:var(--shade);touch-action:none;user-select:none
}
#promenade [hidden]{display:none!important}
#promenade[open]:focus{outline:none}
#promenade canvas{width:100%;height:100%;position:static;display:block;touch-action:none;cursor:grab}
#promenade canvas:active{cursor:grabbing}
#promenade nav:before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(#050c207d,transparent 17%,transparent 79%,#050c2087)
}
#promenade[data-mode=talk] nav:before{background:linear-gradient(#050c204d,transparent 16%)}
#promenade[data-mode=menu] nav:before{
  background:linear-gradient(90deg,#050c20c2,transparent min(630px,120vw)),linear-gradient(#050c2066,transparent 28%)
}
#promenade button{
  position:relative;display:inline-flex;min-height:44px;min-width:44px;padding:.54em .4em;
  cursor:pointer;color:inherit;text-shadow:inherit;font:inherit;letter-spacing:.012em;
  border:0;border-radius:0;background:none;box-shadow:none;
  transition:color .16s
}
#promenade button:focus-visible{outline:1px solid currentColor;outline-offset:3px}
#promenade :is(.pNav,.pExit){position:absolute;top:var(--top)}
#promenade .pNav{left:var(--edge);max-width:calc(100% - var(--edge) - var(--end) - 48px);padding-left:0;gap:.72em}
#promenade .pNav:before,#promenade .pTalk b:before{
  content:"";width:1.55em;height:2px;display:inline-block;background:var(--gold);box-shadow:0 1px 5px #090e1faa
}
#promenade .pNav:after{
  content:"";border:solid var(--gold);border-width:0 1.5px 1.5px 0;width:.42em;height:.42em;
  transform:translateY(-.1em) rotate(45deg);filter:drop-shadow(0 1px 3px #11192d)
}
#promenade .pNav[aria-expanded=true]:after{transform:translateY(.1em) rotate(225deg)}
#promenade .pExit{padding:0;right:var(--end);font-size:26px;font-weight:360}
#promenade .pPin{
  position:absolute;transform:translate(-50%,-100%);white-space:nowrap;pointer-events:auto;
  padding:0 .7em .5em;font-size:clamp(14px,1.15vw,19px);font-weight:560;
  background:radial-gradient(ellipse,#09132a78,transparent 73%);text-shadow:var(--shade),0 0 2px #071221
}
#promenade .pPin:before{
  position:absolute;content:"";bottom:4px;left:.7em;right:.7em;height:1px;
  background:linear-gradient(90deg,transparent,#fff9 32%,#fff9 68%,transparent)
}
#promenade .pPin:after{
  position:absolute;content:"";bottom:1px;left:calc(50% - 3.5px);width:7px;height:7px;
  background:var(--gold);transform:rotate(45deg);box-shadow:0 1px 7px #141731
}
#promenade :is(.pAction,.pPrimary){color:var(--gold);font-weight:620}
#promenade .pAction{
  position:absolute;right:var(--end);bottom:var(--foot);min-height:52px;max-width:56vw;font-size:1.12em
}
#promenade :is(.pAction,.pPrimary,.pBack):after{
  position:absolute;content:"";inset:auto 0 0;height:1px;background:currentColor;box-shadow:0 1px 4px #07122199
}
#promenade .pBack:after{opacity:.55}
#promenade .pHelp{
  position:absolute;left:var(--edge);bottom:var(--foot);display:flex;align-items:center;gap:1.45em;
  font-size:clamp(14px,1.08vw,17px);pointer-events:none
}
#promenade .pHelp b{font-weight:600;color:var(--gold);padding-right:.4em;letter-spacing:.05em}
#promenade .pStick{
  position:absolute;left:var(--edge);bottom:var(--foot);height:108px;width:108px;
  border:1px solid #fff9;border-radius:50%;box-shadow:0 1px 5px #0f172933,inset 0 0 24px #14223a3d
}
#promenade .pStick b{
  position:absolute;pointer-events:none;left:calc(50% - 21px);top:calc(50% - 21px);width:42px;height:42px;
  border:1.5px solid var(--gold);border-radius:50%;background:#ffe36629;box-shadow:0 1px 7px #0c193c55
}
#promenade .pStick b:after{position:absolute;content:"";inset:16px;background:var(--gold);border-radius:50%}
#promenade[data-mode=cabin] .pChoices{
  top:50%;transform:translateY(-50%);left:var(--edge);text-shadow:var(--shade);
  background:radial-gradient(ellipse,#09122594,transparent 76%)
}
#promenade[data-mode=cabin] .pChoices:before{content:'Выбери этаж';font-size:1.35em;font-weight:600;margin-bottom:12px}
#promenade[data-mode=cabin] .pChoices button{border-bottom:1px solid #ffffff4d}
#promenade[data-mode=cabin] .pChoices button:focus-visible{color:var(--gold);outline:0;border-bottom-color:currentColor}
#promenade .pChoices{
  position:absolute;top:calc(var(--top) + 56px);left:var(--edge);display:grid;
  max-width:calc(100% - var(--edge) - var(--end));max-height:calc(100% - var(--top) - var(--foot) - 64px);
  overflow:auto;touch-action:pan-y;padding:3px 4px
}
#promenade .pChoices button{
  justify-content:flex-start;padding:.8em .3em;min-width:min(16em,80vw);touch-action:pan-y;
  border-top:1px solid #ffffff50;text-align:left
}
#promenade .pChoices button:last-child{color:#dbe5f1;font-size:.95em}
#promenade .pChoices button:before{
  content:"";width:.47em;height:.47em;border:solid var(--gold);border-width:1px 1px 0 0;
  transform:rotate(45deg);margin:0 .45em 0 .1em
}
#promenade .pChoices button:last-child:before{transform:rotate(-135deg);border-color:inherit}
#promenade .pTalk{
  position:absolute;inset:auto 0 0;text-align:center;padding:11vh var(--end) var(--foot) var(--edge);
  background:linear-gradient(transparent,#070f2166 46%,#050a19a1)
}
#promenade .pTalk b{
  display:inline-flex;align-items:center;gap:.7em;font-weight:600;font-size:.91em;letter-spacing:.04em;color:var(--gold)
}
#promenade .pTalk p{
  margin:.52em auto .75em;max-width:33em;text-wrap:balance;font-size:clamp(16px,2.4vh,25px);
  line-height:1.4;font-weight:470
}
#promenade .pTalk button{margin:0 .65em;min-width:6.8em}
#promenade button:is(:hover,:active,:focus-visible){color:var(--gold);filter:none}
#promenade button:active{color:white}
@media(max-width:680px),(max-height:510px){
  #promenade[open]{font-size:14px}
  #promenade .pHelp{display:none}
  #promenade .pTalk{padding-top:7vh}
  #promenade .pPin{font-size:14px}
}
@media(max-height:500px) and (min-aspect-ratio:3/2){
  #promenade .pTalk{
    inset:0 55% 0 0;text-align:left;display:flex;flex-flow:row wrap;align-content:center;
    padding:0 0 0 var(--edge);background:linear-gradient(90deg,#060d20ab,#060d2057 76%,transparent)
  }
  #promenade .pTalk p{flex-basis:100%;margin:.65em 0;font-size:15px}
  #promenade .pTalk button{margin:0 1em 0 0}
}
</style>
<nav><button class="pNav" aria-expanded="false"></button><button class="pExit" aria-label="Вернуться">×</button></nav>
<button class="pPin" hidden></button><span class="pHelp"><span><b>WASD</b> Идти</span><span><b>Мышь</b> Осмотреться</span><span><b>E</b> Действие</span></span>
<div class="pStick"><b></b></div><button hidden class="pAction"></button>
<div class="pChoices" hidden></div>
<div class="pTalk" hidden><b>Никита · Дрифт-мастер</b><p></p><button class="pPrimary">К машине</button><button class="pBack">Погулять</button></div>`;
  panel.prepend(canvas);document.body.append(panel);panel.showModal();
  const find=s=>panel.querySelector(s),nav=find('.pNav'),exit=find('.pExit'),action=find('.pAction'),pin=find('.pPin'),
        help=find('.pHelp'),stick=find('.pStick'),menu=find('.pChoices'),talk=find('.pTalk');
  const ev=new AbortController(),listen=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:ev.signal});
  const player={x:0,z:0},axis={x:0,z:0},keys=new Set(),mark=new T.Vector3(),focus=new T.Vector3();
  let scene,layout,world,shade,feet,level=clamp(-opts.floor-2,0,2),floor,frame,last=0,time=0;
  let yaw,pitch,heading,stride=0,steps=0,boom,walking=[],target,near,speaker,drag,stickId,mode='walk',arriving=0;
  let curling=!!opts.curling,extras=[],boost=0,ride=null;
  function amenity(id,label,x,z,w,d,yaw=0) {
    const mod=id==='yoga'?window.iskraYoga(T):window.iskraVending(T);
    const group=mod.build();
    group.position.set(x,.012,z);group.rotation.y=yaw;scene.add(group);
    extras.push(mod);
    layout.walls.push([x-w/2,x+w/2,z-d/2,z+d/2]);
    const gap=d/2+.92;
    layout.spots.push({id,label,x:x+sin(yaw)*gap,z:z+cos(yaw)*gap,y:1.55,
      anchor:{x,z},r:1.53,mod});
  }
  function enjoy(spot){
    setMode('game');cancelAnimationFrame(frame);
    spot.mod.open({renderer,reduce,sound,skin:opts.skin,done(result){
      if(mode==='end')return;
      if(result){
        if(spot.id==='vendo'){boost=60;window.iskraLife?.snack()}
        window.iskraMilestone?.(spot.id);
      }
      last=0;setMode('walk');fit();frame=requestAnimationFrame(loop);
    }});
  }
  const sound=()=>typeof opts.sound==='function'?opts.sound():opts.sound;
  function reset(){
    keys.clear();drag=null;stickId=null;axis.x=axis.z=0;
    stick.firstChild.style.transform='';walking=[];
  }
  function fit(){
    if(mode==='game'||mode==='end')return;
    const w=panel.clientWidth,h=panel.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(min(devicePixelRatio,1.7,Math.sqrt(2350000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.near=.035;camera.far=185;camera.zoom=1;
    camera.updateProjectionMatrix();
  }
  function disposePlace(){
    if(!scene)return;
    hero.removeFromParent();
    for(const mod of extras)mod.dispose?.();extras=[];
    dropCabin();
    world?.pavel?.body.removeFromParent();world?.pavel?.shadow.removeFromParent();
    layout?.dispose?.();
    const resources=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o);
      if(o.geometry)resources.add(o.geometry);
      for(const m of [].concat(o.material||[])){
        resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
      }
    });
    resources.forEach(o=>o.dispose());
    scene.clear();renderer.renderLists.dispose();
  }
  function changeFloor(next){
    disposePlace();level=next;floor=-2-level;reset();
    scene=new T.Scene();
    layout=garage?window.iskraDrift.parking({T,scene,level}):window.iskraWinter({T,scene});
    if(!direct){
      if(garage)amenity('vendo','Выбрать перекус',-3.84,14.55,1.26,.86,PI);
      else {
        amenity('yoga','Заняться йогой',7.46,12.81,4,2.6);
        amenity('vendo','Выбрать перекус',-5.67,18.96,1.26,.86,PI);
      }
    }
    const pavel=garage?null:kit.playerPavel(scene);
    const coach=garage?scene.getObjectByName('Никита'):null;
    world={T,scene,renderer,camera,hero,pavel,coach,court:layout.court,rink:layout.rink,tick:t=>layout.tick(t,player,false)};
    const tex=document.createElement('canvas');tex.width=tex.height=96;
    const ctx=tex.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#000416b3');g.addColorStop(.52,'#03081b65');g.addColorStop(1,'#0a0c1a00');
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
    shade=new T.Mesh(new T.PlaneGeometry(1.05,1.47),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false}));
    shade.rotation.x=-PI/2;scene.add(shade,hero);
    feet=hero.userData.legs.map(()=>{const foot=shade.clone();scene.add(foot);return foot});
    [player.x,player.z,yaw]=layout.spawn;pitch=0;heading=yaw;boom=3.12;
    target=layout.spots[0];near=null;stride=0;
    nav.textContent=garage?'Парковка  −'+(level+2)+'  ·  '+['Подкова','Змейка','Шпильки'][level]:'Зимний сад';
    panel.dataset.floor=garage?floor:1;
    if(pavel){pavel.x=.75;pavel.z=-6;pavel.body.position.set(.75,.018,-6);pavel.shadow.visible=true}
    fit();setMode('walk');
  }
  function setMode(next){
    reset();mode=panel.dataset.mode=next;
    const walk=mode==='walk';
    menu.hidden=mode!=='menu'&&mode!=='cabin';nav.setAttribute('aria-expanded',String(!menu.hidden));
    talk.hidden=mode!=='talk';nav.hidden=!walk&&menu.hidden;exit.hidden=mode==='boarding'||mode==='game'||mode==='liftRide';
    if(mode==='cabin')nav.hidden=true;
    action.hidden=pin.hidden=true;help.hidden=!walk||touch;stick.hidden=!touch||!walk;
    if(walk)panel.focus({preventScroll:true});
  }
  function close(notify=true){
    if(mode==='end')return;
    mode='end';cancelAnimationFrame(frame);watch.disconnect();ev.abort();
    disposePlace();renderer.dispose();renderer.forceContextLoss();
    panel.close();panel.remove();if(notify)opts.close();
  }
  function play(){
    setMode('game');cancelAnimationFrame(frame);shade.visible=false;
    feet.forEach(foot=>foot.visible=false);
    layout.beforeRide?.();
    const done=()=>{
      if(renderer.getContext().isContextLost()){fallback();return}
      if(direct){close();return}
      scene.add(hero);hero.visible=shade.visible=true;hero.scale.setScalar(.54);hero.rotation.set(0,PI-heading,0);
      if(world.pavel){
        const p=world.pavel;p.body.visible=p.shadow.visible=true;p.body.position.set(.75,.018,-6);
        p.x=.75;p.z=-6;p.yaw=0;p.motion=0;p.body.rotation.set(0,0,0);
      }
      layout.afterRide?.();last=0;setMode('walk');fit();frame=requestAnimationFrame(loop);
    };
    const game=garage?window.iskraDrift:curling?window.iskraCurling:window.iskraGarden;
    game.open({sound:opts.sound,skin:opts.skin,floor,direct,world:garage?null:world,close:done});
  }
  function inside(x,z,pad=.3){
    const [l,r,n,s]=layout.bounds;
    return x>l+pad&&x<r-pad&&z>n+pad&&z<s-pad&&
      !layout.walls.some(([a,b,c,d])=>x>a-pad&&x<b+pad&&z>c-pad&&z<d+pad);
  }
  function go(spot){
    setMode('walk');target=spot;
    if(!inside(spot.x,spot.z))return;
    const corners=[];
    for(const [a,b,c,d] of layout.walls)for(const x of [a-.46,b+.46])for(const z of [c-.46,d+.46]){
      if(inside(x,z))corners.push([x,z]);
    }
    walking=waypoints(player,spot,corners,inside)||[];
  }
  function callLift(){
    setMode('liftCall');arriving=time;yaw=heading=PI;pitch=0;
    layout.setLift(false);
    action.textContent='Лифт едет…';action.hidden=false;action.disabled=true;
  }
  function dropCabin(){
    if(!ride)return;
    if(hero.parent===ride.room)scene.add(hero);
    const set=new Set();
    ride.room.traverse(o=>{
      if(o.geometry)set.add(o.geometry);
      if(o.isInstancedMesh)set.add(o);
      if(o.material){set.add(o.material);if(o.material.map)set.add(o.material.map)}
    });
    set.forEach(o=>o.dispose());ride=null;
  }
  function enterLift(){
    setMode('liftEnter');arriving=time;
    player.x=0;player.z=14.42;
  }
  function chooseInside(){
    const room=new T.Scene(),pose=window.iskraCabin(T,room,true);
    ride={room,pose,to:floor};
    room.add(hero);
    choices(true);
  }
  function travel(to){
    ride.to=to;arriving=time;setMode('liftRide');
    if(sound())window.iskraBridge.effect('slide');
  }
  function leaveLift(){
    dropCabin();layout.setLift(false);action.disabled=false;
    player.x=0;player.z=14.42;setMode('walk');fit();
  }
  function drawRide(){
    const progress=mode==='liftRide'?(reduce?1:clamp((time-arriving)/(ride.to===17?3.5:2.1),0,1)):0;
    const eased=clamp((progress-.2)/.6,0,1),t=eased*eased*(3-2*eased);
    const open=1-min(1,progress*5,(1-progress)*5);
    ride.pose(Math.round(floor+(ride.to-floor)*t),open>0?0:Math.sign(ride.to-floor),open,t,ride.to);
    hero.visible=true;hero.rotation.set(0,PI,0);hero.position.set(.13,.018,.2);
    kit.poseWalker(hero,reduce?0:time,0,opts.skin||0);
    camera.fov=camera.aspect<.9?63:48;
    camera.position.set(0,1.52,camera.aspect<.9?4.3:3.58);camera.lookAt(0,1.1,-.38);camera.updateProjectionMatrix();
    renderer.render(ride.room,camera);
    if(progress===1){
      if(sound())window.iskraBridge.effect('arrival');
      if(ride.to===17){close();window.iskraLife?.returnOffice()}else changeFloor(-ride.to-2);
    }
  }
  function choices(lift=false){
    setMode(lift?'cabin':'menu');menu.replaceChildren();
    function item(label,fn){
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.append(b);
    }
    if(lift){
      ['−2  ·  Подкова','−3  ·  Змейка','−4  ·  Шпильки'].forEach((label,i)=>{
        if(i!==level)item(label,()=>travel(-2-i));
      });
      item('17  ·  Вернуться в офис',()=>travel(17));
    }else{
      for(const s of layout.spots){
        if(s.id==='east')continue;
        const names={vendo:'К автомату с едой',yoga:'Йога в саду',car:'К машине',coach:'К Никите',lift:'К лифту',court:'К корту',rink:'Кёрлинг у ёлки',exit:'К входу в офис',tree:'К ёлке',bench:'В беседку'};
        item(names[s.id]||s.label,()=>go(s));
      }
    }
    item(lift?'Выйти из кабины':'Назад',lift?leaveLift:()=>setMode('walk'));menu.firstChild.focus();
  }
  function use(spot){
    if(!spot||mode!=='walk')return;
    if(dist(player,spot)>spot.r){go(spot);return}
    if(spot.id==='exit')return close();
    if(spot.id==='lift')return callLift();
    if(spot.mod)return enjoy(spot);
    if(spot.id==='coach'){
      speaker=spot;setMode('talk');
      talk.querySelector('p').textContent=spot.lines.join(' ');
      talk.querySelector('button').focus();return;
    }
    curling=spot.id==='rink';
    if(reduce){play();return}
    setMode('boarding');arriving=time;
  }
  function dismiss(){
    if(mode==='cabin'||mode.startsWith('lift'))return leaveLift();
    if(mode==='game')return;
    if(mode==='walk')close();else if(mode!=='boarding')setMode('walk');
  }
  nav.onclick=()=>menu.hidden?choices():setMode('walk');exit.onclick=dismiss;
  action.onclick=()=>mode==='liftReady'?enterLift():use(near||target);pin.onclick=()=>use(near||target);
  find('.pPrimary').onclick=()=>go(layout.spots[0]);find('.pBack').onclick=()=>setMode('walk');
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  listen(window,'keydown',e=>{
    if(mode==='game')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();if(!e.repeat)dismiss();return}
    if(mode==='liftReady'&&['KeyE','Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)enterLift();return}
    if(mode==='cabin'&&/^Digit[1-4]$/.test(e.code)){e.preventDefault();if(!e.repeat)menu.children[+e.code.slice(-1)-1]?.click();return}
    if(mode!=='walk')return;
    if(e.code==='Tab')return;
    if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
    if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
    if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){
      e.preventDefault();if(!e.repeat)use(near||target);return;
    }
    if(e.code==='KeyL'||e.code==='KeyJ'){if(!e.repeat)choices();return}
    if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyR','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code)){
      e.preventDefault();keys.add(e.code);walking=[];
    }
  });
  listen(window,'keyup',e=>{if(mode!=='game'){e.stopImmediatePropagation();keys.delete(e.code)}});
  listen(window,'blur',e=>{if(e.target===window)reset()});
  listen(document,'visibilitychange',()=>{reset();last=0});
  function stickMove(e){
    if(e.pointerId!==stickId)return;
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
    const d=max(36,hypot(x,z));axis.x=x/d;axis.z=z/d;
    stick.firstChild.style.transform='translate('+axis.x*34+'px,'+axis.z*34+'px)';
  }
  stick.onpointerdown=e=>{
    if(mode!=='walk')return;
    stickId=e.pointerId;walking=[];stick.setPointerCapture(stickId);stickMove(e);
  };
  stick.onpointermove=stickMove;
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(stickId!==e.pointerId)return;stickId=null;axis.x=axis.z=0;stick.firstChild.style.transform='';
  };
  canvas.onpointerdown=e=>{
    if(mode==='menu'){setMode('walk');return}
    if(mode!=='walk'||drag)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    yaw=drag.yaw+(drag.x-e.clientX)*.006;
    pitch=clamp(drag.pitch+(e.clientY-drag.y)*.003,-.27,.45);
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    const click=e.type==='pointerup'&&hypot(e.clientX-drag.x,e.clientY-drag.y)<8;
    drag=null;
    if(!click)return;
    const x=e.clientX,y=e.clientY;
    for(const s of layout.spots){
      mark.set(s.x,s.y*.63,s.z).project(camera);
      if(mark.z<1&&hypot((mark.x+1)*panel.clientWidth/2-x,(1-mark.y)*panel.clientHeight/2-y)<54){use(s);return}
    }
    mark.set(x/panel.clientWidth*2-1,1-y/panel.clientHeight*2,.5).unproject(camera).sub(camera.position);
    if(mark.y>=0)return;
    mark.multiplyScalar(-camera.position.y/mark.y).add(camera.position);
    if(inside(mark.x,mark.z)){
      const previous=target;go({x:mark.x,z:mark.z});target=previous;
    }
  };
  const key=(a,b)=>Number(keys.has(a)||keys.has(b));
  function step(dt){
    let x=0,z=0;
    if(mode==='walk'){
      const turn=key('ArrowRight','KeyR')-key('ArrowLeft','KeyQ');
      if(turn)yaw+=turn*2.35*dt;
      let h=axis.x+key('KeyD')-key('KeyA'),f=-axis.z+key('KeyW','ArrowUp')-key('KeyS','ArrowDown');
      x=f*sin(yaw)+h*cos(yaw);z=-f*cos(yaw)+h*sin(yaw);
      if(walking.length){
        const p=walking[0],d=dist(player,p);
        if(d<.12)walking.shift();
        else{
          x=(p.x-player.x)/d;z=(p.z-player.z)/d;
          if(!drag)yaw+=delta(atan2(x,-z)-yaw)*(1-Math.exp(-dt*5));
        }
      }
    }
    boost=max(0,boost-dt);
    const speed=(window.iskraLife?.pace(x||z?dt:0)??1)*(boost>0?1.3:1)*(key('ShiftLeft','ShiftRight')?5.8:walking.length?4.7:3.85)/max(1,hypot(x,z));
    const a=player.x,b=player.z;
    if(inside(a+x*speed*dt,b))player.x+=x*speed*dt;
    if(inside(player.x,b+z*speed*dt))player.z+=z*speed*dt;
    const moved=hypot(a-player.x,b-player.z);
    if(moved>.0001){
      heading+=delta(atan2(x,-z)-heading)*(1-Math.exp(-dt*16));
      steps+=moved;
      if(steps>.93){steps-=.93;if(sound())window.iskraBridge.effect(garage?'stone':'wood')}
    }
    stride+=((moved>.0001?1:0)-stride)*(1-Math.exp(-dt*15));
    hero.position.set(player.x,.02,player.z);hero.rotation.set(0,PI-heading,0);
    shade.position.set(player.x,.024,player.z);shade.rotation.z=heading;
    kit.poseWalker(hero,time,stride,opts.skin||0);
    feet.forEach((foot,i)=>{
      hero.userData.legs[i].joints[3].localToWorld(foot.position.set(0,-.172,.052));
      const scale=max(.22,1.12-max(0,foot.position.y)*4);
      foot.scale.set(.26*scale,.21*scale,1);foot.position.y=.019;
      foot.visible=mode!=='talk';
    });
    layout.tick(time,player,mode==='talk');
    if(world.pavel){
      const p=world.pavel;p.pose(time,false,hero.position,dist(player,p),p);
      p.body.position.set(p.x,.02,p.z);p.shadow.position.set(p.x,.036,p.z);
    }
  }
  function view(dt){
    const portrait=camera.aspect<.87;
    hero.visible=shade.visible=mode!=='talk';
    if(mode==='talk'){
      const [x,y,z]=speaker.eye,a=speaker.face+.13;
      const d=portrait?1.12:1.04;
      camera.position.set(x+sin(a)*d,y+.026,z+cos(a)*d);
      camera.fov=portrait?48:38;
      camera.lookAt(x,y-(portrait?.19:.116),z);
    }else{
      const dx=-sin(yaw),dz=cos(yaw),zoom=mode==='boarding'?clamp((time-arriving)/.45,0,1):0;
      const radius=(portrait?3.6:3.12)-zoom*.92;
      let clear=radius;
      for(let d=.1;d<=radius+.12;d+=.1)if(!inside(player.x+dx*d,player.z+dz*d,.09)){
        clear=max(.06,d-.14);break;
      }
      boom=min(clear,boom+(clear-boom)*(1-Math.exp(-dt*9)));
      const height=(portrait?1.95:1.68)+pitch*2.1;
      const lift=max(0,1.8-boom);
      camera.fov=(portrait?68:58)+lift*6;
      camera.position.set(player.x+boom*dx,min(garage?2.65:3.7,height+.56*lift),player.z+boom*dz);
      focus.set(player.x-dx*(1.55-.6*lift),.69-pitch,player.z-dz*(1.55-.6*lift));
      camera.lookAt(focus);
    }
    world.coach?.userData.updateDetail(camera.position,mode==='talk');
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function prompt(){
    if(mode!=='walk')return;
    near=null;
    for(const s of layout.spots)if(dist(player,s)<s.r&&(!near||dist(player,s)<dist(player,near)))near=s;
    let s=near||target;
    const label=near||s.mod?s.label:garage?(s.id==='car'?'К машине':s.id==='lift'?'К лифту':'К Никите'):s.id==='exit'?'В офис':s.id==='court'||s.id==='east'?'К корту':s.label;
    const d=Math.ceil(dist(player,s));
    const text=near?label:label+'  ·  '+d+' м';
    // The parking route ends at the driver's door. Put the floating label over the car.
    const anchor=s.anchor||s;
    mark.set(anchor.x,s.y,anchor.z).project(camera);
    const on=mark.z<1&&Math.abs(mark.x)<.88&&mark.y>-.6&&mark.y<.59;
    pin.hidden=!on||!!near;
    if(!pin.hidden){
      if(pin.textContent!==text)pin.textContent=text;
      const w=pin.offsetWidth/2+8;
      pin.style.left=clamp((mark.x+1)*panel.clientWidth*.5,w,panel.clientWidth-w)+'px';
      pin.style.top=max(115,(1-mark.y)*panel.clientHeight*.5)+'px';
    }
    action.hidden=!near&&(on||!!walking.length);
    if(!action.hidden){
      const msg=touch?text:(near?'E  ·  ':'')+text;
      if(action.textContent!==msg)action.textContent=msg;
    }
    const id=near?.id||'';
    if(panel.dataset.near!==id)panel.dataset.near=id;
  }
  function loop(now){
    if(mode==='end'||mode==='game')return;
    const dt=last?clamp((now-last)/1000,0,.065):0;last=now;
    if(mode!=='menu'&&!document.hidden)time+=dt;
    if(ride){drawRide();if(mode!=='end')frame=requestAnimationFrame(loop);return}
    if(mode==='liftCall'){
      const d=time-arriving;
      if(d>.41||reduce)layout.setLift(true);
      if(d>1.16||reduce){
        setMode('liftReady');action.disabled=false;action.hidden=false;
        action.textContent=(touch?'':'E  ·  ')+'Войти в лифт';
        if(sound())window.iskraBridge.effect('arrival');
      }
    }
    if(mode==='liftEnter'){
      const amount=reduce?1:clamp((time-arriving)/.64,0,1);
      player.z=14.42+1.93*amount;stride=1;
      if(amount===1){chooseInside();frame=requestAnimationFrame(loop);return}
    }
    step(dt);view(dt);prompt();
    renderer.render(scene,camera);
    if(mode==='boarding'&&time-arriving>.45){play();return}
    frame=requestAnimationFrame(loop);
  }
  const watch=new ResizeObserver(fit);watch.observe(panel);
  function fallback(){
    close();
    window.iskraFloors.activity(garage?'race':curling?'curling':'padel',opts.sound,opts.skin,floor,true);
  }
  listen(canvas,'webglcontextlost',e=>{
    if(mode==='end')return;
    e.preventDefault();
    if(mode==='game')return;
    fallback();
  });
  try{
    changeFloor(level);
    // Keep both timestamps on the animation clock. On a cold start the
    // frame that runs the loader can predate scene creation by a full second.
    if(direct)play();else frame=requestAnimationFrame(loop);
  }catch(err){close(false);throw err}
};
