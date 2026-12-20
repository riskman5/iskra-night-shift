// Three shelves behind glass, with an independently driven spiral in each slot.
window.iskraVending=function(T){
  const {PI,cos,sin,min,max,abs}=Math,tau=2*PI;
  const clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const catalog=[
    ['coffee','Кофе','#8b4937','#482737'],
    ['cocoa','Какао','#e45668','#7b2542'],
    ['tea','Чай','#c57832','#8d391e'],
    ['orange','Сок','#ff9921','#e95318'],
    ['berry','Морс','#ac418d','#5f276f'],
    ['water','Вода','#22afeb','#134eb7'],
    ['nuts','Орехи','#cc792f','#914127'],
    ['cookie','Печенье','#6574da','#413584'],
    ['waffle','Вафли','#e6423b','#912338']
  ];
  const slots=catalog.map(([id,name],i)=>({id,name,x:-.415+i%3*.273,y:1.55-Math.floor(i/3)*.365}));
  const yellow=0xffd433,night=0x141d2e,steel=0x9eaec8;
  function texture(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function type(g,text,x,y,size,color,weight=800){
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.font=weight+' '+size+'px Onest,Arial,sans-serif';g.fillText(text,x,y);
  }
  function oval(g,x,y,w,h,fill,a=0){
    g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill();
  }
  function rounded(g,x,y,w,h,r,c){
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  // Product artwork is drawn once at full resolution, then mapped to the
  // curved cups, cans and foil pouches. The same atlas holds cabinet signs.
  const atlas=texture(1536,1536,g=>{
    g.fillStyle='white';g.fillRect(0,0,1536,1536);
    for(let i=0;i<9;i++){
      const [,label,a,b]=catalog[i];
      g.save();g.translate(i%3*320,Math.floor(i/3)*396);
      g.beginPath();g.rect(0,0,320,396);g.clip();
      const d=g.createLinearGradient(0,0,0,396);d.addColorStop(0,a);d.addColorStop(1,b);
      g.fillStyle=d;g.fillRect(0,0,320,396);
      oval(g,20,391,225,96,'#ffffff27',.05);
      oval(g,296,371,226,76,'#ffffff29',-.3);
      for(let j=0;j<20;j++)oval(g,(j*157)%320,(j*57)%396,4,4,'#ffffff55');
      g.translate(160,139);
      oval(g,0,0,91,91,'#fff0c9');
      if(i===0){
        for(const [x,y,t] of [[-27,-17,-.6],[27,21,.58]]){
          oval(g,x,y,32,55,'#542415',t);oval(g,x,y,5,50,'#d39054',t);
        }
      }else if(i===1){
        g.rotate(-.43);
        for(const x of [-47,3])for(const y of [-58,-2]){
          rounded(g,x,y,47,54,6,'#562924');rounded(g,x+5,y+5,35,38,5,'#99523b');
        }
        g.rotate(.43);
      }else if(i===2){
        oval(g,-30,-16,26,52,'#d9841e',-.7);oval(g,31,-13,28,58,'#b7461b',.61);
        oval(g,0,43,5,25,'#934921',-.1);
      }else if(i===3){
        oval(g,0,0,80,80,'#ffb023');oval(g,0,0,73,73,'#fff0ac');
        for(let j=0;j<8;j++){
          g.beginPath();g.moveTo(5,2);g.arc(0,0,64,.04,.74);g.fillStyle='#fe8116';g.fill();g.rotate(PI/4);
        }
      }else if(i===4){
        for(const [x,y,c] of [[0,-37,'#a2336f'],[-35,18,'#cf2852'],[31,24,'#572367']]){
          oval(g,x,y,37,37,c);oval(g,x-9,y-14,10,7,'#ffffffa1',-.5);
        }
      }else if(i===5){
        g.fillStyle='#1789e5';g.beginPath();g.moveTo(0,-77);g.bezierCurveTo(-144,88,144,88,0,-77);g.fill();
        oval(g,-24,23,7,17,'white',-.44);
      }else if(i===6){
        for(const [x,y,t] of [[-35,-9,-.35],[22,-26,.6],[19,41,1.3]]){
          oval(g,x,y,25,42,'#ba652c',t);oval(g,x-4,y,8,35,'#f9b555',t);
        }
      }else if(i===7){
        oval(g,0,0,71,71,'#e09942');
        for(let j=0;j<8;j++)oval(g,sin(j*2.7)*(18+j*5),cos(j*2.7)*(18+j*5),11,9,'#75361e');
      }else{
        g.rotate(-.4);rounded(g,-56,-61,112,122,10,'#da711a');
        for(let j=0;j<4;j++)for(let k=0;k<4;k++)rounded(g,-50+j*26,-53+k*28,20,20,3,'#ffca55');
        g.rotate(.4);
      }
      type(g,label,0,162,i===7?48:58,'#fff');g.restore();
      g.save();g.translate(965,90*i);g.fillStyle='#1f2c46';g.fillRect(0,0,420,90);
      rounded(g,8,7,77,76,11,'#ffdc54');type(g,i+1,47,48,59,'#111a2b');
      type(g,label,249,47,52,'#f3f6ff',680);g.restore();
    }
    g.fillStyle='#111b2d';g.fillRect(960,820,460,380);
    for(let j=0;j<9;j++){
      const x=970+j%3*150,y=830+Math.floor(j/3)*121;
      rounded(g,x,y,138,108,20,'#445069');
      rounded(g,x,y,138,98,20,'#f1f3f8');type(g,j+1,x+69,y+52,74,'#131d31');
    }
    // Narrow illuminated header, shield, contactless symbol and speaker grille.
    g.fillStyle='#ffdc43';g.fillRect(0,1200,1280,206);
    g.fillStyle='#172238';g.beginPath();g.moveTo(68,1243);g.lineTo(193,1243);
    g.lineTo(193,1308);g.quadraticCurveTo(193,1350,130,1371);
    g.quadraticCurveTo(68,1350,68,1308);g.fill();
    g.fillStyle='#ffdc43';g.fillRect(88,1264,85,21);g.fillRect(119,1277,23,56);
    type(g,'ПЕРЕКУС',641,1313,148,'#111b2d',900);
    for(let j=0;j<3;j++){
      g.strokeStyle='#111b2d';g.lineWidth=12;
      g.beginPath();g.moveTo(1070+51*j,1350);g.lineTo(1104+51*j,1261);g.stroke();
    }
    g.fillStyle='#152036';g.fillRect(1288,1211,232,218);
    for(let j=0;j<4;j++){
      g.strokeStyle='#ffdf56';g.lineCap='round';g.lineWidth=10;
      g.beginPath();g.arc(1347,1322,30+32*j,-.59,.59);g.stroke();
    }
    g.fillStyle='#1d2534';g.fillRect(0,1416,1194,120);
    for(let j=0;j<4;j++)for(let k=0;k<42;k++)oval(g,20+28*k,1432+27*j,9,9,'#07101e');
  });
  const lit=new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.46,metalness:.065,side:T.DoubleSide});
  const light=new T.MeshBasicMaterial({map:atlas,vertexColors:true,side:T.DoubleSide});
  const gleam=texture(256,256,g=>{
    const d=g.createLinearGradient(0,0,256,152);
    for(const [x,a] of [[0,.09],[.37,.024],[.371,.136],[.432,.09],[.433,.03],[.46,.03],[.462,.1],[.48,.11],[.481,.025],[1,.118]])
      d.addColorStop(x,'rgba(188,220,255,'+a+')');
    g.fillStyle=d;g.fillRect(0,0,256,256);
  });
  const glass=new T.MeshBasicMaterial({map:gleam,transparent:true,depthWrite:false});
  const resources=new Set([atlas,lit,light,glass,gleam]);
  function part(parts,geo,c,x=0,y=0,z=0,image=null){
    const g=geo.index?geo.toNonIndexed():geo;
    const a=g.attributes.uv,t=new T.Color(c),rgb=[];
    for(let i=0;i<a.count;i++){
      if(image){
        const [u,v,w,h]=image;
        a.setXY(i,(u+w*a.getX(i))/1536,1-(v+h*(1-a.getY(i)))/1536);
      }else a.setXY(i,.967,.44);
      rgb.push(t.r,t.g,t.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.translate(x,y,z);parts.push(g);
  }
  const block=(p,c,x,y,z,w,h,d,r)=>part(p,r?new T.RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z);
  const sign=(p,x,y,z,w,h,uv)=>part(p,new T.PlaneGeometry(w,h),0xffffff,x,y,z,uv);
  function join(parts){
    const g=T.mergeGeometries(parts);resources.add(g);return g;
  }
  function mesh(parent,g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  function product(i){
    const parts=[],base=catalog[i][2],tile=[(i%3)*320+3,Math.floor(i/3)*396+3,314,390];
    if(i<6){
      const cup=i<3,rt=cup?.075:.068,rb=cup?.055:.068;
      part(parts,new T.CylinderGeometry(rt,rb,.195,24),base);
      // Only the front arc carries the print, keeping it legible at the sides.
      part(parts,new T.CylinderGeometry(rt+.001,rb+.001,.194,20,1,true,-1.47,2.94),0xffffff,0,0,0,tile);
      for(const s of [-1,1]){
        const r=s>0?rt:rb;
        part(parts,new T.CylinderGeometry(r+.003,r+.004,cup&&s>0?.019:.009,24),
          cup?0x352535:0xceddec,0,s*.098,0);
      }
      if(cup)part(parts,new T.CylinderGeometry(.065,.074,.009,24),0x554055,0,.111,0);
      else part(parts,new T.TorusGeometry(.016,.004,5,14).rotateX(PI/2),steel,0,.104,0);
    }else{
      block(parts,base,0,0,0,.152,.181,.077,.015);
      sign(parts,0,0,.039,.14,.174,tile);
      for(const s of [-1,1]){
        block(parts,base,0,s*.093,0,.161,.019,.034,.004);
        for(let j=0;j<13;j++)block(parts,0xffd099,(j-6)*.012,s*.094,.017,.002,.011,.002);
      }
    }
    return join(parts);
  }
  function spiral(){
    const parts=[],p=[],ix=[],uv=[],n=72;
    for(let j=0;j<=n;j++)for(let i=0;i<=5;i++){
      const t=j/n,a=t*tau*2.85+.9,b=i/5*tau,r=.106+.005*cos(b),k=p.length/3;
      p.push(r*sin(a),-r*cos(a),-.25+t*.439+.005*sin(b));
      uv.push(0,0);
      if(i&&j)ix.push(k-7,k-6,k,k-7,k,k-1);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    part(parts,g,0x8997af);
    part(parts,new T.SphereGeometry(.011,8,6),yellow,...p.slice(-3));
    return join(parts);
  }
  const products=catalog.map((_,i)=>product(i)),coil=spiral(),frame=[],glints=[];
  // Cabinet. The dispensing channel in front of the shelves is left open.
  block(frame,night,0,1.04,-.22,1.26,2.02,.418,.044);
  for(const s of [-1,1]){
    block(frame,night,s*.59,1.04,.183,.08,2.01,.46,.017);
    // Keep the side sheet 10 mm proud of the chassis, and the louvres
    // another 6 mm beyond it. Coplanar faces flicker through the lounge door.
    block(frame,yellow,s*.626,1.083,-.005,.028,1.783,.782,.012);
    block(frame,0x080f20,s*.425,.045,0,.204,.09,.63,.017);
    block(frame,0x28344a,s*.585,1.16,.403,.073,1.34,.039,.013);
    block(glints,0xffe890,s*.584,1.17,.423,.013,1.30,.006);
    for(let j=0;j<8;j++)block(frame,0x354158,s*.63,.25+j*.043,-.17,.032,.019,.36);
  }
  block(frame,night,0,1.92,.166,1.251,.26,.517,.028);
  block(frame,yellow,0,1.92,.366,1.24,.222,.12,.026);
  sign(glints,0,1.92,.427,1.148,.188,[3,1204,1270,192]);
  block(frame,0x0b1628,-.138,1.21,.002,.856,1.178,.067);
  for(const x of [-.545,.262]){
    block(glints,0xade8ff,x,1.219,.071,.016,1.122,.016);
    block(frame,0x3c4861,x,1.22,.058,.031,1.139,.034);
  }
  for(let i=0;i<3;i++){
    const y=slots[i*3].y;
    block(frame,0x0d1523,-.14,y-.146,.127,.843,.064,.207);
    block(frame,steel,-.14,y-.115,.206,.844,.01,.054);
    block(glints,0xd3eeff,-.14,y+.172,.178,.81,.009,.037);
    for(let j=0;j<3;j++){
      const k=i*3+j,x=slots[k].x;
      sign(glints,x,y-.147,.232,.246,.05,[970,90*k+3,408,83]);
    }
  }
  block(frame,0x162134,.426,1.14,.2,.29,1.32,.432,.017);
  block(frame,0x303e55,.42,1.172,.414,.234,1.142,.018,.009);
  block(frame,night,.42,1.535,.42,.222,.222,.014,.006);
  for(let i=0;i<9;i++){
    const j=i%3,k=Math.floor(i/3),x=.42+.071*(j-1),y=1.21-.061*(k-1);
    block(frame,0x101a2d,x,y,.424,.069,.056,.011,.003);
    sign(glints,x,y,.43,.065,.054,[971+150*j,830+121*k,137,109]);
  }
  sign(glints,.42,.966,.428,.139,.129,[1291,1219,220,202]);
  block(frame,0x081521,.42,.799,.421,.18,.047,.016,.006);
  block(glints,yellow,.42,.795,.43,.127,.008,.001);
  // Recessed collection tray with a lip in front, plus the compressor grille.
  block(frame,night,0,.165,.183,1.24,.247,.45,.025);
  block(frame,0x29354b,0,.542,.188,1.21,.134,.45,.016);
  block(frame,night,.423,.38,.187,.295,.26,.44);
  block(frame,0x080e1b,-.139,.382,.018,.842,.235,.097);
  block(frame,0x46546b,-.139,.285,.221,.84,.025,.351);
  block(frame,yellow,-.139,.306,.409,.84,.036,.034,.008);
  block(glints,0xffedb5,-.139,.474,.273,.807,.012,.072);
  sign(frame,-.142,.157,.415,.83,.089,[6,1421,1186,109]);
  block(glints,yellow,.415,.143,.415,.118,.016,.01);
  const cabinet=join(frame),signs=join(glints);
  const windowpane=new T.PlaneGeometry(.831,1.188);resources.add(windowpane);
  const stock=[];
  slots.forEach(({x,y},i)=>{
    stock.push(products[i].clone().translate(x,y,.115),coil.clone().translate(x,y,0));
  });
  const shelf=join(stock);
  const display=texture(256,256,g=>{
    g.fillStyle='#0c1527';g.fillRect(0,0,256,256);
    type(g,'1–9',128,104,89,'#ffde45');type(g,'ВЫБОР',128,190,34,'#c6def2');
  });
  const panel=new T.MeshBasicMaterial({map:display});
  const screen=new T.PlaneGeometry(.194,.194);
  resources.add(display);resources.add(panel);resources.add(screen);
  function body(){
    const root=new T.Group();root.name='Автомат с перекусами';
    mesh(root,cabinet,lit);mesh(root,signs,light);
    mesh(root,windowpane,glass,-.135,1.195,.399);
    return root;
  }
  function build(){
    const root=body();mesh(root,shelf,lit);
    mesh(root,screen,panel,.42,1.535,.429);return root;
  }
  let active;
  function open({renderer,done,reduce=false,sound=true}){
    if(active)return;
    const canvas=renderer.domElement,host=canvas.parentElement,oldFocus=document.activeElement;
    const overlay=document.createElement('div'),events=new AbortController();
    overlay.id='snackWrap';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Перекус');
    overlay.innerHTML=`
<style>
#snackWrap{position:fixed;inset:0;z-index:10000;overflow:hidden;text-align:left;touch-action:none;user-select:none;isolation:isolate;
font:500 clamp(15px,1.35vw,22px)/1.31 Onest,Arial,sans-serif;color:#f7f8ff;text-shadow:none}
#snackWrap [hidden]{display:none!important}
#snackWrap button{cursor:pointer;min-height:0;min-width:0;margin:0;padding:0;box-shadow:none;text-shadow:none;font:inherit;letter-spacing:normal;color:inherit;
 background:none;border:0;place-content:center;touch-action:manipulation;transition:none;transform:none;display:grid;box-sizing:border-box}
#snackWrap button:focus-visible,#snackWrap [tabindex]:focus-visible{outline:2px solid #fff;outline-offset:3px}
#snackWrap .vExit{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));width:45px;height:45px;
 border:1px solid #fdfaff47;border-radius:12px;background:#141e35ad;font:400 27px Arial;z-index:4}
#snackWrap .vHit{position:absolute;border-radius:10%;z-index:2}
#snackWrap .vHit:hover{background:#fffffe0e}
#snackWrap .vHit[aria-pressed=true]{border:2px solid #ffdb42;box-shadow:0 0 16px #ffcc3440,inset 0 0 12px #ffc84e31}
#snackWrap .vHit:disabled{cursor:default}
#snackWrap .vRead{position:absolute;display:flex;flex-direction:column;justify-content:center;gap:clamp(10px,2.4vh,24px)}
#snackWrap .vRead h2{color:#fff;font:750 clamp(32px,4.7vw,72px)/1.08 Onest,Arial,sans-serif;letter-spacing:-.043em;margin:0}
#snackWrap .vBonus{color:#ffde62;font-size:.95em}
#snackWrap .vHint{font-size:1em;max-width:23em;min-height:2.6em;margin:0;color:#d9e3f7;text-wrap:pretty}
#snackWrap .vButton{position:relative;width:100%;border-radius:16px;background:#ffdd43;color:#161b28;font-weight:730;padding:.87em .35em;
 min-height:50px;min-width:135px}
#snackWrap .vButton:hover{background:#ffe97a}
#snackWrap .vButton:disabled{cursor:default;background:#354460;color:#c7d4ee}
#snackWrap .vMeter{position:relative;height:35px;display:flex;align-items:center;padding:0;touch-action:none}
#snackWrap .vMeter:before,#snackWrap .vGoal{content:"";position:absolute;left:0;right:0;height:15px;background:#465877;border-radius:6px}
#snackWrap .vGoal{background:#ffd842;right:auto}
#snackWrap .vNeedle{position:absolute;left:0;height:32px;width:5px;border-radius:3px;background:#fff;margin-left:-2px;box-shadow:0 0 2px #000,0 0 12px #ffffff90}
#snackWrap .vClaim{position:absolute;border:2px solid #ffdb42;border-radius:9px;box-shadow:0 0 20px #ffcc3457}
#snackWrap.narrow .vRead{gap:9px;text-align:center}
#snackWrap.narrow .vHint{margin:auto;min-height:0;font-size:14px}
#snackWrap.narrow h2{font-size:clamp(24px,4.2vh,36px)}
#snackWrap.narrow .vButton{min-height:44px;padding:12px 0}
@media(max-height:500px){
  #snackWrap .vRead{gap:8px;font-size:14px}
  #snackWrap .vRead h2{font-size:29px}
  #snackWrap .vButton{min-height:42px}
}
</style>
<button type="button" class="vExit" aria-label="Закрыть">×</button>
<div class="vItems"></div>
<button type="button" class="vClaim" aria-label="Забрать из лотка" hidden></button>
<div class="vRead"><h2 aria-live="polite"></h2>
<span class="vBonus">+30% к скорости на минуту</span>
<p class="vHint" aria-live="polite"></p>
<div class="vMeter" hidden><span class="vGoal"></span><span class="vNeedle"></span></div>
<button type="button" class="vButton"></button></div>`;
    host.append(overlay);
    const el=s=>overlay.querySelector(s),read=el('.vRead'),meter=el('.vMeter'),marker=el('.vNeedle'),
      next=el('.vButton'),msg=el('.vHint'),claim=el('.vClaim'),goal=el('.vGoal');
    const cue=id=>{if(typeof sound==='function'?sound():sound)window.iskraBridge?.effect?.(id)};
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,12);
    scene.background=texture(768,768,g=>{
      const d=g.createRadialGradient(296,260,5,320,372,627);
      d.addColorStop(0,'#465779');d.addColorStop(.64,'#15223b');d.addColorStop(1,'#060c1b');
      g.fillStyle=d;g.fillRect(0,0,768,768);
      const f=g.createLinearGradient(0,627,0,768);f.addColorStop(0,'#cadfff00');f.addColorStop(1,'#84aafb24');
      g.fillStyle=f;g.fillRect(0,620,768,148);
    });
    const root=body();scene.add(root,new T.HemisphereLight(0xfffcf8,0xb4cdf8,1.83));
    for(const [color,power,x,y,z] of [[0xfff1de,2.14,-4,4,4],[0xa2d3ff,1.31,5,2,1]]){
      const key=new T.DirectionalLight(color,power);key.position.set(x,y,z);scene.add(key);
    }
    const dynamic=texture(256,256,()=>{}),info=new T.MeshBasicMaterial({map:dynamic});
    mesh(root,screen,info,.42,1.535,.429);
    const coils=[],items=[],buttons=[];
    let id=0,mode='pick',last=0,t=0,misses=0,needle=0,lo=0,hi=0,frameId,dirty=true;
    const setState=(s,text,caption)=>{
      mode=overlay.dataset.state=s;t=0;dirty=true;
      const picking=s==='pick'||s==='retry',spinning=s==='spin';
      next.textContent=caption;msg.textContent=text;next.disabled=s==='drop';
      claim.hidden=s!=='ready';meter.hidden=!spinning;
      buttons.forEach((b,j)=>{
        b.disabled=keypad[j].disabled=!picking;
        b.setAttribute('aria-pressed',String(j===id&&s!=='ready'&&s!=='drop'));
      });
      const ctx=dynamic.image.getContext('2d');
      ctx.fillStyle='#0a1525';ctx.fillRect(0,0,256,256);
      type(ctx,s==='ready'?'↓':String(id+1),128,99,124,'#ffde45');
      type(ctx,s==='ready'?'ЗАБЕРИ':spinning?'ВРАЩЕНИЕ':s==='drop'?'ВЫДАЧА':slots[id].name.toUpperCase(),128,201,34,'#e3f4ff');
      dynamic.needsUpdate=true;
    };
    function select(i,quiet=false){
      if(mode!=='pick'&&mode!=='retry')return;
      if(!quiet)cue('steel');
      id=i;misses=0;overlay.dataset.item=slots[i].id;
      el('h2').textContent=slots[i].name;
      setState('pick','Выбери товар на полке или нажми цифру от 1 до 9.','Крутить спираль');
    }
    slots.forEach(({x,y,name},i)=>{
      items.push(mesh(root,products[i],lit,x,y,.115));
      coils.push(mesh(root,coil,lit,x,y,0));
      const b=document.createElement('button');b.type='button';b.className='vHit';
      b.setAttribute('aria-label',(i+1)+' · '+name);b.onclick=()=>select(i);
      el('.vItems').append(b);buttons.push(b);
    });
    function point(x,y,z){
      const p=new T.Vector3(x,y,z).project(camera);
      return [(p.x+1)*overlay.clientWidth/2,(1-p.y)*overlay.clientHeight/2];
    }
    function area(b,x,y,z,w,h){
      const [l,top]=point(x-w/2,y+h/2,z),[r,bottom]=point(x+w/2,y-h/2,z);
      Object.assign(b.style,{left:l+'px',top:top+'px',width:(r-l)+'px',height:(bottom-top)+'px'});
    }
    const keypad=[];
    for(let i=0;i<9;i++){
      const b=document.createElement('button');b.className='vHit';b.type='button';
      b.tabIndex=-1;b.setAttribute('aria-hidden','true');b.onclick=()=>select(i);
      el('.vItems').append(b);keypad.push(b);
    }
    function fit(){
      const w=overlay.clientWidth,h=overlay.clientHeight;
      if(!w||!h)return;
      renderer.setSize(w,h,false);
      const narrow=w<min(730,h*.93),width=min(narrow?w-42:w*.367,398);
      overlay.classList.toggle('narrow',narrow);
      read.style.width=width+'px';
      let left,cy,avail;
      if(narrow){
        const bottom=max(210,min(h*.31,268));
        left=w/2;cy=(h-bottom)*.5+23;avail=min(h-bottom-45,w*1.38);
        Object.assign(read.style,{left:(w-width)/2+'px',top:(h-bottom+2)+'px',height:(bottom-18)+'px'});
      }else{
        const gap=min(w*.066,101);
        avail=min(h*.927,(w-width-gap-64)*1.46);cy=h*.5;
        left=(w-width-gap)/2;
        Object.assign(read.style,{left:(left+avail*.285+gap)+'px',top:'0',height:h+'px'});
      }
      camera.position.set(.52,1.244,3.55);camera.lookAt(0,1.02,0);
      camera.fov=360/PI*Math.atan(1.055*h/(3.08*avail));
      camera.setViewOffset(w,h,w/2-left,h/2-cy,w,h);camera.updateMatrixWorld();
      slots.forEach(({x,y},i)=>{
        area(buttons[i],x,y-.024,.21,.259,.313);
        area(keypad[i],.42+(i%3-1)*.071,1.21+(1-Math.floor(i/3))*.061,.428,.071,.061);
      });
      area(claim,-.14,.383,.409,.853,.205);dirty=true;
    }
    function turn(value){
      needle=clamp(value);marker.style.left=needle*100+'%';
      if(reduce)meter.setAttribute('aria-valuenow',String(Math.round(100*needle)));
      coils[id].rotation.z=-needle*tau*.73;dirty=true;
    }
    function press(){
      if(mode==='drop')return;
      if(mode==='ready'){cue('arrival');finish(slots[id].id);return}
      if(mode==='spin'){
        if(needle<lo||needle>hi){
          cue('wood');misses++;coils[id].rotation.z=0;
          setState('retry','Спираль не дошла до выдачи. Попробуй ещё раз.','Попробовать ещё');
        }else{
          cue('brew');
          setState('drop','Товар падает в лоток.','Выдача…');
        }
        return;
      }
      const target=.39+((id*17+2)%8)*.047,margin=min(.25,.135+misses*.045);
      lo=target-margin;hi=target+margin;
      goal.style.left=lo*100+'%';goal.style.width=(hi-lo)*100+'%';
      setState('spin',reduce?'Передвинь метку в жёлтую зону касанием или стрелками.':'Нажми «Стоп», когда метка окажется в жёлтой зоне.',reduce?'Выдать':'Стоп');
      turn(0);cue('steel');
    }
    if(reduce){
      meter.setAttribute('role','slider');meter.tabIndex=0;
      meter.setAttribute('aria-label','Поворот спирали');
      const adjust=e=>{
        const r=meter.getBoundingClientRect();
        turn((e.clientX-r.left)/r.width);
      };
      meter.onpointerdown=e=>{meter.setPointerCapture(e.pointerId);adjust(e)};
      meter.onpointermove=e=>{if(meter.hasPointerCapture(e.pointerId))adjust(e)};
    }
    next.onclick=press;claim.onclick=press;
    el('.vExit').onclick=()=>finish(null);
    function key(e){
      e.stopImmediatePropagation();
      if(e.type==='keyup')return;
      const k=e.code;
      if(k==='Tab'){
        const all=[...overlay.querySelectorAll('button:not([disabled]):not([hidden]),[role=slider]:not([hidden])')].filter(o=>o.tabIndex>=0);
        e.preventDefault();all[(all.indexOf(document.activeElement)+(e.shiftKey?-1:1)+all.length)%all.length].focus();
        return;
      }
      if(k==='Escape'){e.preventDefault();finish(null);return}
      if(['Space','Enter','NumpadEnter','KeyE'].includes(k)){
        e.preventDefault();
        if(!e.repeat){
          if(document.activeElement===el('.vExit'))finish(null);
          else if(buttons.includes(document.activeElement)&&document.activeElement.getAttribute('aria-pressed')!=='true')document.activeElement.click();
          else press();
        }
        return;
      }
      const n=k.match(/^(?:Digit|Numpad)([1-9])$/);
      if(n){e.preventDefault();if(!e.repeat)select(Number(n[1])-1);return}
      const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:3,ArrowUp:-3,KeyA:-1,KeyD:1,KeyS:3,KeyW:-3}[k];
      if(!step)return;
      e.preventDefault();
      if(mode==='spin'&&reduce)turn(needle+.05*Math.sign(step));
      else if(!e.repeat)select((id+step+9)%9);
    }
    for(const event of ['keydown','keyup'])window.addEventListener(event,key,{capture:true,signal:events.signal});
    function tick(now){
      if(!document.hidden)t+=last?min(.065,(now-last)/1000):0;
      last=now;
      if(mode==='spin'&&!reduce)turn(1-abs(1-t/(.99+min(3,misses)*.16)%2));
      if(mode==='drop'){
        const pack=items[id],slot=slots[id],travel=reduce?2:t;
        const push=smooth(travel/.39),height=slot.y-.385;
        const flight=Math.sqrt(2*height/9.81),elapsed=max(0,travel-.39);
        const fall=clamp(elapsed/flight),bounce=clamp((elapsed-flight)/.23);
        coils[id].rotation.z=-tau*(needle*.73+push*(1-needle*.73));
        pack.position.z=.115+.198*push;
        pack.position.y=slot.y-height*fall*fall+.037*sin(bounce*PI);
        pack.rotation.z=.12*push+.98*fall;
        pack.rotation.x=-.11*push+.36*fall;
        if(elapsed>=flight+.23){
          cue('steel');setState('ready','Забери покупку из нижнего лотка.','Забрать');
        }
        dirty=true;
      }
      if(dirty){renderer.render(scene,camera);dirty=false}
      frameId=requestAnimationFrame(tick);
    }
    const watch=new ResizeObserver(fit);
    function finish(id,notify=true){
      if(!active)return;
      active=null;events.abort();watch.disconnect();cancelAnimationFrame(frameId);
      dynamic.dispose();info.dispose();scene.background.dispose();
      overlay.remove();oldFocus?.focus?.({preventScroll:true});
      if(notify)done(id);
    }
    active=finish;
    canvas.addEventListener('webglcontextlost',()=>finish(null),{signal:events.signal});
    watch.observe(overlay);select(0,true);fit();next.focus({preventScroll:true});
    frameId=requestAnimationFrame(tick);
  }
  function dispose(){
    if(active)active(null,false);
    for(const o of resources)o.dispose();
    resources.clear();
  }
  return {build,open,dispose};
};
