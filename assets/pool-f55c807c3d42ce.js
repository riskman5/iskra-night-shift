// Twenty-five metre pool. One unit = one metre. Water occupies y = 0.
window.iskraPool=(()=>{
  let leave;
  function open({done,reduce=false,sound=false,skin=0}){
    if(leave)leave(false);
    const kit=window.iskraInteriorKit,T=kit.T;
    const {sin,cos,PI,max,min,hypot,exp,atan2,abs}=Math,tau=PI*2;
    const clamp=(n,lo,hi)=>min(max(n,lo),hi),delta=a=>atan2(sin(a),cos(a));
    const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
    let quality;
    try{quality=localStorage.getItem('iskra.visual.1')}catch{}
    const eco=quality==='0',cinema=quality==='2';
    const panel=document.createElement('dialog');
    panel.id='pool';panel.setAttribute('aria-label','Бассейн');
    panel.innerHTML=`
<style>
#pool[open]{display:block;position:fixed;inset:0;max-width:none;max-height:none;width:100%;height:100%;
 padding:0;margin:0;border:0;overflow:hidden;background:#151e37;color:white;outline:none;
 font:530 clamp(15px,1.3vw,20px)/1.32 Onest,Arial,sans-serif;user-select:none;touch-action:none;
 --x:max(clamp(16px,2.4vw,36px),env(safe-area-inset-left));
 --y:max(15px,env(safe-area-inset-top));--b:max(20px,env(safe-area-inset-bottom))}
#pool [hidden]{display:none!important}
#pool canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
#pool canvas:active{cursor:grabbing}
#pool nav{position:absolute;inset:0;pointer-events:none;color:white;text-shadow:0 1px 5px #071125,0 1px 12px #041430;
 background:linear-gradient(#071226de,#07122695 calc(var(--y) + 30px),transparent calc(var(--y) + 80px),transparent 80%,#091835ad)}
#pool button{font:inherit;text-shadow:inherit;pointer-events:auto;color:white;cursor:pointer;min-width:44px;min-height:44px;
 display:inline-grid;place-items:center;position:absolute;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
#pool button:focus-visible{outline:2px solid #ffda4a;outline-offset:3px}
#pool .swimPause{right:calc(max(var(--x),env(safe-area-inset-right)) + 48px);top:var(--y)}
#pool .swimPause:before{content:'';height:15px;width:6px;border-inline:3px solid;filter:drop-shadow(0 1px 3px #071125)}
#pool .swimExit{right:max(var(--x),env(safe-area-inset-right));top:var(--y);font-size:30px}
#pool .swimScore{position:absolute;top:calc(var(--y) + 10px);left:var(--x);font-weight:680;letter-spacing:-.02em}
#pool .swimTip{max-width:calc(100% - 145px);position:absolute;bottom:var(--b);left:var(--x);font-size:clamp(14px,1.09vw,17px)}
#pool .swimStick{border:1px solid #fffd;border-radius:50%;width:108px;height:108px;pointer-events:auto;
 position:absolute;bottom:var(--b);left:var(--x);box-shadow:0 1px 4px #0719355e,inset 0 0 16px #0e23305b}
#pool .swimStick i{position:absolute;inset:32px;border-radius:50%;background:#ffdf5947;border:2px solid #ffe377}
#pool .swimPin{font-weight:640;transform:translate(-50%,-100%);white-space:nowrap;letter-spacing:-.015em;
 background:radial-gradient(ellipse,#061b3882,transparent 70%);padding:0 12px .24em}
#pool .swimPin:after{content:'';position:absolute;bottom:.11em;border:solid #ffe369;border-width:0 2px 2px 0;
 width:.49em;height:.49em;transform:rotate(45deg);filter:drop-shadow(0 1px 1px #041027)}
#pool .swimAct{right:var(--x);bottom:var(--b);color:#ffe36b;font-size:1.04em;font-weight:650;border-bottom:1px solid}
#pool .swimResult{position:absolute;inset:auto 0 0;text-align:center;padding:11vh 16px max(6vh,var(--b));
 background:linear-gradient(transparent,#07132ccf 42%,#071228f5)}
#pool .swimResult strong{display:block;font-size:clamp(29px,4vw,54px);letter-spacing:-.04em;line-height:1.1;margin-bottom:24px}
#pool .swimResult small{display:block;font-weight:600;color:#ffe36b;margin:-12px 0 18px;font-size:1em}
#pool .swimResult button{position:relative;padding:.6em 1em;margin:0 4px}
#pool .swimResult .primary{background:#ffdb46;border-radius:.72em;color:#151c30;text-shadow:none;font-weight:710}
#pool .swimPace,#pool .swimSplit{left:var(--x);top:calc(var(--y) + 34px);font-size:.94em;color:#a1fff0;
 font-weight:660;letter-spacing:-.015em;text-shadow:0 1px 3px #042033,0 1px 7px #032041}
#pool .swimPace,#pool .swimAgain{color:#a1fff0;display:flex;gap:8px}
#pool .swimPace:before,#pool .swimAgain:before{content:'';width:10px;height:10px;border:2px solid currentColor;
 transform:rotate(45deg);display:inline-block}
#pool .swimPace[aria-pressed=true]:before{background:currentColor;box-shadow:0 0 9px #5fffd3}
#pool .swimResult .swimAgain{margin:0 auto 5px;justify-content:center;align-items:center}
#pool .swimSplit{position:absolute;top:calc(var(--y) + 31px);color:white;font-variant-numeric:tabular-nums}
#pool .swimMarker{position:absolute;left:-5px;top:-5px;width:10px;height:10px;box-sizing:border-box;
 background:#a1fff0;border:1px solid #084252;box-shadow:0 0 0 2px #08233899,0 0 9px #45ffe2}
#pool .swimSplit[hidden]+.swimMarker{display:none}
#pool .swimResult .swimDelta{display:block;margin:-7px 0 5px;color:#a1fff0;font-weight:660}
@media(max-height:420px){
 #pool .swimResult{padding:8vh 8px var(--b)}
 #pool .swimResult strong{font-size:26px;margin-bottom:16px}
 #pool .swimResult small{margin:-8px 0 11px}
}
</style>
<canvas></canvas><nav><span class="swimScore"></span>
<button class="swimPause" aria-label="Пауза" title="Пауза (P)" aria-keyshortcuts="P"></button>
<button class="swimExit" aria-label="Выйти из бассейна">×</button>
<div class="swimTip">WASD · движение　 Shift · быстрее　 Мышь · обзор</div>
<div class="swimStick"><i></i></div><button class="swimPin"></button><button class="swimAct"></button>
<button class="swimPace" hidden aria-keyshortcuts="R" aria-pressed="false"></button>
<span class="swimSplit" hidden></span><i class="swimMarker" aria-hidden="true" hidden></i>
<div class="swimResult" hidden><strong></strong><small hidden></small>
<span class="swimDelta" hidden></span>
<button class="swimAgain" hidden aria-keyshortcuts="R">Обогнать тень</button>
<button class="primary">Ещё заплыв</button><button>Выйти</button></div>
</nav>`;
    const el=s=>panel.querySelector(s),canvas=el('canvas'),score=el('.swimScore'),tip=el('.swimTip'),
      stick=el('.swimStick'),pin=el('.swimPin'),act=el('.swimAct'),result=el('.swimResult');
    const pauseButton=el('.swimPause'),proceed=el('.primary'),record=el('.swimResult small');
    const paceButton=el('.swimPace'),rematch=el('.swimAgain'),split=el('.swimSplit'),verdict=el('.swimDelta');
    const marker=el('.swimMarker');
    const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    document.body.append(panel);panel.showModal();panel.focus({preventScroll:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.04,110),mirror=new T.PerspectiveCamera();
    const reflection=new T.WebGLRenderTarget(640,384);
    const hero=kit.walker(),parent=hero.parent,original={
      position:hero.position.clone(),rotation:hero.rotation.clone(),scale:hero.scale.clone(),visible:hero.visible
    };
    hero.visible=true;hero.scale.setScalar(.54);scene.add(hero);
    let seed=1674;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function map(w,h,draw){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      draw(c.getContext('2d'),w,h);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
      return tex;
    }
    function basic(color){return new T.MeshBasicMaterial({color})}
    function ceramic(color,roughness=.54,metalness=.02){
      return new T.MeshStandardMaterial({color,roughness,metalness});
    }
    function piece(geometry,material,x,y,z,rx=0,ry=0,rz=0){
      const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);scene.add(o);return o;
    }
    const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12);
    const groups=new Map(),tmp=new T.Object3D();
    function stamp(geo,m,x,y,z,w,h,d){
      tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix();
      if(!groups.has(m))groups.set(m,new Map());
      const set=groups.get(m);if(!set.has(geo))set.set(geo,[]);
      set.get(geo).push(tmp.matrix.clone());
    }
    function bar(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      tmp.rotation.set(rx,ry,rz);stamp(box,m,x,y,z,w,h,d);
    }
    function rod(m,a,b,r){
      const [x,y,z]=a,[X,Y,Z]=b,len=hypot(X-x,Y-y,Z-z);
      tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(X-x,Y-y,Z-z).normalize());
      stamp(cylinder,m,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,len,r);
    }
    function bake(){
      for(const [m,meshes] of groups)for(const [geo,list] of meshes){
        const o=new T.InstancedMesh(geo,m,list.length);
        list.forEach((v,i)=>o.setMatrixAt(i,v));scene.add(o);
      }
      groups.clear();
    }
    scene.background=new T.Color(0x756fa7);
    scene.add(new T.HemisphereLight(0xfff7f0,0x91befc,1.62));
    const key=new T.DirectionalLight(0xffecdb,1.72),fill=new T.DirectionalLight(0x97d4ff,.92);
    key.position.set(-5,8,2);fill.position.set(6,4,-5);scene.add(key,fill);

    // Only the sky is painted. The same city is visible in the glass and the water.
    const traffic=window.iskraDistrict(T,scene,2);
    const skyline=map(eco?512:1024,eco?256:512,(c,w,h)=>{
      c.scale(w/2048,h/1024);w=2048;h=1024;
      const sky=c.createLinearGradient(0,0,0,h);
      for(const [t,col] of [[0,'#10173b'],[.32,'#35488a'],[.51,'#9985bd'],[.62,'#ffb48e'],[1,'#24395b']])sky.addColorStop(t,col);
      c.fillStyle=sky;c.fillRect(0,0,w,h);
      for(let i=0;i<500;i++){c.fillStyle='#fffd';c.fillRect(rand()*w,rand()*h*.56,1+rand()*2,1.5)}
    });
    piece(new T.CylinderGeometry(82,82,96,56,1,true),new T.MeshBasicMaterial({
      map:skyline,side:T.DoubleSide}),0,2.3,0);
    const oak=ceramic(0xc18962),dark=ceramic(0x233248),frame=ceramic(0x40516a,.36,.25);
    const white=ceramic(0xebf1f6),navy=ceramic(0x134786),red=ceramic(0xf44523);
    const steel=ceramic(0xa6cceb,.2,.39),light=basic(0xfff7d8),blueLight=basic(0x96edff);
    const decking=new T.ShaderMaterial({
      uniforms:{stone:{value:null}},
      vertexShader:`varying vec3 p;
        void main(){p=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec3 p;
        uniform sampler2D stone;
        void main(){
          // Stationary samples at two scales give the stone mineral flecks and wet patches.
          vec3 grain=texture2D(stone,p.zx*3.7).rgb-.5;
          vec3 polish=texture2D(stone,p.xz*.81).rgb-.5;
          vec2 uv=p.xz*1.6;
          vec2 px=max(vec2(.0005),fwidth(p.xz));
          vec2 q=abs(p.xz),edge=q-vec2(6.25,12.5);
          float rim=max(edge.x,edge.y);
          vec2 d=.5-abs(fract(uv)-.5);
          vec2 aa=.8*px;
          vec2 seam=smoothstep(.009-aa,.009+aa,d);
          float face=min(seam.x,seam.y);
          vec2 bevel=seam-smoothstep(.022-aa,.022+aa,d);
          vec2 id=fract(floor(uv)*vec2(.1031,.1437));
          float v=fract(17.37*dot(id,id.yx+2.1));
          vec3 tile=mix(vec3(.345,.397,.461),vec3(.522,.579,.602),.16+.68*v);
          tile+=.046*grain.r+.034*polish.g+.038*grain.b;
          tile*=.66+.34*face+.18*dot(bevel,sign(.5-fract(uv)));
          tile*=.84+.16*smoothstep(.0,.42,rim);
          tile*=1.-.21*exp(-abs(q.x-9.25));
          tile*=.90+.10*cos(p.z*1.62);
          vec2 lounge=(q-vec2(8.8,0.))*vec2(1.69,1.);
          lounge.y=.75*min(q.y,min(abs(q.y-5.7),abs(q.y-12.5)));
          vec2 block=vec2(2.4*(mod(p.x+1.25,2.5)-1.25),2.5*(p.z+12.94));
          tile*=1.-.55*exp(-dot(lounge,lounge))-.58*exp(-dot(block,block))*step(q.x,5.6);
          tile*=1.-.24*exp(-4.*abs(q.y-16.5));
          vec3 ray=reflect(normalize(p-cameraPosition),vec3(0.,1.,0.));
          float band=abs(p.x+ray.x*5./max(.1,ray.y));
          float spec=min(abs(band-4.),min(abs(band-1.9),abs(band-7.2)));
          float gleam=exp(-spec*1.85);
          tile+=vec3(.17,.15,.13)*gleam*face*(1.+.48*polish.r+.32*grain.g);
          tile+=vec3(.06,.12,.19)*exp(-abs(rim-.15)*3.);
          // Flush steel grille with a glazed mosaic border. Fade slats to their
          // average colour when their spacing falls below a screen pixel.
          bool side=edge.x>edge.y;
          float w=side?px.x:px.y;
          if(abs(rim-.366)<.19+w){
            float axis=(side?p.z:p.x)*12.5;
            float pitch=(side?px.y:px.x)*12.5;
            float fog=smoothstep(.34,.92,pitch);
            float a=abs(fract(axis+.5)-.5);
            float rib=mix(1.-smoothstep(.24-.5*pitch,.24+.5*pitch,a),.48,fog);
            vec3 metal=mix(vec3(.025,.051,.089),vec3(.39,.52,.65)+.28*gleam,rib);
            metal+=.18*smoothstep(.046,.07,abs(rim-.27));
            float coverage=1.-smoothstep(.08-.5*w,.08+.5*w,abs(rim-.27));
            tile=mix(tile,metal,coverage);
            vec2 uv2=vec2(axis,(rim-.37)*12.5);
            vec2 joint=abs(fract(uv2)-.5);
            float shade=fract(dot(floor(uv2),vec2(.618,.371)));
            float enamel=1.-smoothstep(.39,.5,max(joint.x,joint.y));
            vec3 glass=mix(vec3(.014,.065,.145),vec3(.025,.305,.435),shade);
            glass=mix(vec3(.30,.40,.48),glass,enamel);
            glass=mix(glass,vec3(.08,.23,.34),max(fog,smoothstep(.024,.065,w)));
            glass+=vec3(.09,.13,.18)*gleam;
            tile=mix(tile,glass,1.-smoothstep(.08-.5*w,.08+.5*w,abs(rim-.45)));
          }
          gl_FragColor=vec4(tile,1.);
          #include <colorspace_fragment>
        }`
    });
    const roofHeight=x=>7.42-.0197*x*x;
    // The thin drain and luminous lip separate water from dry stone.
    for(const s of [-1,1]){
      bar(decking,8.25*s,-.035,0,4,.27,25);
      bar(decking,0,-.035,15*s,20.5,.27,5);
      bar(white,6.32*s,.073,0,.15,.096,25.15);
      bar(white,0,.073,12.58*s,12.72,.096,.16);
      bar(blueLight,6.24*s,.043,0,.014,.026,25);
      bar(blueLight,0,.043,12.49*s,12.5,.026,.015);
      // Floor to ceiling glazing, handrails and skirting.
      for(let i=-6;i<=6;i++){
        bar(frame,9.76*s,2.85,i*2.83,.15,5.7,.1);
        bar(oak,9.66*s,2.8,i*2.83,.09,5.6,.074);
      }
      for(let i=-4;i<=4;i++){
        const x=i*2.4,top=roofHeight(x)-.19;
        bar(frame,x,(top+.1)/2,16.98*s,.104,top-.1,.12);
      }
      for(const y of [.15,1.01,4.14]){
        const a=y<.2?.3:.06;
        bar(frame,9.7*s,y,0,.11,a,34.2);bar(frame,0,y,16.97*s,19.5,a,.11);
      }
      bar(frame,9.565*s,.146,0,.2,.106,33.96);
      bar(frame,0,.146,16.88*s,19.4,.106,.166);
      bar(light,9.48*s,.16,0,.04,.055,33.96);
      bar(light,0,.16,16.8*s,19.43,.055,.04);
      bar(oak,9.69*s,5.5,0,.44,.53,34);
    }
    // Laminated timber arches, split skylight and continuous light rails.
    for(let i=-10;i<10;i++){
      const x=i+.5,tilt=Math.atan(-.0394*x);
      if(abs(x)>1.5){
        bar(dark,x,roofHeight(x)+.16,0,1.12,.14,34.4,0,0,tilt);
        for(let j=-1;j<=1;j++){
          const a=x+j*.33;
          bar(oak,a,roofHeight(a)+.045,0,.258,.115,34.25,0,0,tilt);
        }
      }
      for(let j=-3;j<=3;j++)bar(oak,x,roofHeight(x)-.19,j*5.61,1.09,.38,.26,0,0,tilt);
    }
    for(const x of [-7.2,-4,-1.9,1.9,4,7.2]){
      const y=roofHeight(x);
      bar(frame,x,y-.41,0,.25,.16,34.15);
      bar(light,x,y-.496,0,.155,.037,33.95);
    }
    const poolName=map(eco?640:1024,eco?95:152,(c,w,h)=>{
      c.scale(w/1024,h/152);w=1024;h=152;
      c.fillStyle='#142740';c.fillRect(0,0,w,h);
      c.fillStyle='#ffdd53';c.font='800 95px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillText('Т-БАНК',w*.27,h*.53);
      c.fillStyle='#f6fbff';c.font='580 62px Arial';c.fillText('БАССЕЙН',w*.714,h*.51);
    });
    const signMat=new T.MeshBasicMaterial({map:poolName});
    for(const s of [-1,1]){
      bar(dark,0,4.16,16.8*s,5.65,1.01,.22);
      piece(new T.PlaneGeometry(5.5,.82),signMat,0,4.16,16.68*s,0,s===1?PI:0);
      bar(light,0,3.66,16.65*s,5.54,.037,.14);
      for(const x of [-5,5]){
        bar(dark,x,1.2,16.745*s,1.4,2.2,.37);
        bar(oak,x,1.16,16.53*s,1.22,2.09,.08);
        bar(frame,x,1.47,16.45*s,.61,.54,.08);
        bar(light,x,1.45,16.39*s,.48,.42,.08);
        bar(steel,x+.42,1.08,16.4*s,.045,.36,.09);
      }
    }
    const lifeRing=new T.TorusGeometry(.33,.077,8,10,PI/4);
    // Pool rails, loungers with rolled towels, and floating lane lines.
    for(const s of [-1,1]){
      for(const z of [-8.7,8.7]){
        for(const a of [-.32,.32]){
          const h=z+a;
          rod(steel,[s*6.86,.11,h],[s*6.86,.52,h],.034);
          rod(steel,[s*6.86,.52,h],[s*6.72,.73,h],.034);
          rod(steel,[s*6.72,.73,h],[s*6.19,.73,h],.034);
          rod(steel,[s*6.19,.73,h],[s*6.03,.56,h],.034);
          rod(steel,[s*6.03,.56,h],[s*6.03,-.52,h],.034);
          rod(steel,[s*6.86,.1,h],[s*6.86,.134,h],.083);
        }
        rod(steel,[s*6.03,.025,z-.32],[s*6.03,.025,z+.32],.024);
      }
      for(const z of [-12.5,-5.7,0,5.7,12.5]){
        for(const dz of [-.69,.69]){
          bar(frame,8.8*s,.26,z+dz,.47,.32,.06);
          bar(frame,8.8*s,.39,z+dz,.76,.06,.12);
        }
        for(let j=-2;j<=2;j++)bar(oak,8.8*s+j*.154,.466,z,.139,.11,2.1);
        bar(white,8.8*s,.56,z,.69,.1,1.95);
        for(let j=-1;j<=1;j++){
          const x=8.8*s+j*.18;
          rod(j===0?navy:white,[x,.687,z+.26],[x,.687,z+.72],.085);
        }
      }
      for(const z of [-3,3]){
        bar(steel,9.47*s,.1225,z,.27,.045,.30);
        bar(frame,9.47*s,.87,z,.105,1.47,.085);
        bar(steel,9.4*s,1.57,z,.18,.044,.055);
        for(let i=0;i<8;i++){
          const t=i*PI/4;
          tmp.rotation.set(t,PI/2,0);
          stamp(lifeRing,i%2?white:red,9.33*s,1.29,z,1,1,1);
        }
      }
      rod(white,[4.17*s,0,-12.49],[4.17*s,0,12.49],.018);
      for(let i=-62;i<=62;i++){
        const m=abs(i)>42?red:Math.floor(i/5)%2?navy:white;
        rod(m,[4.17*s,.018,i*.2-.086],[4.17*s,.018,i*.2+.086],.059);
      }
    }
    // Replace the plain top with a ribbed take-off pad, heel wedge and
    // a stainless backstroke grip. The same pad repeats on all five blocks.
    const grip=new T.MeshBasicMaterial({map:map(128,128,(c,w,h)=>{
      c.fillStyle='#153978';c.fillRect(0,0,w,h);
      for(let i=1;i<h;i+=6){
        c.fillStyle='#285599';c.fillRect(3,i,w-6,2);
        c.fillStyle='#081f45';c.fillRect(3,i+2,w-6,1);
      }
      c.fillStyle='#90d9ee';
      for(const x of [2,w-7])c.fillRect(x,0,5,h);
      c.fillStyle='#ffcc3c';c.fillRect(0,2,w,5);
    })});
    const signs=[],numbers=map(480,96,c=>{
      c.fillStyle='#0c2960';c.fillRect(0,0,480,96);c.fillStyle='white';c.font='bold 78px Arial';
      c.textAlign='center';
      for(let i=0;i<5;i++)c.fillText(i+1,(i+.5)*96,75);
    });
    for(let i=-2;i<=2;i++){
      const x=i*2.5;
      bar(steel,x,.32,-12.95,.32,.44,.41);
      bar(white,x,.593,-12.93,.71,.18,.7);
      bar(grip,x,.697,-12.93,.69,.042,.65);
      bar(navy,x,.768,-13.152,.5,.05,.21,.52);
      bar(white,x,.815,-13.24,.5,.028,.031);
      for(const side of [-.26,.26]){
        rod(steel,[x+side,.552,-12.70],[x+side,.485,-12.56],.019);
      }
      rod(steel,[x-.28,.485,-12.56],[x+.28,.485,-12.56],.019);
      for(const side of [-1,1]){
        const plate=new T.PlaneGeometry(.31,.31);
        const uv=plate.attributes.uv;
        for(let j=0;j<uv.count;j++)uv.setX(j,(i+2+uv.getX(j))/5);
        signs.push(plate.rotateY(side>0?0:PI).translate(x,.32,-12.95+side*.216));
      }
    }
    piece(T.mergeGeometries(signs),new T.MeshBasicMaterial({map:numbers}),0,0,0);
    // One glazed strip on the starting deck, lined up with the five blocks
    // opposite. The grout and the inlaid numbers share a single image.
    const lanes=map(eco?1280:1920,eco?64:96,(c,w,h)=>{
      c.scale(w/1600,h/80);
      const enamel=c.createLinearGradient(0,0,0,80);
      for(const [t,color] of [[0,'#415b78'],[.15,'#153954'],[.64,'#1b4766'],[1,'#082641']])enamel.addColorStop(t,color);
      c.fillStyle=enamel;c.fillRect(0,0,1600,80);
      c.textAlign='center';c.textBaseline='middle';c.font='bold 54px Arial';
      for(let i=0;i<5;i++){
        const x=i*320+160;
        c.fillStyle=i===2?'#ffda55':'#dff8ff';
        c.fillText('0'+(i+1),x,43);
        for(const side of [-1,1]){
          for(const offset of [60,89,118]){
            c.save();c.translate(x+side*offset,40);c.scale(side,1);
            c.globalAlpha=1-(offset-60)/85;
            c.beginPath();c.moveTo(-15,0);c.lineTo(4,-21);c.lineTo(17,-21);
            c.lineTo(-2,0);c.lineTo(17,21);c.lineTo(4,21);c.fill();c.restore();
          }
        }
      }
      for(let j=0;j<5;j++)for(let i=0;i<100;i++){
        const x=i*16,y=j*16;
        c.fillStyle='#031731ad';c.fillRect(x,y,16,1);c.fillRect(x,y,1,16);
        c.fillStyle=(i*47+j*23)%7<2?'#ccfaff1c':'#81cee00b';c.fillRect(x+1,y+1,15,15);
        c.fillStyle='#dcefff4d';c.fillRect(x+1,y+1,15,1);
      }
      c.fillStyle='#fff1c6';c.fillRect(0,0,1600,2);c.fillRect(0,78,1600,2);
    });
    lanes.anisotropy=4;
    piece(new T.PlaneGeometry(12.5,.625),new T.MeshBasicMaterial({map:lanes}),0,.102,13.438,-PI/2);
    bake();
    // A tileable light field. Project parallel rays through a rippled
    // surface into a density map. Red/green hold the slopes, blue the caustic.
    const ripples=map(256,256,(c,n)=>{
      const pixels=c.createImageData(n,n),d=pixels.data,density=new Float32Array(n*n);
      const idx=(x,y)=>(x&255)+n*(y&255);
      const waves=[[2,3,1],[4,-2,.82],[-4,5,.64],[6,3,.44],[8,-7,.39],[4,12,.32],[-15,9,.22],[14,17,.14]];
      // Integer frequencies repeat every n pixels. Sample each phase once per wave.
      const slopes=waves.map(([a,b,p])=>{
        const norm=hypot(a,b);
        const table=Float64Array.from({length:n},(_,i)=>sin(i*tau/n+p*41)*p/norm);
        return {a,b,table};
      });
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        let dx=0,dy=0;
        for(let k=0;k<slopes.length;k++){
          const {a,b,table}=slopes[k],q=table[(x*a+y*b)&255];
          dx+=a*q;dy+=b*q;
        }
        const i=idx(x,y)*4;
        d[i]=128+48*dx;d[i+1]=128+48*dy;d[i+3]=255;
        const u=x+9.3*dx,v=y+9.3*dy,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
        density[idx(ix,iy)]+=(1-fx)*(1-fy);
        density[idx(ix+1,iy)]+=fx*(1-fy);
        density[idx(ix,iy+1)]+=(1-fx)*fy;
        density[idx(ix+1,iy+1)]+=fx*fy;
      }
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const i=idx(x,y);
        d[i*4+2]=density[i]*38+8*(density[idx(x-1,y)]+density[idx(x+1,y)]+density[idx(x,y-1)]+density[idx(x,y+1)]);
      }
      c.putImageData(pixels,0,0);
    });
    ripples.colorSpace='';ripples.wrapS=ripples.wrapT=1000;
    decking.uniforms.stone.value=ripples;
    const wake=Array.from({length:6},()=>new T.Vector3(0,0,-10));
    const swimmer=new T.Vector3(),clock={value:0};
    const surface=new T.ShaderMaterial({
      uniforms:{clock,ripples:{value:ripples},mirror:{value:reflection.texture},swimmer:{value:swimmer},wake:{value:wake}},
      vertexShader:`
        uniform float clock;
        uniform vec3 wake[6];
        varying vec3 wp;
        varying vec4 projected;
        varying vec3 wave;
        void main(){
          wp=(modelMatrix*vec4(position,1.)).xyz;
          projected=projectionMatrix*viewMatrix*vec4(wp,1.);
          float f=dot(wp.xz,vec2(4.5,2.1))+clock*2.35;
          float g=dot(wp.xz,vec2(-1.6,3.8))+clock*1.72;
          float h=.009*sin(f)+.006*sin(g);
          wave=vec3(.009*cos(f)*vec2(4.5,2.1)+.006*cos(g)*vec2(-1.6,3.8),0.);
          for(int i=0;i<6;i++){
            float age=clock-wake[i].z;
            if(age>=1.3)continue;
            vec2 diff=wp.xz-wake[i].xy;
            float radius=length(diff),r=radius-age*1.61;
            float strength=exp(-r*r*5.1)*max(0.,1.-age*.77);
            h+=.023*sin(r*12.)*strength;
            wave.xy+=.22*cos(r*12.)*strength*diff/(radius+.09);
            wave.z+=strength*max(0.,1.-radius);
          }
          wp.y+=h;
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        }`,
      fragmentShader:`
        varying vec3 wp;
        varying vec4 projected;
        varying vec3 wave;
        uniform float clock;
        uniform sampler2D ripples,mirror;
        uniform vec3 swimmer;
        float mark(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(x));}
        void main(){
          vec3 view=normalize(cameraPosition-wp);
          vec2 pos=wp.xz;
          vec3 a=texture2D(ripples,pos*.223+vec2(.018,-.029)*clock).rgb;
          vec3 b=texture2D(ripples,pos.yx*.323+vec2(.014,.03)*clock).rgb;
          vec2 slope=wave.xy+(a.rg+b.gr-1.)*.125;
          vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
          vec3 refr=refract(-view,normal,.7504);
          // Intersect the actual refracted ray with floor or side tiles.
          vec2 t=(sign(refr.xz)*vec2(6.25,12.5)-pos)/(refr.xz+.000001);
          float ground=-1.63/refr.y;
          float len=min(ground,min(t.x,t.y));
          vec3 hit=vec3(pos.x,0.,pos.y)+refr*len;
          vec2 st=len==ground?hit.xz:vec2(t.x<t.y?hit.z:hit.x,hit.y);
          vec2 grid=abs(fract(st*5.)-.5),aa=max(vec2(.001),fwidth(st*5.)*.46);
          vec2 lines=smoothstep(vec2(.478)-aa,vec2(.478)+aa,grid);
          float tiles=1.-.25*max(lines.x,lines.y);
          float dist=mod(hit.x+1.25,2.5)-1.25;
          float blur=min(.12,.008+fwidth(hit.x)*.46);
          float stripe=mark(dist,.109,blur)*(1.-smoothstep(10.49,10.55,abs(hit.z)));
          stripe=max(stripe,mark(abs(hit.z)-10.48,.10,blur)*mark(dist,.48,blur));
          if(len<ground)stripe=t.x<t.y?0.:max(mark(dist,.11,blur),mark(hit.y+.62,.1,blur)*mark(dist,.4,blur));
          vec2 lightUV=(st+.22*hit.y)*.234;
          float c=texture2D(ripples,lightUV+vec2(.012,-.018)*clock+.031*a.rg).b;
          float d=texture2D(ripples,lightUV.yx-vec2(.019,.007)*clock+.027*b.rg).b;
          float light=.67+.35*(c+d)+.65*pow(max(c,d),3.);
          vec3 base=mix(vec3(.32,.75,.93),vec3(.012,.076,.24),stripe);
          base*=tiles*light*(.89+.11*cos(hit.x*1.42+hit.z*.27));
          base*=.69+.31*smoothstep(.0,.56,min(6.26-abs(hit.x),12.51-abs(hit.z)));
          vec3 transmittance=exp(-vec3(1.48,.31,.16)*max(0.,len));
          vec3 refraction=mix(vec3(.012,.21,.53),base,transmittance);
          vec2 edge=vec2(6.25,12.5)-abs(pos);
          float rim=min(edge.x,edge.y);
          refraction+=vec3(.13,.36,.38)*exp(-14.*rim);
          refraction*=1.-swimmer.z*.68*exp(-dot(pos-swimmer.xy,pos-swimmer.xy)*2.75);
          vec2 uv=projected.xy/projected.w*.5+.5;
          vec2 tangent=vec2(view.z,-view.x);
          vec2 err=vec2(dot(tangent,slope),dot(view.xz,slope)*1.6);
          vec2 refUV=clamp(uv+err*.064*smoothstep(.0,.19,rim),.002,.998);
          // Mirroring the up vector reverses the camera's horizontal axis.
          vec3 reflected=texture2D(mirror,vec2(1.-refUV.x,refUV.y)).rgb;
          float grazing=1.-max(0.,dot(normal,view));
          float fresnel=.073+.85*pow(grazing,3.4);
          vec3 color=mix(refraction,reflected,fresnel);
          color+=pow(max(vec3(0.),reflected),vec3(5.))*.27;
          float glint=pow(max(0.,dot(reflect(-view,normal),normalize(vec3(-.2,.65,-1.)))),160.);
          color+=vec3(.87,.86,.75)*glint*.65;
          color=mix(color,vec3(.78,.93,1.),.78*smoothstep(.35,1.21,wave.z*(a.b+b.b)));
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`
    });
    const columns=eco?64:touch?76:cinema?114:96,rows=eco?128:touch?148:cinema?218:192;
    const water=piece(new T.PlaneGeometry(12.5,25,columns,rows),surface,0,0,0,-PI/2);
    water.renderOrder=1;

    // Mirror the eye and target around y=0. The near clip plane is the
    // surface itself, excluding everything submerged from the reflection.
    const focus=new T.Vector3(),prevEye=new T.Vector3(),prevFocus=new T.Vector3();
    // A moving ripple only resolves the silhouette and the scarf. Follow
    // the actual joints with one low-poly draw, without reskinning the goat.
    const rig=hero.userData,fur=rig.beard?.material;
    const reflectedParts=[];
    function lobe(joint,color,x,y,z,w,h,d,rx=0,rz=0){
      tmp.position.set(x,y,z);tmp.rotation.set(rx,0,rz);tmp.scale.set(w,h,d);
      tmp.updateMatrix();
      reflectedParts.push({joint,color,local:tmp.matrix.clone()});
    }
    const wool=0xe5d2b7;
    lobe(rig.torso,wool,0,.02,0,.37,.39,.81);
    lobe(rig.torso,wool,0,.24,.49,.268,.46,.28,.37);
    lobe(rig.head,wool,0,0,.04,.295,.309,.38);
    lobe(rig.head,wool,0,-.14,.36,.199,.16,.214);
    for(const s of [-1,1]){
      lobe(rig.head,0x49372b,s*.198,.42,-.12,.069,.33,.077,-.44,-s*.27);
      lobe(rig.head,wool,s*.35,.06,-.06,.207,.077,.109,0,s*.36);
    }
    for(const leg of rig.legs)lobe(leg.joints[0],wool,0,-.45,0,.101,.58,.112);
    lobe(rig.torso,rig.cloth.color,0,.317,.51,.352,.175,.352,.33);
    const echo=new T.InstancedMesh(new T.SphereGeometry(1,8,6),basic(0xffffff),reflectedParts.length);
    echo.visible=false;echo.frustumCulled=false;scene.add(echo);
    function silhouette(){
      hero.updateMatrixWorld();
      for(let i=0;i<reflectedParts.length;i++){
        const {joint,color,local}=reflectedParts[i];
        echo.setMatrixAt(i,tmp.matrix.multiplyMatrices(joint.matrixWorld,local));
        if(typeof color!=='number')echo.setColorAt(i,color);
      }
      echo.instanceMatrix.needsUpdate=echo.instanceColor.needsUpdate=true;
    }
    reflectedParts.forEach(({color},i)=>echo.setColorAt(i,new T.Color(color)));
    const outside=(pos,cam,edge)=>abs(pos)>edge+1&&Math.sign(pos)*cam>edge+1;
    let reflectedAt=-1;
    function reflect(){
      const eye=camera.position;
      // The waves sample this image every frame. Reuse it briefly only at rest.
      if(time-reflectedAt<.1&&eye.equals(prevEye)&&focus.equals(prevFocus))return;
      reflectedAt=time;prevEye.copy(eye);prevFocus.copy(focus);
      mirror.position.set(eye.x,-eye.y,eye.z);
      mirror.up.set(0,-1,0);mirror.lookAt(focus.x,-focus.y,focus.z);
      mirror.updateMatrixWorld();mirror.projectionMatrix.copy(camera.projectionMatrix);
      const m=mirror.matrixWorld.elements,p=mirror.projectionMatrix.elements;
      const s=2/(abs(m[1])/p[0]+abs(m[5])/p[5]-m[9]+m[13]*(1+p[10])/p[14]);
      p[2]=m[1]*s;p[6]=m[5]*s;p[10]=m[9]*s+1;p[14]=m[13]*s;
      // With the camera and the whole goat beyond the same edge, rays to
      // her reflection cross dry decking. Keep a metre for the horns and ripples.
      echo.visible=!(outside(player.x,eye.x,6.25)||outside(player.z,eye.z,12.5));
      if(echo.visible)silhouette();
      hero.visible=water.visible=false;
      try{
        renderer.setRenderTarget(reflection);renderer.render(scene,mirror);
      }finally{
        echo.visible=false;
        water.visible=hero.visible=true;
        renderer.setRenderTarget(null);
      }
    }
    const shadeTex=map(96,96,c=>{
      const g=c.createRadialGradient(48,48,1,48,48,48);
      g.addColorStop(0,'#000618c4');g.addColorStop(.59,'#070d2566');g.addColorStop(1,'#0e1a3400');
      c.fillStyle=g;c.fillRect(0,0,96,96);
    });
    const shadow=piece(new T.PlaneGeometry(.94,1.34),new T.MeshBasicMaterial({map:shadeTex,
      transparent:true,depthWrite:false}),0,.109,0,-PI*.5);
    const feet=hero.userData.legs.map(()=>{const foot=shadow.clone();scene.add(foot);return foot});
    const gateShape=new T.TorusGeometry(1.12,.071,eco?9:12,eco?44:56,PI);
    const gateInner=new T.TorusGeometry(1.035,.014,eco?5:7,eco?40:48,PI);
    // Wrap around the tube. The reflective bands stay attached while
    // the gate bobs and show up in the planar reflection as well.
    function tube(active){
      const tex=map(256,32,(c,w,h)=>{
        c.fillStyle=active?'#ffca18':'#4899ca';c.fillRect(0,0,w,h);
        // High-contrast chevrons point to the crown of the active arch.
        for(const side of [-1,1]){
          c.save();c.translate(128,0);c.scale(side,1);
          c.fillStyle=active?'#18355b':'#084a79';
          for(const x of [14,23,32])for(let y=-8;y<32;y+=16){
            c.beginPath();c.moveTo(x,y+8);c.lineTo(x+5,y);c.lineTo(x+10,y);
            c.lineTo(x+5,y+8);c.lineTo(x+10,y+16);c.lineTo(x+5,y+16);c.fill();
          }
          c.restore();
        }
        for(let x of [0,28,77,174,223,251]){
          c.fillStyle='#153550';c.fillRect(x-1,0,7,h);
          c.fillStyle=active?'#fff8d8':'#a8e2ff';c.fillRect(x,0,5,h);
        }
        const sheen=c.createLinearGradient(0,0,0,h);
        for(const [v,col] of [[0,'#fff6b887'],[.1,'#ffffff06'],[.18,'#ffffff80'],[.25,'#ffffff08'],[.44,'#52140066'],[.5,'#131f4399'],[.66,'#79360032'],[.79,'#ffffff12'],[.84,'#ffffff92'],[.93,'#ffffff06'],[1,'#fff6b887']])sheen.addColorStop(v,col);
        c.fillStyle=sheen;c.fillRect(0,0,w,h);
      });
      return new T.MeshBasicMaterial({map:tex});
    }
    const standby=tube(false),live=tube(true),lit=basic(0xffffeb);
    // Both floats share the gate's motion. Batch their mounts in the same draw.
    const floats=[];
    for(const sign of [-1,1]){
      const x=sign*1.12;
      const buoy=new T.SphereGeometry(.157,12,8).scale(1,.74,1).translate(x,0,0);
      const foot=new T.CylinderGeometry(.112,.136,.068,12).translate(x,.11,0);
      for(const g of [buoy,foot]){
        const rgb=g===buoy?white.color:navy.color;
        const data=new Float32Array(3*g.attributes.position.count);
        for(let k=0;k<data.length;k+=3)rgb.toArray(data,k);
        g.setAttribute('color',new T.Float32BufferAttribute(data,3));
        floats.push(g);
      }
    }
    const base=T.mergeGeometries(floats),glaze=new T.MeshStandardMaterial({vertexColors:true});
    const gates=[[0,8],[-1.95,2],[1.95,-4],[0,-10]].map(([x,z])=>{
      const root=piece(gateShape,standby,x,.035,z);
      const inner=new T.Mesh(gateInner,lit);root.add(inner);
      root.add(new T.Mesh(base,glaze));
      return {x,z,root,inner};
    });
    const bubbleMat=basic(0xd0faff);
    const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),bubbleMat,32);
    drops.frustumCulled=false;scene.add(drops);
    const splashes=Array(32).fill(null);
    let sprayIndex=0;
    function spray(x,z,n,energy){
      if(reduce)return;
      for(let i=0;i<n;i++){
        const a=tau*rand(),v=.33+rand()*energy;
        splashes[sprayIndex]={x,z,age:0,vx:cos(a)*v,vz:sin(a)*v,vy:.48+rand()*energy*1.45,r:.009+rand()*.019};
        sprayIndex=(sprayIndex+1)%splashes.length;
      }
    }
    function bubbles(dt){
      let n=0;
      for(let i=0;i<splashes.length;i++){
        const d=splashes[i];if(!d)continue;
        d.age+=dt;
        const t=d.age,h=.06+t*(d.vy-4.9*t);
        if(h<=0){splashes[i]=null;continue}
        tmp.position.set(d.x+d.vx*t,h,d.z+d.vz*t);
        tmp.scale.set(d.r,1.5*d.r,d.r);tmp.rotation.set(0,0,t);
        tmp.updateMatrix();drops.setMatrixAt(n++,tmp.matrix);
      }
      drops.count=n;if(n)drops.instanceMatrix.needsUpdate=true;
    }
    const keys=new Set(),events=new AbortController();
    const on=(target,name,handler)=>target.addEventListener(name,handler,{signal:events.signal,capture:true});
    const effect=name=>{if(typeof sound==='function'?sound():sound)window.iskraBridge?.effect?.(name)};
    const player={x:0,z:13.9},axis={x:0,z:0};
    let raf,last=0,time=0,ended=false,won=false,state='',target=null,drag=null,stickId=null;
    let yaw=0,pitch=.15,heading=0,swim=0,stride=0,nearWater=false,dash=false;
    let current=0,timer=0,trail=0,ripple=0,pace=0;
    let paused=false,width=0,height=0;
    function fit(){
      const w=panel.clientWidth,h=panel.clientHeight;
      if(!w||!h)return;
      const ratio=min(eco?1:1.7,devicePixelRatio,Math.sqrt((eco?780000:1760000)/(w*h)));
      if(w===width&&h===height&&ratio===renderer.getPixelRatio())return;
      width=w;height=h;reflectedAt=-1;
      renderer.setDrawingBufferSize(w,h,ratio);camera.aspect=w/h;
      // Waves already blur fine highlights. Spend pixels on the main view.
      const pixels=eco?108000:cinema?212000:154000;
      const k=min(eco ? .6 : cinema ? .8 : .7,Math.sqrt(pixels/(w*h)));
      reflection.setSize(Math.round(w*k),Math.round(h*k));
      if(!result.hidden)draw();
    }
    const watch=new ResizeObserver(fit);watch.observe(panel);fit();
    function stop(keepTarget=false){
      if(!keepTarget)target=null;
      drag=stickId=null;keys.clear();axis.x=axis.z=0;stick.firstChild.style.transform='';
    }
    function close(notify=true){
      if(ended)return;
      ended=true;leave=null;events.abort();watch.disconnect();cancelAnimationFrame(raf);
      hero.removeFromParent();hero.position.copy(original.position);hero.rotation.copy(original.rotation);
      hero.visible=original.visible;hero.scale.copy(original.scale);parent?.add(hero);
      const clean=new Set([ripples,reflection,live,live.map,standby,standby.map,lit]);
      scene.traverse(o=>{
        if(o.isInstancedMesh)clean.add(o);
        if(o.geometry)clean.add(o.geometry);
        if(o.material){clean.add(o.material);if(o.material.map)clean.add(o.material.map)}
      });
      clean.forEach(o=>o.dispose());scene.clear();renderer.dispose();renderer.forceContextLoss();
      panel.close();panel.remove();if(notify)done(won);
    }
    leave=close;
    const seconds=t=>(t/10).toFixed(1).replace('.',',')+' с';
    // Record only the timed part. Store a centimetre position and immersion
    // every tenth of a second, independent of the display's refresh rate.
    const trackKey='iskra.pool.shadow.1';
    function readTrack(){
      try{
        const t=JSON.parse(localStorage.getItem(trackKey));
        if(!Array.isArray(t?.splits)||t.splits.length!==3||!Array.isArray(t.path))return null;
        if(!t.splits.every((v,i)=>Number.isInteger(v)&&v>(t.splits[i-1]||0)&&v<=220))return null;
        if(t.path.length!==3*(t.splits[2]+1)||!t.path.every((v,i)=>Number.isInteger(v)&&
          (i%3===2?v>=0&&v<=100:abs(v)<=(i%3?1600:904))))return null;
        return t;
      }catch{return null}
    }
    let fastest=readTrack(),rival=null,run=null,ghost=null;
    function sample(f,x,z,depth){
      run.path.push(Math.round((x+(player.x-x)*f)*100),Math.round((z+(player.z-z)*f)*100),
        Math.round((depth+(swim-depth)*f)*100));
    }
    function compare(gap){
      return gap===0?'Вровень с тенью':(gap<0?'Впереди на ':'Позади на ')+seconds(abs(gap));
    }
    function crossed(){
      if(current===1){
        run={path:[],splits:[]};sample(1,player.x,player.z,swim);
        if(rival)split.textContent='Тень · '+seconds(rival.splits[2]);
        return;
      }
      const stamp=Math.round(timer*10);
      run.splits.push(stamp);
      if(rival){
        const gap=compare(stamp-rival.splits[current-2]);
        split.textContent=gap;verdict.textContent=gap;
      }
      if(current!==4)return;
      run.path.length=3*stamp;
      sample(1,player.x,player.z,swim);
      const other=readTrack();
      if(other&&(!fastest||other.splits[2]<fastest.splits[2]))fastest=other;
      if(!fastest||stamp<fastest.splits[2]){
        fastest=run;
        try{localStorage.setItem(trackKey,JSON.stringify(run))}catch{}
      }
    }
    // Reuse the mirror's articulated silhouette. No second skinned model,
    // fur, reflection pass or per-frame geometry allocation for the rival.
    const inverse=new T.Matrix4(),poseMatrix=new T.Matrix4();
    function ghostPose(){
      if(!rival||state!=='race'||timer*10>rival.splits[2])return;
      const p=rival.path,i=min(p.length/3-2,Math.floor(timer*10)),k=i*3,f=timer*10-i;
      const x=(p[k]+(p[k+3]-p[k])*f)*.01,z=(p[k+1]+(p[k+4]-p[k+1])*f)*.01;
      const depth=(p[k+2]+(p[k+5]-p[k+2])*f)*.01;
      const distance=hypot(x-player.x,z-player.z);
      if(distance<.35)return;
      if(!ghost){
        const m=new T.MeshBasicMaterial({color:0x64ffed,transparent:true,depthWrite:false});
        ghost=new T.InstancedMesh(echo.geometry,m,reflectedParts.length);
        ghost.name='Тень рекорда';ghost.frustumCulled=false;scene.add(ghost);
        reflectedParts.forEach(({joint},j)=>ghost.setColorAt(j,new T.Color(
          joint===rig.head?0xeaffff:joint===rig.torso?0x89cbea:0x4195b4)));
      }
      const before=max(0,k-3);
      const direction=atan2(p[k+3]-p[before],p[before+1]-p[k+4]);
      ghost.visible=true;ghost.material.opacity=.67*min(1,(distance-.35)*2.4);
      ghost.position.set(x,.107-.704*depth,z);ghost.rotation.y=PI-direction;
      ghost.scale.copy(hero.scale);hero.updateMatrixWorld();
      inverse.copy(hero.matrixWorld).invert();
      for(let j=0;j<reflectedParts.length;j++){
        const part=reflectedParts[j];
        ghost.setMatrixAt(j,poseMatrix.multiplyMatrices(inverse,part.joint.matrixWorld).multiply(part.local));
      }
      ghost.instanceMatrix.needsUpdate=true;
    }
    function markGhost(){
      if(!ghost?.visible){if(!marker.hidden)marker.hidden=true;return}
      mark.copy(ghost.position);mark.y+=1.73;mark.project(camera);
      const x=(mark.x+1)*width*.5,y=(1-mark.y)*height*.5;
      marker.hidden=mark.z>1||x<10||x>width-10||y<134||y>height-15;
      if(!marker.hidden)marker.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) rotate(45deg)';
    }
    function paceControls(){
      paceButton.hidden=!fastest||current!==0||!result.hidden;
      rematch.hidden=!fastest||result.hidden||paused;
      split.hidden=!rival||state!=='race'||!result.hidden;
      verdict.hidden=!rival||state!=='win';
      if(!fastest)return;
      const prefix=touch?'':'R · ';
      paceButton.setAttribute('aria-pressed',String(!!rival));
      paceButton.textContent=prefix+(rival?'Тень включена':'С тенью')+' · '+seconds(fastest.splits[2]);
      rematch.textContent=prefix+'Обогнать тень · '+seconds(fastest.splits[2]);
    }
    function showRecord(tenths){
      try{
        const key='iskra.pool.best.1',best=Number(localStorage.getItem(key));
        const better=!(Number.isInteger(best)&&best>0&&best<=220)||tenths<best;
        if(better)localStorage.setItem(key,String(tenths));
        record.textContent=(better?'Новый рекорд':'Личный рекорд')+' · '+seconds(better?tenths:best);
        record.hidden=false;
      }catch{} // Storage may be blocked in a private tab.
    }
    function hud(){
      panel.dataset.state=paused?'pause':state;
      const over=state==='win'||state==='loss',blocked=paused||over;
      result.hidden=!blocked;tip.hidden=touch||blocked;stick.hidden=!touch||blocked;
      paceControls();
      act.hidden=pin.hidden=pauseButton.hidden=blocked;
      record.hidden=true;
      if(blocked){
        const tenths=Math.round(timer*10);
        el('.swimResult strong').textContent=paused?'Пауза':state==='win'?'Заплыв за '+seconds(tenths):'Время вышло';
        if(state==='win')showRecord(tenths);
        proceed.textContent=paused?'Продолжить':'Ещё заплыв';
        proceed.focus({preventScroll:true});
      }else panel.focus({preventScroll:true});
    }
    function pause(){
      if(!result.hidden)return;
      paused=true;cancelAnimationFrame(raf);
      stop(true);
      hud();
    }
    function resume(){
      paused=false;hud();view();last=0;raf=requestAnimationFrame(loop);
    }
    function phase(value){
      state=value;reflectedAt=-1;
      const over=state==='win'||state==='loss';
      if(over)stop();
      if(state==='win')won=true;
      hud();
      gates.forEach(({root,inner},i)=>{
        root.visible=i>=current&&!over;
        root.material=i===current?live:standby;inner.visible=i===current;
      });
    }
    function restart(chase=false){
      rival=chase?fastest:null;run=null;
      player.x=0;player.z=13.9;swim=heading=yaw=stride=current=timer=0;pitch=.15;
      nearWater=dash=false;pace=trail=ripple=0;
      wake.forEach(v=>v.z=-10);splashes.fill(null);
      phase('deck');last=0;raf=requestAnimationFrame(loop);
    }
    function aim(){
      if(!result.hidden)return;
      target=gates[current];
    }
    function action(){
      if(!result.hidden)return;
      if(!pin.hidden)dash=!dash;else aim();
    }
    paceButton.onclick=()=>{
      if(paceButton.hidden)return;
      rival=rival?null:fastest;paceControls();panel.focus({preventScroll:true});
    };
    rematch.onclick=()=>{if(!rematch.hidden)restart(true)};
    el('.swimExit').onclick=()=>close();el('.swimResult button:last-child').onclick=()=>close();
    pauseButton.onclick=pause;
    proceed.onclick=()=>{
      if(result.hidden)return;
      if(paused)resume();else restart();
    };
    pin.onclick=aim;act.onclick=action;
    // A second finger produces no native click while the stick is held.
    // Confirm only on release inside the original control.
    on(panel,'pointerup',e=>{
      if(e.isPrimary||e.pointerType!=='touch'||e.button!==0)return;
      const button=e.target.closest('button');
      if(button?.contains(document.elementFromPoint(e.clientX,e.clientY))){
        e.preventDefault();button.click();
      }
    });
    panel.oncancel=e=>{e.preventDefault();close()};
    on(canvas,'webglcontextlost',e=>{e.preventDefault();close()});
    function suspend(){
      if(state==='race')pause();
      else stop();
    }
    on(window,'blur',e=>{if(e.target===window)suspend()});
    on(document,'visibilitychange',()=>{last=0;if(document.hidden)suspend()});
    on(window,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      if(e.code==='Escape'){e.preventDefault();close();return}
      if(e.repeat){e.preventDefault();return}
      if(e.code==='NumpadEnter'&&panel.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON')return;
      if(['Enter','Space'].includes(e.code)&&document.activeElement?.tagName==='BUTTON'&&panel.contains(document.activeElement))return;
      e.preventDefault();
      if(e.code==='KeyP'){if(paused)resume();else pause();return}
      if(e.code==='KeyR'){
        if(!paceButton.hidden)paceButton.click();else if(!rematch.hidden)rematch.click();
        return;
      }
      if(!result.hidden){if(e.code==='KeyE')proceed.click();return}
      keys.add(e.code);
      if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'||e.code==='NumpadEnter')aim();
      if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))target=null;
    });
    on(window,'keyup',e=>keys.delete(e.code));
    function moveStick(e){
      if(e.pointerId!==stickId)return;
      const rect=stick.getBoundingClientRect();
      let x=e.clientX-rect.x-rect.width*.5,z=e.clientY-rect.y-rect.height*.5;
      const n=max(37,hypot(x,z));axis.x=x/n;axis.z=z/n;
      stick.firstChild.style.transform='translate('+axis.x*37+'px,'+axis.z*37+'px)';
    }
    on(stick,'pointerdown',e=>{
      if(stickId!==null||!result.hidden)return;
      target=null;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e);
    });
    on(stick,'pointermove',moveStick);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(stick,event,e=>{
      if(e.pointerId===stickId){stickId=null;axis.x=axis.z=0;stick.firstChild.style.transform=''}
    });
    on(canvas,'pointerdown',e=>{
      if(drag||!result.hidden||e.button!==0)return;
      panel.focus({preventScroll:true});e.preventDefault();canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    });
    on(canvas,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      yaw=drag.yaw+(drag.x-e.clientX)*.006;
      pitch=clamp(drag.pitch+(e.clientY-drag.y)*.002,-.27,.85);
    });
    on(canvas,'pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      if(hypot(e.clientX-drag.x,e.clientY-drag.y)<9){
        const p=new T.Vector3(2*e.clientX/panel.clientWidth-1,1-2*e.clientY/panel.clientHeight,.6)
          .unproject(camera).sub(camera.position);
        if(p.y<-.01){
          p.multiplyScalar(-camera.position.y/p.y).add(camera.position);
          target={x:clamp(p.x,-8,8),z:clamp(p.z,-15.7,15.7)};
        }
      }
      drag=null;
    });
    on(canvas,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null});
    const press=(a,b)=>keys.has(a)||keys.has(b)?1:0;
    function canMove(x,z){
      const X=abs(x),Z=abs(z);
      if(X>9.04||Z>16||X>8.08&&Z<13.9)return false;
      if(abs(X-6.46)<.61&&abs(Z-8.7)<.61)return false;
      if(abs(z+12.96)<.57&&X<5.53&&abs(x-Math.round(x/2.5)*2.5)<.51)return false;
      return true;
    }
    function step(dt){
      let dx=0,dz=0;
      if(result.hidden){
        const x=axis.x+press('KeyD','ArrowRight')-press('KeyA','ArrowLeft');
        const z=axis.z+press('KeyS','ArrowDown')-press('KeyW','ArrowUp');
        dx=cos(yaw)*x-sin(yaw)*z;dz=sin(yaw)*x+cos(yaw)*z;
        if(target){
          const d=hypot(target.x-player.x,target.z-player.z);
          if(d<.14)target=null;
          else{dx=(target.x-player.x)/d;dz=(target.z-player.z)/d}
        }
      }
      const boost=!!press('ShiftLeft','ShiftRight')||dash;
      const speed=(3.35-swim*.76)*(boost?1.49:1)*dt/max(1,hypot(dx,dz));
      const x=player.x,z=player.z,immersion=swim;
      if(canMove(x+dx*speed,z))player.x+=dx*speed;
      if(canMove(player.x,z+dz*speed))player.z+=dz*speed;
      const moved=hypot(player.x-x,player.z-z);
      if(moved>.0001){
        heading+=delta(atan2(dx,-dz)-heading)*(1-exp(-13*dt));
        pace+=moved;
      }else if(dt>0)target=null;
      stride+=((moved>.0001?1:0)-stride)*(1-exp(-13*dt));
      const depth=min(6.25-abs(player.x),12.5-abs(player.z)),inside=depth>0;
      if(nearWater!==inside){
        nearWater=inside;pace=0;
        spray(player.x,player.z,25,1.66);trail=.6;
        if(current===0&&result.hidden)phase(inside?'swim':'deck');
      }
      const submerge=clamp((depth-.03)/.43,0,1);
      swim+=(submerge-swim)*(1-exp(-15*dt));
      const t=reduce?time*.46:time;
      clock.value=t;
      trail+=reduce?.46*dt:dt;
      if(inside&&trail>(stride>.18?.165:.57)){
        trail=0;wake[ripple++%wake.length].set(player.x,player.z,t);
        if(stride>.25)spray(player.x+sin(heading)*.32,player.z-cos(heading)*.32,4,.79);
      }
      if(pace>.91){pace=0;if(!inside)effect('stone')}
      bubbles(dt);
      if(state==='race'){
        timer+=dt;
        const next=run.path.length/30;
        if(dt>0&&next<=timer)sample(clamp(1-(timer-next)/dt,0,1),x,z,immersion);
        if(timer>=22)phase('loss');
      }
      const gate=gates[current];
      if(gate&&result.hidden&&inside&&abs(player.x-gate.x)<1.05&&abs(player.z-gate.z)<.29){
        current++;target=null;effect('arrival');spray(gate.x,gate.z,23,1.74);
        crossed();
        phase(current===gates.length?'win':'race');
      }
      return depth;
    }
    function pose(depth){
      const t=clock.value;
      const bob=sin(t*3.18)*.019;
      hero.rotation.set(0,PI-heading,0);
      hero.position.set(player.x,.107-swim*(.704-bob),player.z);
      shadow.visible=depth<-.04;shadow.position.set(player.x,.109,player.z);shadow.rotation.z=heading;
      kit.poseWalker(hero,t,stride*(1-.59*swim),skin);
      rig.torso.rotation.x-=.113*swim;
      rig.torso.rotation.z+=sin(t*5.2)*.037*swim;
      rig.head.rotation.x+=.053*swim;
      for(let i=0;i<4;i++){
        const joints=rig.legs[i].joints,a=t*(3.74+stride*4)+(i%2?PI:0)+(i<2?0:PI*.5);
        joints[0].rotation.x+=swim*(.64*cos(a)+.21);
        joints[1].rotation.x+=swim*(-.46*sin(a)+(i<2?.37:-.35));
        const foot=feet[i];
        foot.visible=shadow.visible;
        if(foot.visible){
          joints[3].localToWorld(foot.position.set(0,-.172,.052));
          const size=max(.21,1.08-max(0,foot.position.y-.1)*4);
          foot.scale.set(.23*size,.19*size,1);foot.position.y=.107;
        }
      }
      swimmer.set(player.x,player.z,swim);
      gates.forEach(({root},i)=>{root.position.y=.035+.02*sin(t*2.35+i)});
    }
    const mark=new T.Vector3();
    function view(){
      const portrait=camera.aspect<.86;
      let radius=portrait?4.47:3.74;
      const sx=-sin(yaw),sz=cos(yaw);
      if(abs(sx)>.001)radius=min(radius,(Math.sign(sx)*9.44-player.x)/sx);
      if(abs(sz)>.001)radius=min(radius,(Math.sign(sz)*16.42-player.z)/sz);
      const lift=max(0,2.1-radius);
      camera.position.set(player.x+radius*sx,(portrait?2.36:1.98)+pitch*1.6-swim*.15+lift*.48,player.z+radius*sz);
      focus.set(player.x-sx*1.56,.36-.26*swim-pitch*.52-lift*.26,player.z-sz*1.56);
      camera.fov=(portrait?68:58)+lift*7;
      camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      const elapsed=(22-timer).toFixed(1).replace('.',',');
      const text=state==='race'?'Кольца  '+current+' / 4     ·     '+elapsed+' с':'Бассейн';
      if(score.textContent!==text)score.textContent=text;
      if(!result.hidden)return;
      const gate=gates[current];
      mark.set(gate.x,1.36,gate.z).project(camera);
      pin.hidden=mark.z>1||abs(mark.x)>.91||abs(mark.y)>.78;
      const label=current?'Кольцо '+(current+1):'Старт  ·  4 кольца за 22 с';
      if(!pin.hidden){
        if(pin.textContent!==label)pin.textContent=label;
        const w=pin.offsetWidth*.5+7;
        pin.style.left=clamp((mark.x+1)*width*.5,w,width-w)+'px';
        pin.style.top=max(!paceButton.hidden?144:!split.hidden?121:105,(1-mark.y)*height*.5)+'px';
      }
      const caption=pin.hidden?(current?'К кольцу':'К старту'):dash?'Медленнее':'Быстрее';
      if(act.textContent!==caption)act.textContent=caption;
      act.hidden=!touch&&!pin.hidden;
    }
    function draw(){
      if(ghost)ghost.visible=false;
      view();reflect();
      ghostPose();markGhost();
      // Wet fur lies flat. Only skip the individual fibres once immersed.
      const strands=fur?.visible;
      if(fur&&swim>.88)fur.visible=false;
      try{renderer.render(scene,camera)}
      finally{if(fur)fur.visible=strands}
    }
    function loop(now){
      if(ended)return;
      // Keep motion and the 22-second clock in sync on slower devices.
      // Cap stalls and subdivide travel so a ring cannot be skipped.
      const elapsed=last?clamp((now-last)/1000,0,.25):0;last=now;
      if(!document.hidden){
        const steps=max(1,Math.ceil(elapsed/.066)),dt=elapsed/steps;
        let depth;
        for(let i=0;i<steps;i++){
          time+=dt;depth=step(dt);
          if(!result.hidden)break;
        }
        traffic?.(time);pose(depth);draw();
      }
      if(result.hidden)raf=requestAnimationFrame(loop);
    }
    phase('deck');raf=requestAnimationFrame(loop);
  }
  return {open};
})();
