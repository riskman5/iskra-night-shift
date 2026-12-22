/* Panorama lift. The landing and cabin can share one door material. */
window.iskraCabin=function(T,scene,parking,doorSurface){
  'use strict';
  const pi=Math.PI;
  doorSurface??=window.iskraCabin.finish(T);
  let seed=7625;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const glow=color=>new T.MeshBasicMaterial({color});
  const metal=(color,roughness=.38)=>new T.MeshStandardMaterial({color,roughness,metalness:.36});
  const ink=metal(0x282733),steel=metal(0x918479),brass=metal(0xf0b875,.24);
  const channel=glow(0x0e1016),lamp=glow(0xffefc9),edge=glow(0xffcc79);
  const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,20);
  const picture=new T.PlaneGeometry(1,1);
  const statics=new Map(),dummy=new T.Object3D();
  function add(geometry,material,x,y,z,w,h,d,ry=0,rx=0){
    dummy.position.set(x,y,z);
    dummy.rotation.set(rx,ry,0,'YXZ');
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    const key=geometry.uuid+material.uuid;
    if(!statics.has(key))statics.set(key,{geometry,material,matrices:[]});
    statics.get(key).matrices.push(dummy.matrix.clone());
  }
  const box=(m,...dims)=>add(cube,m,...dims);
  const plate=(m,x,y,z,w,h,angle)=>add(picture,m,x,y,z,w,h,1,angle);
  const rod=(m,x,y,z,r,len,ry=0)=>add(cylinder,m,x,y,z,r,len,r,ry,pi/2);
  function paint(w,h,draw,scale=1){
    const c=document.createElement('canvas');
    c.width=Math.round(w*scale);c.height=Math.round(h*scale);
    const g=c.getContext('2d');
    g.scale(c.width/w,c.height/h);draw(g,w,h);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshBasicMaterial({map});
  }
  function gradient(g,w,h,stops,vertical=false){
    const v=g.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    for(const [t,color] of stops)v.addColorStop(t,color);
    g.fillStyle=v;g.fillRect(0,0,w,h);
  }
  function spot(g,x,y,w,h,tint){
    g.save();g.translate(x,y);g.scale(w,h);
    const v=g.createRadialGradient(0,0,0,0,0,1);
    v.addColorStop(0,tint);v.addColorStop(1,tint.slice(0,7)+'00');
    g.fillStyle=v;g.fillRect(-1,-1,2,2);
    g.restore();
  }
  function grain(g,w,h){
    for(let i=0;i<6200;i++){
      g.fillStyle=i%2?'#ffffff0d':'#12091a14';
      g.fillRect(rand()*w-w*.24,rand()*h,rand()*w*.49,.3+rand()*.45);
    }
    gradient(g,w,h,[[0,'#000008ae'],[.065,'#fff0cf22'],[.46,'#ffecdb00'],[.86,'#00102f20'],[1,'#0a0a16c9']],true);
  }
  // Honed stone. Keep the veins continuous under the inlay and use the
  // same four-point stars as the doors. All lighting here is baked once.
  const stone=paint(768,1024,(g,w,h)=>{
    gradient(g,w,h,[[0,'#39333a'],[.42,'#60565b'],[.79,'#595055'],[1,'#282734']],true);
    for(let i=0;i<90;i++){
      const x=rand()*w,y=rand()*h;
      spot(g,x,y,60+rand()*142,28+rand()*65,i%2?'#ebd5ae10':'#0a102225');
    }
    for(let i=0;i<34;i++){
      let y=rand()*(h+400)-80,slope=.15+rand()*.41;
      g.beginPath();g.moveTo(0,y);
      for(let x=3;x<w;x+=3){
        slope=slope*.92+.026+(rand()-.5)*.29;
        y+=4*(rand()-.5)-3*slope;
        g.lineTo(x,y);
      }
      g.strokeStyle='#20162712';g.lineWidth=4+rand()*6;g.stroke();
      g.strokeStyle=i%4?'#ffe6c119':'#ffe6c138';g.lineWidth=.8+rand();g.stroke();
    }
    for(let i=0;i<7800;i++){
      g.fillStyle=i%3?'#1f162428':'#f6eadb40';
      g.fillRect(rand()*w,rand()*h,rand()*2.4,rand()*1.9);
    }
    for(let i=1;i<=5;i++){
      g.fillStyle='#19151e82';g.fillRect(0,i*178,w,1.4);
      if(i<4)g.fillRect(i*192,0,1.4,h);
      g.fillStyle='#ffefdc35';g.fillRect(0,i*178+1.4,w,1);
    }
    for(const x of [0,w]){
      const side=x?-1:1;
      spot(g,x,450,230,940,'#141726e4');
      spot(g,x+side*58,340,76,293,'#769eff58');
      spot(g,x+side*193,80,54,352,'#ffde9e9d');
      spot(g,x+side*203,86,13,327,'#ffefd583');
    }
    spot(g,w*.5,362,243,469,'#ffe9c233');
    const gold=g.createLinearGradient(0,0,w,0);
    for(const [t,color] of [[0,'#c69b68'],[.23,'#ffe7a9'],[.5,'#c99862'],[.77,'#ffe7a9'],[1,'#c69b68']])
      gold.addColorStop(t,color);
    g.strokeStyle=gold;
    for(const i of [59,68]){
      g.lineWidth=i===59?3:1.55;
      g.beginPath();g.roundRect(i,i,w-2*i,707-2*i,88);g.stroke();
    }
    for(const x of [103,w-103])for(const y of [103,604]){
      g.save();g.translate(x,y);g.rotate(pi/4);
      g.fillStyle='#2d2a36';g.fillRect(-23,-23,46,46);g.strokeRect(-23,-23,46,46);
      g.fillStyle=gold;g.beginPath();
      for(let i=0;i<4;i++){
        g.lineTo(6,0);g.lineTo(14,14);g.rotate(pi/2);
      }
      g.fill();g.restore();
    }
  },.75);
  const tile=new T.Mesh(picture,stone);
  tile.rotation.x=-pi/2;tile.scale.set(3.92,5.3,1);tile.position.set(0,0,.75);scene.add(tile);
  box(ink,0,-.061,1,4,.119,6);
  // Ceiling coffer, lamps and return air slots.
  box(ink,0,2.965,.74,4,.135,5.6);
  for(const s of [-1,1]){
    box(brass,s*1.35,2.86,.50,.022,.1,4.82);
    box(lamp,s*1.326,2.816,.50,.029,.012,4.82);
    for(let i=0;i<6;i++)box(channel,s*(1.49+i*.043),2.889,.28,.029,.02,3.8);
    box(steel,s*.96,2.862,.66,.68,.074,4.66);
    box(lamp,s*.96,2.82,.66,.641,.01,4.607);
    for(const z of [-1.22,.08,1.38])box(ink,s*.96,2.804,z,.68,.038,.023);
  }
  box(channel,0,2.844,.65,1.203,.107,4.66);
  for(let i=-6;i<=6;i++)box(steel,.088*i,2.789,.65,.031,.023,4.66);
  scene.background=new T.Color(parking?0x0d1523:0x263957);
  for(const s of [-1,1]){
    const facing=-s*pi/2;
    if(parking){
      box(metal(0x303443),s*2.35,1.45,.42,.3,9,6);
      for(let j=-4;j<=4;j++)box(j%2?edge:ink,s*2.11,j*1.2,.42,.07,.07,6);
    }
    box(ink,s*1.98,.187,.67,.092,.392,5.4);
    box(ink,s*1.98,2.784,.67,.092,.265,5.4);
    box(ink,s*1.94,1.427,-1.747,.135,2.855,.29);
    box(ink,s*1.94,1.427,2.896,.135,2.855,.84);
    for(const z of [-1.56,-.63,.93,2.46]){
      box(ink,s*1.937,1.541,z,.088,2.39,.057);
      box(brass,s*1.89,1.541,z,.009,2.39,.011);
    }
    for(const y of [.404,2.623]){
      box(ink,s*1.94,y,.465,.104,.074,4.22);
      box(brass,s*1.89,y,.465,.016,.018,4.22);
    }
    for(let i=0;i<4;i++)box(channel,s*1.93,.164+i*.037,.412,.018,.02,4.17);
    box(lamp,s*1.89,2.687,.412,.03,.021,4.17);
    box(edge,s*1.92,.099,.412,.04,.019,4.17);
    box(ink,s*1.897,.914,.421,.102,.127,4.128);
    for(const z of [-1.314,-.63,.93,2.06]){
      rod(steel,s*1.842,.928,z,.021,.162,facing);
      rod(brass,s*1.851,.928,z,.048,.052,facing);
    }
    rod(brass,s*1.773,.933,.389,.036,3.601);
    rod(lamp,s*1.758,.965,.389,.004,3.588);
  }

  const panels=paint(192,512,(g,w,h)=>{
    gradient(g,w,h,[[0,'#171922'],[.42,'#37343a'],[.83,'#27272e'],[1,'#14151e']]);
    grain(g,w,h);
  });
  const doors=[];
  for(const s of [-1,1]){
    const door=new T.Mesh(picture,doorSurface);
    door.scale.set(s*.915,2.32,1);door.position.set(s*.457,1.15,-1.951);
    scene.add(door);doors.push(door);
    box(ink,1.451*s,1.454,-1.9,1.105,2.908,.088);
    plate(panels,1.444*s,1.461,-1.851,1.066,2.858);
    for(let i=0;i<6;i++)box(i%2?steel:brass,s*(1.654+.04*i),1.462,-1.834,.018,2.87,.031);
    box(brass,.915*s,1.158,-1.879,.05,2.318,.134);
    box(channel,.985*s,1.457,-1.817,.085,2.856,.096);
    box(lamp,.988*s,1.472,-1.762,.043,2.706,.02);
    box(brass,1.047*s,1.447,-1.788,.012,2.867,.018);
    box(ink,s*1.377,.119,-1.798,.72,.24,.135);
    box(edge,s*1.377,.245,-1.737,.712,.011,.014);
  }
  box(ink,0,2.58,-1.904,1.828,.643,.117);
  box(steel,0,2.27,-1.839,1.87,.056,.182);
  box(lamp,0,2.24,-1.829,1.78,.008,.091);
  for(let i=0;i<5;i++)box(i%2?brass:channel,0,.005,-1.895-.024*i,1.78,.012,.024);
  box(brass,0,2.548,-1.829,1.004,.412,.06);
  box(channel,0,2.548,-1.79,.991,.393,.029);
  let indicator,previous;
  function show(number,direction){
    const g=indicator;
    g.fillStyle='#0a0c12';g.fillRect(0,0,480,184);
    g.shadowColor='#f8b239bd';g.shadowBlur=15;
    g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fff0c1';
    g.font='600 139px Onest, sans-serif';
    g.fillText(number,direction?296:240,99,184);
    if(direction){
      g.strokeStyle='#ffcb59';g.lineWidth=16;g.lineCap='round';g.lineJoin='round';
      g.beginPath();g.moveTo(132,92+direction*48);g.lineTo(132,92-direction*48);
      g.moveTo(91,92-direction*7);g.lineTo(132,92-direction*48);g.lineTo(173,92-direction*7);g.stroke();
    }
    g.shadowBlur=0;g.fillStyle='#090c181a';
    for(let i=0;i<184;i+=4)g.fillRect(0,i,480,1);
    display.map.needsUpdate=true;
  }
  const display=paint(480,184,g=>indicator=g,2/3);
  plate(display,0,2.548,-1.77,.939,.36);
  // Matching shield and mechanical button bank, with a live brass target ring.
  const emblem=paint(240,260,(g,w,h)=>{
    g.fillStyle='#18191e';g.fillRect(0,0,w,h);
    g.translate(24,22);g.scale(6.4,6.4);g.fillStyle='#ffda47';
    g.fill(new Path2D('M1 1H31V17Q31 24 24 28L16 33 8 28Q1 24 1 17Z'));
    g.fillStyle='#191920';
    g.fill(new Path2D('M7 7H25V13Q24 11.5 21.6 11.5H18.6V21L16 23L13.4 21V11.5H10Q8 11.5 7 13Z'));
  },.6);
  box(brass,-1.344,1.652,-1.813,.396,.424,.095);
  plate(emblem,-1.344,1.652,-1.762,.384,.413);
  for(let i=0;i<9;i++)box(i%3?steel:brass,-1.345,.84+i*.044,-1.828,.398,.019,.05);
  box(brass,1.344,1.388,-1.818,.424,1.49,.082);
  // One faceplate for the recessed keys and the 27 speaker holes.
  const buttons=window.iskraLift.stops[0],spacing=1.143/buttons.length;
  const buttonY=i=>1.45+((buttons.length-1)/2-i)*spacing;
  const keys=paint(128,464,(g,w,h)=>{
    gradient(g,w,h,[[0,'#100f16'],[.22,'#27262d'],[.8,'#15151b'],[1,'#080910']]);
    g.translate(w/2,h/2);g.scale(w/404,h/1463);
    g.textAlign='center';g.textBaseline='middle';g.font='600 56px Onest, sans-serif';
    buttons.forEach((value,i)=>{
      const y=1388-1000*buttonY(i);
      g.beginPath();g.arc(0,y,spacing*416,0,2*pi);g.fillStyle='#35323a';g.fill();
      g.lineWidth=6;g.strokeStyle='#baa58b';g.stroke();
      g.fillStyle='#fff2d5';g.fillText(value,0,y+3);
    });
    for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
      g.beginPath();g.arc(i*24,654-j*24,5,0,2*pi);
      g.fillStyle='#08080c';g.fill();g.lineWidth=2;g.strokeStyle='#958878';g.stroke();
    }
  });
  plate(keys,1.344,1.388,-1.753,.404,1.463);
  const chosen=new T.Mesh(new T.TorusGeometry(spacing*.44,.006,5,24),glow(0xffcd46));
  chosen.position.set(1.344,0,-1.742);scene.add(chosen);

  // The warm landing extends behind both leaves. A recessed halo and a
  // second threshold keep a convincing depth cue even in portrait framing.
  const landing=paint(512,512,(g,w,h)=>{
    gradient(g,w,h,[[0,'#ffdea2'],[.38,'#a68464'],[1,'#654838']],true);
    for(let x=0;x<w;x+=9){
      g.fillStyle='#51311961';g.fillRect(x,0,3,h);
      g.fillStyle='#ffedb870';g.fillRect(x+4,0,1,h);
    }
    for(const x of [105,410])spot(g,x,0,88,341,'#ffedbc');
  },.75);
  plate(landing,0,1.51,-4.85,5.63,3.2);
  const carpet=paint(512,320,(g,w,h)=>{
    gradient(g,w,h,[[0,'#4e3630'],[.47,'#d7ad87'],[1,'#9b795a']],true);
    for(let i=0;i<3200;i++){
      g.fillStyle=i%2?'#ffffff19':'#06152c1a';
      g.fillRect(rand()*w,rand()*h,2.1,1.2);
    }
    for(const x of [140,372]){
      spot(g,x,32,55,121,'#2d1f24ab');
      spot(g,x,189,34,168,'#fff2ce85');
    }
    for(let i=0;i<5;i++){
      g.fillStyle='#66513f9c';g.fillRect(i*128,0,1,h);g.fillRect(0,i*80,w,1);
    }
  },.75);
  add(picture,carpet,0,-.005,-3.45,5.56,3.12,1,0,-pi/2);
  // Light from the hall pools on the polished stone as the leaves separate.
  const spill=paint(96,96,(g,w,h)=>{
    for(let i=0;i<5;i++)spot(g,w/2,0,w*.5,h,'#ffdea825');
  });
  spill.transparent=true;spill.depthWrite=false;
  add(picture,spill,0,.001,-.70,2.9,2.34,1,0,-pi/2);
  box(lamp,0,2.624,-3.3,5.1,.07,2.8);
  box(ink,0,.175,-4.733,5.38,.36,.235);
  for(const s of [-1,1]){
    box(brass,s*1.395,1.422,-4.74,.094,2.84,.228);
    box(lamp,s*1.36,1.424,-4.618,.034,2.78,.02);
  }
  // Wayfinding sign and a pair of tall leafy planters beyond the threshold.
  let sign,landingFloor;
  const destinationName=paint(640,128,g=>sign=g,.75);
  const names={'-2':'Подкова','-3':'Змейка','-4':'Шпильки',1:'Лобби',2:'Спортзал',3:'Дринкит  ·  Столовая',4:'Долями',5:'T-Pay',17:'Офис'};
  box(brass,0,1.759,-4.773,1.91,.411,.158);
  plate(destinationName,0,1.759,-4.69,1.878,.376);
  const planter=paint(192,400,(g,w,h)=>{
    for(let i=0;i<63;i++){
      const side=i%2?-1:1,ay=169+rand()*105,tip=24+rand()*191;
      const ex=side*(11+rand()*(40+tip*.24));
      g.strokeStyle='#302c14';g.lineWidth=2;
      g.beginPath();g.moveTo(w/2,304);g.quadraticCurveTo(w/2+ex*.44,ay,w/2+ex,tip);g.stroke();
      g.fillStyle=['#29443a','#526641','#2f5441','#173f34','#7e8544'][i%5];
      g.beginPath();g.moveTo(w/2+ex*.22,ay);
      g.quadraticCurveTo(w/2+ex*.58,tip-30,w/2+ex,tip);
      g.quadraticCurveTo(w/2+ex,tip+38,w/2+ex*.22,ay);g.fill();
    }
    g.save();g.beginPath();g.moveTo(42,280);g.lineTo(150,280);
    g.lineTo(134,h);g.lineTo(58,h);g.closePath();g.clip();
    gradient(g,w,h,[[0,'#191923'],[.3,'#45404a'],[.56,'#1c1e27'],[1,'#40322f']]);
    g.fillStyle='#d9b677';g.fillRect(0,280,w,4);g.fillRect(0,375,w,5);
    g.restore();
  });
  planter.alphaTest=.5;
  for(const s of [-1,1]){
    plate(planter,s*1.045,.725,-4.128,.704,1.46);
    rod(brass,s*1.11,1.99,-4.67,.071,.38);
    box(lamp,s*1.11,1.99,-4.479,.027,.503,.024);
  }
  for(const {geometry,material,matrices} of statics.values()){
    const item=new T.InstancedMesh(geometry,material,matrices.length);
    matrices.forEach((matrix,index)=>item.setMatrixAt(index,matrix));
    scene.add(item);
  }
  scene.add(new T.HemisphereLight(0xfff1de,0xd4b9b2,1.64));
  const top=new T.DirectionalLight(0xffe6c6,1.92);
  top.position.set(1.4,3.6,1);scene.add(top);
  const rim=new T.DirectionalLight(0xc9dcff,1.19);
  rim.position.set(-2.2,1.5,-1.5);scene.add(rim);
  const doorway=new T.PointLight(0xffd69f,0,4.35);
  doorway.position.set(0,1.85,-1.82);scene.add(doorway);
  const hall=[landing,carpet,spill,destinationName,planter];
  return function pose(number,direction,open,progress,destination){
    const id=number+':'+direction;
    if(id!==previous){show(number,direction);previous=id}
    const button=buttons.indexOf(destination);
    chosen.visible=button>=0;chosen.position.y=buttonY(button);
    doors[0].position.x=-(.457+open*.925);
    doors[1].position.x=.457+open*.925;
    doorway.intensity=2.1+open*10;
    for(const surface of hall)surface.visible=open>0;
    spill.opacity=open;
    if(open>0&&landingFloor!==number){
      sign.fillStyle='#201e26';sign.fillRect(0,0,640,128);
      sign.fillStyle='#ffe2a8';sign.font='600 64px Onest,sans-serif';
      sign.textAlign='center';sign.textBaseline='middle';
      sign.fillText(names[number]||('Этаж '+number),320,65,568);
      destinationName.map.needsUpdate=true;
      landingFloor=number;
    }
  };
};
// One half of the brass city inlay. Mirror it at the seam of the doors.
// The same finish is visible on approach and inside the cabin.
window.iskraCabin.finish=function(T){
  const sheet=document.createElement('canvas'),w=sheet.width=304,h=sheet.height=768;
  const g=sheet.getContext('2d');
  let seed=416;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  function bands(vertical,stops){
    const fade=g.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    for(const [t,tint] of stops)fade.addColorStop(t,tint);
    return fade;
  }
  const steel=bands(false,[[0,'#242635'],[.09,'#464551'],[.39,'#706661'],[.61,'#43414a'],
    [.78,'#3a3843'],[.91,'#8b7566'],[.965,'#bb956e'],[1,'#4c433f']]);
  const gold=bands(false,[[0,'#c39459'],[.2,'#f8d799'],[.47,'#ffedba'],[.72,'#d1a16b'],[1,'#ffebc3']]);
  g.fillStyle=steel;g.fillRect(0,0,w,h);
  for(let i=0;i<5600;i++){
    g.fillStyle=i%2?'#fff5d914':'#13162622';
    g.fillRect(random()*w-90,random()*h,20+random()*171,.7);
  }
  g.fillStyle=bands(true,[[0,'#ffde9dba'],[.16,'#ffe3bb22'],[.52,'#14213640'],
    [.65,'#0e182967'],[.94,'#15162fc4'],[1,'#0c0d18']]);
  g.fillRect(0,0,w,h);
  function gleam(x,y,r){
    g.fillStyle=gold;g.beginPath();
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,b=j%2?r*.26:r;
      g.lineTo(x+.71*b*Math.cos(a),y+b*Math.sin(a));
    }
    g.fill();
  }
  // Two nested arches, then a winter skyline reflected in the river.
  g.strokeStyle=gold;
  for(const radius of [236,245]){
    g.lineWidth=radius===236?3:1.4;
    g.beginPath();g.arc(0,365,radius,-Math.PI/2,0);
    g.lineTo(radius,440);g.stroke();
  }
  for(const [x,y,r] of [[0,209,57],[84,191,12],[145,232,23],[51,265,10],[199,312,11],[0,101,16]])
    gleam(x,y,r);
  for(let i=0;i<58;i++){
    const x=216*random(),y=365-Math.sqrt(216**2-x*x)*random();
    g.fillStyle=i%3?'#ffefc488':'#ffe9b2';g.fillRect(x,y,2,2);
  }
  g.lineWidth=2.5;
  function tower(x,b,top,slope=0){
    const right=x+b;
    g.fillStyle=steel;g.beginPath();
    g.moveTo(x,439);g.lineTo(x,top);g.lineTo(right,top+slope);g.lineTo(right,439);
    g.fill();g.fillStyle='#12192598';g.fill();g.stroke();
    for(let i=x+7;i<right-3;i+=8){
      const y=top+8+(i-x)/b*slope;
      g.fillStyle=gold;
      for(let j=y;j<431;j+=11)if(random()>.34)g.fillRect(i,j,3.1,5.4);
    }
  }
  tower(18,29,337,-17);tower(59,44,280,25);tower(111,23,335);
  tower(138,53,352,-41);tower(203,23,374);
  tower(-12,39,392);tower(37,35,373);tower(92,26,358,7);
  tower(126,40,395);tower(177,41,378,10);
  g.fillStyle=gold;g.fillRect(0,439,244,4);g.fillRect(0,451,244,1.7);
  for(let i=0;i<152;i++){
    const t=random();
    g.globalAlpha=(1-t)*.62;
    g.fillRect(random()*212,457+t*80,random()*26+3,1.8);
  }
  g.globalAlpha=1;
  for(const x of [12,274,281])g.fillRect(x,0,x===274?3:1.4,h);
  g.fillRect(0,699,274,2.6);g.fillRect(0,707,274,1.2);
  g.fillStyle='#12101a';g.fillRect(0,0,5,h);
  g.fillStyle='#ffe0a8a8';g.fillRect(5,0,2,h);
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshBasicMaterial({map});
};
