// A worktop at the gym cooler. All measurements are in metres, relative to the mat.
window.iskraShaker = function (T, scene) {
  const {PI, sin, cos, abs} = Math, half = PI / 2, turn = 2 * PI;
  const dark = 0x191d29, graphite = 0x33394c, yellow = 0xffc326, silver = 0xc3cedc, white = 0xf6f3eb;
  function place(parent, obj, x=0, y=0, z=0) {
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const group = (parent,...p) => place(parent,new T.Group(),...p);
  const solid = new T.MeshStandardMaterial({vertexColors:true, roughness:.49, metalness:.16});
  // Batch permanently attached, solid parts per hinge.
  const batches = new Map();
  function part(parent, geom, paint, x=0,y=0,z=0, rx=0,ry=0,rz=0) {
    if(typeof paint === 'number') {
      geom.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
      const color = new T.Color(paint), n = geom.attributes.position.count, rgb = new Float32Array(3*n);
      for(let i=0;i<n;i++) color.toArray(rgb,3*i);
      geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      if(!batches.has(parent))batches.set(parent,[]);
      batches.get(parent).push(geom.index ? geom : geom.setIndex(Array.from({length:n},(_,i)=>i)));
      return;
    }
    const mesh = place(parent,new T.Mesh(geom,paint),x,y,z);
    mesh.rotation.set(rx,ry,rz);
    return mesh;
  }
  const box = (p,c,x,y,z,w,h,d,r=0) => part(p,r ? new T.RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),c,x,y,z);
  const drum = (p,c,x,y,z,r,h,b=r,n=48) => part(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z);
  const ring = (p,c,x,y,z,r,t) => part(p,new T.TorusGeometry(r,t,8,56),c,x,y,z,half);
  const wrap = (p,c,y,r,h,b=r,arc=turn,angle=0) => part(p,new T.CylinderGeometry(r,b,h,64,1,true,angle-arc/2,arc),c,0,y,0);
  const clear = (color, opacity) => new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false});
  function painted(w,h,draw, options={}) {
    const canvas = document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return new T.MeshBasicMaterial({map,...options});
  }
  function text(c,label,x,y,size,color,weight=800) {
    c.font=weight+' '+size+'px Onest,sans-serif';
    c.textAlign="center"; c.fillStyle=color;
    c.fillText(label,x,y);
  }
  function shield(c,x,y,size) {
    c.save(); c.translate(x,y); c.scale(size/100,size/100);
    c.fillStyle='#ffce2c';
    c.beginPath();c.moveTo(-50,-49);c.lineTo(50,-49);c.lineTo(50,5);
    c.quadraticCurveTo(50,28,0,52);c.quadraticCurveTo(-50,28,-50,5);
    c.closePath();c.fill();
    c.fillStyle='#16171d'; c.fillRect(-28,-26,56,15); c.fillRect(-8,-15,16,40);
    c.restore();
  }

  scene.background = new T.Color(0x171929);
  scene.fog = new T.Fog(0x26263b,1.08,4.7);
  scene.add(new T.HemisphereLight(0xfff9f2,0xc0adbd,1.78));
  place(scene,new T.DirectionalLight(0xffe3bd,2.44),1.2,2,.48);
  place(scene,new T.DirectionalLight(0xb8deff,2.28),-1,.8,-1);
  const counter = group(scene,0,.82,0);

  // Timber fins, illuminated shelf and rubber bar mat.
  box(counter,dark,0,.16,-1.54,5.6,2.7,.15);
  for(let i=-34;i<=34;i++) box(counter,i%3 ? 0x724633 : 0x85553b,i*.08,.16,-1.43,.053,2.5,.1);
  const glow = new T.MeshBasicMaterial({color:0xffe7ac});
  const shelfTop=.035;
  for(const height of [shelfTop-.067/2,.47]) {
    box(counter,graphite,0,height,-1.24,5.5,.067,.37);
    box(counter,glow,0,height-.032,-1.05,5.5,.009,.009);
  }
  for(let i=0;i<5;i++) {
    const x=-1.24+i*.126;
    drum(counter,i%3===0 ? 0xb66539 : dark,x,shelfTop+.21/2,-1.22,.054,.21,.054,20);
    drum(counter,graphite,x,.252,-1.22,.051,.035,.051,20);
    drum(counter,i%3===0 ? silver : yellow,x,.196,-1.22,.0543,.014,.0543,20);
  }
  // Folded towels and brushed-steel sports bottles in the alcove.
  for(let i=0;i<4;i++){
    const x=-.397+i%2*.014, y=shelfTop+(i+.5)*.068;
    box(counter,i%2 ? 0x46485a : graphite,x,y,-1.207,.353,.068,.254,.032);
    box(counter,0xb97844,x+.12,y,-1.08,.016,.047,.004,.002);
  }
  for(let i=0;i<3;i++){
    const x=-.119+i*.107;
    drum(counter,i===1 ? graphite : 0x606d7a,x,shelfTop+.249/2,-1.219,.043,.249);
    drum(counter,graphite,x,.29,-1.219,.033,.026,.043);
    drum(counter,dark,x,.315,-1.219,.033,.024);
    part(counter,new T.TorusGeometry(.023,.005,7,24),i===1 ? yellow : dark,x,.327,-1.219);
  }
  box(counter,0x35384a,0,-.041,.035,3.8,.064,.695,.008);
  box(counter,dark,0,-.005,0,.98,.009,.48,.004);
  for(let i=-95;i<=95;i++) {
    if(abs(i)<19)continue;
    box(counter,0x36394a,i*.005,-.0006,0,.002,.0012,.44);
  }
  for(let z of [-.231,.231]) box(counter,0xc18a3d,0,0,z,.96,.001,.001);
  const shadowPaint = painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#00000b');g.addColorStop(.45,'#040412cf');g.addColorStop(1,'#04041200');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  },{transparent:true, depthWrite:false});
  function shadow(x,z,d,paint=shadowPaint) {
    return part(counter,new T.PlaneGeometry(d,d),paint,x,.0003,z,-half);
  }
  const cupShadow=shadow(0,0,.156,shadowPaint.clone()), lidShadow=shadow(.133,.008,.18);

  // Curved labelling on the jar and a matching ribbed, single-serve sachet.
  const label = painted(512,640,(c,w,h)=>{
    c.fillStyle='#222337'; c.fillRect(0,0,w,h);
    c.fillStyle='#814227'; c.beginPath(); c.moveTo(-10,428);c.lineTo(w,286);c.lineTo(w,h);
    c.lineTo(0,h);c.fill();
    c.fillStyle='#f6b723'; c.beginPath();c.moveTo(0,0);c.lineTo(0,286);c.lineTo(162,0);c.fill();
    shield(c,254,92,115);
    text(c,"Т-СПОРТ",256,214,44,"#fcc12c");
    text(c,"ПРОТЕИН",256,338,95,"#fffaf1",900);
    text(c,"ШОКОЛАД",256,529,57,"#ffdfaa");
    for(let i=0;i<30;i++)c.fillRect(91+i*11,572,i%3+2,19);
  });
  const jar=group(counter,-.307,0,-.084);
  shadow(-.307,-.084,.34);
  drum(jar,dark,0,.1,0,.094,.2);
  drum(jar,graphite,0,.207,0,.076,.026,.094);
  drum(jar,dark,0,.232,0,.083,.026);
  for(let angle=0;angle<turn;angle+=turn/88)drum(jar,graphite,.082*sin(angle),.232,.082*cos(angle),.0014,.023,.0014,6);
  for(let h of [.014,.195,.218])ring(jar,yellow,0,h,0,h===.218?.078:.093,.002);
  wrap(jar,label,.106,.0945,.157,.0945,1.5,.4);
  const packet=group(counter);
  box(packet,graphite,0,0,0,.069,.104,.013,.006);
  part(packet,new T.PlaneGeometry(.067,.086),label,0,0,.0073);
  for(let dy of [-1,1]) {
    box(packet,silver,0,dy*.049,0,.071,.009,.004);
    for(let i=-15;i<=15;i++)box(packet,graphite,i*.0022,dy*.049,0,.0007,.009,.0042);
  }
  const packetShadow=shadow(-.117,.097,.171);


  // The spout swivels back to leave room for the packet and lid.
  const spout = group(counter,-.133,0,0);
  shadow(-.133,0,.117);
  drum(counter,graphite,-.133,.008,0,.033,.016,.037);
  drum(counter,silver,-.133,.087,0,.018,.15,.019);
  drum(counter,dark,-.133,.149,0,.019,.018);
  ring(counter,0x6bb2de,-.133,.148,0,.019,.002);
  const chrome = painted(256,16,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    ['#363a4a','#68748a','#ddd9d2','#ffeece','#a38168','#47374b','#302f44','#617a95','#ffffff',
      '#a0b0c1','#414254','#363a4a'].forEach((col,i)=>g.addColorStop(i/11,col));
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  // A continuous bend keeps the chrome reflection intact around both elbows.
  const pipe=new T.CylinderGeometry(.012,.012,1,32,28,true);
  for(let j=0;j<=28;j++){
    const a=PI*Math.max(0,Math.min(1,(j-1-(j>13?2:0))/24));
    const dx=(j>13?.108:.025)-.025*cos(a);
    const dy=j===0?.158 : j===28?.226 : .248+.025*sin(a);
    for(let i=0;i<=32;i++) {
      const u=turn*i/32, width=.012*sin(u);
      pipe.attributes.position.setXYZ((28-j)*33+i,dx+width*cos(a),dy-width*sin(a),.012*cos(u));
    }
  }
  part(spout,pipe,chrome);
  drum(spout,graphite,.133,.222,0,.015,.022);
  drum(spout,chrome,.133,.217,0,.0153,.007);
  const stream=group(counter);
  drum(stream,clear(0x76dbff,.71),0,.5,0,.005,1,.0036,18).renderOrder=1;
  drum(stream,clear(0xe4f7ff,.88),-.0016,.5,.0035,.0011,1,.0006,8).renderOrder=2;
  const splash=group(counter);
  const shine=clear(0xd0f9ff,.83);
  for(let i=0;i<2;i++)ring(splash,shine,0,0,0,.02,.00065);
  const drops=[];
  for(let i=0;i<9;i++)drops.push(part(splash,new T.SphereGeometry(.0011+i%3*.00034,8,6),shine));

  // Matching screw cap with grip grooves, hinged plug and a carry loop.
  const cap=group(counter);
  drum(cap,dark,0,.014,0,.049,.025,.05);
  drum(cap,graphite,0,.034,0,.028,.017,.048);
  drum(cap,dark,0,.042,0,.028,.005);
  for(let i=0;i<56;i++){
    const a=turn*i/56;
    drum(cap,graphite,.049*sin(a),.014,.049*cos(a),.0014,.016,.0014,6);
  }
  for(const y of [.003,.024])ring(cap,yellow,0,y,0,.049,.0013);
  drum(cap,white,.008,.052,0,.014,.017);
  drum(cap,dark,.008,.064,0,.018,.01);
  box(cap,dark,-.009,.065,0,.056,.008,.013,.003);
  box(cap,yellow,-.04,.049,0,.011,.036,.023,.004);
  part(cap,new T.TorusGeometry(.019,.004,10,40),yellow,-.048,.022,0,0,0,.5);

  const cup=group(counter);
  // Thin colour gradients in the outer wall stand in for strip light reflections.
  const shell=painted(1024,32,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    const stops=[[0,.05],[.20,.12],[.254,.84],[.272,.32],[.312,.12],[.32,.68],[.327,.5],[.329,.1],[.36,.1],[.365,.29],
      [.369,.1],[.409,.04],[.61,.07],[.655,.22],[.66,.56],[.68,.64],[.681,.13],[.73,.35],[.75,.7],[.793,.08],[1,.05]];
    for(const [x,a] of stops)g.addColorStop(x,'rgba(200,231,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  },{transparent:true,side:T.DoubleSide,depthWrite:false});
  wrap(cup,shell,.092,.046,.169,.036).renderOrder=4;
  drum(cup,graphite,0,.007,0,.0363,.014,.0363);
  ring(cup,silver,0,.011,0,.036,.001);
  ring(cup,graphite,0,.176,0,.045,.002);
  const threads=clear(0xdef2ff,.76);
  for(const y of [.166,.17,.174]) ring(cup,threads,0,y,0,.0456,.001).renderOrder=5;

  // The game accepts 56–74% of usable height. Mark that band in object space
  // so the level and the tick marks share the same perspective on small screens.
  const base=.014, fill=.152;
  const radius = y=>.03625+(y-.007)*.010/.169;
  const band=group(cup);
  const bottom=base+.56*fill, top=base+.74*fill;
  wrap(band,clear(yellow,.25),(bottom+top)/2,radius(top),top-bottom,radius(bottom)).renderOrder=5;
  const line=new T.MeshBasicMaterial({color:yellow});
  for(const y of [bottom,top])wrap(band,line,y,radius(y)+.0001,.0024,radius(y),PI,.14);
  const markings=painted(512,896,(c,w,h)=>{
    c.shadowColor='#080a15';c.shadowBlur=10;c.shadowOffsetY=3;
    c.fillStyle='white';
    for(let i=1;i<=19;i++){
      const y=h-i*h/20;
      c.fillRect(395,y-4,i%2 ? 31 : 64,8);
      if(i%4===0)text(c,String(i*25),333,y+15,46,'white');
    }
    text(c,"мл",344,62,43,"white");
    shield(c,164,607,164);
  },{transparent:true,depthWrite:false});
  wrap(cup,markings,base+fill/2,radius(base+fill)+.00045,fill,radius(base)+.00045,1.98,.17).renderOrder=6;

  // Deform just the top ring of the liquid. The lower vertices stay seated
  // against the base; the upper radius tracks the taper of the tumbler.
  const liquid=new T.CylinderGeometry(1,1,1,56);
  const water=new T.MeshStandardMaterial({color:0x42caff,roughness:.2,transparent:true,opacity:.8});
  const drink=part(cup,liquid,water);
  drink.renderOrder=2;
  const position=liquid.attributes.position, original=position.array.slice();
  const foam=group(cup);
  const crema=new T.MeshStandardMaterial({color:0xf6d8b8,roughness:.72});
  const cocoa=new T.MeshLambertMaterial({color:0xca8251});
  const powder=place(counter,new T.InstancedMesh(new T.SphereGeometry(1,7,5),cocoa,34));
  const grain=new T.Object3D();
  for(let i=0;i<34;i++){
    const a=i*2.4,r=.029+i%6*.0015;
    part(foam,new T.SphereGeometry(.0015+.0009*(i%4),8,5),0xf0cea2,r*sin(a),0,r*cos(a));
  }
  drum(foam,crema,0,0,0,.0383,.0016);
  const pale=new T.Color(0xd19865), chocolate=new T.Color(0x915232), blue=new T.Color(0x18b6e4);
  for(const [parent,pieces] of batches){
    parent.add(new T.Mesh(T.mergeGeometries(pieces),solid));
  }
  batches.clear();


  const ease=(a,b,x)=>{
    const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };
  let parkedAt;
  return function pose(clock,glass,reduce,aspect,camera) {
    const {phase, level, progress}=glass;
    const time=reduce ? 0 : clock, kick=reduce ? 0 : glass.kick;
    const mixing=phase==="mix"||phase==="serve", pouring=phase==="pour";
    const p=mixing ? 1 : phase==="powder" ? progress : 0;
    const added=ease(.25,.68,p), mixed=mixing ? progress : 0;
    const lift=ease(.75,.99,p), height=base+fill*level+.009*added;
    const measure=level>=.56&&level<=.74;
    const right=aspect>1;
    const frame=right ? .422 : Math.max(.535,.378/aspect);
    camera.near=.04;camera.far=9;camera.aspect=aspect;
    camera.fov=360/PI*Math.atan(frame/1.02);
    camera.position.set((right?.078:.024)+.01*sin(time*.45),1.04,.49);
    camera.lookAt(0,.944,0);
    camera.setViewOffset(aspect*1000,1000,(right?-.126:.012)*aspect*1000,right?0:135,aspect*1000,1000);
    camera.updateProjectionMatrix();

    if(pouring||!level)parkedAt=undefined;
    else if(parkedAt===undefined)parkedAt=clock;
    const swivel=reduce||mixing ? 1 : ease(0,.26,Math.max(clock-(parkedAt??clock),p*1.4));
    spout.rotation.y=parkedAt===undefined ? 0 : 1.69*swivel;
    stream.visible=splash.visible=pouring;
    stream.position.y=splash.position.y=height;
    stream.scale.y=.212-height;
    for(let i=0;i<2;i++){
      const radius=.27+((time*2+i*.5)%1)*1.3;
      splash.children[i].scale.setScalar(radius);
    }
    drops.forEach((d,i)=>{
      const t=(i*.279+time*3)%1;
      d.position.set(.023*t*sin(i*2.4),.065*t*(1-t),.027*t*cos(i*2.4));
    });

    const toss=ease(0,.26,p), away=ease(.62,.85,p);
    packetShadow.visible=toss-away<.25;
    packet.position.set(-.117+.081*(toss-away),.009+.225*toss-.231*away,
      .097*(1-ease(.39,1,toss)+ease(0,.54,away)));
    packet.scale.z=1-.66*away;
    packet.rotation.set(-half*(1-toss+away),.13*(1-toss),-.16-2.36*toss+.05*sin(time*32)*(toss-away));
    powder.visible=p>.25&&p<.71;
    if(powder.visible)for(let i=0;i<powder.count;i++){
      const f=(time*2.9+.38*i)%1;
      grain.position.set(sin(i)*.005,.193-(.193-height)*f,cos(i)*.006);
      grain.scale.setScalar(.001+i%4*.00046);
      grain.updateMatrix();powder.setMatrixAt(i,grain.matrix);
    }
    if(powder.visible)powder.instanceMatrix.needsUpdate=true;

    const reach=right ? .034 : .016;
    cup.position.set(reach*kick,.041*abs(kick),.04*abs(kick));
    cup.rotation.z=-kick*(right ? .201 : .16);
    cupShadow.position.x=cup.position.x;
    cupShadow.material.opacity=1-.55*abs(kick);
    const raised=.195*ease(0,.52,lift)-.034*ease(.81,1,lift);
    cap.position.copy(cup.position);
    cap.position.x+=.133*(1-ease(.31,.9,lift))-raised*sin(cup.rotation.z);
    cap.position.y+=raised*cos(cup.rotation.z);
    cap.position.z+=.008*(1-lift);
    cap.rotation.set(0,.84*(1-lift),cup.rotation.z);
    lidShadow.visible=lift<.2;
    band.visible=!added;
    line.color.setHex(measure?0xffef60:yellow);

    drink.visible=level>.001;
    water.opacity=.79+.21*added;
    water.color.copy(blue).lerp(chocolate,ease(0,.5,added)).lerp(pale,mixed*.68);
    const slope=kick*.29+(pouring&&!reduce ? .034*sin(time*24) : 0);
    for(let i=0;i<original.length;i+=3){
      const x=original[i], z=original[i+2];
      const y=original[i+1]<0 ? base : height+.037*x*slope;
      const r=radius(y)-.001;
      position.setXYZ(i/3,x*r,y,z*r);
    }
    position.needsUpdate=true;
    foam.visible=added>0;
    foam.position.y=height;
    foam.rotation.z=Math.atan(slope);
    foam.scale.setScalar(added*(radius(height)-.0015)/.039);
    crema.color.copy(chocolate).lerp(pale,mixed);
  };
};
