/* Sauna interior, in metres. The bench and actors share the same world coordinates. */
window.iskraSauna=function(T,scene){
  'use strict';
  const pi=Math.PI,sin=Math.sin,cos=Math.cos;
  let seed=9034;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const tint=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
  const solid=(roughness,metalness=0)=>new T.MeshStandardMaterial({roughness,metalness});
  const matte=solid(.84),metal=solid(.31,.44),dark=0x291e23,gold=0xe7ae71;
  const light=tint(0xffefbf),black=tint(0x190f18);
  const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,28);
  const plane=new T.PlaneGeometry(1,1),ball=new T.SphereGeometry(1,10,7);
  const dummy=new T.Object3D(),batches=new Map();
  function add(shape,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    const key=shape.uuid+mat.uuid;
    if(!batches.has(key))batches.set(key,{shape,mat,items:[]});
    batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)]);
  }
  const box=(...args)=>add(cube,...args);
  const disk=(mat,color,x,y,z,r,h,rx=0)=>add(cyl,mat,color,x,y,z,r,h,r,rx);
  const surface=(mat,x,y,z,w,h,rx=0,ry=0)=>add(plane,mat,0xffffff,x,y,z,w,h,1,rx,ry);
  function mesh(parent,shape,mat,x=0,y=0,z=0){
    const object=new T.Mesh(shape,mat);
    object.position.set(x,y,z);parent.add(object);return object;
  }
  function map(w,h,draw){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
  }
  function gradient(c,w,h,stops){
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [a,t] of stops)grad.addColorStop(a,t);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
  }
  function haze(c,x,y,rx,ry,color){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  const soft=new T.MeshBasicMaterial({
    map:map(128,128,c=>haze(c,64,64,64,64,'#ffffff')),
    transparent:true,depthWrite:false
  });
  const shadow=(x,y,z,w,d)=>add(plane,soft,0x211019,x,y,z,w,d,1,-pi/2);
  // Pine for the lamps and ladle grip.
  const pine=new T.MeshStandardMaterial({roughness:.65,map:map(1024,96,(c,w,h)=>{
    c.fillStyle='#ffe8c9';c.fillRect(0,0,w,h);
    for(let i=0;i<940;i++){
      const y=rand()*h,x=rand()*w-280,span=rand()*460;
      c.beginPath();c.moveTo(x,y);
      const bend=rand()*7-3;
      c.bezierCurveTo(x+span*.43,y+bend,x+span*.68,y-bend,x+span,y+.4);
      c.strokeStyle=i%4?'#6a321418':'#fffbdd56';c.lineWidth=.25+rand()**4*2.7;c.stroke();
    }
    for(const [x,y] of [[253,24],[739,68]]){
      for(let j=1;j<=7;j++){
        c.beginPath();c.ellipse(x,y,5+j*j*1.1,1+j,0,0,pi*2);
        c.strokeStyle='#642a1733';c.stroke();
      }
      haze(c,x,y,15,4,'#632621cc');
    }
    gradient(c,w,h,[[0,'#2b0d0a99'],[.027,'#fffadaec'],[.06,'#ffeaba08'],[.88,'#68281900'],[.975,'#3b151290'],[1,'#240808ea']]);
  })});
  // Rounded cladding. Project the texture along each plank's local grain,
  // including upturned board edges. Light from the reveal fades out on the wood.
  const planks=new T.RoundedBoxGeometry(1,1,1,1,.053);
  const wood=map(2048,320,(g,w,h)=>{
    const data=g.createImageData(w,h),pixels=data.data;
    const rings=Array.from({length:11},()=>[rand()*w,rand()*h,rand()*8+2]);
    for(let i=0;i<w;i++){
      const drift=4.5*sin(i*.014)+6.5*cos(i*.0068);
      for(let j=0;j<h;j++){
        let y=j+drift+4*sin(j*.056+sin(i*.007)),knot=0;
        for(const [x0,y0,r] of rings){
          const dy=(j-y0)/r;
          if(Math.abs(dy)>4.4)continue;
          const dx=(i-x0)/(r*3.3),r2=dx*dx+dy*dy;
          if(r2>22)continue;
          y+=8*dy*Math.exp(-r2*.32);
          knot+=Math.exp(-r2*.92)*(75+12*cos(15*r2));
        }
        const k=(j*w+i)*4;
        const q=214+14*sin(.24*y)+10*sin(y*1.72)+13*cos(y*.086)
          +12*sin(y*.94+.8*cos(y*1.4))+10*sin(3.9*y+i*.031)+21*(rand()-.5)-knot;
        pixels[k]=q+19; pixels[k+1]=q+4;pixels[k+2]=q;pixels[k+3]=255;
      }
    }
    g.putImageData(data,0,0);
    for(let i=0;i<3200;i++){
      const x=rand()*w,y=rand()*h,span=rand()**2*170;
      g.strokeStyle=i%3?'#5c322136':'#ffeeb963';g.lineWidth=.25+rand();
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+span*.43,y+rand()*2,x+span,y+.45);g.stroke();
    }
  });
  const cladding=new T.ShaderMaterial({
    uniforms:{grain:{value:wood}},
    vertexShader:`
      varying vec3 pos,N,col,local;
      varying vec2 g;
      void main(){
        vec4 P=instanceMatrix*vec4(position,1.);
        pos=P.xyz;local=position;
        N=mat3(normalize(instanceMatrix[0].xyz),normalize(instanceMatrix[1].xyz),normalize(instanceMatrix[2].xyz))*normal;
        vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        float r=fract(77.21*instanceMatrix[3].y+43.131*instanceMatrix[3].z+6.6*instanceMatrix[3].x);
        col=instanceColor;
        g=vec2(.5+(position.x*span.x)/9.+.075*(r-.5),
               .24+.52*r+(position.y*span.y+position.z*span.z)*.92);
        gl_Position=projectionMatrix*viewMatrix*P;
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      varying vec3 pos,N,col,local;
      varying vec2 g;
      float falloff(vec2 d){return 1./(1.+dot(d,d));}
      void main(){
        vec3 n=normalize(N),v=normalize(cameraPosition-pos);
        float seam=smoothstep(.375,.495,min(abs(local.y),abs(local.z)));
        float lamp=falloff((pos.xy-vec2(1.63,1.42))*vec2(3.6,2.4))
          +falloff((pos.xy-vec2(-2.53,1.42))*vec2(3.6,2.4));
        float side=smoothstep(.04,.82,dot(n,normalize(vec3(.84,.72,.44))));
        float pan=falloff((pos.xy-vec2(-1.25,1.38))*vec2(.68,1.15));
        float key=.5+.4*side+.24*n.y;
        vec3 radiance=vec3(1.,.79,.65)*key+vec3(.12,.28,.66)*pan;
        radiance+=vec3(2.42,1.19,.47)*lamp;
        float slot=smoothstep(.9,1.,pos.y)*exp(-10.*abs(pos.y-1.));
        float toe=exp(-12.*abs(pos.y-.37));
        radiance+=vec3(2.,1.05,.44)*(slot+toe);
        float seat=smoothstep(.39,.61,pos.y);
        float shade=1.-.53*falloff((pos.xy-vec2(.0,.92))*vec2(2.4,1.8))-.35*falloff((pos.xy-vec2(.98,.82))*vec2(1.65,2.9));
        float occlusion=shade*(.46+.54*seat)*(1.-seam*.62);
        if(pos.z<-.4){
          radiance*=1.-.52*falloff((pos.xy-vec2(.01,.81))*vec2(2.5,2.1));
          radiance*=1.-.48*falloff((pos.xy-vec2(1.02,.81))*vec2(2.1,2.4));
          radiance*=1.-.5*falloff((pos.xy-vec2(.53,1.52))*vec2(6.7));
        }
        if(pos.y<.56){
          radiance*=1.-.69*falloff((pos.xz-vec2(-1.04,.04))*vec2(3.9,3.8));
          radiance*=1.-.56*falloff((pos.xz-vec2(-.57,.23))*vec2(10.));
          radiance*=1.-.46*falloff((pos.xz-vec2(1.73,.02))*vec2(2.3,4.6));
          radiance*=1.-.51*falloff((pos.xz-vec2(.03,.07))*vec2(2.4,2.9));
        }
        occlusion*=.65+.35*smoothstep(.0,.3,abs(pos.y-.52)+abs(pos.z+.555));
        if(pos.y<.03){
          occlusion*=1.-.86*falloff((pos.xz-vec2(-1.05,.55))*vec2(2.8));
          occlusion*=1.-.67*falloff((pos.xz-vec2(.03,.48))*vec2(2.8,2.7));
          radiance*=.56;
          radiance+=vec3(1.82,.79,.24)*exp(-4.3*abs(pos.z-.245));
        }
        float gloss=pow(1.-clamp(dot(v,n),0.,1.),3.)*(1.-seam);
        vec3 c=col*texture2D(grain,g).rgb*radiance*occlusion;
        c+=vec3(.58,.42,.29)*gloss*(.139+.33*lamp);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const timber=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(planks,cladding,m,x,y,z,w,h,d,rx,ry,rz+(rand()>.5?pi:0));
  const slat=(color,y,z,h,d)=>timber(color,0,y,z,5.6,h,d);
  const cedar=()=>[0xc28b6c,0xcc9468,0xc99271,0xe2a87b,0xb87f63][Math.floor(rand()*5)];
  const ash=()=>[0xe9b789,0xf6c999,0xdbab81,0xfbd1a8][Math.floor(rand()*4)];
  scene.background=new T.Color(0x1d1018);
  scene.add(new T.HemisphereLight(0xffeadf,0xc77757,.64));
  const key=new T.DirectionalLight(0xffebcf,1.61);
  key.position.set(1.7,1.61,1.32);scene.add(key);
  const edge=new T.DirectionalLight(0xb4d5ff,1.36);
  edge.position.set(-1.71,1.43,-1.45);scene.add(edge);
  function point(color,x,y,z,power,distance){
    const l=new T.PointLight(color,power,distance,1.6);
    l.position.set(x,y,z);scene.add(l);return l;
  }
  point(0xffac5b,1.57,1.6,-.33,1.1,2.4);
  point(0xb9d7ff,-.86,1.6,-.51,1.24,2.3);
  const stoveLight=point(0xff772f,-1.05,.94,.55,.44,1.9);
  // Cut a real opening through the back wall. The night skyline is visible
  // through the gap between the cedar sill and the top rail.
  for(const [x,y,w,h] of [[0,.518,5.6,1.035],[0,2.41,5.6,.781],[-2.56,1.53,.48,1],[1.22,1.53,3.16,1]])
    box(black,0xffffff,x,y,-.767,w,h,.082);
  for(let n=0;n<18;n++){
    const y=.08+n*.158;
    if(n>=6&&n<=12){
      timber(cedar(),-2.56,y,-.723,.48,.156,.046);
      timber(cedar(),1.22,y,-.723,3.16,.156,.046);
    }else slat(cedar(),y,-.723,.156,.046);
    for(const side of [-1,1])timber(cedar(),side*2.8,y,1.6,4.62,.156,.06,0,pi/2);
  }
  for(let n=0;n<30;n++){
    const z=-.62+n*.164;
    slat(0xa37056,-.025,z,.05,.16);
    slat(0x92573e,2.8,z,.05,.16);
  }
  // Slim raised battens diffuse the light and break up the wall behind the bench.
  box(matte,0x522f24,1.225,1.911,-.693,3.12,1.76,.013);
  for(let n=0;n<28;n++){
    const x=-.273+n*.109;
    timber(n%3?0xb37e57:0xab714f,x,1.918,-.684,1.78,.091,.044,0,0,pi/2);
  }
  box(matte,dark,0,.24,-.22,5.55,.47,.77);
  for(let i=0;i<8;i++)slat(ash(),.489,-.52+i*.108,.062,.105);
  slat(ash(),.455,.266,.119,.052);
  for(let i=0;i<3;i++)slat(0x875745,.08+.103*i,.184,.096,.064);
  box(light,0xffffff,0,.386,.244,5.55,.014,.026);
  for(let i=0;i<4;i++)slat(ash(),.59+i*.119,-.562,.114,.05);
  for(let x=-2.4;x<2.6;x+=.8){
    timber(cedar(),x,.75,-.644,.084,.453,.118);
    for(let i=0;i<4;i++)disk(matte,0x956746,x,.59+i*.119,-.536,.007,.004,pi/2);
  }
  box(light,0xffffff,0,.991,-.588,5.55,.012,.02);
  const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:map(4,128,(c,w,h)=>{
    gradient(c,w,h,[[0,'#ffdea0ea'],[.15,'#ff9b37a0'],[.48,'#ed5a1449'],[1,'#f4730700']]);
  })});
  surface(wash,0,.267,.218,5.55,.24);
  add(plane,wash,0xffffff,0,1.11,-.665,5.55,.24,1,0,0,pi);
  surface(wash,0,.002,.344,5.55,.34,-pi/2);
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:map(4,64,(c,w,h)=>{
    gradient(c,w,h,[[0,'#1c0814c2'],[.46,'#28102245'],[1,'#23142700']]);
  })});
  surface(shade,0,.524,-.418,5.55,.241,-pi/2);
  surface(shade,0,2.574,-.695,5.55,.414);
  surface(shade,0,.004,.367,5.55,.309,-pi/2);
  for(const x of [-2.782,2.782])add(plane,shade,0xffffff,x,1.395,-.694,2.8,.688,1,0,0,x<0?pi/2:-pi/2);
  // Three planes of city blocks and a lantern spire across the river.
  const skyline=new T.MeshBasicMaterial({map:map(1280,640,(c,w,h)=>{
    gradient(c,w,h,[[0,'#0b132d'],[.47,'#24416b'],[.78,'#ae7083'],[1,'#eec8b6']]);
    haze(c,751,230,231,211,'#7ecaff94');
    for(let i=0;i<470;i++){
      const x=rand()*w,y=rand()*400;
      c.fillStyle='#fffbec96';c.fillRect(x,y,1.52,1.5);
    }
    c.fillStyle='#fff9e6';c.beginPath();c.arc(751,230,25,0,pi*2);c.fill();
    haze(c,750,229,52,52,'#f8f6df61');
  })});
  surface(skyline,-5.75,2.38,-20,13.2,6.6);
  const city=tint(0xffffff);
  for(let n=0;n<3;n++){
    const z=-15+n*3.1;
    for(let x=-10;x<1;){
      const w=.33+rand()*.84,height=.22+(rand()**2+.09)*(1.4-n*.45);
      const depth=.35+rand()*.56;
      const col=[0x35395e,0x25294c,0x14182f][n];
      box(city,col,x,.36+height*.5,z,w,height,depth);
      box(city,0x7289a0,x,.37+height,z,w,.028,depth);
      box(city,col,x,.44+height,z,w*.54,.131,depth*.69);
      for(let xx=-w*.42;xx<w*.43;xx+=.098){
        for(let y=.46;y<height+.28;y+=.115)if(rand()>.59)
          box(city,rand()>.42?0xf3b568:0x8094c8,x+xx,y,z+depth*.5+.005,.042,.05,.008);
      }
      x+=w+.108;
    }
  }
  const towerX=-2.045;
  for(let i=0;i<33;i++){
    const k=i/33,w=.57*(1-k**2),x=towerX+.173*k;
    box(city,0x152648,x,.524+i*.071,-8.6,w,.073,w,0,k*1.22);
    box(city,0x718ebe,x,.555+i*.071,-8.6,w+.012,.012,w+.012,0,k*1.22);
    box(city,0x94c4ee,x+w*.52*sin(1.22*k),.524+i*.071,-8.6+w*.52*cos(1.22*k),.019,.09,.028);
  }
  add(ball,city,0xff715d,towerX+.173,2.865,-8.6,.024,.024,.024);
  add(plane,soft,0xff5436,towerX+.173,2.86,-8.55,.238,.238,1);
  const river=new T.MeshBasicMaterial({map:map(1024,256,(c,w,h)=>{
    gradient(c,w,h,[[0,'#334664'],[1,'#172541']]);
    for(let i=0;i<4600;i++){
      const x=rand()*w,y=rand()*h;
      c.fillStyle=rand()>.7?'#99cbff60':'#121b3b73';
      c.fillRect(x,y,2+rand()*12,1+rand()*2);
    }
    for(let i=0;i<31;i++){
      const x=rand()*w;
      c.fillStyle=rand()>.55?'#ffbf6bab':'#bad5ff99';
      for(let j=0;j<28;j++)c.fillRect(x+rand()*14,rand()**2*179,3+rand()*7,1+rand()*2);
    }
  })});
  surface(river,-3,.398,-6,9,6.2,-pi/2);
  box(city,0x1e2947,-4,.521,-8,10,.262,.1);
  for(let x=-7.45;x<0;x+=.29){
    box(city,0x172648,x,.659,-7.95,.016,.32,.02);
    add(ball,city,0xffecb2,x,.823,-7.95,.021,.022,.021);
    add(plane,soft,0xffab54,x,.826,-7.93,.19,.19,1);
  }
  // Condensation catches light along the cold edges of the glass.
  const glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:map(1024,512,(c,w,h)=>{
    gradient(c,w,h,[[0,'#0c1323d9'],[.19,'#637ba027'],[.7,'#6fa4ee08'],[1,'#bfc9ee8e']]);
    for(const x of [0,w])haze(c,x,260,90,610,'#a5cbfb96');
    for(let i=0;i<3500;i++){
      const x=rand()*w,y=rand()*h;
      const edge=Math.max(Math.abs(x-w*.5)/w,Math.abs(y-h*.5)/h);
      if(edge<.4&&rand()<.84)continue;
      const r=rand()**7*2.7+.3;
      c.beginPath();c.ellipse(x,y,r,1.17*r,0,0,pi*2);c.fillStyle='#07152369';c.fill();
      c.beginPath();c.ellipse(x-.3,y+r*.48,r*.78,r*.4,0,0,pi*2);c.fillStyle='#ecf7ff94';c.fill();
    }
    haze(c,980,274,59,311,'#ffb3784c');
  })});
  surface(glass,-1.34,1.532,-.68,1.95,1.0);
  const snow=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:soft.map,transparent:true,opacity:.75,depthWrite:false}),118);
  snow.frustumCulled=false;scene.add(snow);
  const flakes=Array.from({length:snow.count},()=>[rand()*4-4,rand(),-1.11-rand()*3,.013+rand()*.018]);
  function drift(t){
    flakes.forEach(([x,y,z,s],i)=>{
      const height=(y+t*(.128+3*s))%1;
      dummy.position.set(x+.26*cos(t*.89+i),2.98-2.6*height,z);
      dummy.rotation.set(0,0,0);dummy.scale.set(s,s,1);
      dummy.updateMatrix();snow.setMatrixAt(i,dummy.matrix);
    });
    snow.instanceMatrix.needsUpdate=true;
  }
  for(const x of [-2.32,-.36])timber(0xd19667,x,1.532,-.642,1.12,.071,.104,0,0,pi/2);
  for(const y of [1.035,2.025])timber(ash(),-1.34,y,-.639,1.92,.072,.126);
  for(const x of [-2.26,-1.48,-.42])box(metal,dark,x,1.531,-.661,.024,.944,.04);
  for(const y of [1.079,1.982])box(metal,dark,-1.34,y,-.663,1.864,.022,.04);
  // A timber cage around the frosted wall light.
  for(const x of [1.63,-2.53]){
    add(plane,soft,0xff9836,x,1.415,-.666,.99,1.43,1);
    disk(matte,dark,x,1.405,-.62,.105,.52);
    disk(light,0xffffff,x,1.405,-.593,.1,.494);
    for(let j=0;j<10;j++)disk(pine,cedar(),x,1.153+j*.056,-.59,.131,.028);
    for(const dx of [-.095,.095])box(pine,ash(),x+dx,1.405,-.526,.018,.5,.027);
  }
  const gauge=new T.MeshBasicMaterial({map:map(256,256,(c,w,h)=>{
    c.fillStyle='#ffe2a8';c.fillRect(0,0,w,h);c.translate(128,128);c.rotate(-pi/2);
    c.font='600 17px sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<31;i++){
      const a=pi*(.75+1.5*i/30),r=i%5?103:92;
      c.fillStyle=c.strokeStyle=i<20?'#653024':'#bb241d';c.lineWidth=i%5?2.5:5;
      c.beginPath();c.moveTo(r*cos(a),r*sin(a));c.lineTo(114*cos(a),114*sin(a));c.stroke();
      if(!(i%5))c.fillText(String(i*4),72*cos(a),72*sin(a));
    }
    c.fillStyle='#482525';c.font='bold 24px sans-serif';c.fillText('°C',0,62);
    c.strokeStyle='#a42621';c.lineWidth=7;c.beginPath();c.moveTo(-15,14);c.lineTo(71,-66);c.stroke();
    c.beginPath();c.arc(0,0,10,0,2*pi);c.fill();
  })});
  const gx=.477,gy=1.545;
  disk(matte,dark,gx,gy,-.668,.144,.069,pi/2);
  disk(metal,gold,gx,gy,-.636,.131,.04,pi/2);
  disk(gauge,0xffffff,gx,gy,-.613,.116,.01,pi/2);
  disk(metal,0xa55239,gx,gy,-.604,.01,.01,pi/2);
  // Coopered birch bucket with metal hoops, a wire handle and a leafy whisk.
  const bx=-1.022,bz=.10;
  const hoop=new T.TorusGeometry(1,.028,5,32),handle=new T.TorusGeometry(.181,.008,6,26,pi);
  shadow(bx,.522,bz,.67,.59);
  disk(matte,dark,bx,.678,bz,.156,.31);
  disk(metal,0x82a1af,bx,.837,bz,.154,.006);
  for(let i=0;i<20;i++){
    const a=pi*.1*i;
    timber(cedar(),bx+.157*sin(a),.681,bz+.157*cos(a),.322,.049,.018,.079,a,pi/2);
  }
  for(const [y,r] of [[.577,.161],[.786,.178]])disk(metal,0xbd9070,bx,y,bz,r,.027);
  add(handle,metal,0xc19666,bx,.77,bz,1,1,1);
  add(hoop,metal,gold,bx,.842,bz,.167,.167,.167,pi/2);
  for(let i=0;i<10;i++){
    const a=rand()*.65-.11;
    add(cyl,matte,0x876b37,bx-.056,.993,bz-.084,.006,.42,.006,-.34,0,a);
    for(let j=0;j<7;j++){
      const y=j*.04;
      const sign=j%2?1:-1;
      add(ball,matte,[0xadac6d,0x66765c,0x98a169,0x4e5e47][(i+j)%4],
        bx-.061-y*sin(a)+sign*(.063-.111*y),.936+y*cos(a),bz-.055-rand()*.08-y*.31,.019,.053,.008,-.21,rand()-.5,-sign*.87+a);
    }
  }
  // The bucket rim and this notched stand support the handle when released.
  disk(metal,0x76513f,-.574,.532,.244,.056,.021);
  disk(matte,0xca9865,-.574,.686,.244,.024,.293);
  box(matte,0xc99864,-.574,.835,.244,.067,.028,.093,0);
  for(const z of [.206,.282])box(metal,0x9e7547,-.574,.861,z,.047,.03,.014,0);
  // Rolled towels. The end grain is a continuous coil of terrycloth.
  const linen=new T.MeshStandardMaterial({roughness:.97,map:map(128,128,(c,w,h)=>{
    c.fillStyle='#fffeec';c.fillRect(0,0,w,h);
    for(let i=0;i<3300;i++){
      c.fillStyle=i%2?'#ffffffb3':'#93746a31';c.fillRect(rand()*w,rand()*h,1.3,1.25);
    }
    c.beginPath();
    for(let i=0;i<=190;i++){
      const a=i/10,r=i*.335;
      c.lineTo(64+r*cos(a),64+r*sin(a));
    }
    c.strokeStyle='#7e524538';c.lineWidth=6;c.stroke();
    c.strokeStyle='#53332973';c.lineWidth=1.6;c.stroke();
  })});
  shadow(1.75,.522,-.057,1,.81);
  for(const [x,y,z] of [[1.63,.644,-.057],[1.88,.644,-.053],[1.755,.858,-.095]]){
    disk(matte,0xffeee0,x,y,z,.124,.485,pi/2);
    disk(linen,0xffefda,x,y,z+.243,.122,.003,pi/2);
    for(const offset of [.171,.201])disk(matte,0x9d293d,x,y,z+offset,.125,.012,pi/2);
  }
  shadow(.03,.003,.48,.84,.69);
  for(const x of [-.13,.23])shadow(x,.003,.58,.366,.49);
  shadow(-.574,.524,.243,.182,.087);
  for(const [x,y,z] of [[-.116,.75,-.531],[.958,.762,-.531]])
    add(plane,soft,0x492522,x,y,z,.89,.639,1);
  // Standing heater. Ember light comes through the narrow channels between the fins.
  const hx=-1.05,hz=.55;
  const basalt=new T.SphereGeometry(1,19,13),vertices=basalt.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const k=1+.097*sin(5*x+3*y-2*z)+.039*cos(8.7*z+5.33*y);
    vertices.setXYZ(i,k*x,k*y,k*z);
  }
  basalt.computeVertexNormals();
  const pebble=map(256,128,(c,w,h)=>{
    const data=c.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const v=154+rand()*99;
      data.data.set([v,v,v,255],i*4);
    }
    c.putImageData(data,0,0);
    for(let i=0;i<215;i++)haze(c,rand()*w,rand()*h,rand()*3,rand()*4,'#35253daa');
  });
  const basaltSkin=new T.MeshStandardMaterial({roughness:.45,metalness:.074,map:pebble,bumpMap:pebble,bumpScale:.032});
  const heat=point(0xff5115,hx,.587,hz,.184,.65);
  const embers=tint(0xee6330);
  shadow(hx,.003,hz,1.08,.94);
  disk(metal,dark,hx,.077,hz,.256,.154);
  disk(metal,0x302a31,hx,.343,hz,.264,.51);
  disk(embers,0xffffff,hx,.566,hz,.258,.128);
  for(let n=0;n<36;n++){
    const a=n*pi/18,x=hx+.277*sin(a),z=hz+.277*cos(a);
    box(metal,0x484148,x,.371,z,.041,.533,.032,0,a);
    box(metal,0x9d7758,x+.016*sin(a+.05),.371,z+.016*cos(a+.05),.006,.509,.007,0,a);
  }
  for(const y of [.119,.482,.626]){
    disk(metal,0x664842,hx,y,hz,.304,.041);
    add(hoop,metal,gold,hx,y+.018,hz,.303,.303,.303,pi/2);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      add(ball,metal,gold,hx+.302*sin(a),y,hz+.302*cos(a),.008,.008,.008);
    }
  }
  disk(embers,0xffffff,hx,.649,hz,.265,.008);
  for(let layer=0;layer<=2;layer++){
    const count=layer===0?13:layer===1?8:3;
    for(let i=0;i<count;i++){
      const a=i*pi*2/count+layer*.25,r=.226-layer*.089;
      add(basalt,basaltSkin,[0x484750,0x7d7981,0x615e69,0x575964][i%4],
        hx+r*sin(a),.679+layer*.036+rand()*.028,hz+r*cos(a),
        .063+rand()*.026,.035+rand()*.024,.056+rand()*.023,
        rand()-.5,a,rand()*.86-.43);
    }
  }
  // Guard rail between the hot metal and the bench.
  for(const z of [.342,.929]){
    timber(0xd59f6b,-.667,.327,z,.654,.044,.05,0,0,pi/2);
    shadow(-.667,.003,z,.173,.121);
    for(let i=0;i<3;i++)add(ball,metal,gold,-.632,.377+i*.113,z,.005,.009,.009);
  }
  for(const y of [.377,.49,.603])timber(ash(),-.658,y,.637,.656,.082,.043,0,pi/2);
  for(const {shape,mat,items} of batches.values()){
    const group=new T.InstancedMesh(shape,mat,items.length);
    items.forEach(([matrix,color],i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,color);});
    scene.add(group);
  }
  // Pivot around the handle so that tipping the ladle also moves the pouring lip.
  const ladle=new T.Group();
  scene.add(ladle);
  const copper=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 pos,N;
      void main(){
        vec4 P=modelMatrix*vec4(position,1.);
        pos=P.xyz;
        N=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*P;
      }`,
    fragmentShader:`
      varying vec3 pos,N;
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        vec3 r=reflect(normalize(pos-cameraPosition),n);
        vec3 c=vec3(.27,.094,.035)*(.93+.5*n.y);
        float sky=pow(max(0.,dot(r,normalize(vec3(-.84,.1,-.38)))),9.);
        float lamp=pow(max(0.,dot(r,normalize(vec3(.71,.34,-.79)))),8.);
        float band=exp(-5.*abs(r.x+.67))+.6*exp(-19.*abs(r.x-.54));
        c+=vec3(.97,.56,.23)*(1.73*lamp+.77*band);
        c+=vec3(.53,.69,.94)*.91*sky;
        c+=vec3(.78,.131,.021)*pow(max(0.,-r.y),4.);
        c*=gl_FrontFacing?1.:.65;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const waterMat=tint(0xd5efff,.91);
  const length=.74,grip=new T.Vector3(),rim=new T.Vector3();
  const action={grip,axis:new T.Vector3(),reach:0,hold:0,look:0};
  const bowl=new T.CylinderGeometry(.082,.061,.079,24,1,true);
  copper.side=T.DoubleSide;
  mesh(ladle,bowl,copper,-length,0,0);
  mesh(ladle,new T.CylinderGeometry(.061,.061,.009,24),copper,-length,-.038,0);
  const water=mesh(ladle,new T.CylinderGeometry(.078,.078,.002,24),waterMat,-length,.031,0);
  mesh(ladle,new T.TorusGeometry(.081,.005,6,24),copper,-length,.04,0).rotation.x=pi/2;
  for(const [x,r,len,mat] of [[-.409,.012,.514,copper],[-.086,.021,.235,pine],[-.19,.023,.019,copper]]){
    mesh(ladle,new T.CylinderGeometry(r,r,len,12),mat,x,.014,0).rotation.z=pi/2;
  }
  const stream=mesh(scene,cyl,waterMat);
  const droplets=new T.InstancedMesh(ball,waterMat,10);
  droplets.frustumCulled=false;scene.add(droplets);
  const lip=new T.Vector3(),down=new T.Vector3(0,1,0),flow=new T.Vector3();
  // Two depth slices: the falling stream and the lip sit between them.
  // Domain warping pulls the fog apart as it rises; density follows actual contact.
  const tick={value:0},pressure={value:0},still={value:0};
  for(let n=0;n<2;n++){
    const steam=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{tick,pressure,still,layer:{value:n}},
      vertexShader:`
        varying vec2 texcoord;
        void main(){
          texcoord=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float tick,pressure,still,layer;
        varying vec2 texcoord;
        float randomAt(vec2 p) {
          vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
          a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
        }
        float noise(vec2 p){
          vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(randomAt(b),randomAt(b+vec2(1.,0.)),f.x),
                     mix(randomAt(b+vec2(0.,1.)),randomAt(b+vec2(1.,1.)),f.x),f.y);
        }
        void main(){
          vec2 p=texcoord*vec2(1.3,1.58);
          float x=p.x-.65,y=p.y;
          float width=.08+y*.125+pressure*.082;
          vec2 q=vec2(x*3.67+4.34*layer,y*3.42-tick*(1.09+.13*layer));
          vec2 warp=vec2(noise(q*1.52+tick*.24),noise(q+6.1))-.5;
          q+=1.47*warp;
          float f=noise(q)*.49+noise(q*2.21)*.32+noise(q*4.77)*.13+noise(q*8.15)*.06;
          f+=.14*sin(f*16.1+warp.x*1.14);
          x+=warp.x*(.24+.32*y)+sin(tick+y*5.)*.056*y;
          float column=exp(-x*x/(width*width));
          float mask=smoothstep(.0,.11,y)*(1.-smoothstep(.59,1.53,y));
          mask*=1.-smoothstep(.4,.645,abs(p.x-.65));
          float plume=column*mask*smoothstep(.275,.77,f);
          vec3 shade=mix(vec3(1.,.72,.44),vec3(.78,.89,1.),smoothstep(.0,.57,y));
          float alpha=plume*((.171-.116*still)+.69*pressure)*(1.-.33*layer);
          gl_FragColor=vec4(shade,alpha);
          #include <colorspace_fragment>
        }`
    });
    const jet=mesh(scene,plane,steam,hx,1.511,hz+(n?.123:-.104));
    jet.scale.set(1.3,1.58,1);
  }
  let lastChoice='',since=0;
  return function(clock,choice,reduce){
    if(lastChoice!==choice||clock<since){since=clock;lastChoice=choice;}
    const t=reduce?0:clock,elapsed=clock-since;
    const splash=choice==='steam';
    // Approach, curl the fingers, pour and return the ladle before letting go.
    const u=splash&&!reduce?elapsed-.69:10;
    action.reach=ease((u+.63)/.49)-ease((u-2.4)/.54);
    action.hold=ease((u+.15)/.15)-ease((u-2.26)/.15);
    action.look=ease((u+.69)/.48)-ease((u-2.44)/.67);
    const lift=ease(u/.51)-ease((u-1.58)/.68);
    const tilt=ease((u-.39)/.33)-ease((u-1.16)/.37);
    const pour=ease((u-.56)/.17)-ease((u-1.15)/.23);
    // Swing the bowl clear of the bucket before the wrist turns. Feed the
    // exact grip point back to the seated rig, including the return stroke.
    ladle.rotation.set(1.23*tilt,-.312+.333*lift,.058-.091*lift,'YZX');
    action.axis.set(1,0,0).applyQuaternion(ladle.quaternion);
    rim.set(-length,0,0).applyQuaternion(ladle.quaternion);
    ladle.position.set(bx+(hx-bx)*lift,.829+.224*lift+.049*sin(pi*lift),bz+.377*lift).sub(rim);
    grip.set(-.087,.014,0).applyQuaternion(ladle.quaternion).add(ladle.position);
    water.visible=tilt<.42&&(!splash||u<1.17||lift<.05);
    droplets.visible=stream.visible=pour>.005;
    if(stream.visible){
      lip.set(-length,.04,.081);ladle.localToWorld(lip);
      flow.set(-.022,-Math.max(.03,lip.y-.735),.04);
      stream.position.copy(lip).addScaledVector(flow,.5);
      stream.scale.set(.01*pour,flow.length(),.01*pour);
      stream.quaternion.setFromUnitVectors(down,flow.normalize());
      for(let i=0;i<droplets.count;i++){
        const k=(u*3.1+i*.31)%1;
        dummy.position.set(lip.x-.022+.1*k*sin(4*i),.786+.35*k*(1-k),lip.z+.04+.135*k*cos(4*i));
        dummy.scale.set(.004,.008,.004).multiplyScalar(pour);
        dummy.rotation.set(0,0,0);dummy.updateMatrix();droplets.setMatrixAt(i,dummy.matrix);
      }
      droplets.instanceMatrix.needsUpdate=true;
    }
    const burst=splash ? (reduce ? .42 : ease((u-.6)/.59)*Math.exp(-Math.max(0,u-1.48)*.96)) : 0;
    stoveLight.intensity=.44+.033*sin(t*3)+.32*burst;
    heat.intensity=.21+.028*sin(3*t)+.18*burst;
    tick.value=t;pressure.value=burst;still.value=choice==='quiet'?1:0;
    drift(t);
    return action;
  };
};
