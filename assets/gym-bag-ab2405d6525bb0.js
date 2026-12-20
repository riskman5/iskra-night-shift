// The same duffel and loose kit are visible on the locker bench and in the close-up.
window.iskraGymBag = function(T, scene, shelf=false) {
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

  if(!shelf){
    scene.background=new T.Color(0x15213d);
    box(scene,navy,0,.4,-1.067,6,2.1,.1);
    for(let i=-5;i<=5;i++){
      const x=i*.51;
      for(const row of [0,1]){
        const y=.003+row*1.12;
        box(scene,(i+2*row+4)%5===0?0xc68a35:0x374458,x,y,-.983,.494,1.102,.154,.014);
        box(scene,navy,x+.133,y+.06,-.895,.087,.18,.053,.012);
        box(scene,cream,x+.133,y+.112,-.867,.031,.013,.008);
        for(let k=0;k<4;k++)box(scene,navy,x,y+.34+k*.034,-.898,.235,.014,.025,.004);
      }
    }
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
  }

  // Local y=0 is the bench surface in the locker room and in the packing view.
  const towelZ=shelf?0:-.025,flaskZ=shelf?0:-.138;
  for(let j=0;j<3;j++)
    box(scene,j===1?yellow:cream,-.68,(j+.5)*.069,towelZ,.339,.069,.29,.023);
  shadow(-.68,towelZ,.56,.4);
  drum(scene,slate,.554,.14,flaskZ,.087,.28);
  drum(scene,navy,.554,.29,flaskZ,.089,.023);
  drum(scene,yellow,.554,.218,flaskZ,.088,.023);
  shadow(.554,flaskZ,.31,.31);

  const bag=group(scene,0,0,-.157);
  shadow(0,-.157,.89,shelf ? .28 : .438);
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
  if(shelf){
    cup.position.set(-.165,0,.146);packet.position.set(-.018,0,.199);roll.position.set(.158,0,.13);
    const items=[cup,packet,roll].map((mesh,i)=>{
      const {x,z}=mesh.position;
      return {mesh,shade:shadow(x,z,[.15,.21,.24][i],[.14,.11,.21][i])};
    });
    return mask=>items.forEach(({mesh,shade},i)=>{mesh.visible=shade.visible=!(mask&(1<<i))});
  }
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
