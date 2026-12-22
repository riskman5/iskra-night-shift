/* Snow court outside the Moscow lobby. +Z leads back to the office. */
window.iskraWinter=function({T,scene,padelOnly=false}){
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
  function mesh(geo,mat,x,y,z,rot=0,parent=scene){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=rot;parent.add(o);return o;
  }
  const basic=(args={})=>new T.MeshBasicMaterial(args);
  const lit=new T.MeshLambertMaterial(),emissive=basic(),pane=basic({transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
  const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),bulb=padelOnly?new T.SphereGeometry(1,4,3):new T.SphereGeometry(1,6,4),
        shaft=new T.CylinderGeometry(1,1,1,padelOnly?6:9),leaf=new T.SphereGeometry(1,6,5);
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
  add(new T.SphereGeometry(1,36,26),stars,0xffefcf,12,25,-73,3.5,3.5,3.5);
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
  // A direct match has no walking close-ups of the paving. Keep the
  // court at full resolution and scale only the surrounding snow atlas.
  const groundSize=padelOnly?1280:2048;
  const ground=texture(groundSize,groundSize,(g,w,h)=>{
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
  const lampRows=[-10.2,-2.5,6.6,14.4];
  for(const s of [-1,1]){
    for(const z of lampRows)lantern(10.21*s,z);
    for(const z of [-7.3,7.3,12.4]){
      const x=s>0&&z===12.4?5.19:5.72*s; // Keep the yoga deck clear.
      post(x,z,.046,1,navy);beam(x,.94,z,.138,.26,.14,0xffe3a8,0,emissive);
      halo(x,.94,z,.65);pool(x,z,1.63,1.67,'#ffcb7c99');
      block(x,z,.1,.1);
    }
    for(let i=1;i<lampRows.length;i++)lights(10.21*s,lampRows[i],10.21*s,lampRows[i-1],2.34,.4,16);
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
      if(Math.abs(z-2.25)>2.6){
        const edge=s<0&&z>2.25?max(z,6.35):z;
        mound((10.5+rand()*.45)*s,edge,.85,.25+rand()*.22,1.52);
      }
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
        beam(x,.235,z+1.05*a,.81,.47,.075,navy);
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
  spruce(1.7,17.26,6.1,true);spruce(-3.78,17.43,4.6,true);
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
  let animateOrrery;
  {
    let bedSeed=2471;
    const grow=()=>((bedSeed=Math.imul(bedSeed,1664525)+1013904223>>>0)/4294967296);
    const beds=[];
    const back=texture(1024,576,(g,w,h)=>{
      const haze=g.createLinearGradient(0,0,0,h);
      for(const [at,color] of [[0,'#101937'],[.47,'#273461'],[.68,'#595181'],[.84,'#de8968'],[1,'#563341']])haze.addColorStop(at,color);
      g.fillStyle=haze;g.fillRect(0,0,w,h);
      for(let i=0;i<142;i++){
        g.fillStyle=i%3?'#fbf2bbad':'#cdedff94';
        const s=i%5?1.1:2.2;
        g.fillRect(grow()*w,grow()*h*.76,s,s);
      }
      for(let i=0;i<66;i++){
        const x=rand()*w,y=h*(.52+rand()*.44),r=rand()*32;
        const tint=i%2?'#3024419f':'#191f3f87';
        if(Math.abs(x-w*.5)<95)continue;
        g.fillStyle=tint;g.fillRect(x-1,y,2,h-y);
        for(let j=0;j<7;j++){
          const a=tau*j/7;
          g.beginPath();g.ellipse(x+r*.75*cos(a),y+r*.6*sin(a),r,r*.28,a,0,tau);g.fill();
        }
      }
      for(const a of [.07,.22,.35,.5,.65,.78,.93]){
        const x=w*a,y=h*(a===.5?.66:.77),r=a===.5?176:138;
        const light=g.createRadialGradient(x,y,0,x,y,r);
        light.addColorStop(0,'#fff4ccea');light.addColorStop(.4,'#ff994a70');light.addColorStop(1,'#ffa04a00');
        g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);
      }
      g.globalCompositeOperation='destination-in';
      g.beginPath();g.ellipse(w/2,h*.455,w/2,h*.455,0,PI,tau);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle='white';g.fill();
    });
    mesh(new T.PlaneGeometry(12,6.81),basic({map:back,alphaTest:.47,side:T.DoubleSide}),0,3.405,cz-2.32);
    block(0,cz-2.24,6,.16);

    // One curved blade with folded edges and a pale raised vein, reused for petals.
    const verts=[],colors=[],idx=[],blade=new T.BufferGeometry();
    for(let i=0;i<=5;i++){
      const u=i/5,r=Math.pow(sin(PI*u),.69)*(.97-.23*u)+.007;
      let j=0;
      for(const v of [-1,-.05,0,.05,1]){
        const y=.32*sin(PI*u)-u*.115-.15*Math.abs(v)*r;
        verts.push(v*r+.14*u*u,y,u);
        const shade=(.58+.42*u)*(v===0?1.78:1-.23*Math.abs(v));
        colors.push(shade,shade,shade);
        const a=i*5+j++;
        if(i&&j>1)idx.push(a-6,a-1,a-5,a-5,a-1,a);
      }
    }
    blade.setIndex(idx);blade.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    blade.setAttribute('color',new T.Float32BufferAttribute(colors,3));blade.computeVertexNormals();
    const planter=new T.CylinderGeometry(1,.76,1,18),band=new T.CylinderGeometry(1,1,1,18);
    const herbs=[0x56917a,0x457568,0x8aa451,0x739553,0x326054];
    function plant(x,z,n){
      const size=[1,.84,.68][n],h=[.78,.53,.86][n];
      const clay=[0xc56040,0x4f7480,0xc38953][n];
      beds.push([x,z,size]);
      block(x,z,.56,.58);
      function layer(y,r,height,c,geo=band){
        add(geo,lit,c,x,y,z,r*size,height,r*size);
      }
      layer(.049,.435,.067,0x543539);
      layer(.08+h/2,.5,h,clay,planter);
      layer(h+.026,.529,.107,clay);
      layer(h+.081,.534,.029,brass);
      layer(h+.094,.47,.009,0x49312b);
      layer(.18,.426,.041,brass);
      const root=h+.096;
      for(let i=0;i<16;i++){
        const a=i*2.4+n*1.6,H=size*(.35+rand()*1.49),r=size*(.2+rand()*.32);
        const X=x+sin(a)*r,Z=z+cos(a)*r;
        cable(x,root,z,X,H+root,Z,.015,0x61714c);
        const len=size*(.7+grow()*.24);
        add(blade,flock,herbs[i%5],X,H+root,Z,len*.265,len*.72,len,a,-.3-rand()*.86,(grow()-.5)*.8);
      }
      for(let i=0;i<10;i++){
        const a=i*2.4,l=size*(.6+.24*grow());
        add(blade,flock,herbs[(i+2)%5],x,root,z,l*.25,l,l,a,.22-grow()*.7);
      }
      for(const s of [-1,1]){
        const X=x+s*.31*size,H=root+(s<0?.57:.42)*size,Z=z+.69*size;
        cable(x,root,z,X,H,Z,.013,0x597543);
        add(blade,flock,0x538542,X,H,Z,.09,.26,.33,s*.9,-.34);
        add(leaf,lit,0xb84329,X-.035,H,Z,.046,.048,.046);
        add(leaf,lit,0xff6828,X+.035,H+.026,Z,.052,.054,.052);
        add(leaf,lit,0xf5381f,X+.014,H-.026,Z+.054,.041,.046,.041);
      }
      for(let j=0;j<3;j++){
        const a=(j-1)*.92+grow()*.28,H=root+(.29+j*.44+grow()*.16)*size;
        const X=x+.65*size*sin(a),Z=z+.89*size*cos(a);
        cable(x,root,z,X,H,Z,.013,0x689444);
        for(let k=0;k<5;k++){
          const tint=n===1?[0xffebce,0xffcb98]:[0xff5048,0xeb2740];
          add(blade,flock,tint[k%2],X,H,Z,.079*size,.107,.166*size,tau*k/5,-.38-grow()*.46);
        }
        orb(X,H+.073,Z,.042,0xffc241);
      }
    }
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
      for(const x of [1.95,3.77,5]){
        const z=cz-.88+rand()*.8;
        plant(x*s,z,x<2?0:x<4?1:2);
        const drop=3.71+3.1*Math.sqrt(1-(x/6)**2);
        cable(x*s,3.12,cz+.77,x*s,drop,cz+.77,.015,navy);
        add(shaft,lit,brass,x*s,3.145,cz+.77,.126,.091,.126);
        add(shaft,emissive,0xffebbd,x*s,2.79,cz+.77,.099,.65,.099);
        halo(x*s,2.75,cz+.86,1.67);
      }
      lantern(s*2.2,-13.93);
    }
    // Brass orrery anchored to the rear mullion, with low winter sunlight.
    const z=cz-2.03,y=2.2,ring=new T.TorusGeometry(1,.018,5,50);
    cable(0,3.7,cz-2.3,0,3.7,z,.035,brass);
    cable(0,3.7,z,0,1.19,z,.021,brass);
    add(ball,emissive,0xffebad,0,y,z,.232,.232,.232);
    halo(0,y,z+.23,2.4);
    // Each pair of planets follows one brass track. One turn returns all six home.
    const tracks=[[1.02,1.02,0,1.87,1,0xfcc770],[.74,.65,-.48,.21,-1,0xe89c49],[1.22,.39,.39,-.07,2,0xffde8a]];
    const planets=new T.InstancedMesh(ball,lit,6);
    planets.name='Орбиты';planets.position.set(0,y,z);planets.frustumCulled=false;scene.add(planets);
    tracks.forEach(([w,h,a,,,tone],i)=>{
      add(ring,lit,tone,0,y,z+i*.087,w,h,1,0,0,a);
      planets.setColorAt(i*2,new T.Color(0xe89e42));
      planets.setColorAt(i*2+1,new T.Color(0x6596b8));
    });
    let lastAngle;
    animateOrrery=angle=>{
      if(angle===lastAngle)return;
      lastAngle=angle;
      tmp.rotation.set(0,0,0);
      tracks.forEach(([w,h,a,start,rate],i)=>{
        const u=start+angle*rate,X=w*cos(u),Y=h*sin(u);
        const x=X*cos(a)-Y*sin(a),y=X*sin(a)+Y*cos(a);
        for(let j=0;j<2;j++){
          tmp.position.set(j?-x:x,j?-y:y,i*.087);
          tmp.scale.setScalar(j?.08:.112);
          tmp.updateMatrix();planets.setMatrixAt(i*2+j,tmp.matrix);
        }
      });
      planets.instanceMatrix.needsUpdate=true;
    };
    animateOrrery(0);
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      add(box,emissive,0xffca68,1.112*sin(a),y+1.112*cos(a),z,.016,i%3?.055:.12,.018,0,0,-a);
    }
    beam(0,.319,z-.097,3,.65,.22,0x52363a);
    for(let n=-13;n<=13;n++)beam(n*.106,.35,z+.021,.071,.532,.04,0x834725);
    beam(0,.677,z-.043,3.03,.099,.321,brass);
    beam(0,.635,z+.116,2.94,.014,.014,0xffcb82,0,emissive);
    for(const s of [-1,1])for(let n=0;n<3;n++){
      const x=s*(.87+n*.167),h=.127+.067*((n+1)%3);
      add(shaft,emissive,0xffd989,x,.722+h*.5,z,.063,h,.063);
      orb(x,.769+h,z,.026,0xfff0ac);halo(x,.769+h,z,.41);
    }

    // Grain, warm lamp pools and contact shadows share the same floor map.
    const timber=texture(1024,416,(g,w,h)=>{
      const step=w/38;
      for(let j=0;j<38;j++){
        const x=j*step;
        g.fillStyle='#402531';g.fillRect(x,0,step+1,h);
        g.fillStyle=['#a35f42','#975b43','#91543d','#a26145'][Math.floor(grow()*4)];
        g.fillRect(x+1,0,step-1,h);
        g.fillStyle='#ffe2a12b';g.fillRect(x+1,0,1,h);
        for(let l=0;l<41;l++){
          g.fillStyle=l%2?'#f4dbbb28':'#37203432';
          g.fillRect(x+grow()*step,grow()*h-78,grow()+.2,14+grow()*151);
        }
        g.fillStyle='#412338ab';g.fillRect(x,32+grow()*(h-64),step,1);
      }
      g.translate(w/2,h/2);g.scale(w/11.86,h/4.68);
      function spot(x,z,rx,rz,color){
        g.save();g.translate(x,z);g.scale(rx,rz);
        const grad=g.createRadialGradient(0,0,0,0,0,1);
        grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
        g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
      }
      spot(0,-1.69,1.74,2.08,'#ffb74abb');
      spot(0,-2.16,2.02,.46,'#291729d9');
      for(const [x,z,r] of beds){
        spot(x,.78,1.71,1.77,'#ffc56e82');
        spot(x,z-cz,1.23*r,1.12*r,'#281629f1');
        spot(x,z-cz,.69*r,.64*r,'#180d1eff');
      }
    });
    beam(0,-.013,cz,11.86,.049,4.68,0x604535);
    mesh(new T.PlaneGeometry(11.86,4.68),basic({map:timber}),0,.0155,cz).rotation.x=-PI/2;
  }
  for(let i=0;i<10;i++)pool(rand()*10-5,cz+1.8,2.6,3.9,'#ffb3679e');
  lights(-5.88,cz+2.426,5.88,cz+2.426,3.58,.64,28);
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
    // Recess the lobby into the facade so all four leaves can turn.
    const lobby=Math.abs(i+3)<=1;
    const sill=lobby?3.46:0;
    beam(x,(18+sill)/2,20.459,2.421,18-sill,.4,navy);
    for(let k=0;k<5;k++){
      const y=1.84+k*3.51,depth=lobby&&!k?1.74:0;
      beam(x,y,20.21+depth,2.25,3.18,.1,rand()<.42||!k?0xffedcb:0x5373ae,0,offices);
      beam(x,y-.04,20.12+depth,.059,3.27,.1,navy);
      beam(x,y+.92,20.12+depth,2.31,.063,.1,navy);
      if(rand()<.52)beam(x,y-.81,20.13+depth,2.29,1.32,.081,0x45536a);
    }
    if(lobby){
      beam(x,1.73,22.2,2.421,3.46,.41,navy);
      beam(x,3.53,21.21,2.421,.14,2,navy);
    }
  }
  for(const s of [-1,1])beam(-8+3.58*s,1.73,21.2,.1,3.46,2,navy);
  const entrance=new T.Group();scene.add(entrance);
  entrance.position.set(-8,0,19.94);
  block(-8,19.94,1.58,1.67);
  const drum=new T.CylinderGeometry(1.74,1.74,1,44);
  add(drum,lit,navy,-8,3.134,19.94,1,.48,1);
  add(drum,lit,brass,-8,2.897,19.94,1.008,.06,1.008);
  add(drum,lit,frost,-8,3.399,19.94,1.02,.08,1.02);
  add(drum,lit,0x423e44,-8,.0155,19.94,1,.031,1);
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
    beam(-8+1.13*s,.016,17.9,.05,.032,1.41,0xffeca3,0,emissive);
    lantern(-8+s*1.38,18.07);
  }
  beam(-8,3.12,18.235,1.37,.32,.183,navy);
  const officeWay=texture(640,192,(g,w,h)=>window.iskraWayfinding(g,w,h,'В ОФИС'));
  mesh(new T.PlaneGeometry(1.38,.414),basic({map:officeWay,alphaTest:.4}),-8,3.12,18.14,PI);
  pool(-8,19.82,3.73,5.8,'#ffca73f0');
  // Furniture, brass decorations and branches reuse the garden's static batches.
  // A separate seed keeps the walk, court, bird and skyline independent.
  let decorSeed=81723;
  const grain=()=>((decorSeed=Math.imul(decorSeed,1664525)+1013904223>>>0)/4294967296);
  const wood=0x663827,honey=0xc58950,copper=0x954820,cream=0xffdb9c;
  const ice=0xe7f4ff,cranberry=0xb52625;
  const peg=(x,y,z,r,h,c,m=lit)=>add(shaft,m,c,x,y,z,r,h,r);
  const silk=(x,y,z,w,h,d,c)=>add(ball,lit,c,x,y,z,w,h,d);
  function pendant(x,y,z,r){
    for(let i=0;i<6;i++){
      const a=i*PI/3,dx=sin(a)*r,dy=cos(a)*r;
      cable(x,y,z,x+dx,y+dy,z,.012,0xffdb8a,emissive);
      for(const s of [-1,1]){
        const u=x+dx*.53,v=y+dy*.53;
        cable(u,v,z,u+dx*.21+s*dy*.24,v+dy*.21-s*dx*.24,z,.008,cream,emissive);
      }
      orb(x+dx,y+dy,z,.021,0xfff3ca);
    }
    halo(x,y,z,r*3.1);
  }
  // Slim illuminated timber arches frame the two ends of the court.
  function arch(x,z){
    for(const s of [-1,1]){
      const a=x+s*1.98;
      block(a,z,.15,.25);
      pool(a,z,.6,.77,'#152237be');
      beam(a,1.56,z,.161,3.12,.194,wood);
      beam(a,.27,z,.272,.55,.31,navy);
      for(const y of [.055,.54,2.52,3.07])beam(a,y,z,.287,.057,.322,brass);
      beam(a,.73,z,.087,.233,.21,0xffdc92,0,emissive);
      halo(a,.73,z+.1,.87);
      for(const f of [-1,1])beam(a+s*.052,1.54,z+f*.102,.032,1.86,.014,honey);
      cable(a,2.41,z,a-s*.69,3.18,z,.071,wood);
      for(let j=0;j<20;j++){
        const w=.179,A=j*.88;
        const yy=.65+j*.119;
        add(leaf,lit,j%2?0x28514a:0x344845,a+w*sin(A),yy,z+w*cos(A),.094,.177,.081,A,.73);
        if(j%3===0)orb(a+.22*sin(A),yy+.045,z+.22*cos(A),.034);
        if(j%4===0)silk(a+.12*sin(A),yy+.105,z+.12*cos(A),.182,.058,.17,ice);
      }
    }
    const arc=u=>3.04+.48*(1-u*u);
    for(let i=0;i<18;i++){
      const u=i/9-1,v=u+1/9,a=x+u*2.08,b=x+v*2.08,Y=arc(u),H=arc(v);
      for(const f of [-1,1]){
        cable(a,Y,z+f*.135,b,H,z+f*.135,.077,wood);
        cable(a,Y-.045,z+f*.2,b,H-.045,z+f*.2,.016,brass);
        silk(a,Y+.086,z+f*.093,.242,.085+grain()*.04,.17,frost);
        orb(a,Y-.097,z+f*.16,.024);
      }
      if(i%3===0)beam(a,Y+.036,z,.097,.119,.48,wood);
    }
    for(const n of [-2,-1,0,1,2]){
      const a=x+n*.64,d=arc(n*.31),y=n===0?2.89:Math.abs(n)===2?2.74:2.99;
      cable(a,d,z,a,y,z,.009,brass);
      if(n%2===0)pendant(a,y,z,n===0?.296:.183);
      else{
        peg(a,y+.083,z,.047,.061,brass);silk(a,y-.031,z,.109,.123,.109,cranberry);
        orb(a-.034,y+.033,z+.085,.019);
      }
    }
    pool(x,z,3.6,1.81,'#ffb4578c');
    for(let i=-1;i<2;i++)pool(x+i*1.33,z,.56,1.55,'#fff2ad6c');
  }
  arch(-7.93,9.94);arch(7.98,-8.92);
  // White, slightly asymmetric birch trunks, clusters of winter berries.
  const twig=new T.CylinderGeometry(.54,1,1,5);
  function branch(x,y,z,X,Y,Z,r,c){
    const dx=X-x,dy=Y-y,dz=Z-z;
    add(twig,lit,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,hypot(dx,dy,dz),r,Math.atan2(dx,dz),Math.atan2(hypot(dx,dz),dy));
  }
  function rowan(x,z,h){
    const bark=0x654340;
    // Prune the two crowns facing the court, including their outer twigs.
    const nearGlass=Math.abs(x)<6&&Math.abs(z)<10;
    const crown=dx=>x+(nearGlass&&x*dx<0?dx*.28:dx);
    pool(x,z,1.43,1.74,'#283b60ba');block(x,z,.22,.21);
    branch(x,0,z,x+.1,h*.61,z-.06,.087,bark);
    silk(x,.019,z,.43,.216,.56,frost);
    for(let i=0;i<9;i++){
      const a=i*2.42+grain()*.7,y=h*(.22+.042*i),r=.73+grain()*.51;
      const dx=sin(a)*r,X=crown(dx),Y=y+.52+.44*grain(),Z=z+cos(a)*r;
      branch(x+.1*y/(h*.61),y,z-.05,X,Y,Z,.039,bark);
      branch(x+.1*y/(h*.61),y+.033,z-.05,X,Y+.018,Z,.024,ice);
      for(const s of [-1,1]){
        const b=a+s*.81,u=crown(dx+.41*sin(b)),v=Y+.33+grain()*.56,w=Z+.41*cos(b);
        branch(X,Y,Z,u,v,w,.019,bark);
        branch(u,v,w,crown(dx+.285*sin(b)),v+.173,w+.1*cos(b),.008,bark);
        if(s<0)continue;
        for(let j=0;j<6;j++){
          const dx=.065*sin(2.4*j),dz=.071*cos(2.4*j);
          add(bulb,lit,j%3?0xb92f22:0xea5d36,X+dx,Y-.044-(j%3)*.035,Z+dz,.052,.054,.052);
        }
        add(leaf,lit,frost,X,Y+.006,Z,.134,.055,.121);
      }
    }
  }
  for(const [x,z,h] of [[-10.54,10.96,4.27],[-5.66,5.27,3.91],[-10.42,-5.7,4.78],[10.61,4.26,4.08],[5.76,-4.58,4.6],[5.86,14.61,4.92],[-17.63,-3.87,4.33],[8.95,17.35,4.2]])rowan(x,z,h);
  // Broken snow lips against the stone and little drifts around the bollards.
  for(const s of [-1,1])for(const x of [5.83,10.58]){
    for(let i=0;i<26;i++){
      let z=-9.52+i*.812+grain()*.22;
      if(Math.abs(z-2.25)<1.9)continue;
      if(s<0&&x>10&&z>2.25)z=max(z,5.75); // Clear the curling equipment.
      const X=s*(x+grain()*.32);
      add(leaf,lit,i%3?0xd4e3f5:0xb6cfe7,X,-.043,z,.45+grain()*.22,.12+grain()*.145,.44+grain()*.53,grain()*.51);
      pool(X,z,.85,1.1,'#38557a62');
    }
  }
  for(const side of [-1,1])for(let n=0;n<245;n++){
    const x=side*(grain()<.5?6.24+grain()**3*.47:9.55-grain()**3*.57),z=grain()*21-10;
    if(Math.abs(z-2.25)>1.65)pool(x,z,.05+grain()*.16,.052+grain()*.31,'#eef5ff70');
  }
  // A fitted pair of brooms, spare curling stones and a ridged mat.
  function stones(x,z){
    beam(x,.034,z,1.16,.068,.82,navy);
    beam(x,1.04,z-.312,1.12,.075,.072,navy);
    for(let j=-5;j<=5;j++)beam(x+.095*j,.071,z,.032,.01,.8,0x40516a);
    for(const s of [-1,1]){
      const X=x+s*.245;
      beam(x+s*.53,.59,z-.312,.052,1.066,.062,navy);
      silk(X,.186,z,.191,.11,.191,0x575361);peg(X,.221,z,.197,.082,0x938e92);
      const c=s===1?cranberry:0xe79529;
      peg(X,.276,z,.117,.05,c);peg(X-.056,.323,z,.027,.077,c);
      beam(X,.362,z,.185,.043,.047,c);
      cable(X-.2,.12,z-.237,X+.1,1.42,z-.267,.022,0xd3c4a4);
      cable(X+.025,1.095,z-.26,X+.1,1.42,z-.267,.026,navy);
      beam(X-.2,.1155,z-.237,.25,.079,.091,c);
      beam(X,.996,z-.259,.085,.044,.094,navy);
    }
    block(x,z,.59,.39);pool(x,z,1.34,.83,'#223045bb');
  }
  stones(-10.94,4.31);
  // Moonlit penumbra behind the actual disk and soft haze above the far trees.
  const moonGlow=texture(196,196,g=>{
    const f=g.createRadialGradient(98,98,0,98,98,98);
    for(const [r,c] of [[0,'#fff8dd'],[.205,'#ffe9bdce'],[.225,'#e1eaff75'],[.41,'#89bfff26'],[1,'#6789ff00']])f.addColorStop(r,c);
    g.fillStyle=f;g.fillRect(0,0,196,196);
  });
  const lunar=mesh(disc,basic({map:moonGlow,fog:false,blending:2,depthWrite:false,transparent:true}),12,25,-73);
  lunar.scale.set(33,33,1);lunar.lookAt(0,0,0);
  // Two sets of suspended brass tubes. Each one swings from its own pivot.
  const windBells=new T.InstancedMesh(shaft,lit,14),windPivots=[];
  const lastRing=[-100,-100];
  windBells.frustumCulled=false;windBells.name='Музыка ветра';scene.add(windBells);
  const chime=(index,t)=>{lastRing[index]=t};
  function bells(x,y,z,index){
    peg(x,y,z,.265,.06,wood);peg(x,y-.05,z,.236,.043,brass);
    silk(x,y+.046,z,.289,.076,.287,frost);
    for(let i=0;i<7;i++){
      const a=i/6*tau,X=x+(i===6?0:.18*sin(a)),Z=z+(i===6?0:.18*cos(a));
      const len=i===6?.79:.28+i*.069;
      cable(X,y,Z,X,y-.175,Z,.006,navy);
      windPivots.push([X,y-.175,Z,len,index]);
      windBells.setColorAt(index*7+i,new T.Color(i===6?0xa6371c:i%2?0xffbe5b:0xecaa49));
    }
    orb(x,y-.173,z,.086,0xffe6a1);halo(x,y-.173,z,.97);
  }
  cable(-10.23,2.24,6.6,-9.41,2.56,6.6,.035,navy);
  cable(-10.23,2.56,6.6,-9.37,2.56,6.6,.044,brass);
  cable(-9.52,2.56,6.6,-9.52,2.422,6.6,.01,navy);
  bells(-9.52,2.417,6.6,0);
  cable(0,3.7,-14.4,0,3.142,-14.4,.009,brass);
  bells(0,3.135,-14.4,1);
  function sway(t){
    windPivots.forEach(([x,y,z,h,k],i)=>{
      const dt=t-lastRing[k],ring=dt>=0?Math.exp(-dt*1.52):0;
      const a=reduced?0:.051*sin(t*1.41+k+i*.34)+ring*.34*sin(dt*12.7+i);
      const b=reduced?0:.036*cos(t*1.63+i*.7)+ring*.21*cos(dt*14+i*2);
      const r=i%7===6?.014:.036;
      tmp.rotation.set(a,0,b);tmp.scale.set(r,h,r);
      tmp.position.set(x+sin(b)*h*.5,y-h*.5*cos(a)*cos(b),z-sin(a)*h*.5);
      tmp.updateMatrix();windBells.setMatrixAt(i,tmp.matrix);
    });
    windBells.instanceMatrix.needsUpdate=true;
  }
  // Tea cart beside the entrance. Coordinates are relative to the counter.
  const cartX=-3.3,cartZ=11.46;
  const tea={id:'tea',x:cartX,z:cartZ+1.49,y:1.55,anchor:{x:cartX,z:cartZ},label:'Налить чай',r:1.41};
  spots.push(tea);
  block(cartX,cartZ,1.36,.51);
  pool(cartX,cartZ+.61,3.61,2.81,'#ffb04cb9');
  pool(cartX,cartZ,2.09,1.14,'#291724df');
  // The cart sits between the baseline camera and the left service box.
  // Share the rear glass's visibility so it returns with the garden walk.
  const cartRoot=new T.Group();
  cartRoot.name='Чай с облепихой';court.rear.add(cartRoot);
  function cart(x,z){
    const slat=(u,y,v,w,h,d,c,mat=lit)=>beam(x+u,y,z+v,w,h,d,c,0,mat);
    slat(0,.565,0,2.3,.57,.79,wood);
    for(let i=-9;i<=9;i++)slat(i*.116,.558,.403,.108,.48,.04,i%3?0x8e452c:0x9a5831);
    for(const y of [.29,.796])slat(0,y,.42,2.24,.039,.041,brass);
    for(const s of [-1,1]){
      const X=x+s*.908;
      cable(X,.31,z-.49,X,.31,z+.49,.055,navy);
      for(const v of [-1,1]){
        const Z=z+.485*v;
        add(shaft,lit,navy,X,.31,Z,.309,.099,.309,0,PI/2);
        add(shaft,lit,honey,X,.31,Z+v*.026,.248,.082,.248,0,PI/2);
        add(shaft,lit,wood,X,.31,Z+v*.038,.217,.078,.217,0,PI/2);
        for(let j=0;j<5;j++)add(box,lit,brass,X,.31,Z+v*.081,.412,.021,.022,0,0,j*.63);
        add(shaft,lit,navy,X,.31,Z+v*.095,.068,.07,.068,0,PI/2);
        const top=2.295-v*.32*Math.tan(.24);
        slat(1.09*s,(top+.695)/2,v*.32,.085,top-.695,.083,wood);
        slat(1.09*s,1.0,v*.32,.097,.192,.094,brass);
      }
    }
    slat(0,.87,0,2.52,.092,.988,0x522928);
    slat(0,.914,0,2.51,.02,.976,honey);
    slat(0,1.936,-.3,2.14,.067,.135,wood);
    for(let i=-7;i<=7;i++){
      const u=i*.18,c=i%2?0x972332:0xf0c78e;
      add(box,lit,c,x+u,2.295,z,.18,.083,1.41,0,.24);
      slat(u,2.071,.663,.18,.173,.047,c);
      add(leaf,lit,c,x+u,1.995,z+.662,.101,.092,.033);
      add(leaf,lit,frost,x+u,2.288,z+.52,.205,.072+grain()*.045,.244);
      if(i%2===0){orb(x+u,2.0,z+.704,.033);halo(x+u,2,z+.71,.39)}
    }
    add(box,lit,frost,x,2.371,z,2.73,.071,1.414,0,.24);
    slat(0,2.064,-.25,2.22,.07,.1,cream,emissive);
    for(const u of [-.895,.895]){
      cable(x+u,1.93,z,x+u,2.3,z,.013,brass);
      peg(x+u,1.73,z,.118,.3,0xffdb73,emissive);
      peg(x+u,1.91,z,.145,.061,brass);
      peg(x+u,1.576,z,.145,.04,brass);
      halo(x+u,1.74,z+.11,.98);
    }
    // Turned brass urn, two carved handles, tap, drip tray and porcelain cup.
    const A=z-.097;
    // Lathe sections preserve the lip of the pot and the inset foot of the cup.
    function turned(profile,n,mat,X,Z){
      const verts=[],tri=[],uv=[];
      for(let j=0;j<profile.length;j++){
        const [h,r]=profile[j];
        for(let i=0;i<=n;i++){
          const a=tau*i/n-PI;
          verts.push(r*sin(a),h,r*cos(a));uv.push(i/n,(h-profile[0][0])/.143);
          if(i&&j){const k=j*(n+1)+i;tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
        }
      }
      const geo=new T.BufferGeometry();
      geo.setIndex(tri);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
      return mesh(geo,mat,X,0,Z,0,cartRoot);
    }
    const gold=new T.MeshStandardMaterial({color:0xe7953c,roughness:.27,metalness:.65});
    // A compact analytic environment for the polished brass. Reflect the cold
    // horizon, awning stripe and hanging lamps without a second scene render.
    gold.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 r=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
        float glint=pow(max(0.,dot(r,normalize(vec3(-.84,.29,.45)))),51.)+
          pow(max(0.,dot(r,normalize(vec3(.82,.31,.32)))),50.);
        vec3 sky=mix(vec3(.08,.015,.006),vec3(.71,.347,.079),smoothstep(-.96,-.24,r.y));
        sky=mix(sky,vec3(.043,.023,.021),smoothstep(-.23,-.078,r.y));
        sky+=vec3(.23,.184,.131)*smoothstep(-.08,.04,r.y)*(1.-smoothstep(.20,.41,r.y));
        sky+=vec3(1.,.51,.13)*pow(1.-abs(r.y-.11)*.87,18.)*(.25+.75*pow(abs(sin(r.x*12.)),7.));
        sky+=vec3(.32,.083,.01)*smoothstep(.28,.65,r.y);
        sky+=vec3(1.47,.84,.29)*glint+vec3(.79,.34,.06)*smoothstep(.91,.993,r.y);
        outgoingLight=outgoingLight*.37+sky;
        #include <opaque_fragment>`);
    };
    turned([[.925,.091],[.937,.213],[.946,.223],[.969,.223],[.985,.208],[.986,.183],
      [1.01,.165],[1.019,.155],[1.032,.172],[1.04,.173],[1.047,.149],[1.073,.126],
      [1.125,.114],[1.149,.148],[1.157,.183],[1.168,.185],[1.178,.169],[1.197,.18],
      [1.23,.22],[1.26,.24],[1.29,.251],[1.34,.253],[1.377,.243],[1.407,.228],[1.425,.224],
      [1.437,.25],[1.449,.251],[1.46,.21],[1.477,.19],[1.496,.136],[1.50,.095],
      [1.509,.083],[1.526,.065],[1.543,.059],[1.603,.061],[1.613,.082],[1.623,.083],
      [1.63,.068],[1.63,.05],[1.591,.049]],56,gold,x,A);
    peg(x,1.58,A,.05,.024,0x231017);
    for(let i=0;i<32;i++){
      const a=i/32*tau;
      add(bulb,lit,wood,x+.155*sin(a),1.061,A+.155*cos(a),.011,.023,.011,a);
      add(bulb,lit,cream,x+.246*sin(a),1.435,A+.246*cos(a),.009,.008,.009);
    }
    const table=texture(768,320,(g,w,h)=>{
      g.fillStyle='#ab7749';g.fillRect(0,0,w,h);
      for(let i=0;i<640;i++){
        g.fillStyle=i%2?'#59220e18':'#f9dfae1a';
        g.fillRect(grain()*w-161,grain()*h,grain()*361,grain()*3);
      }
      for(let j=1;j<=4;j++){g.fillStyle='#3d180756';g.fillRect(0,h*j/5,w,2)}
      for(const [u,v,r] of [[0,-.097,.41],[0,.342,.18],[-.69,-.195,.35],[.69,-.195,.35],[-.7,.165,.31],[.7,.165,.31]]){
        const X=w*(.5+u/2.5),Z=h*(.5+v/.978);
        const ao=g.createRadialGradient(X,Z,0,X,Z,r*315);
        ao.addColorStop(0,'#2c100aff');ao.addColorStop(.58,'#3f140896');ao.addColorStop(1,'#24131200');
        g.fillStyle=ao;g.fillRect(0,0,w,h);
      }
    });
    mesh(new T.PlaneGeometry(2.51,.977),basic({map:table}),x,.925,z,0,cartRoot).rotation.x=-PI/2;
    const ring=new T.TorusGeometry(1,.17,7,24);
    for(const s of [-1,1]){
      add(ring,lit,brass,x+s*.288,1.349,A,.083,.079,.082);
      peg(x+s*.367,1.351,A,.019,.167,wood);
      for(const sign of [-1,1])silk(x+s*.367,1.35+.079*sign,A,.021,.018,.021,honey);
      peg(x+s*.153,1.524,A,.012,.087,brass);
      silk(x+s*.153,1.568,A,.027,.02,.027,wood);
      for(let i=0;i<3;i++){
        const X=x+s*(.58+i*.145),Z=z+.165;
        for(const [cy,r,h,col] of [[1.0255,.065,.201,i%2?0xb8322a:cream],[1.141,.071,.036,0xeae6dd],[1.034,.066,.059,i%2?cream:0x733231],[1.157,.055,.014,0xfffcf8],[1.164,.034,.002,0xb38a5e]])peg(X,cy,Z,r,h,col);
        add(bulb,lit,0xffba57,X,1.033,Z+.065,.021,.019,.004);
      }
      slat(.688*s,.9575,-.20,.52,.065,.33,wood);
      for(const j of [0,1])slat(.688*s,1.008+j*.049,-.04,.52,.041,.013,0xb2753c);
      for(const j of [-1,1])slat(.688*s+.239*j,1.016,-.195,.037,.139,.33,wood);
      for(let i=0;i<7;i++){
        const X=x+s*(.541+i%3*.143),Z=z-.128-.117*(i%2),Y=1.062+.094*(i===6?1:0);
        silk(X,Y,Z,.079,.074,.076,i%3?0xff831d:0xf9912a);
        peg(X,Y+.073,Z,.012,.017,0x522f12);
        add(leaf,lit,0x476039,X+.035,Y+.079,Z,.052,.009,.021,grain()*1.21,.13,-.27);
      }
    }
    // A narrow brass spigot with a ring key and a glazed porcelain cup.
    cable(x,1.262,A+.205,x,1.262,z+.342,.019,honey);
    peg(x,1.238,z+.342,.028,.096,copper);
    for(const h of [1.201,1.263,1.286])peg(x,h,z+.342,.034,.009,honey);
    peg(x,1.303,z+.342,.011,.036,brass);
    add(ring,lit,brass,x,1.345,z+.342,.035,.038,.033);
    peg(x,.933,z+.342,.14,.016,brass);
    peg(x,.942,z+.342,.126,.005,0x642621);
    const china=texture(512,128,(g,w,h)=>{
      g.fillStyle='#fff9e2';g.fillRect(0,0,w,h);
      g.fillStyle='#a42b24';g.fillRect(0,28,w,65);
      for(let i=0;i<=14;i++){
        const X=w*i/14;
        g.fillStyle='#ffe3ac';g.save();g.translate(X,60);g.rotate(.7854);
        g.fillRect(-10,-10,20,20);g.fillStyle='#a42b24';g.fillRect(-5,-5,10,10);g.restore();
      }
      for(const j of [18,100,116]){g.fillStyle='#d7953b';g.fillRect(0,j,w,3)}
    });
    turned([[.9445,.049],[.95,.061],[.967,.067],[1.064,.083],[1.083,.085],[1.087,.083],[1.087,.078],[1.082,.076],[.974,.058],[.972,0]],40,new T.MeshStandardMaterial({map:china,roughness:.29}),x,z+.342);
    add(ring,lit,0xffedd2,x+.086,1.018,z+.342,.044,.047,.047);
    const teaMark=texture(512,144,(g,w,h)=>{
      g.fillStyle='#622323';g.fillRect(0,0,w,h);
      g.lineWidth=3;g.strokeStyle='#ffcb74';g.strokeRect(6,6,w-12,h-12);
      g.fillStyle='#ffedc8';g.font='600 64px Onest, sans-serif';g.textAlign='center';
      g.fillText('Чай с облепихой',w/2,93,460);
    });
    mesh(new T.PlaneGeometry(1.16,.326),basic({map:teaMark}),x,.563,z+.425,0,cartRoot);
  }
  const teaJet=mesh(shaft,basic({color:0xf7a63d}),cartX,1.108,cartZ+.338,0,cartRoot);
  teaJet.scale.set(.008,.102,.008);teaJet.visible=false;
  const teaPool=mesh(shaft,basic({color:0xcd5a13}),cartX,1.076,cartZ+.342,0,cartRoot);
  teaPool.name='Чай';teaJet.name='Струя';
  teaPool.scale.set(.078,.006,.078);teaPool.visible=false;
  const steamMap=texture(64,64,g=>{
    const f=g.createRadialGradient(32,32,0,32,32,32);
    f.addColorStop(0,'#ffeddadb');f.addColorStop(.51,'#f9d7c552');f.addColorStop(1,'#c1d6e900');
    g.fillStyle=f;g.fillRect(0,0,64,64);
  });
  const steam=new T.InstancedMesh(disc,basic({map:steamMap,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false}),28);
  steam.frustumCulled=false;steam.name='Пар от самовара';cartRoot.add(steam);
  let fillAt=-50;
  function pour(t){
    if(t-fillAt<3.6)return false;
    fillAt=t;return true;
  }
  function teaTime(t,match){
    const a=t-fillAt;
    teaJet.visible=a>.18&&a<1.54;teaPool.visible=a>.24&&a<6.2;
    const u=min(1,max(0,(a-.24)/1.30)),y=.978+.1*u;
    teaPool.position.y=y;teaPool.scale.set(.059+.016*u,.005,.059+.016*u);
    teaJet.position.y=(1.202+y)*.5;teaJet.scale.y=1.203-y;
    tea.label=a<1.54?'Завариваем чай…':a<3.6?'Согрелась · быстрый шаг':a<6.2?'Ещё чашку':'Налить чай';
    steam.visible=!match;
    if(match)return;
    const rows=teaPool.visible?2:1;
    steam.count=rows*14;
    for(let i=0;i<steam.count;i++){
      const cup=i>=14,q=(i/14+(reduced?0:t*(cup?.54:.465)))%1;
      const n=(cup?.05:.087)+q*(cup?.117:.29);
      tmp.position.set(cartX+sin(q*6+t*(reduced?0:1.42))*(.012+q*.067)-q*q*.09,
        (cup?1.088:1.65)+q*(cup?.35:.51),cartZ+(cup?.347:-.097)+.024*cos(i));
      tmp.rotation.set(0,i%2?-.61:.54,0);
      tmp.scale.set(n*(1-q*.44),n,1);
      tmp.updateMatrix();steam.setMatrixAt(i,tmp.matrix);
    }
    steam.instanceMatrix.needsUpdate=true;
  }
  for(let i=0,n=padelOnly?32000:81000;i<n;i++){
    const x=rand()*48-24,z=rand()*48-24;
    ink.fillStyle=i%2?'#f7fdff32':'#1b376318';
    ink.fillRect(x,z,.028+rand()*.046,.036+rand()*.045);
  }
  // Many lights and boughs share a draw call across the entire garden. Filter
  // their instances in small cells, preserving the original transparent order.
  const dense=[],clip=new T.Frustum(),vp=new T.Matrix4();
  function partition(chunk,items){
    const cells=new Map(),{geometry,instanceMatrix:m,instanceColor:c}=chunk;
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    const box=geometry.boundingBox.clone();
    items.forEach(([matrix],i)=>{
      const e=matrix.elements,key=Math.floor(e[12]/3)+64*Math.floor(e[14]/3);
      if(!cells.has(key))cells.set(key,{bounds:box.clone().makeEmpty(),ids:[]});
      const cell=cells.get(key);
      cell.bounds.union(box.copy(geometry.boundingBox).applyMatrix4(matrix));
      cell.ids.push(i);
    });
    const blocks=[];
    for(const cell of cells.values()){
      const mat=new Float32Array(cell.ids.length*16),col=new Float32Array(cell.ids.length*3);
      cell.ids.forEach((id,i)=>{
        mat.set(m.array.subarray(id*16,id*16+16),i*16);
        col.set(c.array.subarray(id*3,id*3+3),i*3);
      });
      blocks.push({bounds:cell.bounds,mat,col});
    }
    chunk.frustumCulled=false;
    dense.push({chunk,blocks});
  }
  scene.onBeforeRender=(_,world,camera)=>{
    clip.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const {chunk,blocks} of dense){
      let changed=false;
      for(const b of blocks){
        const visible=clip.intersectsBox(b.bounds);
        if(visible!==b.visible){b.visible=visible;changed=true}
      }
      if(!changed)continue;
      const {instanceMatrix:m,instanceColor:c}=chunk;
      let count=0;
      for(const b of blocks)if(b.visible){
        m.array.set(b.mat,count*16);c.array.set(b.col,count*3);
        count+=b.col.length/3;
      }
      chunk.visible=count>0;chunk.count=count;
      m.needsUpdate=c.needsUpdate=true;
    }
  };
  function flush(parent){
    for(const [geo,materials] of batches)for(const [mat,items] of materials){
      const chunk=new T.InstancedMesh(geo,mat,items.length);
      items.forEach(([matrix,color],i)=>{chunk.setMatrixAt(i,matrix);chunk.setColorAt(i,new T.Color(color))});
      if(parent===scene&&!mat.transparent&&items.length*(geo.index||geo.attributes.position).count>30000)partition(chunk,items);
      parent.add(chunk);
    }
    batches.clear();
  }
  flush(scene);
  if(!padelOnly){cart(cartX,cartZ);flush(cartRoot)}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flakes=new T.InstancedMesh(bulb,basic({color:0xdae6fa,transparent:true,opacity:.8,depthWrite:false}),reduced?150:740);
  scene.add(flakes);
  // Keep the sightline between the match camera and the ball clear. The
  // same flakes continue to fall in the garden when the near glass is hidden.
  const snow=Array.from({length:flakes.count},()=>[rand()*40-20,rand()*13,rand()*40-20,rand()*.018+.008]);
  // Snow stays in the split hooves for the first few steps back on paving.
  // Never repaint or upload the 2048px ground texture as the player walks.
  const pad=texture(96,112,(g,w,h)=>{
    for(const s of [-1,1]){
      g.save();g.translate(w/2+s*16,h/2);g.rotate(s*.17);
      const dip=g.createLinearGradient(-14,-22,14,26);
      dip.addColorStop(0,'#2d486da9');dip.addColorStop(.71,'#6382a8c9');dip.addColorStop(1,'#c7e1fb');
      g.beginPath();g.moveTo(-2,-39);g.bezierCurveTo(-15,-29,-18,10,-10,24);g.bezierCurveTo(-4,33,12,30,13,16);
      g.bezierCurveTo(16,-9,10,-32,-2,-39);
      g.strokeStyle='#e6f4ff96';g.lineWidth=5;g.stroke();g.fillStyle=dip;g.fill();
      g.restore();
    }
  });
  const steps=new T.InstancedMesh(disc,basic({map:pad,transparent:true,depthWrite:false}),120);
  steps.name='Следы Искры';steps.frustumCulled=false;steps.count=0;scene.add(steps);
  const hooves=Array.from({length:4},()=>({x:0,z:0,carry:0}));
  let written=0;
  function paved(x,z){
    return Math.abs(x)<9.55&&Math.abs(z-13.2)<1.75||
      Math.abs(x)<9.15&&Math.abs(z+12.1)<1.4||
      Math.abs(Math.abs(x)-7.9)<1.725&&z>-13.3&&z<15.3||
      Math.abs(x)>5&&Math.abs(z-2.25)<1.37||
      Math.abs(x+7.9)<1.73&&z>14.78||Math.abs(x)<1.6&&z< -13.3;
  }
  function step(pos,i,heading,moved){
    if(!moved)return;
    const foot=hooves[i],{x,z}=pos;
    if(hypot(x-foot.x,z-foot.z)<.62)return;
    foot.x=x;foot.z=z;
    const paving=paved(x,z);
    if(!paving)foot.carry=3;
    else if(foot.carry)foot.carry--;
    else return;
    const k=paving?.55+.105*foot.carry:1;
    tmp.position.set(x,.012,z);tmp.rotation.set(-PI/2,-heading,0,'YXZ');
    tmp.scale.set(.186*k,.255*k,1);tmp.updateMatrix();
    steps.setMatrixAt(written++%120,tmp.matrix);steps.count=min(120,written);steps.instanceMatrix.needsUpdate=true;
  }

  // A Eurasian bullfinch at the first path light. Positive Z is its beak.
  const finch=new T.Group(),breast=new T.Group(),face=new T.Group();
  scene.add(finch);finch.add(breast);breast.add(face);finch.name='Снегирь';
  breast.position.y=.118;face.position.set(0,.067,.067);
  const black=0x141724,vermillion=0xff5338,ash=0x78859b,down=0xe4e4eb;
  const plumage=new Map(),wings=[],blink=[];
  const shape=new T.SphereGeometry(1,28,21);
  const feathers=texture(384,192,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#fff');grad.addColorStop(.6,'#eeeaf6');grad.addColorStop(1,'#b4b1cf');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<6800;i++){
      const x=rand()*w,y=rand()*h;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.9,y+3,x,y+rand()*6+2.6);
      c.strokeStyle=i%2?'#ffffff52':'#42232a1f';c.lineWidth=.4+rand()*.63;c.stroke();
    }
  });
  function plume(parent,c,x,y,z,w,h,d,pitch=0){
    if(!plumage.has(c)){
      const feather=[vermillion,ash,black,down].includes(c);
      plumage.set(c,new T.MeshStandardMaterial({color:c,roughness:c===0x040411?.19:.84,map:feather?feathers:null}));
    }
    const m=new T.Mesh(shape,plumage.get(c));
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.x=pitch;parent.add(m);return m;
  }
  finch.scale.setScalar(.87);
  plume(breast,ash,0,.009,-.024,.084,.085,.131,-.19);
  plume(breast,down,0,-.021,-.054,.073,.062,.105,-.18);
  plume(breast,vermillion,0,-.008,.025,.083,.086,.093,-.31);
  plume(breast,black,0,.012,-.151,.047,.015,.1,-.125);
  plume(breast,down,0,.064,-.094,.052,.016,.045,-.06);
  plume(face,vermillion,0,-.011,0,.068,.054,.064);
  plume(face,black,0,.013,.008,.066,.056,.066);
  plume(face,black,0,-.013,.064,.03,.021,.033,.24);
  const beak=plume(face,0x353544,0,-.029,.063,.024,.009,.029);
  for(const s of [-1,1]){
    const eye=new T.Group();face.add(eye);eye.position.set(s*.052,.009,.046);blink.push(eye);
    plume(eye,0x68544d,0,0,0,.014,.014,.014);
    plume(eye,0x040411,s*.002,0,.002,.013,.013,.013);
    plume(eye,0xeaf6ff,s*.009,.005,.009,.003,.003,.003);
    for(let i=0;i<5;i++){
      const d=i*.006;
      plume(face,0x222433,s*(.045-d),.017+d,.026+d*.56,.009,.013,.024,-.53);
    }
    plume(face,0xea5138,s*.052,-.026,.032,.01,.012,.022,.49);
    for(const dir of [-1,1]){
      const claw=plume(finch,0x373344,s*.025+.006*dir,-.001,.023,.003,.012,.004,.14);
      claw.rotation.z=.24*dir;
    }
    plume(finch,0x594343,.026*s,.005,-.009,.005,.01,.015,-.37);
    plume(finch,0x594343,.026*s,.031,0,.006,.029,.006,-.25);
    for(const a of [-1,1])plume(finch,black,.026*s+.004*a,.007,.008,.004,.005,.021).rotation.y=.26*a;
    const wing=new T.Group();breast.add(wing);wings.push([wing,s]);wing.position.set(.063*s,.036,.009);
    plume(wing,black,.009*s,-.013,-.064,.023,.049,.112,-.11);
    for(let i=0;i<5;i++)plume(wing,0x242b3d,.011*s,i*.011-.039,-.085-i*.006,.011,.014,.071+i*.004);
    plume(wing,ash,.023*s,-.008,-.021,.014,.04,.055);
    plume(wing,down,.029*s,-.012,-.064,.009,.034,.01,.46);
  }
  const lampTop=new T.Vector3(-5.72,1.076,12.4),hornTip=new T.Vector3(),start=new T.Vector3();
  finch.position.copy(lampTop);
  let pose='light',since=0,rest=0;
  const awaitingFinch=t=>pose==='coming'||pose==='horn'||t-rest>1.2;
  function visit(t,goat,moved,walk,photo){
    const p=goat.position,h=goat.userData.head;
    // The local anchor follows the curved horn through idle head turns.
    h.localToWorld(hornTip.set(.235,.618,-.272));
    const still=photo||(walk&&p.x< -6.5&&p.x> -9.25&&p.z>=11.4&&p.z<15.6&&moved<.0001);
    function depart(key){start.copy(finch.position);pose=key;since=t}
    if(!still){
      rest=t;
      if(pose==='coming'||pose==='horn')depart('back');
    }else if(pose==='light'&&t-rest>=2.6)depart('coming');
    const flying=pose==='coming'||pose==='back';
    let lift=0;
    if(flying){
      const u=reduced?1:min(1,(t-since)/1.52),f=u*u*(3-2*u);
      const end=pose==='back'?lampTop:hornTip;
      lift=sin(PI*u);
      finch.position.lerpVectors(start,end,f);
      finch.position.y+=lift*(.91+.17*(1-u));
      finch.position.z-=lift*.64;
      finch.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);
      if(u===1){pose=pose==='coming'?'horn':'light';since=t}
    }
    if(pose==='horn'){
      finch.position.copy(hornTip);finch.rotation.y=goat.rotation.y+1.39+h.rotation.y;
    }else if(pose==='light')finch.rotation.y=-.84;
    const s=reduced?0:t;
    const beat=sin(s*35);
    for(const [w,side] of wings){
      w.rotation.order='ZYX';
      w.rotation.y=-side*(.041+1.12*lift);
      w.rotation.z=side*lift*(.19+1.05*beat);
    }
    breast.rotation.x=.021*sin(s*4.4)+.14*lift;
    breast.scale.x=1+.016*sin(s*4.4);
    face.rotation.y=.27*sin(s*2.39)+.13*sin(s*3.13);
    face.rotation.z=.14*sin(s*3.2);
    face.rotation.x=.06+.155*sin(s*2.1);
    for(const eye of blink)eye.scale.y=1-.93*max(0,1-Math.abs(s%3.76-2.41)*12);
    beak.rotation.x=sin(s*1.83)>.81?.26*max(0,sin(s*22)):0;
    return pose==='horn';
  }
  const sun={id:'sun',label:'Завести планеты',x:0,z:cz+.43,y:2.2,r:1.55,anchor:{x:0,z:cz-2.03}};
  spots.push(sun);
  let lastMatch,spinAt=-100;
  function windUp(t){
    if(t-spinAt<5)return false;
    spinAt=t;
    return true;
  }
  function tick(t){
    entrance.rotation.y=reduced?.55:t*.18;
    const match=!court.rear.visible?'court':rink.active?'rink':'';
    teaTime(t,match);
    const u=min(1,(t-spinAt)/5);
    sun.label=u<1?'Музыка сфер':'Завести планеты';
    lamp.intensity=17+(reduced?(u<1?8:0):13*sin(PI*u)**2);
    if(!reduced)animateOrrery(u===1?0:tau*u*u*(3-2*u));
    if(reduced&&match===lastMatch)return;
    sway(t);
    lastMatch=match;
    let visible=0;
    for(let i=0;i<snow.length;i++){
      const [x,y,z,r]=snow[i];
      if(match==='court'&&z>-10&&Math.abs(x)<6 || rink.active&&z>rz-8&&Math.abs(x-rx)<3.7)continue;
      tmp.rotation.set(0,0,0);tmp.scale.setScalar(r);
      const X=x+sin(i+t*.53)*.48,Y=(y+13-(t*(.33+r*24))%13)%13,Z=z+.33*sin(t*.4+i*4);
      if(Math.abs(X)<6&&Math.abs(Z-cz)<2.33&&Y<3.72+3.1*Math.sqrt(1-(X/6)**2))continue;
      tmp.position.set(X,Y,Z);
      tmp.updateMatrix();flakes.setMatrixAt(visible++,tmp.matrix);
    }
    flakes.count=visible;flakes.instanceMatrix.needsUpdate=true;
  }
  return {court,rink,spots,walls,spawn:[-8,14.55,.14],bounds:[-19,19,-18.7,19.48],tick,step,paved,visit,finch,awaitingFinch,chime,pour,windUp};
};
