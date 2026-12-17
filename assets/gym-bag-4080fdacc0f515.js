// Pavel's desk on floor 17. Distances are in metres from the middle of the worktop.
window.iskraGymBag = function(T, scene) {
  const {PI, sin, cos, abs, min, max} = Math, tau=2*PI;
  const navy=0x191d29, slate=0x39435b, trim=0x8795a8, yellow=0xffc326, cream=0xf6efe1;
  const batches=new Map(), up=new T.Vector3(0,1,0);
  let seed=217;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();
    g.position.set(x,y,z);parent.add(g);return g;
  }
  function part(parent,geo,paint,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(typeof paint!=="number"){
      const mesh=new T.Mesh(geo,paint);
      mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);
      parent.add(mesh);return mesh;
    }
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const count=geo.attributes.position.count,color=new T.Color(paint),rgb=new Float32Array(count*3);
    for(let i=0;i<count;i++)color.toArray(rgb,i*3);
    geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    if(!batches.has(parent))batches.set(parent,[]);
    batches.get(parent).push(geo.index?geo.toNonIndexed():geo);
  }
  const box=(p,c,x,y,z,w,h,d,r)=>part(p,r?new T.RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z);
  const drum=(p,c,x,y,z,r,h,b=r)=>part(p,new T.CylinderGeometry(r,b,h,40),c,x,y,z);
  function cord(p,c,r,n,at){
    let a=new T.Vector3(...at(0));
    for(let i=1;i<=n;i++){
      const b=new T.Vector3(...at(i/n)),delta=b.clone().sub(a);
      const tube=new T.CylinderGeometry(r,r,delta.length()+r*.36,8,1,true);
      tube.applyQuaternion(new T.Object3D().quaternion.setFromUnitVectors(up,delta.normalize()));
      part(p,tube,c,...a.lerp(b,.5).toArray());a=b;
    }
  }
  function paint(w,h,draw,opts={},lit=false){
    const sheet=document.createElement("canvas");
    sheet.width=w;sheet.height=h;
    draw(sheet.getContext("2d"));
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
    const Material=lit?T.MeshStandardMaterial:T.MeshBasicMaterial;
    return new Material({map,...opts});
  }
  const shield=paint(128,128,c=>{
    c.fillStyle="#ffcb22";c.fill(new Path2D("M4 3H124V72Q124 105 64 126Q4 105 4 72Z"));
    c.fillStyle="#151929";c.fill(new Path2D("M25 29H103V55L91 49H74V86L64 94L54 86V49H37L25 55Z"));
  },{alphaTest:.5});
  const shade=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,"#09061bd9");g.addColorStop(.55,"#0803169c");g.addColorStop(1,"#07011400");
    c.fillStyle=g;c.fillRect(0,0,128,128);
  },{transparent:true,depthWrite:false});
  function shadow(x,z,w,d){
    return part(scene,new T.PlaneGeometry(w,d),shade.clone(),x,.0006,z,-PI/2);
  }

  // A city panorama behind the window and a string of warm bulbs.
  const skyline=paint(2048,1024,c=>{
    const sky=c.createLinearGradient(0,0,0,640);
    ["#091332","#304975","#ed967b"].forEach((col,i)=>sky.addColorStop(i*.5,col));
    c.fillStyle=sky;c.fillRect(0,0,2048,1024);
    for(let j=0;j<3;j++){
      for(let x=0;x<2048;){
        const w=35+random()*84, y=328+j*100+random()*235;
        c.fillStyle=["#394668","#222f4d","#11182d"][j];c.fillRect(x,y,w,1024-y);
        c.fillStyle="#09092250";c.fillRect(x,y,w*.18,1024-y);
        c.fillStyle="#ff7151";c.fillRect(x+5,y-5,4,4);
        for(let i=x+9;i<x+w-7;i+=12)for(let k=y+12;k<920;k+=14)if(random()<.36){
          c.fillStyle=random()>.6?"#97c7db99":"#f2bc7ce5";c.fillRect(i,k,6,6);
        }
        x+=w;
      }
    }
  });
  scene.background=new T.Color(0x15213d);
  part(scene,new T.PlaneGeometry(6.6,3.3),skyline,0,.1,-1.47);
  for(let i=-2;i<=2;i++)box(scene,navy,i*.93+.36,0,-1,.032,4,.06);
  box(scene,slate,0,-.076,-.992,6,.05,.08);
  const cable=t=>[3*t-1.5,.394+.079*cos(5*PI*t),-.795];
  cord(scene,navy,.002,72,cable);
  const bulbs=[];
  const flare=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,"#fff9b9");g.addColorStop(.15,"#ffbe4877");g.addColorStop(1,"#ff822400");
    c.fillStyle=g;c.fillRect(0,0,64,64);
  },{transparent:true,depthWrite:false}),flares=[];
  for(let i=0;i<=26;i++){
    const [x,y,z]=cable(i/26);
    box(scene,navy,x,y-.009,z,.008,.024,.009);
    bulbs.push(new T.SphereGeometry(.012,10,8).translate(x,y-.026,z));
    flares.push(new T.PlaneGeometry(.14,.14).translate(x,y-.026,z+.012));
  }
  part(scene,T.mergeGeometries(bulbs),new T.MeshBasicMaterial({color:0xffe6a1}));
  part(scene,T.mergeGeometries(flares),flare);

  const wood=paint(1024,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    g.addColorStop(0,"#955e46");g.addColorStop(.6,"#7f5244");g.addColorStop(1,"#412d31");
    c.fillStyle=g;c.fillRect(0,0,1024,512);
    for(let i=0;i<4700;i++){
      c.fillStyle=i%3?"#360c1414":"#ffe39e1c";
      c.fillRect(random()*1100-90,random()*512,random()*126,random()*1.7);
    }
    for(let i=1;i<7;i++){
      c.fillStyle="#10091e70";c.fillRect(0,i*80,1024,1);
      c.fillStyle="#e0b47180";c.fillRect(0,i*80+1,1024,1);
    }
  },{},true);
  part(scene,new T.PlaneGeometry(2.6,1.3),wood,0,0,.154,-PI/2);
  box(scene,0x56352f,0,-.038,.154,2.6,.074,1.3,.018);
  box(scene,0x14182b,0,-.63,.24,4,.1,2);
  const display=paint(512,288,c=>{
    c.fillStyle="#0a182e";c.fillRect(0,0,512,288);
    c.fillStyle="#cfe4f8";c.font="bold 21px Arial";c.fillText("МОНИТОРИНГ  /  17",100,40);
    for(let j=0;j<2;j++) {
      c.fillStyle="#142944";c.fillRect(16+j*247,62,233,208);
      c.strokeStyle=j?"#ffbd50":"#39c9b8";c.lineWidth=3;c.beginPath();
      for(let i=0;i<40;i++){
        const x=22+247*j+i*5.6;
        c.lineTo(x,132+26*sin(i*.4+j)+random()*20);
        c.fillStyle=c.strokeStyle;c.fillRect(x,257,3,-random()*52);
      }
      c.stroke();
    }
  });
  const monitor=group(scene,-.642,0,-.224);
  monitor.rotation.y=.27;
  box(monitor,navy,0,.009,0,.233,.018,.119,.008);
  shadow(-.642,-.224,.416,.21);
  box(monitor,slate,0,.107,-.031,.052,.194,.04);
  box(monitor,navy,0,.246,0,.566,.32,.034,.013);
  part(monitor,new T.PlaneGeometry(.542,.303),display,0,.247,.0172);
  const keys=group(scene,-.595,0,.113); keys.rotation.y=.14;
  box(keys,navy,0,.009,0,.402,.018,.121,.005);
  for(let j=0;j<5;j++)for(let i=-9;i<=9;i++)box(keys,slate,i*.02,.02,(j-2)*.021,.018,.009,.018);
  shadow(-.595,.117,.628,.193);


  const bag=group(scene,0,0,-.157);
  shadow(0,-.157,.89,.438);
  // A soft-sided open duffel: generate the changing cross sections of the nylon shell,
  // then sew the piping and zipper to that same lip.
  const spow=(v,n)=>Math.sign(v)*Math.pow(abs(v),n);
  function wall(u,v){
    const t=tau*u, a=spow(sin(t),.48), b=spow(cos(t),.48);
    const sag=(.21-.039*max(0,b)+.044*a*a+.004*sin(7*t))*v;
    const folds=sin(PI*v)*(.005*sin(15*t+v*3)+.002*cos(14*v+5*t));
    const x=a*(.244+.033*sin(.2+v*2.9)-.014*v+folds);
    const z=b*(.105+.022*sin(PI*v)-.013*v+folds);
    return [x,sag+.004,z];
  }
  const fabric=new T.PlaneGeometry(1,1,112,18),pos=fabric.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...wall(i%113/112,1-Math.floor(i/113)/18));
  fabric.computeVertexNormals();
  const nylon=paint(1024,256,c=>{
    c.fillStyle="#354262";c.fillRect(0,0,1024,256);
    c.fillStyle="#a5bedd36";
    for(let i=0;i<256;i+=3)for(let j=i%5;j<1024;j+=5)c.fillRect(j,i,3,1.7);
    c.fillStyle="#08132542";
    for(let j=0;j<1024;j+=4)c.fillRect(j,0,1.5,256);
  },{side:T.DoubleSide,roughness:.83},true);
  part(bag,fabric,nylon);
  box(bag,0x101324,0,.019,0,.468,.033,.193,.015);
  cord(bag,yellow,.0043,112,t=>wall(t,1));
  cord(bag,navy,.004,112,t=>wall(t,.943));
  for(let i=-38;i<=38;i++){
    const u=Math.asin(spow(i/51,1/.48))/tau;
    part(bag,new T.BoxGeometry(.0025,.008,.003),0xfde5a2,...wall(u,1).map((v,n)=>n===2?v+.003:v));
  }
  cord(bag,trim,.002,112,t=>wall(t,.045));
  for(const s of [-1,1]){
    cord(bag,trim,.0021,24,t=>wall(s*.141,t));
    box(bag,slate,s*.249,.087,0,.071,.135,.173,.033);
    box(bag,navy,s*.27,.114,0,.032,.013,.145,.006);
    box(bag,yellow,s*.277,.114,.052,.022,.006,.034,.002);
    for(const z of [-1,1]){
      const strap=(t,dx=0,dz=0)=>{
        const [x,y,d]=wall((z>0?0:.5)+z*s*.049,.013+t*.965);
        return [x+dx,y,d+z*(.003+dz)];
      };
      for(let j=-1;j<=1;j++)cord(bag,navy,.007,18,t=>strap(t,j*.009));
      for(const side of [-1,1])cord(bag,trim,.00075,16,t=>strap(t,side*.012,.006));
    }
  }
  // Rear handle standing, front handle folded down against the bag.
  for(let i=-1;i<=1;i+=2){
    const handle=t=>[.139*cos(t*PI),.185+(i<0 ? .149 : -.144)*sin(t*PI),i*(.096+(i<0 ? .02 : .047)*sin(t*PI))];
    cord(bag,navy,.012,44,handle);
    box(bag,0x272d42,0,i<0 ? .33 : .043,i<0 ? -.115 : .143,.115,.033,.031,.013);
    for(let n=-5;n<=5;n++)box(bag,navy,n*.009,i<0 ? .33 : .043,i<0 ? -.115 : .143,.003,.035,.032,.0015);
  }
  part(bag,new T.PlaneGeometry(.061,.061),shield,0,.118,.136);
  box(bag,yellow,-.178,.174,.091,.012,.033,.009,.003);
  box(bag,navy,-.178,.17,.096,.005,.014,.002,.001);

  const cup=group(scene),packet=group(scene),roll=group(scene);
  const glass=paint(512,256,c=>{
    const g=c.createLinearGradient(0,0,512,0);
    for(const [x,col] of [[0,"#93b7cd"],[.11,"#334764"],[.16,"#94beda"],[.174,"#d4e4ee"],[.19,"#617f9b"],[.3,"#376283"],[.35,"#93b6c8"],[.37,"#dff3ea"],[.42,"#5684a4"],[1,"#425472"]])g.addColorStop(x,col);
    c.fillStyle=g;c.fillRect(0,0,512,256);
    c.fillStyle="#ffd239";c.fillRect(0,70,512,12);
    c.fillStyle="#e9faff";
    for(let n=0;n<12;n++)c.fillRect(163,16+18*n,n%3?11:24,3);
  },{transparent:true,opacity:.88},true);
  part(cup,new T.CylinderGeometry(.046,.036,.164,48),glass,0,.094,0,0,-PI/2);
  drum(cup,navy,0,.007,0,.036,.014);
  drum(cup,slate,0,.189,0,.049,.027,.05);
  drum(cup,navy,0,.211,0,.027,.017,.049);
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    part(cup,new T.CylinderGeometry(.0015,.0015,.018,6),navy,.0494*sin(a),.189,.0494*cos(a));
  }
  for(const y of [.177,.201])drum(cup,yellow,0,y,0,.0504,.0026);
  drum(cup,cream,.008,.227,0,.014,.017);
  drum(cup,navy,.008,.239,0,.018,.01);
  box(cup,navy,-.009,.24,0,.056,.008,.013,.003);
  box(cup,yellow,-.04,.224,0,.011,.036,.023,.004);
  part(cup,new T.TorusGeometry(.019,.004,10,26),yellow,-.048,.197,0,0,0,.5);
  part(cup,new T.PlaneGeometry(.04,.04),shield,0,.085,.043,.06);
  const foil=paint(512,640,c=>{
    c.fillStyle="#222337";c.fillRect(0,0,512,640);
    c.fillStyle="#814227";c.fill(new Path2D("M0 428L512 286V640H0Z"));
    c.fillStyle="#f6b723";c.fill(new Path2D("M0 0H162L0 286Z"));
    c.drawImage(shield.map.image,200,40,112,112);
    c.textAlign="center";
    for(const [title,size,y,color] of [["Т-СПОРТ",44,214,"#fcc12c"],["ПРОТЕИН",95,338,"#fffaf1"],["ШОКОЛАД",57,529,"#ffdfaa"]]){
      c.font="900 "+size+"px Arial";c.fillStyle=color;c.fillText(title,256,y,466);
    }
    for(let i=0;i<30;i++)c.fillRect(91+i*11,572,i%3+2,19);
  },{roughness:.47},true);
  box(packet,slate,0,.094,0,.136,.171,.041,.018);
  const packetFace=new T.PlaneGeometry(.135,.165,26,12),points=packetFace.attributes.position;
  for(let i=0;i<points.count;i++){
    const a=points.getX(i)/.0675,b=points.getY(i)/.0825;
    points.setZ(i,.022+.004*(1-b*b)*(1-a*a)+.002*sin(21*a+b)*a*a);
  }
  packetFace.computeVertexNormals();
  part(packet,packetFace,foil,0,.096,0);
  for(const y of [.009,.184]){
    box(packet,trim,0,y,0,.14,.017,.01,.004);
    for(let n=-17;n<=17;n++)box(packet,slate,.004*n,y,0,.0013,.017,.0104);
  }

  const terry=paint(512,256,c=>{
    c.fillStyle="#efe7d9";c.fillRect(0,0,512,256);
    for(let i=0;i<24500;i++){
      c.fillStyle=random()>.5?"#fff8da88":"#7f777141";
      c.fillRect(random()*512,random()*256,2,2);
    }
  },{roughness:1},true);
  const towel=group(roll,0,.062,0);towel.rotation.set(PI/2,-.08,-.64);
  drum(towel,terry,0,0,0,.062,.17);
  drum(towel,yellow,0,-.014,0,.063,.029);
  for(const y of [-.072,-.067,.068,.073])drum(towel,0xdaaa6b,0,y,0,.0625,.002);
  const spiral=t=>[(.005+t*.055)*cos(24*t),.085,(.005+t*.055)*sin(24*t)];
  cord(towel,0xbaaa9c,.003,96,spiral);
  cord(towel,cream,.004,96,t=>{const [x,y,z]=spiral(t);return [x,y,z+.004]});


  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.1});
  for(const [parent,parts] of batches)parent.add(new T.Mesh(T.mergeGeometries(parts),cloth));
  batches.clear();
  scene.add(new T.HemisphereLight(0xfff9f2,0xa9aed3,1.26));
  const key=new T.DirectionalLight(0xffd9af,1.95);
  key.position.set(-1.3,1.8,1.1);scene.add(key);
  const rim=new T.DirectionalLight(0xa6c8ff,2.7);
  rim.position.set(1,.7,-1);scene.add(rim);
  const lamp=new T.PointLight(0xff9949,.83,.94);
  lamp.position.set(.387,.33,-.24);scene.add(lamp);

  const items=[
    {mesh:cup,x:-.165,z:.169,y:.107,target:-.128,shadow:shadow(-.165,.169,.181,.118)},
    {mesh:packet,x:-.018,z:.238,y:.091,target:0,shadow:shadow(-.018,.238,.244,.117)},
    {mesh:roll,x:.158,z:.167,y:.062,target:.143,shadow:shadow(.158,.167,.268,.226)}
  ];
  let previous=null;
  return (clock,mask,reduce,aspect,camera)=>{
    const wide=aspect>1;
    const drift=reduce ? 0 : .023*sin(clock*.46);
    flare.opacity=.89+(reduce ? 0 : .09*sin(clock*1.41));
    camera.position.set(.06+drift,.55,1.082);
    camera.lookAt(0,.141,.01);
    const height=max(wide ? .655 : .724,(wide ? 1.13 : .70)/aspect);
    camera.fov=2*Math.atan(height/2.31)*180/PI;
    camera.setViewOffset(aspect,1,wide ? -.166*aspect : 0,wide ? .018 : .133,aspect,1);
    camera.updateMatrixWorld();
    const centres=items.map((item,i)=>{
      const {mesh,x,z,y,target,shadow}=item;
      const bit=1<<i,packed=mask&bit;
      if(packed&&previous!==null&&!(previous&bit))item.moved=clock;
      if(!packed||reduce||clock<item.moved)item.moved=undefined;
      const t=item.moved===undefined ? Number(!!packed) : min(1,(clock-item.moved)/.72);
      const u=t*t*(3-2*t), lift=sin(PI*t);
      mesh.position.set(x+(target-x)*u,(i===2 ? .073 : .039)*u+.218*lift,z-(z+.154)*u);
      mesh.rotation.set(.071*lift-(i===2 ? .86*u : 0),i===2 ? .06 : -.14+.24*i,(i-1)*.12*u+.119*lift);
      shadow.material.opacity=max(0,1-t*6);
      if(packed)return null;
      const point=new T.Vector3(x,y,z).project(camera);
      return [(1+point.x)/2,(1-point.y)/2];
    });
    previous=mask;
    return centres;
  };
};
