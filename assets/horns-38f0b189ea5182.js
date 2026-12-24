/* Рога в дело. The same chair, shot and contacts in each floor's own 3D room.
   Local -Z points down the lane. Distances in metres, time in seconds. */
window.iskraHorns=function(a,floor){
  const {T,scene,rounded,box,cyl,shadow}=a;
  const {sin,cos,hypot,min,max,abs,PI}=Math;
  const coffee=floor===3, paper=floor===4;
  const [x,z,yaw]=coffee?[1.86,2.77,0]:[paper?-2.37:2.37,-1.23,paper?-PI/2:PI/2];
  const distance=coffee?3.96:3.47,reach=1.28;
  const point=(u,v)=>[x+u*cos(yaw)-v*sin(yaw),z+u*sin(yaw)+v*cos(yaw)];
  const stop=['Рога в дело',...point(0,reach),yaw,-.085];
  const group=(parent,name)=>{
    const g=new T.Group();g.name=name;parent.add(g);return g;
  };
  const lane=group(scene,'Рога в дело');lane.position.set(x,0,z);lane.rotation.y=-yaw;
  const cart=group(lane,'Офисное кресло'),seat=group(cart,'Спинка'),axle=group(cart,'Крестовина');
  const black=0x202333,rim=0x454954,steel=0xc6cadd,pearl=0xfff0cf,gold=0xffbf22;
  const fabric=coffee?0x9a3946:paper?0x67479a:0x274771;
  const trim=coffee?0xfb9349:paper?0xfc9eb5:gold;
  const cloth=(...v)=>seat.add(rounded(...v));
  // Bake each rigid part in its own local frame, leaving swivels and wheels live.
  function bake(parent){
    const shapes=[];
    for(const o of parent.children.slice()){
      if(!o.isMesh||o.material.transparent)continue;
      o.updateMatrix();
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      geo.applyMatrix4(o.matrix);
      const n=geo.attributes.position.count,colors=new Float32Array(3*n);
      for(let j=0;j<n;j++)o.material.color.toArray(colors,3*j);
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      shapes.push(geo);parent.remove(o);
    }
    const mesh=new T.Mesh(T.mergeGeometries(shapes),new T.MeshLambertMaterial({vertexColors:true}));
    mesh.receiveShadow=true;parent.add(mesh);
  }
  cart.add(shadow(-.085,.019,-.05,.60,.55,.49));
  axle.add(cyl(0,.224,0,.07,.085,.189,black),cyl(0,.37,0,.045,.045,.17,steel),
    cyl(0,.314,0,.077,.077,.04,trim),cyl(0,.129,0,.113,.113,.048,rim));
  const wheels=[];
  for(let i=0;i<5;i++){
    const a=2*PI*i/5,dx=sin(a)*.355,dz=cos(a)*.355;
    const spoke=rounded(dx/2,.132,dz/2,.064,.045,.365,rim,.018);
    spoke.rotation.set(.138,a,0,'YXZ');
    axle.add(spoke,cyl(dx,.092,dz,.026,.026,.052,steel));
    const wheel=group(axle,'Ролик');
    wheel.position.set(dx,.058,dz);
    for(const s of [-1,1]){
      const tyre=cyl(.027*s,0,0,.05,.05,.034,black);
      const cap=cyl(.045*s,0,0,.024,.024,.005,steel);
      cap.rotation.z=tyre.rotation.z=PI/2;
      wheel.add(tyre,cap,box(.049*s,.008,0,.004,.021,.009,rim));
    }
    bake(wheel);wheels.push(wheel);axle.add(shadow(dx,.021,dz,.112,.103,.70));
  }
  bake(axle);
  seat.position.y=.423;
  cloth(0,.01,0,.51,.08,.51,black,.038);
  cloth(0,.083,-.021,.628,.114,.594,fabric,.055);
  cloth(0,.055,-.02,.632,.013,.59,trim);
  const lever=cyl(.236,-.038,.059,.009,.009,.218,steel,8);
  lever.rotation.z=PI/2;seat.add(lever);
  cloth(.353,-.038,.059,.049,.028,.115,black,.012);
  for(const s of [-1,1]){
    cloth(.323*s,.138,.011,.036,.26,.061,rim);
    cloth(.325*s,.261,.008,.088,.053,.312,black);
    cloth(s*.263,.417,.218,.088,.526,.132,fabric,.042);
  }
  const back=rounded(0,.436,.256,.535,.59,.113,fabric,.054);
  back.rotation.x=.114;seat.add(back);
  for(let j=0;j<7;j++){
    const seam=rounded(0,.22+j*.062,.222+j*.007,.464,.047,.061,0x151f33,.019);
    seam.rotation.x=.114;seat.add(seam);
  }
  cloth(0,.033,.257,.122,.093,.203,rim);
  cloth(0,.358,.35,.08,.678,.058,black);
  cloth(0,.421,.38,.017,.508,.009,trim);
  cloth(0,.648,.345,.46,.045,.044,black);
  for(const s of [-1,1]){
    const brace=rounded(s*.115,.335,.329,.037,.316,.044,rim,.018);
    brace.rotation.z=-s*.69;
    seat.add(brace);
    for(let i=0;i<8;i++){
      const line=box(s*.153,.267+i*.045,.297+i*.0052,.129,.006,.006,black);
      line.rotation.x=.114;seat.add(line);
    }
    const bolt=cyl(s*.206,.651,.369,.012,.012,.008,steel,10);
    bolt.rotation.x=PI/2;seat.add(bolt);
  }
  cloth(0,.755,.301,.377,.151,.117,trim,.054);
  cloth(0,.766,.361,.082,.016,.005,black);
  cloth(0,.741,.361,.02,.046,.006,black);
  bake(seat);

  const gifts=[],rows=coffee?3:paper?4:3;
  const rise=paper?.293:.324,span=paper?.314:.307;
  for(let j=0;j<rows;j++)for(let k=0;k<rows-j;k++){
    const top=j===rows-1, tint=top?gold:(j+k)%2?pearl:fabric;
    const body=group(lane,top?'Золотая мишень':paper?'Посылка':coffee?'Стакан':'Банка');
    const ink=tint===pearl?fabric:top?black:pearl;
    if(paper){
      body.add(rounded(0,-.013,0,.287,.265,.279,tint,.013),
        rounded(0,.119,0,.303,.054,.295,tint,.009),
        box(0,.001,0,.053,.295,.297,ink),box(0,.148,0,.303,.004,.053,ink),
        box(0,.002,0,.289,.294,.053,ink));
    }else{
      body.add(cyl(0,0,0,.132,coffee?.104:.132,.30,tint,20),
        cyl(0,.15,0,.144,.146,.024,coffee?black:steel,20),
        cyl(0,-.153,0,coffee?.105:.137,coffee?.105:.137,.018,coffee?tint:steel,20));
      body.add(cyl(0,-.073,0,.135,coffee?.127:.135,.022,ink,20));
      body.add(box(0,.044,.136,.105,.023,.013,ink),box(0,.003,.136,.025,.066,.013,ink));
      if(coffee)body.add(cyl(0,.165,0,.123,.131,.015,black),box(0,.175,.094,.049,.004,.011,rim));
      else body.add(cyl(0,.162,0,.132,.132,.004,rim),cyl(0,.166,0,.127,.127,.005,steel),
        rounded(0,.173,.01,.051,.01,.093,rim,.004));
    }
    bake(body);
    const contact=shadow(0,.017,0,.246,.207,.50);lane.add(contact);
    const pin={body,contact,u:(k-(rows-j-1)/2)*span,h:.014+rise*(.5+j),top,j};
    gifts.push(pin);
  }
  // The target casts its own shadow, with separate contacts for falling pieces.
  const trail=group(lane,'Прицел');
  for(let i=0;i<9;i++){
    const l=.58+i*(distance-.99)/9;
    trail.add(rounded(0,.023,-l,.037,.006,.173,0xffdd7c,.003));
  }
  for(const side of [-1,1])trail.add(box(side*.099,.025,-distance+.39,.061,.009,.318,gold,side*.75));
  bake(trail);
  const marker=group(lane,'Метка');
  for(const side of [-1,1])marker.add(box(side*.045,.015,0,.035,.149,.025,0xffe399,0));
  marker.children.forEach((v,i)=>v.rotation.z=i?-.66:.66);
  bake(marker);
  const pop=new T.InstancedMesh(new T.BoxGeometry(.054,.009,.105),new T.MeshLambertMaterial(),30);
  const scratch=new T.Object3D();
  for(let i=0;i<pop.count;i++)pop.setColorAt(i,new T.Color([gold,pearl,trim,0xff5532][i%4]));
  pop.frustumCulled=false;lane.add(pop);
  let phase='',age=0,angle=0,round=0,offset=0,cheer=-1,sound,quiet;
  let targetX,targetZ;
  const spin={};
  const radius=rise*.5;
  function reset(){
    age=0;cheer=-1;pop.visible=false;
    const side=paper?-1:1;
    offset=side*[.41,-.5,.04,.57,-.28][round%5];
    // Routes sample the floor every 8 cm. The stack only moves between rounds.
    [targetX,targetZ]=point(offset,-distance);
    angle=side*[-.166,.152,-.248,-.112,.198][round%5];
    Object.assign(spin,{x:0,z:0,vx:0,vz:0,turn:0,swivel:0,roll:0});
    for(const v of gifts){
      Object.assign(v,{x:v.u+offset,y:v.h,z:-distance,vx:0,vy:0,vz:0,roll:0,tilt:0,wx:0,wz:0,hit:false});
    }
    show();
  }
  function show(){
    const c=spin;
    cart.position.set(c.x,0,c.z);
    const recoil=age-.19;
    seat.rotation.set(recoil>0?.123*sin(19*recoil)*Math.exp(-5*recoil):0,c.swivel,0);
    for(const wheel of wheels)wheel.rotation.set(c.roll,-angle,0,'YXZ');
    const aiming=phase==='aim';
    trail.visible=aiming;trail.rotation.y=-angle;
    marker.visible=aiming;marker.position.set(offset,rows*rise+.175,-distance);
    for(const v of gifts){
      v.body.position.set(v.x,v.y,v.z);
      v.body.rotation.set(v.roll,0,v.tilt);
      v.contact.position.set(v.x,.018,v.z);
      v.contact.scale.setScalar(.52/(1+v.y*.9));
    }
    const t=age-cheer;
    pop.visible=cheer>=0&&t<1.17&&!quiet;
    if(pop.visible){
      for(let i=0;i<pop.count;i++){
        const a=i*2.4,r=(.52+(i%7)*.29)*t;
        scratch.position.set(offset+cos(a)*r,max(.064,rows*rise+t*(1.9+(i%5)*.8)-5.8*t*t),-distance+sin(a)*r);
        scratch.rotation.set(7*t+i,a,5*sin(i)*t);
        scratch.scale.setScalar(min(1,(1.17-t)*4));
        scratch.updateMatrix();pop.setMatrixAt(i,scratch.matrix);
      }
      pop.instanceMatrix.needsUpdate=true;
    }
  }
  // Radial impulses dislodge neighbours. Upper tiers start falling only as
  // their supports move. Step in small increments even on a slow phone.
  function wake(v,vx,vy,vz){
    v.hit=true;v.vx=vx;v.vy=vy;v.vz=vz;
    v.wx=vz*2.5;v.wz=-vx*3.1+(v.u>0?.48:-.48);
    if(v.top){cheer=age;sound('steel')}
  }
  function step(dt){
    const c=spin;
    if(age<.19)return;
    if(!c.roll){
      c.vx=6.9*sin(angle);c.vz=-6.9*cos(angle);c.turn=angle*11+Math.sign(angle||1)*1.76;
      sound('wood');
    }
    const speed=hypot(c.vx,c.vz),friction=max(0,1-5.3*dt/max(speed,.001));
    c.roll-=dt*speed/.05;c.x+=dt*c.vx;c.z+=dt*c.vz;c.vx*=friction;c.vz*=friction;
    c.swivel+=dt*c.turn;c.turn*=1-1.6*dt;
    for(const v of gifts){
      const dx=v.x-c.x,dz=v.z-c.z,r=hypot(dx,dz);
      // The castors reach the bottom row before the armrests and headrest.
      if(!v.hit&&r<(v.j===0?.433:v.j===1?.32:.19)){
        const scale=1/max(.01,r),nx=dx*scale,nz=dz*scale;
        const impulse=max(1,c.vx*nx+c.vz*nz);
        wake(v,c.vx*.48+nx*1.52,1.08+min(2,impulse*.4),c.vz*.48+nz*1.52);
        c.vx-=nx*impulse*.068;c.vz-=nz*impulse*.068;c.turn-=nx*impulse*.72;
        sound('steel');
      }
      if(!v.hit&&v.j&&gifts.some(b=>b.j===v.j-1&&abs(b.u-v.u)<.2&&b.hit&&
        hypot(b.x-b.u-offset,b.y-b.h,b.z+distance)>.113)){
        wake(v,(v.u>0?.76:-.76)+c.vx*.20,.44+.72*v.j,c.vz*.31);
      }
      if(!v.hit)continue;
      v.vy-=9.81*dt;v.y+=dt*v.vy;v.x+=dt*v.vx;v.z+=dt*v.vz;
      v.roll+=v.wx*dt;v.tilt+=v.wz*dt;
      if(abs(v.x)>1.49){v.x=Math.sign(v.x)*1.49;v.vx*=-.46}
      if(!coffee&&v.z< -4.46){v.z=-4.46;v.vz=abs(v.vz)*.45}
      const up=cos(v.roll)*cos(v.tilt);
      const base=.008+abs(up)*radius+(paper?
        radius*(abs(sin(v.roll))+abs(cos(v.roll)*sin(v.tilt))):.139*Math.sqrt(1-up*up));
      if(v.y<base){
        if(v.top&&v.vy< -1.5)sound(paper?'wood':coffee?'stone':'steel');
        v.y=base;v.vy=v.vy<-.74?-.39*v.vy:0;
        const f=v.vy===0?max(0,1-7*dt):.77;
        v.vx*=f;v.vz*=f;v.wx*=f;v.wz*=f;
        if(!v.vy&&age>1.46){
          const flat=PI/2;
          v.roll+=(Math.round(v.roll/flat)*flat-v.roll)*dt*13;
          v.tilt+=(Math.round(v.tilt/flat)*flat-v.tilt)*dt*13;
        }
      }
    }
    // Successive contacts spread fallen cups out instead of letting them
    // pass through the castors or come to rest inside their neighbours.
    for(const [i,v] of gifts.entries()){
      if(!v.hit)continue;
      const dx=v.x-c.x,dz=v.z-c.z,r=hypot(dx,dz);
      if(r<.469&&v.y<.59){
        const push=(.469-r)/max(r,.001);
        v.x+=dx*push;v.z+=dz*push;
      }
      for(let j=0;j<i;j++){
        const b=gifts[j];
        if(!b.hit||abs(v.y-b.y)>.28)continue;
        const x=b.x-v.x,z=b.z-v.z,d=hypot(x,z);
        if(d>=.334||d<.001)continue;
        const nx=x/d,nz=z/d,shift=(.334-d)*.5;
        b.x+=nx*shift;v.x-=nx*shift;b.z+=nz*shift;v.z-=nz*shift;
        const impulse=max(0,(v.vx-b.vx)*nx+(v.vz-b.vz)*nz)*.67;
        b.vx+=nx*impulse;v.vx-=nx*impulse;b.vz+=nz*impulse;v.vz-=nz*impulse;
      }
    }
  }
  function aim(p){
    p.facing=yaw+angle;
    p.x=x-reach*sin(p.facing);p.z=z+reach*cos(p.facing);
    trail.rotation.y=-angle;
  }
  function look(cam,hero){
    const slim=cam.aspect<.93;
    const t=phase==='aim'?0:min(1,max(0,(age-.24)/.99));
    const zoom=quiet?0:t*t*(3-2*t);
    const horiz=(slim?.44:1.55)*(paper?-1:1);
    const [u,v]=point(horiz+(spin.x*.32-horiz*.21)*zoom,(slim?3.29:2.86)-(distance+.10)*zoom);
    const [tu,tv]=point(zoom*(offset+spin.x)*.5,-1.1-(distance-1.07)*zoom);
    cam.clearViewOffset();cam.fov=slim?64:53;cam.updateProjectionMatrix();
    cam.position.set(u,(slim?2.83:2.28)-zoom*.54,v);cam.lookAt(tu,.50,tv);
    if(phase==='roll'&&age<.46){
      const dip=sin(PI*age/.46);
      hero.userData.torso.rotation.x+=.125*dip;
      hero.userData.head.rotation.x+=.59*dip;
    }
  }
  function begin(p,fx,reduced){
    sound=fx;quiet=reduced;phase='aim';reset();aim(p);
  }
  function tick(p,dt,axis){
    if(phase==='aim'){
      if(!axis)return false;
      turn(p,dt*axis*.61);return true;
    }
    if(phase!=='roll')return false;
    while(dt>1e-6){
      const d=min(dt,1/120);age+=d;dt-=d;step(d);
    }
    const push=age<.46?.395*sin(PI*age/.46):0;
    p.x=x-(reach-push)*sin(p.facing);p.z=z+(reach-push)*cos(p.facing);
    show();
    if(age>=2.86)phase='result';
    return true;
  }
  function turn(p,d){
    if(phase!=='aim')return;
    angle=max(-.336,min(.336,angle+d));aim(p);
  }
  function use(p){
    if(phase==='aim'){phase='roll';trail.visible=marker.visible=false}
    else if(phase==='result'){if(cheer>=0)round++;begin(p,sound,quiet)}
  }
  function feedback(){
    if(phase==='aim')return coffee?'Сбей золотой стакан':paper?'Сбей золотую коробку':'Сбей золотую банку';
    if(cheer>=0)return coffee?'Бариста · Хорошо, что пустые!':paper?'Мира · Доставка по частям!':'Вера · Оплата рогами принята!';
    if(phase==='roll')return 'Рога в дело';
    return spin.x<offset?'Чуть правее':'Чуть левее';
  }
  function blocks(u,v){
    const dx=x-u,dz=z-v,tx=targetX-u,tz=targetZ-v;
    return dx*dx+dz*dz<.72*.72||tx*tx+tz*tz<.93*.93;
  }
  function end(p){
    phase='';p.x=stop[1];p.z=stop[2];p.facing=p.yaw=yaw;p.pitch=-.085;reset();
  }
  reset();
  const near=p=>hypot(x-p.x,z-p.z)<1.52;
  const corners=[[-.79,-.79],[-.79,.79],[.79,.79],[.79,-.79]].map(([u,v])=>point(u,v));
  return {stop,begin,turn,look,tick,use,end,blocks,near,corners,feedback,get phase(){return phase},get win(){return cheer>=0}};
};
