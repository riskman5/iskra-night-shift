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
#promenade[open]{--edge:max(16px,env(safe-area-inset-left));--top:max(14px,env(safe-area-inset-top));--foot:max(20px,env(safe-area-inset-bottom));display:block;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;padding:0;margin:0;border:0;background:#101726;color:white;font:600 16px/1.26 Onest,Arial,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
#promenade [hidden]{display:none!important}
#promenade canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab}
#promenade canvas:active{cursor:grabbing}
#promenade button{color:white;background:#101729da;border:1px solid #ffffff40;font:inherit;cursor:pointer;min-height:44px;padding:10px 15px;border-radius:14px;box-shadow:0 4px 16px #02061b33}
#promenade button:focus-visible{outline:3px solid white;outline-offset:3px}
#promenade button:hover{border-color:white}
#promenade .pNav,#promenade .pExit{position:absolute;top:var(--top)}
#promenade .pNav{left:var(--edge);max-width:calc(100% - 96px)}
#promenade .pNav:after{content:"";border:solid #ffd854;border-width:0 2px 2px 0;display:inline-block;width:7px;height:7px;transform:translateY(-3px) rotate(45deg);margin-left:14px}
#promenade .pExit{width:45px;padding:0;right:max(15px,env(safe-area-inset-right));font-size:23px}
#promenade .pPin{position:absolute;transform:translate(-50%,-100%);background:#151720ed;white-space:nowrap;border-radius:24px;font-size:15px;pointer-events:auto}
#promenade .pPin:after{content:"";position:absolute;bottom:-8px;left:calc(50% - 7px);width:0;height:0;border:7px solid transparent;border-top:8px solid #ffdc52;border-bottom:0}
#promenade .pAction,#promenade .pPrimary{background:#ffda50;color:#241907;border-color:#ffe586}
#promenade .pAction{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:var(--foot);min-height:53px;max-width:56vw}
#promenade .pHelp{position:absolute;text-shadow:0 1px 5px #010924,0 1px 2px #010924;left:var(--edge);bottom:var(--foot);font-size:14px;pointer-events:none}
#promenade .pStick{position:absolute;left:calc(var(--edge) + 10px);bottom:var(--foot);height:108px;width:108px;border:2px solid #ffffff69;background:#0d162d5e;border-radius:50%;box-shadow:inset 0 2px 12px #0809152e}
#promenade .pStick b{pointer-events:none;position:absolute;left:calc(50% - 22px);top:calc(50% - 22px);width:44px;height:44px;border-radius:50%;background:#ffffffe0;box-shadow:0 3px 12px #0005}
#promenade .pChoices{position:absolute;top:calc(var(--top) + 52px);left:var(--edge);max-width:calc(100% - 36px);max-height:calc(100% - 95px);overflow:auto;display:grid;gap:7px;background:#0f1729ed;border-radius:17px;padding:9px}
#promenade .pChoices button{text-align:left;min-width:215px}
#promenade .pTalk{position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#071127eb 38%);padding:75px var(--edge) var(--foot);text-align:center}
#promenade .pTalk b{color:#ffdc67}
#promenade .pTalk p{margin:8px auto 16px;max-width:550px;text-wrap:balance;font-size:clamp(16px,2.4vh,24px)}
#promenade .pTalk button{display:inline-block;margin:3px}
@media(max-width:680px),(max-height:510px){#promenade[open]{font-size:14px}#promenade .pPin{font-size:13px;padding:8px 11px}#promenade .pHelp{display:none}#promenade .pTalk{padding-top:40px}}
</style>
<nav><button class="pNav" aria-expanded="false"></button><button class="pExit" aria-label="Вернуться">×</button></nav>
<button class="pPin" hidden></button><span class="pHelp">WASD · Идти　 Мышь · Осмотреться　 E · Действие</span>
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
    const pavel=garage?null:kit.playerPavel(scene);
    world={T,scene,renderer,camera,hero,pavel,court:layout.court,tick:t=>layout.tick(t,player,false)};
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
    menu.hidden=mode!=='menu';nav.setAttribute('aria-expanded',String(!menu.hidden));
    talk.hidden=mode!=='talk';nav.hidden=!walk&&menu.hidden;exit.hidden=mode==='boarding';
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
    (garage?window.iskraDrift:window.iskraGarden).open({sound:opts.sound,skin:opts.skin,floor,direct,world:garage?null:world,close:done});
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
  function choices(lift=false){
    setMode('menu');menu.replaceChildren();
    function item(label,fn){
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.append(b);
    }
    if(lift){
      ['−2  ·  Подкова','−3  ·  Змейка','−4  ·  Шпильки'].forEach((label,i)=>{
        if(i!==level)item(label,()=>{if(sound())window.iskraBridge.effect('arrival');changeFloor(i)});
      });
      item('Вернуться в офис',close);
    }else{
      for(const s of layout.spots){
        if(s.id==='east')continue;
        const names={car:'К машине',coach:'К Никите',lift:'К лифту',court:'К корту',exit:'К входу в офис',tree:'К ёлке',bench:'В беседку'};
        item(names[s.id]||s.label,()=>go(s));
      }
    }
    item('Назад',()=>setMode('walk'));menu.firstChild.focus();
  }
  function use(spot){
    if(!spot||mode!=='walk')return;
    if(dist(player,spot)>spot.r){go(spot);return}
    if(spot.id==='exit')return close();
    if(spot.id==='lift')return choices(true);
    if(spot.id==='coach'){
      speaker=spot;setMode('talk');
      talk.querySelector('p').textContent=spot.lines.join(' ');
      talk.querySelector('button').focus();return;
    }
    if(reduce){play();return}
    setMode('boarding');arriving=time;
  }
  function dismiss(){
    if(mode==='walk')close();else if(mode!=='boarding')setMode('walk');
  }
  nav.onclick=()=>menu.hidden?choices():setMode('walk');exit.onclick=dismiss;
  action.onclick=()=>use(near||target);pin.onclick=()=>use(near||target);
  find('.pPrimary').onclick=()=>go(layout.spots[0]);find('.pBack').onclick=()=>setMode('walk');
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  listen(window,'keydown',e=>{
    if(mode==='game')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();if(!e.repeat)dismiss();return}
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
    const speed=(key('ShiftLeft','ShiftRight')?5.8:walking.length?4.7:3.85)/max(1,hypot(x,z));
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
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function prompt(){
    if(mode!=='walk')return;
    near=null;
    for(const s of layout.spots)if(dist(player,s)<s.r&&(!near||dist(player,s)<dist(player,near)))near=s;
    let s=near||target;
    const label=near?s.label:garage?(s.id==='car'?'К машине':s.id==='lift'?'К лифту':'К Никите'):s.id==='exit'?'В офис':s.id==='court'||s.id==='east'?'К корту':s.label;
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
    step(dt);view(dt);prompt();
    renderer.render(scene,camera);
    if(mode==='boarding'&&time-arriving>.45){play();return}
    frame=requestAnimationFrame(loop);
  }
  const watch=new ResizeObserver(fit);watch.observe(panel);
  function fallback(){
    close();
    window.iskraFloors.activity(garage?'race':'padel',opts.sound,opts.skin,floor,true);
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
