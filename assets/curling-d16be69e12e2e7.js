// The rink is centred at the origin. Stones travel towards -Z.
window.iskraCurlingPhysics=(()=>{
  const {min,max,abs,hypot,sqrt,sin,cos}=Math;
  const radius=.222,diameter=2*radius,start=5.85,button=-4.65,length=start-button;
  const drag=2.8,limit=1.8+radius;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  const create=()=>[];
  function launch(stones,side,aim,power,curl){
    const target=clamp(aim,-2.5,2.5);
    // Eight power steps add one metre of stopping distance on level ice.
    const speed=sqrt(2*drag*(length+(clamp(power,0,100)-70)/8));
    const scale=speed/hypot(target,length);
    const stone={x:0,z:start,vx:target*scale,vz:-length*scale,angle:0,side,out:false,
      curl:Math.sign(curl||0),releaseSpeed:speed};
    stones.push(stone);
    return stone;
  }
  function glide(s,dt,brushed){
    const v=hypot(s.vx,s.vz);
    if(!v)return;
    // Brushing the running line reduces friction until the first impact.
    const resistance=brushed?drag*.90:drag;
    const t=min(dt,v/resistance),next=max(0,v-resistance*dt);
    const distance=(v+next)*t/2;
    // Curvature increases as the stone slows. Rotate at mid-step to keep
    // both the path length and the stopping point independent of frame rate.
    const u=s.curl ? (brushed?.61:1)*resistance*t/s.releaseSpeed : 0;
    const turn=u ? .86*s.curl*u*max(0,1-(v+next)/(2*s.releaseSpeed)) : 0;
    const c=cos(turn/2),d=sin(turn/2);
    const x=(s.vx*c-s.vz*d)/v,z=(s.vx*d+s.vz*c)/v;
    s.x+=x*distance;s.z+=z*distance;
    if(s.curl)s.angle-=s.curl*distance*.84;
    if(!next){s.vx=s.vz=0;return}
    s.vx=(x*c-z*d)*next;s.vz=(x*d+z*c)*next;
  }
  function collide(a,b,onHit){
    const dx=b.x-a.x,dz=b.z-a.z;
    if(dx*dx+dz*dz>=diameter*diameter)return;
    const dist=hypot(dx,dz),nx=dist?dx/dist:0,nz=dist?dz/dist:-1;
    const gap=(diameter-dist)/2;
    a.x-=nx*gap;a.z-=nz*gap;b.x+=nx*gap;b.z+=nz*gap;
    const closing=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
    if(closing<=0)return;
    // Equal masses, 90% restitution. The tangent velocity survives a glancing blow.
    const push=.95*closing;
    a.vx-=nx*push;a.vz-=nz*push;b.vx+=nx*push;b.vz+=nz*push;
    a.hit=b.hit=true;
    if(a.curl)a.curl*=.24;
    if(b.curl)b.curl*=.24;
    onHit?.((a.x+b.x)/2,(a.z+b.z)/2,closing);
  }
  const outside=s=>abs(s.x)+radius>=2.6||abs(s.z)+radius>=7.8;
  function step(stones,dt,onHit,brush=false){
    // Even the hardest shot travels less than 4 cm per collision check.
    const count=max(1,Math.ceil(dt*240)),h=dt/count;
    let moving=false;
    for(let n=0;n<count;n++){
      moving=false;
      // Most stones in Pavel's trial lines stay still. They can still
      // receive an impact below, but have no friction or spin to integrate.
      for(let i=0;i<stones.length;i++){
        const s=stones[i];
        if(!s.out&&(s.vx||s.vz))glide(s,h,brush&&!s.hit&&i===stones.length-1);
      }
      for(let i=0;i<stones.length;i++){
        const s=stones[i];
        if(s.out)continue;
        for(let j=0;j<i;j++)if(!stones[j].out)collide(s,stones[j],onHit);
      }
      for(const s of stones){
        if(s.out)continue;
        if(outside(s)){
          s.out=true;s.vx=s.vz=0;
        }else if(s.vx||s.vz)moving=true;
      }
      if(!moving)break;
    }
    return moving;
  }
  function preview(aim,power,curl,board=[]){
    const s=launch([],0,aim,power,curl),path=[{x:s.x,z:s.z}];
    // Paint sparse dots, but test every physics step. A glancing hit can
    // start and end between dots. No mutation of the stones already in play.
    for(let i=1;;i++){
      glide(s,1/240,false);
      for(const stone of board){
        if(stone.out)continue;
        const x=s.x-stone.x,z=s.z-stone.z,d2=x*x+z*z;
        if(d2>=diameter*diameter)continue;
        const k=d2?diameter/sqrt(d2):0;
        path.push({x:stone.x+x*k,z:stone.z+z*k,obstacle:stone});
        return path;
      }
      const stop=outside(s)||!(s.vx||s.vz);
      if(stop||!(i%12))path.push({x:s.x,z:s.z});
      if(stop)return path;
    }
  }
  const distance=s=>hypot(s.x,s.z-button);
  function result(stones){
    const epsilon=1e-8;
    const house=stones.filter(s=>!s.out&&distance(s)<=limit+epsilon);
    const closest=house.reduce((a,b)=>!a||distance(b)<distance(a)?b:a,null);
    if(closest){
      const other=house.reduce((d,s)=>s.side===closest.side?d:min(d,distance(s)),Infinity);
      const points=house.filter(s=>distance(s)<other-epsilon).length;
      if(points)return {side:closest.side,points,closest};
    }
    return {side:-1,points:0,closest:null};
  }
  function plan(stones,random=Math.random){
    // Pavel tries draws around the centre and direct takeouts, then plays
    // the best line with a small release error. Never touch the live stones.
    let best,score=-Infinity;
    function tryShot(aim,power,curl){
      if(abs(aim)>2.5)return;
      const board=stones.map(s=>({...s}));
      launch(board,1,aim,power,curl);
      while(step(board,.05)){}
      const r=result(board);
      const value=r.closest?(r.side?1:-1)*(3*r.points+limit-distance(r.closest)):0;
      if(value>score+.09){best={aim,power,curl};score=value}
    }
    const sign=random()<.5?-1:1;
    for(const curl of [sign,0,-sign]){
      tryShot(-.74*curl,70,curl);
      if(stones.length)tryShot(-.74*curl,74,curl);
      tryShot(.68*sign-.74*curl,69,curl);
      tryShot(-.68*sign-.74*curl,69,curl);
    }
    for(const s of stones){
      if(s.out||s.side!==0||distance(s)>limit)continue;
      tryShot(s.x*length/(start-s.z),98,0);
    }
    best.aim=clamp(best.aim+(random()-.5)*.68,-2.5,2.5);
    best.power=clamp(best.power+(random()-.5)*6.4,0,100);
    return best;
  }
  // One yellow stone left. Index parity matches the teams in the 3D rack.
  const puzzles=[
    {title:'Вынос',goal:'Выбей синий за круги. Оставь жёлтый внутри.',
      layout:[[.7,-4.65]],
      solved:b=>result(b).side===0&&!result([b[0]]).closest,
      hint:b=>!b[0].hit?'Целься в синий справа. Для выноса нужна сила около 90%.':
        result([b[0]]).closest?'Синий ещё в кругах. Ударь сильнее и точно по центру камня.':
        'Жёлтый ушёл за круги. Попробуй прямой удар по центру синего.'},
    {title:'Подбивка',goal:'Подтолкни жёлтый слева ближе всех к центру.',
      layout:[[.76,-4.65],[-.48,-2.8],[.5,-2.14]],
      solved:b=>b[1].hit&&result(b).closest===b[1],
      hint:b=>!b[1].hit?'Направь бросок на жёлтый слева. Стрелка покажет, куда он поедет.':
        b[1].z<button-.5?'Слишком далеко. Снизь силу примерно до 70%.':
        'Поверни стрелку на жёлтом камне к центру кругов. Хватит силы 70%.'},
    {title:'Обход',goal:'С подкруткой встань ближе всех без касаний.',
      layout:[[.4,-4.75],[.15,-1.94],[.8,-2.1],[1.62,-4.52],[-1.23,-4.4]],
      solved:b=>b.at(-1).curl&&!b.at(-1).hit&&result(b).closest===b.at(-1),
      hint:b=>b.at(-1).hit?'Обойди заслон слева. Подкрутка вправо вернёт камень к центру.':
        'Целься на 0,8 м левее, подкрути вправо. Проверь, где закончится пунктир.'}
  ];
  function setup(index){
    return puzzles[index].layout.map(([x,z],i)=>({x,z,side:1-i%2,vx:0,vz:0,angle:0,curl:0,out:false}));
  }
  return {create,launch,step,plan,result,preview,puzzles,setup};
})();

