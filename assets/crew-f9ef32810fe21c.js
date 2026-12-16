/* Moscow office staff. Portraits use the same local atlas as the full shift. */
(() => {
  'use strict';
  const atlasURL = document.currentScript?.src
    ? new URL('staff-edf74c2339dade.webp', document.currentScript.src).href
    : './assets/staff-edf74c2339dade.webp';
  const people = {
    mira:    {tile:4, cx:132, eyes:114, gap:68, skin:0xe6b59b, hair:0xaa542e, shirt:0xe7dacc, trousers:0x465b62, height:1.70},
    lev:     {tile:1, cx:130, eyes:113, gap:68, skin:0xd9ad91, hair:0x6a4731, shirt:0x50625e, trousers:0x333e4b, height:1.82},
    asya:    {tile:6, cx:130, eyes:119, gap:68, skin:0xd8ad98, hair:0x2d2726, shirt:0x934e47, trousers:0x333840, height:1.72},
    cashier: {tile:8, cx:132, eyes:117, gap:71, skin:0xe0b094, hair:0x594034, shirt:0x405265, trousers:0x3e444d, height:1.69},
    cook:    {tile:7, cx:130, eyes:112, gap:69, skin:0xcfa087, hair:0x625e56, shirt:0xf2eee3, trousers:0x47474a, height:1.72},
    barista: {tile:3, cx:130, eyes:113, gap:69, skin:0xbe8d73, hair:0x332a28, shirt:0xe8ddca, trousers:0x33404a, height:1.80}
  };
  let portraits;
  function atlas() {
    if (!portraits) portraits = new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = atlasURL;
    });
    return portraits;
  }
  // Axial sections of the skull, from the underside of the chin to the crown.
  const skull = [
    [-.117,.012,.021,.029],[-.110,.038,.046,.023],[-.096,.058,.068,.015],
    [-.078,.068,.080,.009],[-.049,.077,.088,.003],[-.021,.084,.093,-.001],
    [.008,.086,.093,-.002],[.042,.086,.096,-.005],[.069,.082,.095,-.008],
    [.091,.073,.085,-.010],[.108,.059,.068,-.011],[.123,.039,.045,-.012],[.132,.003,.006,-.012]
  ];
  function section(rows, y) {
    let n=1;
    while(n<rows.length-1 && y>rows[n][0]) n++;
    const lo=rows[n-1], hi=rows[n], s=Math.max(0,Math.min(1,(y-lo[0])/(hi[0]-lo[0])));
    return [lo[1]+(hi[1]-lo[1])*s,lo[2]+(hi[2]-lo[2])*s,(lo[3]||0)+((hi[3]||0)-(lo[3]||0))*s];
  }
  const gaussian = (v, width) => Math.exp(-(v*v)/(width*width));
  function relief(x,y) {
    const ax=Math.abs(x);
    return .012*gaussian(x,.013)*gaussian(y+.003,.034)
      +.015*gaussian(x,.016)*gaussian(y+.023,.014)
      +.008*gaussian(ax-.014,.008)*gaussian(y+.030,.008)
      +.006*gaussian(ax-.041,.020)*gaussian(y+.020,.022)
      -.005*gaussian(ax-.033,.019)*gaussian(y-.014,.010)
      +.005*gaussian(ax-.031,.021)*gaussian(y-.030,.010)
      +.006*gaussian(x,.029)*gaussian(y+.055,.017)
      +.009*gaussian(x,.028)*gaussian(y+.091,.014);
  }
  function portraitTexture(T, person, material, widthFactor, repaint) {
    const canvas=document.createElement('canvas');
    const w=512,h=320;
    canvas.width=w; canvas.height=h;
    const g=canvas.getContext('2d');
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace='srgb';
    const cheek='#'+person.skin.toString(16).padStart(6,'0');
    g.fillStyle=cheek;g.fillRect(0,0,w,h);
    // Initial features while the shared atlas is being decoded.
    for(const side of [-1,1]){
      g.fillStyle='#59463b';g.beginPath();g.ellipse(w/2+side*32,151,9,2,side*.08,0,2*Math.PI);g.fill();
    }
    g.fillStyle='#965f55';g.beginPath();g.ellipse(w/2,238,17,2,0,0,2*Math.PI);g.fill();
    material.map=texture;
    let open=null,closed=null,last=-1,live=true;
    texture.addEventListener?.('dispose',()=>{live=false});
    atlas().then(image=>{
      if(!image || !live)return;
      const tile=document.createElement('canvas');
      tile.width=tile.height=256;
      const src=tile.getContext('2d',{willReadFrequently:true});
      const sw=image.naturalWidth/4, sh=image.naturalHeight/3;
      src.drawImage(image,person.tile%4*sw,Math.floor(person.tile/4)*sh,sw,sh,0,0,256,256);
      const data=src.getImageData(0,0,256,256).data;
      const sample=(x,y)=>(Math.max(0,Math.min(255,Math.round(y)))*256+Math.max(0,Math.min(255,Math.round(x))))*4;
      const base=sample(person.cx+47,person.eyes+31), scale=person.gap/.063;
      open=g.createImageData(w,h);
      closed=g.createImageData(w,36);
      const rowEye=Math.round((.132-.014)/.249*h);
      const meridians=Array.from({length:w},(_,i)=>{
        const angle=((i+.5)/w-.5)*Math.PI*2;
        return [Math.sin(angle),Math.cos(angle)];
      });
      for(let j=0;j<h;j++){
        const y=.132-(j+.5)/h*.249;
        const radius=section(skull,y)[0]*widthFactor;
        for(let i=0;i<w;i++){
          const [sin,cos]=meridians[i];
          const sx=person.cx+sin*radius*scale;
          const sy=person.eyes-(y-.014)*scale;
          const jaw=Math.max(0,Math.min(1,(-y-.020)/.065));
          const blend=Math.max(0,Math.min(1,(cos-.13-.30*jaw)/.42));
          const idx=sample(sx,sy), dst=(j*w+i)*4;
          for(let c=0;c<3;c++)open.data[dst+c]=data[base+c]+(data[idx+c]-data[base+c])*blend;
          open.data[dst+3]=255;
          const row=j-rowEye+18;
          if(row<0||row>=36)continue;
          const di=(row*w+i)*4;
          const ex=(Math.abs(sx-person.cx)-person.gap/2)/17;
          const ey=sy-person.eyes;
          const arc=Math.sqrt(Math.max(0,1-ex*ex));
          const mask=blend*Math.max(0,Math.min(1,(1-Math.abs(ex))*8,(9*arc-Math.abs(ey))*1.15));
          const lid=sample(sx,person.eyes-8-.2*ey);
          const lash=1-.39*gaussian(ey-1.6*arc,1.05)*arc;
          for(let c=0;c<3;c++)closed.data[di+c]=open.data[dst+c]*(1-mask)+data[lid+c]*lash*mask;
          closed.data[di+3]=255;
        }
      }
      g.putImageData(open,0,0);texture.needsUpdate=true;last=0;repaint?.();
    });
    return shut=>{
      if(!open || Number(shut)===last || !live)return;
      last=Number(shut);
      const top=Math.round((.132-.014)/.249*h)-18;
      if(shut)g.putImageData(closed,0,top);
      else g.putImageData(open,0,0,0,top,w,36);
      texture.needsUpdate=true;
    };
  }

  function hairTexture(T, person) {
    const canvas=document.createElement('canvas'), w=512,h=192;
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d'), pixels=g.createImageData(w,h);
    const base=[person.hair>>16,(person.hair>>8)&255,person.hair&255];
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=i/w*Math.PI*2, v=j/h;
      const sweep=u+.38*Math.sin(u-.7)*(1-v)+.085*Math.sin(2*u+5*v)+.010*Math.sin(11*u+16*v);
      const bundles=.10*Math.cos(23*sweep)+.086*Math.sin(37*sweep+v*1.7);
      const strands=.072*Math.cos(139*sweep+6*Math.sin(3*sweep))+.036*Math.sin(207*sweep);
      const shine=.12*Math.sin(Math.PI*v)*Math.cos(u-.5)*Math.cos(u-.5);
      const k=.95+bundles+strands+shine, idx=(j*w+i)*4;
      for(let c=0;c<3;c++)pixels.data[idx+c]=base[c]*k+(bundles+strands)*22;
      pixels.data[idx+3]=255;
    }
    g.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(canvas);map.colorSpace='srgb';return map;
  }

  function garmentTexture(T) {
    const canvas=document.createElement('canvas'), w=256,h=160;
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d'), img=g.createImageData(w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=i/w*Math.PI*2,v=j/h;
      const folds=Math.sin(9*u+3*v+.7*Math.sin(4*u))*(.09+.16*Math.cos(v*2*Math.PI)**4);
      const crease=Math.max(0,Math.cos(14*u+6*v))**8*Math.exp(-((v-.76)**2)/.022);
      const weave=(i%2===0?2:0)+(j%3===0?2:0);
      const gather=Math.sin(38*v+3*Math.sin(u)+.7*Math.sin(5*u))*gaussian(v-.78,.125);
      const tone=241+44*folds-22*crease+weave+9*gather,idx=(j*w+i)*4;
      img.data[idx]=img.data[idx+1]=img.data[idx+2]=tone;img.data[idx+3]=255;
    }
    g.putImageData(img,0,0);
    const map=new T.CanvasTexture(canvas);map.colorSpace='srgb';return map;
  }

  window.iskraCrew=function(a,role,x,z,ry){
    const T=a.T,person=people[role]||people.cashier;
    const mira=role==='mira',lev=role==='lev',asya=role==='asya',cashier=role==='cashier';
    const cook=role==='cook',barista=role==='barista',slim=mira||asya||cashier;
    const root=new T.Group();
    root.name='crew-'+role;root.position.set(x,0,z);root.rotation.y=ry||0;
    root.scale.setScalar(person.height/1.741);a.scene.add(root);
    const materials=new Map();
    function cloth(color){
      if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.84}));
      return materials.get(color);
    }
    const skin=cloth(person.skin),hair=cloth(person.hair),shirt=cloth(person.shirt),pants=cloth(person.trousers);
    hair.map=hairTexture(T,person);hair.color.set(0xffffff);
    const clothMap=garmentTexture(T);shirt.map=clothMap;pants.map=clothMap;
    const ivory=cloth(0xece5d8),black=cloth(0x302d30),sole=cloth(0xb3a99a);
    const unitBall=new T.SphereGeometry(1,16,12),unitBox=new T.BoxGeometry(1,1,1);
    function group(parent,px,py,pz){
      const o=new T.Group();o.position.set(px,py,pz);parent.add(o);return o;
    }
    function mesh(parent,geo,mat,px=0,py=0,pz=0){
      const o=new T.Mesh(geo,mat);o.position.set(px,py,pz);parent.add(o);return o;
    }
    function oval(p,mat,px,py,pz,w,h,d){
      const o=mesh(p,unitBall,mat,px,py,pz);o.scale.set(w,h,d);return o;
    }
    function box(p,mat,px,py,pz,w,h,d){
      const o=mesh(p,unitBox,mat,px,py,pz);o.scale.set(w,h,d);return o;
    }
    // Preserve the silhouette through each joint with continuous tapered sections.
    function rings(p,mat,rows,sides=20){
      const geo=new T.CylinderGeometry(1,1,1,sides,rows.length-1,false,-Math.PI);
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const row=rows[Math.round((pos.getY(i)+.5)*(rows.length-1))];
        pos.setXYZ(i,pos.getX(i)*row[1],row[0],pos.getZ(i)*row[2]+(row[3]||0));
      }
      geo.computeVertexNormals();return mesh(p,geo,mat);
    }
    // Cylinder along a segment. Cylinder's default axis points up.
    function line(p,mat,from,to,r1,r2=r1){
      const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2];
      const length=Math.hypot(dx,dy,dz);
      const o=mesh(p,new T.CylinderGeometry(r2,r1,length,8),mat,(to[0]+from[0])/2,(to[1]+from[1])/2,(to[2]+from[2])/2);
      o.rotation.order='YXZ';o.rotation.y=Math.atan2(dx,dz);o.rotation.x=Math.acos(dy/length);return o;
    }

    const pelvis=group(root,0,.91,0),body=group(pelvis,0,.025,0);
    const width=slim?.94:1.07;
    const top=rings(body,shirt,[[-.074,.184*width,.117],[-.068,.186*width,.119],[-.045,.185*width,.116],[-.027,.185*width,.118],
      [.046,.167*width,.107],[.105,.161*width,.105],[.15,.155*width,.102],[.266,.175*width,.114,.004],[.355,.195*width,.116],
      [.409,.197*width,.105,-.007],[.443,.181*width,.097,-.009],[.463,.152*width,.088,-.006],
      [.480,.107*width,.078,-.004],[.499,.066,.059]],32);
    // Let the hem drape around both legs, including the leading thigh.
    const fabric=top.geometry.attributes.position;
    for(let i=0;i<fabric.count;i++){
      const x=fabric.getX(i), y=fabric.getY(i), z=fabric.getZ(i);
      const wrap=Math.max(0,Math.min(1,(.102-y)/.13));
      const bulge=wrap*Math.sin(2*Math.atan2(x,1.53*z))**2;
      fabric.setXYZ(i,x*(1+.06*bulge),y+.004*Math.sin(33*x+25*z)*wrap,z*(1+.165*bulge));
    }
    top.geometry.computeVertexNormals();
    rings(pelvis,pants,[[-.054,.111,.075],[-.035,.151*width,.089],[.012,.152*width,.093],[.029,.143*width,.088]]);
    if(lev){
      oval(body,shirt,0,.461,-.067,.111,.068,.084);
      rings(body,shirt,[[.448,.109,.089,-.007],[.461,.114,.101,-.005],[.485,.106,.093,-.008],
        [.502,.093,.086,-.007],[.515,.077,.072,-.006],[.517,.064,.067,-.007]]);
      // Route the hood cords down the outside of the chest, with unequal tips.
      for(const s of [-1,1]){
        const tip=.325+.014*s;
        const eyelet=[s*.035,.471,.092], bend=[s*.031,.394,.114], end=[s*.042,tip,.123];
        oval(body,black,...eyelet,.006,.006,.004);
        line(body,ivory,eyelet,bend,.0034);
        line(body,ivory,bend,end,.0034);
        line(body,black,end,[end[0],tip-.014,.123],.0037);
      }
      rings(body,shirt,[[-.038,.133,.009,.112],[.029,.128,.012,.104],[.089,.084,.013,.102]]);
    }else if(mira){
      rings(body,shirt,[[.456,.100,.079],[.480,.081,.075],[.527,.066,.062],[.535,.063,.059]]);
      rings(body,ivory,[[.514,.071,.066],[.519,.070,.065]]);
    }else if(asya || cook){
      for(const s of [-1,1]){
        const lapel=oval(body,cook?ivory:shirt,s*.051,.439,.092,.032,.066,.009);
        lapel.rotation.set(-.31,-s*.2,s*.40);
      }
    }else rings(body,shirt,[[.47,.091,.077],[.497,.074,.068],[.505,.065,.060]]);
    if(barista || cook || cashier){
      const apron=cloth(barista?0x204981:cook?0xc6b7a5:0x303f50);
      // A soft-sided front panel falls from the bib across the waistband.
      apron.map=clothMap;
      rings(body,apron,[[-.249,.142,.019,.119],[-.214,.158,.021,.118],
        [.018,.163,.028,.108],[.222,.112,.025,.113],[.359,.092,.017,.114]],24);
      for(const s of [-1,1]){
        line(body,apron,[s*.075,.355,.123],[s*.112,.464,.067],.010);
        line(body,apron,[s*.112,.464,.067],[s*.111,.470,-.035],.010);
        oval(body,cloth(0xb28949),s*.075,.346,.126,.005,.005,.003);
      }
      box(body,apron,0,-.057,.136,.135,.078,.010);
      for(const s of [-1,1])line(body,ivory,[s*.063,-.021,.142],[s*.063,-.089,.142],.0017);
      if(cook){
        for(const s of [-1,1])for(let n=0;n<3;n++)oval(body,black,s*.132,.331-n*.064,.077,.006,.006,.004);
      }
    }
    if(cashier||barista||asya){
      const badge=group(body,-.066,.302,asya?.108:.134);
      badge.rotation.set(0,asya?-.25:-.09,.057);
      box(badge,ivory,0,0,0,.048,.024,.004);
      box(badge,cloth(0xc29d52),-.012,0,.003,.010,.014,.002);
      box(badge,black,.009,0,.003,.019,.002,.001);
    }
    for(const s of [-1,1]){
      const leg=group(root,s*.082,.897,s===-1?.009:-.011);
      leg.rotation.z=s*(lev?.037:.023);leg.rotation.x=s*(asya?.072:.031);
      rings(leg,pants,[[-.807,.062,.060,.003],[-.784,.065,.066,.002],[-.713,.060,.060],
        [-.554,.065,.067,-.007],[-.424,.063,.070,.010],[-.362,.078,.083,.008],
        [-.192,.081,.090],[-.098,.083,.090],[-.055,.080,.084],[.015,.071,.072]]);
      const shoe=group(leg,0,-.844,.031);shoe.rotation.y=s*.105;
      oval(shoe,black,0,.006,.043,.066,.043,.125);
      oval(shoe,sole,0,-.022,.046,.068,.017,.127);
      oval(shoe,black,0,.025,-.002,.058,.056,.067);
      for(let n=0;n<3;n++)line(shoe,sole,[-.026,.047-n*.003,.043+.013*n],[.026,.047-n*.003,.049+.013*n],.0022);
    }
    const armRigs=[];
    for(const s of [-1,1]){
      const arm=group(body,s*.170*width,.395,-.006);
      const upper=rings(arm,shirt,[[-.311,.018,.021],[-.300,.040,.041],[-.28,.049,.048],[-.258,.051,.052],[-.232,.049,.048],
        [-.164,.056,.057],[-.058,.067,.067],[-.008,.072,.071],[.019,.068,.066],[.036,.058,.058],[.049,.042,.043],[.056,.016,.018]]);
      upper.rotation.z=-s*.022;
      const elbow=group(arm,0,-.275,0);
      const rolled=barista||cook||asya,gesture=s===1;
      // Narrow the wrist into the palm. Both caps stay inside the joint,
      // even with a bent wrist or an outstretched arm.
      rings(elbow,rolled?skin:shirt,[[-.257,.020,.016],[-.245,.027,.021],[-.226,.028,.023],
        [-.193,.032,.028],[-.141,.037,.035],[-.093,.045,.042],[-.053,.048,.047],
        [-.024,.047,.046],[.010,.041,.039],[.028,.026,.027]]);
      if(rolled)rings(elbow,shirt,[[-.096,.046,.044],[-.091,.052,.050],[-.072,.053,.051],[-.066,.051,.05],
        [-.054,.054,.052],[-.013,.051,.051],[.012,.045,.044],[.025,.036,.035]]);
      else rings(elbow,shirt,[[-.249,.032,.027],[-.242,.035,.029],[-.217,.035,.031],[-.211,.038,.035],[-.189,.034,.032]]);
      const palm=group(elbow,0,-.246,0);
      const holding=mira||(gesture&&asya);
      const resting=!gesture&&!holding&&!barista&&!cashier;
      palm.rotation.set(holding?0:gesture&&barista?.26:.13,s*(holding?.05:gesture?.56:.95),s*(holding?.08:-.12),'ZXY');
      rings(palm,skin,[[-.098,.018,.010,.008],[-.087,.035,.014,.007],[-.068,.039,.018,.005],
        [-.037,.034,.020,.003],[-.012,.027,.021],[.005,.028,.022],[.019,.021,.015]],16);
      for(let n=0;n<4;n++){
        const len=[.032,.036,.033,.026][n];
        const finger=oval(palm,skin,s*(n-1.5)*.017,-.077-len*.85,resting?-.003:.017+n*.002,.009,len,.009);
        finger.rotation.x=resting?.20+n*.06:-.27-n*.09-(holding?.37:0);
      }
      const thumb=oval(palm,skin,-s*.034,-.047,.015,.013,.031,.013);
      thumb.rotation.set(-.42,0,-s*.54);
      const upperX=gesture?(asya?-.95:mira?-.40:lev?-.17:cook?-.20:barista?-.35:-.20):mira?-.34:asya?-.08:-.13;
      const lowerX=gesture?(asya?-.74:mira?-1.40:lev?-.85:barista?-1.23:-.62):mira?-1.24:cashier?-.93:barista?-.79:-.28;
      arm.rotation.set(upperX,0,s*(asya&&gesture?.48:.14));elbow.rotation.x=lowerX;
      if(gesture&&(asya||mira)){
        line(palm,cloth(asya?0x232e40:0xa14a34),[-.024,-.085,.019],[-.018,-.034,.137],asya?.006:.0038);
        oval(palm,ivory,-.018,-.034,.14,.004,.004,.007);
      }
      if(mira&&!gesture){
        const pad=group(palm,0,-.102,.071);pad.rotation.set(.92,0,-.23);
        box(pad,cloth(0x9c7566),0,0,0,.125,.164,.009);
        box(pad,ivory,0,0,.006,.115,.151,.002);
        box(pad,black,0,.069,.009,.05,.016,.005);
        for(let i=0;i<4;i++){
          oval(pad,cloth(0x50736a),-.038,.033-i*.022,.008,.005,.005,.002);
          box(pad,cloth(0x80766b),.009,.033-i*.022,.008,.065-.007*i,.003,.001);
        }
      }
      armRigs.push({arm,elbow,upperX,lowerX,gesture,s});
    }

    const neck=group(body,0,.502,-.006);
    rings(neck,skin,[[-.034,.088,.064],[-.014,.068,.058],[.012,.055,.055],
      [.046,.050,.051,.004],[.074,.052,.055,.009],[.097,.057,.058,.013]]);
    const head=group(neck,0,.160,.016);
    const faceMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.84});
    const wf=slim?.95:1.025;
    const blink=portraitTexture(T,person,faceMat,wf,a.repaint);
    const face=new T.CylinderGeometry(1,1,1,64,42,true,-Math.PI);
    const vertices=face.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i)*.249+.0075;
      const [rx,rz,offset]=section(skull,y),nx=vertices.getX(i),nz=vertices.getZ(i),xx=nx*rx*wf;
      vertices.setXYZ(i,xx,y,offset+nz*rz+Math.max(0,nz)**3*relief(xx,y));
    }
    face.computeVertexNormals();mesh(head,face,faceMat);
    for(const s of [-1,1]){
      const ear=oval(head,skin,s*.082*wf,-.003,-.002,.016,.028,.018);ear.rotation.z=-s*.13;
      oval(head,cloth(slim?0xc18a75:0xba8971),s*.094*wf,-.002,.001,.005,.017,.009);
      if(mira||asya)oval(head,cloth(0xc7a05f),s*.090*wf,-.028,.003,.004,.005,.004);
    }

    // Sculpt the hairline as a swept shell. Its lower edge recedes around the
    // ears and nape; the crown follows the skull instead of forming a sphere.
    const cap=new T.CylinderGeometry(1,1,1,52,16,true,-Math.PI);
    const hp=cap.attributes.position;
    for(let i=0;i<hp.count;i++){
      const t=hp.getY(i)+.5,nx=hp.getX(i),nz=hp.getZ(i),theta=Math.atan2(nx,nz);
      const front=(nz+1)*.5;
      const back=mira?-.108:asya?-.086:cashier?-.067:-.042;
      let edge=back+(.076-back)*Math.pow(front,mira?2.45:1.78);
      edge+=.013*Math.sin(2.3*theta+.5)*front+.0025*Math.sin(31*theta+3)*front;
      if(mira)edge+=.012*Math.cos(theta+.35)*front;
      if(lev)edge-=.022*Math.exp(-((theta+.64)**2)/.26);
      const y=edge+(.138-edge)*t;
      const r=section(skull,Math.min(.132,y-.005));
      const lift=(.0045+(mira?.012:.006)*(1-front))*(1-t*t);
      const strand=.0014*Math.cos(theta*31+4*t)*(1-t);
      hp.setXYZ(i,nx*(wf*r[0]+lift+strand),y,r[2]+nz*(r[1]+lift+strand));
    }
    cap.computeVertexNormals();mesh(head,cap,hair);
    if(asya||cashier){
      oval(head,hair,0,asya?.063:.005,-.098,.052,.045,.043);
      if(asya)oval(head,hair,0,.050,-.123,.039,.037,.036);
    }
    if(mira){
      for(const s of [-1,1]){
        const lock=oval(head,hair,s*.076,-.008,-.020,.015,.087,.032);lock.rotation.z=s*.07;
        oval(head,cloth(0xba6138),s*.080,.005,-.013,.007,.069,.013).rotation.z=s*.10;
      }
    }
    if(lev){
      const rim=cloth(0x383531);
      for(const s of [-1,1]){
        const o=mesh(head,new T.TorusGeometry(.025,.0024,7,30),rim,s*.034,.014,.101);
        o.scale.set(1.24,.78,1);o.rotation.y=s*.21;
        line(head,rim,[s*.062,.020,.096],[s*.087,.009,-.010],.002);
      }
      line(head,rim,[-.007,.017,.104],[.007,.017,.104],.002);
    }
    if(cook){
      rings(head,ivory,[[.055,.099,.111,-.009],[.091,.098,.109,-.010],[.111,.094,.106,-.010]]);
      const crown=rings(head,ivory,[[.096,.088,.099],[.114,.105,.115],[.147,.111,.122],
        [.167,.101,.110],[.177,.074,.080],[.181,.010,.012]],64);
      const folds=crown.geometry.attributes.position;
      for(let n=0;n<folds.count;n++){
        const xx=folds.getX(n),zz=folds.getZ(n),yy=folds.getY(n);
        const ridge=.044*Math.cos(16*Math.atan2(xx,zz)+yy*14);
        folds.setXYZ(n,xx*(1+ridge),yy,zz*(1+ridge)-.012);
      }
      crown.geometry.computeVertexNormals();
    }
    // Combine rigid pieces in the local space of each moving joint. Keep
    // the blinking face, hair and cloth in their own texture groups.
    function assemble(joint){
      const parts=new Map();
      for(const o of joint.children){
        if(o.isGroup){assemble(o);continue}
        if(!o.isMesh||o.material===faceMat)continue;
        const key=o.material.map;
        if(!parts.has(key))parts.set(key,[]);
        parts.get(key).push(o);
      }
      for(const pieces of parts.values()){
        if(pieces.length<2)continue;
        const material=pieces[0].material.clone();
        material.color.set(0xffffff);material.vertexColors=true;
        const geo=T.mergeGeometries(pieces.map(o=>{
          o.updateMatrix();
          const g=o.geometry.clone().applyMatrix4(o.matrix);
          const colors=new Float32Array(3*g.attributes.position.count);
          for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i);
          g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
          return g;
        }));
        joint.remove(...pieces);
        mesh(joint,geo,material);
      }
    }
    assemble(root);
    const phase=person.tile*.91;
    const movement=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? .16 : 1;
    return t=>{
      const breath=movement*Math.sin(t*1.72+phase);
      body.position.y=.025+.0016*breath;
      body.rotation.y=.028*movement*Math.sin(t*.43+phase);
      neck.rotation.set(.036*movement*Math.sin(t*.63+phase)+(mira?.045:-.01),.11*movement*Math.sin(t*.39+phase),.025*movement*Math.sin(t*.31+phase));
      const beat=(t+phase)%(3.67+person.tile*.09);
      blink(beat<.13);
      for(const {arm,elbow,upperX,lowerX,gesture,s} of armRigs){
        const motion=movement*Math.sin(t*(gesture&&asya?1.18:.82)+phase+s);
        arm.rotation.x=upperX+motion*(gesture&&asya?.088:.026);
        elbow.rotation.x=lowerX+.043*motion;
      }
    };
  };
})();
