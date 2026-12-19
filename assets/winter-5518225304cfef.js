/* Snow court outside the Moscow lobby. +Z leads back to the office. */
window.iskraWinter=function({T,scene}){
  const {PI,sin,cos,hypot,min,max}=Math,tau=PI*2;
  let seed=91031;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const court=window.iskraGarden.court({T,scene});
  scene.background=new T.Color(0x15244a);scene.fog=new T.Fog(0x51577f,19,87);
  const moon=new T.DirectionalLight(0xffead5,2.1);
  moon.position.set(-8,14,9);
  scene.add(moon,new T.HemisphereLight(0xd0e6ff,0xd3c2db,1.66));
  const walls=[[-5,5,-10,10]],spots=[
    {id:'court',label:'Играть в падел',x:-5.68,z:2.26,y:1.55,r:1.7},
    {id:'east',label:'Играть в падел',x:5.68,z:2.26,y:1.55,r:1.7},
    {id:'rink',label:'Играть в кёрлинг',x:-10.98,z:2.25,y:1.04,r:1.65},
    {id:'exit',label:'В офис',x:-8,z:17.65,y:1.7,r:1.76}
  ];
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function mesh(geo,mat,x,y,z,rot=0){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=rot;scene.add(o);return o;
  }
  const basic=(args={})=>new T.MeshBasicMaterial(args);
  const lit=new T.MeshLambertMaterial(),emissive=basic(),pane=basic({transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
  const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),bulb=new T.SphereGeometry(1,6,4),
        shaft=new T.CylinderGeometry(1,1,1,9),leaf=new T.SphereGeometry(1,6,5);
  const batches=new Map(),tmp=new T.Object3D();
  function add(geo,mat,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){
    let batch=batches.get(geo);
    if(!batch){batch=new Map();batches.set(geo,batch)}
    if(!batch.has(mat))batch.set(mat,[]);
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.updateMatrix();batch.get(mat).push([tmp.matrix.clone(),c]);
  }
  const beam=(x,y,z,w,h,d,c,rot=0,mat=lit)=>add(box,mat,c,x,y,z,w,h,d,rot);
  const orb=(x,y,z,r,c=0xffdb8a)=>add(bulb,emissive,c,x,y,z,r,r,r);
  const post=(x,z,r,h,c=0x293950)=>add(shaft,lit,c,x,h*.5,z,r,h,r);
  const cable=(x1,y1,z1,x2,y2,z2,r,c,mat=lit)=>{
    const dx=x2-x1,dy=y2-y1,dz=z2-z1;
    add(shaft,mat,c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,hypot(dx,dy,dz),r,Math.atan2(dx,dz),Math.atan2(hypot(dx,dz),dy));
  };
  const navy=0x233349,brass=0xb5804c,frost=0xd6e5f6;
  const glowMap=texture(96,96,g=>{
    const f=g.createRadialGradient(48,48,0,48,48,48);
    for(const [x,a] of [[0,1],[.12,.62],[.32,.22],[.6,.062],[1,0]])f.addColorStop(x,'rgba(255,195,102,'+a+')');
    g.fillStyle=f;g.fillRect(0,0,96,96);
  });
  const haloMat=basic({map:glowMap,transparent:true,blending:2,depthWrite:false,side:T.DoubleSide,opacity:.52});
  const disc=new T.PlaneGeometry();
  function halo(x,y,z,w){
    for(const a of [0,PI/2])add(disc,haloMat,0xffffff,x,y,z,w,w,1,a);
  }
  const sky=texture(16,512,g=>{
    const grad=g.createLinearGradient(0,0,0,512);
    for(const [a,c] of [[0,'#060d23'],[.32,'#0c1530'],[.435,'#182958'],[.504,'#77688d'],[1,'#0b1536']])grad.addColorStop(a,c);
    g.fillStyle=grad;g.fillRect(0,0,16,512);
  });
  mesh(new T.SphereGeometry(115,40,52),basic({map:sky,side:1,fog:false}),0,0,0);
  const stars=basic({fog:false});
  for(let i=0;i<320;i++){
    const a=rand()*tau,r=rand()*.082+.023;
    add(bulb,stars,i%3?0xb1ccea:0xffe6bc,sin(a)*81,rand()*54,cos(a)*81,r,r,r);
  }
  add(ball,stars,0xffefcf,12,25,-73,3.5,3.5,3.5);
  // The same district as the lobby, seen across the garden from street level.
  const district=new T.Group();
  window.iskraDistrict(T,district,1,false,true);
  district.scale.set(1.94,.72,1.47);
  district.rotation.y=.194;
  district.position.x=2.75;
  district.traverse(o=>{if(o.isMesh)o.material.fog=true});
  scene.add(district);
  // The paths, ambient occlusion, pools from lanterns and traces in the snow
  // share a single texture projected onto the ground in garden coordinates.
  let ink;
  const ground=texture(2048,2048,(g,w,h)=>{
    ink=g;g.fillStyle='#a5bcdb';g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.scale(w/48,h/48);
  });
  function pool(x,z,w,d,c){
    ink.save();ink.translate(x,z);ink.scale(w,d);
    const grad=ink.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');
    ink.fillStyle=grad;ink.fillRect(-1,-1,2,2);ink.restore();
  }
  function trail(x,z,w,d){
    const g=ink;g.save();g.beginPath();g.rect(x-w/2,z-d/2,w,d);g.clip();
    g.fillStyle='#475774';g.fillRect(x-w/2,z-d/2,w,d);
    let col=0;
    for(let i=z-d/2;i<=z+d/2;i+=.61,col++)for(let j=x-w/2-(col%2)*.61;j<=x+w/2;j+=1.22){
      g.fillStyle=['#8395ad','#8596b2','#8a9eb7','#92a2bb'][Math.floor(rand()*4)];
      g.fillRect(j,i,1.201,.594);
      g.fillStyle='#fff5';g.fillRect(j,i,1.2,.025);
    }
    g.restore();
  }
  trail(0,13.2,19.1,3.5);trail(0,-12.1,18.3,2.8);
  for(const s of [-1,1]){
    trail(s*7.9,1,3.45,28.6);
    trail(s*12.7,2.25,15.2,2.74);
  }
  trail(-7.9,17.26,3.45,4.96);
  const rink=window.iskraRink(T,scene);
  const {x:rx,z:rz}=rink.root.position;
  block(rx,rz,2.77,7.99);
  pool(rx,rz,4,10,'#1b385f88');
  trail(0,-15.86,3.2,5.12);
  for(const side of [-1,1])for(let i=0;i<27;i++){
    const x=side*7.95,z=-12.6+i*1.14;
    pool(x+(rand()-.5),z,1.5,1.5,'#c7e0f128');
  }
  for(const z of [-10.05,10.05])pool(0,z,9,1.9,'#122d558c');
  for(const x of [-5,5])pool(x,0,1.8,14,'#142d5580');
  mesh(new T.PlaneGeometry(48,48),basic({map:ground}),0,0,0).rotation.x=-PI/2;
  mesh(new T.PlaneGeometry(140,140),basic({color:0xb1c8e3}),0,-.08,0).rotation.x=-PI/2;
  function mound(x,z,w,h,d){
    add(ball,lit,0xb7cfe9,x,-.054,z,w,h,d,rand()*.22);
    pool(x,z,w*1.35,d*1.48,'#3148767e');
  }
  function block(x,z,dx,dz){walls.push([x-dx,x+dx,z-dz,z+dz])}
  function lights(x,z,X,Z,height,sag,count){
    let px=x,py=height,pz=z;
    for(let j=1;j<=count;j++){
      const u=j/count,a=x+(X-x)*u,b=z+(Z-z)*u,h=height-sag*4*u*(1-u);
      cable(px,py,pz,a,h,b,.013,navy);
      orb(a,h-.055,b,.049,j%3?0xffdc7d:0xfff2c8);
      halo(a,h-.055,b,.47);
      px=a;py=h;pz=b;
    }
  }
  function lantern(x,z){
    block(x,z,.17,.17);
    post(x,z,.102,.41);post(x,z,.057,2.46);
    beam(x,2.32,z,.4,.086,.4,brass);
    beam(x,2.59,z,.278,.51,.278,0xffeab3,0,emissive);
    for(const s of [-1,1])for(const a of [-1,1])beam(x+s*.146,2.58,z+a*.146,.029,.485,.029,navy);
    beam(x,2.86,z,.444,.087,.444,navy);
    add(ball,lit,frost,x,2.92,z,.32,.12,.32);
    halo(x,2.56,z,2.18);
    pool(x,z,3.5,3.2,'#ffd991eb');pool(x,z,1.33,1.3,'#fff0c1db');
    pool(x,z,.48,.54,'#2d3348bc');
  }
  for(const s of [-1,1]){
    for(const z of [-10.2,-2.5,6.6,14.4])lantern(10.21*s,z);
    for(const z of [-7.3,7.3,12.4]){
      post(5.72*s,z,.046,1,navy);beam(5.72*s,.94,z,.138,.26,.14,0xffe3a8,0,emissive);
      halo(5.72*s,.94,z,.65);pool(5.72*s,z,1.63,1.67,'#ffcb7c99');
      block(5.72*s,z,.1,.1);
    }
    for(const z of [-2.5,6.6,14.4])lights(10.21*s,z,10.21*s,z-7.8,2.34,.4,16);
  }
  // Broken, scalloped branch tips form a separate snow cap, leaving a dark
  // underside and an irregular gap above the next layer of foliage.
  function bough(cap){
    const verts=[],colors=[],idx=[],rows=cap?[.03,.53,.88,.97]:[.02,.52,1,.65,.115],n=36;
    for(let j=0;j<rows.length;j++)for(let k=0;k<n;k++){
      const a=k*tau/n,taper=k%3===0?.81:1;
      const r=rows[j]*(taper+.046*sin(8*a)+.038*sin(5*a));
      const y=(cap?[1.045,.6,.35,.203]:[1,.53,.144,.085,0])[j]+r*(.042*sin(5*a)+.07*cos(a*12));
      const f=1-.04*j+.035*cos(a*12);
      verts.push(r*sin(a),y,r*cos(a));colors.push(f,f,f);
      if(j){const a=(j-1)*n+k,b=(j-1)*n+(k+1)%n;idx.push(a,a+n,b,b,a+n,b+n)}
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
  }
  const cap=bough(true),pine=bough(false),flock=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function spruce(x,z,h,decorated=false){
    const w=h*.245;
    post(x,z,h*.045,h*.85,0x42343a);mound(x,z,w*.94,.39,w);
    if(Math.abs(x)<19&&z<19&&z>-18)block(x,z,w*.77,w*.77);
    pool(x,z,w*1.95,w*1.85,'#20274caa');
    for(let j=0;j<8;j++){
      const ang=rand()*tau,width=w*(1-.103*j),height=h*(.34-.014*j);
      const y=h*(.07+j*.106);
      add(pine,flock,0x213a50,x,y,z,width,height,width,ang);
      add(cap,flock,j%2?0xaac7e3:0xc9dff3,x,y+.012,z,width,height,width,ang);
      if(decorated||j%2===0)for(let k=0;k<12;k++){
        const a=tau*(k+.3)/12+ang,r=width*.97;
        const X=x+sin(a)*r,Z=z+cos(a)*r,Y=y+height*(.209+.047*sin(a*3));
        if(decorated&&k%3===1){
          add(ball,lit,j%2?0xcf3a29:0xe9a42d,X,Y-.1,Z,.102,.127,.102);
          orb(X+.044,Y-.036,Z+.07,.018);
        }else{
          orb(X,Y,Z,decorated?.047:.033,k%3?0xffba57:0xffeaae);halo(X,Y,Z,decorated?.49:.29);
        }
      }
    }
    if(decorated){
      for(let j=0;j<5;j++)add(box,emissive,0xffd24d,x,h+.19,z,.058,.79,.06,.17,0,j*PI/5);
      halo(x,h+.19,z,2.1);
    }
  }
  for(const s of [-1,1]){
    for(const z of s<0?[-14,-9.6,16.9]:[-14,-8,-4.7,5.6,10.6,16.9])spruce(s*(12.42+rand()*1.7),z,3.8+rand()*2.2);
    for(const z of [-21,-13,-5,2,7,13,19])spruce(s*(20.6+rand()*1.5),z,5+rand()*4);
    for(const x of [7.6,10.6,16.7])spruce(s*x,-18.54,4.6+rand()*2.3);
    for(let i=0;i<14;i++){
      const z=rand()*32-15;
      if(Math.abs(z-2.25)>2.6)mound((10.5+rand()*.45)*s,z,.85,.25+rand()*.22,1.52);
    }
    for(let i=0;i<=7;i++)mound(18.9*s,-17+i*5,1.06,.53,3.1);
    for(let i=0;i<4;i++)mound((i*1.27+1.3)*s,-10.65,1.35,.27,.54);
    for(let i=0;i<4;i++)mound((i*1.27+1.3)*s,10.65,1.35,.27,.54);
    for(let i=0;i<8;i++){
      const z=-18+i*5;
      post(19.25*s,z,.087,1.1);beam(19.25*s,.91,z+2.5,.09,.19,5.07,navy);
      beam(19.25*s,1.024,z+2.5,.16,.061,5.17,frost);
    }
    for(const z of s<0?[-13,13]:[-13,-7,7,13]){
      const x=16.78*s;
      block(x,z,.49,1.58);pool(x,z,1.26,2.5,'#1827429f');
      for(const a of [-1,1]){
        beam(x,.245,z+1.05*a,.81,.45,.075,navy);
        beam(x+s*.36,.58,z+1.05*a,.081,.72,.061,navy);
      }
      for(let i=0;i<5;i++){
        beam(x+s*(i*.155-.31),.48,z,.139,.081,2.96,0x9a5c3a);
        if(i<3)beam(x+s*.389,.675+i*.146,z,.08,.137,2.96,0x9a5c3a);
      }
      beam(x+s*.389,1.06,z,.149,.061,3,frost);
    }
  }
  spruce(-16.15,-9.42,5.33,true);
  spruce(-18.38,1.22,3.32);spruce(-18.3,7.3,3.45);spruce(13.4,0,4.73,true);
  spruce(1.7,17.26,6.1,true);spruce(-3.78,17.43,4.6);
  // Two uneven rows of distant firs hide the street beyond the snow bank.
  // A simpler silhouette keeps the number of triangles low in the match.
  const tip=new T.CylinderGeometry(.02,1,1,10);
  for(let row=0;row<2;row++)for(let i=-9;i<=9;i++){
    const x=i*2.35+rand()*2,z=-23-rand()*3-row*7;
    const h=2.6+rand()*3.25+row*1.35;
    const snow=row?0x7183a5:0x96aacc;
    add(ball,lit,snow,x,.03,z,3.8,.78,3.5);
    for(let n=0;n<6;n++){
      const w=h*(.26-.034*n),y=h*(.245+.119*n),length=h*(.43-.024*n);
      add(tip,lit,navy,x,y,z,w,length,w,.22*n);
      add(tip,lit,snow,x,y+length*.123,z,w*.955,length*.83,w*.955,.23*n);
    }
  }
  // A lit conservatory spans the north end of the promenade. The curved
  // glass roof and steel ribs share the same circular cross section.
  const cz=-16.76;
  beam(0,.026,cz,11.86,.049,4.68,0x604535);
  for(let i=0;i<38;i++)beam(i*.31-5.73,.052,cz,.304,.015,4.63,i%3?0x93634b:0x83533a);
  const back=texture(768,448,(g,w,h)=>{
    const haze=g.createLinearGradient(0,0,0,h);
    for(const [at,color] of [[0,'#2f4360'],[.3,'#816067'],[.5,'#b07556'],[.72,'#e6a467'],[1,'#674050']])haze.addColorStop(at,color);
    g.fillStyle=haze;g.fillRect(0,0,w,h);
    for(let i=0;i<66;i++){
      const x=rand()*w,y=h*(.36+rand()*.56),r=rand()*28;
      g.fillStyle=i%2?'#38344470':'#44334d52';
      g.fillRect(x-1,y,2,h-y);
      for(let j=0;j<7;j++){
        const a=tau*j/7;
        g.beginPath();g.ellipse(x+r*.75*cos(a),y+r*.6*sin(a),r,r*.28,a,0,tau);g.fill();
      }
    }
    for(let i=1;i<8;i+=2){
      const x=w*i/8,y=h*.49;
      const light=g.createRadialGradient(x,y,0,x,y,124);
      light.addColorStop(0,'#ffdea5c4');light.addColorStop(1,'#ffa04a00');
      g.fillStyle=light;g.fillRect(x-124,y-124,248,248);
    }
    g.globalCompositeOperation='destination-in';
    g.beginPath();g.ellipse(w/2,h*.455,w/2,h*.455,0,PI,tau);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle='white';g.fill();
  });
  mesh(new T.PlaneGeometry(12,6.81),basic({map:back,alphaTest:.47,side:T.DoubleSide}),0,3.405,cz-2.32);
  block(0,cz-2.24,6,.16);
  for(const s of [-1,1]){
    beam(s*5.96,1.85,cz,.095,3.75,4.68,0xace0fb,0,pane);
    block(s*5.96,cz,.11,2.37);
    beam(s*3.73,1.82,cz+2.3,4.45,3.65,.05,0xbbe7ff,0,pane);
    block(s*3.73,cz+2.3,2.24,.104);
    for(let j=0;j<7;j++){
      const a=j*PI/14,b=(j+1)*PI/14,X=u=>s*6*cos(u),Y=u=>3.71+3.1*sin(u);
      for(let i=-1;i<=1;i++)cable(X(a),Y(a),cz+i*2.3,X(b),Y(b),cz+i*2.3,.069,brass);
      beam(X(a),Y(a),cz,.093,.094,4.74,navy);
      const angle=Math.atan2(Y(b)-Y(a),X(b)-X(a));
      const len=hypot(X(b)-X(a),Y(b)-Y(a));
      add(box,pane,0x99dffa,(X(a)+X(b))*.5,(Y(a)+Y(b))*.5,cz,len,.052,4.62,0,0,angle);
      beam(X(b),3.7+(Y(b)-3.7)*.5,cz+2.3,.052,Y(b)-3.7,.074,navy);
      cable(X(a),Y(a)+.045,cz+2.32,X(b),Y(b)+.045,cz+2.32,.049,frost);
    }
    for(const a of [-1,1]){
      const z=cz+a*2.3;
      for(const n of [1.5,3,4.5,5.96])beam(s*n,1.86,z,.095,3.83,.136,navy);
      beam(0,3.7,z,12.21,.2,.24,navy);
      beam(0,3.58,z+.126,12.23,.044,.014,0xffdb9c,0,emissive);
      beam(s*3.75,1,z,4.48,.085,.12,brass);
      beam(s*3.75,.26,z,4.55,.47,.23,navy);
    }
    for(const x of [1.95,3.77,5.19]){
      const z=cz-.88+rand()*.8;
      block(x*s,z,.56,.58);
      add(shaft,lit,0xa0704b,x*s,.37,z,.53,.78,.53);
      const drop=3.71+3.1*Math.sqrt(1-(x/6)**2);
      cable(x*s,3.12,cz+.77,x*s,drop,cz+.77,.015,navy);
      add(shaft,lit,brass,x*s,3.145,cz+.77,.126,.091,.126);
      add(shaft,emissive,0xffebbd,x*s,2.79,cz+.77,.099,.65,.099);
      halo(x*s,2.75,cz+.86,1.67);
      for(let i=0;i<16;i++){
        const a=i*2.4,h=.68+rand()*1.58,r=.4+rand()*.45;
        cable(x*s,.68,z,x*s+sin(a)*r,h+.53,z+cos(a)*r,.018,0x63573d);
        add(leaf,lit,i%3?0x395355:0x5e7156,x*s+sin(a)*r,h+.58,z+cos(a)*r,.17,.53,.084,a,.62+rand());
      }
    }
    lantern(s*2.2,-13.93);
  }
  for(let i=0;i<10;i++)pool(rand()*10-5,cz+1.8,2.6,3.9,'#ffb3679e');
  lights(-5.88,cz+2.45,5.88,cz+2.45,3.58,.64,28);
  const lamp=new T.PointLight(0xffca71,17,7,2);lamp.position.set(0,3,cz);scene.add(lamp);
  // The revolving vestibule uses the dimensions of the Moscow lobby.
  const warm=texture(128,256,g=>{
    const fill=g.createLinearGradient(0,0,0,256);
    fill.addColorStop(0,'#805540');fill.addColorStop(.21,'#ffd9a1');
    fill.addColorStop(.62,'#ce9e77');fill.addColorStop(1,'#674b44');
    g.fillStyle=fill;g.fillRect(0,0,128,256);
    g.fillStyle='#fffbda';g.fillRect(18,38,86,3);
    g.fillStyle='#38313d56';g.fillRect(0,168,128,20);
    g.fillRect(21,188,5,50);g.fillRect(100,188,5,50);
  });
  const offices=basic({map:warm});
  for(let i=-9;i<=9;i++){
    const x=i*2.4-.8;
    beam(x,9,20.49,2.421,18,.4,navy);
    for(let k=0;k<5;k++){
      const y=1.84+k*3.51;
      beam(x,y,20.21,2.25,3.18,.096,rand()<.42||!k?0xffedcb:0x5373ae,0,offices);
      beam(x,y-.04,20.12,.059,3.27,.1,navy);
      beam(x,y+.92,20.12,2.31,.063,.1,navy);
      if(rand()<.52)beam(x,y-.81,20.13,2.29,1.32,.081,0x45536a);
    }
  }
  const entrance=new T.Group();scene.add(entrance);
  entrance.position.set(-8,0,19.94);
  block(-8,19.94,1.58,1.67);
  const drum=new T.CylinderGeometry(1.74,1.74,1,44);
  add(drum,lit,navy,-8,3.134,19.94,1,.48,1);
  add(drum,lit,brass,-8,2.897,19.94,1.008,.06,1.008);
  add(drum,lit,frost,-8,3.399,19.94,1.02,.08,1.02);
  add(drum,lit,0x423e44,-8,.018,19.94,1,.026,1);
  post(-8,19.94,.075,2.9,brass);
  const mullion=new T.MeshStandardMaterial({color:0x313947,metalness:.34});
  for(let i=0;i<4;i++){
    const angle=i*PI/2;
    for(const [x,y,w,h,mat] of [[.86,1.44,1.65,2.82,pane],[1.67,1.44,.05,2.85,mullion],[.85,.88,1.7,.047,mullion],[.85,2.84,1.7,.056,mullion],[.85,.086,1.7,.071,mullion]]){
      const piece=new T.Mesh(box,mat);
      piece.scale.set(w,h,.046);piece.position.set(x*cos(angle),y,-x*sin(angle));piece.rotation.y=angle;
      entrance.add(piece);
    }
  }
  for(const s of [-1,1]){
    beam(-8+1.13*s,.018,17.9,.05,.028,1.41,0xffeca3,0,emissive);
    lantern(-8+s*2.53,18.55);
  }
  const officeWay=texture(640,192,(g,w,h)=>window.iskraWayfinding(g,w,h,'В ОФИС'));
  mesh(new T.PlaneGeometry(1.38,.414),basic({map:officeWay,alphaTest:.4}),-8,3.12,18.14,PI);
  pool(-8,19.82,3.73,5.8,'#ffca73f0');
  for(let i=0;i<81000;i++){
    const x=rand()*48-24,z=rand()*48-24;
    ink.fillStyle=i%2?'#f7fdff32':'#1b376318';
    ink.fillRect(x,z,.028+rand()*.046,.036+rand()*.045);
  }
  for(const [geo,materials] of batches)for(const [mat,items] of materials){
    const chunk=new T.InstancedMesh(geo,mat,items.length);
    items.forEach(([matrix,color],i)=>{chunk.setMatrixAt(i,matrix);chunk.setColorAt(i,new T.Color(color))});
    scene.add(chunk);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flakes=new T.InstancedMesh(bulb,basic({color:0xdae6fa,transparent:true,opacity:.8,depthWrite:false}),reduced?150:740);
  scene.add(flakes);
  // Keep the sightline between the match camera and the ball clear. The
  // same flakes continue to fall in the garden when the near glass is hidden.
  const snow=Array.from({length:flakes.count},()=>[rand()*40-20,rand()*13,rand()*40-20,rand()*.018+.008]);
  let lastMatch;
  function tick(t){
    entrance.rotation.y=reduced?.55:t*.18;
    const match=!court.rear.visible?'court':rink.active?'rink':'';
    if(reduced&&match===lastMatch)return;
    lastMatch=match;
    let visible=0;
    for(let i=0;i<snow.length;i++){
      const [x,y,z,r]=snow[i];
      if(match==='court'&&z>-10&&Math.abs(x)<6 || rink.active&&z>rz-8&&Math.abs(x-rx)<3.7)continue;
      tmp.rotation.set(0,0,0);tmp.scale.setScalar(r);
      tmp.position.set(x+sin(i+t*.53)*.48,(y+13-(t*(.33+r*24))%13)%13,z+.33*sin(t*.4+i*4));
      tmp.updateMatrix();flakes.setMatrixAt(visible++,tmp.matrix);
    }
    flakes.count=visible;flakes.instanceMatrix.needsUpdate=true;
  }
  return {court,rink,spots,walls,spawn:[-8,14.55,.14],bounds:[-19,19,-18.7,19.48],tick};
};
