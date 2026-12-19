/* Balance on the roof. The lobby and the close-up share the same platform. */
window.iskraYoga=function(T){
  const {sin,cos,min,max,hypot,PI,atan2,acos,abs,exp}=Math;
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  function ease(t){t=clamp(t);return t*t*(3-2*t)}
  let platform,studio,finish,seed=291;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function texture(w,h,draw){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;draw(c.getContext('2d'));
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }
  function mesh(parent,g,m,x,y,z){
    const o=new T.Mesh(g,m);
    o.position.set(x,y,z);parent.add(o);return o;
  }
  const lit=color=>new T.MeshStandardMaterial({color,roughness:.72});
  const plain=color=>new T.MeshBasicMaterial({color});
  function plane(parent,w,d,m,x,y,z){
    const o=mesh(parent,new T.PlaneGeometry(w,d),m,x,y,z);
    o.rotation.x=-PI/2;return o;
  }
  function bloom(parent,size,x,y,z,upright){
    const map=texture(96,96,g=>{
      const glow=g.createRadialGradient(48,48,1,48,48,48);
      for(const [p,a] of [[0,.81],[.22,.42],[.6,.12],[1,0]])glow.addColorStop(p,'rgba(255,168,75,'+a+')');
      g.fillStyle=glow;g.fillRect(0,0,96,96);
    });
    const m=new T.MeshBasicMaterial({map,transparent:true,blending:2,depthWrite:false,opacity:upright?.65:.9});
    const o=plane(parent,size,size,m,x,y,z);
    if(upright)o.rotation.x=0;
  }
  function build(){
    if(platform)return platform;
    const root=platform=new T.Group();
    root.name='Йога · Лунная дорожка';
    const brass=new T.MeshStandardMaterial({color:0xc38a61,metalness:.43,roughness:.37});
    const maple=lit(0xc78258),dark=lit(0x482c3d),silk=plain(0xffe6b1),rim=plain(0xffc478);
    mesh(root,new T.RoundedBoxGeometry(4,.07,2.6,3,.035),maple,0,.035,0);
    const wood=texture(1024,640,g=>{
      for(let j=0;j<10;j++){
        g.fillStyle='hsl(27 55% '+(57+random()*11)+'%)';g.fillRect(0,64*j,1024,64);
        g.fillStyle='#62243e80';g.fillRect(0,64*j,1024,1);
        for(let i=0;i<120;i++){
          const x=random()*1130-180,y=64*(j+random());
          g.fillStyle=i%2?'#75332a18':'#ffe6b31f';
          g.fillRect(x,y,random()*470,random()*1.7);
        }
      }
    });
    plane(root,3.94,2.54,new T.MeshLambertMaterial({map:wood}),0,.0705,0);
    const mat=texture(1024,512,g=>{
      const shade=g.createLinearGradient(0,0,0,512);
      shade.addColorStop(0,'#383358');shade.addColorStop(.64,'#56569f');shade.addColorStop(1,'#494788');
      g.fillStyle=shade;g.fillRect(0,0,1024,512);
      g.strokeStyle='#17113a33';
      for(let i=0;i<512;i+=4){g.beginPath();g.moveTo(0,i);g.lineTo(1024,i);g.stroke()}
      g.strokeStyle='#e7ae76';g.lineWidth=2;g.strokeRect(17,17,990,478);
      for(const x of [70,954]){
        g.save();g.translate(x,256);
        for(let i=0;i<8;i++){
          g.rotate(PI/4);g.beginPath();g.ellipse(0,19,6,19,0,0,2*PI);g.stroke();
        }
        g.restore();
      }
      g.strokeStyle='#f9c09f80';
      for(const r of [132,141,174]){
        g.beginPath();g.arc(512,256,r,0,2*PI);g.stroke();
      }
    });
    mesh(root,new T.RoundedBoxGeometry(2.81,.029,1.42,3,.014),lit(0x322951),0,.085,.12);
    plane(root,2.785,1.398,new T.MeshBasicMaterial({map:mat}),0,.100,.12);
    // A brass half arch, with a warm continuous strip recessed in its inner edge.
    for(const [r,thickness,m] of [[1.38,.029,brass],[1.35,.007,rim]]){
      mesh(root,new T.TorusGeometry(r,thickness,10,80,PI),m,0,.665,-.96);
      for(const side of [-1,1])mesh(root,new T.CylinderGeometry(thickness,thickness,.6,12),m,side*r,.37,-.96);
    }
    const paper=texture(128,256,g=>{
      const glow=g.createLinearGradient(0,0,0,256);
      for(const [a,c] of [[0,'#da7346'],[.24,'#ffe7ba'],[.5,'#fff7dd'],[.78,'#ffe2a8'],[1,'#db7746']])glow.addColorStop(a,c);
      g.fillStyle=glow;g.fillRect(0,0,128,256);
      g.fillStyle='#8434254a';for(let i=0;i<256;i+=12)g.fillRect(0,i,128,1.65);
      g.fillStyle='#b4613433';for(let i=0;i<128;i+=32)g.fillRect(i,0,1,256);
    });
    const lantern=new T.MeshBasicMaterial({map:paper});
    for(const s of [-1,1]){
      const x=s*1.52,z=s<0?-.44:-.21,h=s<0?.48:.31;
      mesh(root,new T.CylinderGeometry(.192,.203,.055,36),dark,x,.1,z);
      mesh(root,new T.CylinderGeometry(.166,.166,h,42),lantern,x,.13+h/2,z);
      for(const y of [.137,.13+h])mesh(root,new T.CylinderGeometry(.174,.174,.022,36),brass,x,y,z);
      mesh(root,new T.CylinderGeometry(.153,.153,.008,36),silk,x,.143+h,z);
      bloom(root,.89,x,.072,z,false);bloom(root,.78,x,.13+h/2,z+.18,true);
    }
    return root;
  }
  function room(){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.03,32);
    scene.background=new T.Color(0x272341);scene.add(build().clone());
    const key=new T.DirectionalLight(0xffe3c9,2.12),edge=new T.DirectionalLight(0xffb278,2.13);
    key.position.set(3,5,4);edge.position.set(-3,4,-4);
    scene.add(new T.HemisphereLight(0xffefff,0xe9c1cb,1.48),key,edge);
    const sky=texture(1536,768,g=>{
      const horizon=g.createLinearGradient(0,0,0,768);
      for(const [p,c] of [[0,'#1c2043'],[.3,'#424074'],[.56,'#ac7295'],[.68,'#ffb17a'],[1,'#364071']])horizon.addColorStop(p,c);
      g.fillStyle=horizon;g.fillRect(0,0,1536,768);
      for(let j=0;j<340;j++){
        g.fillStyle='rgba(255,252,238,'+(.24+.54*random())+')';
        const s=.45+random()*1.7;g.fillRect(random()*1536,random()*440,s,s);
      }
      for(let i=0;i<3;i++){
        for(let x=0;x<1536;){
          const w=17+random()*54,y=486+i*38+random()*85-(random()<.18?random()*108:0);
          g.fillStyle=['#7e526e','#503e65','#322c50'][i];g.fillRect(x,y,w,768-y);
          for(let a=5;a<w-2;a+=7)for(let b=y+6;b<712;b+=10){
            if(random()<.63)continue;
            g.fillStyle=random()>.5?'#ffcd8685':'#eec7e561';g.fillRect(x+a,b,3,4);
          }
          x+=w+2;
        }
      }
    });
    mesh(scene,new T.PlaneGeometry(19,9.5),new T.MeshBasicMaterial({map:sky}),0,2.05,-4.8);
    const floor=lit(0x43354f),frame=lit(0x251d31);
    plane(scene,19,11,floor,0,0,.52);
    for(let i=-5;i<=5;i++)mesh(scene,new T.BoxGeometry(.061,5,.075),frame,i*1.65+.825,2.5,-2.36);
    mesh(scene,new T.BoxGeometry(18,.24,.08),frame,0,.12,-2.36);
    const contact=texture(96,96,g=>{
      const fill=g.createRadialGradient(48,48,0,48,48,48);
      fill.addColorStop(0,'#150c24da');fill.addColorStop(.58,'#160d263f');fill.addColorStop(1,'#160d2600');
      g.fillStyle=fill;g.fillRect(0,0,96,96);
    });
    const shadow=(w,h)=>plane(scene,w,h,new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}),0,.102,0);
    const shade=shadow(1.55,1.05),feet=[0,1,2,3].map(()=>shadow(.32,.33));
    return {scene,camera,shade,feet};
  }
  function movement(hero,skin){
    const rig=hero.userData,b=rig.torso;
    const goal=new T.Vector3(),sole=goal.clone(),inv=b.quaternion.clone();
    const footPoint=new T.Vector3(),{shade,feet}=studio;
    // Solve the three linked segments in the plane through the hip and target ankle.
    // The front knees and rear hocks fold in opposite directions.
    function reach(i,x,y,z,toe){
      const leg=rig.legs[i],[hip,knee,shin,foot]=leg.joints;
      const [a,c,d]=leg.len,[u,v,w]=leg.rest,dir=i<2?1:-1;
      goal.set(x,y,z).sub(b.position).applyQuaternion(inv).divide(b.scale).sub(hip.position);
      const down=hypot(goal.x,goal.y),dist=max(.001,hypot(down,goal.z)),axis=atan2(goal.z,down);
      const angle=n=>acos(clamp(n,-1,1));
      const limit=angle((dist*dist+a*a-(c+d-.0001)**2)/(2*a*dist));
      const upper=axis+limit*Math.tanh((.46*(u-axis)-dir*.19)/max(.001,limit));
      const dy=down-a*cos(upper),dz=goal.z-a*sin(upper);
      const span=max(.001,hypot(dy,dz)),base=atan2(dz,dy);
      const mid=base+dir*angle((span*span+c*c-d*d)/(2*span*c));
      const low=base-dir*angle((span*span+d*d-c*c)/(2*span*d));
      hip.rotation.set(u-upper,0,atan2(goal.x,-goal.y),'ZXY');
      knee.rotation.x=v-mid-u+upper;
      shin.rotation.x=w-low-v+mid;
      foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).multiply(shin.quaternion).invert().multiply(inv);
      foot.rotateX(toe);
    }
    return function(time,index,amount,balance,fall){
      const bow=index===0?amount:0,wing=index===1?amount:0,raise=index===2?amount:0;
      const arch=raise*.89,breath=sin(time*2.35);
      const buckle=ease(fall/.53),tip=ease((fall-.18)/.55);
      const bounce=sin(PI*clamp((fall-.73)/.27));
      window.iskraInteriorKit.poseWalker(hero,time*.78,0,skin);
      hero.position.set(-.05-.12*tip,.101,.12);
      hero.rotation.set(0,1.04+.13*wing-.27*raise,1.16*tip-.13*bounce,'YXZ');
      b.position.set(-.043*balance,1.061+.009*breath-.29*bow-.13*wing+.54*sin(arch)-.39*buckle,
                     -.065*bow-.057*wing-.57*(1-cos(arch)));
      b.rotation.x=.44*bow+.10*wing-arch+.09*buckle;
      b.rotation.z=.035*wing+.18*balance+.023*sin(time*1.72)*amount;
      rig.head.rotation.x+=.1*bow-.15*wing+.64*raise-.34*buckle;
      rig.head.rotation.z-=.62*b.rotation.z+.51*tip;
      rig.head.rotation.y=rig.head.rotation.y*.47-.32+.15*wing+.065*breath;
      rig.tail.rotation.x+=.36*wing+.15*bow;
      rig.tail.rotation.y+=.19*sin(time*2.2)*amount+.65*balance;
      rig.bell.rotation.z-=b.rotation.z+.23*tip;
      rig.bell.rotation.x-=.8*b.rotation.x;
      for(const end of rig.ends)end.rotation.x-=b.rotation.x*.8;
      inv.copy(b.quaternion).invert();
      for(let i=0;i<4;i++){
        const s=(i%2)?1:-1,front=i<2,stretch=(i===1||i===2)?wing:0;
        const x=s*(.189+.05*bow+.084*stretch+.11*buckle+(front?.128*raise:0));
        const y=.176+stretch*(front?.54:.49)+(front?1.63*raise:0)+buckle*(s>0?.23:.03);
        const z=front?.497+.405*bow+.65*stretch+.176*raise+.32*buckle:
                      -.647-.73*stretch-.108*buckle;
        reach(i,x,y,z,(front?.52:-.56)*stretch+(front?.53*raise:0)+.33*buckle);
      }
      rig.iskraDancePosed=true;
      hero.updateMatrixWorld(true);
      // Roll onto the shoulder, then settle without burying a horn or hoof in the mat.
      if(tip){
        let bottom=b.localToWorld(sole.set(0,0,0)).y-.19;
        bottom=min(bottom,rig.head.localToWorld(sole.set(0,0,.03)).y-.163);
        for(const leg of rig.legs)bottom=min(bottom,leg.joints[3].localToWorld(sole.set(0,-.17,.055)).y-.022*tip);
        hero.position.y+=.101-bottom;
        hero.updateMatrixWorld(true);
      }
      b.localToWorld(sole.set(0,0,0));
      shade.position.set(sole.x,.101,sole.z);shade.rotation.z=hero.rotation.y-PI/2;
      shade.material.opacity=.8+.2*tip;
      for(let i=0;i<4;i++){
        rig.legs[i].joints[3].localToWorld(footPoint.set(0,-.17,.055));
        feet[i].position.set(footPoint.x,.102,footPoint.z);
        feet[i].material.opacity=clamp(1-5*(footPoint.y-.1));
      }
    };
  }
  function open({renderer,done,reduce=false,skin}){
    if(finish)return;
    const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
    const canvas=renderer.domElement,previous=canvas.parentElement,next=canvas.nextSibling;
    const oldRatio=renderer.getPixelRatio(),oldW=canvas.width/oldRatio,oldH=canvas.height/oldRatio;
    const kit=window.iskraInteriorKit,hero=kit.walker(),parent=hero.parent;
    const position=hero.position.clone(),rotation=hero.rotation.clone(),scale=hero.scale.clone();
    const visible=hero.visible,oldSkin=hero.userData.lastSkin||0;
    studio ||= room();
    const {scene,camera}=studio;
    scene.add(hero);hero.visible=true;hero.scale.setScalar(.59);
    const pose=movement(hero,skin??oldSkin);
    const dialog=document.createElement('dialog');
    dialog.id='yoga';dialog.setAttribute('aria-label','Йога с Искрой');
    dialog.innerHTML=`<style>
#yoga[open]{
  --x:max(18px,4vw,env(safe-area-inset-left),env(safe-area-inset-right));
  --top:max(14px,3.8vh,env(safe-area-inset-top));--bottom:max(15px,5vh,env(safe-area-inset-bottom));
  --gold:#ffe193;position:fixed;inset:0;margin:0;padding:0;width:100%;height:100%;
  max-width:none;max-height:none;overflow:hidden;border:0;background:#26253b;color:white;
  font:500 clamp(15px,1.4vw,20px)/1.35 Onest,Arial,sans-serif;touch-action:none;user-select:none;
  text-shadow:0 2px 6px #160e2b,0 1px 3px #160e2b
}
#yoga [hidden]{display:none!important}
#yoga canvas{display:block;width:100%;height:100%;position:static}
#yoga:before{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(#130f35a8,transparent 28%,transparent 66%,#140d2bed)}
#yoga header,#yoga footer{position:absolute;text-align:center;left:var(--x);right:var(--x)}
#yoga header{top:var(--top);pointer-events:none}
#yoga footer{bottom:var(--bottom)}
#yoga h2{color:white;font-size:clamp(29px,5.6vh,60px);font-weight:550;letter-spacing:-.04em;
  margin:0;padding:0;line-height:1.04}
#yoga .yCaption{letter-spacing:.07em;color:var(--gold);font-size:.83em;margin:0 0 .45em}
#yoga p{margin:0 auto .32em;max-width:38em;font:inherit;text-wrap:balance}
#yoga button{margin:0 .45em;padding:0 .26em;border:0;border-radius:0;color:inherit;box-shadow:none;
  font:inherit;text-shadow:inherit;cursor:pointer;background:none;min-height:44px;min-width:44px}
#yoga nav{position:absolute;right:var(--x);top:var(--top);display:flex}
#yoga nav button{margin:0;line-height:1;font-size:1.4em}
#yoga button:hover,#yoga button:active{color:var(--gold);filter:none}
#yoga button:focus-visible,#yoga .yRail:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
#yoga .yMain{color:var(--gold);font-weight:630;min-width:6em;font-size:1.15em;border-bottom:2px solid}
#yoga .yRail{position:absolute;height:clamp(115px,39vh,328px);width:64px;left:6.5%;
  top:50%;transform:translateY(-50%);cursor:ns-resize;touch-action:none}
#yoga .yRail+.yRail{left:auto;right:6.5%}
#yoga .yRail:before,#yoga .yTarget,#yoga .yThumb{position:absolute;left:50%;transform:translate(-50%,-50%);pointer-events:none}
#yoga .yRail:before{content:"";width:6px;border-radius:4px;background:#1a1539a1;
  box-shadow:0 0 0 1px #fff4;top:50%;height:100%}
#yoga .yTarget{width:24px;height:26%;top:20%;border-block:2px solid var(--gold);background:#ffbf495e}
#yoga .yRail.down .yTarget{top:80%}
#yoga .yThumb{width:40px;height:9px;top:50%;border-radius:8px;
  background:#fff;box-shadow:0 0 0 2px #45284866,0 2px 7px #140b3066}
#yoga .yRail.hit .yThumb{background:#ffda74;box-shadow:0 0 18px 4px #ffb53aca}
#yoga .yKey{position:absolute;left:0;width:100%;bottom:calc(100% + 6px);
  text-align:center;font-size:1.42em;font-weight:650;color:var(--gold)}
#yoga .down .yKey{top:calc(100% + 6px);bottom:auto}
#yoga .yGauge{margin:.75em auto 0;height:4px;background:#fff3;width:min(300px,62vw)}
#yoga .yGauge b{display:block;height:100%;transform-origin:left;background:var(--gold)}
#yoga .yGauge.danger b{background:#ff977c}
@media(max-width:680px){
 #yoga .yRail{left:1%}#yoga .yRail+.yRail{right:1%}
 #yoga header{top:calc(var(--top) + 32px)}
 #yoga h2{font-size:clamp(25px,7vw,34px)}
 #yoga nav{right:8px;top:6px}
}
@media(max-height:490px){
 #yoga[open]{font-size:14px;--top:8px;--bottom:10px}
 #yoga header{top:var(--top)}#yoga .yCaption{display:none}
 #yoga h2{font-size:23px}
 #yoga .yRail{left:4%}#yoga .yRail+.yRail{right:4%}
 #yoga p{margin-bottom:0}
}
</style>
<header><div class="yCaption">Йога с Искрой</div><h2></h2></header>
<div class="yHands"></div>
<footer><p role="status"></p><div class="yGauge"><b></b></div>
<button class="yMain"></button><button class="yAgain">Повторить</button></footer>
<nav><button aria-label="Пауза">Ⅱ</button><button aria-label="Выйти">×</button></nav>`;
    const find=s=>dialog.querySelector(s),title=find('h2'),message=find('p');
    const start=find('.yMain'),again=find('.yAgain'),[pause,exit]=dialog.querySelectorAll('nav button');
    const hands=find('.yHands'),gauge=find('.yGauge'),progress=find('.yGauge b');
    const events=new AbortController();
    const on=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:events.signal});
    const held=new Set(),poses=['Поклон','Ласточка','Свеча'];
    let phase,index=0,frame,last=0,time=0,age,success=false,started=false;
    let amount=0,balance=0,hold=0,danger=0,elapsed=0,fall=0;
    const controls=[0,1].map(i=>{
      const rail=document.createElement('div');
      rail.className='yRail';rail.setAttribute('role','slider');rail.setAttribute('aria-orientation','vertical');
      rail.tabIndex=0;
      rail.innerHTML='<span class="yKey"></span><span class="yTarget"></span><span class="yThumb"></span>';
      hands.append(rail);
      const thumb=rail.lastChild;
      const control={rail,thumb,i,value:0,sign:1,id:null,keys:i?['ArrowUp','ArrowDown']:['KeyW','KeyS']};
      function slide(e){
        if(control.id!==e.pointerId||phase!=='play')return;
        const r=rail.getBoundingClientRect();
        control.value=clamp(1-2*(e.clientY-r.top)/r.height,-1,1);
      }
      on(rail,'pointerdown',e=>{
        if(phase!=='play'||control.id!==null)return;
        rail.setPointerCapture(e.pointerId);control.id=e.pointerId;started=true;slide(e);
      });
      on(rail,'pointermove',slide);
      on(rail,'lostpointercapture',e=>{if(control.id===e.pointerId)control.id=null});
      return control;
    });
    function notice(text){if(message.textContent!==text)message.textContent=text}
    function enter(next){
      phase=dialog.dataset.phase=next;age=0;
      dialog.dataset.pose=index+1;
      const live=phase==='play'||phase==='release';
      hands.hidden=!live;pause.hidden=!live;gauge.hidden=phase!=='play';
      start.hidden=live||phase==='fall';again.hidden=phase!=='won';
      if(phase==='play'){
        title.textContent=poses[index];
        for(const c of controls){
          c.sign=index===c.i+1?-1:1;
          const down=c.sign<0;
          c.rail.classList.toggle('down',down);
          c.rail.firstChild.textContent=touch||c.i?(down?'↓':'↑'):(down?'S':'W');
          c.rail.setAttribute('aria-label',(c.i?'Правая':'Левая')+' шкала, тяни '+(down?'вниз':'вверх'));
        }
        notice(instruction());
      }else if(phase==='release'){
        notice(touch?'Отпусти пальцы':'Отпусти обе клавиши');
      }else if(phase==='fall'){
        title.textContent='Ой!';notice('');
      }else{
        const text={
          intro:['Равновесие',touch?'Двумя пальцами веди ползунки в золотые зоны и удерживай их там.':
            'Зажми W и ↑ вместе. Удерживай их, пока Искра не примет позу.','Начать'],
          pause:['Пауза','Продолжим с этой позы?','Продолжить'],
          lost:['Потеря равновесия',touch?'Одновременно удерживай оба ползунка в золотых зонах.':
            'Держи обе подсвеченные клавиши одновременно.','Повторить'],
          won:['Идеальный баланс','Искра удержала все три позы.','Готово']
        }[phase];
        title.textContent=text[0];notice(text[1]);start.textContent=text[2];
      }
      (start.hidden?dialog:start).focus({preventScroll:true});
    }
    function instruction(){
      if(touch)return 'Веди оба ползунка в золотые зоны';
      return 'Держи '+controls[0].rail.firstChild.textContent+' и '+controls[1].rail.firstChild.textContent+' одновременно';
    }
    function release(){
      held.clear();for(const c of controls)c.id=null;
    }
    function begin(){
      release();started=false;danger=elapsed=hold=fall=0;
      for(const c of controls)c.value=0;
      progress.style.transform='scaleX(0)';enter('play');
    }
    function toggle(){
      if(phase==='pause'){begin();return}
      if(phase==='play'||phase==='release'){
        release();enter('pause');
      }
    }
    function command(){
      if(phase==='won')finish();
      else if(phase==='pause')toggle();
      else if(phase==='intro'||phase==='lost'){index=0;begin()}
    }
    function key(e){
      if(e.ctrlKey||e.altKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      if(e.code==='Escape'){e.preventDefault();if(!e.repeat)finish();return}
      if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)toggle();return}
      if((e.code==='Enter'||e.code==='Space')&&e.target.tagName!=='BUTTON'){
        e.preventDefault();if(!e.repeat)command();return;
      }
      if(!controls.some(c=>c.keys.includes(e.code)))return;
      e.preventDefault();
      if(phase==='play'&&!e.repeat){held.add(e.code);started=true}
    }
    function play(dt){
      let both=true,wrong=false,diff=0,active=false,total=0;
      for(const c of controls){
        const direction=Number(held.has(c.keys[0]))-Number(held.has(c.keys[1]));
        const pressed=c.id!==null||!!direction;
        if(c.id===null)c.value+=clamp(direction*.6-c.value,-dt*1.72,dt*1.72);
        const good=pressed&&abs(c.value-c.sign*.6)<.26;
        active||=pressed;both&&=good;wrong||=pressed&&c.value*c.sign<-.15;
        if(!good)diff+=(c.i?1:-1)*abs(c.sign*.6-c.value);
        total+=clamp(c.value*c.sign/.6);
        c.thumb.style.top=(50-50*c.value)+'%';
        c.rail.setAttribute('aria-valuenow',Math.round(50+50*c.value));
        c.rail.classList.toggle('hit',good);
      }
      amount+=((phase==='release'?(active?1:0):total*.5)-amount)*(1-exp(-4.3*dt));
      balance+=(diff-balance)*(1-exp(-5*dt));
      if(phase==='release'){
        if(!active&&age>.65&&amount<.1){
          if(index===2){success=true;enter('won')}
          else{index++;begin()}
        }
        return;
      }
      if(!started)return;
      elapsed+=dt;
      hold=both?hold+dt:max(0,hold-1.6*dt);
      danger=clamp(danger+dt*(both?-1.35:wrong?.72:index===0?.175:.275));
      const warning=!both&&danger>.25;
      notice(both?'Замри…':warning?'Лови равновесие! '+instruction():instruction());
      gauge.classList.toggle('danger',warning);
      progress.style.transform='scaleX('+clamp(warning?1-danger:hold/1.82)+')';
      if(hold>=1.82)enter('release');
      else if(danger>=1||elapsed>13){release();enter('fall')}
    }
    function fit(){
      const w=dialog.clientWidth,h=dialog.clientHeight;
      if(!w||!h)return;
      renderer.setPixelRatio(min(devicePixelRatio,1.8,Math.sqrt(2200000/(w*h))));
      renderer.setSize(w,h,false);camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    function loop(now){
      const dt=last?clamp((now-last)/1000,0,.058):0;last=now;
      if(!document.hidden&&phase!=='pause'){
        time+=dt;age+=dt;
        if(phase==='play'||phase==='release')play(dt);
        if(phase==='fall'){
          fall=reduce?1:clamp(age/1.04);
          balance*=exp(-4*dt);amount*=exp(-7*dt);
          if(age>1.3)enter('lost');
        }
        if(phase==='won')amount=max(0,amount-.85*dt);
        const beat=reduce?0:time,tip=balance*(reduce?.42:1)+(!reduce&&phase==='play'?danger*sin(beat*11)*.85:0);
        pose(beat,index,amount,tip,fall);
        const distance=max(4,3.57/camera.aspect);
        camera.position.set(.13*sin(beat*.41),1.18+distance*.073,distance);
        camera.lookAt(0,.84+.17*amount*(index===2?1:0)-.16*fall,0);
      }
      renderer.render(scene,camera);
      frame=requestAnimationFrame(loop);
    }
    finish=()=>{
      if(!finish)return;
      finish=null;events.abort();cancelAnimationFrame(frame);
      hero.removeFromParent();if(parent)parent.add(hero);
      hero.position.copy(position);hero.rotation.copy(rotation);hero.scale.copy(scale);hero.visible=visible;
      hero.userData.torso.position.set(0,1.09,0);kit.poseWalker(hero,0,0,oldSkin);
      if(previous)previous.insertBefore(canvas,next?.parentElement===previous?next:null);
      else canvas.remove();
      renderer.setPixelRatio(oldRatio);renderer.setSize(oldW,oldH,false);
      dialog.close();dialog.remove();done(success);
    };
    on(start,'click',command);on(again,'click',()=>{index=0;begin()});
    on(exit,'click',finish);on(pause,'click',toggle);
    on(dialog,'cancel',e=>{e.preventDefault();finish()});
    on(window,'keydown',key);on(window,'keyup',e=>{e.stopImmediatePropagation();held.delete(e.code)});
    on(window,'resize',fit);
    const suspend=()=>{if(phase==='play'||phase==='release')toggle()};
    on(window,'blur',e=>{if(e.target===window)suspend()});
    on(document,'visibilitychange',()=>{last=0;if(document.hidden)suspend()});
    on(canvas,'webglcontextlost',finish);
    dialog.prepend(canvas);document.body.append(dialog);dialog.showModal();fit();enter('intro');
    frame=requestAnimationFrame(loop);
  }
  function dispose(){
    finish?.();
    const resources=new Set();
    (studio?.scene||platform)?.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
    });
    resources.forEach(o=>o.dispose());
    platform?.removeFromParent();platform=studio=null;
  }
  return {build,open,dispose};
};
