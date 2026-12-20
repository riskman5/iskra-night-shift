// Reuse Pavel's skinned portrait and hands. The robe, sleeves and folded
// hem follow the seated pose without mutating the shared gym outfit.
window.iskraSteamPose=function(T,scene,actor,solve,source,digits){
  'use strict';
  const {Lb,yb,iS,xf}=digits,{sin,cos,PI}=Math,rig=actor.b,bones=actor.body.skeleton.bones;
  const geometry=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(source.attributes))geometry.setAttribute(name,attribute);
  const portrait=[],arms=[],indices=source.index.array,{finishType,skinIndex}=source.attributes;
  const armBones=new Map();
  for(const a of rig.arms)for(const key of [a.arm,a.fore,a.elbow,a.hand,...a.digits])armBones.set(key,a);
  for(let i=0;i<indices.length;i+=3){
    if(finishType.getX(indices[i])===0)continue;
    const target=armBones.has(skinIndex.getX(indices[i]))?arms:portrait;
    target.push(indices[i],indices[i+1],indices[i+2]);
  }
  geometry.setIndex(portrait);
  const wrap=new T.Group(),chest=new T.Group();
  scene.add(wrap);wrap.add(chest);wrap.position.x=.05;
  const p=new T.Vector3(),q=new T.Vector3();
  const skin=new T.MeshStandardMaterial({color:0xe3baa9,roughness:.63,vertexColors:true});
  // Compact the exposed forearms into their own skinned mesh. The gym
  // shirt originally casts a baked shadow on the inside of these wrists.
  const exposed=new T.BufferGeometry(),vertices=[...new Set(arms)];
  const slots=new Map(vertices.map((i,k)=>[i,k])),hue=[];
  for(const name of ["position","normal","skinIndex","skinWeight"]){
    const src=source.attributes[name],data=[];
    for(const i of vertices)for(let k=0;k<src.itemSize;k++)data.push(src.array[i*src.itemSize+k]);
    exposed.setAttribute(name,new T.Float32BufferAttribute(data,src.itemSize));
  }
  exposed.setIndex(arms.map(i=>slots.get(i)));
  const {position,normal:restNormal}=exposed.attributes;
  for(let i=0;i<vertices.length;i++){
    const bone=skinIndex.getX(vertices[i]),y=position.getY(i),z=position.getZ(i);
    const arm=armBones.get(bone);
    if(!arm){hue.push(1,1,1);continue}
    const digit=arm.digits.indexOf(bone),joint=bone===arm.elbow;
    let value=.94,red=1,blue=1.03;
    if(bone===arm.arm)value=.55+.34*Math.min(1,-y);
    if(joint)value=.84;
    if(bone===arm.fore){
      const ext=1-Math.exp(-y*y*22),spread=Math.min(1,-y);
      value=.84+.15*ext+.045*Math.sin(spread*16+z*48);
      // Soften the break in the skin at the crook of the elbow.
      red+=.07*(1-ext);
    }
    if(digit>=0){
      value=.88-.102*restNormal.getZ(i)+.067*sin(y*131);
      red+=.06;
      // Nail beds on the dorsal side of the distal phalanges.
      if(digit%2===1&&y>.012&&z<-.005){value=1.16;red=1.02;blue=1.11}
    }
    hue.push(value*red,value,value*blue);
  }
  exposed.setAttribute("color",new T.Float32BufferAttribute(hue,3));
  const armMesh=new actor.body.constructor(exposed,skin);
  armMesh.bind(actor.body.skeleton,actor.body.bindMatrix);
  armMesh.frustumCulled=false;
  wrap.add(armMesh);
  // Twisted cotton pile on a waffle ground. Use a short repeat so the glints
  // break up along the curved sleeves and the folded overlock of the robe.
  const sheet=document.createElement("canvas");sheet.width=sheet.height=256;
  const ctx=sheet.getContext("2d"),pixels=ctx.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const u=PI*x/8,v=PI*y/8,k=4*(x+y*256);
    const pile=sin(x*14.23+y*38.639)*sin(x*17+y*41)*14;
    const c=203+8*(cos(u)+cos(v))+5*sin(u+v)+pile+6*sin(4*v+3*u);
    pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=c;pixels.data[k+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const weave=new T.CanvasTexture(sheet);weave.colorSpace=T.SRGBColorSpace;
  weave.wrapS=weave.wrapT=1000;weave.anisotropy=4;
  const cloth=color=>new T.MeshStandardMaterial({color,roughness:.91,map:weave,bumpMap:weave,bumpScale:.0012,vertexColors:true,side:T.DoubleSide});
  const robe=cloth(0x567797),trim=cloth(0x819bb9),cuff=cloth(0x415879),piping=cloth(0xffe6bd);
  const cotton=new T.MeshStandardMaterial({map:weave,color:0xfff4dd,roughness:.94});
  const seam=new T.MeshStandardMaterial({color:0x274262,roughness:.86});
  const sole=new T.MeshStandardMaterial({color:0x1e1a21,roughness:.94,side:T.DoubleSide});
  const calfSkin=new T.MeshStandardMaterial({color:0xe6b6a3,roughness:.62,vertexColors:true,side:T.DoubleSide});
  function mesh(parent,g,mat,x=0,y=0,z=0){
    const m=new T.Mesh(g,mat);parent.add(m);m.position.set(x,y,z);return m;
  }
  // Sample longitudinal curves in metres. The last component bakes local
  // occlusion into creases that the room lights cannot reach.
  function surface(parent,mat,n,m,sample){
    const xyz=[],idx=[],uv=[],rgb=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,u,v,a=1]=sample(i/n,j/m,j);
      xyz.push(x,y,z);uv.push(7*u,7*v);rgb.push(a,a,a);
      const k=j*(n+1)+i;
      if(j&&i)idx.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
    }
    const g=new T.BufferGeometry();
    for(const [key,value,size] of [["position",xyz,3],["color",rgb,3],["uv",uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(value,size));
    g.setIndex(idx);g.computeVertexNormals();
    return mesh(parent,g,mat);
  }
  const {abs,exp,min,max}=Math;
  const shadow=x=>exp(-x*x);
  function loft(parent,mat,rows,pleat=0,drape=0){
    return surface(parent,mat,64,rows.length-1,(u,v,j)=>{
      const [y,w,d,z=0,light=1,x=0]=rows[j],a=2*PI*u;
      const r=pleat*(.56*sin(17*a+2*y)+.44*sin(9*a-5*y)+.35*sin(5*a+11*y));
      return [x+(w+r)*sin(a),y+drape*(sin(4*a+.24)*.46+cos(a*2)+.55*sin(a)),z+(d+r)*cos(a),1.04*u,y,light];
    });
  }
  // Two crossed revers sit over a high collar. Keep the rigged neck and
  // overlap it beneath the lining instead of capping it with a skin tube.
  loft(chest,robe,[[-.073,.203,.153,0,.4],[.078,.187,.144,0,.58],
    [.109,.169,.134],[.156,.194,.164,0,.54],[.173,.179,.147,0,.66],
    [.22,.185,.151],[.267,.192,.14,0,.86],[.322,.207,.152],
    [.404,.219,.138],[.454,.211,.125],[.489,.186,.106,0,.88],[.511,.152,.093,0,.69],
    [.537,.095,.073,0,.49],[.55,.069,.061,0,.44]],.007,.003);
  loft(chest,trim,[[.505,.139,.109,0,.45],[.519,.132,.11,0,.83],
    [.538,.125,.10,0,.91],[.554,.112,.089],[.557,.067,.058,0,.63]],.001,.002);
  for(const s of [-1,1]){
    function band(mat,left,right,raise){
      surface(chest,mat,10,39,(u,v)=>{
        const t=left+(right-left)*u,f=s>0?.42+.58*v:v,y=.153+.382*f;
        const w=.039-.011*f,d=.156-.018*f-.038*f**8;
        const x=s*(-.099+.196*f+.02*sin(f*PI)+w*t);
        const z=d+.021*cos(t*PI*.55)-1.03*x*x+raise+(s<0?.024:0)*(1-f);
        return [x,y-.016*t,z,t*w,f*.419,.83+.17*cos(t*PI*.74)-.38*shadow((f-.013)*14)];
      });
    }
    band(trim,-1,1,0);band(piping,-.80,-.71,.0013);
  }
  // Folded belt, pressed edges and the two ends of the knot.
  loft(chest,cuff,[[.097,.175,.136,0,.52],[.103,.196,.163,0,.85],[.115,.198,.167],
    [.137,.195,.173],[.156,.197,.173],[.17,.196,.177],[.174,.159,.124,0,.55]],.003,.003);
  const knot=mesh(chest,new T.RoundedBoxGeometry(.094,.057,.046,4,.015),seam,.041,.181,.207);
  knot.rotation.z=.14;
  for(const s of [-1,1]){
    surface(chest,trim,10,20,(u,v)=>{
      const w=u-.5;
      return [.043+.04*w+s*v*.071,.174-.027*v+.011*w*s,.215+.136*v+.008*sin(3*PI*w+v*5),u*.046,v*.157,.64+.35*v];
    });
  }
  // The lower half is a single continuous cloth surface. Bend its warp
  // around the knees, with a valley down the middle and a turned front hem.
  const shades=[];
  function lapPanel(mat,start,end,raise){
    return surface(wrap,mat,92,mat===robe?48:2,(u,v)=>{
      const t=start+v*(end-start),theta=2*PI*u;
      const edge=sin(theta),front=cos(theta),curve=max(0,(t-.42)/.58);
      const x=Math.sign(edge)*abs(edge)**.78*(.248+.032*(1-curve)+.007*sin(t*14+edge*4));
      let y=t<.42?.368+.716*t:.669+.081*sin(min(1,curve*1.51)*PI/2);
      const z0=.218+.15*(1-curve),depth=.21+.022*t;
      const forward=z0+depth*Math.sign(front)*abs(front)**.58;
      const z=forward*(1-curve**2)+.111*curve**2;
      const dip=.05*shadow(x/.057),knuckle=.014*shadow((abs(x)-.149)/.074);
      const fold=.006*sin(91*x+5*z)+.011*cos(49*x+6*t)+.016*sin(21*x-4*t);
      const knee=min(1,max(0,(t-.286)*4.2));
      y+=(-dip+knuckle+fold*.65-.066*(abs(x)/.286)**6)*knee+.013*sin(17*x+1.4*t);
      y+=.015*(1-knee)*sin(theta*7+.51)+raise*knee;
      const dz=(.006+fold-dip*.64+raise)*(1-knee*.94)*front;
      const shade=.92-dip*5+.08*sin(49*x+6*t)-.26*shadow((t-1)*8)+fold*3;
      return [x,y,z+dz,u*1.49,t*.809,shade];
    });
  }
  const draped=lapPanel(robe,0,1,0);
  lapPanel(trim,.025,.089,.0025);lapPanel(piping,.083,.093,.0037);
  const {position:fabric,color:tint}=draped.geometry.attributes;
  for(let i=0;i<fabric.count;i++){
    const x=fabric.getX(i),y=fabric.getY(i),z=fabric.getZ(i);
    if(z>.18&&y>.62){
      const onArm=(abs(x)-(.146+.36*(.4-z)))/.065;
      const shade=tint.getX(i),amount=.83*shade*shadow(onArm)*shadow((z-.41)/.185);
      shades.push({i,shade,amount,x});
    }
  }
  let lastReach=-1;
  const shoulders=[];
  for(const s of [-1,1]){
    const sleeve=new T.Group();wrap.add(sleeve);shoulders.push(sleeve);
    loft(sleeve,robe,[[-.223,.065,.067,0,.55],[-.194,.076,.079],[-.169,.075,.078,0,.72],
      [-.143,.085,.088],[-.131,.079,.078,0,.77],[-.102,.085,.088],
      [-.046,.089,.092],[-.009,.088,.092],[.024,.08,.08],[.045,.065,.065],
      [.056,.048,.045],[.061,.026,.027],[.062,0,0]],.005,.004);
    loft(sleeve,trim,[[-.246,.041,.045,0,.21],[-.245,.078,.081,0,.86],
      [-.236,.084,.085],[-.213,.085,.087],[-.202,.084,.087],[-.198,.074,.076,0,.61]],.002,.002);
    loft(sleeve,piping,[[-.232,.085,.087],[-.226,.086,.088]],.002,.002);
    const leg=new T.Group();wrap.add(leg);leg.position.set(s*.157,0,.396-s*.019);
    leg.rotation.y=s<0?-.2:.16;
    // The ankle stays narrow below the calf, with a trace of inner taper
    // and a contact shadow cast by the hem and each slipper.
    loft(leg,calfSkin,[[.035,.035,.038,.076,.57],[.057,.042,.053,.08,.82],
      [.093,.035,.049,.066,.89],[.11,.037,.045,.059],[.135,.035,.041,.056,.95],
      [.169,.037,.043,.051],[.213,.044,.052,.045,.94,.002*s],
      [.264,.054,.062,.031,.79,.006*s],[.317,.059,.071,.016,.59,.008*s],
      [.39,.06,.068,.011,.43,.008*s],[.496,.059,.067,.012,.27]]);
    loft(leg,calfSkin,[[.028,.045,.069,.072,.46],[.05,.047,.064,.071,.72],
      [.064,.049,.062,.073,.82],[.075,.042,.058,.068,.95],[.093,.031,.041,.067,.84]]);
    loft(leg,sole,[[.006,.057,.137,.139],[.011,.065,.148,.142],
      [.024,.066,.148,.143],[.032,.063,.145,.143],[.035,.002,.003,.14]]);
    function slipper(mat,start,end,h){
      surface(leg,mat,30,18,(u,v)=>{
        const a=u*PI,f=start+(end-start)*v;
        return [.065*cos(a)*(1-f**5)**.59+.006*s*f,.028+(.076*(1-f**3)**.5+h)*sin(a)**.72,
          .105+.173*f+.016*cos(a)*s*(1-f),.18*u,.19*f,.54+.46*sin(a)];
      });
    }
    slipper(cuff,0,1,0);slipper(piping,.12,.17,.002);
  }
  // Folded mat under Iskra's hooves.
  mesh(wrap,new T.RoundedBoxGeometry(.984,.023,.774,3,.011),cotton,.938,.531,-.14);
  for(const x of [.55,.58,1.303,1.333]){
    mesh(wrap,new T.RoundedBoxGeometry(.014,.025,.775,2,.003),seam,x,.531,-.14);
  }
  const head=bones[rig.head],neck=bones[rig.neck],torso=bones[rig.torso];
  const armLength=.313,foreLength=.269,palm=.071,depth=.038;
  const direction=new T.Vector3(),side=new T.Vector3(),pole=new T.Vector3();
  const along=new T.Vector3(),normal=new T.Vector3(),wrist=new T.Vector3();
  const basis=new T.Matrix4(),grasp=head.quaternion.clone(),identity=grasp.clone().identity();
  // At the grip, the handle crosses the palm along X. In its perpendicular
  // plane the elbow lies on two circles: one around the projected shoulder
  // and one around the grip. Pick the lower intersection, with the wrist in
  // line with the forearm. All distances are in metres in Pavel's local frame.
  function holdLadle({grip,axis}){
    direction.copy(grip).sub(wrap.position).sub(p);
    along.copy(direction).addScaledVector(axis,-direction.dot(axis)).normalize();
    normal.crossVectors(axis,along);
    const reach=foreLength+palm,r2=reach*reach+depth*depth;
    const projected=(direction.lengthSq()+r2-armLength*armLength)/(2*direction.dot(along));
    const bend=Math.sqrt(Math.max(0,r2-projected*projected));
    side.copy(along).multiplyScalar(projected).addScaledVector(normal,-bend);
    // Undo the offset from the palm to the centre of the round handle.
    along.copy(side).applyAxisAngle(axis,-Math.atan2(depth,reach)).normalize();
    normal.crossVectors(axis,along);
    grasp.setFromRotationMatrix(basis.makeBasis(axis,along,normal));
    wrist.copy(grip).sub(wrap.position).addScaledVector(along,-palm).addScaledVector(normal,-depth);
    direction.sub(side); // shoulder to elbow
  }
  function pose(t,choice,action){
    actor.body.position.copy(wrap.position);actor.body.rotation.set(0,0,0);
    const breath=sin(t*1.94),rest=choice==="quiet",look=action.look;
    if(lastReach!==action.reach){
      lastReach=action.reach;
      for(const {i,shade,amount,x} of shades){
        const c=shade-amount*(x<0?1-lastReach:1);
        tint.setXYZ(i,c,c,c);
      }
      tint.needsUpdate=true;
    }
    const yaw=(rest?.06:.43+.039*sin(t*.85))*(1-look)-.79*look;
    torso.position.set(-.018*look,.633,.015);
    torso.rotation.set(.215+.009*breath+.061*look,.06-.29*look,-.018+.101*look,"YXZ");
    chest.position.copy(torso.position);chest.quaternion.copy(torso.quaternion);
    neck.position.set(0,.548,0).applyQuaternion(torso.quaternion).add(torso.position);
    neck.rotation.set(.14+.066*look,yaw*.37,.03*look);
    head.position.set(0,.131,.037).applyQuaternion(neck.quaternion).add(neck.position);
    head.rotation.set((rest?.145:.037)+.016*breath+.19*look,yaw,.028-.044*look,"YXZ");
    for(const key of [rig.eyes,rig.iris,rig.brows,rig.mouth]){
      bones[key].position.copy(head.position);bones[key].quaternion.copy(head.quaternion);
    }
    for(const arm of rig.arms){
      const s=arm.sign,hand=bones[arm.hand],upper=bones[arm.arm],fore=bones[arm.fore],joint=bones[arm.elbow];
      p.set(s*.19,.441,0).applyQuaternion(torso.quaternion).add(torso.position);
      const reach=s<0?action.reach:0,hold=s<0?action.hold:0;
      // The palms rest at slightly different positions on the folded towel.
      hand.rotation.set(1.65,-s*.275,s*.05,"YXZ");
      q.set(s*.161,.761,s<0?.396:.411);
      pole.set(.092*s,-.303,-.033);
      if(reach){
        holdLadle(action);
        hand.quaternion.slerp(grasp,reach);
        q.lerp(wrist,reach);
        q.y+=.083*sin(PI*reach);
        pole.lerp(direction,reach);
      }
      solve(bones,arm.arm,arm.fore,p,q,pole.x,pole.y,pole.z,armLength,foreLength);
      // Transport a single bend around the elbow to avoid twisting the skin.
      along.subVectors(fore.position,p).normalize();
      normal.subVectors(q,fore.position).normalize();
      fore.quaternion.setFromUnitVectors(along,normal).multiply(upper.quaternion);
      if(reach>0&&reach<1){
        // Keep the wrist relaxed above the knee during the reach, too.
        along.set(0,1,0).applyQuaternion(hand.quaternion);
        grasp.setFromUnitVectors(along,normal);
        hand.quaternion.premultiply(grasp.slerp(identity,1-.87*sin(PI*reach)));
      }
      const shoulder=shoulders[s<0?0:1];
      shoulder.position.copy(p);shoulder.quaternion.copy(upper.quaternion);
      joint.position.copy(fore.position);joint.quaternion.slerpQuaternions(upper.quaternion,fore.quaternion,.5);
      hand.position.copy(q);
      for(let k=0;k<5;k++){
        const finger=bones[arm.digits[2*k]],tip=bones[arm.digits[2*k+1]],thumb=k===4;
        finger.position.set(-s*Lb[k],yb[k],thumb?.011:k===3?.002:0).applyQuaternion(hand.quaternion).add(hand.position);
        const relaxed=thumb?.23:.126+.041*k;
        finger.rotation.set(relaxed+hold*((thumb?1.08:1.21)-relaxed),0,s*(thumb?.318:xf[k]*(.41-.22*hold)),"ZXY");
        finger.quaternion.premultiply(hand.quaternion);
        tip.position.set(0,iS[k],0).applyQuaternion(finger.quaternion).add(finger.position);
        tip.quaternion.copy(finger.quaternion);tip.rotateX(.21+hold*(thumb?.16:.86));
      }
    }
  }
  return {geometry,pose};
};