// A compact curling sheet for the winter garden. All measurements are in metres.
(()=>{
  const {PI,cos,sin}=Math,tau=2*PI;
  function pool(g,x,z,a,b,color){
    g.save();g.translate(x,z);g.scale(a,b);
    const d=g.createRadialGradient(0,0,0,0,0,1);
    d.addColorStop(0,color);d.addColorStop(1,color.slice(0,7)+'00');
    g.fillStyle=d;g.fillRect(-1,-1,2,2);g.restore();
  }
  const lights=Array.from({length:11},(_,i)=>(i-5)*1.48);
  // Render the same linework at the density needed by each view.
  function paintIce(g,w,h){
    const flat=w<=320;
    let seed=8077;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    g.translate(w/2,h/2);g.scale(w/5.2,w/5.2);
    const base=g.createLinearGradient(-2.6,0,2.6,0);
    for(const [x,c] of [[0,'#5792b5'],[.14,'#bce0ee'],[.37,'#d7e9f4'],[.62,'#d9effc'],[.86,'#b5dcec'],[1,'#578eb8']])base.addColorStop(x,c);
    g.fillStyle=base;g.fillRect(-2.6,-7.8,5.2,15.6);
    function circle(x,z,r,c){
      g.beginPath();g.arc(x,z,r,0,tau);g.fillStyle=c;g.fill();
    }
    // The paint is under the ice. Scratches and glints cross the rings.
    function ring(inner,outer,colors){
      const ink=g.createRadialGradient(0,-4.65,inner,0,-4.65,outer);
      colors.forEach((c,i)=>ink.addColorStop(i/(colors.length-1),c));
      circle(0,-4.65,outer,ink);
    }
    ring(1.2,1.8,['#154080','#1778ba','#15599b','#102f69']);
    ring(.6,1.2,['#c7deee','#f8fcff','#eefaff']);
    ring(.155,.6,['#fc6047','#df2932','#aa1836']);
    circle(0,-4.65,.155,'#fff8e4');
    g.fillStyle='#153e73b8';g.fillRect(-.012,-7.8,.024,13.65);
    for(const z of [-6.45,-4.65,5.85])g.fillRect(-2.6,z-.011,5.2,.022);
    for(const z of [-1.76,2.92]){
      g.fillStyle='#bc3345';g.fillRect(-2.6,z-.042,5.2,.084);
      g.fillStyle='#fff9';g.fillRect(-2.6,z+.042,5.2,.009);
    }
    // The button and distance ticks are engraved under the clear topcoat.
    circle(0,-4.65,.052,'#103467');
    g.save();g.translate(0,-4.65);
    for(const [r,c] of [[1.71,'#acd9ff99'],[1.12,'#3163995c'],[.54,'#ffe4cc87']]){
      g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=.018;g.strokeStyle=c;g.stroke();
    }
    g.fillStyle='#e0faffe0';
    for(let i=0;i<48;i++){
      if(i%6===0){
        g.beginPath();g.moveTo(0,1.31);g.lineTo(-.075,1.56);
        g.lineTo(0,1.7);g.lineTo(.075,1.56);g.closePath();g.fill();
      }else g.fillRect(-.016,1.71-(i%3?.085:.19),.032,i%3?.085:.19);
      g.rotate(tau/48);
    }
    g.restore();
    function crystal(x,z,size){
      g.save();g.translate(x,z);g.scale(size,size);
      g.strokeStyle='#3b83ae99';g.lineWidth=.09;g.beginPath();
      for(let j=0;j<6;j++){
        g.moveTo(0,0);g.lineTo(0,1);
        g.moveTo(-.26,.72);g.lineTo(0,.5);g.lineTo(.26,.72);
        g.moveTo(0,.36);g.lineTo(.31,.18);
        g.rotate(PI/3);
      }
      g.stroke();g.restore();
    }
    for(const side of [-1,1]){
      g.fillStyle='#18477c8a';g.fillRect(side*2.38-.012,-7.8,.024,15.6);
      g.fillStyle='#fffc';g.fillRect(side*2.42-.009,-7.8,.018,15.6);
      for(let j=0;j<37;j++){
        const n=j%3===0?.174:.079;
        g.fillStyle='#254d81a1';g.fillRect(side*2.35-(side>0?n:0),-7.2+j*.4,n,.024);
      }
      crystal(side*1.7,-2.62,.39);
      crystal(side*1.26,-2.37,.15);
      crystal(side*1.7,1.35,.35);
      crystal(side*1.28,1.7,.137);
      crystal(side*.76,-7.16,.24);
      crystal(side*1.18,-7.16,.122);
      for(const z of lights){
        pool(g,side*2.48,z,.94,.6,'#fff3c7cb');
        pool(g,side*2.18,z+.03,.55,.068,'#ffebb4c9');
        pool(g,side*2.58,z,.38,.16,'#ffe9a9d8');
      }
      pool(g,side*2.47,-2.8,.17,6,'#ffffff8e');
      pool(g,side*2.08,4.2,.26,4.9,'#ffffff58');
    }
    // Long resurfacing passes, pebble frost and a few fine curling tracks.
    for(let i=0;i<(flat?96:312);i++){
      const x=rand()*5.2-2.6,z=rand()*19-12;
      g.fillStyle=i%3?'#ffffff1d':'#37689f0e';
      g.fillRect(x,z,.002+rand()*.028,.26+rand()*6.2);
    }
    for(let i=0;i<(flat?36:164);i++){
      const x=rand()*5.2-2.6,z=rand()*16-8;
      g.beginPath();g.moveTo(x,z);
      g.quadraticCurveTo(x+.13,z+.18,x+rand()*.9-.3,z+rand()*1.23);
      g.lineWidth=.003+rand()*.006;g.strokeStyle=i%4?'#ffffff40':'#2b73a71c';g.stroke();
    }
    for(let i=0;i<22;i++){
      const x=rand()*3-1.5;
      g.beginPath();g.moveTo(x*.52,6);g.quadraticCurveTo(x*1.6,.6,x*.65+rand()-.5,-6.8);
      g.lineWidth=.005;g.strokeStyle='#ffffff61';g.stroke();
    }
    for(const color of ['#ffffff80','#31577b38']){
      g.fillStyle=color;
      for(let i=0;i<(flat?260:1850);i++){
        const r=.009+rand()*.016;
        g.fillRect(rand()*5.2-2.6,rand()*15.6-7.8,r,r);
      }
    }
    for(const s of [-1,1])for(const axis of [0,1]){
      g.save();g.rotate(axis*PI/2);g.scale(s,1);
      const edge=axis?7.8:2.6,d=g.createLinearGradient(edge-.21,0,edge,0);
      d.addColorStop(0,'#1a305200');d.addColorStop(.8,'#1a30524c');d.addColorStop(1,'#142444b0');
      g.fillStyle=d;g.fillRect(edge-.21,-8,.21,16);g.restore();
    }
  }
window.iskraRink=function(T,scene){
  const root=new T.Group(),stones=[],iceY=.055;
  root.name='Каток';root.position.set(-14.4,0,1);scene.add(root);
  let seed=8077;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  function mesh(parent,g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  const ice=texture(512,1536,paintIce);
  const glaze=new T.MeshStandardMaterial({map:ice,roughness:.37,metalness:.035});
  const sheet=mesh(root,new T.PlaneGeometry(5.2,15.6),glaze,0,iceY);
  sheet.rotation.x=-PI/2;
  // Soft contact shadows and blurred reflections are evaluated on the ice,
  // so they move with the stones and stop at the edge of the sheet.
  const centers=Array.from({length:6},()=>new T.Vector3(99,99,0));
  sheet.onBeforeRender=()=>{
    stones.forEach((s,i)=>centers[i].set(s.visible?s.position.x:99,s.position.z,i%2));
  };
  glaze.onBeforeCompile=shader=>{
    shader.uniforms.stoneCenters={value:centers};
    shader.fragmentShader='uniform vec3 stoneCenters[6];\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`#include <map_fragment>
      vec2 sheetPos=(vMapUv-.5)*vec2(5.2,-15.6);
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec2 tilt=eye.xz/max(eye.y,.27);
      for(int i=0;i<6;i++){
        vec2 d=sheetPos-stoneCenters[i].xy;
        if(dot(d,d)>1.65)continue;
        float shade=1.-smoothstep(.145,.277,length(d));
        float soft=1.-smoothstep(.12,.43,length(d-vec2(.064,-.072)));
        float body=1.-smoothstep(.11,.29,length(d-.106*tilt));
        float grip=1.-smoothstep(.045,.209,length(d-.221*tilt));
        vec3 hue=mix(vec3(.015,.132,.71),vec3(1.,.51,.028),stoneCenters[i].z);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.167,.236),body*.48);
        diffuseColor.rgb=mix(diffuseColor.rgb,hue,grip*.32);
        diffuseColor.rgb*=1.-.69*shade-.19*soft;
      }`);
  };

  // Navy kickboards with a timber cap and recessed amber lights. Batch
  // repeating pieces of the perimeter instead of drawing each one separately.
  const rail=[],lamps=[],temp=new T.Object3D();
  function plank(x,y,z,w,h,d,color,lit=false){
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix();
    (lit?lamps:rail).push([temp.matrix.clone(),color]);
  }
  const navy=0x20324b,bronze=0xb68a58,wood=0x795139,cream=0xffefb8;
  const box=new T.BoxGeometry();
  plank(0,.026,0,5.53,.051,15.93,navy);
  for(const s of [-1,1]){
    plank(2.69*s,.105,0,.18,.21,15.94,navy);
    plank(2.69*s,.229,0,.194,.044,15.94,wood);
    plank(2.596*s,.166,0,.01,.014,15.58,bronze);
    plank(2.592*s,.089,0,.008,.016,15.58,0xb0deff,true);
    plank(0,.097,7.89*s,5.2,.194,.18,navy);
    plank(0,.214,7.89*s,5.2,.044,.194,wood);
    plank(0,.142,7.797*s,5.2,.019,.009,bronze);
    for(const z of lights){
      plank(2.69*s,.17,z,.199,.255,.144,navy);
      plank(2.69*s,.303,z,.174,.022,.148,bronze);
      plank(2.69*s,.321,z,.149,.022,.112,cream,true);
      plank(2.585*s,.174,z,.018,.088,.08,cream,true);
    }
    for(let i=-5;i<5;i++){
      plank(2.69*s,.259,i*1.48+.74,.149,.022,1.31,0xc6def2);
      plank(2.594*s,.13,i*1.48+.74,.012,.046,1.34,0x354e6e);
    }
    for(let i=-4;i<=4;i++)plank(i*.58,.242,s*7.89,.52,.021,.154,0xd3e0ef);
    plank(s*.201,.077,6.52,.244,.044,.18,0x24364e);
    plank(s*.201,.102,6.58,.248,.041,.067,0x182338);
  }
  for(const parts of [rail,lamps]){
    const material=parts===lamps?new T.MeshBasicMaterial():new T.MeshLambertMaterial();
    const pieces=new T.InstancedMesh(box,material,parts.length);
    parts.forEach(([matrix,c],i)=>{pieces.setMatrixAt(i,matrix);pieces.setColorAt(i,new T.Color(c))});
    root.add(pieces);
  }
  const glow=texture(64,64,g=>pool(g,32,32,32,32,'#ffd680bc'));
  const halos=new T.InstancedMesh(new T.PlaneGeometry(.19,.245),
    new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.61,blending:2,depthWrite:false,side:T.DoubleSide}),
    lights.length*2);
  temp.scale.setScalar(1);
  for(const s of [-1,1])lights.forEach((z,i)=>{
    temp.position.set(2.69*s,.32,z);temp.updateMatrix();
    halos.setMatrixAt(i+(s===1?lights.length:0),temp.matrix);
  });
  root.add(halos);

  // Turned granite with a pale, unpolished striking band. The ring profile
  // is shared by all six stones. Each colour has its own moulded handle.
  function turned(rows,n=44){
    const pos=[],uv=[],idx=[];
    rows.forEach(([r,y],j)=>{
      for(let i=0;i<=n;i++){
        const a=tau*i/n,k=pos.length/3;
        pos.push(r*sin(a),y,r*cos(a));uv.push(i/n,y/.2);
        if(j&&i)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
      }
    });
    const g=new T.BufferGeometry();
    g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    return g;
  }
  const granite=texture(640,112,(g,w,h)=>{
    const d=g.createLinearGradient(0,0,0,h);
    for(const [a,c] of [[0,'#424a58'],[.22,'#69707a'],[.37,'#444a56'],[.4,'#323743'],
      [.417,'#b7b9b9'],[.565,'#979da5'],[.58,'#303444'],[.9,'#505363'],[1,'#222635']])d.addColorStop(a,c);
    g.fillStyle=d;g.fillRect(0,0,w,h);
    for(let j=0;j<8900;j++){
      g.fillStyle=['#131a28e0','#e6edfcba','#131d31a6','#f4d3ab86'][j%4];
      g.fillRect(w*rand(),h*rand(),.4+rand()*2.4,.52+rand()*2.4);
    }
  });
  const rock=new T.MeshStandardMaterial({map:granite,roughness:.32,metalness:.09});
  const stone=turned([[0,.001],[.135,.001],[.164,.012],[.19,.03],[.208,.051],
    [.22,.072],[.222,.087],[.222,.117],[.22,.13],[.209,.151],[.181,.175],[.14,.186],[0,.186]]);
  const lid=turned([[.139,.182],[.145,.189],[.14,.198],[.123,.205],[.118,.2],
    [.114,.2],[.11,.206],[.054,.211],[.033,.208],[0,.208]],40);
  const metal=new T.MeshStandardMaterial({color:0xbac7da,metalness:.53,roughness:.21});
  const trim=new T.TorusGeometry(.144,.005,6,40);
  const bolt=turned([[.032,-.003],[.032,.001],[.027,.003],[.02,.003],[.017,0],[.012,.004],[0,.004]],16);
  const grip=new T.RoundedBoxGeometry(.208,.046,.049,2,.021);
  const foot=new T.RoundedBoxGeometry(.064,.082,.067,2,.019);
  const paints=[0x1360ff,0xffcb13].map(color=>new T.MeshStandardMaterial({color,
    roughness:.31,metalness:.08,emissive:color,emissiveIntensity:.09}));
  for(let i=0;i<6;i++){
    const s=new T.Group(),paint=paints[i%2];
    s.visible=false;s.position.y=iceY;root.add(s);stones.push(s);
    mesh(s,stone,rock);
    mesh(s,lid,paint);
    mesh(s,trim,metal,0,.185).rotation.x=PI/2;
    mesh(s,bolt,metal,0,.211);
    mesh(s,foot,paint,-.08,.233).rotation.z=.23;
    mesh(s,grip,paint,.003,.266).rotation.z=.044;
  }
  return {root,stones,iceY};
};
window.iskraRink.paint=paintIce;
})();

/* One end, three stones each. The same simulation drives the garden and the top-down fallback. */
window.iskraCurling={open({world,close:leave,sound,skin=0}){
  const sim=window.iskraCurlingPhysics,kit=window.iskraInteriorKit;
  const {min,max,sin,hypot,PI,abs}=Math;
  const clamp=(n,a,b)=>max(a,min(n,b)),mix=(a,b,t)=>a+(b-a)*t;
  function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
  const root=document.createElement('dialog');
  root.id='curling';root.setAttribute('aria-label','Кёрлинг с Павлом');
  root.dataset.renderer=world?'3d':'2d';
  root.innerHTML=`
<style>
#curling[open]{
  --cx:max(17px,3vw,env(safe-area-inset-left),env(safe-area-inset-right));
  --ct:max(8px,2vh,env(safe-area-inset-top));--cb:max(12px,3vh,env(safe-area-inset-bottom));
  --gold:#ffe174;--blue:#94cfff;
  position:fixed;inset:0;display:block;width:100%;height:100%;max-width:none;max-height:none;
  margin:0;padding:0;border:none;overflow:hidden;background:#162344;color:white;
  font:500 clamp(15px,1.3vw,20px)/1.3 Onest,Arial,sans-serif;
  text-shadow:0 1px 3px #010817,0 1px 10px #081534de;touch-action:none;user-select:none
}
#curling canvas{position:static;display:block;width:100%;height:100%;touch-action:none}
#curling[data-phase=aim] canvas{cursor:crosshair}
#curling [hidden]{display:none!important}
#curling:before{content:"";position:absolute;inset:0;pointer-events:none;
 background:linear-gradient(#030a20ac,transparent 17%,transparent 73%,#02091cbd)}
#curling button{
  display:inline-flex;min-width:44px;min-height:44px;padding:0 .4em;
  font:inherit;text-shadow:inherit;color:white;border:0;border-radius:0;
  background:none;box-shadow:none;cursor:pointer;touch-action:manipulation
}
#curling button:focus-visible,#curling input:focus-visible{outline:1px solid var(--gold);outline-offset:3px}
#curling button:hover,#curling button:active{color:var(--gold);filter:none}
#curling .cMain{color:var(--gold);font-size:1.15em;border-bottom:2px solid currentColor;font-weight:630;min-width:7em}
#curling .cBrush{display:flex;justify-content:center;align-items:center;margin:auto;gap:12px}
#curling .cBrush span{font-size:.95em}
#curling .cBrush button{font-weight:620;color:var(--gold);border-bottom:1px solid currentColor}
#curling #cTrial{position:absolute;top:calc(var(--ct) + 48px);right:var(--cx);flex-direction:column;
  justify-content:center;align-items:center;background:#0b1a39df;border:1px solid #ffdf765c;
  border-radius:12px;padding:.3em .7em;color:var(--gold);font-weight:630}
#curling #cTrial small{font-size:.78em;font-weight:480;color:white}
#curling .cReview{display:flex;justify-content:center;gap:.75em;margin-top:.5em}
#curling .cReview button{background:#0b1a39e8;border-radius:12px;font-weight:630;padding:0 .75em}
#curling .cReview button:first-child{background:var(--gold);color:#102040;text-shadow:none}
#curling[data-sweep] .cBrush button{border-bottom-width:3px;color:white}
#curling header{display:flex;position:absolute;z-index:2;align-items:center;top:var(--ct);left:var(--cx);right:var(--cx)}
#curling header button{font-size:24px;padding:0;font-weight:400}
#curling header button:first-of-type:before{content:"";width:6px;height:15px;border-inline:3px solid;
  filter:drop-shadow(0 1px 3px #071125)}
#curling header output{margin-right:auto;display:flex;align-items:center;gap:.55em}
#curling .cOwn{color:var(--gold)}
#curling .cOther{color:var(--blue)}
#curling header b{font-size:1.4em;font-weight:590}
#curling header i{height:1.2em;width:1px;transform:rotate(18deg);background:#fff8;margin:0 .12em}
#curling footer{position:absolute;bottom:var(--cb);left:var(--cx);right:var(--cx);pointer-events:none}
#curling footer :is(button,input){pointer-events:auto}
#curling .cMessage{text-align:center;font-size:1.16em;font-weight:600;letter-spacing:.01em}
#curling .cTips{white-space:pre-wrap;text-align:center;font-size:.92em;opacity:.94;margin:.18em 0 .45em}
#curling .cControls{display:flex;align-items:center;justify-content:center;gap:clamp(18px,4vw,82px);margin-top:.2em}
#curling .cAngle,#curling .cSweep{display:flex;align-items:center;gap:6px}
#curling .cAngle button{font-size:1.5em}
#curling #cAim{min-width:5.1em;text-align:center;font-variant-numeric:tabular-nums}
#curling #cSpin{border-bottom:1px solid #fff9;min-width:6.2em}
#curling .cSweep label{color:var(--gold);min-width:5.8em;text-align:right;font-variant-numeric:tabular-nums}
#curling input{width:clamp(105px,14vw,300px);height:44px;cursor:pointer;accent-color:var(--gold);margin:0 0 0 6px}
#curling aside{position:absolute;inset:0;display:flex;align-items:center;padding:0 max(6vw,var(--cx));
  background:linear-gradient(90deg,#030c24ed,rgba(8,18,44,.68) 27%,transparent 65%)}
#curling section{max-width:min(38vw,460px)}
#curling h2{color:white;font-size:clamp(32px,4.7vw,72px);line-height:1.04;font-weight:530;letter-spacing:-.04em;margin:.32em 0 .38em}
#curling .cKicker{display:flex;align-items:center;gap:.7em;color:var(--gold);letter-spacing:.04em}
#curling .cKicker:before{content:"";width:2em;height:2px;background:currentColor}
#curling p{margin:0 0 1em;text-wrap:pretty;line-height:1.47;max-width:29em;font-size:1.05em}
#curling section button{margin-right:1em}
#curling .cStage{margin-right:auto;color:var(--gold);font-weight:650}
#curling .cAlt{display:flex;flex-direction:column;align-items:flex-start;margin-top:.6em;padding:0;font-weight:630}
#curling .cAlt small{font-size:.88em;font-weight:450;color:#c6defc}
#curling[data-task] .cMessage{text-wrap:balance}
@media(max-aspect-ratio:9/10),(max-width:499px) and (max-height:500px){
  #curling section .cAlt{margin:.6em auto 0;align-items:center}
}
@media(max-height:370px){
  #curling section .cAlt{margin-top:.2em}
  #curling .cKicker{display:none}
  #curling section h2{margin:.15em 0}
}
@media(max-aspect-ratio:9/10){
  #curling aside{align-items:flex-end;text-align:center;justify-content:center;padding-bottom:max(var(--cb),5vh);
    background:linear-gradient(0deg,#020b22f2,rgba(4,14,39,.8) 22%,transparent 59%)}
  #curling section{max-width:30em}
  #curling .cKicker{display:none}
  #curling .cKicker:before{display:none}
  #curling section button{margin:0 .35em}
  #curling p{font-size:1em;line-height:1.34;text-wrap:balance}
}
@media(max-width:850px){
  #curling .cControls{justify-content:space-between;gap:3px;margin:0 auto;max-width:620px}
  #curling .cAngle,#curling .cSweep{gap:0}
  #curling .cAngle button{padding:0}
}
@media(max-width:675px){
  #curling .cControls{display:grid;grid-template-columns:1fr auto;gap:2px 6px;width:min(100%,400px)}
  #curling .cAngle{grid-area:1/1;justify-content:space-between}
  #curling .cSweep{grid-area:2/1}
  #curling .cSweep label{min-width:0;white-space:nowrap;font-size:.93em}
  #curling .cMain{min-width:5.6em}
  #curling input{min-width:0;width:0;flex:1}
  #curling .cTips{margin:.16em 0;font-size:13px}
  #curling .cBrush{display:grid;gap:0;text-align:center}
  #curling .cBrush button{margin:auto}
  #curling .cMessage{font-size:1.04em}
  #curling footer{text-shadow:0 1px 3px #010817,0 1px 6px #030921,0 1px 9px #0e1630}
  #curling[data-phase=aim]:before{background:linear-gradient(#030a20ac,transparent 16%,transparent 62%,#02091cdf)}
  #curling .cAngle button{min-width:36px}
}
@media(max-height:500px){
  #curling[open]{font-size:14px;--cb:max(6px,env(safe-area-inset-bottom))}
  #curling h2{font-size:30px}
  #curling section{max-width:46vw}
  #curling p{font-size:14px;line-height:1.3;margin-bottom:.6em}
  #curling .cTips{display:none}
  #curling .cAngle button{min-width:36px}
}
@media(max-height:500px) and (min-width:500px){
  #curling .cControls{display:flex;max-width:none;width:auto;gap:4px;justify-content:space-evenly}
  #curling input{width:12vw}
}
@media(max-height:500px) and (max-width:499px){
  #curling aside{align-items:flex-end;justify-content:center;text-align:center;padding-bottom:var(--cb);
    background:linear-gradient(0deg,#020b22fa,rgba(4,14,39,.85) 39%,transparent 95%)}
  #curling section{max-width:28em}
  #curling .cKicker{display:none}
  #curling h2{font-size:25px}
}
@media(max-width:350px){
  #curling header output{gap:.35em}
}
</style>
<canvas></canvas>
<header><output aria-label="Счёт в доме"><span class="cOwn">Искра</span><b>0</b><i></i><b>0</b><span class="cOther">Павел</span></output><span class="cStage" hidden></span>
  <button aria-label="Пауза" aria-keyshortcuts="P" title="Пауза (P)"></button><button aria-label="Выйти">×</button></header>
<footer>
  <div class="cMessage" role="status"></div><div class="cTips"></div>
  <div class="cControls">
    <div class="cAngle"><button aria-label="Прицел левее">‹</button><output id="cAim"></output><button aria-label="Прицел правее">›</button></div>
    <div class="cSweep"><label for="cForce">Сила <output id="cPower"></output></label><input id="cForce" type="range" min="0" max="100" step="1" aria-label="Сила броска"></div>
    <button id="cSpin" aria-label="Подкрутка"></button><button class="cMain">Бросить</button>
  </div>
  <div class="cBrush" hidden><span>Камень пойдёт дальше и прямее</span><button aria-label="Тереть лёд"></button></div>
  <div class="cReview" hidden><button aria-keyshortcuts="Enter">Засчитать</button><button aria-keyshortcuts="R">Перебросить</button></div>
</footer>
<aside><section><div class="cKicker"></div><h2></h2><p></p><button class="cMain"></button><button class="cAlt"><span></span><small></small></button></section></aside>
<button id="cTrial" aria-keyshortcuts="T" hidden>Проба${touch?'':' · T'}<small>1 за партию</small></button>`;
  const el=q=>root.querySelector(q);
  const [pause,exit,left,right,spinButton,send,brush,keep,redo,start,alt,trial]=root.querySelectorAll('button');
  if(!touch){keep.textContent+=' · Enter';redo.textContent+=' · R'}
  const [yellow,blue]=root.querySelectorAll('header b');
  const controls=el('.cControls'),force=el('#cForce'),message=el('.cMessage'),tips=el('.cTips');
  const flatCanvas=el('canvas');
  let canvas=world?.renderer.domElement||flatCanvas;
  const previous=canvas.parentElement;
  if(world)flatCanvas.replaceWith(canvas);
  document.body.append(root);root.showModal();
  const events=new AbortController();
  const on=(obj,name,fn)=>obj.addEventListener(name,fn,{capture:true,signal:events.signal});
  let board=sim.create(),aim=0,power=70,curl=0,path=[],target,marker;
  let original=null,trialUsed=false;
  let mode,paused,side=1,last=0,age=0,time=0,raf,drag,sweep=0,impact;
  let w,h,scale,closed=false,audio,sweeping=false,brushKey=false,brushId=null,needsDraw=true;
  brush.textContent=touch?'Зажми, чтобы тереть лёд':'Удерживай пробел · Щётка';
  // Releasing the keyboard must not end a sweep held by a finger, or vice versa.
  function brushIce(){
    sweeping=(brushKey||brushId!==null)&&mode==='throw'&&!side&&!board.at(-1).hit;
    root.toggleAttribute('data-sweep',sweeping);
  }
  function audible(){return (typeof sound==='function'?sound():sound)!==false}
  function unlock(){
    if(!audible()||!window.AudioContext)return;
    try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
  }
  function tone(hz,end,life,gain,type='sine'){
    if(!audio||audio.state!=='running'||!audible()||document.hidden)return;
    const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
    o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+life);
    v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.0001,t+life);
    o.connect(v).connect(audio.destination);o.start();o.stop(t+life);
  }
  function hit(x,z,speed){
    if(board.at(-1).hit){
      brushIce();
      el('.cBrush').hidden=true;
    }
    if(speed<.15)return;
    impact={x,z,at:time};
    tone(580,207,.12,min(.14,speed*.024),'triangle');tone(1340,911,.044,.045);
  }
  const score=()=>{
    const r=sim.result(board);
    yellow.textContent=r.side===0?r.points:0;blue.textContent=r.side===1?r.points:0;
    return r;
  };
  // A short arrow shows the initial direction of the stone being struck.
  const arrow=[[-.05,.35],[.05,.35],[.05,.7],[.15,.7],[0,.98],[-.15,.7],[-.05,.7]];
  const seriesKey='iskra.curling.hammer.1';
  const count=sim.puzzles.length;
  let progress={stage:0,throws:0,best:0},saved,task=null,outcome=null;
  try{
    saved=localStorage.getItem(seriesKey);
    const data=JSON.parse(saved);
    if(data&&Number.isSafeInteger(data.stage)&&data.stage>=0&&data.stage<count&&
       Number.isSafeInteger(data.throws)&&data.throws>=data.stage&&
       Number.isSafeInteger(data.best)&&(data.best===0||data.best>=count))progress=data;
  }catch{}
  function beginTask(){
    task=sim.puzzles[progress.stage];outcome=null;
    board=sim.setup(progress.stage);side=0;impact=null;age=sweep=0;
    el('.cStage').textContent=(progress.stage+1)+' / '+count+'  ·  '+task.title;
    setMode('aim');
  }
  function finishTask(){
    const won=!!task.solved(board),tries=progress.throws+1;
    const finished=won&&progress.stage+1===count;
    const record=finished&&(!progress.best||tries<progress.best);
    progress={stage:finished?0:progress.stage+Number(won),throws:finished?0:tries,
      best:record?tries:progress.best};
    // Do not overwrite a series advanced in another tab.
    let stored=false;
    try{
      if(localStorage.getItem(seriesKey)===saved){
        const next=JSON.stringify(progress);
        localStorage.setItem(seriesKey,next);saved=next;stored=true;
      }
    }catch{}
    outcome={won,finished,title:finished?'Серия пройдена!':won?'Есть!':'Ещё попытка?',
      text:finished?'Бросков за серию — '+tries+' · '+(record&&stored?'Новый рекорд!':'Лучший результат — '+progress.best):
        won?'Бросков — '+tries+'. Дальше — «'+sim.puzzles[progress.stage].title+'».':task.hint(board)};
    if(!stored)outcome.text+=' Прогресс только до выхода из кёрлинга.';
    message.textContent=won?task.title+' · Готово!':'Задача пока не решена';
    tone(won?523:392,won?784:330,.44,.05);
  }
  let renders=world?view3d():view2d();
  function setMode(next,retainAim=false){
    const resume=mode==='pause';
    mode=root.dataset.phase=next;root.dataset.side=side?'pavel':'iskra';
    drag=brushId=null;brushKey=false;needsDraw=true;
    const overlay=['intro','pause','over'].includes(mode);
    el('aside').hidden=!overlay;el('footer').hidden=overlay;pause.hidden=overlay;
    controls.hidden=tips.hidden=mode!=='aim';
    trial.hidden=mode!=='aim'||!!task||trialUsed;
    el('.cReview').hidden=mode!=='review';
    brushIce();
    el('.cBrush').hidden=mode!=='throw'||!!side||!!board.at(-1)?.hit;
    root.toggleAttribute('data-task',!!task);
    el('header output').hidden=!!task;
    el('.cStage').hidden=!task;
    if(overlay){
      const intro=mode==='intro',over=mode==='over';
      // Only a settled stone scores. Pausing must not count a moving stone.
      const r=over?sim.result(board):null;
      el('header output').style.visibility=intro?'hidden':'';
      el('.cKicker').textContent=over?'Кёрлинг  ·  Итог партии':'Зимний сад  ·  На льду';
      el('h2').textContent=intro?'Кёрлинг':!over?'Пауза':r.side<0?'Ничья':r.side?'Павел выиграл':'Искра победила!';
      function nearest(team){
        const inPlay=board.filter(s=>!s.out&&s.side===team);
        const metres=min(...inPlay.map(s=>hypot(s.x,s.z+4.65)));
        return metres<=2.022?Math.round(metres*100)+' см':'вне кругов';
      }
      el('p').textContent=over?('Жёлтый — '+nearest(0)+' · Синий — '+nearest(1)):
        intro?'Павел начинает. У каждого по три камня. Подведи жёлтый к центру кругов или выбей синий. «Проба» позволяет один раз перебросить камень.':
        'Очки дают камни в кругах, которые ближе к центру, чем лучший камень соперника. Стрелка показывает, куда пойдёт задетый камень. Щётка продлевает скольжение.';
      start.textContent=intro?'Играть':over?'Реванш':'Продолжить';
      alt.hidden=!intro&&!task;
      el('.cAlt span').textContent=task?'К партии':'Последний камень';
      el('.cAlt small').hidden=!!task;
      el('.cAlt small').textContent=(progress.throws?'Продолжить · '+(progress.stage+1)+' из '+count:'Три задачи на льду')+
        (progress.best?' · Рекорд — '+progress.best:'');
      if(task){
        el('.cKicker').textContent='Последний камень';
        el('p').textContent=over?outcome.text:task.goal;
        if(over){
          el('h2').textContent=outcome.title;
          start.textContent=outcome.finished?'Ещё серия':outcome.won?'Дальше':'Повторить';
        }
      }
      start.focus({preventScroll:true});
    }else{
      el('header output').style.visibility='';
      if(mode==='aim'){
        tips.textContent=touch?'Веди по льду для прицела и силы':
          '← →  Прицел    ·    ↑ ↓  Сила    ·    Q E  Подкрутка    ·    Пробел  Бросок';
        if(resume||retainAim)adjust(aim,power,curl,true);else adjust(0,70,0,true);
      }
      root.focus({preventScroll:true});
    }
    if(mode==='pause'){
      cancelAnimationFrame(raf);raf=null;last=0;
    }else requestDraw();
  }
  function adjust(x,p,spin,refresh=false){
    x=clamp(Math.round(x*20)/20,-2.5,2.5);
    p=clamp(Math.round(p),0,100);
    // Several pointer samples can map to the same guide. Always rebuild
    // when entering aim, including after switching to the fallback canvas.
    if(!refresh&&x===aim&&p===power&&spin===curl)return;
    aim=x;power=p;curl=spin;
    el('#cPower').textContent=power+'%';force.value=power;
    el('#cAim').textContent=aim?(aim<0?'← ':'→ ')+String(abs(aim)).replace('.',',')+' м':'Центр';
    spinButton.textContent=['Влево','Прямо','Вправо'][curl+1];
    // Clip the preview to the first real obstacle. A hollow ring marks contact.
    path=sim.preview(aim,power,curl,board);
    target=path.at(-1);
    const {obstacle}=target;
    const out=abs(target.x)+.222>=2.6||abs(target.z)+.222>=7.8;
    const hint=obstacle?(obstacle.side?'На пути синий':'На пути свой'):out?'За границу льда':'';
    marker=hint?'#bd4626':'#113e75';
    message.textContent=task?task.goal:['Первый бросок','Второй бросок','Последний бросок'][Math.floor(board.length/2)]+(hint?' · '+hint:'');
    renders.aim();requestDraw();
  }
  function launch(who){
    side=who;
    const plan=side?sim.plan(board):{aim,power,curl};
    sim.launch(board,side,plan.aim,plan.power,plan.curl);
    sweep=age=0;setMode('throw');
    message.textContent=side?'Бросает Павел':original?'Пробный бросок':'Бросает Искра';
  }
  function play(){
    if(mode==='pause'){toggle();return}
    if(mode!=='intro'&&mode!=='over')return;
    if(task){beginTask();return}
    trialUsed=false;
    unlock();board=sim.create();impact=null;score();launch(1);
  }
  function shoot(){
    if(mode!=='aim')return;
    unlock();launch(0);
  }
  function tryShot(){
    if(mode!=='aim'||task||trialUsed)return;
    trialUsed=true;
    // Play the real shot on copies. Hits can move or remove any stone.
    original=board;board=board.map(s=>({...s}));
    shoot();
  }
  function decide(accept){
    if(mode!=='review')return;
    if(!accept)board=original;
    original=null;age=0;impact=null;
    if(!accept){sweep=0;setMode('aim',true);return}
    score();setMode('view');message.textContent='Бросок засчитан';
  }
  function step(dt){
    if(mode==='pause')return;
    time+=dt;age+=dt;
    if(mode==='throw'&&age>=.46){
      if(age-dt<.46)tone(171,59,.38,.068,'triangle');
      const moving=sim.step(board,min(age-.46,dt),hit,sweeping);
      if(sweeping&&Math.floor(time*6)!==Math.floor((time-dt)*6))tone(460,166,.14,.017,'triangle');
      sweep=max(sweep,ease((5.85-board.at(-1).z)/10.5));
      if(!moving){
        if(original){
          const r=sim.result(board);
          age=0;setMode('review');
          message.textContent='Проба · Искра '+(r.side===0?r.points:0)+' : '+(r.side===1?r.points:0)+' Павел';
          return;
        }
        const r=score();
        age=0;setMode('view');
        if(task){finishTask();return}
        message.textContent=board.at(-1).out?'Камень за линией':r.side<0?'Пока без очков':
          (r.side?'Ближе Павел':'Ближе Искра')+'  ·  '+Math.round(100*hypot(r.closest.x,r.closest.z+4.65))+' см';
      }
    }else if(mode==='view'&&age>1.3){
      age=0;
      if(task){setMode('over');return}
      if(board.length===6){
        setMode('over');
        if(score().side===0)window.iskraMilestone?.('curling');
        tone(523,523,.46,.05);tone(score().side===0?784:392,659,.52,.06);
      }else if(side){side=0;setMode('aim')}else launch(1);
    }
  }
  function toggle(){
    if(mode==='pause'){last=0;setMode(paused);return}
    if(mode==='intro'||mode==='over')return;
    paused=mode;setMode('pause');
  }
  function resize(){
    w=root.clientWidth;h=root.clientHeight;
    if(!w||!h)return;
    scale=min(devicePixelRatio,2,Math.sqrt(2350000/(w*h)));
    drag=null;needsDraw=true;
    renders.resize();requestDraw();
  }
  function requestDraw(){
    if(!closed&&raf==null&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    if(closed)return;
    // Physics already subdivides a turn into 1/240 s steps. Let slow
    // displays catch up, without counting the time spent in a hidden tab.
    const dt=last?clamp((now-last)/1000,0,.25):0;last=now;
    if(document.hidden){raf=null;last=0;return}
    step(dt);
    // A resize clears the drawing buffer even during a still result frame.
    if(needsDraw||!reduced||mode!=='view'){renders.draw(dt);needsDraw=false}
    raf=null;
    if(mode!=='pause'&&mode!=='review'&&(!reduced||mode==='throw'||mode==='view'))requestDraw();
    else last=0;
  }
  function close(){
    if(closed)return;
    closed=true;events.abort();cancelAnimationFrame(raf);
    renders.dispose();if(world&&canvas!==flatCanvas)previous.prepend(canvas);
    audio?.close().catch(()=>{});
    root.close();root.remove();leave?.(!!world&&canvas===flatCanvas);
  }
  pause.onclick=toggle;exit.onclick=close;start.onclick=play;
  keep.onclick=()=>decide(true);redo.onclick=()=>decide(false);
  for(const [button,action] of [[send,shoot],[trial,tryShot]]){
    button.onclick=action;
    // Chromium can suppress the first click after a fast swipe. Touch
    // captures the initial target, so check the release is still inside.
    // Both actions leave aim immediately, making a trailing click inert.
    on(button,'pointerup',e=>{
      if(e.pointerType==='touch'&&e.isPrimary&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))action();
    });
  }
  alt.onclick=()=>{
    if(!task){unlock();beginTask();return}
    task=outcome=null;board=sim.create();side=1;age=sweep=0;impact=null;score();setMode('intro');
  };
  left.onclick=()=>adjust(aim-.1,power,curl);right.onclick=()=>adjust(aim+.1,power,curl);
  force.oninput=()=>adjust(aim,+force.value,curl);
  spinButton.onclick=()=>adjust(aim,power,curl===1?-1:curl+1);
  root.oncancel=e=>{e.preventDefault();close()};
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();
    const k=e.code==='NumpadEnter'?'Enter':e.code;
    if(k==='Tab')return;
    if(k==='Escape'){e.preventDefault();if(!e.repeat)close();return}
    if(k==='KeyP'){e.preventDefault();if(!e.repeat)toggle();return}
    if((k==='Enter'||k==='Space')&&e.target.tagName==='BUTTON'&&e.target!==brush){
      if(e.repeat)e.preventDefault();
      return;
    }
    if(e.target===force&&k.startsWith('Arrow'))return;
    if(mode==='review'&&(k==='Enter'||k==='KeyR')){
      e.preventDefault();if(!e.repeat)decide(k==='Enter');return;
    }
    if(mode==='aim'&&k==='KeyT'){e.preventDefault();if(!e.repeat)tryShot();return}
    if(k==='Space'&&mode==='throw'){
      e.preventDefault();
      if(!e.repeat){brushKey=true;brushIce()}
      return;
    }
    if(mode!=='aim'){
      if(k==='Space'||k==='Enter'){e.preventDefault();if(!e.repeat)play()}
      return;
    }
    const key=(a,b)=>Number(k===a||k===b);
    const dx=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'),dp=key('ArrowUp','KeyW')-key('ArrowDown','KeyS');
    if(dx||dp){e.preventDefault();adjust(aim+dx*.1,power+dp,curl)}
    if(!e.repeat&&(k==='KeyQ'||k==='KeyE')){
      const spin=k==='KeyQ'?-1:1;
      adjust(aim,power,curl===spin?0:spin);
    }
    if(k==='Space'||k==='Enter'){
      e.preventDefault();
      if(!e.repeat){
        shoot();
        if(k==='Space'){brushKey=true;brushIce()}
      }
    }
  });
  on(window,'keyup',e=>{
    e.stopImmediatePropagation();
    if(e.code==='Space'){brushKey=false;brushIce()}
  });
  brush.onpointerdown=e=>{
    if(brushId!==null||e.button!==0)return;
    brushId=e.pointerId;brush.setPointerCapture(brushId);brushIce();
  };
  brush.onlostpointercapture=brush.onpointercancel=brush.onpointerup=e=>{
    if(brushId===e.pointerId){brushId=null;brushIce()}
  };
  on(root,'pointerdown',e=>{
    if(e.target!==canvas||mode!=='aim'||drag||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dp:0};
  });
  on(root,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    // Keep sub-step motion, discard overshoot at either limit. Start each
    // delta from the current controls in case a key moved them mid-drag.
    const x=clamp(aim+drag.dx+(e.clientX-drag.x)*5/min(w,720),-2.5,2.5);
    const p=clamp(power+drag.dp+(drag.y-e.clientY)*100/max(300,h*.75),0,100);
    adjust(x,p,curl);
    drag.dx=x-aim;drag.dp=p-power;drag.x=e.clientX;drag.y=e.clientY;
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    on(root,event,e=>{if(e.pointerId===drag?.id)drag=null});
  }
  if(world)on(canvas,'webglcontextlost',e=>{
    e.preventDefault();
    if(closed||canvas===flatCanvas)return;
    // The board, timer and input belong to the match. Change only its view.
    if(mode!=='pause')toggle();
    renders.dispose();canvas.replaceWith(flatCanvas);previous.prepend(canvas);
    canvas=flatCanvas;root.dataset.renderer='2d';renders=view2d();resize();
  });
  on(window,'resize',resize);
  on(document,'visibilitychange',()=>{
    last=0;
    if(document.hidden){if(mode!=='pause')toggle()}
    else requestDraw();
  });
  on(window,'blur',e=>{if(e.target===window&&mode!=='pause')toggle()});
  setMode('intro');resize();
  function view3d(){
    const {T,scene,renderer,camera,rink,hero,pavel}=world;
    const {root:ice,iceY:y,stones}=rink,base=ice.position;
    rink.active=true;
    const parts=new T.Group();ice.add(parts);
    function add(geometry,color,alpha=1){
      const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
      parts.add(o);return o;
    }
    const dots=new T.InstancedMesh(new T.CylinderGeometry(.038,.038,.007,10),
      new T.MeshBasicMaterial({color:0x154778}),80);
    dots.frustumCulled=false;parts.add(dots);
    const tmp=new T.Object3D(),point=new T.Vector3(),hand=new T.Vector3();
    function circle(r,d,color){
      const m=add(new T.TorusGeometry(r,d,6,36),color,.93);
      m.rotation.x=PI/2;return m;
    }
    const mark=circle(.222,.022,0xffd555),pulse=circle(.28,.023,0xffffff);
    const best=circle(.285,.016,0xffffff);
    const arrowShape=new T.BufferGeometry();
    arrowShape.setAttribute('position',new T.Float32BufferAttribute(arrow.flatMap(([x,z])=>[x,0,z]),3));
    arrowShape.setIndex([0,1,2,0,2,6,3,4,5]);
    const direction=add(arrowShape,0x142947);
    direction.material.side=T.DoubleSide;
    const shade=add(new T.PlaneGeometry(1.02,1.42),0xffffff,.75);
    const smudge=document.createElement('canvas');smudge.width=smudge.height=96;
    const ctx=smudge.getContext('2d'),shadow=ctx.createRadialGradient(48,48,1,48,48,48);
    shadow.addColorStop(0,'#071b3ba8');shadow.addColorStop(.58,'#0e22444d');shadow.addColorStop(1,'#0a1c3600');
    ctx.fillStyle=shadow;ctx.fillRect(0,0,96,96);
    shade.material.map=new T.CanvasTexture(smudge);shade.rotation.x=-PI/2;
    const feet=hero.userData.legs.map(()=>{const o=shade.clone();o.scale.set(.24,.17,1);parts.add(o);return o});
    const stick=add(new T.CylinderGeometry(.019,.019,1,10),0x212d45);
    const shoe=add(new T.RoundedBoxGeometry(.2,.07,.07,2,.021),0xffcf3c);
    const axis=new T.Vector3(0,1,0),dir=new T.Vector3();
    const broom=add(new T.RoundedBoxGeometry(.42,.055,.12,2,.022),0xf3b22b);
    const ferrule=add(new T.CylinderGeometry(.032,.039,.19,12),0xf0af31);
    const gripBand=add(new T.CylinderGeometry(.03,.03,.24,12),0xffcf4b);
    const pad=add(new T.RoundedBoxGeometry(.4,.016,.105,2,.007),0xb24032);
    const shoulder=new T.Vector3(),wrist=new T.Vector3(),shift=new T.Vector3();
    function grip(push){
      const bones=pavel.body.skeleton.bones,torso=bones[pavel.b.torso];
      for(const arm of pavel.b.arms){
        const d=arm.sign,fist=bones[arm.hand];
        shoulder.set(.19*d,.441,0).applyQuaternion(torso.quaternion).add(torso.position);
        wrist.set(d*(.32-.09*push),.87-.22*push,d>0?.29+.24*push:.05-.13*push);
        shift.subVectors(wrist,shoulder).clampLength(0,.574);
        wrist.copy(shoulder).add(shift);
        shift.subVectors(wrist,fist.position);fist.position.copy(wrist);
        for(const finger of arm.digits)bones[finger].position.add(shift);
        kit.solve(bones,arm.arm,arm.fore,shoulder,wrist,d*.71,-.43,-.29,.313,.269);
        const upper=bones[arm.arm],fore=bones[arm.fore],elbow=bones[arm.elbow],shirt=bones[arm.sleeve];
        elbow.position.copy(fore.position);elbow.quaternion.slerpQuaternions(upper.quaternion,fore.quaternion,.5);
        shirt.quaternion.copy(upper.quaternion).multiply(arm.relax);
        shirt.position.set(-d*.19,-.441,0).applyQuaternion(shirt.quaternion).add(upper.position);
        if(d>0)hand.copy(wrist).applyQuaternion(pavel.body.quaternion).add(pavel.body.position);
      }
    }
    function pose(phase,t){
      const winding=phase==='throw'&&!reduced;
      const push=winding?ease(t/.46)*(1-ease((t-.52)/.65)):0;
      const g=side?0:push,p=side?push:0;
      hero.visible=pavel.body.visible=pavel.shadow.visible=true;
      hero.position.set(base.x-1.42+.86*g,y+.006,base.z+6.18+.23*g);
      hero.rotation.set(0,PI-.59-.15*g,0);
      kit.poseWalker(hero,reduced?0:time,.46*g,skin);
      hero.userData.head.rotation.x+=.12+.34*g;
      shade.position.set(hero.position.x-base.x,y+.006,hero.position.z-base.z);
      shade.rotation.z=hero.rotation.y;
      feet.forEach((o,i)=>{
        hero.userData.legs[i].joints[3].localToWorld(o.position.set(0,-.172,.052));
        o.position.sub(base);o.position.y=y+.008;
      });
      pavel.x=base.x+1.38-.81*p;pavel.z=base.z+6.25+.13*p;pavel.yaw=PI+.47;
      pavel.pose(reduced?0:time,false,hero.position,3,pavel);
      pavel.body.position.set(pavel.x,y,pavel.z);
      pavel.body.rotation.set(0,pavel.yaw,0);
      kit.posePavel(pavel,.055+.45*p);grip(p);
      pavel.shadow.position.set(pavel.x,y+.008,pavel.z);
      // The delivery stick connects the actor's grip to the handle on release.
      const scrub=sweeping&&t>=.46;
      broom.visible=pad.visible=ferrule.visible=gripBand.visible=scrub;
      shoe.visible=!scrub&&(phase==='aim'||winding&&t<1.17);
      stick.visible=shoe.visible||scrub;
      if(!stick.visible)return;
      if(scrub){
        const rock=board.at(-1),dx=reduced?0:.18*sin(t*19);
        point.set(rock.x+dx,y+.042,rock.z-.45);
        hand.copy(point);hand.x+=5.3-dx;hand.y+=1.95;hand.z+=5.2;
        broom.position.copy(point);pad.position.copy(point);pad.position.y=y+.009;
      }else{
        if(!side)hero.userData.head.localToWorld(hand.set(0,-.262,.455));
        hand.sub(base);
        const follow=winding?ease((t-.46)/.28):0;
        point.set((side?1:-1)*.66*(1-push),y+.24+.24*follow,6.1-.18*push-.38*follow);
        shoe.position.copy(point);shoe.material.color.setHex(side?0x3272e7:0xffc526);
      }
      stick.position.lerpVectors(point,hand,.5);
      dir.subVectors(hand,point);
      stick.scale.y=dir.length();stick.quaternion.setFromUnitVectors(axis,dir.normalize());
      if(scrub){
        ferrule.position.copy(point).addScaledVector(dir,.1);
        gripBand.position.copy(point).addScaledVector(dir,1.08);
        ferrule.quaternion.copy(stick.quaternion);gripBand.quaternion.copy(stick.quaternion);
      }
    }
    function aimLine(){
      mark.position.set(target.x,y+.023,target.z);
      const stone=target.obstacle;
      if(stone){
        direction.position.set(stone.x,y+.03,stone.z);
        direction.rotation.y=Math.atan2(stone.x-target.x,stone.z-target.z);
      }
      mark.material.color.set(marker);dots.material.color.set(marker);
      let count=0,x=0,z=5.85;
      for(const v of path){
        if(hypot(v.x-x,v.z-z)<.215||hypot(v.x-target.x,v.z-target.z)<.21)continue;
        x=v.x;z=v.z;tmp.position.set(x,y+.019,z);tmp.updateMatrix();
        dots.setMatrixAt(count++,tmp.matrix);
      }
      dots.count=count;dots.instanceMatrix.needsUpdate=true;
    }
    // The skinned player normally bypasses frustum culling. During the
    // tracking shot the entire starting area can be behind the camera.
    const clip=new T.Frustum(),vp=new T.Matrix4();
    const launchArea={min:new T.Vector3(base.x-3,-.2,base.z+4.65),
                      max:new T.Vector3(base.x+3,2.5,base.z+7.95)};
    let travel=0,offset=0;
    function draw(dt){
      const phase=mode==='pause'?paused:mode,pausedNow=mode==='pause';
      const intro=phase==='intro',over=phase==='over',waiting=phase==='aim';
      const elapsed=age;
      world.tick(reduced?0:time);
      if(!pausedNow){
        travel=reduced?0:over?1:phase==='throw'?sweep:
          phase==='view'?(board.length===6?mix(sweep,1,ease(elapsed/.4)):sweep):0;
        if(!reduced&&phase==='view'&&board.length<6)travel*=1-ease((elapsed-.64)/.66);
        offset=intro||over?1:0;
      }
      const portrait=w/h<.9;
      const z=mix(portrait?11.8:12.4,.15,travel),height=mix(portrait?8.8:6.95,5.05,travel);
      camera.clearViewOffset();camera.zoom=1;camera.aspect=w/h;
      camera.position.set(base.x,height,z+base.z);
      camera.fov=mix(portrait?max(52,2*Math.atan(2.42*h/(w*9.1))*180/PI):44,
                     portrait?max(51,2*Math.atan(2.5*h/(w*6.7))*180/PI):42,travel);
      const tilt=mix(portrait?.725:.635,.822,travel);
      camera.rotation.set(-tilt,0,0,'YXZ');
      const margin=portrait?min(.12,58/h)*(1-travel):0;
      if(offset||margin)camera.setViewOffset(w,h,portrait?0:-w*.19*offset,portrait?h*(offset?.108:margin):0,w,h);
      if(phase==='review'||task&&(waiting||phase==='view'||over)){
        // Frame both the button and the guards above the controls.
        camera.position.set(base.x,8,base.z-1.95);
        camera.rotation.set(-1.31,0,0,'YXZ');
        camera.fov=max(49,2*Math.atan(.36*h/w)*180/PI);
        const lift=waiting||phase==='review'?min(.115,45/h):portrait&&over?.15:0;
        camera.setViewOffset(w,h,portrait?0:-w*.19*offset,h*lift,w,h);
      }
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      pose(phase,elapsed);
      if(travel>0){
        clip.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        if(!clip.intersectsBox(launchArea))hero.visible=pavel.body.visible=false;
      }
      stones.forEach((stone,i)=>{
        const s=board[i];
        const ready=waiting&&i===board.length;
        stone.visible=intro?i<4:ready||!!s&&!s.out;
        if(!stone.visible)return;
        stone.position.x=intro?[.3,-.48,.65,0][i]:ready?0:s.x;
        stone.position.z=intro?[-4.74,-4.2,-2.62,5.85][i]:ready?5.85:s.z;
        stone.rotation.y=intro?i*.75:ready?aim*.15:s.angle;
      });
      mark.visible=dots.visible=waiting;
      direction.visible=waiting&&!!target.obstacle;
      const r=phase==='view'||phase==='review'||over||waiting?sim.result(board):null;
      best.visible=!!r?.closest;
      if(best.visible){
        best.position.set(r.closest.x,y+.021,r.closest.z);
        best.material.color.setHex(r.side?0x094bbd:0xd08b0a);
      }
      const since=impact?time-impact.at:2;
      pulse.visible=!reduced&&since<.36;
      if(pulse.visible){
        pulse.position.set(impact.x,y+.03,impact.z);
        pulse.scale.setScalar(1+since*3.1);pulse.material.opacity=1-since/.36;
      }
      renderer.render(scene,camera);
    }
    function dispose(){
      rink.active=false;
      for(const s of stones)s.visible=false;
      ice.remove(parts);shade.material.map.dispose();
      parts.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose()});
      camera.clearViewOffset();camera.zoom=1;
    }
    return {aim:aimLine,draw,dispose,resize(){
      if(renderer.getPixelRatio()!==scale||canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale))
        renderer.setDrawingBufferSize(w,h,scale);
    }};
  }
  function view2d(){
    const ctx=canvas.getContext('2d');
    const ice=document.createElement('canvas');ice.width=288;ice.height=864;
    window.iskraRink.paint(ice.getContext('2d'),ice.width,ice.height);
    const fill=(x,z,r,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,z,r,0,PI*2);ctx.fill();
    };
    function ring(x,z,r,color,thickness=.032){
      ctx.beginPath();ctx.arc(x,z,r,0,PI*2);ctx.strokeStyle=color;ctx.lineWidth=thickness;ctx.stroke();
    }
    function rock(x,z,color,angle){
      ctx.save();ctx.translate(x,z);
      fill(.027,.07,.25,'#14244472');fill(0,0,.235,'#192a42');fill(-.006,-.02,.196,'#8492a5');
      fill(0,-.01,.161,color);fill(-.064,-.1,.04,'#ffffffb5');
      ctx.rotate(angle);
      ctx.fillStyle='#172e51';ctx.fillRect(-.12,-.038,.24,.089);
      ctx.fillStyle='white';ctx.fillRect(-.115,-.051,.22,.036);ctx.restore();
    }
    function draw(){
      const phase=mode==='pause'?paused:mode,waiting=phase==='aim',intro=phase==='intro';
      const offset=(intro||phase==='over')&&w/h>.9;
      ctx.setTransform(scale,0,0,scale,0,0);
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#1b2b51');sky.addColorStop(.51,'#476a98');sky.addColorStop(1,'#111f3d');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      ctx.beginPath();ctx.fillStyle='#ffffff8a';
      for(let i=0;i<180;i++){
        const x=(i*179.34)%w,y=(i*49.21+(reduced?0:time*9))%h,r=.7+i%3*.45;
        ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,2*PI);
      }
      ctx.fill();
      const top=min(58,.125*h),bottom=waiting?(w<=675&&(h>500||w<500)?(h<=500?116:154):h<=500?78:110):phase==='review'?94:68;
      const close=phase==='review'||task&&(waiting||phase==='view'||phase==='over');
      const unit=max(8,min((h-top-bottom)/(close?6.55:15.7),w/6));
      ctx.translate(offset?w*.68:w/2,close?top+(h-top-bottom)/2+4.08*unit:top+7.82*unit);
      ctx.scale(unit,unit);
      ctx.fillStyle='#14274d';ctx.fillRect(-2.78,-7.97,5.56,15.94);
      ctx.drawImage(ice,-2.6,-7.8,5.2,15.6);
      for(const s of [-1,1]){
        ctx.fillStyle='#bf9460';ctx.fillRect(s*2.696-.024,-7.8,.048,15.6);
        for(let i=-5;i<=5;i++)fill(2.69*s,i*1.48,.076,'#ffe792');
      }
      if(waiting){
        for(const v of path)fill(v.x,v.z,.052,marker);
        ring(target.x,target.z,.224,marker,.052);
        const stone=target.obstacle;
        if(stone){
          ctx.save();ctx.translate(stone.x,stone.z);
          ctx.rotate(-Math.atan2(stone.x-target.x,stone.z-target.z));
          ctx.beginPath();for(const [x,z] of arrow)ctx.lineTo(x,z);
          ctx.fillStyle='#142947';ctx.fill();ctx.restore();
        }
        rock(0,5.85,'#ffc812',aim*.15);
      }
      const r=sim.result(board);
      for(const s of board)if(!s.out){
        rock(s.x,s.z,s.side?'#4493ff':'#ffce17',s.angle);
        if(s===r.closest)ring(s.x,s.z,.31,'#132f60');
      }
      if(sweeping&&age>=.46){
        const s=board.at(-1);
        ctx.save();ctx.translate(s.x+(reduced?0:.176*sin(age*19)),s.z-.44);
        ctx.fillStyle='#ffbe11';ctx.fillRect(-.23,-.063,.46,.126);
        ctx.rotate(.72);ctx.fillStyle='#1f2c46';ctx.fillRect(0,-.038,1.42,.076);ctx.restore();
      }
      if(intro){
        rock(-.33,-4.19,'#ffce17',.2);rock(.37,-4.98,'#4493ff',1.8);rock(0,5.85,'#ffce17',.46);
      }
      ctx.resetTransform();
    }
    return {draw,resize(){canvas.width=w*scale;canvas.height=h*scale},aim(){},dispose(){}};
  }
}};
