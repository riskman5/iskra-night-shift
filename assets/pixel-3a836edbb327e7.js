// Пиксель. The desk, keyboard and walking lane stay part of the office.
// All distances are metres. Model forward is local +Z, pitch around +X.
window.iskraDeskCat=function(T,office){
  const {sin,cos,hypot,PI,atan2,abs,min,max,pow,sqrt,exp}=Math,TAU=2*PI;
  const clip=(v,a=0,b=1)=>max(a,min(v,b));
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();
    g.position.set(x,y,z);parent.add(g);return g;
  }
  const root=group(office),cat=group(root),body=group(cat),face=group(body);
  root.name="Пиксель";cat.name="Кот";face.name="Голова";
  const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.015,side:T.DoubleSide});
  const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.08,side:T.DoubleSide});
  const orange=0xe4772c,light=0xffaa4a,chest=0xffeed6,cream=0xfff9ec,brown=0x9a3e17;
  const colors=new Map();
  function ink(hex){
    if(!colors.has(hex))colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  }
  // Join each rigid part into a single draw. Derived from an ellipsoid
  // with local offsets, painted bands and a curved spine along its length.
  const P=[],C=[],F=[];
  function vertex(x,y,z,color,shade=1){
    const rgb=ink(color);
    P.push(x,y,z);C.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
  }
  function surface(cols,rows,sample){
    const offset=P.length/3;
    for(let i=0;i<=rows;i++){
      const v=i/rows;
      for(let j=0;j<cols;j++){
        const a=TAU*j/cols;
        sample(a,v,cos(a),sin(a));
        if(i===rows)continue;
        const u=offset+i*cols+j,w=offset+i*cols+(j+1)%cols;
        F.push(u,w,w+cols,u,w+cols,u+cols);
      }
    }
  }
  function seal(parent,material=coat){
    const b=new T.BufferGeometry();
    b.setAttribute('position',new T.Float32BufferAttribute(P,3));
    b.setAttribute('color',new T.Float32BufferAttribute(C,3));
    b.setIndex(F);b.computeVertexNormals();
    P.length=C.length=F.length=0;
    const mesh=new T.Mesh(b,material);
    parent.add(mesh);
    return mesh;
  }
  function oval(x,y,z,rx,ry,rz,color,roll=0,pitch=0,n=12,m=8){
    const co=cos(roll),si=sin(roll),cp=cos(pitch),sp=sin(pitch);
    surface(n,m,(_,v,ca,sa)=>{
      const h=sin((v-.5)*PI),w=cos((v-.5)*PI),dx=rx*w*sa,dy=ry*h,dz=rz*w*ca;
      const b=dy*cp-dz*sp;
      vertex(x+dx*co-b*si,y+dx*si+b*co,z+dy*sp+dz*cp,color,.88+.12*v);
    });
  }
  function wire(a,b,r,color,r2=r,sides=7){
    const from=new T.Vector3(...a),d=new T.Vector3(...b).sub(from).normalize();
    const first=new T.Vector3(0,abs(d.y)>.94?0:1,abs(d.y)>.94?1:0).cross(d).normalize();
    const second=new T.Vector3().crossVectors(d,first);
    surface(sides,1,(_,v,ca,sa)=>{
      const w=mix(r,r2,v);
      vertex(mix(a[0],b[0],v)+w*(ca*first.x+sa*second.x),
             mix(a[1],b[1],v)+w*(ca*first.y+sa*second.y),
             mix(a[2],b[2],v)+w*(ca*first.z+sa*second.z),color);
    });
  }
  // Pear-shaped ribcage tapering at the shoulder; the lower edge is light.
  surface(36,36,(_,v,ca,sa)=>{
    const z=2*v-1,span=sqrt(max(0,1-z*z));
    const girth=span*(1-.055*z-.19*exp(-19*(z+.21)**2));
    const along=z+.06*ca+.08*sa*sa;
    const band=cos(23*along+.42*sin(8*z));
    const stripe=ca>-.17&&band>.45+.42*abs(sa);
    const fur=ca<-.47||z>.57&&ca<-.08?chest:stripe?brown:ca<-.13?light:orange;
    vertex(-.123*girth*sa,.006+.112*span*ca+.015*z*z,.238*z,fur,.81+.19*ca);
  });
  oval(0,.071,.122,.091,.108,.103,orange,0,.39,18,14);
  oval(0,.043,.156,.074,.095,.064,chest,0,.12,18,12);
  for(const s of [-1,1]){
    wire([0,.07,.224],[s*.036,.008,.214],.018,chest,.001);
    wire([s*.023,.075,.22],[s*.056,.026,.201],.018,cream,.001);
  }
  oval(0,.105,.149,.095,.034,.099,0x163f7b,0,-.17,24,8);
  oval(0,.109,.149,.0955,.009,.0995,0x599dd1,0,-.17,24,5);
  oval(0,.068,.243,.023,.023,.019,0xffc342,0,0,14,9);
  oval(0,.062,.261,.008,.003,.0015,0x733310);
  seal(body);

  // Soft cheeks, white blaze and dark V-shaped tabby lines in the fur.
  surface(52,30,(_,v,ca,sa)=>{
    const y=2*v-1,w=sqrt(max(0,1-y*y)),x=sa*w;
    const cheek=1+.1*exp(-13*(y+.17)**2)-.14*max(y,0);
    const blaze=ca>.12&&abs(x)<.14+.24*max(0,-y)-.33*max(y,0);
    const temple=abs(x)>.55&&abs(y+.004)<.38&&cos(25*(y-.18*abs(x)))>.44;
    const brow=y>.32&&ca>.22&&abs(x)<.46&&cos(26*(abs(x)-.19*y))>.44;
    const fur=y<-.46||blaze?cream:temple||brow?brown:y>.17?orange:light;
    vertex(.116*x*cheek,.109*y,.105*w*ca*(1-.08*max(0,y)),fur,.92+.09*y);
  });
  for(const s of [-1,1]){
    // Pinna, folded outer rim and a recessed warm inner ear.
    surface(14,9,(_,v,ca,sa)=>{
      const w=pow(1-v,.73);
      vertex(s*(.069+.048*v)+.048*sa*w,.049+.116*v-.014*sa*s*w,-.016+.015*v+.04*ca*w,ca>.46?0xb75948:orange);
    });
    for(const dir of [-1,1]){
      const x=dir<0?.035:.108;
      wire([s*x,dir<0?.083:.048,.014],[s*.116,.161,.001],.009,dir<0?0xffbe83:light,.0025);
    }
    wire([s*.08,.084,.013],[s*.108,.137,.007],.016,0xf1937e,.002);
    for(let k=0;k<3;k++){
      wire([s*(.084+.009*k),-.007-.02*k,.041],[s*(.131-.006*k),-.014-.024*k,.022],.015,k===2?chest:light,.001);
    }
    oval(s*.026,-.036,.094,.038,.03,.029,cream,s*.11,0,16,10);
    for(let j=0;j<3;j++){
      oval(s*(.028+.01*j),-.032-(j%2)*.009,.122-j*.002,.0021,.002,.0016,0x914932,0,0,6,4);
      const start=[s*(.042+.004*j),-.031-.01*j,.117-j*.003];
      const half=[s*.096,-.029-.014*j,.135-.005*j];
      wire(start,half,.00134,cream,.001,4);
      wire(half,[s*(.167-.005*j),-.022-.026*j,.138-.006*j],.001,cream,.00012,4);
    }
    wire([0,-.047,.122],[s*.014,-.055,.118],.002,0x622b21,.0012);
  }
  oval(0,-.062,.087,.032,.022,.023,cream);
  oval(0,-.023,.124,.016,.009,.007,0x633125);
  oval(0,-.022,.127,.013,.007,.006,0xd66a55);
  wire([0,-.028,.125],[0,-.048,.122],.0022,0x53271f,.0017);
  seal(face);
  const eyes=group(face,0,.008,0);
  for(const s of [-1,1]){
    // Amber iris with a darker limbal ring and two points of reflected light.
    oval(s*.047,0,.087,.030,.029,.018,0x371b14,s*.14,0,20,10);
    oval(s*.046,-.001,.092,.026,.025,.016,0xd59f39,0,0,18,10);
    oval(s*.043,.001,.1,.015,.0225,.012,0x12141d,0,0,16,10);
    oval(s*.043-.005,.01,.111,.0059,.006,.003,0xffffff,0,0,10,7);
    oval(s*.043+.005,-.009,.111,.002,.002,.0015,0xffefcb,0,0,8,4);
  }
  seal(eyes,glass);
  const legs=[];
  for(const end of [-1,1]){
    const hind=end<0;
    oval(0,-.044,hind?-.012:.008,hind?.055:.034,hind?.082:.065,hind?.068:.043,orange,0,hind?.44:-.18,14,10);
    wire([0,-.088,0],[0,-.187,.01],.032,light,.021,12);
    wire([0,-.119,.002],[0,-.126,.003],.031,brown,.027,12);
    oval(0,-.172,.006,.024,.041,.027,chest);
    oval(0,-.2,.018,.031,.023,.039,cream);
    for(let n=-1;n<=1;n++)oval(.017*n,-.207,.042,.011,.014,.017,chest,0,0,9,6);
    const first=seal(cat);
    for(const sign of [-1,1]){
      const paw=sign<0?first:new T.Mesh(first.geometry,coat);
      cat.add(paw);
      paw.position.set(sign*(hind?.074:.057),.223,end*.128);
      legs.push({paw,sign,end});
    }
  }
  // A flexible tail with a bone chain ending in a white brush. Update only
  // the small position stream; rings share their vertices and normals.
  const sides=9,links=21;
  surface(sides,links,(_,v,ca,sa)=>vertex(.025*ca,.025*sa,v*.38,v>.86?cream:sin(v*43)>.21?brown:orange));
  const tail=seal(body),tip=tail.geometry.attributes.position;
  tail.frustumCulled=false;
  const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),base=new T.Vector3();
  function wave(t,energy,desk){
    base.set(0,.026,-.175);X.set(1,0,0);
    for(let i=0;i<=links;i++){
      const u=i/links,bend=u*u;
      const rise=-.14+(2.21*ease(u*1.35)+.12*sin(t*2.7-u*3)+.26*energy)*(1-desk)
        -desk*(.83*ease(u*2.4)-.19*sin(t*3-5*u));
      const yaw=(.28+.47*sin(t*2.12-u*2.4))*u+desk*2.87*ease(.24+u*1.65);
      Z.set(sin(yaw)*cos(rise),sin(rise),-cos(yaw)*cos(rise));
      if(i)base.addScaledVector(Z,.020);
      Y.crossVectors(Z,X).normalize();X.crossVectors(Y,Z).normalize();
      const r=.024*(1+.18*bend)*sqrt(clip((1-u)*11));
      for(let j=0;j<sides;j++){
        const a=j*TAU/sides,x=cos(a)*r,y=sin(a)*r;
        tip.setXYZ(i*sides+j,base.x+X.x*x+Y.x*y,base.y+X.y*x+Y.y*y,base.z+X.z*x+Y.z*y);
      }
    }
    tip.needsUpdate=true;
    tail.geometry.computeVertexNormals();
  }
  const shade=document.createElement('canvas');shade.width=shade.height=96;
  const inkPad=shade.getContext('2d'),gradient=inkPad.createRadialGradient(48,48,3,48,48,47);
  for(const [at,value] of [[0,.82],[.43,.57],[.77,.16],[1,0]])gradient.addColorStop(at,'rgba(24,12,16,'+value+')');
  inkPad.fillStyle=gradient;inkPad.fillRect(0,0,96,96);
  const texture=new T.CanvasTexture(shade);
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  root.add(shadow);
  shadow.rotation.order='YXZ';shadow.rotation.x=-PI/2;
  const shelf={x:-4.987,z:.047,y:.785},land={x:-4.79,z:1.13,y:.018};
  const pos=cat.position;
  let phase='desk',time=0,age=0,watch=0,pace=0,bounce=0,wasUp=false;
  let faceYaw=0,yaw=.07,move=0,away=0,hello=false;
  let last=0;
  const angle=v=>atan2(sin(v),cos(v));
  function start(next){phase=next;age=0}
  function reset(){
    start('desk');yaw=.07;watch=away=0;
    pos.set(shelf.x,shelf.y,shelf.z);bounce=0;wasUp=false;hello=false;pace=0;
  }
  function walk(x,z,dt,speed){
    const dx=x-pos.x,dz=z-pos.z,d=hypot(dx,dz);
    if(d<.02)return true;
    const turn=clip(angle(atan2(dx,dz)-yaw),-dt*9,dt*9);
    yaw+=turn;
    const k=min(d,dt*speed*clip(.12+cos(atan2(dx,dz)-yaw)));
    pos.x+=dx*k/d;pos.z+=dz*k/d;
    pace+=k*13;
    move=max(move,clip(k/max(.001,dt)));
    return false;
  }
  function animate(dt,player,still,quiet,shutter,look){
    const near=hypot(player.x-pos.x,player.z-pos.z);
    const here=player.z>.58&&player.z<4.2&&player.x>-5.88&&player.x<-2.06;
    const stopped=here&&still&&player.y<.08;
    time+=dt;age+=dt;
    move*=exp(-dt*12);
    const air=player.y>.12;
    if(stopped)watch=min(2.6,watch+dt);
    else watch=max(0,watch-dt*1.85);
    away=here?0:away+dt;
    if(quiet&&phase!=='desk')reset();
    let flight=0,pitch=0,fold=0,desk=phase==='desk'?1:0;
    const free=hypot(player.x-land.x,player.z-land.z)>.64;
    if(phase==='desk'){
      // Keep the paws inside the front lip of the table.
      if(!quiet&&free&&here&&(watch>1.16||air&&near<3.6)){
        start('down');
      }
    }
    if(phase==='down'||phase==='up'){
      const down=phase==='down';
      const u=clip((age-.17)/.54);
      const n=down?u:1-u;
      const leap=.5*9.81*.54*.54*n*(1-n);
      const y=mix(shelf.y,land.y,n)+leap;
      pos.set(mix(shelf.x,land.x,n),y,mix(shelf.z,land.z,n));
      flight=sin(u*PI);
      pitch=flight*(down?.35+u*.44:-.98+.9*u);
      fold=.42*sin(PI*clip(age/.17))+.23*sin(PI*clip((age-.71)/.125));
      yaw=down?.18:-PI+.18;
      desk=1-ease(n);
      if(age>.835){
        if(!down)reset();
        else start('greet');
      }
    }else if(phase==='greet'){
      if(!quiet&&air&&!wasUp&&bounce<=0&&near<2.6)bounce=.48;
      if(away>.85||near>3.74)start('home');
      else{
        const x=clip(player.x-.69,-5.17,-4.55),z=clip(player.z-.61,1.29,3.55);
        const dist=hypot(x-pos.x,z-pos.z);
        if(near<.49){
          const sign=player.x>pos.x?-1:1;
          walk(clip(pos.x+sign*.57,-5.28,-4.39),clip(pos.z-.17,1.29,3.56),dt,1.9);
        }else if(dist>.12)walk(x,z,dt,1.45);
        else yaw+=clip(angle(atan2(player.x-pos.x,player.z-pos.z)-yaw),-dt*5.2,dt*5.2);
        if(dt>0&&!hello&&near<1.62&&move<.2&&age>.3){
          hello=true;look();
        }
      }
    }else if(phase==='home'){
      if(away===0)start('greet');
      else if(walk(land.x,land.z,dt,1.62)&&free){
        yaw+=clip(angle(.18-PI-yaw),-dt*9,dt*9);
        if(abs(angle(.18-PI-yaw))<.08)start('up');
      }
    }
    if(bounce>0){
      bounce=max(0,bounce-dt);
      const t=clip((.415-bounce)/.415);
      pos.y=land.y+.5*9.81*.415*.415*t*(1-t);
      flight=sin(t*PI);pitch=(t-.5)*.8*flight;
      fold=.24*sin(PI*clip((.48-bounce)/.065));
    }
    wasUp=air;
    const low=desk*.64;
    const sway=.004*sin(time*3.3),breathe=quiet?0:sway;
    cat.rotation.y=yaw;
    body.rotation.x=pitch;
    body.position.set(0,.224+breathe-.098*low-.081*fold+.014*move*abs(sin(pace)),0);
    const dx=player.x-pos.x,dz=player.z-pos.z;
    const to=near<3.6?angle(atan2(dx,dz)-yaw):.37+.24*sin(time*.89);
    const attend=shutter?angle(atan2(shutter.x-pos.x,shutter.z-pos.z)-yaw):to;
    faceYaw+=clip(clip(attend,-1.16,1.16)-faceYaw,-dt*5,dt*5);
    const tilt=clip((pos.y-.67-player.y)*.71,-.58,.32);
    face.position.set(.007*sin(time*2.43)*desk,.162-.018*low,.168);
    face.rotation.set(shutter?-.22:(near<3.6?tilt:.04)+sway*3-pitch*.5,
      shutter?clip(attend,-1.22,1.22):faceYaw,
      quiet?0:sin(time*2.15)*.027+.115*sin(time*2.4)*ease(watch),'YXZ');
    const blink=quiet||shutter?0:ease(1-abs((time+.6)%4.38-3.13)/.103);
    eyes.scale.y=1-.965*blink;
    for(const {paw,sign,end} of legs){
      const step=sin(pace+(sign*end>0?0:PI));
      const raise=max(0,cos(pace+(sign*end>0?0:PI)));
      const scoop=flight*(end===1?.96:-.66);
      const knee=desk*(end===1?-.35:.44);
      paw.rotation.x=.58*step*move+knee-scoop;
      paw.scale.y=1-.40*low-.35*fold-.17*raise*move-.17*flight;
      paw.position.y=.223*paw.scale.y+.035*move*raise+.033*flight;
    }
    wave(time,move,desk);
    const onTable=pos.z<.3&&pos.y>.72;
    shadow.position.set(pos.x,onTable?.787:.024,pos.z);
    shadow.rotation.y=yaw;
    shadow.scale.set(.49+.17*desk,.74-.18*desk,1);
    shadow.material.opacity=(onTable?.57:.48)*clip(1-abs(pos.y-shadow.position.y)*1.6);
  }
  // A short trilling greeting and the metal tag, on the same master bus
  // as the office. No microphone, external recording or extra audio context.
  let trill=null;
  function greet(audio){
    if(!audio||document.hidden)return;
    const {ctx,bus}=audio;
    if(ctx?.state!=='running'||!bus)return;
    if(!trill){
      const rate=24000;
      trill=ctx.createBuffer(1,Math.floor(.52*rate),rate);
      const data=trill.getChannelData(0);
      let ph=0;
      for(let j=0;j<data.length;j++){
        const t=j/rate;
        const f=344+251*ease(t/.18)-218*ease((t-.203)/.27)+7*sin(t*53);
        ph+=TAU*f/rate;
        const m=ease(t/.06)*ease((.475-t)/.17)*(.64+.36*ease((t-.06)/.13));
        const overtone=.17+.49*exp(-((t-.21)**2)/.008);
        const voice=sin(ph)+overtone*sin(ph*2)+.32*sin(ph*3-.3)+.11*sin(ph*4);
        const chime=sin(TAU*2052*t)+.42*sin(TAU*2888*t);
        data[j]=.123*m*(1+.11*sin(165*t))*voice+.064*chime*exp(-18*t)*ease(t/.003);
      }
    }
    const note=ctx.createBufferSource();
    note.buffer=trill;note.connect(bus);note.onended=()=>note.disconnect();note.start();
  }
  const pad=new T.Vector3(),save=new T.Vector3();
  let sitting=false;
  function perch(walker,eye){
    if(!sitting){save.copy(pos);sitting=true}
    walker.userData.torso.localToWorld(pad.set(0,.35,-.27));
    pos.copy(pad);cat.scale.setScalar(.85);
    const aim=atan2(eye.x-pos.x,eye.z-pos.z);
    const turn=Math.sign(angle(aim-walker.rotation.y));
    cat.rotation.y=walker.rotation.y+turn*.47;
    body.rotation.x=-.31;
    body.position.set(0,.185,0);
    face.position.set(.007,.163,.16);
    face.rotation.set(.144,clip(angle(aim-cat.rotation.y),-1.28,1.28),.112*turn,'YXZ');
    eyes.scale.y=1;
    for(const {paw,sign,end} of legs){
      const front=end>0;
      const v=front?.114:-.146;
      paw.scale.y=front?1.116:.6;
      paw.position.set(sign*(front?.057:.074)*cos(.47)+turn*v*sin(.47),front?.224:.128,v*cos(.47)-turn*sign*(front?.057:.074)*sin(.47));
      // One white paw raised towards the lens, opposite shoulder loaded.
      if(front&&sign===turn){
        paw.rotation.set(-2.01,turn*.47,turn*.68,'YXZ');
        paw.scale.y=.82;
      }else paw.rotation.set(front?-.084:.74,turn*.47,0,'YXZ');
    }
    wave(2.93,0,0);
    shadow.visible=false;root.visible=true;
    root.userData.phase='photo';
  }
  function dismount(){
    if(!sitting)return;
    for(const {paw,sign,end} of legs){
      paw.position.set(sign*(end<0?.074:.057),.223,end*.128);paw.rotation.set(0,0,0);
    }
    cat.scale.setScalar(1);pos.copy(save);shadow.visible=true;sitting=false;
  }
  reset();
  return {root,
    available(player){return player.x<-2.04&&player.x>-5.8&&player.z>.63&&player.z<4.2&&player.y<.14},
    update(mode,player,clock,still,quiet,camera,audio,rider){
    if(mode==='photo'&&rider){perch(rider,camera);return}
    dismount();
    const dt=clip(clock-last,0,.056);last=clock;
    const far=hypot(player.x-shelf.x,player.z-shelf.z)>9;
    root.visible=!far&&(mode==='play'||mode==='photo'||mode==='chat');
    if(!root.visible){
      if(far&&phase!=='desk')reset();
      return;
    }
    animate(mode==='play'&&!quiet?dt:0,player,still,quiet,mode==='photo'?camera:null,()=>greet(audio));
    root.userData.phase=phase;
  }};
};
