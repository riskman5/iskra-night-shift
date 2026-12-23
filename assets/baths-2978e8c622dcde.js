/* Flooded gallery on the empty floor. Distances are in metres, y=0 is the waterline. */
window.iskraBaths=(()=>{
  const {PI,cos,sin,abs,min,max,hypot}=Math;
  const near=-13.5,far=-62.1,span=13.5,sky=7.6,front=-16.2;
  const pools=[-24.3,-40.5,-56.7],pillars=[-9.5,-3.55,3.55,9.5];
  const steps=(x,z)=>x<-10.33&&x>-13.51&&z< -30.01&&z> -39.58?
    min(4.071,(-z-30.01)*.485):0;
  const landing=p=>steps(p.x,p.z)>3.92;
  const blocked=(x,z,old)=>{
    if(z>near+.54||z<far-.54||abs(x)>span+.01)return false;
    if(abs(x)>1.65&&(abs(z-near)<.56||abs(z-far)<.56))return true;
    if(abs(x)>span-.55)return true;
    if((abs(z+21.6)<.62&&x< -2.05&&x> -3.58)||(abs(z+37.8)<.62&&x>2.05&&x<3.58))return true;
    const axis=Math.round((z-front)/5.4);
    if(abs(z-front-axis*5.4)<.94&&pillars.some(p=>abs(x-p)<.94))return true;
    if(x<-10.06&&z< -31.1&&z> -40.05){
      const standing=steps(old.x,old.z)>0;
      if(!standing||x>-10.74||z< -39.01)return true;
    }
    return x>11.76&&abs(z+27.1)<1.17;
  };
  const depthZone=p=>abs(p.x)<span&&p.z>=far&&p.z<=near;
  function turn(p){
    if(!depthZone(p))return null;
    if(abs(p.x)<1.52)return {x:0,z:far-2.7};
    if(steps(p.x,p.z))return {x:-11.82,z:-29.7};
    // Cross between two rows of piers, then follow the light to the far opening.
    const lane=min(-14.6,max(-60.98,front+2.7+5.4*Math.floor((p.z-front)/5.4)));
    if(abs(lane-p.z)>.85)return {x:p.x,z:lane};
    return {x:0,z:lane};
  }
  function open(T,scene,camera,reduce,touch,eco=false){
    const hall=new T.Group();scene.add(hall);
    const reflection=new T.WebGLRenderTarget(640,360),eye=new T.PerspectiveCamera();
    const focus=new T.Vector3(),clock={value:0},waves=Array.from({length:6},()=>new T.Vector3(0,0,-10));
    const notes=new T.Vector3(),hits=[false,false,false];
    // Ceramic grout, light projected by the caustic surface and low-lying mist are
    // evaluated in world space so the mirror and main view share the same light.
    const film=`
      uniform float t;
      uniform vec3 notes;
      float sq(float x){return x*x;}
      float sat(float x){return clamp(x,0.,1.);}
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),a=fract(p);
        a=a*a*(3.-2.*a);
        return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),
          mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
      }
      float ceramic(vec2 uv){
        vec2 edge=abs(fract(uv)-.5);
        vec2 fw=max(fwidth(uv),vec2(.002));
        vec2 tile=1.-smoothstep(.471-fw*.48,.471+fw*.48,edge);
        float g=tile.x*tile.y;
        float variance=hash(floor(uv));
        float bevel=clamp((edge.x+edge.y-.6)*2.,0.,1.);
        return mix(.58+g*(.39+.074*variance)+g*bevel*.056,.982,smoothstep(.22,1.,max(fw.x,fw.y)));
      }
      float lens(vec2 p){
        p+=.28*sin(p.yx*2.7+t*.71)+.14*sin(p.yx*4.4-t*.59);
        vec2 a=sin(p*3.1+sin(p.yx*2.6+t*.43)+t*.19);
        vec2 b=sin(p.yx*4.8+a+vec2(-.66,.47)*t);
        float w=abs(a.x+a.y+.42*(b.x+b.y));
        return .056/(w*w*9.+.088);
      }
      float shaft(vec3 p){
        vec2 a=vec2(p.x-1.6*p.y/7.6,mod(p.z+32.4,16.2)-8.1);
        return dot(a,a);
      }
      float note(vec3 p){return p.z>-32.4?notes.x:p.z>-48.6?notes.y:notes.z;}
      vec3 air(vec3 rgb,vec3 p,float d){
        float low=exp(-max(.0,p.y)*.71);
        float veil=1.-exp(-.00177*d*d-.003*d-low*.014*d);
        float scud=noise(p.xz*.19+vec2(t*.06,-.031*t));
        vec3 fog=vec3(.426,.65,.79)+.143*scud;
        float windows=exp(-.047*shaft(p));
        return mix(rgb,fog,veil)+vec3(.44,.67,.75)*windows*low*sat(d*.09)*(.08+.17*scud);
      }`;
    const uniforms={t:clock,notes:{value:notes}};
    const ceramic=new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,
      vertexShader:`
        attribute vec2 finish;
        varying vec2 st,v;
        varying vec3 pos,n;
        void main(){
          pos=position;n=normal;st=uv;v=finish;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,
      fragmentShader:film+`
        varying vec3 pos,n;
        varying vec2 st,v;
        void main(){
          vec3 p=pos;float d=distance(cameraPosition,p);
          vec3 N=normalize(n),eye=normalize(cameraPosition-p);
          float lamp=shaft(p),light=exp(-lamp*.082);
          float hall=1.-smoothstep(3.,6.,abs(p.x));
          float fringe=exp(-sq(abs(p.x)-11.4)*.43);
          float alcove=sq(sin((p.z+16.2)*.582));
          float bounce=.104+.79*light+.137*hall;
          float water=exp(-p.y*.98);
          float windowLight=fringe*alcove;
          float facing=.64+.36*dot(N,normalize(vec3(.32,1.,-.24)));
          vec3 beam=normalize(vec3(1.6-p.x,7.6-p.y,-mod(p.z+32.4,16.2)+8.1));
          facing*=.71+.77*max(dot(N,beam),.0);
          float shade=1.-.52*pow(sat(p.y/7.6),7.);
          float joints=ceramic(st*6.5);
          float m=v.x;
          vec3 base=vec3(.75,.833,.848);
          if(m>.5)base=vec3(.039,.145,.257);
          if(m>1.5)base=vec3(.84,.715,.49);
          vec3 col=base*vec3(.81,.985,1.08)*bounce*facing*shade;
          col+=base*vec3(.14,.46,.54)*water*(.29+lens(st*1.6)*1.8);
          col+=base*vec3(1.,.84,.63)*windowLight*1.21;
          col+=base*vec3(.64,.88,1.)*exp(-lamp*.22)*1.24;
          col+=vec3(.16,.33,.41)*exp(-.23*lamp)*max(0.,dot(N,beam));
          float edge=abs(mod(p.z+18.9,5.4)-2.7);
          col*=.64+.36*smoothstep(.35,1.04,edge+.8*abs(N.z));
          col*=joints*v.y*(.929+noise(st*1.2)*.125);
          float polish=pow(sat(1.-abs(dot(N,eye))),3.);
          col+=joints*vec3(.19,.254,.29)*polish*(.35+.65*light);
          col*=.80+.20*smoothstep(.0,.11,abs(p.y));
          if(m>2.5)col=vec3(1.8,1.56,1.25);
          if(m>3.5)col=vec3(2.,2.2,2.4);
          if(m>4.5)col=vec3(.01,.033,.065);
          if(m>5.5)col=vec3(.008,.015,.023);
          gl_FragColor=vec4(air(col,p,d),1.);
          #include <colorspace_fragment>
        }`
    });
    const pos=[],norm=[],uv=[],finish=[],idx=[];
    const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    function face(a,b,c,d,normal,m=0,ao=1,st){
      const offset=pos.length/3;
      for(const p of [a,b,c,d]){
        pos.push(...p);norm.push(...normal);finish.push(m,ao);
      }
      const u=dist(a,b),v=dist(a,d);
      uv.push(...(st||[0,0,u,0,u,v,0,v]));
      idx.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
    }
    function brick(x,y,z,w,h,d,m=0,ao=1){
      const a=x-w/2,b=x+w/2,i=y-h/2,j=y+h/2,c=z-d/2,e=z+d/2;
      for(const s of [-1,1]){
        const u=s<0?a:b,v=s<0?i:j,r=s<0?c:e;
        face([a,i,r],[b,i,r],[b,j,r],[a,j,r],[0,0,s],m,ao);
        face([u,i,c],[u,i,e],[u,j,e],[u,j,c],[s,0,0],m,ao);
        face([a,v,c],[b,v,c],[b,v,e],[a,v,e],[0,s,0],m,ao);
      }
    }
    // A continuous tiled soffit, with a second, slightly proud ring of voussoirs.
    function arch(x,z,r,y,depth,along,cap=sky){
      const point=(u,h,v)=>along?[x+v,h,z+u]:[x+u,h,z+v];
      const normal=(u,h,v)=>along?[v,h,u]:[u,h,v];
      const cuts=32;
      for(let k=0;k<cuts;k++){
        const a=PI*k/cuts,b=PI*(k+1)/cuts,l=r*cos(a),h=y+r*sin(a),L=r*cos(b),H=y+r*sin(b);
        const s=r*a,t=r*b;
        face(point(l,h,-depth),point(L,H,-depth),point(L,H,depth),point(l,h,depth),
          normal(-cos((a+b)*.5),-sin((a+b)*.5),0),0,.64,[s,0,t,0,t,depth*2,s,depth*2]);
        for(const f of [-1,1]){
          const side=depth*f,fn=normal(0,0,f);
          face(point(l,h,side),point(L,H,side),point(L,cap,side),point(l,cap,side),
            fn,0,.92,[l,h,L,H,L,cap,l,cap]);
          const edge=(angle,rad)=>point(rad*cos(angle),y+rad*sin(angle),side+.012*f);
          face(edge(a,r),edge(b,r),edge(b,r+.154),edge(a,r+.154),fn,0,1.18,[s,0,t,0,t,.154,s,.154]);
        }
      }
    }
    // Three rows of clerestories and roof wells, centred on the pools of light.
    brick(0,sky+.22,(far+near)/2,27,.44,near-far,0,.69);
    for(const z of pools){
      for(let j=0;j<64;j++){
        const a=PI*j/32,b=PI*(j+1)/32;
        const p=(u,r,y)=>[1.6+r*cos(u),y,z+r*sin(u)];
        face(p(a,2.38,7.58),p(b,2.38,7.58),p(b,2.38,7.16),p(a,2.38,7.16),
          [cos(a),0,sin(a)],0,.88,[a*2.38,0,b*2.38,0,b*2.38,.42,a*2.38,.42]);
        face(p(a,2.38,7.16),p(b,2.38,7.16),p(b,2.12,7.16),p(a,2.12,7.16),[0,-1,0]);
        face(p(a,2.12,7.16),p(b,2.12,7.16),p(b,2.12,7.56),p(a,2.12,7.56),[0,0,1],4);
        face(p(a,2.13,7.55),p(b,2.13,7.55),[1.6,7.55,z],[1.6,7.55,z],[0,-1,0],4);
      }
    }
    function plinth(x,z){
      brick(x,3.8,z,.98,7.6,.98);
      for(const [y,w,h,m] of [[.079,1.21,.198,1],[.22,1.13,.09,0],[.30,1.03,.084,1],
        [2.91,1.02,.08,0],[3.04,1.12,.18,0],[3.162,1.22,.08,0]])brick(x,y,z,w,h,w,m);
    }
    for(const x of pillars){
      for(let k=0;k<=8;k++){
        const z=front-k*5.4;
        plinth(x,z);
        if(k<8)arch(x,z-2.7,2.21,3.19,.47,true);
        else brick(x,3.8,z-1.6,.91,7.6,2.3);
        if(k===0)brick(x,3.8,z+1.6,.91,7.6,2.3);
      }
    }
    for(const z of [-21.6,-37.8,-54]){
      arch(0,z,3.06,3.19,.44,false);
      for(const s of [-1,1])arch(s*6.525,z,2.485,3.19,.44,false);
    }
    // Keep the entire outer shell contiguous so a side view from the
    // office can submit just these walls, without duplicating buffers.
    const shellStart=idx.length;
    for(const s of [-1,1]){
      const x=s*13.42;
      brick(x,3.8,-37.8,.22,7.6,48.6,0,.81);
      brick(s*13.25,.46,-37.8,.06,.154,48.6,1);
      for(let k=0;k<8;k++){
        const z=front-2.7-k*5.4;
        brick(s*13.33,4.14,z,.18,5.51,3.23,0,.82);
        brick(s*13.2,4.1,z,.1,4.88,2.77,(k+(s<0?1:0))%3===0?3:1);
        for(let i=-1;i<=1;i++)brick(s*13.1,4.1,z+i*.7,.13,4.89,.063);
        for(let i=0;i<5;i++)brick(s*13.1,2.12+i,z,.13,.057,2.79);
        brick(s*12.98,1.55,z,.8,.21,3.3);
      }
      for(const z of [near,far]){
        brick(s*7.8,3.8,z,11.43,7.6,.24);
        brick(s*7.8,.46,z,11.43,.154,.28,1);
      }
    }
    for(const z of [near,far]){
      arch(0,z,2.085,1.36,.16,false);
      brick(0,5.31,z+(z===near?.22:-.22),4.59,4.7,.16,0,.79);
      for(const s of [-1,1]){
        brick(s*2.08,.7,z,.14,1.4,.344,0,1.14);
        brick(s*2.08,.082,z,.21,.164,.422,1);
      }
      brick(0,.026,z,4.28,.052,.5,1);
      brick(0,.041,z,4.15,.027,.29,0);
    }
    const shellCount=idx.length-shellStart;
    // A flooded staircase climbs into a sealed wall. Its twin hangs upside down.
    for(let i=0;i<23;i++){
      const h=(i+1)*.177;
      brick(-11.82,h*.5,-30.45-i*.365,2.76,h,.366,0,.94);
      brick(-11.82,h-.026,-30.26-i*.365,2.8,.058,.044,1);
      brick(7.21,sky-h*.5,-35.92-i*.365,2.95,h,.366,0,.94);
      brick(7.21,sky-h+.026,-35.73-i*.365,2.98,.058,.044,1);
    }
    brick(-11.82,2.04,-39.09,2.76,4.08,.94);
    brick(-11.82,5.87,-39.63,2.82,3.54,.18);
    brick(-11.82,5.18,-39.52,1.37,2.22,.08,5);
    brick(-11.82,5.18,-39.45,1.18,2.1,.07,3);
    // Close the distant entrance with haze before the streamed bays behind it disappear.
    const haze=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`varying vec3 pos;
        void main(){
          pos=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        }`,
      fragmentShader:`varying vec3 pos;
        void main(){
          float alpha=smoothstep(9.,22.,distance(pos,cameraPosition));
          gl_FragColor=vec4(.49,.72,.859,alpha);
          #include <colorspace_fragment>
        }`
    });
    const veil=new T.PlaneGeometry(4.18,3.54);
    for(const z of [near,far])prop(veil,haze,0,1.74,z+(z===near?.175:-.175));
    // Flush service lights repeat at the waterline in the two side aisles.
    for(let k=0;k<8;k++)for(const s of [-1,1]){
      const z=front-k*5.4-2.7;
      brick(s*13.25,.27,z,.12,.246,.61,1);
      brick(s*13.15,.27,z,.09,.089,.42,3);
    }
    const geo=new T.BufferGeometry();
    for(const [key,data,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['finish',finish,2]])
      geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
    geo.setIndex(idx);
    const shell=new T.Mesh(geo,ceramic);
    scene.add(shell);
    // Stainless ladder rails bend back into the tile. The float provides a scale reference.
    const steel=new T.ShaderMaterial({
      vertexShader:`varying vec3 P,N;
        void main(){
          mat4 world=modelMatrix*instanceMatrix;
          P=(world*vec4(position,1.)).xyz;
          N=mat3(world)*normal;
          gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
        }`,
      fragmentShader:film+`
        varying vec3 P,N;
        void main(){
          vec3 r=reflect(normalize(P-cameraPosition),normalize(N));
          vec3 col=mix(vec3(.025,.069,.104),vec3(.43,.58,.63),abs(r.y));
          col+=vec3(.87,.99,1.)*exp(-sq(13.*(r.y-.48)));
          col+=vec3(.85,.96,1.)*exp(-sq(20.*(r.y+.21)));
          gl_FragColor=vec4(air(col,P,distance(cameraPosition,P)),1.);
          #include <colorspace_fragment>
        }`
    });
    const red=new T.MeshStandardMaterial({color:0xfc4d21,roughness:.29});
    const white=new T.MeshStandardMaterial({color:0xfff3d9,roughness:.42});
    function prop(geometry,material,x,y,z,rx=0,ry=0,rz=0){
      const o=new T.Mesh(geometry,material);
      o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');hall.add(o);return o;
    }
    const rail=new T.CylinderGeometry(.036,.036,1,16),bend=new T.TorusGeometry(.35,.036,12,24,PI);
    // Keep culling per ladder. All repeated parts share static transforms
    // between the direct view and its reflection.
    const part=new T.Object3D();
    function pieces(parent,geometry,material,count){
      const mesh=new T.InstancedMesh(geometry,material,count);
      mesh.count=0;parent.add(mesh);
      return (x,y,z,rx,ry,rz,h=1,order='YXZ')=>{
        part.position.set(x,y,z);part.rotation.set(rx,ry,rz,order);
        part.scale.set(1,h,1);part.updateMatrix();
        mesh.setMatrixAt(mesh.count++,part.matrix);
      };
    }
    function ladder(x,y,z,up,angle){
      const curve=pieces(hall,bend,steel,2),bar=pieces(hall,rail,steel,6);
      const a=sin(angle),c=cos(angle);
      for(const side of [-.314,.314]){
        const u=x+c*side,v=z-a*side;
        curve(u,y+up*.64,v,0,angle+PI/2,up>0?0:PI);
        for(const t of [-1,1])bar(u+a*t*.35,y+up*.27,v+c*t*.35,0,0,0,.74);
      }
      for(const h of [.14,.413])bar(x+.35*a,y+up*h,z+.35*c,0,angle,PI/2,.65);
    }
    ladder(-2.68,0,-21.6,1,PI/2);
    ladder(2.68,0,-37.8,1,-PI/2);
    ladder(0,sky,-47.6,-1,0);
    ladder(12.69,0,-27.1,1,-PI/2);
    const ring=new T.Group();hall.add(ring);
    const tube=new T.TorusGeometry(.353,.097,16,14,PI/4);
    ring.rotation.x=-PI/2;
    const seam=new T.TorusGeometry(.352,.105,16,8,.021);
    for(const geometry of [tube,seam]){
      const orange=pieces(ring,geometry,red,4),band=pieces(ring,geometry,white,4);
      for(let i=0;i<8;i++)(i%2?band:orange)(0,0,0,0,0,i*PI/4);
    }
    const rope=new T.Mesh(new T.TorusGeometry(.472,.009,6,40),white);
    ring.add(rope);
    const tie=pieces(ring,new T.TorusGeometry(.115,.012,6,14),white,4);
    for(let i=0;i<4;i++){
      const a=i*PI/2+PI/8;
      tie(.353*cos(a),.353*sin(a),0,PI/2,0,a,1,'ZXY');
    }
    const shafts=[];
    // The projected beam brightens towards the window. Moving wisps catch its light.
    const ray=new T.ShaderMaterial({
      uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
      vertexShader:`
        varying vec3 p;
        void main(){
          p=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:film+`
        varying vec3 p;
        void main(){
          vec3 ray=normalize(p-cameraPosition);
          vec3 center=vec3(1.6,7.6,floor((p.z+32.4)/16.2)*16.2-24.3);
          vec3 c=cameraPosition-center;
          vec2 b=ray.xz-vec2(.2105*ray.y,0.);
          vec2 a=c.xz-vec2(.2105*c.y,0.);
          float s=max(0.,-dot(a,b)/max(dot(b,b),.0001));
          vec2 delta=a+b*s;
          float d=length(delta);
          vec3 h=cameraPosition+ray*s;
          float z=smoothstep(-1.,1.4,h.y)*(1.-smoothstep(7.15,8.,h.y));
          float beam=exp(-.25*d*d)*(.33+.38*noise(vec2(d*4.+t*.08,h.y*.08))+.29*noise(h.xz*.7+t*.09));
          vec3 glow=mix(vec3(.85,.96,1.),vec3(1.,.84,.5),note(center));
          float opacity=beam*z*.48+.32*exp(-.14*dot(p-center,p-center));
          gl_FragColor=vec4(glow,opacity*smoothstep(0.,3.8,s)*(1.-smoothstep(19.,34.,s)));
          #include <colorspace_fragment>
        }`
    });
    const pane=new T.PlaneGeometry(10.5,8.2);
    for(const z of pools){
      const shaft=prop(pane,ray,.8,3.74,z);
      shaft.renderOrder=3;shafts.push(shaft);
    }
    // Thin banks of vapour drift independently through the arcades. Depth testing
    // lets nearby pillars cut their silhouettes out of the mist.
    const mistPane=new T.PlaneGeometry(10.3,1.52);
    const vapour=new T.ShaderMaterial({
      uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
      vertexShader:`
        varying vec3 p;
        varying vec2 st;
        void main(){
          p=(modelMatrix*vec4(position,1.)).xyz;
          st=uv;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:film+`
        varying vec3 p;
        varying vec2 st;
        void main(){
          vec2 uv=vec2(dot(p.xz,vec2(.42,.21)),p.y*2.);
          float f=noise(uv+vec2(.078*t,-.067*t));
          f+=.45*noise(uv*2.7+vec2(-.15*t,.043*t));
          f+=.17*noise(uv*6.+t*.08);
          float d=distance(p,cameraPosition);
          float density=smoothstep(.32,1.26,f)*smoothstep(1.25,4.,d)*(1.-smoothstep(12.,28.,d));
          float edge=pow(max(0.,sin(3.141593*st.x)*sin(3.141593*st.y)),1.6);
          vec3 fog=mix(vec3(.58,.83,1.),vec3(.99,.88,.54),note(p)*.58);
          gl_FragColor=vec4(fog,edge*density*.32);
          #include <colorspace_fragment>
        }`
    });
    const layers=[];
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      const veil=prop(mistPane,vapour,(j-1)*8+1.4*sin(i*7+j),.458,-18.9-i*5.4+.49*sin(j+i*.2));
      veil.renderOrder=2;
      layers.push(veil);
    }
    const motes=new T.InstancedMesh(new T.SphereGeometry(.009,5,4),new T.MeshBasicMaterial({
      color:0xfff8d9,transparent:true,opacity:.61,depthWrite:false
    }),144);
    motes.frustumCulled=false;hall.add(motes);
    const fleck=new T.Object3D();
    function dust(t){
      for(let k=0;k<144;k++){
        const z=pools[k%3],h=6.9*((k*.618+.009*t)%1);
        fleck.position.set(.21*h+1.56*sin(6.7*k+.11*t),h,z+1.63*cos(k*15.3+t*.09));
        fleck.scale.setScalar((.58+.42*sin(k*.7+t*.85))*min(1,h,7.-h));
        fleck.updateMatrix();motes.setMatrixAt(k,fleck.matrix);
      }
      motes.instanceMatrix.needsUpdate=true;
    }
    const surface=new T.ShaderMaterial({
      uniforms:{...uniforms,mirror:{value:reflection.texture},rings:{value:waves}},
      vertexShader:`
        varying vec3 pos;
        varying vec4 projected;
        void main(){
          pos=(modelMatrix*vec4(position,1.)).xyz;
          projected=projectionMatrix*viewMatrix*vec4(pos,1.);
          gl_Position=projected;
        }`,
      fragmentShader:film+`
        uniform sampler2D mirror;
        uniform vec3 rings[6];
        varying vec3 pos;
        varying vec4 projected;
        void main(){
          vec3 view=normalize(cameraPosition-pos);
          float d=distance(cameraPosition,pos);
          vec2 p=pos.xz;
          vec2 warp=sin(p*3.+cos(p.yx*2.7+t*.61)+vec2(.75,-.53)*t);
          vec2 rip=sin(p*6.25+3.1*warp.yx+sin(p.yx*4.6-.81*t)-.68*t);
          vec2 micro=sin(21.*p.yx+warp*5.+t*.73+sin(11.*p-.9*t));
          vec2 slope=.019*warp+.009*rip+.004*micro;
          float crest=0.;
          for(int i=0;i<6;i++){
            vec2 q=p-rings[i].xy;
            float age=t-rings[i].z,r=length(q);
            float line=r-age*1.25;
            float w=exp(-19.*line*line)*sat(1.-age*.53);
            slope+=.091*w*cos(line*28.)*q/max(r,.001);
            crest+=w*.18;
          }
          vec3 n=normalize(vec3(slope.x,1.,slope.y));
          vec3 ref=refract(-view,n,.752);
          float depth=.56+.47*smoothstep(0.,2.8,abs(pos.x));
          vec2 bed=p+ref.xz*depth/max(.3,-ref.y);
          float caustic=lens(bed*1.63+t*.08)+.3*lens(bed*2.9-t*.04);
          float light=exp(-shaft(vec3(bed.x,0.,bed.y))*.14);
          float side=abs(mod(bed.x+2.7,5.4)-2.7);
          vec3 tile=mix(vec3(.024,.297,.476),vec3(.004,.099,.206),smoothstep(2.51,2.54,side));
          vec3 below=tile*ceramic(bed*6.5)*(.37+.96*light)*(1.+caustic*2.8);
          below+=vec3(.06,.32,.38)*light+vec3(.28,.65,.68)*crest;
          vec2 uv=projected.xy/projected.w*.5+.5;
          vec2 offset=vec2(dot(slope,vec2(view.z,-view.x)),dot(slope,view.xz)*1.76);
          vec2 uv2=clamp(uv+offset*.49*(1.-smoothstep(6.,31.,d)*.57),.002,.998);
          vec3 refl=texture2D(mirror,vec2(1.-uv2.x,uv2.y)).rgb;
          float f=.069+.91*pow(1.-sat(dot(view,n)),3.23);
          vec3 col=mix(below,refl,f);
          float border=min(13.3-abs(p.x),min(-p.y-13.5,62.1+p.y));
          col*=.67+.33*smoothstep(.0,.72,border);
          col+=max(refl-.78,0.)*vec3(.27,.44,.47);
          col+=vec3(.10,.24,.31)*light*(.5+.4*caustic);
          col+=vec3(.72,.33,.06)*light*note(pos)*(.46+caustic);
          float contact=abs(mod(p.y+18.9,5.4)-2.7);
          float rim=max(min(abs(abs(p.x)-3.55),abs(abs(p.x)-9.5)),contact);
          col*=.36+.64*smoothstep(.57,1.09,rim);
          vec2 offsetRing=p-vec2(-1.72+.077*sin(t*.4),-19.37+.043*cos(t*.62));
          float radius=length(offsetRing);
          col*=1.-.72*exp(-sq((radius-.35)*6.));
          col+=vec3(.17,.39,.46)*exp(-sq((radius-.58-.026*sin(t*2.7))*48.));
          col=mix(col,vec3(.55,.78,.85),.16*exp(-sq((rim-.63)*26.)));
          gl_FragColor=vec4(air(col,pos,d*.79),1.);
          #include <colorspace_fragment>
        }`
    });
    const water=prop(new T.PlaneGeometry(27,48.6),surface,0,0,-37.8,-PI/2);
    // A mirror camera with an oblique near plane keeps every submerged fragment out.
    function reflect(renderer){
      camera.getWorldDirection(focus).add(camera.position);
      const c=camera.position;
      eye.position.set(c.x,-c.y,c.z);
      const up=camera.matrixWorld.elements;
      eye.up.set(up[4],-up[5],up[6]);eye.lookAt(focus.x,-focus.y,focus.z);
      eye.updateMatrixWorld();eye.projectionMatrix.copy(camera.projectionMatrix);
      const m=eye.matrixWorld.elements,p=eye.projectionMatrix.elements;
      const s=2/(abs(m[1])/p[0]+abs(m[5])/p[5]-m[9]+m[13]*(1+p[10])/p[14]);
      p[2]=m[1]*s;p[6]=m[5]*s;p[10]=m[9]*s+1;p[14]=m[13]*s;
      water.visible=false;renderer.setRenderTarget(reflection);
      renderer.render(scene,eye);renderer.setRenderTarget(null);water.visible=true;
    }
    function fit(w,h){
      // Ripples blur the reflection. In Eco spend pixels on the main
      // view and keep the off-screen mirror smaller, even in portrait.
      const limit=eco?(touch?512:768):(touch?675:1080);
      const k=min(eco ? .6 : .84,limit/max(w,h));
      reflection.setSize(Math.round(w*k),Math.round(h*k));
    }
    let wave=0;
    function ripple(p){
      if(!reduce)waves[wave++%waves.length].set(p.x,p.z,clock.value);
    }
    // The hall spans many rooms. Its bounding sphere can overlap an
    // office even when the player is looking away from the entire gallery.
    // Include the outer tiles, shafts, mist planes and both raised thresholds.
    const bounds={min:new T.Vector3(-16,-1,far-2),max:new T.Vector3(16,9,near+2)};
    const aperture=z=>({min:new T.Vector3(-2.3,-.1,z-.4),max:new T.Vector3(2.3,3.6,z+.4)});
    const entrance=aperture(near),exit=aperture(far);
    // Reframing a still photo changes the frustum without moving the walker.
    let nearby=true;
    function inFrame(clip){
      shell.visible=nearby&&clip.intersectsBox(bounds);
      // Inside the rectangular hall keep everything. From either office
      // the only sight line to the water must cross the corresponding arch.
      const z=camera.position.z;
      hall.visible=shell.visible&&(z>near+.6?clip.intersectsBox(entrance):
        z<far-.6?clip.intersectsBox(exit):true);
      geo.setDrawRange(hall.visible?0:shellStart,hall.visible?Infinity:shellCount);
      return hall.visible;
    }
    function render(renderer){
      if(!hall.visible)return;
      const t=clock.value;
      ring.position.set(-1.72+.077*sin(t*.4),.065+.016*sin(t*1.43),-19.37+.043*cos(t*.62));
      ring.rotation.set(-PI/2+.065*sin(t*.98),.17*sin(t*.4),.075*sin(t*.9));
      for(const s of shafts)
        s.rotation.y=Math.atan2(camera.position.x-s.position.x,camera.position.z-s.position.z);
      // The vapour shader is fully transparent past 28 m. Both cameras
      // share x/z, so the same conservative cutoff works in the mirror.
      for(const veil of layers){
        const x=veil.position.x-camera.position.x,z=veil.position.z-camera.position.z;
        veil.visible=x*x+z*z<(28+5.15)**2;
        if(veil.visible)veil.rotation.y=camera.rotation.y;
      }
      dust(t);
      if(depthZone(camera.position)||abs(camera.position.x)<8)reflect(renderer);
    }
    const dry=new T.Color(0x937653),mist=new T.Color(0xc3deed);
    function depth(p){
      const d=min(span-abs(p.x),p.z-far,near-p.z);
      return max(0,min(1,d/2.5));
    }
    function update(p,age,dt,audio){
      const d=min(span-abs(p.x),p.z-far,near-p.z);
      nearby=depthZone(p)||abs(p.x)<span+21&&(abs(p.z-near)<22||abs(p.z-far)<22);
      const w=max(0,min(1,(d+7)/8));
      scene.background.copy(dry).lerp(mist,w);
      scene.fog.color.copy(scene.background);
      scene.fog.near=7+2*w;scene.fog.far=23+12*w;
      clock.value=reduce?2:age;
      audio.water(steps(p.x,p.z)>0?0:depth(p));
      for(let i=0;i<3;i++){
        if(!hits[i]&&hypot(p.x,p.z-pools[i])<2.1){
          hits[i]=true;audio.chime(i);ripple(p);
        }
        if(hits[i])notes.setComponent(i,min(1,notes.getComponent(i)+dt*1.92));
      }
    }
    return {depth,update,inFrame,render,ripple,fit,dispose:()=>reflection.dispose()};
  }
  return {near,far,span,blocked,steps,landing,turn,depthZone,open};
})();
