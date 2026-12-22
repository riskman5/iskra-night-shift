// The same articulated teammates travel to all three grounds. Coordinates
// in the modeller are millimetres. At the match boundary, +Z is forward.
window.iskraSports.actors = ({T,scene,kit,skin,id,eco})=>{
  const {sin,cos,hypot,atan2,acos,min,max,PI}=Math;
  const paint=id==='paintball',ink=0x172536,sole=0xf6f7ed,slate=0x344961;
  const matte=new T.MeshLambertMaterial({vertexColors:true});
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g;
  };
  // Weld the rings of each seam, then combine the colours, clothing,
  // hair and trims of a rigid part into a single indexed draw.
  function part(){
    const pos=[],tint=[],index=[],color=new T.Color();
    function profile(c,rows,n=12,transform){
      color.setHex(c.base??c);
      const base=pos.length/3;
      rows.forEach(([y,w,d,z=0,x=0],r)=>{
        // An oval pole or a closed end cap has only one triangle per sector.
        const lower=r&&(rows[r-1][1]>1e-8||rows[r-1][2]>1e-8),upper=w>1e-8||d>1e-8;
        for(let j=0;j<n;j++){
          const a=j*2*PI/n,xx=x+w*sin(a),zz=z+d*cos(a);
          if(transform)pos.push(...transform(xx,y,zz));
          else pos.push(xx,y,zz);
          const value=c.light?c.light(y,j):1;
          tint.push(color.r*value,color.g*value,color.b*value);
          if(!r)continue;
          const i=base+(r-1)*n,b=i+j,f=i+(j+1)%n;
          if(lower)index.push(b,f,b+n);
          if(upper)index.push(f,f+n,b+n);
        }
      });
    }
    function oval(c,x,y,z,w,h,d,roll=0,pitch=0,n=8){
      const rows=[];
      for(let j=0;j<=6;j++){
        const a=PI*(j/6-.5);rows.push([sin(a)*h,w*cos(a),d*cos(a)]);
      }
      const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch);
      profile(c,rows,n,(u,v,k)=>[x+u*cr-v*sr,y+(u*sr+v*cr)*cp-k*sp,z+(u*sr+v*cr)*sp+k*cp]);
    }
    function stripe(c,y,w,d,h,z=0,x=0,n=12){
      profile(c,[[y-h/2,w,d,z,x],[y+h/2,w,d,z,x]],n);
    }
    function build(parent){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));
      geo.setIndex(index);geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,matte);parent.add(mesh);mesh.scale.setScalar(.001);
      return mesh;
    }
    return {profile,oval,stripe,build};
  }
  function goggles(b,c,animal=false){
    // A broad wraparound visor, foam headband and slotted chin guard.
    const k=animal?2.54:1;
    b.stripe(ink,0,99*k,115*k,32*k,0,0,20);
    b.stripe(c,0,101*k,118*k,14*k,0,0,20);
    const y=animal?18:0,z=animal?199:70;
    b.oval(ink,0,y,z,107*k,49*k,74*k,0,0,18);
    b.oval(c,0,y+3*k,z+6*k,109*k,45*k,74*k,0,0,18);
    b.oval(0x11324a,0,y+2*k,z+13*k,104*k,38*k,73*k,0,0,18);
    for(const s of [-1,1]){
      b.oval(0x55adc6,s*47*k,y+17*k,z+74*k,24*k,6*k,5*k,-s*.19,0,10);
      b.oval(sole,s*46*k,y+21*k,z+76*k,15*k,2*k,5*k,-s*.19);
    }
    if(!animal){
      b.profile(slate,[[-123,12,10,89],[-111,58,51,84],[-51,94,64,81],[-18,100,60,78]],16);
      for(const s of [-1,1])for(let n=0;n<3;n++)b.oval(ink,s*34,-60-n*16,139-n*3,22,4,5,s*.16);
    }
  }
  function marker(parent,c,x,y,z){
    // Bright pod, jelly-bean hopper, short rounded orange nozzle.
    const mount=group(parent,x,y,z),b=part();
    b.oval(c,0,0,80,54,56,150,0,0,12);
    b.oval(sole,0,-6,32,55,32,69);
    b.oval(ink,0,-81,0,30,82,28,0,-.12);
    b.oval(c,0,-52,147,32,64,31);
    b.oval(slate,0,58,57,23,41,23);
    for(const [a,d,r,hue] of [[167,230,38,ink],[230,338,32,sole],[248,274,34,c],[335,385,43,0xff6821],[384,388,26,ink]]){
      b.profile(hue,[[a,0,0],[a,r,r],[d,r,r],[d,0,0]],12,(x,y,z)=>[x,-z,y]);
    }
    for(let i=0;i<14;i++){
      const a=i*2.4,r=i<9?41:22;
      b.oval([c,0xfe5983,0x57f7db,0xffec23][i%4],r*cos(a),114+(i<9?-7:20),62+1.6*r*sin(a),22,22,22,0,0,6);
    }
    b.oval(c,0,162,36,49,12,68);
    b.build(mount);
    const pod=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({
      color:0xbce7ff,transparent:true,opacity:.32,depthWrite:false,roughness:.18
    }));
    pod.position.set(0,.122,.057);pod.scale.set(.075,.061,.126);mount.add(pod);
    return group(mount,0,0,.39);
  }
  const specs={
    Павел:[1.87,0xdeb19b,0x76513b,0x49302a],
    Никита:[1.82,0xdbab8c,0x33231e,0x221916],
    Лена:[1.74,0xf5c1a8,0xffdb94,0x9e734a],
    Маша:[1.70,0xf2c5ad,0xecc88d,0x9a6845],
    Вера:[1.71,0xe0aa8c,0x493028,0x241d1c]
  };
  function graded(base,light){return {base,light}}
  function face(node,name,c,tone,hair,shade,male){
    const b=part(),long=name==='Лена',bob=name==='Маша',beard=name==='Павел';
    const faceTone=graded(tone,(y,j)=>{
      const jaw=beard?(y < -100?.29:y===-83?.62:.98):y < -95?.73:1;
      return jaw*(j<=2||j>=14?1:.86);
    });
    b.profile(faceTone,[[-117,8,7,50],[-111,male?47:32,50,35],[-83,male?76:62,77,11],
      [-46,83,95,0],[-21,88,103,-2],[6,88,102,-7],[54,85,96,-5],[97,65,68,-7],[119,16,27,0]],16);
    for(const s of [-1,1]){
      b.oval(tone,s*86,-11,-5,15,32,17,-s*.2);
      if(!paint){
        b.oval(sole,s*35,-4,88,18,8.5,6,-s*.03);
        b.oval(bob?0x55401d:0x394550,s*34,-4,94,7.7,8,3);
        b.oval(ink,s*34,-4,96,4,5,2);
        b.oval(sole,s*31,-1,98,1.9,1.9,1);
        b.oval(shade,s*37,17,86,23,male?4.7:3.5,5,s*.06);
        b.oval(shade,s*36,3,90,17,1.6,3,s*.045);
        b.oval(tone,s*9,-45,100,10,6,9);
      }
    }
    if(paint)goggles(b,c);
    else{
      b.oval(tone,0,-24,99,10,29,11,0,-.32);
      b.oval(tone,0,-44,108,13,9,10);
      const lip=bob?0x8c1636:male?0x9a5444:0xd56d78;
      b.oval(lip,0,-73,94,23,5,5);
      for(let s of [-1,1]){
        b.oval(lip,s*10,-68,94,15,3.8,5,s*.12);
        b.oval(0x743c32,s*12,-69,98,14,1.2,2,s*.13);
        if(beard)b.oval(shade,s*13,-59,95,16,2.1,4,-s*.22);
      }
    }
    // A fitted hair cap, a darker underlayer and strands following the part.
    b.oval(male?shade:hair,0,16,-53,93,110,71,0,0,14);
    b.oval(hair,0,80,-16,93,60,106,0,0,14);
    if(male){
      const lift=beard?24:48;
      for(let j=-3;j<=3;j++)b.oval(j===-3?shade:hair,j*18,94-2*j,51,24,lift,52,-.65,-.27);
      for(let s of [-1,1])b.oval(shade,s*78,43,-5,16,51,68,-s*.11);
    }else{
      const length=bob?111:long?224:140;
      b.oval(hair,0,-length*.45,-69,106,length*.90,74,0,0,14);
      for(let j=-3;j<=3;j++){
        const w=Math.abs(j);
        b.oval(hair,27*j,-length*.40,-117+w*w*2.7,34,length*(.81+.039*sin(4*j)),30,.042*sin(j),-.075);
      }
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          b.oval(j===0?shade:hair,s*(83+j*3),65-length*.84,-70+32*j,28,length*.97,38,
            -s*.06,.15-j*.05,10);
          b.oval(hair,s*(42+j*7),92,49-j*12,32,69,46,s*.89,-.5);
        }
        if(long&&!paint){
          b.oval(hair,s*104,-149,35,38,196,38,s*.085,-.36,10);
          b.oval(0xf8e2b9,s*110,-255,105,24,112,25,-s*.14,-.27);
        }
      }
    }
    b.build(node);
  }
  function jersey(parent,name,shoulder,waist,c){
    const patch=document.createElement('canvas');
    patch.width=patch.height=128;
    const g=patch.getContext('2d');
    const {r,g:green,b}=new T.Color(c);
    g.textAlign='center';g.fillStyle=.21*r+.72*green+.07*b<.24?'#fffef9':'#19273b';
    g.font='900 24px sans-serif';g.fillText(name.toUpperCase(),64,29,116);
    g.font='900 94px sans-serif';g.fillText(String(Object.keys(specs).indexOf(name)+2).padStart(2,'0'),64,114,118);
    const map=new T.CanvasTexture(patch);map.colorSpace='srgb';
    const geo=new T.PlaneGeometry(.26,.32,12,4),p=geo.attributes.position;
    // Lay the print on the curvature of the jersey, avoiding straight
    // extruded labels floating behind the players seen from the side.
    const rows=[[shoulder+5,119],[shoulder-17,129],[shoulder-26,133],[waist+2,126],[waist,122]];
    for(let i=0;i<p.count;i++){
      const [rx,rz]=rows[Math.floor(i/13)],x=p.getX(i);
      p.setZ(i,.006+.001*rz*Math.sqrt(max(0,1-(1000*x/rx)**2)));
    }
    const print=new T.Mesh(geo,new T.MeshLambertMaterial({map,alphaTest:.39}));
    print.position.y=.305;print.rotation.y=PI;parent.add(print);
  }
  function person(name,c){
    const [height,tone,hair,shade]=specs[name]||specs.Вера;
    const male=name==='Павел'||name==='Никита',bulk=name==='Павел';
    const root=group(scene),body=group(root),head=group(body,0,.745,0);
    root.name=name;body.scale.setScalar(height/1.82);
    face(head,name,c,tone,hair,shade,male);
    const b=part(),shoulder=bulk?225:male?207:186,waist=male?163:139;
    const fabric=graded(c,(y,j)=>j===4||j===12?.34:y<90?.75:y===465?.94:1);
    b.profile(fabric,[[-21,164,103],[-3,waist+19,134],[90,waist,125],[174,waist-4,120],
      [305,shoulder-26,147,14],[385,shoulder-17,141,12],[465,shoulder+5,119],
      [507,shoulder+3,108],[550,148,91],[585,70,78]],16);
    b.profile(tone,[[542,70,77],[594,56,66],[672,54,60]]);
    b.profile(ink,[[564,123,95],[582,92,91],[587,64,76]]);
    b.oval(ink,0,-13,0,189,129,130,0,0,14);
    b.stripe(slate,13,waist+22,140,51);
    b.stripe(ink,34,waist+22,142,24);
    b.oval(sole,78,401,138,33,38,19);
    b.oval(ink,78,410,156,22,6,6);
    b.oval(ink,78,395,156,6,20,6);
    jersey(body,name,shoulder,waist,c);
    for(const s of [-1,1]){
      b.oval(c,s*(shoulder-56),487,0,98,68,78,-s*.25,0,12);
    }
    b.build(body);
    const muzzle=paint?marker(body,c,-.095,.42,.382):null;
    const limbs=[];
    for(const s of [-1,1]){
      const thigh=group(body,s*.102),shin=group(thigh,0,-.426),shoe=group(shin,0,-.427);
      const upper=group(body,s*shoulder*.001,.51),lower=group(body);
      const a=part(),f=part(),t=part(),l=part(),boot=part(),k=bulk?1.14:male?1:.91;
      t.profile(ink,[[-331,90,90],[-294,92,98],[-125,99,112],[-18,100,123],[43,86,88]]);
      t.stripe(c,-308,94,101,21);
      t.oval(c,s*95,-154,0,9,147,21);
      t.profile(paint?slate:tone,[[-466,14,20],[-450,55,59],[-408,64,68],[-281,83,81]]);
      l.profile(paint?ink:tone,[[-424,40,44],[-370,41,46],[-235,57,62,-8],
        [-142,68,75,-14],[-29,60,61],[22,57,57]]);
      l.oval(paint?c:tone,0,0,27,64,67,48);
      l.stripe(paint?slate:sole,-328,54,61,195);
      l.stripe(c,-244,56,63,17);
      boot.oval(ink,0,-69,50,68,25,142);
      boot.oval(sole,0,-54,56,69,34,141);
      boot.oval(sole,0,-20,8,64,76,88);
      boot.oval(c,0,-17,77,64,54,95,0,.31);
      for(let j=0;j<3;j++)boot.oval(sole,0,16-j*10,74+j*22,54,9,10);
      a.oval(c,0,-24,0,k*74,71,85);
      a.profile(paint?c:tone,[[-338,44*k,49],[-304,55*k,55],[-164,67*k,75],[-81,67*k,75],[-16,58*k,65]]);
      a.profile(c,[[-125,74*k,82],[-60,76*k,87],[-23,72*k,84]]);
      a.stripe(ink,-119,74*k,84,17);
      f.profile(paint?ink:tone,[[-300,35*k,36],[-178,45*k,49],[-69,56*k,58],[11,50*k,51]]);
      f.oval(paint?slate:tone,0,0,0,k*54,55,54);
      f.stripe(paint?c:ink,-244,46*k,47,45);
      const hand=paint?ink:tone;
      f.oval(hand,0,-319,0,33,paint?62:55,47);
      f.oval(hand,s*4,-323,42,19,45,21,.14,.12);
      if(!paint)for(let j=0;j<4;j++)f.oval(hand,0,-368+3*j,-30+j*19,15,37,12,-.22*s,0,6);
      a.build(upper); f.build(lower);t.build(thigh);l.build(shin);boot.build(shoe);
      limbs.push({s,thigh,shin,shoe,upper,lower});
    }
    const pole=new T.Vector3(),elbow=new T.Vector3(),reach=new T.Vector3(),unit=new T.Vector3(),down=new T.Vector3(0,-1,0);
    // Two-bone solve. Project the outside/back elbow preference onto the
    // plane perpendicular to the wrist. The hand stays on the grip in motion.
    function arm({s,upper,lower},x,y,z){
      reach.set(x,y,z).sub(upper.position);
      const length=min(.652,reach.length());
      reach.normalize();pole.set(s*.44,-.86,min(.045,1.4*(y-.52)));
      pole.addScaledVector(reach,-pole.dot(reach)).normalize();
      const mid=length*.5;
      elbow.copy(reach).multiplyScalar(mid).addScaledVector(pole,Math.sqrt(max(0,.326**2-mid**2)));
      upper.quaternion.setFromUnitVectors(down,unit.copy(elbow).normalize());
      lower.position.copy(upper.position).add(elbow);
      lower.quaternion.setFromUnitVectors(down,unit.copy(reach).multiplyScalar(length).sub(elbow).normalize());
    }
    const offset=name.charCodeAt(0)*.087;
    function pose({time=0,run=0,action='',amount=0}={}){
      const t=time*11.7+offset,bounce=cos(2*t),pelvis=.929-run*(.059-.022*bounce);
      const focus=action==='aim'||action==='pass'||action==='hold';
      body.position.y=pelvis*body.scale.y;
      head.rotation.set(.02*sin(time*2.7+offset)-(focus?.085:.14)*amount,
        .09*sin(time*1.23+offset)*(1-amount),.017*sin(time*2.41));
      for(const limb of limbs){
        const {s,thigh,shin,shoe}=limb;
        const stride=s*sin(t),lift=max(0,s*cos(t)),advance=.32*stride*run;
        const drop=pelvis-.094-run*(.17*lift+.04*stride**2),bend=acos(min(1,hypot(drop,advance)/.853));
        thigh.rotation.x=-atan2(advance,drop)-bend;
        shin.rotation.x=2*bend;
        shoe.rotation.set(-(thigh.rotation.x+2*bend)+run*lift*.52,s*.085,0);
        const swing=run*stride;
        const ox=s*(shoulder*.001+.063),oy=-.098+run*(.258-.067*swing),oz=.096-.42*swing;
        let x=ox,y=oy,z=oz,w=amount;
        if(paint){
          w=1;x=s<0?-.098:-.069;y=.349;z=s<0?.38:.527;
        }
        if(action==='hold'){x=s*.102;y=.354;z=.413}
        if(action==='launch'){
          // Keep the palms on the ball as it passes above the forehead.
          w=1;x=s*.102;y=.354+.756*amount;z=.413-.175*amount;
        }
        if(action==='throw'){x=s*.102;y=1.11;z=.238}
        if(action==='pass'){x=s*.035;y=.306;z=.608}
        if(action==='block'){x=s*.23;y=1.152;z=.14}
        if(action==='smash'){
          if(s<0){x=-.25;y=1.145;z=.196}
          else{x=.51;y=.42;z=-.31}
        }
        if(action==='win'||action==='out'&&s>0){
          x=s*(.448+.07*sin(8*time));y=1.115;z=.11;
        }
        arm(limb,ox+(x-ox)*w,oy+(y-oy)*w,oz+(z-oz)*w);
      }
    }
    pose();
    return {root,pose,muzzle};
  }
  let visitor,mask,jacket,prepareGoat,restore;
  function goat(c){
    const root=group(scene),walker=visitor=kit.walker();
    walker.scale.setScalar(.54);walker.rotation.set(0,0,0);walker.position.set(0,0,0);root.add(walker);
    root.name='Искра';
    const {head,torso,eyes,bell}=walker.userData;
    // The shared visitor's animated coat does not use Three's static frustum
    // test. Enclose the whole rig, including the marker, in match-local space.
    const view=new T.Frustum(),vp=new T.Matrix4(),eye=new T.Vector3();
    const bounds={center:new T.Vector3(),radius:1.16};
    const front=[...eyes,bell],original=[walker,...front].map(o=>[o,o.visible]);
    const reduced=[];
    if(eco){
      // Keep every visible fibre. Only omit the far side of the muzzle when
      // looking straight at the back of the head, using the posed head frame.
      for(const m of head.children){
        const g=m.geometry;
        if(!g?.morphAttributes.position||m===walker.userData.beard)continue;
        const v=g.attributes.position,ix=g.index?.array,list=[];
        const hidden=i=>Math.abs(v.getX(i))<.126&&v.getZ(i)>.12&&v.getY(i)<.06&&v.getY(i)>-.25;
        for(let i=0;i<(ix?.length??v.count);i+=3){
          const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;
          if(hidden(a)&&hidden(b)&&hidden(c))continue;
          list.push(a,b,c);
        }
        const full=g.index;
        g.setIndex(list);
        reduced.push({geo:g,full,low:g.index});
        g.setIndex(full);
      }
    }
    let wasRear=false;
    prepareGoat=camera=>{
      camera.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      view.setFromProjectionMatrix(vp);
      root.localToWorld(bounds.center.set(0,.62,0));
      walker.visible=view.intersectsSphere(bounds);
      if(!walker.visible||!eco)return;
      head.worldToLocal(eye.copy(camera.position));
      const rear=eye.z< -3&&Math.abs(eye.x)<-.24*eye.z&&eye.y>=0&&eye.y<-.50*eye.z;
      if(rear===wasRear)return;
      wasRear=rear;
      for(const part of front)part.visible=!rear;
      for(const {geo,full,low} of reduced)geo.setIndex(rear?low:full);
    };
    restore=()=>{
      for(const [o,visible] of original)o.visible=visible;
      for(const {geo,full} of reduced)geo.setIndex(full);
    };
    let muzzle;
    if(paint){
      mask=group(head);jacket=group(torso);
      const face=part(),suit=part();
      goggles(face,c,true);face.build(mask);
      const saddle=(x,y,z)=>[x,58-z,y];
      suit.profile(c,[[-438,298,306],[-413,395,382],[-367,409,409],
        [-188,412,417],[128,404,411],[209,375,392],[248,302,325]],20,saddle);
      for(const z of [-371,127]){
        suit.profile(ink,[[z-31,411,416],[z+31,417,424]],20,saddle);
        suit.profile(sole,[[z-7,418,425],[z+7,419,425]],20,saddle);
      }
      suit.oval(ink,0,467,-132,44,21,124);
      suit.oval(ink,0,467,-22,141,21,39);
      // The marker is fixed to a visible side harness, not to the mouth.
      suit.oval(slate,-394,70,-58,88,125,227);
      suit.oval(c,-433,70,-58,63,92,177);
      suit.oval(ink,-489,82,255,48,54,403,.04,.06);
      suit.oval(slate,-510,84,451,58,65,191);
      suit.oval(c,-521,86,430,54,68,85);
      suit.build(jacket);
      const mount=group(jacket,-.537,.18,.254);mount.scale.setScalar(1/.54);
      muzzle=marker(mount,c,0,0,.19);
    }
    function pose({time=0,run=0,action='',amount=0}={}){
      kit.poseWalker(walker,time,run,skin||0);
      if(action==='aim')head.rotation.y*=1-.8*amount;
      if(action==='throw'||action==='smash'||action==='win')head.rotation.x-=.4*amount;
      if(action==='out')head.rotation.x+=.35*amount;
    }
    pose();
    return {root,pose,muzzle};
  }
  function dispose(){
    restore?.();
    mask?.removeFromParent();jacket?.removeFromParent();visitor?.removeFromParent();
  }
  return {person,goat,dispose,prepare(camera){prepareGoat?.(camera)}};
};
