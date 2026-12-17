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
  // Knots distort the surrounding grain. Highlight and shade the two planed edges.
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
  const timber=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>box(pine,m,x,y,z,w,h,d,rx,ry,rz+(rand()>.5?pi:0));
  // Stagger knots by cutting each long board at a different point behind the side walls.
  const slat=(color,y,z,h,d)=>{
    const offcut=2.7*rand();
    timber(color,offcut*(rand()-.5),y,z,5.6+offcut,h,d);
  };
  const cedar=()=>[0xc28b6c,0xcc9468,0xc99271,0xe2a87b,0xb87f63][Math.floor(rand()*5)];
  const ash=()=>[0xe9b789,0xf6c999,0xdbab81,0xfbd1a8][Math.floor(rand()*4)];
  scene.background=new T.Color(0x1d1018);
  scene.add(new T.HemisphereLight(0xffe6d9,0xc27865,1.05));
  const key=new T.DirectionalLight(0xffe3be,1.35);
  key.position.set(.9,2,1.5);scene.add(key);
  function point(color,x,y,z,power,distance){
    const l=new T.PointLight(color,power,distance,1.6);
    l.position.set(x,y,z);scene.add(l);return l;
  }
  point(0xffac5b,1.55,1.4,-.17,1.7,2.4);
  point(0xa6c8ff,-.86,1.6,-.41,.84,2.4);
  const stoveLight=point(0xff772f,-1.05,.94,.55,.44,1.9);
  // Panelled enclosure, with a shadow gap behind the backrest.
  box(black,0xffffff,0,1.4,-.765,5.6,2.8,.08);
  for(let n=0;n<18;n++){
    const y=.08+n*.158;
    slat(cedar(),y,-.723,.156,.046);
    for(const side of [-1,1])timber(cedar(),side*2.8,y,1.6,4.62,.156,.06,0,pi/2);
  }
  for(let n=0;n<58;n++){
    const z=-.62+n*.164;
    slat(0xa37056,-.025,z,.05,.16);
    slat(0x92573e,2.8,z,.05,.16);
  }
  box(matte,dark,0,.24,-.22,5.55,.47,.77);
  for(let i=0;i<8;i++)slat(ash(),.489,-.52+i*.108,.062,.105);
  slat(ash(),.455,.266,.119,.052);
  for(let i=0;i<3;i++)slat(0x744335,.08+.103*i,.184,.096,.064);
  box(light,0xffffff,0,.39,.244,5.55,.014,.026);
  for(let i=0;i<4;i++)slat(ash(),.59+i*.119,-.562,.114,.05);
  for(let x=-2.4;x<2.6;x+=.8){
    timber(cedar(),x,.75,-.624,.084,.453,.062);
    for(let i=0;i<4;i++)disk(matte,0x956746,x,.59+i*.119,-.536,.007,.004,pi/2);
  }
  box(light,0xffffff,0,.991,-.588,5.55,.012,.02);
  const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:map(4,128,(c,w,h)=>{
    gradient(c,w,h,[[0,'#ffdea0ea'],[.15,'#ff9b37a0'],[.48,'#ed5a1449'],[1,'#f4730700']]);
  })});
  surface(wash,0,.267,.218,5.55,.24);
  add(plane,wash,0xffffff,0,1.11,-.697,5.55,.24,1,0,0,pi);
  surface(wash,0,.002,.344,5.55,.34,-pi/2);
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:map(4,64,(c,w,h)=>{
    gradient(c,w,h,[[0,'#1c0814c2'],[.46,'#28102245'],[1,'#23142700']]);
  })});
  surface(shade,0,.521,-.418,5.55,.241,-pi/2);
  surface(shade,0,2.574,-.695,5.55,.414);
  surface(shade,0,.004,.367,5.55,.309,-pi/2);
  for(const x of [-2.782,2.782])add(plane,shade,0xffffff,x,1.395,-.694,2.8,.688,1,0,0,x<0?pi/2:-pi/2);
  // Frosty skyline across the river. Keep the outside light cool and independent of the stove.
  const windowView=new T.MeshBasicMaterial({map:map(1024,512,(c,w,h)=>{
    gradient(c,w,h,[[0,'#0e122c'],[.42,'#263961'],[.73,'#94607b'],[.8,'#253861'],[1,'#151931']]);
    haze(c,680,148,220,210,'#6eb6f95b');
    for(let i=0;i<190;i++){
      const x=rand()*w,y=rand()*300;
      c.fillStyle='#fefbf198';c.fillRect(x,y,1.6,1.6);
    }
    c.fillStyle='#ffefd7';c.beginPath();c.arc(675,148,28,0,pi*2);c.fill();
    c.save();c.beginPath();c.rect(0,0,w,397);c.clip();
    for(let i=0;i<3;i++){
      for(let x=-15;x<w;){
        const bw=16+rand()*74,by=388-(.2+rand()**3)*[174,115,75][i];
        c.fillStyle=['#454764','#252e4d','#111a32'][i];c.fillRect(x,by,bw,216);
        c.fillRect(x+bw*.24,by-5,bw*.42,6);
        c.fillStyle='#9da5c4aa';c.fillRect(x,by,bw,2);
        for(let row=by+10;row<397;row+=11)for(let col=x+4;col<x+bw-6;col+=8){
          if(rand()>.36)continue;
          c.fillStyle=rand()<.4?'#ffcd90b0':'#b0d7f645';
          c.fillRect(col,row,4,5);
        }
        x+=bw+1;
      }
    }
    c.restore();
    // Tapered spire with a twisted glass façade.
    c.fillStyle='#192344';c.beginPath();c.moveTo(359,379);
    c.quadraticCurveTo(342,238,394,55);c.quadraticCurveTo(433,189,429,379);c.fill();
    for(let i=0;i<6;i++){
      c.beginPath();c.moveTo(394,55);c.quadraticCurveTo(333+17*i,262,369+11*i,380);
      c.strokeStyle=i===0?'#99cdff':'#8cafe885';c.lineWidth=i===0?2:1;c.stroke();
    }
    haze(c,394,56,11,11,'#ff6166ed');
    for(let x=0;x<w;x+=12+rand()*15){
      const color=rand()<.72?'#ffb676':'#9dbefe';
      haze(c,x,395,12,10,color+'bd');
      c.fillStyle=color;c.fillRect(x-2,393,4,3);
      c.fillStyle=color+'63';
      for(let i=0;i<21;i++)c.fillRect(x+rand()*16-10,399+rand()**2*92,2+rand()*8,1.2);
    }
    for(const x of [0,w])haze(c,x,210,90,540,'#ffad6044');
    for(let i=0;i<490;i++){
      const x=rand()*w,y=rand()*h;
      const r=rand()**4*2;
      haze(c,x,y,r+1,r*1.1+1,'#c7e6ff84');
    }
    gradient(c,w,h,[[0,'#0d0714db'],[.16,'#0a111600'],[.9,'#26142300'],[1,'#ffda9965']]);
  })});
  surface(windowView,-1.34,1.532,-.68,1.94,.97);
  for(const x of [-2.32,-.36])timber(0xd19667,x,1.532,-.642,1.12,.071,.104,0,0,pi/2);
  for(const y of [1.035,2.025])timber(ash(),-1.34,y,-.639,1.92,.072,.126);
  for(const x of [-2.26,-1.48,-.42])box(metal,dark,x,1.531,-.661,.024,.944,.04);
  for(const y of [1.079,1.982])box(metal,dark,-1.34,y,-.663,1.864,.022,.04);
  // A timber cage around the frosted wall light.
  for(const x of [1.63,-2.53]){
    add(plane,soft,0xff9836,x,1.415,-.691,.99,1.43,1);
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
  const gx=.525,gy=1.537;
  disk(matte,dark,gx,gy,-.668,.144,.069,pi/2);
  disk(metal,gold,gx,gy,-.636,.131,.04,pi/2);
  disk(gauge,0xffffff,gx,gy,-.613,.116,.01,pi/2);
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
  for(const [y,r] of [[.577,.161],[.786,.178]])disk(metal,0x81624e,bx,y,bz,r,.028);
  add(handle,metal,0xc19666,bx,.77,bz,1,1,1);
  add(hoop,metal,gold,bx,.842,bz,.167,.167,.167,pi/2);
  for(let i=0;i<10;i++){
    const a=rand()*.65-.11;
    add(cyl,matte,0x876b37,bx-.056,.993,bz-.084,.006,.42,.006,-.34,0,a);
    for(let j=0;j<7;j++){
      const y=j*.04;
      const sign=j%2?1:-1;
      add(ball,matte,[0x647844,0x425539,0x808649,0x344735][(i+j)%4],
        bx-.061-y*sin(a)+sign*.042,.936+y*cos(a),bz-.055-rand()*.08-y*.31,.029,.056,.01,-.21,rand()-.5,-sign*.87+a);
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
  // Standing heater. Ember light comes through the narrow channels between the fins.
  const hx=-1.05,hz=.55;
  const basalt=new T.SphereGeometry(1,8,5).toNonIndexed(),vertices=basalt.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const k=1+.125*sin(5*x+3*y-2*z);
    vertices.setXYZ(i,k*x,k*y,k*z);
  }
  basalt.computeVertexNormals();
  const embers=tint(0xee6330);
  shadow(hx,.003,hz,1.08,.94);
  disk(metal,dark,hx,.09,hz,.256,.154);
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
      add(basalt,matte,[0x332e37,0x564856,0x473d43,0x42404b][i%4],
        hx+r*sin(a),.679+layer*.036+rand()*.028,hz+r*cos(a),
        .063+rand()*.026,.035+rand()*.024,.056+rand()*.023,
        rand()-.5,a,rand()*.86-.43);
    }
  }
  // Guard rail between the hot metal and the bench.
  for(const z of [.342,.929]){
    timber(0xd59f6b,-.667,.331,z,.654,.044,.05,0,0,pi/2);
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
  const copper=new T.MeshStandardMaterial({color:0xe49951,roughness:.27,metalness:.51});
  const waterMat=tint(0xb3d6e0,.77);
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
  // Overlapping wisps expand at different depths and dissipate above the heater.
  const mist=map(192,192,c=>{
    for(let i=0;i<200;i++){
      const a=rand()*2*pi,r=rand()**.7*62;
      const s=6+rand()*22;
      haze(c,96+cos(a)*r,96+sin(a)*r,s,s,'#fff6e82b');
    }
  });
  const curls=Array.from({length:11},()=>{
    const mat=new T.MeshBasicMaterial({map:mist,transparent:true,depthWrite:false});
    return mesh(scene,plane,mat);
  });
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
    stoveLight.intensity=.42+.033*sin(t*3)+.32*burst;
    for(let i=0;i<curls.length;i++){
      const m=curls[i],age=(i*.397+t*(.29+.023*(i%4)))%1;
      const r=.12+.18*age,scale=.215+age*(.46+.47*burst);
      m.position.set(hx+r*sin(i*1.95+t*.97),.779+age*(.98+.26*burst),hz+.11*cos(i*1.88+t)+.052*age);
      m.rotation.z=i+t*(i%2 ? .32 : -.24);
      m.scale.set(scale,scale*1.52,1);
      const rising=burst*ease((u-.59-age*.82)/.32);
      m.material.opacity=(choice==='quiet' ? .07 : .134)*sin(age*pi)**.65+rising*.38*sin(age*pi);
    }
    return action;
  };
};
