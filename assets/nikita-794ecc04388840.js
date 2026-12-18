// Garage dialogue. Local dimensions are millimetres, origin between the eyes.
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
  function build(T,scene){
    let seed=127;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const group=parent=>{const o=new T.Group();parent.add(o);return o};
    const body=group(scene), head=group(body);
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
    const lids=[], jaw=[], brows=[];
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
        if(mat.map)uv.push(p[3],p[4]);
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
      return -7.5*socket + 4*bell(a-34,20)*bell(y-15,7)
        + 6.7*bell(a-40,19)*bell(y+21,16) + 2.8*bell(a-49,19)*bell(y+39,19)
        + 16*bell(x,10.6)*bell(y+16,27) + 19*bell(x+.7,11.8)*bell(y+34,11.3)
        + 12*bell(a-12,6.6)*bell(y+35,7) - 3.8*bell(a-9,3.8)*bell(y+41,2.4)
        - 2.8*fold - (3+side*.8)*bell(a-30,4)*bell(y+57-side,6)
        + 2.1*bell(a-4,2.8)*bell(y+50,6) - 2.1*bell(x,15)*bell(y+75,5)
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
    surface(head,shade,184,143,(u,v,s)=>{
      const angle=tau*(u-.5),y=mix(-105,111,v),ring=section(y);
      const [,r,f,b]=ring,c=cos(angle),x=r*sin(angle),a=abs(x);
      const z=c>0?front(x,y,ring):.5*(f+b+c*(f-b));
      const warm=bell(a-42,17)*bell(y+21,18)+bell(x,17)*bell(y+34,10);
      const shadeEyes=bell(a-31,22)*bell(y-1,14);
      const bridge=bell(x,12)*bell(y+43,2.8),chin=beard(x,y);
      const tint=new T.Color(0xe7a78e).lerp(new T.Color(0xdc735f),.45*warm)
        .lerp(new T.Color(0xbb685a),.56*shadeEyes)
        .lerp(new T.Color(0x756763),.45*chin);
      return [x,y-s*drop(x,y)*smooth(c),z,tint.getHex(),
        1-.46*bridge-.35*bell(a-28,4)*bell(y+56,6)
        -.22*bell(a-24+.3*(y+50),2.6)*bell(y+50,9)
        -.14*bell(a-29,13)*bell(y+10,3)-.32*smooth((y-39)/29)
        -.15*bell(a-9,3.8)*bell(y+15,19)-.18*bell(y+77,4)*bell(a,19)];
    },jaw);
    const nostril=matte(0x73352e);
    const helix=matte(0xdb9276),shadow=matte(0xb46752);
    for(const side of [-1,1]){
      ball(head,nostril,[side*9,-40,front(9,-40)],[3.6,1.3,1.3]).rotation.z=side*.19;
      const ear=group(head); ear.position.set(side*69,-11,-4); ear.rotation.y=side*.39;
      ball(ear,helix,[side*3,0,0],[11,28,8]).rotation.z=-side*.19;
      ball(ear,shadow,[side*5,1,6],[6.8,17.4,2.8]).rotation.z=-side*.19;
      cord(ear,plain,[[0,14,7],[side*6,22,6],[side*13,18,4],[side*14,7,3],[side*10,-8,3],[side*5,-17,4]],2.6);
      cord(ear,helix,[[side*5,-8,9],[side*8,2,9],[side*5,13,9]],1.8);
    }
    // Both lids ride on the same curved cornea. Its texture stays put as the
    // aperture closes, keeping the iris circular through the whole blink.
    const iris=document.createElement("canvas");
    iris.width=iris.height=192;
    const ctx=iris.getContext("2d"), tint=ctx.createRadialGradient(96,96,0,96,96,79);
    for(const [t,col] of [[0,"#161219"],[.208,"#130e11"],[.23,"#493529"],[.31,"#594132"],
      [.385,"#433129"],[.414,"#271e21"],[.445,"#aa998e"],[.55,"#d6cac0"],[1,"#bc948b"]])tint.addColorStop(t,col);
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
        const d=2*u-1,x=x0+side*d*14.77;
        const arc=(1-d*d)**.82;
        const y=y0+1.57*d+arc*mix(-3.48,mix(5.32-1.42*d,-3.47,blink),v);
        const z=front(x,y)+.32+arc*(5.2-.063*(y-y0)**2);
        return [x,y,z];
      }
      surface(head,white,36,9,(u,v,s)=>{
        const [x,y,z]=eye(u,v,s);
        return [x,y,z,.5+(x-x0+side*.8)/36,.5+(y-y0-1.07)/36];
      },lids);
      for(const lid of [-1,1]){
        surface(head,shade,36,14,(u,v,s)=>{
          const [x,h,z]=eye(u,lid===1?1:0,s);
          const y=h+lid*v*(lid===1?10+8*s:6.5);
          const d=front(x,y);
          return [x,y,mix(z+.32,d-.4,smooth(v))+.93*sin(v*PI),
            lid>0?0xc07965:0xde947b,1-(lid>0?.93:.24)*bell(v,.107)-.33*bell(v-.47,.09)];
        },lids);
      }
      surface(head,shade,36,2,(u,v,s)=>{
        const [x,y,z]=eye(u,1,s);
        return [x,y+v*.85*sin(PI*u),z+.53,0x542c26];
      },lids);
      const brow=surface(head,shade,65,10,(u,v)=>{
        const x=side*mix(11,54,u),arc=sin(PI*u);
        const y=14.9+4.5*arc-1.9*u+(v-.5)*(.7+(8.3-5.3*u)*arc**.51)+side*1.1+.75*random();
        return [x,y,front(x,y)+.73+.33*arc*sin(PI*v),0x412c25,.44+random()*.85+3*(1-sin(PI*v))];
      });
      const tufts=[];
      for(let j=0;j<175;j++){
        const u=random(),x=side*mix(10,52,u),arc=sin(PI*u);
        const y=13.7+4.3*arc-1.9*u+(random()-.5)*(6-3*u)*arc**.51+side*1.1;
        const x1=x+side*(.4+5*arc+random()),y1=y+6.6-7.5*u+random()*1.7;
        tufts.push(x-.38,y,front(x,y)+1.4,x+.38,y+.6,front(x,y)+1.4,x1,y1,front(x1,y1)+1.4);
      }
      const strands=new T.BufferGeometry();
      strands.setAttribute("position",new T.Float32BufferAttribute(tufts,3));
      mesh(brow,strands,new T.MeshBasicMaterial({color:0x392a28,side:T.DoubleSide}));
      brows.push(brow);
    }

    // The lip line rises unevenly towards the dimples.
    function smile(t){return -61 + 5.25*t*t + 2.13*t + .49*cos(t*PI*2)-.76*t**6}
    for(const side of [-1,0,1]){
      surface(head,shade,60,8,(u,v,s)=>{
        const t=u*2-1,x=t*28,fade=max(0,1-t*t)**1.11;
        const top=smile(t),base=top-fade*(.73+s*4.3);
        const bow=3.12+1.04*bell(abs(t)-.27,.17)-.63*bell(t,.11);
        const y=side===1?top+bow*v*fade:side===-1?base-5.47*v*fade:mix(base,top,v);
        const z=front(x,y)+fade*(side?(1-v)*1.6+1.36*sin(v*PI):1.21)+.22;
        const color=side===1?0xc57866:side===-1?0xdf8274:0x59282b;
        return [x,y,z,color,.57+.31*sin(v*PI)+.51*v-.15*t*t];
      },jaw);
    }
    // Short, sparse stubble on the chin, philtrum and sides of the jaw.
    const hairs=[],ends=[];
    for(let n=0;n<16700;n++){
      const x=random()*136-68,y=-96+91*random();
      if(abs(x)>section(y)[1]-1 || random()>beard(x,y)*.67)continue;
      const z=front(x,y)+.37,d=.46+random()*.68;
      for(const [dx,dy] of [[-.119,0],[.119,0],[x*.011,-d-.77]]){
        hairs.push(x+dx,y+dy,z);
        ends.push(x+dx,y+dy-drop(x,y),z);
      }
    }
    const stubble=new T.BufferGeometry();
    stubble.setAttribute("position",new T.Float32BufferAttribute(hairs,3));
    stubble.morphAttributes.position=[new T.Float32BufferAttribute(ends,3)];
    jaw.push(mesh(head,stubble,new T.MeshBasicMaterial({color:0x503839,side:T.DoubleSide})));

    // The short sides grow into a swept, uneven forelock. Each lock is a
    // tapered ribbon with a curved cross section and a finer strand on top.
    function scalp(a,v){
      const c=cos(a),edge=-11+76*smooth((c-.06)/.83)+3*sin(5*a)+2*sin(12*a);
      const angle=mix(Math.asin((edge-10)/109),PI*.5,v);
      const r=cos(angle),s=sin(angle);
      return [80*sin(a)*r,10+111*s,-7+(104-3*c)*c*r];
    }
    surface(head,shade,104,30,(u,v)=>{
      const [x,y,z]=scalp((u-.5)*tau,v);
      return [x,y,z,0x23181a,.8+.5*sin(u*350)+.6*random()];
    });
    const locks=[],tones=[],order=[];
    function lock(path,width,tint){
      let previous=new T.Vector3(1,0,0);
      for(let i=0;i<=17;i++){
        const v=i/17,t=v*(path.length-1),p=new T.Vector3(...curve(path,t));
        const along=new T.Vector3(...curve(path,min(path.length-1,t+.024)))
          .sub(new T.Vector3(...curve(path,max(t-.024,0)))).normalize();
        const out=new T.Vector3(p.x,p.y-22,p.z+7).normalize();
        const across=out.clone().cross(along).normalize();
        if(i&&previous.dot(across)<0)across.negate();
        previous=across;
        const w=width*(.58+.49*sin(PI*v))*(1-smooth((v-.47)/.53));
        for(let j=0;j<=6;j++){
          const a=j/3-1,k=locks.length/3;
          const q=p.clone().addScaledVector(across,a*w).addScaledVector(out,w*(.73-a*a));
          locks.push(q.x,q.y,q.z);
          const glint=tint*(.61+.28*sin(j*8+v*3)+.49*random());
          tones.push(.027*glint,.015*glint,.013*glint);
          if(i&&j)order.push(k-8,k-7,k,k-8,k,k-1);
        }
      }
    }
    for(let i=0;i<150;i++){
      const a=tau*random(),k=(a>PI?a-tau:a),path=[],sway=random()*.33;
      for(let j=0;j<=6;j++){
        const v=j/6, [x,y,z]=scalp(k+sway*sin(v*PI),.02+.88*(1-v));
        const lift=sin(PI*v)*(4+3*sin(a*8+9*v));
        path.push([x*(1+lift*.013),y+lift*.43-4*v,z*(1+lift*.011)]);
      }
      lock(path,4+4.5*random(),.6+random()*.7);
    }
    for(let i=0;i<175;i++){
      const x=120*random()-60,y=119-.009*x*x+9*random(),wave=8*random(),z=81-.007*x*x;
      const reach=6*sin(x*.13)+12*random(),flick=16*random()-6;
      const tress=[[x-4,85,-27],[x-12,y-5,14],[x+flick,y+wave,35],
        [x+reach,y-7-wave,z-6],[x-7,y-24-wave,z+7],[x+flick,71+wave+reach*.57,z+9],
        [x+8+flick,64+wave+reach,z-3]];
      lock(tress,i%4===0?4.7+4*random():.6+2.9*random(),.52+1.08*random());
    }
    // Narrow, wavy flyaways break up the leading edge and the crown.
    for(let i=0;i<144;i++){
      const a=i/144,rise=18*random(),j=random()*21-9;
      const y=64+55*a,z=82-34*a,turn=25*sin(a*22);
      const path=[[-62,y-28,15],[-64-j*.6,y+rise-8,z-26],[-48,y+rise-8,z],
        [-31+turn*.35,y+rise+7+j,z+3],[-8,y+rise+j,z-3],[14,y+rise+6,z+8],
        [32+j,y+rise-2,z],[57,y+rise+j-23,z-30],[55,y-33,z-38]];
      lock(path,.19+random()**3*2.9,.37+1.35*random());
    }
    for(const s of [-1,1])for(let i=0;i<43;i++){
      const y=71+23*random(),w=random()*9+3,z=55*random();
      lock([[s*42,y,55],[s*59,y-w+6,63],[s*73,y-20+w,z+21],[s*75,y-36,z],
        [s*72,y-52-w,z-8],[s*69,y-59-w,z-21]],1+random()*5,.48+.91*random());
    }
    for(let i=0;i<78;i++){
      const x=54*sin(i*1.89),z=82-.007*x*x,a=10*random(),f=sin(x*.15)*9;
      lock([[x-19,86,z-12],[x-8,90+a,z+3],[x+7,81+a,z+11],
        [x+4,67+a+f,z+7],[x+9,60+a+f,z+2],[x+14,58+a+f,z-8]],
        .18+random()**3*3.3,.42+random()*.86);
    }
    const hair=new T.BufferGeometry();
    hair.setAttribute("position",new T.Float32BufferAttribute(locks,3));
    hair.setAttribute("color",new T.Float32BufferAttribute(tones,3));
    hair.setIndex(order);hair.computeVertexNormals();
    mesh(head,hair,shade);

    // Neck, dropped shoulder seams, folded hood and drawcords.
    const edge=matte(0x454451),cords=matte(0x17171e),tips=matte(0xf5bd45,.34);
    const neck=[[46,-40,50,-22],[49,-108,53,-21],[57,-141,60,-22],[83,-174,70,-24]];
    const chest=[[63,-124,62,-17],[110,-158,91,-18],[180,-181,108,-19],[221,-211,120,-16],
      [245,-271,126,-18],[260,-415,132,-20]];
    for(const profile of [neck,chest]){
      surface(body,shade,72,32,(u,v)=>{
        const [w,y,d,z]=curve(profile,v*(profile.length-1)),a=u*tau;
        const seam=sin(14*a+.17*y)+sin(11*a+.02*y);
        if(profile===neck)return [w*sin(a),y,z+cos(a)*d,0xda8e71,.34+.53*smooth((-100-y)/36)];
        return [w*sin(a),y,z+cos(a)*(d+2*seam),0x2a2934,.59+.38*smooth((-177-y)/60)];
      });
    }
    surface(body,shade,88,27,(u,v)=>{
      const a=tau*u,c=cos(a),t=tau*v,fold=sin(t),lip=cos(t);
      const radius=98+43*lip-12*fold+10*sin(a*3)*fold;
      return [radius*sin(a),-120-37*c-42*fold+7*lip-17*bell(sin(a),.28),
        radius*c-34+4*sin(3*a),0x32313c,.65+.33*lip+.12*sin(2*t+3*a)];
    });
    for(const side of [-1,1]){
      const s=side;
      cord(body,edge,[[s*148,-175,44],[s*166,-205,71],[s*178,-243,71],[s*197,-299,63]],1.75);
      cord(body,cords,[[s*41,-159,108],[s*38,-175,110],[s*40,-206,108],[s*45,-252,112],[s*39,-299,117]],3.4);
      ball(body,edge,[s*41,-159,105],[7,7,5]);
      cord(body,tips,[[s*39,-299,117],[s*38,-310,117]],3.45);
    }
    body.rotation.y=.23;
    let spoken,begin=0,beats=[],pauses=[];
    return function pose(t,text){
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
      head.rotation.set(.036+.064*nod+.016*sin(1.87*t),-.404+.068*sin(1.72*t)+.06*glance,-.136+.038*cos(1.11*t),"YXZ");
      body.position.y=-16+1.6*sin(t*1.77);
      const blink=smooth(1+min(b/.078,(.044-b)/.144));
      for(const part of lids)part.morphTargetInfluences[0]=blink;
      for(const part of jaw)part.morphTargetInfluences[0]=mouth;
      for(const brow of brows)brow.position.y=1.7*pulse(.5,.3)+1.2*pulse(2,.31)-.6*nod;
      eyeMap.offset.x=-.045-.052*glance+.015*Math.tanh(5*sin(t*2.35));
      eyeMap.offset.y=.012*nod+.009*sin(t*2.28);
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
    const pose=build(T,scene);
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
    canvas.addEventListener("webglcontextlost",lost);
    if(!calm)frame=requestAnimationFrame(tick);
    return ()=>{
      watch.disconnect();cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost",lost);
      scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
      renderer.dispose();release();
    };
  }
  return {mount};
})();
