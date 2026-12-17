// Seated on the upper bench. Keep Pavel's skinned face, neck, arms and hands.
// The wrap, turned hem and lap follow the pose independently of the gym outfit.
window.iskraSteamPose=function(T,scene,actor,solve,source,digits){
  'use strict';
  const {Lb,yb,iS,xf}=digits,{sin,cos,PI}=Math,rig=actor.b,bones=actor.body.skeleton.bones;
  const geometry=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(source.attributes))geometry.setAttribute(name,attribute);
  const triangles=[],indices=source.index.array,finish=source.attributes.finishType;
  for(let i=0;i<indices.length;i+=3){
    if(finish.getX(indices[i])!==0)triangles.push(indices[i],indices[i+1],indices[i+2]);
  }
  geometry.setIndex(triangles);
  const wrap=new T.Group(),chest=new T.Group();
  scene.add(wrap);wrap.add(chest);wrap.position.x=.05;
  const p=new T.Vector3(),q=new T.Vector3();
  const skin=new T.MeshStandardMaterial({color:0xe3bcb0,roughness:.72});
  const cotton=new T.MeshStandardMaterial({color:0xfff4d8,roughness:.96,side:2});
  const seam=new T.MeshStandardMaterial({color:0x326569,roughness:.91,side:2});
  // Fine cotton loop texture on the mantle and the folded towel.
  const sheet=document.createElement("canvas");sheet.width=sheet.height=256;
  const ctx=sheet.getContext("2d");ctx.fillStyle="#faf9f5";ctx.fillRect(0,0,256,256);
  for(let j=0;j<8000;j++){
    ctx.fillStyle=j%3?"#d5cac1":"#ffffff";
    ctx.fillRect((j*91+Math.floor(j/107)*31)%256,(j*j*17+j*45)%257,1.3,1.6);
  }
  const weave=new T.CanvasTexture(sheet);weave.colorSpace=T.SRGBColorSpace;
  weave.wrapS=weave.wrapT=1000;
  cotton.map=seam.map=weave;
  const sole=new T.MeshStandardMaterial({color:0x242634,roughness:.82});
  const sphere=new T.SphereGeometry(1,28,18);
  function mesh(parent,g,mat,x=0,y=0,z=0){
    const m=new T.Mesh(g,mat);parent.add(m);m.position.set(x,y,z);return m;
  }
  function oval(parent,mat,x,y,z,w,h,d){
    const m=mesh(parent,sphere,mat,x,y,z);m.scale.set(w,h,d);return m;
  }
  // Loft a set of elliptical cross sections. Cloth gets a slight uneven
  // drape over the edge of the seat, with the same folds on the woven bands.
  function loft(parent,mat,rows,pleat=0,drape=0){
    const xyz=[],idx=[],uv=[],segments=56;
    for(const [y,w,d,z=0] of rows){
      const offset=xyz.length/3;
      for(let i=0;i<segments;i++){
        const a=i/segments*2*PI;
        const fold=pleat*(.56*sin(17*a+2*y)+.44*sin(9*a-5*y)+.35*sin(5*a+11*y));
        const square=parent===wrap&&mat!==skin;
        const x=square?Math.sign(sin(a))*Math.abs(sin(a))**.61:sin(a);
        const f=square?Math.sign(cos(a))*Math.abs(cos(a))**.48:cos(a);
        uv.push(x*w*5+z,y*4+f*d);
        xyz.push((w+fold)*x,y+drape*(sin(4*a+.24)*.46+cos(a*2)+.55*sin(a)),z+(d+fold)*f);
        const l=offset+i,r=offset+(i+1)%segments;
        if(offset)idx.push(l-segments,r-segments,l,l,r-segments,r);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return mesh(parent,g,mat);
  }
  // The towel wraps high under the arms, with one corner over the shoulder.
  loft(chest,skin,[[.27,.15,.095],[.36,.196,.134],[.431,.224,.128],
    [.465,.218,.102],[.493,.166,.088],[.522,.101,.072],[.553,.061,.061],[.59,.05,.046]]);
  loft(chest,cotton,[[-.055,.186,.123],[.068,.183,.143],[.121,.164,.144],
    [.139,.173,.153],[.159,.163,.143],[.208,.167,.148],[.261,.186,.152],
    [.28,.184,.146],[.335,.207,.158],[.36,.192,.15]],.006,.008);
  loft(chest,cotton,[[.302,.204,.159],[.311,.216,.166],[.36,.212,.163],
    [.37,.204,.156],[.366,.169,.116]],.003,.009);
  loft(chest,seam,[[.32,.218,.169],[.328,.218,.169]],.003,.009);
  loft(chest,seam,[[.337,.218,.169],[.341,.218,.169]],.003,.009);
  const lap=[[.402,.286,.201,.346],[.436,.285,.204,.346],[.526,.282,.246,.298],
    [.60,.278,.325,.207],[.671,.274,.332,.188],[.717,.253,.313,.19],
    [.737,.224,.269,.192],[.744,.148,.226,.194],[.73,0,0,.205]];
  loft(wrap,cotton,lap,.009,.012);
  for(const y of [.42,.442])loft(wrap,seam,[[y,.289,.207,.346],[y+.008,.289,.209,.346]],.009,.012);
  // Rolled neck towel falls on either side of the chest.
  for(const s of [-1,1]){
    const flap=new T.Group();chest.add(flap);
    flap.position.x=s*.119;flap.rotation.z=s*.029;
    const edge=s===1?.146:.20;
    loft(flap,seam,[[edge,.061,.018,.158],[edge+.012,.064,.023,.163],
      [edge+.073,.056,.024,.17],[.328,.065,.028,.174],[.389,.068,.035,.15],
      [.446,.079,.053,.106],[.475,.087,.093,.05],[.50,.075,.103,0],
      [.525,.055,.076,0],[.536,.034,.05,-.012],[.542,0,0,0]],.006,.005);
    for(const dy of [.014,.031])loft(flap,cotton,[
      [edge+dy,.064,.025,.165],[edge+dy+.007,.064,.025,.166]],.006,.005);
  }
  const shoulders=[];
  for(const s of [-1,1]){
    const sleeve=loft(wrap,skin,[[-.21,.05,.056],[-.163,.066,.071],[-.128,.065,.063],
      [-.085,.06,.062],[-.052,.07,.07],[-.013,.079,.084],[.022,.071,.07],[.049,.053,.048],[.068,0,0]]);
    shoulders.push(sleeve);
    const leg=new T.Group();wrap.add(leg);leg.position.set(s*.161,0,.384);leg.rotation.y=s*.14;
    const calf=loft(leg,skin,[[.057,.04,.05],[.121,.036,.042],[.18,.038,.045],[.244,.045,.057],
      [.302,.055,.071,-.011],[.37,.062,.075,-.014],[.468,.06,.071],[.55,.075,.077]]);
    calf.rotation.x=-.14;calf.position.z=.086;
    oval(leg,skin,0,.054,.131,.054,.044,.127);
    oval(leg,sole,0,.026,.14,.074,.025,.166);
    oval(leg,seam,0,.058,.205,.072,.054,.096);
    oval(leg,cotton,0,.077,.156,.069,.037,.023);
  }
  // Folded mat under Iskra's hooves.
  mesh(wrap,new T.RoundedBoxGeometry(.984,.023,.774,3,.011),cotton,.938,.531,-.14);
  for(const x of [.55,.58,1.303,1.333]){
    mesh(wrap,new T.RoundedBoxGeometry(.014,.025,.775,2,.003),seam,x,.531,-.14);
  }
  const head=bones[rig.head],neck=bones[rig.neck],torso=bones[rig.torso];
  function pose(t,choice,grip){
    actor.body.position.copy(wrap.position);actor.body.rotation.set(0,0,0);
    const breath=sin(t*1.94),yaw=choice==="steam"?-.19-1.6*grip.z:choice==="quiet"?.06:.49+.039*sin(t*.85);
    torso.position.set(0,.633,0);torso.rotation.set(.122+.013*breath,0,0);
    chest.position.copy(torso.position);chest.quaternion.copy(torso.quaternion);
    neck.position.set(0,.548,0).applyQuaternion(torso.quaternion).add(torso.position);
    neck.rotation.set(.09,yaw*.37,0);
    head.position.set(0,.131,.037).applyQuaternion(neck.quaternion).add(neck.position);
    head.rotation.set((choice==="quiet"?.159:.042)+.021*breath,yaw,.044,"YXZ");
    for(const key of [rig.eyes,rig.iris,rig.brows,rig.mouth]){
      bones[key].position.copy(head.position);bones[key].quaternion.copy(head.quaternion);
    }
    for(const arm of rig.arms){
      const s=arm.sign,hand=bones[arm.hand],upper=bones[arm.arm],fore=bones[arm.fore],joint=bones[arm.elbow];
      p.set(s*.19,.441,0).applyQuaternion(torso.quaternion).add(torso.position);
      const pouring=s<0;
      if(pouring){
        hand.rotation.set(1.21,.06,-.21,"YXZ");
        q.set(0,.071,.04).applyQuaternion(hand.quaternion).multiplyScalar(-1).add(grip).sub(wrap.position);
      }else{
        hand.rotation.set(1.76,-s*.25,0,"YXZ");
        q.set(.192,.754,.411);
      }
      solve(bones,arm.arm,arm.fore,p,q,s*.62,-1,-.28,.313,.269);
      const shoulder=shoulders[s<0?0:1];
      shoulder.position.copy(p);shoulder.quaternion.copy(upper.quaternion);
      joint.position.copy(fore.position);joint.quaternion.slerpQuaternions(upper.quaternion,fore.quaternion,.5);
      hand.position.copy(q);
      for(let k=0;k<5;k++){
        const finger=bones[arm.digits[2*k]],tip=bones[arm.digits[2*k+1]],thumb=k===4;
        finger.position.set(-s*Lb[k],yb[k],thumb?.011:k===3?.002:0).applyQuaternion(hand.quaternion).add(hand.position);
        finger.rotation.set(pouring&&!thumb?1.32:.16,0,s*(thumb?.318:xf[k]*.19),"ZXY");
        finger.quaternion.premultiply(hand.quaternion);
        tip.position.set(0,iS[k],0).applyQuaternion(finger.quaternion).add(finger.position);
        tip.quaternion.copy(finger.quaternion);tip.rotateX(pouring?.96:.21);
      }
    }
  }
  return {geometry,pose};
};
