/* Port 17. Distances in metres, +Z is the home team. */
window.iskraSports.paintball=(()=>{
  'use strict';
  const {min,max,sin,cos,abs,atan2,hypot,PI}=Math,tau=2*PI;
  const clamp=(x,a,b)=>min(b,max(a,x));
  const gold=0xffce22,rose=0xff385f,team=[gold,rose],ink=0x20324b,teal=0x178ba0;
  const rules=[
    ['Флаг','Трижды принеси флаг на жёлтую базу. Метка выбивает флаг. «Заслон» (4) зовёт напарника прикрыть тебя с флагом. «Эстафета» (3) — пас. Вблизи жми «Передать» или «Мне!».'],
    ['Зона','Удержи круг без соперников 25 с. «Связка» (3) даёт +3 с за секунду вдвоём на метках. «Сетка» (4) ловит до 3 шариков с обеих сторон за 7 с. Стреляй сбоку!'],
    ['Метки','Наберите 15 очков краской. За 7 с заработай ещё очко. «Дуплет» (3) — с напарником попадите в разных соперников. «Приманка» (4) — напарник отвлекает. Попади в цель с ромбом!']
  ];
  const pairs=[['Маша','Никита'],['Лена','Павел'],['Никита','Вера']];
  function create(api){
    const {T,scene,camera,ui,options,canvas,style,person,goat,score,finish,tone,touch,reduce,eco}=api;
    const V=(...a)=>new T.Vector3(...a);
    let seed=460;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Skip unused samples without changing the sequence for the rest of the match.
    function advance(n){
      for(let mul=1664525,add=1013904223;n;n>>>=1){
        if(n&1)seed=(Math.imul(seed,mul)+add)>>>0;
        add=Math.imul(add,mul+1);mul=Math.imul(mul,mul);
      }
    }
    function texture(w,h,draw,scale=eco?.75:1){
      const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;
      const g=c.getContext('2d');g.scale(scale,scale);draw(g,w,h);
      const map=new T.CanvasTexture(c);map.colorSpace='srgb';map.anisotropy=eco?(w===768?2:1):4;
      return map;
    }
    function group(parent=scene){
      const g=new T.Group();parent.add(g);return g;
    }
    const basic=(color,props)=>new T.MeshBasicMaterial({color,...props});
    const mats=new Map();
    function mat(c){
      if(typeof c==='object')return c;
      if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
      return mats.get(c);
    }
    const cube=new T.BoxGeometry(1,1,1),quad=new T.PlaneGeometry(1,1),sphere=new T.SphereGeometry(1,eco?7:10,eco?5:8);
    function mesh(root,geo,c,x,y,z,w=1,h=1,d=1){
      const obj=new T.Mesh(geo,mat(c));obj.position.set(x,y,z);obj.scale.set(w,h,d);root.add(obj);return obj;
    }
    const box=(root,...args)=>mesh(root,cube,...args);
    function plane(root,c,x,y,z,w,h,ry=0,flat=false){
      const m=mesh(root,quad,c,x,y,z,w,h);m.rotation.set(flat?-PI/2:0,ry,0);return m;
    }
    function bar(root,c,x,y,z,X,Y,Z,r){
      const line=V(X-x,Y-y,Z-z);
      const m=box(root,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,line.length(),r);
      m.quaternion.setFromUnitVectors(V(0,1,0),line.normalize());
    }
    // The corrugated sides, doors and perimeter panels share a sheet.
    // One draw per container keeps the camera's per-cover visibility test.
    const painted=new T.MeshLambertMaterial({vertexColors:true});
    const enamel=new T.MeshLambertMaterial({vertexColors:true});
    const sheetW=768,sheetH=1152;
    const wall=[256,768,256,232],padCover=[512,768,256,232],door=[0,768,256,320],top=[256,1016,512,64];
    const tower=[0,1088,128,64],office=[128,1088,128,64];
    function wrap(part,faces){
      const uv=part.attributes.uv;
      // BoxGeometry face order is +X, -X, +Y, -Y, +Z, -Z.
      for(let i=0;i<uv.count;i++){
        const rect=faces?.[Math.floor(i*3/uv.count)];
        if(!rect){uv.setXY(i,.5,32/sheetH);continue}
        const [x,y,w,h]=rect;
        uv.setXY(i,(x+2+uv.getX(i)*(w-4))/sheetW,1-(y+2+(1-uv.getY(i))*(h-4))/sheetH);
      }
    }
    function batch(root,steel=painted){
      const lists=new Map();
      for(const m of root.children){
        if(!m.isMesh||m.material.transparent)continue;
        const key=m.material.isMeshLambertMaterial&&!m.material.map?steel:m.material;
        if(!lists.has(key))lists.set(key,[]);
        lists.get(key).push(m);
      }
      for(const [material,objects] of lists)if(objects.length>1){
        const bits=objects.map(o=>{
          o.updateMatrix();root.remove(o);
          const part=o.geometry.clone().applyMatrix4(o.matrix);
          if(material===enamel)wrap(part,o.userData.faces);
          else if(!material.map)part.deleteAttribute('uv');
          if(material===steel){
            const color=new T.Float32BufferAttribute(part.attributes.position.count*3,3);
            const {r,g,b}=o.material.color;
            for(let i=0;i<color.count;i++)color.setXYZ(i,r,g,b);
            part.setAttribute('color',color);
          }
          return part;
        });
        mesh(root,T.mergeGeometries(bits),material,0,0,0);
        bits.forEach(b=>b.dispose());
      }
    }
    const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
    function paint(g,x,y,r,c){
      dot(g,x,y,r*.54,c);
      for(let j=0;j<21;j++){
        const a=tau*rnd(),b=r*(.26+rnd()**3*.81);
        dot(g,x+cos(a)*b,y+sin(a)*b,r*(.06+rnd()*.23)*(1.13-b/r),c);
      }
    }
    function wetPaint(g,x,y,r,c){
      paint(g,x,y,r,c);
      // Raised rim, run-off and tiny beads reflecting the low sun.
      g.save();g.translate(x,y);g.scale(r,r);
      for(const [u,v] of [[-.28,.84],[.16,1.12],[.32,.66]]){
        g.fillStyle=c;g.fillRect(u,.34,.042,v-.34);
        dot(g,u+.021,v,.039,c);
        dot(g,u+.012,v-.013,.012,'#fff8d9bc');
      }
      const edge=g.createRadialGradient(-.12,-.2,.02,0,0,.54);
      edge.addColorStop(0,'#fff5d7a6');edge.addColorStop(.7,'#fff4ee00');edge.addColorStop(1,'#45162b66');
      dot(g,0,0,.54,edge);
      g.strokeStyle='#fffae59e';g.lineWidth=.042;g.beginPath();g.arc(-.02,0,.46,3.57,4.2);g.stroke();
      dot(g,.11,-.39,.044,'#fff9d8b8');dot(g,-.24,-.15,.025,'#fff6e7a1');
      g.restore();
    }
    function decal(draw,w=256,h=w){
      return basic(0xffffff,{map:texture(w,h,draw),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    }
    const world=group(),blocks=[],fences=[];
    scene.background=new T.Color(0xffc6a0);scene.fog=new T.Fog(0xfab69c,24,76);
    const hemi=new T.HemisphereLight(0xfff4ef,0x939ac5,1.76);
    const sunKey=new T.DirectionalLight(0xffd095,2.4);sunKey.position.set(-5,8,-9);
    const fill=new T.DirectionalLight(0xbde9ff,1.09);fill.position.set(6,4,10);
    scene.add(hemi,sunKey,fill);
    // The pitch and horizon need only the upper five eighths of the dome.
    const sky=texture(1024,320,(g,w)=>{
      const h=512;
      const grad=g.createLinearGradient(0,0,0,h);
      for(const [f,c] of [[0,'#2b4177'],[.25,'#537cb7'],[.378,'#8e98c1'],[.445,'#eda6a4'],[.486,'#ffcd95'],[.53,'#ffdec6'],[1,'#e89568']])grad.addColorStop(f,c);
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(let i=0;i<85;i++){
        const x=rnd()*w,y=166+rnd()*72;
        for(let j=0;j<8;j++){
          g.fillStyle=j===7?'#fff5b92b':'#d18b9d1c';
          g.beginPath();g.ellipse(x+rnd()*75,y+j*.49,9+rnd()*44,1+rnd()*3,0,0,tau);g.fill();
        }
      }
      // Thin backlit clouds, with an amber halo centred on the port sun.
      // Reuse the sky map and leave the match random sequence untouched.
      const halo=g.createRadialGradient(717,225,5,717,225,92);
      halo.addColorStop(0,'#fff2a8ba');halo.addColorStop(.39,'#ffae495c');halo.addColorStop(1,'#ff909000');
      g.fillStyle=halo;g.fillRect(625,133,184,184);
      for(let i=0;i<43;i++){
        const x=48+i*109%926,y=192+i*33%49,r=7+i*29%38;
        g.fillStyle='#724c822a';g.beginPath();g.ellipse(x,y,r,1.1+i%3,0,0,tau);g.fill();
        g.fillStyle='#ffdf9d8f';g.beginPath();g.ellipse(x,y+.94+i%3,r*.76,.74,0,0,tau);g.fill();
      }
    },eco?.5:1);
    const dome=mesh(scene,new T.SphereGeometry(119,eco?24:36,eco?10:15,0,tau,0,PI*.625),basic(0xffffff,{side:1,fog:false,map:sky}),0,0,0);
    dome.renderOrder=1;
    const sun=decal((g)=>{
      const grad=g.createRadialGradient(128,128,12,128,128,127);
      grad.addColorStop(0,'#fff9c9');grad.addColorStop(.28,'#ffca73a6');grad.addColorStop(1,'#ffc58600');
      g.fillStyle=grad;g.fillRect(0,0,256,256);dot(g,128,128,21,'#fff9de');
    });sun.fog=false;
    plane(world,sun,-22,13,-68,41,41);
    const lamps=basic(0xfff1c1),redLight=basic(0xff5338),distant=0x4c556c;
    function crane(x,z,y,side){
      const g=group(world);g.position.set(x,0,z);g.rotation.y=side;
      const c=0x9d5536;
      for(const s of [-1,1]){
        box(g,c,s*.72,y/2,0,.24,y,.24);
        for(let i=1;i<y-1;i+=2)bar(g,c,s*.72,i,0,-s*.72,i+2,0,.1);
        bar(g,c,s*.76,y,0,0,y+3.45,0,.2);
      }
      for(let i=-6;i<13;i++)bar(g,c,i,y,0,i+1,y+.8,0,.12);
      for(let i=0;i<2;i++)box(g,c,3.5,y+i*.8,0,19,.14,.67);
      bar(g,ink,-6,y+.68,0,0,y+3.45,0,.076);bar(g,ink,0,y+3.45,0,12,y+.7,0,.076);
      box(g,distant,-4.8,y+.3,0,2.4,1.54,1.6);box(g,ink,1.5,y-.83,0,1.38,1.46,1.7);
      box(g,lamps,1.6,y-.57,.87,1.04,.59,.08);box(g,redLight,0,y+3.5,0,.2,.24,.2);
      box(g,ink,10,y-2.7,0,.05,5.4,.05);box(g,c,10,y-5.5,0,.5,.5,.4);
      batch(g);
    }
    crane(-17,-25,13,.5);crane(21,-26,17,2.63);crane(14,32,14,3.6);
    // A backlit dock number and a pressed steel nameplate. Keep the type
    // large enough to read from the opposite end of the pitch.
    const banner=basic(0xffffff,{map:texture(768,192,(g,w,h)=>{
      const plate=g.createLinearGradient(0,0,0,h);
      for(const [t,c] of [[0,'#574969'],[.47,'#1b2e4c'],[1,'#101b31']])plate.addColorStop(t,c);
      g.fillStyle=plate;g.fillRect(0,0,w,h);
      for(let i=0;i<4;i++)paint(g,rnd()*w,rnd()*h,22+rnd()*54,i%2?'#135568':'#613147');
      advance(16*(3+21*3)); // Position, radius and 21 flecks per omitted splash.
      g.fillStyle='#131d35';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);
      g.fillStyle='#ffbe51';g.fillRect(7,9,w-14,5);g.fillRect(7,h-13,w-14,4);
      for(const x of [14,w-28])for(let y=27;y<h-30;y+=32){
        g.fillStyle='#ffd532';g.fillRect(x,y,14,19);
      }
      g.fillStyle='#ffcf21';g.fillRect(542,22,184,148);
      g.font='900 150px Unbounded,sans-serif';
      g.fillStyle='#0a142c';g.fillText('ПОРТ',48,156,478);g.fillText('17',554,151,160);
      g.fillStyle='#fff5d9';g.fillText('ПОРТ',48,150,478);
    },eco?.5:.75)});
    const siding=new T.MeshLambertMaterial({map:texture(432,224,(g,w,h)=>{
      // One freight shutter per span between the actual warehouse columns.
      const zinc=g.createLinearGradient(0,0,0,h);
      for(const [t,c] of [[0,'#16253e'],[.12,'#647288'],[.32,'#2b354a'],[.48,'#828895'],[1,'#24324a']])zinc.addColorStop(t,c);
      g.fillStyle=zinc;g.fillRect(0,0,w,h);
      g.fillStyle='#26364b79';
      for(let x=0;x<w;x+=8)g.fillRect(x,0,2,h);
      const glass=['#4e5782','#d9744d'].map((top,i)=>{
        const tint=g.createLinearGradient(0,14,0,73);
        tint.addColorStop(0,top);tint.addColorStop(.67,i?'#fff2a2':'#e68977');
        tint.addColorStop(1,i?'#ffa94a':'#77536b');return tint;
      });
      g.fillStyle='#18283e';g.fillRect(0,13,w,67);
      g.fillStyle='#ffc77f';g.fillRect(0,75,w,2);
      for(let x=0;x<w;x+=144){
        for(let j=0;j<16;j++){
          g.fillStyle=glass[rnd()>.5?1:0];g.fillRect(x+9+j%8*16,17+Math.floor(j/8)*28,14,25);
        }
        g.fillStyle='#16213a';g.fillRect(x+16,101,112,123);
        for(let y=108;y<h;y+=10){
          g.fillStyle='#4b627e';g.fillRect(x+22,y,100,8);
          g.fillStyle='#b99d93';g.fillRect(x+22,y,100,2);
        }
        g.fillStyle='#fff0a8';g.fillRect(x+49,95,46,4);
        g.fillStyle='#ffb23a';
        for(const i of [16,123])for(let y=110;y<h;y+=18)g.fillRect(x+i,y,5,9);
      }
    })});
    for(const s of [-1,1]){
      for(let j=0;j<24;j++){
        const h=4+rnd()**2*14;
        const windows=j%2?tower:office;
        box(world,0xffffff,j*4-46,h/2,s*(46+rnd()*12),3+rnd()*7,h,4).userData.faces=[tower,top,windows];
        box(world,0xffffff,s*(37+rnd()*14),h*.44,j*4-46,4,h*.88,4+rnd()*3).userData.faces=[windows,top,tower];
      }
      for(let j=-1;j<=1;j++){
        const x=s*19,z=j*15;
        box(world,ink,x,3,z,7,6,14.95);
        plane(world,siding,x-s*3.51,3,z,14.98,6,-s*PI/2);
        box(world,ink,x,6.12,z,7.36,.24,15);
        box(world,distant,x,6.61,z+4,2.6,.81,2.8);
        for(let k=0;k<4;k++)box(world,distant,x-s*3.66,3,z+7-k*4.85,.29,6,.22);
      }
      for(const x of [-10.8,10.8]){
        box(world,ink,x,4.6,s*14,.19,9.2,.19);
        box(world,ink,x,9.4,s*14,2,.8,.29);
        for(let j=-2;j<=2;j++)box(world,lamps,x+j*.36,9.4,s*13.8,.29,.58,.12);
      }
      box(world,ink,0,3.33,s*15.3,9,.36,.4);
      plane(world,banner,0,4.56,s*15.3,8.5,2.13,s===1?PI:0);
      for(const j of [-1,1])box(world,ink,j*4,1.7,s*15.3,.19,3.5,.19);
      const end=group(),edge=group();
      fences.push({s,end,edge});
      for(let j=-2;j<=2;j++){
        box(end,0x899ab7,4.8*j,1.15,s*15.6,4.8,2.3,.47).userData.faces=[top,top,wall];
        box(edge,j%2?0x6be5ea:0xc4cede,s*11.4,1.16,j*6.32,.42,2.32,6.32).userData.faces=[wall,top,top];
      }
      for(let i=-5;i<=5;i++){
        box(edge,ink,s*11.19,1.3,i*3.13,.14,2.6,.14);
        box(edge,ink,s*11.08,1.58,i*3.13,.06,.22,2.99);
        box(end,s>0?gold:rose,i*2.15,1.59,s*15.32,2.08,.22,.07);
      }
      batch(end,enamel);batch(edge,enamel);
    }
    const layout=[[-5.7,0,2.1,4.7,2.5,0],[5.7,0,2.1,4.7,2.5,1]];
    for(const s of [-1,1])layout.push(
      [3.56*s,5.9*s,4.62,1.94,2.3,1],[-3.72*s,7.8*s,4.3,1.82,2.2,0],
      [-3.02*s,3.2*s,2.52,1.27,1.91,2],[7.94*s,9.37*s,2.21,1.43,1.66,0],
      [-8.41*s,4.85*s,1.62,2.08,1.57,0],[8.46*s,1.8*s,1.96,1.12,1.43,1]
    );
    const deck=texture(eco?816:1248,eco?1088:1664,(g,width,height)=>{
      // Keep the painted lines in court coordinates even at the smaller Eco resolution.
      const w=1536,h=2048;g.scale(width/w,height/h);
      const grad=g.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,'#777e8b');grad.addColorStop(.44,'#696f7d');grad.addColorStop(1,'#435068');
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      // Sunset catches the rough, water-streaked centre of the quay.
      g.save();g.transform(1,0,.32,1,0,0);
      const dusk=g.createLinearGradient(-90,0,940,0);
      for(const [u,c] of [[0,'#dd987700'],[.24,'#f9865838'],[.48,'#ffce897a'],[.73,'#fca07041'],[1,'#d9856800']])
        dusk.addColorStop(u,c);
      g.fillStyle=dusk;g.fillRect(-90,0,1030,h);
      for(let i=0;i<680;i++){
        const x=430+sin(i*64.38)*(68+i%314),y=i*739%h;
        g.fillStyle=i%4?'#ffddb023':'#1e274e21';
        g.fillRect(x-i%72,y,8+i%109,.9+i%4);
      }
      g.restore();
      for(let j=0;j<8;j++)for(let i=0;i<6;i++){
        const x=i*256,y=j*256;
        g.fillStyle=rnd()<.5?'#fff1c50d':'#15203514';g.fillRect(x,y,256,256);
        g.strokeStyle='#1a253962';g.lineWidth=2;g.strokeRect(x,y,255,255);
        g.fillStyle='#fff1d45c';g.fillRect(x+2,y+2,252,1);g.fillRect(x+2,y+2,1,252);
        for(const dx of [11,245])for(const dy of [11,245]){
          dot(g,x+dx,y+dy,3.1,'#1b274b91');dot(g,x+dx-1,y+dy-1,1.7,'#f2debda4');
        }
      }
      // Inlaid crane rails flank the sprint to the flag. Reuse a section of
      // ribbed steel with a polished lip and a deep, shaded wheel groove.
      const rail=document.createElement('canvas');rail.width=26;rail.height=112;
      const steel=rail.getContext('2d'),lip=steel.createLinearGradient(0,0,26,0);
      for(const [t,c] of [[0,'#20283b'],[.08,'#515361'],[.13,'#ffe6bc'],[.29,'#9093a0'],[.34,'#293042'],[.59,'#171b28'],[.66,'#ffe6c6'],[.83,'#808393'],[1,'#353949']])
        lip.addColorStop(t,c);
      steel.fillStyle=lip;steel.fillRect(0,0,26,112);
      for(let y=0;y<112;y+=8){
        steel.fillStyle='#505365';steel.fillRect(10,y,5,3);
        steel.fillStyle='#c9b5a3';steel.fillRect(10,y,5,1);
      }
      steel.fillStyle='#2d3446';steel.fillRect(0,46,26,20);
      steel.fillStyle='#ffe3ae';steel.fillRect(0,46,26,2);
      for(const x of [5,21])dot(steel,x,56,2,'#b9a9a0');
      for(const s of [-1,1])for(const d of [-1,1]){
        g.save();g.translate(w/2+d*75,h/2);g.scale(d,s);
        for(let y=194;y<642;y+=112)g.drawImage(rail,0,y);
        g.fillStyle=s>0?'#ffca25c4':'#ff4869cb';
        for(let y=194;y<642;y+=56)g.fillRect(29,y,5,36);
        g.restore();
      }
      // Use the upper bytes of each draw for the grain tone and coverage.
      const grain=document.createElement('canvas');grain.width=grain.height=256;
      const ctx=grain.getContext('2d'),noise=ctx.createImageData(256,256),pixels=noise.data;
      for(let k=0;k<pixels.length;k+=4){
        const n=rnd()*65536|0,v=n>32767?225:22,a=n&255;
        pixels[k]=v;pixels[k+1]=v+9;pixels[k+2]=v+19;pixels[k+3]=a<105?12+a*.38:0;
      }
      // Preserve the original 102k four-sample grain stream for gameplay.
      advance(102000*4-pixels.length/4);
      ctx.putImageData(noise,0,0);
      g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w,h);
      // Recessed drainage channels and tyre scuffs stay below the paint.
      for(const x of [92,1428]){
        for(const y of [257,769,1281,1793]){
          g.fillStyle='#28344b';g.fillRect(x,y,16,213);
          g.fillStyle='#a8a4a3';g.fillRect(x-2,y,2,213);
          for(let i=0;i<26;i++){
            g.fillStyle='#596174';g.fillRect(x,y+8*i+4,16,4);
            g.fillStyle='#c4bab4';g.fillRect(x,y+8*i+4,16,1);
          }
        }
      }
      for(let k=0;k<9;k++){
        const x=k*331%w,y=k*853%h;
        for(const r of [182,257]){
          g.strokeStyle='#1f243622';g.lineWidth=12;
          g.beginPath();g.arc(x,y,r,k*.73,k*.73+1.98);g.stroke();
          g.strokeStyle='#131b3020';g.setLineDash([3,5]);g.stroke();g.setLineDash([]);
        }
      }
      // Keep the larger impacts unique, stamp the small flecks from a pair of swatches.
      const savedSeed=seed;
      const flecks=['#eec24472','#ce4c6675'].map(c=>{
        const tile=document.createElement('canvas');tile.width=tile.height=96;
        paint(tile.getContext('2d'),48,48,40,c);
        return tile;
      });
      seed=savedSeed;
      for(let i=0;i<290;i++){
        const x=rnd()*w,y=rnd()*h,r=4+rnd()**4*60;
        if(r>39){
          paint(g,x,y,r,i%2?'#de3f6eaf':'#ffc52caa');
          g.lineWidth=2;g.strokeStyle='#fff1b38c';g.beginPath();g.arc(x,y,r*.49,3.45,4.36);g.stroke();
        }else{
          g.drawImage(flecks[i%2],x-1.2*r,y-1.2*r,2.4*r,2.4*r);
          advance(21*3); // Same stream as paint().
        }
      }
      g.strokeStyle='#f8edd0b9';g.lineWidth=6;g.strokeRect(82,84,w-164,h-168);
      g.setLineDash([35,18]);g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.setLineDash([]);
      g.save();g.translate(w/2,h/2);g.scale(w/24,h/32);
      function ring(x,z,r,col){
        g.strokeStyle=col;g.lineWidth=.11;g.beginPath();g.arc(x,z,r,0,tau);g.stroke();
        dot(g,x,z,r,col+'2a');
      }
      ring(0,0,2.4,'#fff6d8');ring(0,0,2.17,'#fff6d8');
      for(const s of [-1,1]){
        const col=s>0?'#ffdb25':'#ff4767';
        ring(0,s*12.3,2.15,col);ring(0,s*12.3,1.93,col);
        // Stencilled lane chevrons and short hash marks lead into the centre.
        g.save();g.rotate(s>0?0:PI);g.fillStyle=col+'c4';
        for(let i=0;i<3;i++){
          const z=3.16+i*.59;
          g.beginPath();g.moveTo(-.52,z+.3);g.lineTo(0,z);g.lineTo(.52,z+.3);
          g.lineTo(.52,z+.49);g.lineTo(0,z+.19);g.lineTo(-.52,z+.49);g.fill();
        }
        for(let i=0;i<12;i++){
          g.rotate(PI/12);g.fillRect(-.038,-2.69,.076,i%3?.11:.22);
        }
        g.restore();
        for(let i=-5;i<=5;i++)for(let j=0;j<2;j++){
          g.save();g.translate(i*1.94,s*(13.9+j*.31));g.transform(1,0,-.58,1,0,0);
          g.fillStyle=col;g.fillRect(-.51,0,1,.21);g.restore();
        }
        for(const x of [-9.7,9.7])for(let i=0;i<5;i++){
          g.beginPath();const z=s*(i*.7+5);
          g.moveTo(x-.46,z);g.lineTo(x,z-s*.3);g.lineTo(x+.46,z);g.stroke();
        }
      }
      // Recessed loading bays with stencilled numbers and worn safety tape.
      // Draw in metres to keep the markings aligned with both teams' posts.
      for(const s of [-1,1]){
        g.save();g.translate(0,s*12.3);if(s<0)g.rotate(PI);
        const c=s>0?'#ffda37':'#ff5172';
        dot(g,0,0,1.84,'#1622398c');
        g.lineWidth=.14;g.strokeStyle='#142335dd';g.beginPath();g.arc(0,0,2.04,0,tau);g.stroke();
        for(let i=0;i<48;i++){
          g.rotate(tau/48);g.fillStyle=c;
          g.beginPath();g.moveTo(-.1,1.96);g.lineTo(.02,1.96);g.lineTo(.11,2.11);g.lineTo(-.01,2.11);g.fill();
          if(!(i%4))dot(g,0,1.75,.037,'#f0e5c7');
        }
        g.fillStyle='#fff4d8c4';g.font='900 1.64px Unbounded,sans-serif';g.textAlign='center';
        g.fillText('17',0,.56,2.22);
        g.fillStyle='#253346ac';g.fillRect(-1.25,-.08,2.5,.056);
        for(const x of [-2.32,2.32]){
          const shade=g.createRadialGradient(x,0,.13,x,0,.6);
          shade.addColorStop(0,'#080f26bf');shade.addColorStop(1,'#080f2600');
          g.fillStyle=shade;g.fillRect(x-.6,-.6,1.2,1.2);
          g.fillStyle='#2e3b50';g.fillRect(x-.215,-.215,.43,.43);
          g.fillStyle='#abaa9e';g.fillRect(x-.215,-.215,.43,.028);
          for(const dx of [-.153,.153])for(const dz of [-.153,.153])dot(g,x+dx,dz,.025,'#dad3b4');
        }
        g.fillStyle=c;
        for(const x of [-1,1]){
          g.save();g.scale(x,1);
          g.fillRect(2.65,-.048,2.7,.096);
          for(let i=0;i<5;i++)g.fillRect(2.76+.48*i,-.32,.045,.64);
          g.restore();
        }
        g.restore();
      }
      // The lamps leave a pool of coloured light across the base paint.
      for(const z of [-12.3,12.3])for(const x of [-2.32,2.32]){
        const glow=g.createRadialGradient(x,z,.01,x,z,1.3);
        glow.addColorStop(0,z>0?'#ffba1666':'#ff174858');
        glow.addColorStop(1,z>0?'#ffad1200':'#fc395900');
        g.fillStyle=glow;g.fillRect(x-1.3,z-1.3,2.6,2.6);
      }
      // Contact shadows and sun shadows are baked into the court once.
      for(const b of layout){
        const [x,z,w,d,h]=b;
        g.fillStyle='#121d3990';g.beginPath();
        for(const [a,t] of [[-w/2,-d/2],[w/2,-d/2],[w/2+h*.55,-d/2+h],[w/2+h*.55,d/2+h],[-w/2+h*.55,d/2+h],[-w/2,d/2]])g.lineTo(x+a,z+t);
        g.fill();
        g.save();g.translate(x,z+d/2);g.scale(w*.72,1.55);
        const reflected=g.createRadialGradient(0,0,.07,0,0,1);
        reflected.addColorStop(0,['#1fb6d962','#e34b2667','#39f3df30'][b[5]]);
        reflected.addColorStop(1,'#24314c00');
        g.fillStyle=reflected;g.fillRect(-1,0,2,1);g.restore();
        g.shadowBlur=17;g.shadowColor='#080a15';g.fillStyle='#0e1729a8';
        if(b[5]===2){
          for(const s of [-1,1])g.fillRect(x+s*(w-.42)/2-.21,z-d/2,.42,d);
        }else g.fillRect(x-w/2,z-d/2,w,d);
        g.shadowBlur=0;
      }
      g.restore();
    },1);
    plane(world,new T.MeshLambertMaterial({map:deck}),0,0,0,24,32,0,true);
    batch(world,enamel);
    function folds(g){
      // A single translucent stamp repeats the trapezoidal steel folds over the lettering.
      const press=document.createElement('canvas');press.width=36;press.height=348;
      const ctx=press.getContext('2d'),rib=ctx.createLinearGradient(0,0,36,0);
      for(const [t,c] of [[0,'#fff3d300'],[.06,'#152338c7'],[.17,'#14203abf'],[.2,'#111c316e'],
        [.48,'#12253e59'],[.5,'#ffc98792'],[.62,'#fff6d257'],[.66,'#fffbe5a8'],[.7,'#ffe5b411'],[1,'#ffe5b400']])
        rib.addColorStop(t,c);
      ctx.fillStyle=rib;ctx.fillRect(0,0,36,348);
      ctx.fillStyle='#091933b8';ctx.fillRect(2,0,20,8);
      ctx.fillStyle='#ffdc9b8f';ctx.fillRect(2,342,20,5);
      return g.createPattern(press,'repeat-x');
    }
    function panel(g,i,stamp){
      const w=768,h=384,col=i?'#d05238':'#197b92';
      g.fillStyle=col;g.fillRect(0,0,w,h);
      g.fillStyle='#fff9df';g.font='900 110px Unbounded, sans-serif';g.fillText('ИСКРА',50,163,625);
      g.font='800 44px monospace';g.fillText('MSK  //  0'+(i+1),52,317);
      for(let x=495;x<725;x+=32){
        g.fillStyle=x%64>32?'#ffe167':'#17263b';g.beginPath();g.moveTo(x,276);g.lineTo(x-31,276);g.lineTo(x-51,323);g.lineTo(x-20,323);g.fill();
      }
      g.save();g.translate(22,16);
      g.fillStyle=stamp;g.fillRect(0,0,720,348);g.restore();
      const grime=g.createLinearGradient(0,0,0,h);
      for(const [t,c] of [[0,'#101e33f4'],[.12,'#ffce8019'],[.54,'#e4ba8704'],[.8,'#151e3627'],[1,'#101528d6']])
        grime.addColorStop(t,c);
      g.fillStyle=grime;g.fillRect(0,0,w,h);
      // Bolted handling plates distinguish the two lanes even without colour.
      g.fillStyle='#08192b9c';g.fillRect(585,71,125,108);
      g.fillStyle='#fbd363';g.fillRect(581,64,125,106);
      g.fillStyle='#172136';g.fillRect(587,70,113,94);
      g.fillStyle='#ffd251';g.fillRect(591,74,105,86);
      g.fillStyle='#172136';
      if(i){
        g.beginPath();g.ellipse(643,120,39,28,0,Math.PI,tau);g.fill();
        g.fillRect(639,84,8,54);
        g.beginPath();g.arc(632,138,11,0,Math.PI);
        g.save();g.strokeStyle='#172136';g.lineWidth=8;g.stroke();g.restore();
        for(const x of [611,623,662,674])g.fillRect(x,84,5,10);
      }else{
        g.fillRect(605,144,77,7);
        for(const x of [623,664]){
          g.fillRect(x-6,99,12,40);
          g.beginPath();g.moveTo(x,82);g.lineTo(x-18,106);g.lineTo(x+18,106);g.fill();
        }
      }
      for(const x of [596,691])for(const y of [80,154])dot(g,x,y,3,'#4b3a31');
      // Chips expose primer on the edges. Consume the same four draws per chip
      // on both quality settings so paint trajectories remain identical.
      for(let j=0;j<550;j++){
        if(j%138===0)g.fillStyle=['#191b307d','#c4804e92','#ffe1af65','#38202da6'][j/138];
        const x=w*rnd(),y=h*rnd(),r=1+rnd()*4,v=rnd();
        if(!eco||j%2)g.fillRect(j<138?45+36*(x/40|0):x,y,r,1+25*v**7);
      }
      for(const y of [7,h-17]){
        g.fillStyle='#1824369b';g.fillRect(0,y+5,w,7);
        g.fillStyle='#f9d2928f';g.fillRect(0,y,w,2);
        for(let x=13;x<w;x+=45){
          dot(g,x,y+4,4,'#111b3399');dot(g,x-1,y+3,2.3,'#d8be98');
        }
      }
      for(let j=0;j<7;j++)wetPaint(g,w*rnd(),175+180*rnd(),18+rnd()*27,j%2?'#ffcd27':'#ff396e');
    }
    function doors(g){
      g.fillStyle='#12223a';g.fillRect(0,0,256,320);
      const lip=g.createLinearGradient(0,0,0,64);
      for(const [y,c] of [[0,'#101c32'],[.1,'#233750'],[.22,'#384b62'],[.88,'#2e4056'],[1,'#71808a']])
        lip.addColorStop(y,c);
      for(const x of [7,132]){
        g.fillStyle='#344760';g.fillRect(x,5,117,310);
        for(let j=0;j<4;j++){
          g.save();g.translate(x+6,14+76*j);
          g.fillStyle=lip;g.fillRect(0,0,105,64);
          g.fillStyle='#131d3266';g.fillRect(38,0,10,64);g.restore();
        }
        for(const y of [36,142,262]){
          const u=x===7?0:227;
          g.fillStyle='#111d31';g.fillRect(u,y,29,18);
          g.fillStyle='#899098';g.fillRect(u,y,28,13);
          g.fillStyle='#c4b99f';g.fillRect(u,y,28,2);
          for(const i of [7,21])dot(g,u+i,y+7,2,'#283247');
        }
      }
      // The two plated rods sit outside the shipping labels.
      for(const x of [39,217]){
        g.fillStyle='#0918317d';g.fillRect(x-2,9,12,302);
        for(const y of [18,92,221,290]){
          g.fillStyle='#121f33';g.fillRect(x-10,y,21,13);
          g.fillStyle='#adada3';g.fillRect(x-10,y,21,7);
          g.fillStyle='#eedab6';g.fillRect(x-10,y,21,2);
        }
      }
      g.fillStyle='#ffbd49';g.fillRect(137,32,69,37);
      g.fillStyle='#19263c';g.font='900 25px monospace';g.fillText('P–17',142,58,58);
      g.fillStyle='#f6ead3';g.fillRect(53,224,64,42);
      for(let j=0;j<15;j++)g.fillRect(53+j*4,271,1+j%3,12);
      g.fillStyle='#28334a';g.font='bold 16px monospace';g.fillText('MSK',59,243);
      g.fillRect(59,249,45,3);g.fillRect(59,256,29,2);
      for(let i=0;i<550;i++){
        g.fillStyle=i%2?'#101a34a1':'#c9a8874a';
        g.fillRect(256*rnd(),320*rnd(),.6+rnd()*1.4,1+8*rnd()**5);
      }
      for(let i=0;i<7;i++)wetPaint(g,256*rnd(),85+218*rnd(),9+rnd()*17,i%2?'#ffcd27':'#ff396e');
    }
    enamel.map=texture(sheetW,sheetH,g=>{
      // Reserve white in the lower right for the vertex colours on rails and posts.
      g.fillStyle='#fff';g.fillRect(0,0,sheetW,sheetH);
      const stamp=folds(g);
      panel(g,0,stamp);g.translate(0,384);panel(g,1,stamp);g.translate(0,384);
      doors(g);g.translate(256,0);
      const steel=g.createLinearGradient(0,0,0,232);
      for(const [u,c] of [[0,'#fce1bd'],[.035,'#25354b'],[.12,'#a0b2b7'],[.58,'#7587a4'],[1,'#243249']])
        steel.addColorStop(u,c);
      g.fillStyle=steel;g.fillRect(0,0,256,232);
      for(let i=0;i<8;i++){
        const x=i*32;
        g.fillStyle='#10284073';g.fillRect(x,12,7,205);
        g.fillStyle='#fee4aa70';g.fillRect(x+7,12,2,205);
        g.fillStyle='#06172661';g.fillRect(x+1,12,5,3);
        g.fillStyle='#ffdfb68e';g.fillRect(x,217,7,2);
        for(const y of [6,224])dot(g,x+16,y,2.2,'#d9dedc');
      }
      g.fillStyle='#182c45c9';g.fillRect(31,103,69,60);
      g.fillStyle='#fdedd8';g.font='900 47px monospace';g.fillText('17',37,150);
      for(let i=0;i<4;i++){
        const x=164+i*18;
        g.fillStyle='#fef3d368';g.beginPath();g.moveTo(x,124);g.lineTo(x+10,124);
        g.lineTo(x-6,151);g.lineTo(x-16,151);g.fill();
      }
      for(let i=0;i<360;i++){
        g.fillStyle=i%3?'#18263747':'#bc783a4d';
        g.fillRect(i*71%256,i*173%209,1+i%4,2+i%17);
      }
      const rubber=g.createLinearGradient(0,0,0,232);
      for(const [t,c] of [[0,'#182137'],[.09,'#465269'],[.11,'#101729'],[.12,'#fff'],[.24,'#eee'],[.69,'#acacac'],[.76,'#5c5c5c'],[.77,'#111429'],[.81,'#344054'],[1,'#0a1022']])
        rubber.addColorStop(t,c);
      g.fillStyle=rubber;g.fillRect(256,0,256,232);
      g.fillStyle='#18212e93';
      for(let x=260;x<512;x+=8)for(const y of [34,169])g.fillRect(x,y,5,2);
      for(let x=275;x<505;x+=209){
        g.fillRect(x,25,9,155);g.fillRect(x-5,52,19,23);
        dot(g,x+4,62,4,'#e0e5ed');
      }
      g.fillStyle='#2c3a50';g.fillRect(0,248,512,64);
      for(let x=10;x<510;x+=24){
        g.fillStyle='#172337';g.fillRect(x,248,5,64);
        g.fillStyle='#777e8a';g.fillRect(x+5,248,2,64);
      }
      // Thin, backlit rows of windows on the far side of the water.
      g.fillStyle='#333c5a';g.fillRect(-256,320,256,64);
      for(let x=0;x<20;x++)for(let y=0;y<8;y++){
        const n=(x*77+y*111+x*y*41)%31;
        g.fillStyle=n<7?'#ffde91':n<12?'#ee8966':'#1a2544';
        g.fillRect(x*12.8-254,324+y*7,8,3);
      }
    },eco?11/16:1);
    // Keep the padding indexed so adjacent triangles share edge vertices.
    const steps=eco?3:5;
    const bumper=new T.BoxGeometry(1,1,1,steps,steps,steps);
    const {position,normal,uv}=bumper.attributes,n=V();
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i),u=.5/steps;
      const sx=Math.sign(x),sy=Math.sign(y),sz=Math.sign(z);
      n.set(x-sx*u,y-sy*u,z-sz*u).normalize();
      position.setXYZ(i,sx*.36+n.x*.14,sy*.36+n.y*.14,sz*.36+n.z*.14);
      const span=normal.getX(i)?position.getZ(i):position.getX(i);
      uv.setXY(i,.5+span,.5+position.getY(i));
      normal.setXYZ(i,n.x,n.y,n.z);
    }
    const archSign=basic(0xffffff,{map:texture(384,64,ctx=>{
      const tint=ctx.createLinearGradient(0,0,0,64);
      tint.addColorStop(0,'#46767f');tint.addColorStop(.4,'#1a525b');tint.addColorStop(1,'#0b3247');
      ctx.fillStyle=tint;ctx.fillRect(0,0,384,64);
      ctx.fillStyle='#6affe4';ctx.fillRect(0,0,384,3);ctx.fillRect(0,61,384,3);
      for(let i=0;i<5;i++)for(const x of [4,364])ctx.fillRect(x,11+i*9,16,4);
      ctx.fillStyle='#cbfff1';ctx.font='800 44px Onest,sans-serif';
      ctx.textAlign='center';ctx.fillText('↓   ИСКРА   ↓',192,47);
    })});
    // Opposite lanes share buffers, but can still hide independently.
    const covers=new Map();
    for(const [x,z,w,d,h,k] of layout){
      const key=[w,d,h,k].join(),other=covers.get(key);
      const o=other?other.clone():group();
      o.position.set(x,0,z);
      blocks.push({x,z,w:w*.5,d:d*.5,h,o,tunnel:k===2});
      if(other){scene.add(o);continue}
      covers.set(key,o);
      const a=max(w,d),b=min(w,d);
      if(d>w)o.rotation.y=PI/2;
      if(k===2){
        // Iskra fits under the padded beam. Human players need the long route.
        for(const sign of [-1,1]){
          mesh(o,bumper,ink,.5*(w-.42)*sign,.96,0,.42,1.92,d);
          for(const y of [.51,.77])box(o,0x33eac9,sign*(w-.42)/2,y,0,.435,.099,d+.014);
        }
        mesh(o,bumper,teal,0,1.705,0,w,.41,d);
        box(o,lamps,0,1.51,0,1.62,.031,d+.012);
        for(const sign of [-1,1])plane(o,archSign,0,1.72,sign*(d/2+.006),1.69,.29,sign===1?0:PI);
      }else if(h>=2){
        box(o,0xffffff,0,h/2,0,a,h,b).userData.faces=[door,top,[0,k*384,768,384]];
        for(const s of [-1,1]){
          for(const j of [0,h])box(o,ink,0,j,s*b/2,a+.04,.105,.086);
          for(let i=-1;i<=1;i+=2){
            const rod=i*(b-.06)*89/256;
            box(o,0x788799,s*a/2,h/2,rod,.06,h,.048);
            box(o,0xc0ad8e,s*(a/2+.02),h*.41,rod-i*.09,.064,.071,.27);
            box(o,ink,s*a/2,h/2,i*b/2,.095,h,.095);
          }
        }
      }else{
        mesh(o,bumper,k===0?0x25aab9:0xf78742,0,h*.5,0,a,h,b).userData.faces=[padCover,top,padCover];
        for(const s of [-1,1])box(o,0xffdb69,0,h*.63,s*(b*.5+.016),a*.77,.074,.02);
      }
      batch(o,k===2?painted:enamel);
    }
    const zone=group(),bases=[0,1].map((side)=>{
      const g=group();g.position.z=side?-12.3:12.3;
      const light=basic(team[side]);
      // Both beacons share two draws, including the metal sockets and
      // the tinted edges around each illuminated section.
      const rim=side?0xaf2344:0xcc8117;
      for(const x of [-2.32,2.32]){
        box(g,0x34445c,x,1,0,.12,2,.12);
        box(g,ink,x,.125,0,.234,.25,.234);
        box(g,0x687383,x,.258,0,.198,.038,.198);
        box(g,ink,x,.88,0,.198,.098,.198);
        box(g,0x8f969c,x,2.044,0,.19,.05,.19);
        box(g,rim,x,1.48,0,.15,1.1,.15);
        for(let i=0;i<5;i++)box(g,light,x,1.04+i*.22,0,.156,.19,.156);
        for(const s of [-1,1])for(const z of [-.077,.077])box(g,ink,x+s*.077,1.48,z,.019,1.1,.019);
      }
      batch(g);return g;
    });
    const pennant=group();
    box(pennant,ink,0,1,0,.058,2,.058);
    const flagMat=basic(0xe4fffb,{side:T.DoubleSide,map:texture(192,128,g=>{
      const fabric=g.createLinearGradient(0,0,192,50);
      for(const [x,c] of [[0,'#a9b5b9'],[.23,'#fff'],[.58,'#b7bfc6'],[.89,'#fff'],[1,'#e1ebeb']])
        fabric.addColorStop(x,c);
      g.fillStyle=fabric;g.fillRect(0,0,192,128);
      g.fillStyle='#132237';g.fillRect(5,0,9,128);
      g.beginPath();g.moveTo(117,9);g.lineTo(59,73);g.lineTo(93,73);
      g.lineTo(80,119);g.lineTo(142,51);g.lineTo(105,51);g.closePath();g.fill();
      g.fillRect(176,0,4,128);g.fillRect(185,0,7,128);
    })});
    const cloth=new T.PlaneGeometry(.96,.62,9,2),fold=cloth.attributes.position;
    mesh(pennant,cloth,flagMat,.48,1.69,0);
    function ripple(time){
      for(let i=0;i<fold.count;i++){
        const u=(i%10)/9,v=Math.floor(i/10)/2,phase=u*6-time*5+v*.54;
        fold.setY(i,(.5-v)*.62+u*(.04*sin(phase)-.069));
        fold.setZ(i,u*(.12*cos(phase)+.045*sin(phase*1.7)));
      }
      fold.needsUpdate=true;
    }
    ripple(0);
    mesh(pennant,sphere,lamps,0,2.04,0,.08,.08,.08);
    const circleMat=basic(0x9feafa);
    mesh(zone,new T.TorusGeometry(2.4,.045,5,48),circleMat,0,.06,0).rotation.x=PI/2;
    // The two target discs sit entirely inside the control circle.
    const stationRadius=.9,stations=[{x:1.18,z:.82},{x:-1.18,z:.82}];
    const stationMap=texture(128,128,g=>{
      dot(g,64,64,64,'#ffffff47');
      g.strokeStyle='white';g.lineWidth=6;
      g.beginPath();g.arc(64,64,60,0,tau);g.stroke();
      for(let i=0;i<4;i++){
        g.beginPath();g.moveTo(52,17);g.lineTo(64,30);g.lineTo(76,17);g.stroke();
        g.translate(128,0);g.rotate(PI/2);
      }
      dot(g,64,64,10,'white');
    });
    const discs=stations.map(()=>plane(zone,basic(gold,{map:stationMap,transparent:true,depthWrite:false}),
      0,.042,0,stationRadius*2,stationRadius*2,0,true));
    const blob=decal((g)=>{
      const f=g.createRadialGradient(128,128,14,128,128,128);
      f.addColorStop(0,'#00091ad9');f.addColorStop(.63,'#07162584');f.addColorStop(1,'#00091a00');
      g.fillStyle=f;g.fillRect(0,0,256,256);
    });
    const dotMats=team.map(c=>new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.22}));
    const splats=team.map((c,i)=>decal(g=>wetPaint(g,128,128,100,i?'#ff215c':'#ffda15')));
    // A projected net stops paint in either direction. Players and their
    // routes pass through it. Allocate the single sheet only on first use.
    const net={x:0,z:-1.95,w:2.32,d:0,h:2.08};
    let meshNet,charges,stops,netUntil,netNote;
    function raiseNet(){
      if(!meshNet){
        const film=decal(()=>{},192,88);
        film.side=T.DoubleSide;film.forceSinglePass=true;
        meshNet=plane(zone,film,0,net.h/2,net.z,net.w*2,net.h);
      }
      charges=3;
      const g=meshNet.material.map.image.getContext('2d');
      g.clearRect(0,0,192,88);
      const tint=g.createLinearGradient(0,0,0,88);
      tint.addColorStop(0,'#052855bd');tint.addColorStop(.48,'#083c5629');tint.addColorStop(1,'#019f9db0');
      g.fillStyle=tint;g.fillRect(0,0,192,88);
      g.strokeStyle='#79ffefa6';g.beginPath();
      for(let x=-88;x<192;x+=12){
        g.moveTo(x,0);g.lineTo(x+88,88);g.moveTo(x,88);g.lineTo(x+88,0);
      }
      g.stroke();
      g.lineWidth=2;g.strokeStyle='#9fffea';g.strokeRect(1,1,190,86);
      for(const x of [0,188]){
        g.fillStyle='#0c2849';g.fillRect(x,0,4,88);
        g.fillStyle='#ffdb45';
        for(let y=0;y<88;y+=12)g.fillRect(x,y,4,7);
      }
      netBars(g);
    }
    function netBars(g){
      g.fillStyle='#0a2040';g.fillRect(65,0,62,9);
      for(let i=0;i<3;i++){
        g.fillStyle=i<charges?'#6affdf':'#47607a';
        g.fillRect(68+i*19,2,17,5);
      }
      meshNet.material.map.needsUpdate=true;
    }
    function cutsNet(a,b){
      if((a.z-net.z)*(b.z-net.z)>0||a.z===b.z)return false;
      return abs(a.x+(net.z-a.z)*(b.x-a.x)/(b.z-a.z))<=net.w;
    }
    function catchPaint(b){
      const side=b.p.side;
      if(side)stops++;
      netUntil=elapsed+1.55;
      netNote=side?'Сетка ловит краску!':'Своя краска · Обойди сбоку';
      charges--;
      if(!charges){
        netNote=side?'Сетка снята · В укрытие!':'Своя краска сняла сетку';
        endPlay();
        return;
      }
      const g=meshNet.material.map.image.getContext('2d');
      g.drawImage(splats[side].map.image,80+96*b.x/net.w,72-88*b.y/net.h,32,32);
      netBars(g);
    }
    // Ring buffers bound the paint marks and flying balls even on a long match.
    const pool=Array.from({length:42},()=>{
      const m=mesh(scene,sphere,dotMats[0],0,0,0,.081,.081,.081);
      m.visible=false;return {m};
    });
    const spots=Array.from({length:eco?20:42},()=>{
      const m=plane(scene,splats[0],0,0,0,1,1);m.visible=false;return m;
    });
    let head=0,stain=0;
    function splatter(x,y,z,side,nx=0,nz=0){
      const m=spots[stain++%spots.length],r=.65+rnd()*.49;
      m.visible=true;m.material=splats[side];m.scale.set(r,r,1);
      m.position.set(x+nx*.063,nx||nz?y:.019,z+nz*.063);
      const tilt=rnd()-.5;
      m.rotation.set(nx||nz?0:-PI/2,atan2(nx,nz),nx||nz?tilt*.22:tilt*tau,'YXZ');
    }
    style.textContent=`
    #sportPlay.pb{font-family:Onest,sans-serif;text-shadow:0 1px 5px #051028,0 1px 3px #061025;--pad:calc(env(safe-area-inset-bottom) + max(14px,4vh))}
    #sports:has(.pb) #sportName{display:none}
    #pbRadar{position:absolute;left:var(--edge);top:calc(var(--top) + 3px);width:clamp(62px,13.4vmin,103px);height:auto;pointer-events:none;z-index:3;overflow:visible}
    #pbTeam .bait{stroke:#8cfbeb;stroke-width:.75}
    #pbPlays{position:absolute;left:var(--edge);top:calc(var(--top) + clamp(90px,18.3vmin,140px));display:flex;flex-direction:column;gap:4px;z-index:2}
    #pbPlays button{position:relative;display:grid;place-items:center;align-content:center;gap:2px;min-height:48px;width:clamp(62px,13.4vmin,103px);font:650 clamp(11px,1.3vmin,14px)/1.1 Onest;background:#081829a3;color:#fff;border-radius:4px;touch-action:none}
    #pbPlays span{display:flex;gap:5px;align-items:center;color:#ffdc54}
    #pbPlays svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linejoin:round;stroke-linecap:round}
    #pbPlays button:disabled{opacity:.52}
    #pbPlays button[aria-pressed=true]{color:#102137;background:#ffdc54;opacity:1}
    #pbPlays button[aria-pressed=true] span{color:inherit}
    #sportPlay :is(#pbRelay,#pbScreen){position:absolute;right:var(--edge);bottom:var(--pad);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:53px;min-width:87px;padding:6px 8px;background:#071628cf;color:#ffdc54;border:1px solid #ffffff69;border-radius:7px;font:680 13px/1.1 Onest;touch-action:none}
    #sportPlay #pbScreen{transform:translateY(calc(-100% - 6px));color:#8cfbeb}
    :is(#pbRelay,#pbScreen) small{font:600 11px/1.2 Onest;color:white}
    #sportPlay :is(#pbRelay,#pbScreen)[data-ready]{background:#92f9e1;color:#092838;border-color:white}
    :is(#pbRelay,#pbScreen)[data-ready] small{color:#164540}
    #sportPlay.pb.mobile :is(#pbRelay,#pbScreen){bottom:calc(var(--pad) + clamp(140px,26vmin + 20px,188px));min-width:77px;padding:4px;min-height:47px}
    @media(max-height:430px){#sportPlay.pb.mobile :is(#pbRelay,#pbScreen){right:calc(var(--edge) + 70px);bottom:var(--pad)}}
    #pbPlays button:after{content:'';position:absolute;bottom:0;left:0;right:0;height:3px;background:#a0f4dc;transform:scaleX(var(--ready,0));transform-origin:left}
    #pbPlays button[aria-pressed=true]:after{background:#198e88}
    @media(max-width:500px){#pbPlays{top:calc(var(--top) + 124px)}}
    @media(max-height:430px){#pbPlays{top:calc(var(--top) + 91px);flex-direction:row}#pbPlays button{min-height:44px}}
    #sportPlay #pbDash{width:clamp(51px,10.8vmin,67px);left:calc(var(--edge) + clamp(20px,5vmin,34px));bottom:calc(var(--pad) + clamp(103px,21vmin + 10px,146px));font-size:12px;background:#0a1e38a8}
    #sportPlay #pbDash:disabled{color:#fff;border-color:#fff4;opacity:.76;background:#192742c7}
    #sportPlay #pbDash b{font-weight:650;font-variant-numeric:tabular-nums}
    #sportPlay #pbDash svg{position:absolute;inset:-1px;width:calc(100% + 2px);height:calc(100% + 2px);fill:none;stroke-width:3;stroke-linecap:round;stroke:#8dffdf;transform:rotate(-90deg)}
    #sportPlay.pb:not(.mobile) #pbDash{bottom:var(--pad);left:var(--edge);width:62px}
    #sportPlay.pb:not(.mobile) #pbDash b:before{content:'R';display:block;color:#a0f4dc;font-weight:700}
    @media(max-height:430px) and (min-width:500px){
      #sportPlay.pb.mobile #pbDash{left:calc(var(--edge) + 103px);bottom:calc(var(--pad) + 20px)}
    }
    #sports:has(.pb) #sportScore strong:last-child{color:#ff7491}
    .pbTag,#pbAim,#pbOrder,#pbCall,#pbFlash,#pbOut{position:absolute;pointer-events:none}
    #sportPlay #pbHelp{position:absolute;z-index:1;left:50%;top:calc(42% + clamp(35px,5vw,54px));transform:translateX(-50%);
      width:clamp(134px,28vw,182px);min-height:51px;border:1px solid #defff7;border-radius:8px;color:#082139;
      background:#8cfbeb;display:grid;gap:2px;align-content:center;justify-items:center;font:730 15px/1.2 Onest;overflow:hidden}
    #pbHelp small{font:590 12px/1.2 Onest}
    #sportPlay #pbHelp:disabled{pointer-events:none;opacity:1;background:#06192feb;color:#e2fff9;border-color:#8cfbebad}
    #pbHelp:after{content:'';position:absolute;inset:auto 0 0;height:4px;background:#8cfbeb;transform:scaleX(var(--wipe,0));transform-origin:left}
    #pbOrder.aid{color:#93ffef}
    #sportPlay .pbTag.aid{color:#93ffef;--side:#8cfbeb!important}
    #pbAim{left:50%;top:50%;width:21px;height:21px;border-radius:50%;border:1.6px solid white;box-shadow:0 1px 3px #122849;transform:translate(-50%,-50%);display:grid;place-items:center}
    #pbAim:before{content:'';width:5px;height:5px;border-radius:50%;background:white;box-shadow:0 1px 2px #151e31}
    #pbAim.lock{border-color:#ffdf49}
    #pbAim.bait{border:2px solid #8cfbeb;box-shadow:0 0 0 3px #082139a8}
    #pbAim.bait:before{width:7px;height:7px;background:#8cfbeb;transform:rotate(45deg);border-radius:0}
    #sportPlay .pbTag.bait{background:#11263de8;color:#8cfbeb;border-radius:5px;padding:3px 6px}
    #sportPlay .pbTag.bait:after{background:#8cfbeb}
    #pbAim.hit{border:3px solid #fff4a8;width:30px;height:30px}
    .pbTag{font-size:clamp(10px,1.2vw,14px);color:white;white-space:nowrap;transform:translate(-50%,-100%);text-align:center;line-height:1.2}
    .pbTag:after{content:'';display:block;margin:4px auto 0;width:8px;height:7px;clip-path:polygon(0 0,100% 0,50% 100%);background:var(--side)}
    #pbOrder,#pbCall,#pbOut{left:50%;transform:translateX(-50%);width:95%;text-align:center;font-weight:650}
    #pbOrder{top:calc(var(--top) + clamp(49px,6vh,66px));font-size:clamp(12px,1.3vw,16px);color:#fff3bc}
    #pbCall{bottom:calc(var(--pad) + 10px);font-size:clamp(12px,1.35vw,16px);text-wrap:balance;max-width:60%}
    #pbOut{top:42%;font:650 clamp(20px,3vw,34px)/1.4 Unbounded,sans-serif}
    #pbFlash{inset:0;background:radial-gradient(closest-side,transparent,#ff31692b 74%,#ea2b5ba1 170%)}
    #sportPlay .pbBtn,#pbPad{position:absolute;border-radius:50%;display:grid;place-items:center;width:clamp(60px,13vmin,84px);height:auto;aspect-ratio:1;pointer-events:auto;background:#0a1e3873;color:white;border:1px solid #fffa;font:650 clamp(12px,1.5vw,16px) Onest;text-shadow:0 1px 3px #0e162a;touch-action:none}
    #sportPlay #pbFire{right:var(--edge);bottom:var(--pad);background:#ffdf48;color:#0a1934;border:2px solid #fff6d6;text-shadow:none}
    #sportPlay #pbZoom{right:var(--edge);bottom:calc(var(--pad) + clamp(70px,13vmin + 10px,94px));font-size:12px}
    #sportPlay #pbTurn{left:50%;bottom:var(--pad);margin-left:-27px;width:54px;font-size:12px}
    #sportPlay #pbZoom[aria-pressed=true]{background:#ffd842;color:#151c30;text-shadow:none}
    #pbPad{left:var(--edge);bottom:var(--pad);width:clamp(93px,21vmin,136px);border:1px solid #fff6}
    #pbPad i{width:45%;height:45%;border-radius:50%;background:#fffd;box-shadow:0 2px 6px #04132766}
    .pb.mobile #pbCall{bottom:auto;top:calc(var(--top) + 71px);width:95%;font-size:12px}
    @media(max-width:500px){.pb.mobile #pbCall{max-width:72%;top:calc(var(--top) + 89px)}#pbOrder{max-width:calc(100% - 152px);text-wrap:balance}}
    @media(max-height:460px){.pb.mobile #pbCall{width:65%}}
    @media(max-width:390px) and (max-height:430px){
      #sportPlay.pb.mobile :is(#pbRelay,#pbScreen){right:var(--edge);bottom:calc(var(--pad) + 140px)}
    }
    @media(max-width:500px) and (max-height:430px){
      .pb.mobile :is(#pbOrder,#pbCall){left:auto;right:var(--edge);transform:none;width:calc(100% - 142px - 2 * var(--edge));font-size:11px}
      .pb.mobile #pbCall{top:calc(var(--top) + 82px)}
    }
    `;
    ui.className='pb'+(touch?' mobile':'');
    ui.innerHTML=`<div id="pbFlash" hidden></div><div id="pbAim"></div><div id="pbOrder"></div><div id="pbCall"></div><div id="pbOut"></div>
      <div id="pbPlays" role="group" aria-label="Команда напарникам">
        <button id="pbPush" aria-keyshortcuts="1"><span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11l7-7 7 7M3 17l7-7 7 7"/></svg>${touch?'':'1'}</span>Вперёд</button>
        <button id="pbCover" aria-keyshortcuts="2"><span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2L3 5v4q0 5 7 9 7-4 7-9V5z"/></svg>${touch?'':'2'}</span>Ко мне</button>
      </div>
      <button id="pbHelp" aria-keyshortcuts="4" hidden><span></span><small></small></button>
      <button id="pbRelay" aria-keyshortcuts="3" hidden><small></small><span></span></button>
      <button id="pbScreen" aria-keyshortcuts="4" hidden><small></small><span></span></button>
      <button id="pbDash" class="pbBtn" aria-label="Рывок" aria-keyshortcuts="R">
        <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" pathLength="100" stroke-dasharray="100"/></svg>
        <b>Рывок</b>
      </button>
      <div id="pbPad" aria-label="Джойстик"><i></i></div><button class="pbBtn" id="pbZoom">Прицел</button>
      <button class="pbBtn" id="pbFire">Краска</button><button class="pbBtn" id="pbTurn">К цели</button>`;
    const el=id=>ui.querySelector('#pb'+id);
    const pad=el('Pad'),zoom=el('Zoom'),fire=el('Fire'),turn=el('Turn'),aim=el('Aim'),call=el('Call'),order=el('Order');
    if(!touch)for(const e of [pad,zoom,fire,turn])e.hidden=true;
    const names=['Искра','Маша','Никита','Павел','Лена','Вера'];
    const roster=names.map((name,i)=>{
      const tag=document.createElement('span');tag.className='pbTag';tag.textContent=name;ui.append(tag);
      const side=i<3?0:1,actor=i?person(name,team[side]):goat(gold);
      const shadow=plane(scene,blob,0,.026,0,i?1.1:1,1.31,0,true);
      const mark=plane(actor.root,splats[1-side],0,i?1.25:.58,i?-.19:-.34,.4,.4,PI);
      return {actor,shadow,tag,mark,name,side};
    });
    const me=roster[0],flag={x:0,z:0,owner:null},keys=new Set();
    // Keep north fixed. Teammates are always visible, opponents only in
    // Iskra's forward view with a clear line of sight. The flag is public.
    const radar=document.createElementNS('http://www.w3.org/2000/svg','svg');
    radar.id='pbRadar';radar.setAttribute('viewBox','-13 -17 26 34');
    radar.setAttribute('aria-label','Площадка. Жёлтые у нижней базы');
    radar.innerHTML=`
      <rect x="-12" y="-16" width="24" height="32" rx="1.5" fill="#061525" fill-opacity=".72" stroke="#fff9" stroke-width=".28"/>
      <path d="M-12 0H12M0-16V16" stroke="#ffffff5e" stroke-width=".17" stroke-dasharray=".65 .55"/>
      <g fill="#b9cfdf99">${blocks.map(b=>`<rect x="${b.x-b.w}" y="${b.z-b.d}" width="${b.w*2}" height="${b.d*2}" rx=".24"${b.tunnel?' fill="#43cdba"':''}/>`).join('')}</g>
      <g fill="none" stroke-width=".44"><circle r="2.4" stroke="white"/><circle cy="12.3" r="2.12" stroke="#ffda38"/><circle cy="-12.3" r="2.12" stroke="#ff5771"/></g>
      <g id="pbPaths" fill="none" stroke="#ffe879" stroke-width=".47" stroke-dasharray=".9 .65"><path/><path/></g>
      <path id="pbLink" fill="none" stroke="#8cfbeb" stroke-width=".57" stroke-dasharray=".73 .43"/>
      <path id="pbNet" stroke="#8cfbeb" stroke-width="1" d="M${-net.w} ${net.z}h${2*net.w}" display="none"/>
      <g id="pbDiscs" fill="none" stroke-width=".44" display="none">
        <circle r="1.16" stroke="#ffdf44"/><circle r="1.16" stroke="#75fff3"/>
      </g>
      <g id="pbTeam">${roster.slice(1).map(()=>'<circle r=".94" stroke="#102033" stroke-width=".3"/>').join('')}</g>
      <g id="pbSelf"><path d="M0 0L-3.1-4.5Q0-6.2 3.1-4.5Z" fill="#d2fff5" fill-opacity=".31"/>
        <path d="M0-1.65 1.18 1.1 0 .62 -1.18 1.1Z" stroke="#1b2b36" stroke-width=".24" fill="white"/></g>
      <path id="pbMarker" d="M0-1.7 1.42 0 0 1.7 -1.42 0Z" fill="#80ffef" stroke="#0a534d" stroke-width=".3"/>`;
    ui.prepend(radar);
    const icons=el('Team').children,arrow=el('Self'),marker=el('Marker'),center=radar.querySelector('circle');
    const relay=el('Relay'),link=el('Link'),screenBtn=el('Screen'),netLine=el('Net');
    const marks=el('Discs'),help=el('Help'),outText=el('Out'),flashFx=el('Flash');
    const wipeTime=.5;
    let helper,helpUsed,savedBy,wipe,helpUntil;
    let wing,ownSpot,mateSpot,together,combos,bonusUntil;
    let firstTag,marked,partnersAim,duets,decoy,traps,trapUntil;
    let receiver,flight,linked,relays,catchTime,ready;
    let escort,screens,screenUntil;
    const paths=el('Paths').children,plays=el('Plays'),push=el('Push'),cover=el('Cover');
    const duration=7,rest=5;
    let play='',remaining=0,reload=0,assists=0;
    const radarColors=['#ffdb3d','#ff4b78'];
    let lastMap=-1;
    function mapAttr(node,name,value){
      if(node.getAttribute(name)!==value)node.setAttribute(name,value);
    }
    function plot(){
      if(elapsed-lastMap<.095&&elapsed>0)return;
      lastMap=elapsed;
      const at=p=>'translate('+p.x.toFixed(2)+' '+p.z.toFixed(2)+')';
      mapAttr(arrow,'transform',at(me)+' rotate('+Math.round(yaw*180/PI)+')');
      arrow.style.opacity=me.out?'.38':'1';
      mapAttr(center,'stroke',rule===1&&control>=0?radarColors[control]:'#c5ecea');
      marker.style.display=!rule&&flag.owner!==me?'':'none';
      if(!rule)mapAttr(marker,'transform',at(flag.owner||flag));
      const mate=helper||receiver||escort||decoy;
      if(mate)link.setAttribute('d','M'+me.x.toFixed(1)+' '+me.z.toFixed(1)+'L'+mate.x.toFixed(1)+' '+mate.z.toFixed(1));
      else link.removeAttribute('d');
      for(let i=1;i<roster.length;i++){
        const p=roster[i],icon=icons[i-1];
        if(!p.side){
          const line=paths[p.lane<0?0:1];
          if(p.order&&!p.out&&(play||p===receiver)){
            const route=[p,...(p.plan||[p.order])];
            line.setAttribute('d','M'+route.map(v=>v.x.toFixed(1)+' '+v.z.toFixed(1)).join('L'));
          }else line.removeAttribute('d');
        }
        const sight=(p.x-me.x)*sin(yaw)+(me.z-p.z)*cos(yaw);
        const hidden=p.out||p.side&&(sight<dist(p,me)*.57||!clear(me,p,.04));
        icon.style.display=hidden?'none':'';
        if(!hidden){
          mapAttr(icon,'transform',at(p));
          mapAttr(icon,'fill',p===mate||p===wing?'#8cfbeb':radarColors[p.side]);
        }
      }
    }
    const dash=el('Dash'),arc=dash.querySelector('circle'),dashText=dash.querySelector('b');
    const recover=3.6;
    let burst,charge,burstX,burstZ,control;
    let pair=0,rule=0,width,height,clock,elapsed,result,points,held,hits,deliveries,spawnDelay;
    let yaw,pitch,drag,stick,press,focus,zoomed,flash,notice,reticle,joystickX,joystickY;
    function put(node,text){if(node.textContent!==text)node.textContent=text}
    function say(text,life=2.2){
      // Another ball can land in the same frame as the bonus.
      if(rule===2&&elapsed<bonusUntil)return;
      put(call,text);notice=life;
    }
    function assign(p,side){
      if(p.side!==side){
        const from=new T.Color(team[p.side]),to=new T.Color(team[side]);
        p.actor.root.traverse(m=>{
          const tint=m.geometry?.attributes.color;if(!tint)return;
          // Keep the baked seam shading when a player switches jerseys.
          for(let i=0;i<tint.count;i++){
            const light=tint.getX(i)/from.r;
            if(light>0&&abs(from.g*light-tint.getY(i))+abs(from.b*light-tint.getZ(i))<.00001)
              tint.setXYZ(i,to.r*light,to.g*light,to.b*light);
          }
          tint.needsUpdate=true;
        });
      }
      p.side=side;p.tag.style.setProperty('--side',side?'#ff4a71':'#ffe131');p.mark.material=splats[1-side];
    }
    function option(fn){
      const b=document.createElement('button');options.append(b);b.onclick=fn;return b;
    }
    const modeBtn=option(()=>{
      rule=(rule+1)%rules.length;reset();
    });
    const duoBtn=option(()=>{pair=(pair+1)%pairs.length;reset()});
    function respawn(p,first=false){
      const s=p.side?-1:1;
      Object.assign(p,{x:p.lane*(first?3.15:2.86),z:s*(first?(p===me?12.4:10.85):13.35),facing:s>0?PI:0,
        out:0,safe:first?(p===me?2.42:.58):1.65,wait:.51+rnd()*.78,run:0,plan:null,reroute:0,order:null});
      p.mark.visible=false;
      if(p===me&&helper)endHelp();
      if(p===me){p.wait=0;yaw=0;pitch=.12;burst=charge=0;if(first)cancel()}
    }
    function reset(){
      formation('');screens=screenUntil=0;
      stops=charges=netUntil=0;
      endHelp();helpUsed=false;savedBy='';helpUntil=0;
      receiver=flight=null;linked=ready=false;relays=catchTime=0;
      together=combos=bonusUntil=duets=traps=trapUntil=0;relay.disabled=false;
      relay.removeAttribute('data-ready');
      remaining=reload=assists=0;
      lastMap=-1;control=-1;circleMat.color.setHex(0xc2f8ff);
      result=false;clock=120;elapsed=0;spawnDelay=hits=deliveries=reticle=flash=0;
      points=[0,0];held=[0,0];flag.owner=null;flag.taken=false;flag.x=flag.z=0;
      modeBtn.textContent='Режим · '+rules[rule][0];duoBtn.textContent=pairs[pair].join(' + ');
      const lane=[0,0];
      for(const p of roster){
        const side=p===me||pairs[pair].includes(p.name)?0:1;
        assign(p,side);p.lane=[0,-1,1][lane[side]++];respawn(p,true);
      }
      for(const b of pool)b.m.visible=false;
      for(const m of spots)m.visible=false;
      say(pairs[pair][0]+' · Центр твой, мы прикроем!',2.6);
      hud();
    }
    function cancel(){
      keys.clear();joystickX=joystickY=0;stick=drag=press=null;
      focus=zoomed=false;pad.firstChild.style.transform='';zoom.setAttribute('aria-pressed','false');
    }
    function key(code,down){
      if(!down){keys.delete(code);return}
      if(code==='Space'||code==='Enter'){
        const button=document.activeElement;
        if(button===dash||button===push||button===cover||button===relay||button===screenBtn||button===help||button===zoom||button===turn){
          button.click();canvas.focus({preventScroll:true});return;
        }
        if(button===fire&&code==='Enter'){spray();return}
      }
      keys.add(code);
      if(code==='Digit1'||code==='Numpad1')signal('push');
      if(code==='Digit2'||code==='Numpad2')signal('cover');
      if(code==='Digit3'||code==='Numpad3')special();
      if(code==='Digit4'||code==='Numpad4')me.out?askHelp():callPartner();
      if(code==='KeyF')faceGoal();
      if(code==='KeyR')rush();
      if(code==='Space')spray();
    }
    const down=(...codes)=>+codes.some(c=>keys.has(c));
    function steering(){
      const side=joystickX+down('KeyD')-down('KeyA');
      const forward=joystickY+down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
      const x=side*cos(yaw)+forward*sin(yaw),z=side*sin(yaw)-forward*cos(yaw);
      return {x,z,length:hypot(side,forward)};
    }
    function rush(){
      if(charge>0||me.out||spawnDelay>0||result)return;
      const {x,z,length}=steering();
      burstX=length>.12?x/length:sin(yaw);
      burstZ=length>.12?z/length:-cos(yaw);
      burst=.34;charge=recover;
      tone(325,.11,'triangle');dash.disabled=true;
    }
    dash.onpointerdown=e=>{if(e.button===0){e.preventDefault();rush()}};
    dash.onclick=e=>{if(!e.detail)rush()};
    function available(p){return p!==me&&!p.side&&!p.out&&p!==flag.owner}
    function distract(p,active){
      if(active===!!p.lured)return;
      p.lured=active;p.plan=null;p.reroute=0;lastMap=-1;
      p.tag.classList.toggle('bait',active);
      icons[roster.indexOf(p)-1].classList.toggle('bait',active);
      // Switching targets costs time only once per manoeuvre, even if the
      // runner goes behind cover and reappears.
      if(active&&!p.switched){p.wait=max(p.wait,1.15);p.switched=true}
    }
    function formation(next){
      if(play==='net')netLine.setAttribute('display','none');
      if(decoy){
        decoy.tag.classList.remove('aid');decoy=null;
        for(const p of roster)if(p.side){distract(p,false);p.switched=false}
      }
      if(escort){escort.tag.classList.remove('aid');escort=null}
      if(wing){
        wing=null;together=0;marks.setAttribute('display','none');
      }
      firstTag=marked=partnersAim=null;
      play=next;lastMap=-1;
      for(const p of roster)if(p!==me&&!p.side){
        p.plan=p.order=null;p.reroute=0;
      }
    }
    function signal(next){
      if(result||reload>0||me.out||spawnDelay>0)return;
      if(next==='screen'&&flag.owner!==me)return;
      const mate=next==='screen'?(nearestHelper()||partner()):roster.find(available);
      if(!mate&&next!=='net'){say('Подожди напарников',1);return}
      setReceiver(null);formation(next);remaining=duration;reload=duration+rest;
      if(next==='net'){
        raiseNet();netLine.removeAttribute('display');
        say('В круг! Сетка ловит и свою краску',2.5);
        tacticsHud();relayHud();return;
      }
      if(next==='bait'){
        decoy=mate;mate.tag.classList.add('aid');
        say(mate.name+' · Жди ромб и бей краской!');
        tacticsHud();relayHud();return;
      }
      if(next==='screen'){
        escort=mate;mate.tag.classList.add('aid');
        say(mate.name+' · Ставлю заслон! '+(touch?'Жми «К цели»':'Жми F'),2);
        tone(622,.15,'triangle');tacticsHud();relayHud();return;
      }
      if(next==='duet'){
        say('Разные цели! '+(touch?'Жми «К цели» и «Краска»':'Жми F и пробел'),2.6);
        tone(622,.15,'triangle');tacticsHud();relayHud();return;
      }
      if(next==='pair'){
        ownSpot=stations[me.x<0?1:0];mateSpot=stations[me.x<0?0:1];
        wing=roster.find(p=>available(p)&&p.lane*mateSpot.x>0)||mate;
        discs[0].material.color.setHex(gold);discs[1].material.color.setHex(0x26ffde);
        marks.removeAttribute('display');
        for(let i=0;i<2;i++){
          const s=i?mateSpot:ownSpot;
          discs[i].position.set(s.x,.042,s.z);
          marks.children[i].setAttribute('transform','translate('+s.x+' '+s.z+')');
        }
        say(wing.name+' · '+(touch?'Жми «К цели»':'Жми F')+' и беги на жёлтую!');
        tone(622,.15,'triangle');tacticsHud();relayHud();return;
      }
      const line=next==='cover'?'Прикрываю тебя!':rule===1?'Занимаем круг!':rule===2?'Захожу с фланга!':
        flag.owner?.side?'Перехватываем!':flag.owner?'Расчищаем путь!':'Иду за флагом!';
      say(mate.name+' · '+line);
      tone(next==='push'?740:494,.14,'triangle');
      tacticsHud();
    }
    function callPartner(){signal(rule===1?'net':rule===2?'bait':'screen')}
    for(const [button,action] of [[push,()=>signal('push')],[cover,()=>signal('cover')],[screenBtn,callPartner]]){
      button.onpointerdown=e=>{if(e.button===0){e.preventDefault();action()}};
      button.onclick=e=>{if(!e.detail)action()};
    }
    function tacticsHud(){
      const disabled=reload>0||!!me.out||spawnDelay>0;
      const bar=play?remaining/duration:reload>0?1-reload/rest:0;
      const state=String(Math.round(bar*100)/100);
      if(plays.style.getPropertyValue('--ready')!==state)plays.style.setProperty('--ready',state);
      if(push.disabled!==disabled)push.disabled=cover.disabled=disabled;
      const hide=rule?!!me.out:flag.owner!==me;
      if(screenBtn.hidden!==hide)screenBtn.hidden=hide;
      if(!hide&&rule===1){
        const active=play==='net';
        if(screenBtn.disabled!==disabled)screenBtn.disabled=disabled;
        screenBtn.toggleAttribute('data-ready',active);
        put(screenBtn.firstChild,active?'Сетка · '+charges+'/3':(touch?'':'4 · ')+(reload>0?'Сетка':'Зона'));
        put(screenBtn.lastChild,reload>0?Math.ceil(active?remaining:reload)+' с':'Сетка');
      }else if(!hide&&rule===2){
        if(screenBtn.disabled!==disabled)screenBtn.disabled=disabled;
        screenBtn.toggleAttribute('data-ready',!!decoy);
        put(screenBtn.firstChild,decoy?decoy.name:(touch?'':'4 · ')+(reload>0?'Приманка':'Метки'));
        put(screenBtn.lastChild,decoy?Math.ceil(remaining)+' с':reload>0?Math.ceil(reload)+' с':'Приманка');
      }else if(!hide){
        if(screenBtn.disabled!==disabled)screenBtn.disabled=disabled;
        screenBtn.toggleAttribute('data-ready',!!escort);
        put(screenBtn.firstChild,escort?escort.name:(touch?'':'4 · ')+(reload>0?'Заслон':'Флаг'));
        put(screenBtn.lastChild,escort?(dist(me,escort)<2?'Рядом':'Бежит'):reload>0?Math.ceil(reload)+' с':'Заслон');
      }
      if(plays.dataset.play!==play){
        plays.dataset.play=play;
        push.setAttribute('aria-pressed',String(play==='push'));
        cover.setAttribute('aria-pressed',String(play==='cover'));
      }
    }
    function capture(el,e){
      e.preventDefault();el.setPointerCapture(e.pointerId);
    }
    function stickMove(e){
      if(stick!==e.pointerId)return;
      const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      const len=max(r.width*.35,hypot(x,y));
      joystickX=x/len;joystickY=-y/len;
      pad.firstChild.style.transform='translate('+joystickX*70+'%,'+(-joystickY*70)+'%)';
    }
    // A second finger may operate a different control, but must not
    // replace the pointer that owns a held pad or paint stream.
    pad.onpointerdown=e=>{
      if(stick!==null||e.button!==0)return;
      capture(pad,e);stick=e.pointerId;stickMove(e);
    };
    pad.onpointermove=stickMove;
    pad.onlostpointercapture=e=>{if(stick===e.pointerId){stick=null;joystickX=joystickY=0;pad.firstChild.style.transform=''}};
    fire.onpointerdown=e=>{
      if(press!==null||e.button!==0)return;
      capture(fire,e);press=e.pointerId;spray();
    };
    fire.onlostpointercapture=e=>{if(press===e.pointerId)press=null};
    zoom.onclick=()=>{zoomed=!zoomed;zoom.setAttribute('aria-pressed',String(zoomed))};
    turn.onclick=()=>faceGoal();
    // A second finger need not release the movement pad to turn or zoom.
    for(const control of [turn,zoom])control.onpointerdown=e=>{
      if(!e.isPrimary&&e.button===0){e.preventDefault();control.onclick()}
    };
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onpointerdown=e=>{
      if(e.button===2){capture(canvas,e);focus=true;return}
      if(e.button!==0||drag)return;
      capture(canvas,e);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,held:0};
    };
    canvas.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      drag.x=e.clientX;drag.y=e.clientY;drag.moved+=abs(dx)+abs(dy);
      if(drag.moved<5||me.out)return;
      drag.looking=true;
      yaw+=dx/max(225,width*.47)*(zoomed?.64:1);
      pitch=clamp(pitch+dy/height*.69,-.11,.42);
    };
    canvas.onpointerup=e=>{
      if(e.button===2){focus=false;return}
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.looking&&drag.held<=.2&&!me.out){
        const ray=V(e.clientX/width*2-1,1-e.clientY/height*2,.4).unproject(camera).sub(camera.position).normalize();
        yaw=atan2(ray.x,-ray.z);pitch=clamp(-Math.asin(ray.y),-.11,.42);spray();
      }
      drag=null;
    };
    canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;if(e.pointerType==='mouse')focus=false};
    canvas.onpointercancel=canvas.onlostpointercapture;
    // Slab intersections are shared by navigation, paint flight and cover checks.
    function crossing(b,x,z,dx,dz,r){
      const X=x-b.x,Z=z-b.z,w=b.w+r,d=b.d+r;
      // All callers test a finite segment. Reject disjoint slabs before
      // dividing, including parallel segments wholly outside the box.
      if(X>w&&X+dx>w||X< -w&&X+dx< -w||Z>d&&Z+dz>d||Z< -d&&Z+dz< -d)return Infinity;
      const a=dx?(-w-X)/dx:-Infinity,c=dx?(w-X)/dx:Infinity;
      const f=dz?(-d-Z)/dz:-Infinity,g=dz?(d-Z)/dz:Infinity;
      const near=max(0,min(a,c),min(f,g));
      return near<=min(max(a,c),max(f,g))?near:Infinity;
    }
    const corners=blocks.flatMap(b=>[-1,1].flatMap(a=>[-1,1].map(s=>[b.x+a*(b.w+.58),b.z+s*(b.d+.58)])));
    const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
    function clear(a,b,r=0){
      // Most checks are short links in a bot route. Reject whole
      // obstacles against the padded segment bounds before clipping.
      const x=a.x,z=a.z,X=b.x,Z=b.z,dx=X-x,dz=Z-z;
      const pad=r+1e-8; // Rounded tangencies still go through the precise test.
      const left=min(x,X)-pad,right=max(x,X)+pad,near=min(z,Z)-pad,far=max(z,Z)+pad;
      for(let i=0;i<blocks.length;i++){
        const o=blocks[i];
        if(right<o.x-o.w||left>o.x+o.w||far<o.z-o.d||near>o.z+o.d)continue;
        const t=crossing(o,x,z,dx,dz,r);
        if(t>1)continue;
        if(!o.tunnel||r>.1||a!==me&&b!==me)return false;
        const end=1-crossing(o,X,Z,-dx,-dz,r);
        if(max(abs(x+t*dx-o.x),abs(x+end*dx-o.x))>.8)return false;
      }
      return true;
    }
    // When the goat drops a flag under a low beam, or a guard spot
    // would be inside a container, use its nearest walkable edge.
    function walkable(x,z){
      x=clamp(x,-10.54,10.54);z=clamp(z,-14.8,14.8);
      for(const b of blocks){
        const dx=x-b.x,dz=z-b.z,u=b.w+.42-abs(dx),v=b.d+.42-abs(dz);
        if(u<=0||v<=0)continue;
        if(u<v)x+=dx<0?-u:u;
        else z+=dz<0?-v:v;
      }
      return {x,z};
    }
    function move(p,dx,dz,dt){
      const xx=p.x,zz=p.z;
      const blocked=(x,z)=>blocks.some(b=>abs(b.x-x)<b.w+.37&&abs(b.z-z)<b.d+.37&&
        !(p===me&&b.tunnel&&abs(x-b.x)<.54));
      const x=clamp(xx+dx,-10.65,10.65),z=clamp(zz+dz,-14.91,14.91);
      if(!blocked(x,zz))p.x=x;
      if(!blocked(p.x,z))p.z=z;
      const speed=hypot(p.x-xx,p.z-zz)/max(.001,dt);
      p.run+=(min(1,speed/3.6)-p.run)*min(1,dt*12);
    }
    const home=side=>({x:0,z:side?-12.3:12.3});
    function goal(p){
      if(p===me&&decoy)return target(me,0)||home(1);
      if(p===me&&play==='duet')return target(me,0,true,marked)||target(me,0,false,marked)||home(1);
      if(rule===2)return target(p,0,false)||home(1-p.side);
      if(wing&&p===me)return ownSpot;
      if(rule===1)return {x:0,z:0};
      if(flag.owner?.side===p.side)return (p===me&&flag.owner!==me)?flag.owner:home(p.side);
      return flag.owner||flag;
    }
    // The relay is a short, visible toss. While the flag travels it has
    // no owner, and nobody gets the centre pickup shield a second time.
    function setReceiver(next){
      for(const p of [receiver,next])if(p){
        p.plan=p.order=null;p.reroute=0;
      }
      receiver=next;ready=false;lastMap=-1;
    }
    function partner(){
      let pick,best=Infinity;
      for(const p of roster)if(available(p)){
        const cost=dist(p,me)+.46*dist(p,home(0))+(clear(p,me,.38)?0:3);
        if(cost<best){pick=p;best=cost}
      }
      return pick;
    }
    function offer(p){
      // Run on the carrier's shoulder, slightly ahead on the home side.
      const x=-me.x,z=12.3-me.z,d=max(1,hypot(x,z));
      return walkable(me.x+(x*1.18+z*p.lane*.88)/d,me.z+(z*1.18-x*p.lane*.88)/d);
    }
    function canToss(p){
      return p&&!p.out&&dist(me,p)<=3.8&&clear(me,p,.13);
    }
    function passFlag(){
      if(rule||result||spawnDelay>0||me.out||flight||!flag.owner||flag.owner.side||catchTime>0)return;
      if(flag.owner===me&&!receiver){
        const p=partner();
        if(!p){say('Дождись напарника');return}
        if(escort)endPlay();
        setReceiver(p);
        say(p.name+' · Открываюсь! '+(touch?'Жми «К цели»':'Жми F'));
        tone(587,.14,'triangle');relayHud();return;
      }
      const from=flag.owner,p=from===me?receiver:from,to=from===me?p:me;
      if(!canToss(p)){say('Сблизьтесь без преград · до 3,8 м',1.4);return}
      const span=.22+dist(from,to)*.054;
      // Lead a moving Iskra, but never aim through a corner. A late
      // dash or change of course can still leave the flag on the deck.
      let target=to;
      if(to===me){
        const {x,z,length}=steering(),lead=span*3.7/max(1,length);
        const ahead=walkable(me.x+x*lead,me.z+z*lead);
        if(clear(from,ahead,.13)&&clear(me,ahead,.13))target=ahead;
      }
      flight={x:from.x,z:from.z,tx:target.x,tz:target.z,span,t:0,to,from};
      flag.x=from.x;flag.z=from.z;flag.owner=null;setReceiver(null);
      from.plan=to.plan=null;from.reroute=to.reroute=0;
      say(from===me?'Передача · '+to.name:from.name+' · Лови!',span);
      tone(494,.12,'triangle');relayHud();
    }
    function flyFlag(dt){
      const f=flight,t=f.t=min(1,f.t+dt/f.span);
      flag.x=f.x+(f.tx-f.x)*t;flag.z=f.z+(f.tz-f.z)*t;
      // Opponents crossing the passing lane can intercept the flag.
      const rival=roster.find(p=>p.side&&!p.out&&dist(p,flag)<.59);
      if(t<1&&!rival)return;
      flight=null;catchTime=.65;lastMap=-1;
      const p=rival||f.to;
      if(p.out||dist(p,flag)>1.7||!clear(p,flag,.13)){
        Object.assign(flag,walkable(flag.x,flag.z));linked=false;
        say('Флаг упал · Подбери его');return;
      }
      p.plan=null;p.reroute=0;flag.owner=p;linked=!p.side;
      say(rival?p.name+' · Перехват!':p===me?'Флаг у тебя · На базу!':p.name+' · Прикрой меня!');
      tone(rival?294:830,.19);
    }
    function relayHud(){
      if(rule===2){
        const active=play==='duet',busy=!!(reload>0||me.out);
        if(relay.hidden)relay.hidden=false;
        if(relay.disabled!==busy)relay.disabled=busy;
        relay.toggleAttribute('data-ready',active);
        put(relay.firstChild,active?'Дуплет':(touch?'':'3 · ')+'Метки');
        if(decoy){put(relay.lastChild,'Дуплет');return}
        put(relay.lastChild,active?Math.ceil(remaining)+' с':reload>0?Math.ceil(reload)+' с':'Дуплет');
        return;
      }
      if(rule===1){
        if(relay.hidden)relay.hidden=false;
        const busy=!!(reload>0||me.out);
        if(relay.disabled!==busy)relay.disabled=busy;
        relay.toggleAttribute('data-ready',!!wing);
        put(relay.firstChild,wing?wing.name:(touch?'':'3 · ')+'Зона');
        put(relay.lastChild,wing?(together?Math.floor(together*100)+'%':Math.ceil(remaining)+' с'):
          reload>0?Math.ceil(reload)+' с':'Связка');
        return;
      }
      const owner=flag.owner;
      const hide=!!(rule||me.out||!owner||owner.side||catchTime>0);
      if(hide!==relay.hidden)relay.hidden=hide;
      if(relay.hidden){ready=false;return}
      const p=owner===me?receiver:owner;
      const open=!!canToss(p);
      if(open&&!ready){
        tone(740,.11,'triangle');
        if(owner===me)say(p.name+' · Давай флаг!',1.3);
      }
      ready=open;
      relay.toggleAttribute('data-ready',open);
      put(relay.firstChild,(touch?'':'3  ·  ')+(p?p.name:'Флаг'));
      put(relay.lastChild,!p?'Эстафета':open?(owner===me?'Передать':'Мне!'):
        dist(me,p)>3.8?Math.ceil(dist(me,p))+' м':'Преграда');
    }
    function special(){
      if(rule===2)signal('duet');
      else if(rule===1)signal('pair');
      else passFlag();
    }
    relay.onpointerdown=e=>{if(e.button===0){e.preventDefault();special()}};
    relay.onclick=e=>{if(!e.detail)special()};
    function faceGoal(){
      if(me.out)return;
      const b=receiver||goal(me);
      yaw=atan2(b.x-me.x,me.z-b.z);pitch=.12;
    }
    function target(p,angle,testSight=true,avoid=null){
      let pick=null,best=Infinity;
      const sx=angle&&sin(yaw),cz=angle&&cos(yaw);
      for(const q of roster){
        if(p.side===q.side||q.out||q.safe>0)continue;
        if(play==='net'&&!p.side&&cutsNet(p,q))continue;
        const d=dist(q,p),front=angle&&((q.x-p.x)*sx-(q.z-p.z)*cz)/max(d,.001);
        if(angle&&front<cos(angle+min(.25,.36/(d+.1))))continue;
        const guard=play==='cover'&&available(p);
        let rank=angle?(1-front)*100+d*.024:(guard?dist(q,me)+.2*d:d)-(q===flag.owner?3:0)+(q===avoid?50:0);
        if(decoy&&p===me&&q.lured)rank-=50;
        if(rank<best&&(!testSight||clear(p,q,.045))){pick=q;best=rank}
      }
      return pick;
    }
    function spray(){
      if(me.wait>0||me.out||result||spawnDelay>0)return;
      const q=target(me,touch?.27:.175);
      launch(me,q,0);me.wait=.177;tone(160,.058,'triangle',.13);
    }
    const tip=V();
    function launch(p,q,error){
      const b=pool[head++%pool.length],speed=24.6;
      p.actor.muzzle.getWorldPosition(tip);
      // A turn can arrive between two draws. Start on the near side of any wall.
      let angle=q?atan2(q.x-p.x,p.z-q.z):yaw;
      if(hypot(tip.x-p.x,tip.z-p.z)>1.24||cos(p.facing+angle)>-.8||!clear(p,tip,.06)||play==='net'&&cutsNet(p,tip))
        tip.set(p.x,p===me?.76:1.32,p.z);
      let vy;
      if(q){
        const t=max(.045,hypot(q.x-tip.x,q.z-tip.z)/speed);
        angle=atan2(q.x-tip.x,tip.z-q.z)+(rnd()-.5)*error*2;
        vy=clamp(((q===me?.62:1.06)-tip.y)/t,-8,8)+t*2+(rnd()-.5)*error*12;
      }else vy=(.14-pitch)*speed+1.15;
      b.bait=p===me&&q?.lured?q:null;
      Object.assign(b,{p,called:!!play&&available(p),duet:play==='duet',x:tip.x,y:tip.y,z:tip.z,dx:sin(angle)*speed,dz:-cos(angle)*speed,vy});
      b.m.material=dotMats[p.side];b.m.visible=true;b.m.position.copy(tip);
    }
    function endPlay(){
      formation('');remaining=0;reload=rest;
    }
    function duetHit(p,q){
      if(!firstTag){
        firstTag=p;marked=q;
        say(p===me?'Есть! Теперь прикрой своих':p.name+' попадает! Твоя очередь');
        tone(740,.13,'triangle');return;
      }
      if((firstTag===me)===(p===me)||q===marked)return;
      const mate=p===me?firstTag:p;
      duets++;points[0]=min(15,points[0]+1);
      say('Искра + '+mate.name+' · Сработались!',2.6);
      bonusUntil=elapsed+2.6;
      tone(988,.28,'triangle');endPlay();
    }
    // Count only paint that would cross the carrier's hit area behind
    // the teammate. The normal collision still puts the teammate out.
    function intercepted(b){
      if(me.safe>0||dist(escort,me)>2.6||!clear(b,me,.026))return false;
      const x=me.x-b.x,z=me.z-b.z,t=(x*b.dx+z*b.dz)/(b.dx*b.dx+b.dz*b.dz);
      const y=b.y+b.vy*t-2*t*t;
      return t>0&&y>.03&&y<=1.09&&hypot(x-b.dx*t,z-b.dz*t)<.391;
    }
    function tag(b,q){
      const {p,called,duet}=b;
      if(q.safe>0||q.out)return;
      q.out=3.25;q.run=0;q.mark.visible=true;
      if(q.lured)distract(q,false);
      splatter(q.x,0,q.z,p.side);
      if(receiver===q)setReceiver(null);
      if(escort&&(q===escort||q===me)){
        if(q===escort&&intercepted(b)){
          screens++;screenUntil=elapsed+1.65;
          say(q.name+' · Краска на мне! Беги!',1.65);tone(988,.22,'triangle');
        }else if(q===escort)say('Заслон снят · '+q.name+' с меткой',1.3);
        endPlay();
      }
      if(flag.owner===q){
        setReceiver(null);linked=false;flag.owner=null;Object.assign(flag,walkable(q.x,q.z));
        say('Флаг на земле · Подбери его');
      }
      if(p===me){
        hits++;reticle=.24;tone(880,.12);
        say(q.name==='Павел'?'Павел · Я просто обновляю цвет!':'Попадание · '+q.name,1.38);
      }
      if(called){
        assists++;
        say(p.name+' · Есть попадание!',1.45);
      }
      // The player can still release a held joystick or key during the
      // return to base. Pause and loss of focus explicitly cancel input.
      if(q===me){burst=0;flash=.52;tone(127,.26,'triangle');say(p.name+' · Есть метка!',1.25)}
      if(rule===2){
        points[p.side]=min(15,points[p.side]+1);
        if(decoy){
          if(q===me||q===decoy){
            say(q.name+' с меткой · Манёвр сорван',1.65);endPlay();
          }else if(b.bait===q){
            traps++;points[0]=min(15,points[0]+1);
            say(decoy.name+' · Получилось!');trapUntil=bonusUntil=elapsed+2.6;
            endPlay();
          }
        }
        if(play==='duet'){
          if(q===me){endPlay();say('Дуплет прерван · На базу',1.6)}
          else if(duet&&!p.side)duetHit(p,q);
        }
      }
    }
    function fly(b,dt){
      const dx=b.dx*dt,dz=b.dz*dt;
      // Stop a descending ball at the pitch before it can tag a player
      // or leave a raised mark on a wall beyond its landing point.
      const ground=b.vy<0?max(0,(b.y-.03)/(-dt*b.vy)):Infinity;
      let nearest=min(1,ground),wall,victim;
      for(const o of blocks){
        const t=crossing(o,b.x,b.z,dx,dz,.026);
        if(t>nearest)continue;
        const y=b.y+b.vy*dt*t;
        if(o.tunnel&&y<1.46&&abs(b.x+t*dx-o.x)<.8)continue;
        if(y<=o.h){nearest=t;wall=o}
      }
      if(play==='net'&&dz){
        const t=(net.z-b.z)/dz;
        if(t>=0&&t<=nearest&&abs(b.x+t*dx)<=net.w&&b.y+t*b.vy*dt<=net.h){
          nearest=t;wall=net;
        }
      }
      for(const q of roster){
        if(q.side===b.p.side||q.safe>0||q.out)continue;
        if(wall===net&&(q.z-net.z)*dz>=0)continue;
        const t=clamp(((q.x-b.x)*dx+(q.z-b.z)*dz)/(dx*dx+dz*dz||1),0,nearest);
        if(t>=ground||b.y+b.vy*dt*t>(q===me?1.09:1.87))continue;
        if(hypot(q.x-b.x-t*dx,q.z-b.z-t*dz)>=(q===me?.391:.46))continue;
        // A target's hit radius can stick through the net a frame before
        // the ball reaches the sheet. Test from the closest point of flight.
        if(play==='net'&&cutsNet({x:b.x+t*dx,z:b.z+t*dz},q))continue;
        victim=q;nearest=t;
      }
      b.x+=dx*nearest;b.z+=dz*nearest;b.y+=b.vy*dt*nearest;b.vy-=dt*4;
      b.m.position.set(b.x,b.y,b.z);
      if(victim)tag(b,victim);
      else if(wall===net)catchPaint(b);
      else if(wall){
        const X=b.x-wall.x,Z=b.z-wall.z;
        const end=abs(X)-wall.w>abs(Z)-wall.d;
        splatter(b.x,max(.18,b.y),b.z,b.p.side,end?Math.sign(X):0,end?0:Math.sign(Z));
      }else if(ground<=1)splatter(b.x,0,b.z,b.p.side);
      else if(abs(b.x)<11.1&&abs(b.z)<15.28)return;
      b.m.visible=false;
    }
    // A call changes actual routes, not accuracy or ball speed. The
    // carrier still runs home. Both partners can rejoin after respawning.
    function destination(p,q){
      if(decoy){
        // A sprint up the open lane followed by a lateral dodge.
        if(p===decoy)return {x:p.lane*(abs(p.z)>3?.42:2.8*sin((duration-remaining)*3)),z:.8};
        return {x:3.18*p.lane,z:1.16};
      }
      if(p===escort){
        const threat=target(me,0)||home(1),k=1.4/max(1.6,dist(me,threat));
        return walkable(me.x+(threat.x-me.x)*k,me.z+(threat.z-me.z)*k);
      }
      if(play==='duet'){
        // Split across the central aisle to open two separate lines of sight.
        return q?walkable(q.x+1.9*p.lane,q.z+2.25):walkable(1.15*p.lane,me.z-3.5);
      }
      if(wing)return p===wing?mateSpot:{x:0,z:-1.68};
      if(play==='cover')return walkable(me.x+p.lane*1.48,me.z-1.82);
      if(rule===1)return {x:p.lane*1.1,z:-.82};
      if(rule===2)return q?walkable(q.x+p.lane*2.35,q.z+1.65):{x:p.lane*3.1,z:-1.64};
      if(flag.owner){
        const v=flag.owner;
        return walkable(v.x+p.lane*(v.side?.81:1.55),v.z-(v.side?1.12:2.25));
      }
      const other=roster.find(v=>v!==p&&available(v));
      const gap=other?dist(p,flag)-dist(other,flag):-1;
      const lead=gap<0||(!gap&&p.lane<0);
      return lead?flag:walkable(flag.x+1.68*p.lane,flag.z-1.2);
    }
    // The teammate needs a clear run. A low arch that Iskra fits
    // under is still an obstacle for a person.
    function nearestHelper(){
      let nearest=null,range=10;
      for(const p of roster){
        if(!available(p)||p===flight?.to||p===flight?.from)continue;
        const d=dist(p,me);
        if(d<=range&&clear(p,me,.38)){nearest=p;range=d}
      }
      return nearest;
    }
    function askHelp(){
      if(!me.out||result||spawnDelay||helpUsed)return;
      helper=nearestHelper();
      if(!helper)return;
      helpUsed=true;helper.plan=helper.order=null;helper.reroute=0;
      helper.tag.classList.add('aid');
      // A late call trades the imminent trip home for a run of up to 3 s.
      me.out=max(me.out,3);lastMap=-1;
      tone(622,.13,'triangle');helpHud();
    }
    help.onpointerdown=e=>{if(e.button===0){e.preventDefault();askHelp()}};
    help.onclick=e=>{if(!e.detail)askHelp()};
    function endHelp(){
      if(helper)helper.tag.classList.remove('aid');
      helper=null;wipe=0;lastMap=-1;
    }
    function helpHud(){
      const show=!!me.out&&(!helpUsed||!!helper);
      if(help.hidden===show)help.hidden=!show;
      if(!show)return;
      const mate=helper||nearestHelper();
      const busy=!!helper||!mate;
      if(help.disabled!==busy)help.disabled=busy;
      put(help.firstChild,helper?(wipe?'Снимаем метку':'На помощь!'):(touch?'':'4 · ')+'Выручай!');
      put(help.lastChild,mate?mate.name+' · '+Math.ceil(dist(me,mate))+' м':'Некому подойти');
      help.style.setProperty('--wipe',String(wipe/wipeTime));
    }
    function helpRun(p,dt){
      const d=dist(p,me),step=d>.8?min(d-.8,4.3*dt)/d:0;
      move(p,(me.x-p.x)*step,(me.z-p.z)*step,dt);
      p.facing=atan2(me.x-p.x,me.z-p.z);
      if(d<=.82)wipe+=dt;
    }
    function resolveHelp(){
      // A paint hit in the final instant still interrupts the assist.
      if(helper.out){
        say(helper.name+' тоже с меткой',1.6);
        endHelp();
      }else if(wipe>=wipeTime-1e-6){
        savedBy=helper.name;helpUntil=elapsed+1.5;
        me.out=0;me.safe=1;me.mark.visible=false;flash=0;
        tone(988,.27,'triangle');endHelp();
      }
    }
    function bot(p,dt){
      if(p===helper){helpRun(p,dt);return}
      if(flight&&(flight.to===p||flight.from===p)){
        const facing=flight.to===p?flight.from:flight.to;
        move(p,0,0,dt);p.facing=atan2(facing.x-p.x,facing.z-p.z);return;
      }
      // Only opponents with a clear paint lane can be drawn away.
      if(decoy&&p.side)distract(p,decoy.safe<=0&&dist(p,decoy)<15.8&&clear(p,decoy,.045));
      const q=p.lured?decoy:target(p,0,true,p.side?null:partnersAim),s=p.side?-1:1;
      const enemy=flag.owner&&p.side!==flag.owner.side,runner=flag.owner===p;
      let dest=rule===2?null:goal(p);
      if(!runner&&!enemy){
        if(rule===2)dest=q||{x:p.lane*2,z:s*2};
        else if(rule===1)dest={x:p.lane*1.25,z:s*(p.lane?1:.27)};
        else if(p.lane&&!flag.owner){
          const press=p.lane===(Math.floor(elapsed/6)%2?-1:1);
          if(!press)dest={x:p.lane*2.42,z:s*1.09};
        }else if(flag.owner)dest={x:p.lane*2,z:s*4.4};
      }
      // Split out wide instead of queuing in the same central alley.
      if(p.lane&&abs(p.z)>8.95&&!runner&&!enemy&&p.name!=='Павел')
        dest={x:p.lane*7.12,z:s*6.92};
      if(!runner&&rule===2&&q&&dist(p,q)<4)dest=p;
      p.order=null;
      if(p===receiver)p.order=dest=offer(p);
      else if(play&&available(p)){
        p.order=dest=destination(p,q);
      }else if(dest===me)dest=walkable(me.x,me.z);
      let wp=dest;
      if(!clear(p,dest,.38)){
        p.reroute-=dt;
        if(p.reroute<=0){
          p.plan=window.iskraFloors.waypoints(p,dest,corners,(a,b)=>clear(a,b,.38));
          p.reroute=.54;
        }
        while(p.plan?.length>1&&dist(p,p.plan[0])<.17)p.plan.shift();
        wp=p.plan?.[0]||dest;
      }else{p.plan=null;p.reroute=0}
      const len=dist(p,wp),speed=p===escort?5.9:p===decoy?5.25:(p.name==='Павел'?3.69:p.name==='Маша'?3.18:3.37)*(runner?.95:1);
      const step=len>.12?min(1,dt*speed/len):0;
      move(p,(wp.x-p.x)*step,(wp.z-p.z)*step,dt);
      const look=q||wp;
      if(dist(p,look)>.08)p.facing=atan2(look.x-p.x,look.z-p.z);
      if(p!==escort&&p!==decoy&&q&&p.wait<=0&&dist(p,q)<15.8){
        launch(p,q,(q===me ? .19 : .116)+.025*q.run);
        p.wait=.86+rnd()*(p.name==='Павел'?.74:1.14);
      }
    }
    function doubleCapture(dt){
      const own=dist(me,ownSpot)<=stationRadius,partner=dist(wing,mateSpot)<=stationRadius;
      discs[0].material.color.setHex(own?0xfff6ba:gold);
      discs[1].material.color.setHex(partner?0xe2fffa:0x26ffde);
      const lost=me.out||wing.out;
      together=own&&partner&&!lost?together+dt:0;
      if(!lost&&together<1-1e-6)return;
      if(lost)say('Связка прервалась · Попробуй ещё',1.8);
      else{
        combos++;bonusUntil=elapsed+2.6;
        held[0]=min(25,held[0]+3);
        say(wing.name+' · Сработались!',2.6);
        tone(988,.31,'triangle');
      }
      endPlay();
    }
    function gameRound(dt){
      if(rule===0){
        if(flight){flyFlag(dt);if(!flag.owner)return}
        if(!flag.owner){
          for(const p of roster)if(!p.out&&p!==helper&&dist(p,flag)<.96){
            // Both sides get a moment to turn after the first pickup at centre.
            // A dropped flag gives no extra protection.
            if(!flag.taken){p.safe=max(p.safe,1.05);flag.taken=true}
            flag.owner=p;say(p===me?'На базу или передай флаг!':p.name+' берёт флаг');
            tone(p.side?293:785,.22);break;
          }
        }
        const p=flag.owner;
        if(p&&dist(p,home(p.side))<2.17){
          if(p===me)deliveries++;
          if(linked)relays++;
          points[p.side]++;say(linked?'Эстафета · Флаг на базе!':(p.side?'Розовые':'Жёлтые')+' · Флаг на базе!',2.3);
          setReceiver(null);linked=false;catchTime=0;
          tone(988,.28);flag.owner=null;flag.taken=false;flag.x=flag.z=0;spawnDelay=1;
          for(const b of pool)b.m.visible=false;
          endHelp();helpUntil=screenUntil=0;formation('');remaining=reload=0;
          for(const player of roster)respawn(player);
        }
      }else if(rule===1){
        const here=[false,false];
        for(const p of roster)if(!p.out&&hypot(p.x,p.z)<2.4)here[p.side]=true;
        const side=here[0]!==here[1]?+here[1]:-1;
        control=side;
        circleMat.color.setHex(side<0?0xc2f8ff:team[side]);
        if(side>=0)held[side]+=dt;
        // A coordinated capture can break a stalemate. Normal time still
        // accrues only while one side holds the circle uncontested.
        if(wing)doubleCapture(dt);
        for(let i=0;i<2;i++)points[i]=Math.floor(held[i]+1e-6);
      }
    }
    function hud(){
      plot();tacticsHud();relayHud();
      const blocked=!!me.out||charge>0||spawnDelay>0;
      if(dash.disabled!==blocked)dash.disabled=blocked;
      put(dashText,charge>0?(Math.ceil(charge*10)/10).toFixed(1).replace('.',',')+' с':'Рывок');
      const offset=String(Math.round(charge*100/recover));
      if(arc.style.strokeDashoffset!==offset)arc.style.strokeDashoffset=offset;
      const seconds=Math.max(0,Math.ceil(clock));
      score(...points,Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+'  ·  '+rules[rule][0]);
      const dest=receiver||goal(me),d=dist(me,dest);
      const angle=atan2(dest.x-me.x,me.z-dest.z)-yaw;
      const arrow=cos(angle)>.94?'↑':cos(angle)<-.88?'↓':sin(angle)>0?'→':'←';
      const lock=!me.out&&target(me,touch?.27:.175);
      const msg=decoy?(lock?.lured?'◆ '+lock.name+(touch?' · Краска!':' · Пробел!'):
        dest.lured?'◆ '+dest.name+(touch?' · К цели':' · Жми F'):decoy.name+' отвлекает'):
        play==='duet'?(firstTag===me?'1/2 · Прикрой своих':firstTag?'1/2 · Твоя очередь':'0/2 · Разные цели'):
        rule===2?'До 15 меток  ·  Твои попадания '+hits:
        wing?(d>stationRadius?'На жёлтую':together?'Держи позицию':'Жди напарника'):
        rule===1?(control===0?'Удерживаем · '+(25-points[0])+' с':control===1?'Вытесни розовых':'Займи круг · '+(25-points[0])+' с'):flight?'Передача':receiver?receiver.name:flag.owner===me?'На базу':flag.owner?.side===0?'Прикрой своих':flag.owner?'Верни флаг':'Забери флаг';
      const helped=!me.out&&elapsed<helpUntil;
      const screened=flag.owner===me&&elapsed<screenUntil;
      order.classList.toggle('aid',!!(helped||screened||decoy||elapsed<trapUntil||elapsed<netUntil));
      put(order,helped?savedBy+' рядом · Снова в игре!':elapsed<netUntil?netNote:elapsed<trapUntil?'Приманка · +1 очко':elapsed<bonusUntil?(rule===2?'Дуплет · +1 очко':'Двойной захват · +3 с'):
        (screened?'Заслон! · ':flag.owner===me&&me.safe>0?'Щит · ':'')+msg+(rule===2||d<=(wing?stationRadius:1)?'':'   '+arrow+' '+Math.round(d)+' м'));
      put(outText,me.out?(helper?'Жди · ':'На базу · ')+Math.ceil(me.out):'');
      helpHud();
      if(flashFx.hidden!==(flash<=0))flashFx.hidden=flash<=0;
      if(aim.hidden!==!!me.out)aim.hidden=!!me.out;
      aim.classList.toggle('lock',!!lock);
      aim.classList.toggle('bait',!!lock?.lured);
      aim.classList.toggle('hit',reticle>0);
    }
    function update(dt){
      if(!dt||result)return;
      elapsed+=dt;notice-=dt;flash-=dt;reticle-=dt;catchTime=max(0,catchTime-dt);
      if(notice<=0){
        const gate=blocks.some(b=>b.tunnel&&dist(me,b)<3.15);
        put(call,gate?'Только Искра проходит под аркой':'');
      }
      if(spawnDelay>0){spawnDelay=max(0,spawnDelay-dt);if(!spawnDelay)hud();return}
      clock-=dt;
      if(reload>0){
        reload=max(0,reload-dt);remaining=max(0,remaining-dt);
        if(play&&!remaining){
          if(wing)say('Связка · Не успели',1.6);
          if(escort)say('Заслон · Время вышло',1.6);
          if(decoy)say('Приманка · Время вышло',1.6);
          if(play==='net')say('Сетка снята · Время вышло',1.6);
          if(play==='duet')say('Дуплет · Время вышло',1.6);
          formation('');
        }
        if(!reload)tone(554,.08,'triangle',.023);
      }
      if(drag)drag.held+=dt;
      for(const p of roster){
        if(p.out){
          p.out-=dt;if(p.out<=0)respawn(p);continue;
        }
        p.safe-=dt;p.wait-=dt;
        if(p!==me){bot(p,dt);continue}
        yaw+=dt*2.44*(down('ArrowRight','KeyE')-down('ArrowLeft','KeyQ'));
        charge=max(0,charge-dt);
        if(burst>0){
          // A dash never jumps through a thin wall, even on a slow phone.
          const span=min(dt,burst),n=Math.ceil(12*span/.22);
          burst=max(0,burst-dt);
          for(let i=0;i<n;i++)move(me,burstX*12*span/n,burstZ*12*span/n,span/n);
        }else{
          const {x,z,length}=steering();
          const speed=(focus||zoomed||down('ShiftLeft','ShiftRight')?3.12:5.25)*dt/max(1,length);
          move(me,x*speed,z*speed,dt);
        }
        me.facing=PI-yaw;
        if(play==='duet')partnersAim=marked||target(me,touch?.27:.175);
        if(keys.has('Space')||press!==null||drag&&!drag.looking&&drag.held>.2)spray();
      }
      for(const b of pool)if(b.m.visible)fly(b,dt);
      if(helper)resolveHelp();
      gameRound(dt);hud();
      if(clock<=0||Math.max(...points)>=[3,25,15][rule]){
        result=true;cancel();
        finish({won:points[0]>points[1],title:points[0]>points[1]?'Победа жёлтых':points[0]===points[1]?'Ничья':'Розовые впереди',
          detail:'Твои попадания · '+hits+(rule===0?'  /  Флаги · '+deliveries:'')+(screens?'  /  Заслоны · '+screens:'')+(relays?'  /  Эстафеты · '+relays:'')+(combos?'  /  Двойные захваты · '+combos:'')+(stops?'  /  Перехвачено сеткой · '+stops:'')+(traps?'  /  Приманки · '+traps:'')+(duets?'  /  Дуплеты · '+duets:'')+(savedBy?'  /  Снятие метки · '+savedBy:'')+(assists?'  /  Метки по команде · '+assists:'. Маша собирает всех для фото.'),
          value:hits,unit:n=>({one:'метка',few:'метки',many:'меток'})[new Intl.PluralRules('ru').select(n)]});
      }
    }
    function grip(p,weight){
      // Iskra carries the pole in the harness. Teammates hold it in
      // their free hand, offset in the same local space as the arm IK.
      const c=cos(p.facing),s=sin(p.facing),x=p===me?-.38:.38,z=p===me?0:.28;
      pennant.position.x+=weight*(x*c+z*s);
      pennant.position.z+=weight*(z*c-x*s);
    }
    let playArea;
    const proj=V();
    function draw(){
      const intro=ui.hidden&&ui.closest('dialog').dataset.mode!=='pause'&&!result;
      const photo=result||intro;
      if(!ui.hidden&&!playArea)playArea=plays.getBoundingClientRect();
      // The group portrait is staged between two points, outside of the live simulation.
      if(photo){
        const narrow=camera.aspect<1.12;
        camera.fov=49;camera.position.set(.44,narrow?1.57:1.04,narrow?max(5.2,4.13/camera.aspect):5.42);
        camera.lookAt(narrow?0:-1.64,narrow?(intro?-.22:.19):1.05,0);
      }else{
        const tight=focus||zoomed||keys.has('ShiftLeft')||keys.has('ShiftRight');
        camera.fov=clamp(62-7*(camera.aspect-1),54,72)-(tight?12:0)
          +(reduce?0:sin(PI*burst/.34)*4.5);
        const offset=tight?.58:.31,boom=tight?2.45:3.26;

        const rise=clamp((abs(me.z+cos(yaw)*boom)-14.8)*.46,0,.8)+clamp((abs(me.x-sin(yaw)*boom)-10.3)*.52,0,.8);
        const high=.32*rise;
        camera.position.set(me.x-sin(yaw)*boom+cos(yaw)*offset,1.94+high,me.z+cos(yaw)*boom+sin(yaw)*offset);
        const tilt=pitch+.039+high*.23+(tight?.08:0);
        camera.lookAt(camera.position.x+sin(yaw),camera.position.y-Math.tan(tilt),camera.position.z-cos(yaw));
      }
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      dome.position.copy(camera.position);
      for(const b of blocks)b.o.visible=photo||crossing(b,me.x,me.z,camera.position.x-me.x,camera.position.z-me.z,.23)>1;
      for(const base of bases)base.visible=!photo&&rule===0&&abs(base.position.z-camera.position.z)>.64;
      for(const {s,end,edge} of fences){
        end.visible=camera.position.z*s<15;
        edge.visible=camera.position.x*s<10.95;
      }
      const owner=flag.owner;
      pennant.visible=!photo&&rule===0;
      const lift=flight?4*flight.t*(1-flight.t):0;
      // The pole follows the shoulder when a player turns. During a
      // throw blend between the two mounts along the ballistic arc.
      const t=flight?.t||0;
      pennant.position.set((owner||flag).x,flight ? .68+.48*lift : owner ? .68 : 0,(owner||flag).z);
      if(owner)grip(owner,1);
      if(flight){grip(flight.from,1-t);grip(flight.to,t)}
      pennant.scale.setScalar(owner||flight ? .81 : 1);
      pennant.rotation.z=flight?((flight.tx-flight.x)*cos(yaw)+(flight.tz-flight.z)*sin(yaw)>0?-.34:.34)*lift:0;
      pennant.rotation.y=photo?0:-yaw;
      if(pennant.visible&&!reduce)ripple(elapsed);
      flagMat.color.setHex(flight?gold:owner?team[owner.side]:0xd7fffd);
      zone.visible=!photo&&rule!==2;
      if(meshNet){
        meshNet.visible=play==='net';
        meshNet.material.opacity=cutsNet(me,camera.position)?.14:1;
      }
      discs[0].visible=discs[1].visible=!!wing;
      const dx=camera.position.x-me.x,dz=camera.position.z-me.z;
      const boomSq=dx*dx+dz*dz||1;
      let j=0;
      const labels=[];
      for(const p of roster){
        const {actor,shadow,tag}=p,root=actor.root;
        const index=j++;
        if(photo){
          const x=[0,-1.34,.73,0,-.7,1.39][index];
          root.position.set(x,0,[.84,-.19,-.17,-.55,-.24,-.38][index]);
          root.rotation.y=-.15*x+.12;
        }else{
          root.position.set(p.x,0,p.z);root.rotation.y=p.facing;
        }
        if(p===me)root.rotation.x=photo?0:.1*sin(PI*burst/.34);
        const reach=p===owner?1:flight?.to===p?t:flight?.from===p?1-t:0;
        const passing=!photo&&!p.out&&p!==me&&reach>0;
        const wiping=p===helper&&wipe>0;
        actor.pose({time:elapsed+(p===me?(.34-burst)*.43:0),run:photo?0:p.run,
          action:result?'win':p.out?'out':wiping?'wipe':passing?'relay':'aim',amount:wiping?wipe/wipeTime:passing?reach:1});
        shadow.position.set(root.position.x+.06,.023,root.position.z+.1);
        shadow.rotation.z=-root.rotation.y;
        if(p===me)continue;
        // Don't expose the other team's whereabouts through steel walls.
        const through=photo||!clear(camera.position,p,.01);
        // A teammate running between the chase camera and Iskra can fill the whole screen.
        const along=((p.x-me.x)*dx+(p.z-me.z)*dz)/boomSq;
        const occludes=along>0&&along<1&&hypot(p.x-me.x-dx*along,p.z-me.z-dz*along)<.62;
        shadow.visible=root.visible=photo||!(dist(p,camera.position)<1.07||occludes);
        proj.set(p.x,2.1,p.z).project(camera);
        const x=(proj.x+1)*width/2,y=(1-proj.y)*height/2;
        const covered=playArea&&x<playArea.right+26&&y>playArea.top&&y<playArea.bottom+25;
        const hidden=!!(covered||through||!root.visible||p.out>0||proj.z>1||proj.z<0||x<22||x>width-22||
          y<(touch?120:95)||y>height-2||labels.some(([tx,ty])=>abs(tx-x)<55&&abs(ty-y)<24));
        if(tag.hidden!==hidden)tag.hidden=hidden;
        if(!hidden){
          labels.push([x,y]);
          put(tag,p.lured?'◆ '+p.name:owner===p?'⚑ '+p.name:p===helper?'✦ '+p.name:p===receiver||p===escort||p===wing||p===decoy?'↳ '+p.name:p.name);
          tag.style.left=Math.round(x)+'px';tag.style.top=Math.round(y)+'px';
        }
      }
      if(result)for(const b of pool)b.m.visible=false;
    }
    function resize(w,h){width=w;height=h;playArea=null}
    return {resize,reset,cancel,key,draw,update,help:()=>rules[rule][1]};
  }
  return {title:'Пейнтбол',place:'Порт 17 · Команды 3 на 3',intro:rules[0][1],
    controls:touch=>touch?'Слева ходи, справа веди обзор. Зажми «Краска» для серии. «Вперёд» и «Ко мне» действуют 7 с. После метки жми «Выручай!» раз за матч.':
      'WASD — ходьба, R — рывок, F — к цели. Стрелки или мышь — обзор, пробел — краска, Shift — прицел. Команды на 7 с — 1 вперёд, 2 ко мне. После метки 4 — «Выручай!» раз за матч.',
    create};
})();
