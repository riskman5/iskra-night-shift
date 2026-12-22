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
  // In the garage, fetch the skin alongside the engine. A direct race
  // starts with the still and may never need a 3D portrait.
  function prepareTone(){
    if(!tone.src)tone.src=window.iskraNikitaTone;
  }
  if(location.hash!=='#race')prepareTone();
  const ready=()=>tone.complete&&tone.naturalWidth>0;
  function build(T,scene,portrait=false){
    let seed=127;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const group=parent=>{const o=new T.Group();parent.add(o);return o};
    const body=group(scene), head=group(body);
    head.name="Никита · голова";
    // Both draw ranges share the original vertices, normals, UVs and morphs.
    // Only the parking actor needs a second set of triangle indices.
    const ranges=[],fine=[];
    function distantRange(g,indices,coarse){
      const full=indices.length;
      g.setIndex(indices.concat(coarse));
      g.setDrawRange(0,full);
      ranges.push({g,full,coarse:coarse.length});
    }
    function grid(out,base,w,h,dx,dy){
      const stride=w+1;
      for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
        const a=base+y*stride+x,b=a+min(dx,w-x),row=min(dy,h-y)*stride;
        out.push(a,b,b+row,a,b+row,a+row);
      }
    }
    if(!portrait){
      let distant=false;
      scene.userData.updateDetail=(camera,talk)=>{
        const dx=camera.x-scene.position.x,dz=camera.z-scene.position.z;
        // Hysteresis prevents flicker as the camera slides around parked cars.
        const next=!talk&&dx*dx+dz*dz>(distant?2.45:2.85)**2;
        if(next===distant)return;
        distant=next;
        for(const {g,full,coarse} of ranges)g.setDrawRange(next?full:0,next?coarse:full);
        for(const o of fine)o.visible=!next;
      };
    }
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
    const lids=[], jaw=[];
    const skin=matte(0xffffff,.79);
    skin.vertexColors=true;
    // WebGL allocates immutable texture storage on first use. Never upload
    // a one-pixel stand-in and then change the size of that texture.
    function detach(){
      tone.removeEventListener('load',attachTone);
      tone.removeEventListener('error',detach);
      skin.removeEventListener('dispose',detach);
    }
    function attachTone(){
      detach();
      skin.color.setHex(0xffffff);
      const projection=new T.CanvasTexture(tone);
      projection.colorSpace=T.SRGBColorSpace;
      projection.anisotropy=4;
      skin.map=projection;
      skin.needsUpdate=true;
    }
    // Keep the person and his collision in sync even on a slow or failed
    // image request. A race using just the still needs no face texture.
    prepareTone();
    if(ready())attachTone();
    else {
      skin.color.setHex(0xd99a7c);
      if(!tone.complete){
        tone.addEventListener('load',attachTone);
        tone.addEventListener('error',detach);
        skin.addEventListener('dispose',detach);
      }
    }
    const expression={value:0};
    skin.onBeforeCompile=shader=>{
      shader.uniforms.liftBrow=expression;
      shader.vertexShader="varying vec3 local; uniform float liftBrow;\n"+shader.vertexShader.replace(
        "#include <morphtarget_vertex>","#include <morphtarget_vertex>\n"+
        "local=position;float brow=length((vec2(abs(position.x),position.y)-vec2(32.,17.))*vec2(.036,.105));"+
        "transformed.y+=liftBrow*(1.-smoothstep(.15,1.3,brow))*smoothstep(20.,51.,local.z);");
      shader.fragmentShader="varying vec3 local;\n"+shader.fragmentShader.replace(
        "#include <map_fragment>","#include <map_fragment>\n"+
        "float a=abs(local.x),edge=1.-smoothstep(52.,72.,a),facing=smoothstep(10.,56.,local.z);"+
        "float beard=smoothstep(30.,65.,a)*(1.-smoothstep(-61.,-20.,local.y));"+
        "vec3 base=mix(vec3(.689,.322,.265),vec3(.371,.21,.172),beard);"+
        "float nape=1.-smoothstep(-2.,8.,local.y+52.+.004*local.z*local.z);"+
        "float fade=(1.-smoothstep(-78.,-29.,local.z))*(1.-nape);"+
        "base=mix(base,vec3(.047,.031,.028),fade*smoothstep(-76.,-31.,local.y));"+
        "diffuseColor.rgb=mix(base,diffuseColor.rgb*vec3(.955,.96,1.05),edge*facing);"+
        "float blush=length((vec2(a,local.y)-vec2(36.,-24.))*vec2(.045,.065));"+
        "float warmth=(1.-smoothstep(.2,1.4,blush))+.63*smoothstep(93.,108.,local.z);"+
        "diffuseColor.rgb*=1.-vec3(.012,.124,.087)*warmth;"+
        "float temple=length((vec2(a,local.y)-vec2(57.,-11.))*vec2(.068,.048));"+
        "float flush=(1.-smoothstep(.15,1.25,temple))*facing;"+
        "diffuseColor.rgb*=1.-vec3(.085,.245,.178)*flush;"+
        "float orbit=length(vec2((a-30.)*.049,local.y*.078));"+
        "diffuseColor.rgb*=1.-vec3(.28,.35,.30)*(1.-smoothstep(.24,1.34,orbit))*facing;"+
        "float lower=local.y+9.4-.012*(a-28.)*(a-28.);"+
        "float lid=exp(-lower*lower*.34)*(1.-smoothstep(3.,16.,abs(a-31.)))*facing;"+
        "diffuseColor.rgb*=1.-vec3(.114,.178,.133)*lid;"+
        "float jaw=1.-smoothstep(-96.,-59.,local.y+.008*a*a);"+
        "diffuseColor.rgb*=1.-vec3(.135,.107,.068)*jaw;"+
        "diffuseColor.rgb*=1.-.32*(1.-smoothstep(-96.,-41.,local.y))*(1.-smoothstep(-28.,65.,local.z));"+
        "diffuseColor.rgb*=1.-.38*smoothstep(41.,71.,local.y);");
    };
    function mesh(parent,g,m){
      const o=new T.Mesh(g,m);
      parent.add(o);return o;
    }
    function ball(parent,m,p,axes){
      const o=mesh(parent,new T.SphereGeometry(1,26,18),m);
      o.position.set(...p);o.scale.set(...axes);return o;
    }
    function surface(parent,mat,w,h,point,motion,paired=false){
      const pos=[],uv=[],col=[],indices=[],target=[],relaxed=[],stride=w+1;
      const color=new T.Color();
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const u=i/w,v=j/h,p=point(u,v,0);
        pos.push(p[0],p[1],p[2]);
        if(motion){
          const next=point(u,v,1);
          target.push(next[0],next[1],next[2]);
          if(motion===jaw)relaxed.push(...atRest(p));
        }
        if(mat===skin){
          const shade=p[5]??1;
          col.push(shade,shade*shade**.31,shade*shade**.19);
        }else if(mat.vertexColors){
          color.setHex(p[3]).multiplyScalar(p[4]??1);
          col.push(color.r,color.g,color.b);
        }
        if(mat===skin){
          const x=p[0],y=p[1],a=abs(x);
          // Anatomical landmarks measured in head space. In particular the
          // nose, lip seam and chin must not slide when fitting the jaw.
          const brow=bell(y-18,9),lip=bell(y+65,8);
          const px=627+x*(5.96-.24*bell(y+37,12)*bell(a,23)-.14*lip*bell(a,40)
            +.36*brow*bell(a-14,11)+.13*brow*bell(a-56,11));
          // Keep the eye and lip creases on the articulated surfaces only.
          const orbit=bell(a-30,16)*bell(y,6.6);
          const py=479-6.07*y+18*smooth(-y/36)-26*smooth((-y-68)/36)
            +brow*(7*bell(a-30,15)-15*bell(a-50,9)+2*Math.sign(x))
            +lip*(1.4-11*bell(a-31,10))+(p[3]??(y>0?-36:39)*orbit);
          uv.push(px/1254,1-(p[4]??py)/1254);
        }else if(mat.map)uv.push(p[3],p[4]);
        const a=j*stride+i;
        if(i&&j&&(!paired||i%2))indices.push(a-stride-1,a-stride,a,a-stride-1,a,a-1);
      }
      const g=new T.BufferGeometry(), attribute=(array,n=3)=>new T.Float32BufferAttribute(array,n);
      g.setIndex(indices);g.setAttribute("position",attribute(pos));
      if(col.length)g.setAttribute("color",attribute(col));
      if(uv.length)g.setAttribute("uv",attribute(uv,2));
      if(motion)g.morphAttributes.position=[attribute(target)];
      if(relaxed.length)g.morphAttributes.position.push(attribute(relaxed));
      g.computeVertexNormals();
      const o=mesh(parent,g,mat);
      if(!portrait){
        if(paired)fine.push(o);
        else{
          const coarse=[],step=w>=88?3:2;
          grid(coarse,0,w,h,step,step);
          distantRange(g,indices,coarse);
        }
      }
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
    const skull=[[-111,.1,60,59],[-109,15,73,42],[-103,26,78,17],[-93,39,80,-7],
      [-83,50,82,-25],[-68,59,86,-47],[-52,65,88,-71],[-33,69,86,-89],[-13,70,82,-95],
      [4,70,81,-95],[20,71,85,-96],[43,71,85,-93],[63,68,81,-86],
      [80,59,69,-76],[98,39,44,-58],[110,7,9,-14],[111,.1,-2,-2.1]];
    function section(y){
      let n=1;
      while(n<skull.length-1 && skull[n][0]<y)n++;
      const h=skull[n-1][0];
      return curve(skull,n-1+max(0,min(1,(y-h)/(skull[n][0]-h))));
    }
    function cheek(x,y){
      const a=abs(x),side=Math.sign(x);
      const socket=bell(a-31,18)*bell(y,10);
      const fold=bell(a-(21-.44*(y+41)),4.2)*bell(y+53,15);
      return -8.4*socket + 4.7*bell(a-32,21)*bell(y-13,8)
        + 9.6*bell(a-41,20)*bell(y+23,17) + 5.7*bell(a-46,17)*bell(y+44,18)
        + 12.6*bell(x,12.5)*bell(y+20,25) + 15.6*bell(x+.6,13.7)*bell(y+37,11.8)
        + 3.2*bell(x,9)*bell(y+44,5.1)
        + 9.6*bell(a-16,5.8)*bell(y+39,7.2) - 1.75*bell(a-10,5.5)*bell(y+43,2.6)
        - 2.65*fold - (2.7+side*.65)*bell(a-32,4)*bell(y+58-side,7)
        + 1.2*bell(a-4,2.8)*bell(y+54,6) - 2.1*bell(x,15)*bell(y+79,5.5)
        + 4.3*bell(x,16)*bell(y+65,10) - .8*bell(a-26,6)*bell(y+62,9)
        + 3*bell(x,22)*bell(y+92,11);
    }
    function front(x,y,ring=section(y)){
      const [,r,f,b]=ring,c=sqrt(max(0,1-(x/r)**2));
      return f-.5*(f-b)*(1-c)*(1-.48*c)+smooth(c*2)*cheek(x,y);
    }
    function beard(x,y){
      const a=abs(x);
      return max(.94*bell(a-12,14)*bell(y+54+.12*a,5.6),
        bell(x,8)*bell(y+75,4),smooth((-y-75+.017*a*a)/15)*smooth((-y-5)/32));
    }
    function drop(x,y){return 4.7*smooth((-60-y)/17)*bell(x,39)}
    // At rest the cheek descends and releases the corner of the mouth.
    function atRest([x,y,z]){
      const a=abs(x),side=Math.sign(x),k=smooth((z-34)/37);
      const edge=bell(a-29,16)*bell(y+62,13),cheek=bell(a-40,19)*bell(y+38,20);
      return [x-side*k*edge*3.6,y-k*(edge*3.5+cheek*1.8-1.6*bell(x,29)*bell(y+68,15)),
        z+k*(3.6*edge-2.8*cheek+3.1*bell(x,19)*bell(y+64,10))];
    }
    const face=surface(head,skin,186,145,(u,v,s)=>{
      const angle=tau*(u-.5),y=mix(-110,111,v),ring=section(y);
      const [,r,f,b]=ring,c=cos(angle),x=r*sin(angle),a=abs(x);
      const z=c>0?front(x,y,ring):.5*(f+b+c*(f-b));
      const lower=smooth((-y-52)/56)*(1-smooth((z+2)/69));
      return [x,y-s*drop(x,y)*smooth(c)-lower*10,z];
    },jaw);
    face.name="Никита · лицо";
    // A continuous rolled helix surrounds the darker bowl of each ear.
    for(const side of [-1,1]){
      const ear=group(head);ear.position.set(side*73,-16,-5);ear.rotation.y=side*.94;
      surface(ear,shade,48,42,(u,v)=>{
        const a=tau*u,r=sin(PI*v),s=sin(a)*r,c=cos(a)*r;
        const x=16*c*(1+.36*s)+6*s,y=28.7*s;
        const rim=bell(r-.873,.116),fold=bell(r-.54-.075*sin(3*a),.114)*smooth(c+.56);
        const tragus=bell(c+.45,.247)*bell(s+.16,.263),canal=bell(c+.14,.26)*bell(s+.06,.34);
        const bowl=bell(c-.05,.39)*bell(s-.32,.38);
        const arch=bell(c-.24+.42*s,.13)*bell(s-.04,.51);
        const z=cos(PI*v)*6+(rim*4+fold*3.7+tragus*6.8+arch*4.2-2.1-2*canal-2*bowl)*smooth((.53-v)*8);
        return [x*side,y,z,0xdc8b75,.62+.29*rim+.26*fold+.31*tragus-.43*canal-.29*bowl+.38*arch+.24*smooth(-s*2)];
      });
    }
    // Both lids ride on the same curved cornea. Its texture stays put as the
    // aperture closes, keeping the iris circular through the whole blink.
    const iris=document.createElement("canvas");
    iris.width=iris.height=192;
    const ctx=iris.getContext("2d"), tint=ctx.createRadialGradient(96,96,0,96,96,79);
    for(const [t,col] of [[0,"#100e10"],[.172,"#140e11"],[.196,"#513127"],[.27,"#664734"],
      [.345,"#3d2920"],[.371,"#281f22"],[.398,"#9d9292"],[.51,"#d4cac4"],[1,"#c59f96"]])tint.addColorStop(t,col);
    ctx.fillStyle=tint;ctx.fillRect(0,0,192,192);
    for(let i=0;i<130;i++){
      const a=random()*tau;
      ctx.strokeStyle=random()<.5?"#140f1744":"#e2af6c33";
      ctx.beginPath();ctx.moveTo(96+15*cos(a),96+15*sin(a));ctx.lineTo(96+30*cos(a),96+30*sin(a));ctx.stroke();
    }
    ctx.fillStyle="#fffcf1";ctx.beginPath();ctx.ellipse(83,85,5.2,3.05,-.48,0,tau);ctx.fill();
    ctx.fillStyle="#ccd5de";ctx.beginPath();ctx.arc(106,88,2.4,0,tau);ctx.fill();
    ctx.strokeStyle="#f1dbc880";ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(96,96,23,.64,1.21);ctx.stroke();
    const eyeMap=new T.CanvasTexture(iris);eyeMap.colorSpace=T.SRGBColorSpace;
    const white=matte(0xebebed,.65);white.map=eyeMap;
    white.onBeforeCompile=shader=>{
      // Move the iris on the curved surface while keeping the eyelid shadow fixed.
      shader.uniforms.gaze={value:eyeMap.offset};
      shader.vertexShader="uniform vec2 gaze; varying vec2 aperture; attribute vec2 lidUv;\n"+shader.vertexShader.replace(
        "#include <morphtarget_vertex>","#include <morphtarget_vertex>\n"+
        "aperture=lidUv;vMapUv.y+=(transformed.y-position.y)/36.5;"+
        "float side=sign(position.x);vMapUv.x+=side*(.006+.04*smoothstep(.02,.115,-gaze.x*side)"+
        "-.02*smoothstep(.06,.14,gaze.x*side));");
      shader.fragmentShader="varying vec2 aperture;\n"+shader.fragmentShader.replace(
        "#include <map_fragment>","#include <map_fragment>\n"+
        "float end=smoothstep(.49,1.,abs(aperture.x));"+
        "diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.141,.129),end);"+
        "float lid=.62*smoothstep(.4,1.,aperture.y)+.21*end+.12*(1.-smoothstep(0.,.32,aperture.y));"+
        "diffuseColor.rgb*=(1.-lid)*mix(.42,1.,smoothstep(.32,.91,abs(normalize(vNormal).z)));");
    };
    for(const side of [-1,1]){
      const x0=side*30.9,y0=side*.21;
      function eye(u,v,blink){
        const d=2*u-1,x=x0+side*(d*14.75-.61);
        const arc=(1-d*d)**.77;
        const low=-2.78+.22*d+.15*side+blink*2.36;
        const top=8.04-1.12*d-.36*side-.67*d*d;
        const y=y0-1.83+.24*d+arc*mix(low,mix(top,low,blink),v);
        const z=front(x,y)+.34+arc*(4.12-.059*(y-y0)**2);
        return [x,y,z];
      }
      const lidUv=[];
      const cornea=surface(head,white,36,9,(u,v,s)=>{
        if(!s)lidUv.push(u*2-1,v);
        const [x,y,z]=eye(u,v,s);
        return [x,y,z,.5+(x-x0+side*.39)/36.5,.5+(y-y0+.13)/36.5];
      },lids);
      cornea.geometry.setAttribute("lidUv",new T.Float32BufferAttribute(lidUv,2));
      cornea.name="Никита · глаз";
      for(const lid of [-1,1]){
        surface(head,skin,36,14,(u,v,s)=>{
          const [x,h,z]=eye(u,lid===1?1:0,s);
          const taper=.34+.66*sin(PI*u);
          const y=h+lid*v*(lid===1?10+8*s:6.5)*taper;
          const d=front(x,y);
          const crease=lid>0?1.02*bell(v-.34,.118):.36*bell(v-.71,.14);
          const depth=mix(z+.11,d-.28,smooth(v))+(.95*sin(v*PI)-crease)*taper;
          const fold=lid>0?.53*bell(v-.34,.11):.13*bell(v-.7,.19);
          const shadow=1-taper*(fold+(lid>0?.44:.23)*bell(v,.22));
          return [x,y,depth,-lid*(1-v)*(12+8*(1-2*u)**2),null,shadow];
        },lids);
      }
      for(const lid of [0,1])surface(head,shade,36,2,(u,v,s)=>{
        const [x,y,z]=eye(u,lid,s);
        const rim=sin(PI*u)**.52;
        return [x,y+(lid?v*(.7+.58*u)-.08:-v*.71)*rim,z+.38+v*.16,
          lid?0x573a32:0xb97360,.65+v*.91];
      },lids);
      // One mesh per eyelid, with a separate strip for each lash.
      surface(head,shade,67,3,(a,v,s)=>{
        const col=Math.round(a*67),i=col>>1;
        const u=.13+.82*(i+.22*sin(43*i))/34;
        const length=(2.7+.83*sin(17*i))*sin(PI*u)**.52;
        const [x,y,z]=eye(u,1,s);
        const offset=(col%2-.5)*.23*(1-v)+v*u*1.77;
        return [x+side*offset,y+.13+length*v*(.1+.44*v-.96*s),
          z+.43+length*v*(1-.28*v),0x543b32,.75+.62*v];
      },lids,true);
    }

    // The lip line rises unevenly towards the dimples.
    function smile(t){return -64.55+1.13*t*t+.71*t+.14*cos(t*PI*2)+.9*t**6}
    for(const side of [-1,0,1]){
      surface(head,side?skin:shade,60,8,(u,v,s)=>{
        const t=u*2-1,x=t*29.9,fade=max(0,1-t*t)**.89;
        const top=smile(t),base=top-fade*(.48+s*4.7);
        const bow=3.1+.77*bell(abs(t)-.3,.19)-.41*bell(t,.12);
        const y=side===1?top+bow*v*fade:side===-1?base-6.35*v*fade:mix(base,top,v);
        const z=front(x,y)+fade*(side?(1-v)*.91+(side===1?.54:.86)*sin(v*PI)-.15*v:.89)+.09;
        if(side){
          const seam=889-(26+7*t)*t*t;
          return [x,y,z,0,seam-side*(1+v*fade*(side===1?22:38))];
        }
        return [x,y,z,0x84382e,.78+.29*sin(v*PI)+.24*v-.13*t*t];
      },jaw);
    }
    // Short, sparse stubble on the chin, philtrum and sides of the jaw.
    const hairs=[],ends=[];
    for(let n=0;n<21200;n++){
      const x=random()*136-68,y=-102+97*random();
      if(abs(x)>section(y)[1]-1 || random()>beard(x,y)*(.16+.27*smooth((abs(x)-45)/18)))continue;
      const z=front(x,y)+.37,d=.29+random()*.69;
      for(const [dx,dy] of [[-.107,0],[.107,0],[x*.011,-d-.52]]){
        hairs.push(x+dx,y+dy,z);
        ends.push(x+dx,y+dy-drop(x,y),z);
      }
    }
    const stubble=new T.BufferGeometry();
    stubble.setAttribute("position",new T.Float32BufferAttribute(hairs,3));
    const idle=[];
    for(let i=0;i<hairs.length;i+=3)idle.push(...atRest(hairs.slice(i,i+3)));
    stubble.morphAttributes.position=[new T.Float32BufferAttribute(ends,3),new T.Float32BufferAttribute(idle,3)];
    const whiskers=mesh(head,stubble,new T.MeshBasicMaterial({color:0x77514a,side:T.DoubleSide}));
    jaw.push(whiskers);fine.push(whiskers);

    // The part sits on the temple. The hairline follows the forehead,
    // drops into narrow sideburns, then tapers into the nape below the ear.
    function hairline(a){
      const c=cos(a);
      return 9+56*smooth((c-.35)/.48)-13*bell(c-.24,.126)
        -63*smooth((.05-c)/.87)+3.6*sin(5*a)+2.7*sin(12*a)+1.1*sin(51*a);
    }
    function scalp(a,v){
      const edge=hairline(a);
      const theta=mix(Math.asin((edge-6)/104),PI*.5,v);
      const y=6+104*sin(theta),ring=section(y),[,r,f,b]=ring,c=cos(a);
      const x=r*sin(a),z=c>0?front(x,y,ring):.5*(f+b+c*(f-b));
      const width=cos(theta)*(.69+3.45*smooth(v*2)+6*smooth((y-22)/49)*smooth(v*4));
      return [x+width*sin(a),y+9*smooth((y-31)/76),z+c*width];
    }
    surface(head,shade,128,34,(u,v)=>{
      const [x,y,z]=scalp((u-.5)*tau,v);
      return [x,y,z,0x211917,.62+.29*sin(u*340)+.6*random()+.94*(1-smooth(v*8))];
    });

    // Ribbons run along the grain: cropped sides flow back behind the
    // ears, while the forelock rises and rolls across to his right.
    const locks=[],tones=[],order=[],fiber=[],coarseHair=[];
    function lock(path,width,tint,steps){
      const edges=width>1.82?4:2;
      if(!portrait&&width>.91)grid(coarseHair,locks.length/3,edges,steps,edges/2,4);
      let previous=new T.Vector3(1,0,0);
      for(let i=0;i<=steps;i++){
        const v=i/steps,t=v*(path.length-1),p=new T.Vector3(...curve(path,t));
        const along=new T.Vector3(...curve(path,min(path.length-1,t+.024)))
          .sub(new T.Vector3(...curve(path,max(t-.024,0)))).normalize();
        const out=new T.Vector3(p.x,p.y-22,p.z+7).normalize();
        const across=out.clone().cross(along).normalize();
        if(i&&previous.dot(across)<0)across.negate();
        previous=across;
        const w=width*(.11+.95*sin(PI*v)**.68)*(1-smooth((v-.58)/.42));
        const shade=tint*(.61+.56*sin(v*PI)+.085*random());
        for(let j=0;j<=edges;j++){
          const a=j*2/edges-1,k=locks.length/3;
          const q=p.clone().addScaledVector(across,a*w).addScaledVector(out,w*(.27-.42*a*a));
          locks.push(q.x,q.y,q.z);
          fiber.push(a*width,tint+v);
          const glint=shade*(.89+.16*cos(a*3+v*4));
          tones.push(.0215*glint,.0128*glint,.0118*glint);
          if(i&&j)order.push(k-edges-2,k-edges-1,k,k-edges-2,k,k-1);
        }
      }
    }
    for(let i=0;i<470;i++){
      const s=i%2?1:-1,a=s*(.57+random()*2.58),height=random()**1.5;
      const path=[],part=(.22+.46*random())*s,amp=.9+(3.5+3*height)*random();
      for(let j=0;j<=6;j++){
        const t=j/6,angle=a+part*t+.026*sin(t*7+a*13);
        const [x,y,z]=scalp(angle,max(0,height*.72+.106*t+.064*sin(t*PI+a*6)*height));
        const d=amp*sin(PI*t)*(1+sin(a*9+5*t)*.31);
        path.push([x+d*sin(angle),y+.65*d-1.6*(1-t),z+d*cos(angle)]);
      }
      lock(path,.18+2.9*random()**1.51,.42+random()*.83,14);
    }
    // Small groups of contiguous strands share a crest, rather than a
    // separate spike for each hair. Their ends settle into the crown.
    for(let i=0;i<358;i++){
      const a=mix(-1.06,1.02,random()),[x,y,z]=scalp(a,0);
      const bend=sin(7.5*a-1),sweep=cos(a*3+1),wave=sin(17*a+2);
      const strong=1-smooth((abs(a)-.58)/.52);
      const w=strong*(.75+random()*.31);
      const reach=w*(12+6*bend+7*wave+random()*8);
      const lift=w*(3+7*sweep+6*wave+7*random())-6*smooth(-a/.57);
      const turn=-21*w-8*sin(2.4*a)+9*bend;
      const root=random()*4-2;
      const path=[[x,y+root-3,z-3],
        [x+turn*.09,y+root+2.2,z+2],
        [x+turn*.28,y+6+lift*.27,z+reach*.46+4],
        [x+turn*.6,y+12+lift*.53,z+reach*.51+1],
        [x+turn,y+21+lift,z+reach*.22-7],
        [x+turn*1.06,y+27+lift*.84,z-22],
        [x+turn*.96,y+30+lift*.68,z-39],
        [x*.81+turn,y+33+lift*.41,z-66],
        [x*.65+turn*.76,y+23+lift*.35,z-95]];
      lock(path,.16+random()**2*3.76,.48+random()*.75,24);
    }
    for(let i=0;i<176;i++){
      const a=random()*tau,v=.66+.25*random(),path=[];
      const lift=3.1+random()*5,j=sin(a*7);
      for(let k=0;k<=7;k++){
        const t=k/7;
        const [x,y,z]=scalp(a-t*(.64+.16*j),v+.095*sin(t*PI));
        path.push([x,y-2+lift*sin(t*PI),z]);
      }
      lock(path,.18+random()*2.6,.53+random()*.8,17);
    }
    for(let i=0;i<120;i++){
      const a=mix(-.83,.91,random()),[x,y,z]=scalp(a,0);
      const sway=7*sin(a*7)+random()*6;
      lock([[x+7,y+13,z-6],[x+5,y+11,z+4],[x,y+6,z+7],
        [x-3,y,z+6],[x-4+sway*.5,y-3,z+5],[x-2+sway,y-4-4*random(),z+4]],
        .09+random()**2*.79,.53+random(),16);
    }
    // Fine hairs swept across the rolled front of the quiff.
    for(let i=0;i<128;i++){
      const x=63*random()-24,h=9*random(),k=cos(.13*x),z=78-.008*x*x;
      const y=70-.003*x*x;
      lock([[x+9,y-4,z-6],[x+5,y+h,z+4],[x-7,y+h+8+k*3,z+10],
        [x-18,y+13+h,z+8],[x-26,y+15+h+k*4,z+4],[x-30,y+14+h,z-3],
        [x-37,y+9+h,z-18],[x-37,y,z-30]],.12+random()**2*1.72,.44+random()*.98,19);
    }
    // Broken edge of the taper at each temple.
    for(let i=0;i<135;i++){
      const s=i%2?1:-1,a=s*(.72+random()*.78);
      const [x,y,z]=scalp(a,0),d=random()*7;
      lock([[x+s*2,y+12,z-7],[x+s*1.9,y+8,z-3],[x+s*1.1,y+2,z],
        [x+s*.76,y-d*.7,z+1],[x-.4*s,y-d,z+3]],.15+random()*.65,.58+random()*.52,9);
    }
    for(let i=0;i<107;i++){
      const x=45*random()-17,j=sin(x*.19),y=100+5*j+random()*7,z=52+.7*x+random()*16;
      lock([[x+15,y-20,z],[x+5,y-5,z+6],[x-7,y+6,z+3],[x-19,y+8+3*j,z-2],
        [x-28,y+4+j*4,z-13],[x-30,y-4,z-26],[x-26,y-11,z-38]],
        .12+random()**2*1.43,.44+random()*.88,19);
    }
    // Bundles follow shared arcs. Vary their tips without separating the roots.
    function wave(path,count,radius){
      for(let i=0;i<count;i++){
        const a=tau*random(),r=radius*sqrt(random()),spread=random()-.5;
        const dx=r*cos(a),dz=r*sin(a);
        const strand=path.map(([x,y,z],j)=>{
          const t=j/(path.length-1),k=sin(PI*t);
          return [x+dx+spread*t*6,y+dz*.7+spread*(k*3+10*t*t*t),z+dz+dx*.38*k];
        });
        lock(strand,.12+random()**2*1.45,.53+random()*1.14,22);
      }
    }
    wave([[-61,44,12],[-57,69,44],[-52,80,62],[-47,73,73],[-50,57,73],
      [-50,45,68],[-45,36,71],[-36,33,76]],24,3.8);
    wave([[-49,66,33],[-36,89,61],[-21,88,84],[-24,76,88],[-30,65,84],
      [-29,57,82],[-21,54,84]],16,5.6);
    wave([[37,69,56],[39,87,73],[27,94,83],[13,86,89],[10,70,88],
      [15,60,85],[24,56,81]],12,5.1);
    wave([[-20,95,24],[-41,100,49],[-51,83,57],[-55,67,53],[-64,60,39],
      [-72,64,23],[-73,71,16]],34,6.8);
    wave([[-36,83,33],[-29,102,51],[-7,111,70],[9,100,83],[7,84,86],
      [-4,75,92],[-15,77,93]],32,7.5);
    wave([[25,80,31],[15,111,46],[-2,119,38],[-7,126,31],
      [-6,132,34],[-2,135,39]],21,4.9);
    wave([[41,81,39],[46,99,47],[39,111,61],[25,118,61],[17,124,54],
      [13,124,50],[6,124,44]],26,7.8);
    wave([[-32,93,15],[-25,116,31],[-13,123,36],[-6,117,49],[-4,110,60],
      [-9,105,72],[-20,103,71]],33,8);
    wave([[55,50,37],[59,72,48],[48,88,62],[52,93,53],[64,84,42],
      [68,70,27],[67,61,24]],35,6.8);
    // At the sides, follow the curvature of the head past the temple.
    for(const side of [-1,1])for(let n=0;n<10;n++){
      const path=[];
      const a=.87+.31*(n%4),h=.14+.115*n;
      for(let k=0;k<=8;k++){
        const t=k/8,phase=PI*t,angle=side*(a+.73*t);
        const v=min(.9,.06+h*.52+.12*t+.078*sin(phase*2.02+n*1.7));
        const [x,y,z]=scalp(angle,v),d=-6+(10.3+2.6*sin(n*16))*sin(phase);
        path.push([x+d*sin(angle),y+d*.68,z+d*cos(angle)]);
      }
      wave(path,15,3.8);
    }
    for(const s of [-1,1])for(let i=0;i<62;i++){
      const k=random(),z=15+17*k,h=10*k-14+random()*4;
      lock([[s*68,31,z+3],[s*71,20,z+2],[s*71.8,7,z],
        [s*71,h+4,z+1],[s*70,h,z+3]],.19+.44*random(),.58+.51*random(),10);
    }
    wave([[-45,70,37],[-47,87,56],[-48,91,66],[-39,82,75],[-33,69,82],
      [-35,60,80],[-40,55,78]],19,6);
    wave([[-5,80,54],[-9,99,66],[-26,101,77],[-36,93,76],[-44,79,73],
      [-43,65,78],[-37,61,79]],19,5.6);
    wave([[23,92,18],[29,114,42],[25,122,50],[18,125,53],[10,122,52],
      [3,118,46],[1,115,41]],16,4.7);
    const hair=new T.BufferGeometry();
    hair.setAttribute("position",new T.Float32BufferAttribute(locks,3));
    hair.setAttribute("color",new T.Float32BufferAttribute(tones,3));
    hair.setAttribute("uv",new T.Float32BufferAttribute(fiber,2));
    hair.setIndex(order);hair.computeVertexNormals();
    if(!portrait)distantRange(hair,order,coarseHair);
    const strand=matte(0xffffff,.74);
    strand.vertexColors=true;
    strand.onBeforeCompile=shader=>{
      shader.vertexShader="varying vec2 fiber;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\n fiber=uv;");
      shader.fragmentShader="varying vec2 fiber;\n"+shader.fragmentShader.replace(
        "#include <color_fragment>","#include <color_fragment>\n"+
        "float t=fiber.x*12.+sin(fiber.y*11.);"+
        "float strands=.29*sin(t)+.16*sin(t*1.7)+.31*cos(t*.49);"+
        "float grain=.18*sin(.34*t)+.21*cos(.22*t+fiber.y*8.);"+
        "diffuseColor.rgb*=1.+strands*(1.-smoothstep(2.,8.,fwidth(t)))+grain*(1.-smoothstep(7.,23.,fwidth(t)));");
    };
    mesh(head,hair,strand).name="Никита · волосы";

    // Neck, dropped shoulder seams, folded hood and drawcords.
    const edge=matte(0x454451),cords=matte(0x17171e),tips=matte(0xf5bd45,.34);
    const neck=[[48,-40,50,-22],[54,-108,56,-17],[60,-141,64,-22],[83,-174,70,-24]];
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
      fine.push(ball(body,edge,[s*41,-159,105],[7,7,5]));
      cord(body,tips,[[s*39,-299,112],[s*38,-310,112]],3.45);
      const shoulder=group(body);
      shoulder.position.set(s*177,-247,-19);
      shoulder.rotation.z=s*.173;
      sleeve(shoulder,[[66,6,16],[53,44,52],[15,66,79],[-56,72,80],[-185,60,66],[-257,61,61],[-297,55,54],[-325,7,13]]);
      fine.push(cord(shoulder,edge,[[-s*17,55,31],[-s*17,32,63],[-s*19,-15,78],[-s*19,-52,76]],1.35));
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
      head.rotation.set((portrait?.024:mix(.036+.29*attention,-.029,focus))+.049*nod+.016*sin(1.87*t),
        (portrait?-.517:mix(turn*.71,-.344,focus))+.051*sin(1.72*t)+.06*glance,
        (portrait?.111:mix(-.053,.076,focus))+.027*cos(1.11*t),"YXZ");
      body.position.y=(portrait?-16:1658)+1.6*sin(t*1.77);
      const blink=smooth(1+min(b/.078,(.044-b)/.144));
      const alert=max(pulse(.5,.3),.75*pulse(2,.31),attention*(1-focus)*.45);
      const relaxed=(portrait?.08:.87-.73*focus)+.095*mouth;
      const squint=(.285-.156*relaxed)*(1-alert);
      for(const part of lids)part.morphTargetInfluences[0]=mix(squint,1,blink);
      for(const part of jaw){
        part.morphTargetInfluences[0]=mouth;
        part.morphTargetInfluences[1]=relaxed;
      }
      expression.value=1.7*pulse(.5,.3)+1.2*pulse(2,.31)-.6*nod;
      eyeMap.offset.x=(portrait?-.059:mix(-.026*turn,-.053,focus))-.042*glance+.014*Math.tanh(5*sin(t*2.35));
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
    scene.add(new T.HemisphereLight(0xfffaf7,0xf1dbd6,1.61));
    key(0xfff4f3,2.45,-4,3,5);key(0x99bffa,1.73,5,2,-3);key(0xffdda1,1.46,-3,4,-4);
    const pose=build(T,scene,true);
    const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start=performance.now(),frame,last=-100;
    function draw(now){
      if(!ready()){if(!canvas.style.backgroundImage)fallback();return}
      if(canvas.style.backgroundImage)release();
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
