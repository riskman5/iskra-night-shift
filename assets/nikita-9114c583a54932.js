// Shared by the garage dialogue and the walkable car park. Millimetres in
// the modeller, metres at the actor boundary. The head pivots at eye level.
window.iskraNikita = (() => {
  const {sin,cos,abs,min,max,sqrt,exp,PI}=Math, tau=2*PI;
  const mix=(a,b,t)=>a+(b-a)*t;
  const bell=(x,w)=>exp(-(x*x)/(w*w));
  const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
  function curve(knots,t){
    const last=knots.length-1, i=min(last-1,Math.floor(t)), f=t-i;
    const a=knots[max(i-1,0)], b=knots[i], c=knots[i+1], d=knots[min(i+2,last)];
    return b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))));
  }
  const tone=new Image();
  tone.src=window.iskraNikitaTone;
  function build(T,scene,portrait=false){
    let seed=127;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const group=parent=>{const o=new T.Group();parent.add(o);return o};
    const body=group(scene), head=group(body);
    head.name="Никита · голова";
    const matte=(color,roughness=.83)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
    const shade=matte(0xffffff);
    shade.vertexColors=true;
    // Fine-grained albedo stays attached to the skin during turns.
    shade.onBeforeCompile=shader=>{
      shader.vertexShader="varying vec3 modelPoint;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\n modelPoint=position;");
      shader.fragmentShader="varying vec3 modelPoint;\n"+shader.fragmentShader.replace(
        "#include <color_fragment>","#include <color_fragment>\n"+
        "vec3 f=fract(floor(modelPoint*2.85)*vec3(.1031,.11369,.13787));"+
        "f+=dot(f,f.yzx+19.19);float pore=fract((f.x+f.y)*f.z);"+
        "diffuseColor.rgb*=.934+.132*pore;");
    };
    const plain=matte(0xe4a384);
    const lids=[], jaw=[];
    const skin=matte(0xffffff,.69), projection=new T.CanvasTexture(tone);
    projection.colorSpace=T.SRGBColorSpace;
    projection.anisotropy=4;
    if(!tone.naturalWidth){
      // Avoid uploading a zero-sized image during an uncached first visit.
      const base=document.createElement("canvas");
      base.width=base.height=1;
      const paint=base.getContext("2d");
      paint.fillStyle="#dea185";paint.fillRect(0,0,1,1);
      projection.image=base;
      tone.addEventListener("load",()=>{projection.image=tone;projection.needsUpdate=true},{once:true});
    }
    skin.map=projection;
    const expression={value:0};
    skin.onBeforeCompile=shader=>{
      shader.uniforms.liftBrow=expression;
      shader.vertexShader="varying vec3 local; uniform float liftBrow;\n"+shader.vertexShader.replace(
        "#include <morphtarget_vertex>","#include <morphtarget_vertex>\n"+
        "local=position;float brow=length((vec2(abs(position.x),position.y)-vec2(32.,17.))*vec2(.036,.105));"+
        "transformed.y+=liftBrow*(1.-smoothstep(.15,1.3,brow))*smoothstep(20.,51.,local.z);");
      shader.fragmentShader="varying vec3 local;\n"+shader.fragmentShader.replace(
        "#include <map_fragment>","#include <map_fragment>\n"+
        "float edge=1.-smoothstep(48.,71.,abs(local.x));float facing=smoothstep(8.,53.,local.z);"+
        "float beard=smoothstep(25.,65.,abs(local.x))*(1.-smoothstep(-61.,-23.,local.y));"+
        "vec3 base=mix(vec3(.77,.37,.242),vec3(.473,.277,.222),beard);"+
        "float nape=1.-smoothstep(-2.,8.,local.y+52.+.004*local.z*local.z);"+
        "float fade=(1.-smoothstep(-78.,-29.,local.z))*(1.-nape);"+
        "base=mix(base,vec3(.047,.031,.028),fade*smoothstep(-76.,-31.,local.y));"+
        "diffuseColor.rgb=mix(base,diffuseColor.rgb,edge*facing);"+
        "diffuseColor.rgb*=1.-.33*smoothstep(46.,75.,local.y);");
    };
    function mesh(parent,g,m){
      const o=new T.Mesh(g,m);
      parent.add(o);return o;
    }
    function ball(parent,m,p,axes){
      const o=mesh(parent,new T.SphereGeometry(1,26,18),m);
      o.position.set(...p);o.scale.set(...axes);return o;
    }
    function surface(parent,mat,w,h,point,motion){
      const pos=[],uv=[],col=[],indices=[],target=[],stride=w+1;
      const color=new T.Color();
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const u=i/w,v=j/h,p=point(u,v,0);
        pos.push(p[0],p[1],p[2]);
        if(motion){
          const next=point(u,v,1);
          target.push(next[0],next[1],next[2]);
        }
        if(mat.vertexColors){
          color.setHex(p[3]).multiplyScalar(p[4]??1);
          col.push(color.r,color.g,color.b);
        }
        if(mat===skin){
          const x=p[0],y=p[1],a=abs(x);
          const px=627+x*(6.045+.64*bell(y+37,13)*bell(a,25));
          // Register the orbital rim and mouth independently of the nose tip.
          const py=479-6.18*y+36*smooth(-y/36)-13*smooth((-y-64)/34)+(p[3]||0);
          uv.push(px/1254,1-py/1254);
        }else if(mat.map)uv.push(p[3],p[4]);
        const a=j*stride+i;
        if(i&&j)indices.push(a-stride-1,a-stride,a,a-stride-1,a,a-1);
      }
      const g=new T.BufferGeometry(), attribute=(array,n=3)=>new T.Float32BufferAttribute(array,n);
      g.setIndex(indices);g.setAttribute("position",attribute(pos));
      if(col.length)g.setAttribute("color",attribute(col));
      if(uv.length)g.setAttribute("uv",attribute(uv,2));
      if(motion)g.morphAttributes.position=[attribute(target)];
      g.computeVertexNormals();
      const o=mesh(parent,g,mat);
      if(motion)motion.push(o);
      return o;
    }
    function cord(parent,mat,path,r){
      return surface(parent,mat,9,path.length*6,(u,v)=>{
        const t=v*(path.length-1), p=curve(path,t);
        const a=new T.Vector3(...curve(path,max(0,t-.005)));
        const d=new T.Vector3(...curve(path,min(path.length-1,t+.005))).sub(a).normalize();
        const x=d.clone().cross(new T.Vector3(0,0,1)).normalize(),y=d.clone().cross(x);
        return new T.Vector3(...p).addScaledVector(x,r*cos(tau*u)).addScaledVector(y,r*sin(tau*u)).toArray();
      });
    }

    // Skull sections: height, half breadth, plane of face, occiput.
    const skull=[[-105,2,68,64],[-102,20,79,47],[-94,33,85,11],[-83,45,86,-23],
      [-69,55,85,-54],[-52,63,88,-78],[-33,69,86,-93],[-13,71,82,-100],
      [4,71,81,-104],[20,71,85,-104],[43,70,83,-100],[63,66,79,-92],
      [80,57,67,-80],[98,39,45,-59],[110,7,9,-14],[111,.1,-2,-2.1]];
    function section(y){
      let n=1;
      while(n<skull.length-1 && skull[n][0]<y)n++;
      const h=skull[n-1][0];
      return curve(skull,n-1+max(0,min(1,(y-h)/(skull[n][0]-h))));
    }
    function cheek(x,y){
      const a=abs(x),side=Math.sign(x);
      const socket=bell(a-31,20)*bell(y,12);
      const fold=bell(a-(20-.39*(y+39)),3.6)*bell(y+49,15);
      return -6.3*socket + 3.3*bell(a-34,20)*bell(y-15,7)
        + 6.7*bell(a-40,19)*bell(y+21,16) + 2.8*bell(a-49,19)*bell(y+39,19)
        + 12.6*bell(x,10.3)*bell(y+16,27) + 15.7*bell(x+.7,11.8)*bell(y+35,12.7)
        - 1.7*bell(x,8.2)*bell(y+35,5.9)+2.2*bell(x,9)*bell(y+43,5.2)
        + 9*bell(a-13.2,6.6)*bell(y+36,7) - 3*bell(a-10,3.8)*bell(y+41,2.4)
        - 2.8*fold - (3+side*.8)*bell(a-30,4)*bell(y+57-side,6)
        + 2.1*bell(a-4,2.8)*bell(y+50,6) - 1.7*bell(x,15)*bell(y+75,5)
        + 2.1*bell(x,21)*bell(y+61,9)
        + 3.2*bell(x,19)*bell(y+87,10);
    }
    function front(x,y,ring=section(y)){
      const [,r,f,b]=ring,c=sqrt(max(0,1-(x/r)**2));
      return f-.5*(f-b)*(1-c)*(1-.43*c)+smooth(c*2)*cheek(x,y);
    }
    function beard(x,y){
      const a=abs(x);
      return max(.94*bell(a-12,14)*bell(y+51+.12*a,6.1),
        bell(x,8)*bell(y+74,4),smooth((-y-73+.017*a*a)/15)*smooth((-y-5)/32));
    }
    function drop(x,y){return 4.3*smooth((-55-y)/18)*bell(x,39)}
    const face=surface(head,skin,172,137,(u,v,s)=>{
      const angle=tau*(u-.5),y=mix(-105,111,v),ring=section(y);
      const [,r,f,b]=ring,c=cos(angle),x=r*sin(angle),a=abs(x);
      const z=c>0?front(x,y,ring):.5*(f+b+c*(f-b));
      return [x,y-s*drop(x,y)*smooth(c),z];
    },jaw);
    face.name="Никита · лицо";
    const helix=matte(0xdb9276),shadow=matte(0xb46752);
    for(const side of [-1,1]){
      const ear=group(head); ear.position.set(side*69,-10,-4); ear.rotation.y=side*.39;
      ear.scale.set(1.05,1,1.42);
      ball(ear,helix,[side*3,0,0],[11,28,8]).rotation.z=-side*.19;
      ball(ear,shadow,[side*5,1,6],[6.8,17.4,2.8]).rotation.z=-side*.19;
      cord(ear,plain,[[0,11,1],[0,14,7],[side*6,22,6],[side*13,18,4],[side*14,7,3],[side*10,-8,3],[side*5,-17,4],[side*4,-18,1]],2.6);
      cord(ear,helix,[[side*4,-10,5],[side*5,-8,9],[side*8,2,9],[side*5,13,9],[side*4,15,4]],1.8);
    }
    // Both lids ride on the same curved cornea. Its texture stays put as the
    // aperture closes, keeping the iris circular through the whole blink.
    const iris=document.createElement("canvas");
    iris.width=iris.height=192;
    const ctx=iris.getContext("2d"), tint=ctx.createRadialGradient(96,96,0,96,96,79);
    for(const [t,col] of [[0,"#161219"],[.208,"#130e11"],[.23,"#493529"],[.31,"#594132"],
      [.385,"#392a22"],[.414,"#271e21"],[.445,"#97867b"],[.55,"#c6b8ad"],[1,"#b78980"]])tint.addColorStop(t,col);
    ctx.fillStyle=tint;ctx.fillRect(0,0,192,192);
    for(let i=0;i<130;i++){
      const a=random()*tau;
      ctx.strokeStyle=random()<.5?"#140f1744":"#e2af6c33";
      ctx.beginPath();ctx.moveTo(96+15*cos(a),96+15*sin(a));ctx.lineTo(96+30*cos(a),96+30*sin(a));ctx.stroke();
    }
    const upper=ctx.createLinearGradient(0,66,0,100);
    upper.addColorStop(0,"#331e2199");upper.addColorStop(1,"#331e2100");
    ctx.fillStyle=upper;ctx.fillRect(0,0,192,192);
    ctx.fillStyle="#fffff8";ctx.beginPath();ctx.arc(85,85,5.7,0,tau);ctx.fill();
    ctx.fillStyle="#c7edff";ctx.beginPath();ctx.arc(106,104,2.7,0,tau);ctx.fill();
    const eyeMap=new T.CanvasTexture(iris);eyeMap.colorSpace=T.SRGBColorSpace;
    const white=matte(0xffffff);white.map=eyeMap;
    for(const side of [-1,1]){
      const x0=side*30.6,y0=side*.47;
      function eye(u,v,blink){
        const d=2*u-1,x=x0+side*d*14.75;
        const arc=(1-d*d)**.82;
        const y=y0-2.32+.94*d+arc*mix(-1.43,mix(6.48-.92*d,-1.42,blink),v);
        const z=front(x,y)+.43+arc*(4.1-.041*(y-y0)**2);
        return [x,y,z];
      }
      const cornea=surface(head,white,36,9,(u,v,s)=>{
        const [x,y,z]=eye(u,v,s);
        return [x,y,z,.5+(x-x0+side*.56)/37.3,.5+(y-y0-.53)/37.3];
      },lids);
      cornea.name="Никита · глаз";
      for(const lid of [-1,1]){
        surface(head,skin,36,14,(u,v,s)=>{
          const [x,h,z]=eye(u,lid===1?1:0,s);
          const taper=.61+.39*sin(PI*u);
          const y=h+lid*v*(lid===1?10+8*s:6.5)*taper;
          const d=front(x,y);
          const depth=mix(z+.32,d-.4,smooth(v))+.73*sin(v*PI)*taper;
          return [x,y,depth,-lid*(1-v)*(4.3+12*(1-2*u)**2)];
        },lids);
      }
      surface(head,shade,36,2,(u,v,s)=>{
        const [x,y,z]=eye(u,1,s);
        return [x,y+v*.85*sin(PI*u),z+.53,0x542c26];
      },lids);
    }

    // The lip line rises unevenly towards the dimples.
    function smile(t){return -60.3+3.96*t*t+1.23*t+.31*cos(t*PI*2)-.38*t**6}
    for(const side of [-1,0,1]){
      surface(head,side?skin:shade,60,8,(u,v,s)=>{
        const t=u*2-1,x=t*28,fade=max(0,1-t*t)**1.11;
        const top=smile(t),base=top-fade*(.42+s*4.3);
        const bow=3.12+1.04*bell(abs(t)-.27,.17)-.63*bell(t,.11);
        const y=side===1?top+bow*v*fade:side===-1?base-6.25*v*fade:mix(base,top,v);
        const z=front(x,y)+fade*(side?(1-v)*1.25+.49*sin(v*PI)-.12*v:1.04)+.09;
        if(side)return [x,y,z,side===1?3*fade*(1-v):0];
        return [x,y,z,0x632a28,.65+.31*sin(v*PI)+.34*v-.15*t*t];
      },jaw);
    }
    // Short, sparse stubble on the chin, philtrum and sides of the jaw.
    const hairs=[],ends=[];
    for(let n=0;n<16700;n++){
      const x=random()*136-68,y=-96+91*random();
      if(abs(x)>section(y)[1]-1 || random()>beard(x,y)*(.035+.34*smooth((abs(x)-45)/18)))continue;
      const z=front(x,y)+.37,d=.46+random()*.68;
      for(const [dx,dy] of [[-.107,0],[.107,0],[x*.011,-d-.52]]){
        hairs.push(x+dx,y+dy,z);
        ends.push(x+dx,y+dy-drop(x,y),z);
      }
    }
    const stubble=new T.BufferGeometry();
    stubble.setAttribute("position",new T.Float32BufferAttribute(hairs,3));
    stubble.morphAttributes.position=[new T.Float32BufferAttribute(ends,3)];
    jaw.push(mesh(head,stubble,new T.MeshBasicMaterial({color:0x77514a,side:T.DoubleSide})));

    // The short sides grow into a swept, uneven forelock. Each lock is a
    // tapered ribbon with a curved cross section and a finer strand on top.
    function scalp(a,v){
      const c=cos(a),edge=-8+73*smooth((c-.06)/.83)+3*sin(5*a)+2*sin(12*a)-32*smooth(-c/.84);
      const angle=mix(Math.asin((edge-10)/109),PI*.5,v);
      const r=cos(angle),s=sin(angle);
      return [(75+4*v)*sin(a)*r,10+111*s,-7+(101-3*c)*c*r];
    }
    surface(head,shade,104,30,(u,v)=>{
      const [x,y,z]=scalp((u-.5)*tau,v);
      return [x,y,z,0x23181a,.8+.5*sin(u*350)+.6*random()];
    });
    const locks=[],tones=[],order=[],fiber=[];
    function lock(path,width,tint){
      let previous=new T.Vector3(1,0,0);
      const steps=path.length*3;
      for(let i=0;i<=steps;i++){
        const v=i/steps,t=v*(path.length-1),p=new T.Vector3(...curve(path,t));
        const along=new T.Vector3(...curve(path,min(path.length-1,t+.024)))
          .sub(new T.Vector3(...curve(path,max(t-.024,0)))).normalize();
        const out=new T.Vector3(p.x,p.y-22,p.z+7).normalize();
        const across=out.clone().cross(along).normalize();
        if(i&&previous.dot(across)<0)across.negate();
        previous=across;
        const w=width*(.58+.49*sin(PI*v))*(1-smooth((v-.47)/.53));
        for(let j=0;j<=4;j++){
          const a=j/2-1,k=locks.length/3;
          const q=p.clone().addScaledVector(across,a*w).addScaledVector(out,w*(.55-.73*a*a));
          locks.push(q.x,q.y,q.z);
          fiber.push(a*width,tint+v);
          const glint=tint*(.57+.26*sin(j*8+v*3)+.5*random());
          tones.push(.022*glint,.013*glint,.012*glint);
          if(i&&j)order.push(k-6,k-5,k,k-6,k,k-1);
        }
      }
    }
    for(let i=0;i<125;i++){
      const a=tau*random(),k=(a>PI?a-tau:a),path=[],sway=random()*.46;
      for(let j=0;j<=6;j++){
        const v=j/6, [x,y,z]=scalp(k+sway*sin(v*PI),.02+.88*(1-v));
        const lift=sin(PI*v)*(4+3*sin(a*8+9*v));
        path.push([x*(1+lift*.013),y+lift*.43-4*v,z*(1+lift*.011)]);
      }
      lock(path,3+3.5*random(),.6+random()*.7);
    }
    for(let i=0;i<146;i++){
      const x=120*random()-60,y=119-.009*x*x+9*random(),wave=8*random(),z=81-.007*x*x;
      const reach=6*sin(x*.13)+12*random(),flick=16*random()-6;
      const tress=[[x-4,85,-27],[x-12,y-5,14],[x+flick,y+wave,35],
        [x+reach,y-7-wave,z-6],[x-7,y-24-wave,z+7],[x+flick,71+wave+reach*.57,z+9],
        [x+8+flick,64+wave+reach,z-3]];
      lock(tress,i%4===0?3.5+3*random():.5+2.9*random(),.52+1.08*random());
    }
    // Narrow, wavy flyaways break up the leading edge and the crown.
    for(let i=0;i<120;i++){
      const a=i/120,rise=13*random(),j=random()*21-9;
      const y=65+53*a,z=84-31*a,turn=20*sin(a*22);
      const path=[[-62,y-28,15],[-67-j*.6,y+rise-13,z-26],[-54+turn*.2,y+rise-6,z-3],
        [-34+turn*.35,y+rise+4+j*.7,z+5],[-10,y+rise+j,z-1],[14,y+rise+8,z+8],
        [32+j,y+rise-2,z],[57,y+rise+j-23,z-30],[55,y-33,z-38]];
      lock(path,.15+random()**3*2.6,.37+1.35*random());
    }
    for(const s of [-1,1])for(let i=0;i<43;i++){
      const y=71+23*random(),w=random()*9+3,z=55*random();
      lock([[s*42,y,55],[s*59,y-w+6,63],[s*71,y-20+w,z+24],[s*73,y-34,z],
        [s*72,y-48-w,z-5],[s*67,y-54-w,z-13]],.35+random()*4,.48+.91*random());
    }
    for(let i=0;i<68;i++){
      const x=54*sin(i*1.89),z=82-.007*x*x,a=10*random(),f=sin(x*.15)*9;
      lock([[x-19,86,z-12],[x-8,90+a,z+3],[x+7,81+a,z+11],
        [x+4,67+a+f,z+7],[x+9,60+a+f,z+2],[x+14,58+a+f,z-8]],
        .18+random()**3*3.3,.42+random()*.86);
    }
    const hair=new T.BufferGeometry();
    hair.setAttribute("position",new T.Float32BufferAttribute(locks,3));
    hair.setAttribute("color",new T.Float32BufferAttribute(tones,3));
    hair.setAttribute("uv",new T.Float32BufferAttribute(fiber,2));
    hair.setIndex(order);hair.computeVertexNormals();
    const strand=matte(0xffffff,.81);
    strand.vertexColors=true;
    strand.onBeforeCompile=shader=>{
      shader.vertexShader="varying vec2 fiber;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\n fiber=uv;");
      shader.fragmentShader="varying vec2 fiber;\n"+shader.fragmentShader.replace(
        "#include <color_fragment>","#include <color_fragment>\n"+
        "float t=fiber.x*13.+sin(fiber.y*11.);"+
        "float strands=.36*sin(t)+.18*sin(t*1.7)+.42*cos(t*.49);"+
        "diffuseColor.rgb*=1.+strands*(1.-smoothstep(3.,19.,fwidth(t)));");
    };
    mesh(head,hair,strand);

    // Neck, dropped shoulder seams, folded hood and drawcords.
    const edge=matte(0x454451),cords=matte(0x17171e),tips=matte(0xf5bd45,.34);
    const neck=[[46,-40,50,-22],[49,-108,53,-21],[57,-141,60,-22],[83,-174,70,-24]];
    const chest=[[45,-127,42,-17],[108,-154,89,-18],[171,-181,105,-19],[199,-223,114,-17],
      [185,-296,122,-11],[169,-380,119,-12],[158,-486,111,-11],[161,-583,112,-8],
      [174,-649,122,-7],[171,-678,122,-9],[168,-683,118,-8],[168,-725,117,-8],
      [166,-732,116,-8],[109,-732,72,-8]];
    for(const profile of [neck,chest]){
      surface(body,shade,64,profile===neck?16:65,(u,v)=>{
        const [w,y,d,z]=curve(profile,v*(profile.length-1)),a=u*tau;
        const hem=smooth((-y-676)/12),side=sin(a);
        const seam=sin(14*a+.04*y)+sin(11*a+.021*y)+sin(8*a-.013*y);
        if(profile===neck)return [w*sin(a),y,z+cos(a)*d,0xda8e71,.34+.53*smooth((-100-y)/36)];
        const fold=seam*(1+2.6*side*side+.6*bell(y+630,75))*(1-hem)*smooth((-y-140)/42);
        return [(w+fold)*side,y+3*hem*sin(a*3),z+cos(a)*(d+fold),0x2e2e38,
          .53+.43*smooth((-177-y)/60)-.36*hem+.036*fold];
      });
    }
    surface(body,shade,88,27,(u,v)=>{
      const a=tau*u,c=cos(a),t=tau*v,fold=sin(t),lip=cos(t);
      const radius=95+37*lip-13*fold+10*sin(a*3)*fold;
      return [radius*sin(a),-139-20*c-37*fold+7*lip-13*bell(sin(a),.28),
        radius*c-26+4*sin(3*a),0x32313c,.61+.33*lip+.12*sin(2*t+3*a)];
    });
    // Dropped seams continue into the sleeves, which bend at the elbow.
    const arms=[];
    function sleeve(parent,rows,forearm=false){
      surface(parent,shade,36,36,(u,v)=>{
        const [y,r,d]=curve(rows,v*(rows.length-1)),a=tau*u;
        const cuff=forearm&&y<-231;
        const fold=(cuff?.5:1)*(2.1*sin(6*a-.016*y)+2.5*sin(5*a+.066*y)+1.4*cos(2*a+.121*y));
        return [sin(a)*(r+fold),y,cos(a)*(d+fold),cuff?0x252532:0x2e2e38,.96+.034*fold];
      });
    }
    for(const s of [-1,1]){
      cord(body,cords,[[s*41,-159,108],[s*38,-175,110],[s*40,-206,108],[s*45,-252,112],[s*39,-299,112]],3.4);
      ball(body,edge,[s*41,-159,105],[7,7,5]);
      cord(body,tips,[[s*39,-299,112],[s*38,-310,112]],3.45);
      const shoulder=group(body);
      shoulder.position.set(s*177,-247,-19);
      shoulder.rotation.z=s*.173;
      sleeve(shoulder,[[66,6,16],[53,44,52],[15,66,79],[-56,72,80],[-185,60,66],[-257,61,61],[-297,55,54],[-325,7,13]]);
      cord(shoulder,edge,[[-s*17,55,31],[-s*17,32,63],[-s*19,-15,78],[-s*19,-52,76]],1.35);
      if(portrait)continue;
      const elbow=group(shoulder),wrist=group(elbow);
      elbow.position.y=-276;wrist.position.y=-241;
      shoulder.name="Никита · плечо";
      elbow.name="Никита · локоть";
      sleeve(elbow,[[46,8,7],[20,52,54],[-42,62,64],[-116,58,56],[-201,49,53],
        [-217,49,48],[-233,35,38],[-274,34,37],[-275,10,11]],true);
      const hand=matte(0xd99a7c,.75);
      surface(wrist,hand,24,16,(u,v)=>{
        const [y,r,d,slide]=curve([[8,26,30,0],[-46,23,36,0],[-91,19,43,0],
          [-118,19,39,-2],[-128,5,12,-4]],4*v);
        return [s*(slide+r*sin(tau*u)),y,d*cos(tau*u)];
      });
      for(let j=0;j<4;j++){
        const z=29-19*j,l=[66,73,68,54][j],r=[10,10,9.5,8.5][j];
        surface(wrist,hand,10,14,(u,v)=>{
          const [x,y,width]=curve([[1,-108,r],[1,-116-l*.34,r],[-8,-116-l*.71,r*.88],
            [-24,-115-l,r*.78],[-29,-114-l,.1]],v*4);
          return [s*(x+width*sin(tau*u)),y,z*(1+.08*v)+width*cos(tau*u)];
        });
      }
      surface(wrist,hand,14,16,(u,v)=>{
        const [x,y,z,r]=curve([[0,-59,20,17],[-12,-81,35,15],[-21,-109,46,12],
          [-30,-132,50,10],[-33,-139,48,.1]],4*v);
        return [s*(x+r*sin(tau*u)),y,z+r*cos(tau*u)];
      });
      arms.push({s,shoulder,elbow,wrist});
    }
    if(!portrait){
      // Hoodie pouch and openings along either side.
      surface(body,shade,32,22,(u,v)=>{
        const w=85+43*smooth(v*1.7),d=u*2-1;
        const ridge=sin(PI*v)*(1-d*d);
        return [w*d,-500-v*159,109+12*v-d*d*(16+22*smooth(v*1.7))+10*ridge,
          0x32313f,.64+.35*ridge+.18*bell(abs(d)-.91,.055)];
      });
      const denim=matte(0x30374b),sole=matte(0xc9c5ba),leather=matte(0x21222b),rubber=matte(0x585562);
      ball(scene,denim,[0,919,-9],[149,108,93]);
      for(const s of [-1,1]){
        // The back foot takes the weight. The other knee bends forward.
        const step=s===1?52:-47;
        const leg=[[973,78,91,72,-11],[846,85,98,80,-10],[707,77,85,91,step*.55],
          [570,67,72,102,25+step*.88],[517,67,69,105,24+step],[476,63,69,108,17+step],
          [373,62,68,119,step-10],[229,50,54,130,step-5],[162,58,57,132,step],
          [125,52,52,134,step],[98,49,49,134,step]];
        surface(scene,shade,36,54,(u,v)=>{
          const [y,r,d,x,z]=curve(leg,v*(leg.length-1)),a=tau*u;
          const crease=(.85*sin(y*.038+4*a)+sin(6*a+.029*y)+sin(3*a+.093*y))*
            (1.3+2.7*bell(y-158,67)+2.3*bell(y-478,62));
          return [x*s+sin(a)*(r+crease),y,z+cos(a)*(d+crease),0x33394d,
            .89+.038*crease-.24*bell(y-924,86)-.15*bell(cos(a),.065)];
        });
        const shoe=group(scene);
        shoe.position.set(s*134,0,step);
        shoe.rotation.y=s*.18;
        shoe.name="Никита · кроссовок";
        const shape=(mat,profile)=>surface(shoe,mat,40,profile.length*3,(u,v)=>{
          const [y,w,d,z]=curve(profile,v*(profile.length-1)),a=u*tau;
          return [sin(a)*w*(1+.15*cos(a)),max(0,y),z+d*cos(a)];
        });
        shape(sole,[[0,.1,.1,65],[0,45,129,65],[6,55,138,65],[29,55,138,65],[35,52,134,65]]);
        shape(leather,[[30,55,137,65],[54,55,135,65],[71,53,123,56],[84,52,92,32],
          [110,53,72,7],[133,51,59,-2],[127,41,46,0]]);
        shape(rubber,[[119,52,63,1],[133,53,60,-2],[135,46,53,-2]]);
        for(let i=0;i<4;i++){
          const z=65+i*16,y=120-i*8;
          cord(shoe,sole,[[-35,y-19,z-4],[0,y,z],[35,y-19,z+4]],2.6);
        }
      }
    }
    body.rotation.y=portrait?.23:0;
    let spoken,begin=0,beats=[],pauses=[],previous=0,attention=0,turn=0,focus=0;
    return function pose(t,text,angle=0,near=1){
      text=typeof text==="string"?text:text?"Проверим, как держишь угол?":"";
      if(text!==spoken){
        spoken=text;begin=t;beats=[];pauses=[];
        let time=.23;
        for(const letter of text.toLowerCase()){
          if("аоуыэяёюие".includes(letter)){
            beats.push([time,"аяоэ".includes(letter)?1:.63]);
            time+=.158;
          }else if(".,!?".includes(letter)){
            if(time-(pauses.at(-1)??-1)>2)pauses.push(time);
            time+=.24;
          }else if(letter===" ")time+=.04;
        }
      }
      const local=t-begin;
      const pulse=(time,width)=>bell(t-time,width);
      let mouth=0,glance=0,nod=0;
      for(const [when,weight] of beats)mouth=max(mouth,weight*bell(local-when,.074));
      const last=pauses.at(-1)??0;
      const rest=(local-last)%9.64;
      let b=rest-(rest<4?2.54:rest<7?5.8:8.28);
      for(const when of pauses){
        const dt=local-when;
        if(abs(dt)<.45)b=dt;
        glance+=bell(dt,.21);
        nod+=bell(dt-.14,.19)-.35*bell(dt+.16,.17);
      }
      if(!portrait){
        const dt=max(0,t-previous);previous=t;
        attention=mix(attention,near,1-exp(-5*dt));
        focus=mix(focus,text?1:0,1-exp(-10*dt));
        turn=mix(turn,max(-1.26,min(1.26,angle)),1-exp(-7*dt));
        body.rotation.y=mix(turn*.29,.22,focus)+.026*sin(.83*t);
        body.position.x=-6+6*sin(.83*t);
        const gesture=attention*(text?.53*bell(local-.7,.47)+.4*bell(local-1.6,.47):0);
        for(const {s,shoulder,elbow,wrist} of arms){
          const lift=s===1?gesture:0;
          shoulder.rotation.x=.067+.031*sin(t*1.6+s)-.49*lift;
          shoulder.rotation.z=s*(.174+.014*sin(t*1.23)+.54*lift);
          elbow.rotation.x=-.26+.073*sin(t*1.6+s)-1.95*lift;
          elbow.rotation.z=-s*(.203+.26*lift);
          wrist.rotation.set(-.073+lift*.28,-s*(.29+lift),-.14*s);
        }
      }
      head.rotation.set(mix(.036+.29*attention,-.024,focus)+.049*nod+.016*sin(1.87*t),
        (portrait?-.404:mix(turn*.71,-.19,focus))+.051*sin(1.72*t)+.06*glance,-.084+.028*cos(1.11*t),"YXZ");
      body.position.y=(portrait?-16:1658)+1.6*sin(t*1.77);
      const blink=smooth(1+min(b/.078,(.044-b)/.144));
      for(const part of lids)part.morphTargetInfluences[0]=blink;
      for(const part of jaw)part.morphTargetInfluences[0]=mouth;
      expression.value=1.7*pulse(.5,.3)+1.2*pulse(2,.31)-.6*nod;
      eyeMap.offset.x=(portrait?-.045:mix(-.026*turn,-.033,focus))-.042*glance+.014*Math.tanh(5*sin(t*2.35));
      eyeMap.offset.y=.012*nod+.009*sin(t*2.28)+.033*attention*(1-focus);
    };
  }

  function mount(canvas,{line}={}){
    const T=window.iskraInteriorKit?.T;
    const fallback=()=>{canvas.style.background='center top / cover no-repeat url("'+window.iskraNikitaPortrait+'")'};
    const release=()=>{canvas.style.background=""};
    const gl=T&&canvas.getContext("webgl2",{alpha:true,antialias:true});
    if(!gl||gl.isContextLost()){fallback();return release}
    const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,30,1800);
    camera.position.set(0,-75,1030);
    const key=(color,power,x,y,z)=>{
      const light=new T.DirectionalLight(color,power);
      light.position.set(x,y,z);scene.add(light);
    };
    scene.add(new T.HemisphereLight(0xfff8f4,0xf5cebc,1.36));
    key(0xffeddc,2.14,-3,4,5);key(0x86c8ff,3.6,5,2,-3);key(0xffd48d,1.32,-3,4,-4);
    const pose=build(T,scene,true);
    const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start=performance.now(),frame,last=-100;
    function draw(now){
      const t=(now-start)/1000;
      pose(calm?0:t,line?.textContent||"");
      renderer.render(scene,camera);
      last=now;
    }
    function tick(now){
      if(now-last>30)draw(now);
      frame=requestAnimationFrame(tick);
    }
    function resize(){
      const {clientWidth:w,clientHeight:h}=canvas;
      if(!w||!h)return;
      const ratio=min(2,devicePixelRatio,960/max(w,h));
      renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      draw(performance.now());
    }
    function lost(){cancelAnimationFrame(frame);watch.disconnect();fallback()}
    const watch=new ResizeObserver(resize);
    watch.observe(canvas);resize();
    if(!tone.complete)tone.addEventListener("load",resize,{once:true});
    canvas.addEventListener("webglcontextlost",lost);
    if(!calm)frame=requestAnimationFrame(tick);
    return ()=>{
      watch.disconnect();cancelAnimationFrame(frame);tone.removeEventListener("load",resize);
      canvas.removeEventListener("webglcontextlost",lost);
      scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
      renderer.dispose();release();
    };
  }
  function actor(T){
    const root=new T.Group();
    root.name="Никита";
    root.scale.setScalar(.001);
    const update=build(T,root);
    update(0,false,0,0);
    return {root,update};
  }
  return {mount,actor};
})();
