/* Moscow office staff. Portraits use the same local atlas as the full shift. */
(() => {
  'use strict';
  const atlasURL = document.currentScript?.src
    ? new URL('staff-edf74c2339dade.webp', document.currentScript.src).href
    : './assets/staff-edf74c2339dade.webp';
  const people = {
    rita:    {tile:2, cx:131, eyes:121, gap:71, lips:195, chin:244, skin:0xe0b097, hair:0xb98d63, shirt:0xeab139, trousers:0x263344, height:1.72},
    anton:   {tile:9, cx:130, eyes:117, gap:68, lips:190, chin:246, skin:0xd9a38a, hair:0x6e4a31, shirt:0x28616a, trousers:0x353d49, height:1.82},
    vera:    {tile:0, cx:134, eyes:121, gap:69, lips:197, chin:246, skin:0xd9a388, hair:0x37292a, shirt:0x303443, trousers:0x212737, height:1.70},
    mira:    {tile:4, cx:133, eyes:114, gap:68, lips:187, chin:233, skin:0xdaaa94, hair:0x79442d, shirt:0xe7dacc, trousers:0x465b62, height:1.70},
    lev:     {tile:1, cx:130, eyes:113, gap:68, lips:188, chin:247, skin:0xd1a48f, hair:0x604430, shirt:0x50625e, trousers:0x333e4b, height:1.82},
    asya:    {tile:6, cx:131, eyes:119, gap:68, lips:193, chin:241, skin:0xd6a790, hair:0x30272a, shirt:0x934e47, trousers:0x333840, height:1.72},
    cashier: {tile:8, cx:132, eyes:116, gap:71, lips:190, chin:242, skin:0xd8a38e, hair:0x50342c, shirt:0x405265, trousers:0x3e444d, height:1.69},
    cook:    {tile:7, cx:130, eyes:111, gap:69, lips:183, chin:240, skin:0xc79881, hair:0x625e56, shirt:0xf2eee3, trousers:0x47474a, height:1.72},
    barista: {tile:3, cx:129, eyes:113, gap:69, lips:188, chin:246, skin:0xb9856c, hair:0x282226, shirt:0xe8ddca, trousers:0x33404a, height:1.80}
  };
  // The atlas is common to all rooms. Project each face once, keeping only
  // the two bitmap states for the nine roles, never the WebGL resources.
  const faces=new Map();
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
  // Download alongside room construction rather than on the first NPC.
  atlas();
  // Radii and centre of each horizontal cross-section, in metres.
  const skull = [
    [-.117,.005,.006,.058],[-.111,.028,.028,.050],[-.100,.046,.048,.035],
    [-.084,.057,.060,.024],[-.070,.064,.073,.012],[-.048,.070,.084,.002],
    [-.018,.076,.091,-.003],[.008,.077,.093,-.006],[.038,.078,.096,-.007],
    [.070,.075,.091,-.008],[.090,.068,.084,-.009],[.109,.054,.068,-.011],
    [.123,.037,.046,-.012],[.130,.019,.023,-.012],[.132,0,0,-.012]
  ];
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const gaussian = (v, width) => Math.exp(-(v*v)/(width*width));
  function section(rows,y){
    let n=1;
    while(n<rows.length-1 && y>rows[n][0]) n++;
    const a=rows[n-1],b=rows[n],prev=rows[Math.max(0,n-2)],next=rows[Math.min(rows.length-1,n+1)];
    const d=b[0]-a[0],t=clamp((y-a[0])/d),u=1-t;
    const axis=k=>a[k]*u*u*(1+2*t)+b[k]*t*t*(1+2*u)+d*t*u*(
      u*(b[k]-prev[k])/(b[0]-prev[0])-t*(next[k]-a[k])/(next[0]-a[0]));
    return [axis(1),axis(2),axis(3)];
  }
  function relief(x,y){
    const ax=Math.abs(x);
    // Raise the malar ridge and brow around the eye sockets, then shape
    // the bridge, tip, nostrils, lips and the indentation above the chin.
    return .011*gaussian(x,.011)*gaussian(y+.001,.036)
      +.015*gaussian(x,.013)*gaussian(y+.023,.011)
      +.008*gaussian(ax-.012,.007)*gaussian(y+.029,.007)
      +.006*gaussian(ax-.043,.024)*gaussian(y+.017,.023)
      -.0055*gaussian(ax-.032,.019)*gaussian(y-.014,.011)
      +.0025*gaussian(ax-.032,.013)*gaussian(y-.014,.006)
      +.004*gaussian(ax-.031,.021)*gaussian(y-.031,.010)
      +.004*gaussian(x,.029)*gaussian(y+.053,.019)
      +.0026*gaussian(x,.019)*gaussian(y+.050,.004)
      +.0034*gaussian(x,.019)*gaussian(y+.061,.005)
      -.001*gaussian(x,.021)*gaussian(y+.074,.009)
      +.007*gaussian(x,.026)*gaussian(y+.091,.013);
  }
  // Keep the soft fringe and the geometric hairline in the same place.
  function hairline(theta,tile){
    const a=Math.abs(theta),front=Math.max(0,Math.cos(theta)),nape=tile===6?-.071:tile===8?-.064:-.060;
    let edge=.081-.014*smooth(a/.95)-.038*smooth((a-.76)/.55)
      +.005*gaussian(a-1.54,.18)+(nape-.023)*smooth((a-1.58)/.57);
    edge+=front*(.0011*Math.sin(7*theta)+.0006*Math.sin(31*theta+.5)+.0005*Math.sin(theta*46));
    if(tile===2)edge+=.009*gaussian(theta+.18,.42)-.006*gaussian(theta-.64,.31);
    if(tile===9)edge+=.008*gaussian(a-.95,.36)-.010*front*gaussian(theta,.4)+.003*front*Math.sin(theta*23);
    if(tile===0)edge+=.008*front-.006*gaussian(theta+.52,.30);
    if(tile===1)edge+=.014*gaussian(theta-.42,.35)-.016*gaussian(theta+.66,.41);
    if(tile===6)edge+=.005*gaussian(theta-.21,.63);
    if(tile===4)edge+=.006*gaussian(theta-.26,.35);
    if(tile===7)edge-=.006*front+.016*gaussian(a-1.28,.092);
    if(tile===3)edge+=.017*gaussian(a-.91,.40)-.012*gaussian(a, .31);
    return edge;
  }
  function portraitTexture(T, person, material, widthFactor, repaint) {
    const canvas=document.createElement('canvas'),w=640,h=336;
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');
    const texture=new T.CanvasTexture(canvas);texture.colorSpace='srgb';texture.anisotropy=4;
    const skin=[person.skin>>16,(person.skin>>8)&255,person.skin&255];
    const rowEye=Math.round((.132-.014)/.249*h);
    g.fillStyle='#'+person.skin.toString(16).padStart(6,'0');
    g.fillRect(0,0,w,h);
    // Keep an expressive fallback if the shared staff atlas is unavailable.
    for(const side of [-1,1]){
      const x=w/2+side*44;
      for(const [color,y,rx,ry] of [['#614838',-21,23,3],['#f5e3d8',0,17,6],['#654737',0,7,6],['#33212a',0,4,5],['#fff9ef',-3,1,1]]){
        g.fillStyle=color;g.beginPath();g.ellipse(x,rowEye+y,rx,ry,-side*.06,0,Math.PI*2);g.fill();
      }
    }
    g.strokeStyle='#884f46';g.lineWidth=4;g.beginPath();g.moveTo(289,247);g.quadraticCurveTo(320,262,351,247);g.stroke();
    material.map=texture;
    let open=null,closed=null,last=-1,live=true;
    texture.addEventListener?.('dispose',()=>{live=false});
    function applyFace(){
      g.putImageData(open,0,0);texture.needsUpdate=true;texture.userData.portraitReady=true;last=0;repaint?.();
    }
    atlas().then(image=>{
      if(!image||!live)return;
      const cached=faces.get(person);
      if(cached){
        ({open,closed}=cached);
        applyFace();return;
      }
      const tile=document.createElement('canvas');
      const sw=image.naturalWidth/4, sh=image.naturalHeight/3;
      tile.width=sw;tile.height=sh;
      const src=tile.getContext('2d',{willReadFrequently:true});
      src.drawImage(image,person.tile%4*sw,Math.floor(person.tile/4)*sh,sw,sh,0,0,sw,sh);
      const data=src.getImageData(0,0,sw,sh).data;
      const sample=(x,y)=>(Math.max(0,Math.min(sh-1,Math.floor(y*sh/256)))*sw+Math.max(0,Math.min(sw-1,Math.floor(x*sw/256))))*4;
      const scale=person.gap/.064,beard=person.tile===3||person.tile===1||person.tile===9;
      const x0=person.cx;
      const top=rowEye-18;
      open=g.createImageData(w,h);
      closed=g.createImageData(w,36);
      const meridians=Array.from({length:w},(_,i)=>{
        const angle=((i+.5)/w-.5)*Math.PI*2;
        const edge=hairline(angle,person.tile);
        const cos=Math.cos(angle);
        return {sin:Math.sin(angle),hairY:edge+.00065*Math.sin(115*angle)+.00055*Math.cos(188*angle),
          cheek:smooth((cos-.07)/.48),beard:smooth((cos-.07)/.7),fringe:smooth((cos-.17)/.24)};
      });
      // Outside the front hemisphere all three masks vanish. Fill those
      // pixels with the row's skin tone without sampling the portrait.
      const rgba=new Uint32Array(open.data.buffer),lids=new Uint32Array(closed.data.buffer);
      // Project only skin onto the face. The source portraits already have
      // ears, hair and a background; those must never wrap around the cheek.
      for(let j=0;j<h;j++){
        const y=.132-(j+.5)/h*.249;
        const radius=section(skull,y)[0]*widthFactor;
        const jaw=smooth((-y-.021)/.088);
        const sy=person.eyes-(y-.014)*(y>.014?1015:(person.lips-person.eyes)/.070);
        const brow=smooth((.089-y)/.021),chin=smooth((person.chin-sy)/12);
        const temple=.070-.021*jaw-.014*smooth((y-.018)/.048)-(person.tile===4||person.tile===0?.011:0)*smooth((-y-.040)/.047);
        const base=1-.10*smooth((-y-.064)/.046),row=j-top;
        for(let c=0;c<3;c++)open.data[j*w*4+c]=skin[c]*base;
        open.data[j*w*4+3]=255;
        rgba.fill(rgba[j*w],j*w,(j+1)*w);
        if(row>=0&&row<36)lids.fill(rgba[j*w],row*w,(row+1)*w);
        for(let i=w/4;i<3*w/4;i++){
          const m=meridians[i];
          const x=m.sin*radius,ax=Math.abs(x);
          const sx=x0+x*scale;
          const blend=brow*chin*m.cheek*smooth((temple-ax)/.014);
          const idx=sample(sx,sy), dst=(j*w+i)*4;
          const orbit=Math.abs(ax-.0315);
          const eye=y>0&&y<.026&&orbit<.019?gaussian(orbit,.015)*gaussian(y-.014,.006):0;
          const stubble=beard?m.beard*smooth((.018-y-1.6*(.070-ax))/.03+.8):0;
          const root=smooth((y-m.hairY+.006)/.008)*m.fringe;
          const shade=base*(1-.38*stubble);
          for(let c=0;c<3;c++){
            const edge=skin[c]*shade;
            const face=data[idx+c]*(1.069+eye*.19)+eye*6;
            open.data[dst+c]=(edge+(face-edge)*blend)*(1-root*.51);
          }
          open.data[dst+3]=255;
          if(row<0||row>=36)continue;
          const di=(row*w+i)*4,ex=(Math.abs(sx-x0)-person.gap/2)/18;
          const ey=sy-person.eyes,arc=Math.sqrt(Math.max(0,1-ex*ex));
          const mask=blend*clamp(Math.min((1-Math.abs(ex))*8,(10*arc-Math.abs(ey))*1.15));
          const lid=sample(sx,person.eyes-10-.2*ey);
          const lash=1-.43*gaussian(ey-1.6*arc,1.05)*arc;
          for(let c=0;c<3;c++)closed.data[di+c]=open.data[dst+c]*(1-mask)+data[lid+c]*lash*mask;
          closed.data[di+3]=255;
        }
      }
      faces.set(person,{open,closed});
      applyFace();
    });
    return shut=>{
      if(!open || Number(shut)===last || !live)return;
      last=Number(shut);
      const top=rowEye-18;
      if(shut)g.putImageData(closed,0,top);
      else g.putImageData(open,0,0,0,top,w,36);
      texture.needsUpdate=true;
    };
  }

  // One colour-independent strand pattern for all nine roles. Retain only
  // the scalar field (768 KiB), never canvases or WebGL textures.
  let strandPattern;
  function makeStrands(w,h){
    const field=new Float64Array(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=i/w*Math.PI*2, v=j/h;
      const sweep=u+.022*Math.sin(u+v*5)+.011*Math.cos(u*5+v*2);
      const bundles=.057*Math.cos(23*sweep)+.052*Math.sin(37*sweep+v*1.7);
      const strands=.072*Math.cos(147*sweep+6*Math.sin(3*sweep))+.046*Math.sin(231*sweep)+.032*Math.sin(318*sweep);
      field[j*w+i]=bundles+strands;
    }
    return field;
  }
  function hairTexture(T,person) {
    const canvas=document.createElement('canvas'), w=768,h=128;
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d'), pixels=g.createImageData(w,h);
    const base=[person.hair>>16,(person.hair>>8)&255,person.hair&255];
    const pattern=strandPattern??=makeStrands(w,h);
    const gloss=Float64Array.from({length:w},(_,i)=>Math.cos(i/w*Math.PI*2-.5));
    for(let j=0;j<h;j++){
      const light=.11*Math.sin(Math.PI*(j/h));
      for(let i=0;i<w;i++){
        const sheen=light*gloss[i]*gloss[i],grain=pattern[j*w+i];
        const k=.88+grain+sheen,idx=(j*w+i)*4;
        for(let c=0;c<3;c++)pixels.data[idx+c]=base[c]*k+grain*28+sheen*33;
        pixels.data[idx+3]=255;
      }
    }
    g.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(canvas);map.colorSpace='srgb';map.anisotropy=4;return map;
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

  window.iskraCrew=function(a,role,x,z,ry,floorY=0){
    const T=a.T,person=people[role]||people.cashier;
    const mira=role==='mira',lev=role==='lev',asya=role==='asya',cashier=role==='cashier';
    const rita=role==='rita',anton=role==='anton',vera=role==='vera';
    const cook=role==='cook',barista=role==='barista',slim=mira||asya||cashier||rita||vera;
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
    const clothMap=a.clothMap??=garmentTexture(T);shirt.map=clothMap;pants.map=clothMap;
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
    const drape=[[-.074,.184*width,.117],[-.068,.186*width,.119],[-.045,.185*width,.116],[-.027,.185*width,.118],
      [.046,.167*width,.107],[.105,.161*width,.105],[.15,.155*width,.102],[.266,.175*width,.114,.004],[.355,.195*width,.116],
      [.409,.197*width,.105,-.007],[.443,.176*width,.097,-.009],[.465,.130*width,.084,-.006],
      [.480,.094*width,.071,-.004],[.501,.061,.057]];
    const top=rings(body,shirt,drape,32);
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
      rings(body,shirt,[[.456,.100,.079],[.480,.081,.075],[.512,.066,.062],[.516,.064,.061],[.521,.062,.060]]);
      rings(body,ivory,[[.507,.071,.066],[.512,.070,.065]]);
    }else if(rita){
      rings(body,shirt,[[.455,.102,.083],[.476,.085,.078],[.494,.069,.069],[.514,.067,.067],[.528,.063,.065],[.529,.061,.063]]);
      for(const h of [.490,.496])rings(body,ivory,[[h,.075,.071],[h+.003,.073,.071]]);
      rings(body,shirt,[[-.067,.179,.119],[-.059,.184,.123],[-.042,.186,.121],[-.025,.185,.120]]);
      for(const s of [-1,1]){
        line(body,cloth(0xad7042),[s*.052,.479,.054],[s*.036,.427,.094],.0018);
        line(body,cloth(0xad7042),[s*.036,.427,.094],[0,.354,.118],.0017);
      }
      oval(body,cloth(0x293848),0,.344,.119,.011,.014,.004);
      oval(body,ivory,0,.346,.122,.006,.007,.002);
    }else if(anton||vera){
      // Fold collars and lapels around the same chest profile as the shirt.
      const profile=drape.map(([y,w,d,z=0])=>[y,w,d,z]);
      const panel=(mat,lo,hi,edges,depth)=>{
        const geo=new T.PlaneGeometry(1,1,10,20),pos=geo.attributes.position;
        for(let i=0;i<pos.count;i++){
          const u=pos.getX(i)+.5,v=pos.getY(i)+.5,y=lo+v*(hi-lo);
          const [left,right]=edges(v),x=left+u*(right-left);
          const [rx,rz,offset]=section(profile,y);
          const z=offset+Math.sqrt(1-(x/rx)**2)*rz+depth;
          pos.setXYZ(i,x,y,z);
        }
        geo.computeVertexNormals();
        mesh(body,geo,mat);
      };
      if(anton){
        rings(body,shirt,[[.472,.098,.078],[.486,.083,.073],[.509,.067,.067,-.006]]);
        for(const s of [-1,1]){
          panel(cloth(0x356971),.405,.480,t=>{
            const x=s*(.064-.019*t),w=.034*t;
            return [x-w,x+w];
          },.008);
          const pocket=group(body,s*.093,.299,.105);
          pocket.rotation.y=s*.31;
          box(pocket,cloth(0x19444e),0,0,0,.075,.081,.006);
          box(pocket,shirt,0,-.004,.003,.071,.070,.005);
          box(pocket,cloth(0x36727a),0,.032,.006,.078,.016,.005);
          oval(pocket,cloth(0xf4cb6d),0,.031,.011,.004,.004,.002);
        }
        for(let n=0;n<6;n++){
          const y=.420-n*.073;
          oval(body,ivory,0,y,section(profile,y)[1]+.004,.004,.004,.003);
        }
      }else{
        panel(ivory,.178,.491,t=>[-.047*t,.047*t],.005);
        oval(body,cloth(0xd0a457),0,.126,.107,.008,.008,.004);
        for(const s of [-1,1]){
          panel(cloth(0x3c4254),.178,.450,t=>{
            const x=s*.060*t,w=.029*t*smooth((1.16-t)*5);
            return [x-w,x+w];
          },.008);
          panel(cloth(0x484e61),.400,.470,t=>[s*.070*(1-.16*t)-.026*t,s*.070*(1-.16*t)+.026*t],.012);
        }
        box(body,cloth(0xffcd38),-.081,.370,.111,.022,.006,.003);
        box(body,cloth(0xffcd38),-.081,.360,.111,.006,.016,.003);
      }
    }else if(asya || cook){
      for(const s of [-1,1]){
        const lapel=oval(body,cook?ivory:shirt,s*.053,.452,.084,.027,.049,.008);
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
    const legs=[];
    for(const s of [-1,1]){
      const leg=group(root,s*.082,.897,s===-1?.009:-.011);
      leg.rotation.z=s*(lev?.037:.023);leg.rotation.x=s*(asya?.072:.031);
      rings(leg,pants,[[-.807,.062,.060,.003],[-.784,.065,.066,.002],[-.713,.060,.060],
        [-.554,.065,.067,-.007],[-.424,.063,.070,.010],[-.362,.078,.083,.008],
        [-.192,.081,.090],[-.098,.083,.090],[-.055,.080,.084],[.015,.071,.072]]);
      const shoe=group(leg,0,-.844,.031);shoe.rotation.y=s*.105;
      oval(shoe,black,0,.006,.043,.066,.043,.125);
      const tread=oval(shoe,sole,0,-.022,.046,.068,.017,.127);
      // The stance tilts each sole differently. Fit it once, before batching.
      tread.updateWorldMatrix(true,false);
      const vertex=new T.Vector3(),points=unitBall.attributes.position;
      let bottom=Infinity;
      for(let i=0;i<points.count;i++){
        vertex.fromBufferAttribute(points,i).applyMatrix4(tread.matrixWorld);
        bottom=Math.min(bottom,vertex.y);
      }
      leg.position.y+=(floorY-bottom)/root.scale.y;
      legs.push({leg,shoe,rest:leg.rotation.x,s,hip:leg.position.y});
      if(!asya&&!vera){
        vertex.setFromMatrixPosition(tread.matrixWorld);
        a.shadow(vertex.x,floorY,vertex.z,.113,.17,.51,ry+s*.105);
      }
      oval(shoe,black,0,.025,-.002,.058,.056,.067);
      for(let n=0;n<3;n++)line(shoe,sole,[-.026,.047-n*.003,.043+.013*n],[.026,.047-n*.003,.049+.013*n],.0022);
    }
    const armRigs=[];
    for(const s of [-1,1]){
      const arm=group(body,s*.161*width,.394,-.006);
      const upper=rings(arm,shirt,[[-.311,.018,.021],[-.300,.040,.041],[-.28,.049,.048],[-.258,.051,.052],[-.232,.049,.048],
        [-.164,.056,.057],[-.058,.067,.067],[-.008,.072,.071],[.019,.068,.066],[.038,.057,.058],[.051,.039,.043],[.058,.014,.018]]);
      upper.rotation.z=-s*.022;
      const elbow=group(arm,0,-.275,0);
      const rolled=barista||cook||asya||anton,gesture=rita?s===-1:s===1;
      // Narrow the wrist into the palm. Both caps stay inside the joint,
      // even with a bent wrist or an outstretched arm.
      rings(elbow,rolled?skin:shirt,[[-.257,.020,.016],[-.245,.027,.021],[-.226,.028,.023],
        [-.193,.032,.028],[-.141,.037,.035],[-.093,.045,.042],[-.053,.048,.047],
        [-.024,.047,.046],[.010,.041,.039],[.028,.026,.027]]);
      if(rolled)rings(elbow,shirt,[[-.096,.046,.044],[-.091,.052,.050],[-.072,.053,.051],[-.066,.051,.05],
        [-.054,.054,.052],[-.013,.051,.051],[.012,.045,.044],[.025,.036,.035]]);
      else rings(elbow,shirt,[[-.249,.032,.027],[-.242,.035,.029],[-.217,.035,.031],[-.211,.038,.035],[-.189,.034,.032]]);
      const palm=group(elbow,0,-.246,0);
      const holding=mira||(gesture&&(asya||rita));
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
      const upperX=gesture?(rita?-.44:anton?-.36:vera?-.63:asya?-.95:mira?-.40:lev?-.17:cook?-.20:barista?-.35:-.20):mira?-.34:asya?-.08:-.13;
      const lowerX=gesture?(rita?-1.98:anton?-.93:vera?-.93:asya?-.74:mira?-1.40:lev?-.85:barista?-1.23:-.62):mira?-1.24:cashier?-.93:barista?-.79:-.28;
      arm.rotation.set(upperX,0,s*(asya&&gesture?.48:vera&&gesture?.35:.14));elbow.rotation.x=lowerX;
      if(anton&&!gesture){
        rings(elbow,black,[[-.225,.033,.026],[-.202,.034,.028]]);
        box(elbow,black,-.029,-.213,0,.017,.041,.039);
        box(elbow,cloth(0xffc635),-.038,-.213,0,.002,.025,.025);
      }
      if(rita){
        for(const y of [-.235,-.224])rings(elbow,ivory,[[y,.036,.032],[y+.005,.036,.032]]);
        if(gesture){
          // The demo handset follows Rita's palm as she presents T-Pay.
          const phone=group(palm,-.007,-.119,-.007);
          phone.rotation.x=2.28;
          box(phone,black,0,0,0,.078,.155,.012);
          box(phone,ivory,0,0,.006,.071,.141,.002);
          box(phone,black,0,.064,.008,.018,.004,.001);
          box(phone,cloth(0xffd21f),0,.014,.008,.042,.042,.001);
          box(phone,black,0,.023,.009,.023,.006,.001);
          box(phone,black,0,.013,.009,.006,.018,.001);
          box(phone,cloth(0x0d7653),0,-.039,.008,.056,.014,.001);
        }
      }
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

    // The trapezius blends into the garment and subtly shades the neck.
    const neck=group(body,0,.502,-.008);
    const throat=skin.clone();
    const neckMap=document.createElement('canvas');neckMap.width=128;neckMap.height=96;
    const ng=neckMap.getContext('2d'),shades=ng.createImageData(128,96);
    for(let i=0;i<128;i++)for(let j=0;j<96;j++){
      const n=(j*128+i)*4,angle=(i/128-.5)*Math.PI*2,u=j/96;
      const sine=Math.abs(Math.sin(angle)),front=Math.max(0,Math.cos(angle));
      const under=smooth((.62-u)/.39)*(.65+.35*front);
      const sternum=gaussian(sine-.76+u*.44,.10)*front*gaussian(u-.68,.29);
      const shade=232-30*under-18*smooth((u-.71)/.21)-9*sternum+6*sine;
      shades.data.set([shade-5,shade,shade+1,255],n);
    }
    ng.putImageData(shades,0,0);
    throat.map=new T.CanvasTexture(neckMap);throat.map.colorSpace='srgb';
    const neckWidth=slim?.90:1.00;
    const collar=rings(neck,throat,[[-.027,.073,.064],[-.008,.065,.060],[.006,.058,.055],
      [.023,.052,.051,.003],[.037,.050,.051,.003],[.051,.051,.052,.005],
      [.068,.055,.056,.010],[.086,.058,.059,.013],[.111,.055,.060,.012]]
      .map(row=>[row[0],row[1]*neckWidth,row[2],row[3]]),32);
    const np=collar.geometry.attributes.position;
    for(let i=0;i<np.count;i++){
      const x=np.getX(i),y=np.getY(i),z=np.getZ(i);
      const band=gaussian(Math.abs(x)-.019-.38*y,.009)*gaussian(y-.045,.029);
      const throat=gaussian(x,.011)*gaussian(y-.034,.012);
      np.setXYZ(i,x,y,z+smooth(z/.03)*(.004*band+(slim?.001:.004)*throat));
    }
    collar.geometry.computeVertexNormals();
    const head=group(neck,0,.151,.018);
    const faceMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.72});
    const wf=slim?1.00:1.055;
    const blink=portraitTexture(T,person,faceMat,wf,a.repaint);
    const face=new T.CylinderGeometry(1,1,1,92,68,true,-Math.PI);
    const vertices=face.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i)*.249+.0075;
      const [rx,rz,offset]=section(skull,y),nx=vertices.getX(i),nz=vertices.getZ(i),xx=nx*rx*wf;
      const jawLift=.022*smooth((.065-offset-nz*rz)/.106)*smooth((-y-.004)/.082);
      vertices.setXYZ(i,xx,y+jawLift+.008*smooth((-y-.070)/.047),offset+nz*rz+Math.max(0,nz)**2*relief(xx,y));
    }
    face.computeVertexNormals();mesh(head,face,faceMat).name='face';
    for(const s of [-1,1]){
      const ear=group(head,s*.076*wf,-.005,-.006);
      ear.rotation.set(-.23,s*1.03,-s*.13);
      const shell=skin.clone(),map=document.createElement('canvas');
      map.width=map.height=64;
      const g=map.getContext('2d'),shadow=g.createRadialGradient(31,35,3,31,34,32);
      for(const [a,b] of [[0,'#cc9f91'],[.45,'#dcbbb1'],[.58,'#ecd3c8'],[.71,'#cdada1'],[.85,'#f2dfd8'],[1,'#ead2ca']])shadow.addColorStop(a,b);
      g.fillStyle=shadow;g.fillRect(0,0,64,64);
      shell.map=new T.CanvasTexture(map);shell.map.colorSpace='srgb';
      const bowl=new T.SphereGeometry(1,28,21),ev=bowl.attributes.position,uv=bowl.attributes.uv;
      for(let i=0;i<ev.count;i++){
        const x=ev.getX(i),y=ev.getY(i),z=ev.getZ(i),r=Math.hypot(x,y);
        const fold=-.006*gaussian(r,.42)-.002*gaussian(r-.64,.12)+.003*gaussian(r-.83,.11)+.004*gaussian(x+s*.36,.22)*gaussian(y+.12,.26);
        ev.setXYZ(i,x*(.014+.0024*y)+s*.002*y,y*.0285,z*.008+smooth(z/.3)*fold);
        uv.setXY(i,.5+.48*x,.5+.48*y);
      }
      bowl.computeVertexNormals();mesh(ear,bowl,shell);
      if(mira||asya||vera)oval(ear,cloth(0xc7a05f),0,-.024,.007,.003,.004,.003);
      if(vera)mesh(ear,new T.TorusGeometry(.008,.0014,6,18),cloth(0xffc96e),0,-.032,.007);
    }
    // Hair roots stay close to the skin at the temples. The layers fan
    // out towards the crown and taper to the nape, leaving the ears free.
    const cap=new T.CylinderGeometry(1,1,1,136,32,true,-Math.PI);
    const hp=cap.attributes.position;
    for(let i=0;i<hp.count;i++){
      const t=hp.getY(i)+.5,nx=hp.getX(i),nz=hp.getZ(i),theta=Math.atan2(nx,nz);
      const angle=Math.abs(theta),front=Math.max(0,nz);
      let edge=hairline(theta,person.tile);
      const bob=mira?smooth((angle-.85)/.38):0;
      if(mira)edge=edge*(1-bob)+bob*(-.113-.004*Math.cos(theta*9)-.002*Math.cos(theta*17));
      const top=Math.max(0,(t-.026)/.974);
      const y=edge+(.132-edge)*Math.sin(Math.PI*.5*top);
      let [rx,rz,offset]=section(skull,y);
      if(bob){
        const lower=smooth((.071-y)/.08)*bob;
        const fall=smooth((-y-.04)/.097);
        const wave=.0018*Math.cos(theta*18-4*top)+.0012*Math.cos(theta*29+6*top);
        rx+=(.092+wave-.009*fall-rx)*lower;
        rz+=(.107+wave-.012*fall-rz)*lower;
        offset+=.012*fall;
      }
      const volume=rita?.012:anton?.004:vera?.006:mira?.012:lev?.010:barista?.0032:cook?.002:.008;
      const rootTuck=t<.016?-.001:t<.060?.0006:.0026;
      const feather=.0014*Math.cos(theta*34+3*top)+.001*Math.sin(theta*23-4*top);
      const part=rita?gaussian(theta+.18-.13*top,.060)*front:lev?gaussian(theta-.44+.38*top,.080)*front:0;
      const lift=(rootTuck+(volume+feather)*Math.sin(Math.PI*top*.84))*(1-smooth((top-.81)/.19))*(1-.79*part);
      const height=(.002+volume)*smooth(top/.95)-.005*part*Math.sin(top*Math.PI);
      const sweep=anton?-.008:rita?.005:lev?-.017:mira?.008:barista?-.003:0;
      const crest=anton?.011*front*gaussian(top-.36,.28)*(1+.18*Math.cos(21*theta+4*top)):barista?.002*front*gaussian(top-.31,.29)*(1+.08*Math.cos(21*theta+3*top)):0;
      const flow=rita?.03:anton?-.42:vera?.58:lev?-.48:mira?-.07:asya?.48:cashier?.35:.14;
      cap.attributes.uv.setX(i,cap.attributes.uv.getX(i)+Math.sin(theta+.3)*flow*(top-.3)*.51);
      hp.setXYZ(i,nx*(wf*rx+lift)+sweep*top*top,y+height+crest,offset+nz*(rz+lift+crest)-.003*top);
    }
    cap.computeVertexNormals();mesh(head,cap,hair);
    hair.side=T.DoubleSide;

    // Flow a ribbon of hair along a curve on the head. Closed elliptical
    // sections give the locks volume and carry fine highlights to the ends.
    function lock(points,outward,mat=hair){
      const count=points.length-1,rows=count*5;
      const geo=new T.CylinderGeometry(1,1,1,13,rows,true,-Math.PI);
      const p=geo.attributes.position;
      function at(u,k){
        const i=Math.min(count-1,Math.floor(u)),v=u-i,w=1-v;
        const a=points[i][k],b=points[i+1][k],prev=points[Math.max(0,i-1)][k],next=points[Math.min(count,i+2)][k];
        return a*w*w*(1+2*v)+b*v*v*(1+2*w)+v*w*.5*(w*(b-prev)-v*(next-a));
      }
      const point=u=>new T.Vector3(at(u,0),at(u,1),at(u,2));
      const z=new T.Vector3(...outward).normalize();
      for(let j=0;j<=rows;j++){
        const u=(rows-j)/5,center=point(u);
        const dir=point(Math.min(count,u+.01)).sub(point(Math.max(0,u-.01))).normalize();
        const x=dir.clone().cross(z).normalize();z.copy(x).cross(dir).normalize();
        for(let l=0;l<=13;l++){
          const n=j*14+l;
          const v=center.clone().addScaledVector(x,p.getX(n)*at(u,3)).addScaledVector(z,p.getZ(n)*at(u,4));
          p.setXYZ(n,v.x,v.y,v.z);
          if(rita||anton||vera)geo.attributes.uv.setX(n,.05+.25*geo.attributes.uv.getX(n));
        }
      }
      geo.computeVertexNormals();mesh(head,geo,mat);
    }
    if(mira){
      // Off-centre part and a chin-length copper bob. The inner layer turns
      // towards the cheek while the outer layers fall past the ear.
      for(const s of [-1,1]){
        for(let n=0;n<4;n++){
          const side=s*(.084+n*.003),k=.010*n;
          lock([
            [.012*s,.116,.024-k,.001,.001],
            [s*.051,.103,.057-k,.012,.008],
            [side*.90,.065,.037-k,.013,.008],
            [side,.022,.030-k,.015,.008],
            [side*1.08,-.035,.037-k,.014,.006],
            [side*1.06,-.080,.032-k,.012,.006],
            [side*1.0,-.111+n*.005,.032-k,.006,.003],
            [side*.92,-.121+n*.005,.034-k,.0001,.0001]
          ],[s,.5,.5]);
        }
        for(let n=0;n<3;n++){
          const side=s*(.076+n*.003),h=n*.005;
          lock([
            [.012,.119,.024,.002,.001],
            [s*.026,.109,.053-h,.011,.006],
            [s*.052,.088,.061-h,.012,.008],
            [side*.94,.061,.043-h,.011,.006],
            [side,.022,.038-h,.010,.005],
            [side*1.04,-.029,.041-h,.008,.004],
            [side*1.06,-.087,.035-h,.005,.003],
            [side*.92,-.119,.031-h,.0001,.0001]
          ],[s,.6,.7]);
        }
      }
    }else if(rita){
      // A soft wave from an off-centre part. Vary length and curl through
      // the back so the tips sit on the shoulders instead of a flat rim.
      for(const s of [-1,1]){
        for(let i=0;i<8;i++){
          const a=1.09+i*.277,x=s*Math.sin(a),z=Math.cos(a);
          const twist=Math.sin(2.4*i+s*.82),length=.175+.037*(i/7)+.016*twist;
          lock([
            [-.005,.129,.011*z,.001,.001],
            [.050*x,.115,.058*z-.004,.022,.010],
            [.079*x,.075,.096*z-.007,.024,.012],
            [.086*x,.025,.098*z-.011,.024,.013],
            [.092*x,-.023,.102*z-.011,.022,.014],
            [.087*x,-.071,.103*z-.005,.023,.013],
            [.086*x,-.117,.102*z+.002,.022,.011],
            [.095*x+.005*twist,-.143,.110*z-.002,.017,.009],
            [.100*x,-length+.017,.112*z+.008*twist,.009,.004],
            [.089*x,-length,.116*z+.015*twist,.0002,.0001]
          ],[x,.2,z]);
        }
        for(let n=0;n<3;n++){
          const d=.010*n;
          lock([[-.011,.124,.026,.003,.001],
            [s*.025,.117,.057-d,.015,.010],
            [s*.056,.091,.065-d,.016,.009],
            [s*.074,.055,.055-d,.013,.007],
            [s*.080,.012,.046-d,.012,.006],
            [s*.085,-.045,.057-d,.008,.004],
            [s*.076,-.084,.060-d,.005,.002],
            [s*.080,-.136,.067-d,.0001,.0001]
          ],[s,.4,.7]);
        }
      }
    }else if(vera){
      const tie=cloth(0xe5a82f);
      oval(head,tie,0,.065,-.104,.031,.029,.026);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,x=Math.sin(a),z=Math.cos(a),end=-.205-.023*Math.sin(a*3);
        lock([
          [.015*x,.077,-.076,.002,.001],
          [.017*x,.069,-.111+.006*z,.012,.010],
          [.024*x,.051,-.144+.013*z,.018,.014],
          [.029*x,-.013,-.156+.026*z,.018,.015],
          [.026*x+.004,-.096,-.144+.023*z,.016,.013],
          [.023*x+.016,-.153,-.142+.021*z,.015,.011],
          [.015*x+.028,end+.020,-.149+.019*z,.008,.005],
          [.014*x+.032,end,-.168+.019*z,.0002,.0001]
        ],[x,.2,z]);
      }
      for(const s of [-1,1]){
        lock([[.021,.116,.032,.003,.002],[s*.046,.102,.049,.016,.008],
          [s*.072,.064,.043,.013,.008],[s*.078,.045,-.012,.011,.006],
          [s*.063,.044,-.063,.011,.006],[s*.015,.069,-.101,.0002,.0002]],[0,.7,1]);
        lock([[s*.067,.065,.037,.002,.002],[s*.072,.035,.038,.003,.003],
          [s*.075,.014,.042,.0015,.0015],[s*.079,-.004,.044,.0004,.0005]],[s,0,.4]);
      }

    }else if(lev){
      for(let n=0;n<3;n++){
        const d=n*.012;
        lock([[.024,.105,.034-d,.001,.001],[.043,.107,.041-d,.012,.008],
          [.066,.077,.040-d,.013,.006],[.078,.038,.019-d,.004,.003],
          [.077,.031,.011-d,.0001,.0001]],[1,.4,.5]);
      }
      for(let n=0;n<5;n++){
        const k=n*.011;
        lock([
          [.025,.090,.042-k,.001,.001],
          [.003,.104+k*.49,.061-k,.017,.011],
          [-.022,.088+k*.91,.070-k,.018,.010],
          [-.057,.058+k*.70,.066-k,.016,.011],
          [-.075,.056+k*.43,.031-k,.011,.006],
          [-.078,.034+k*.24,.017-k,.0001,.0001]
        ],[0,.7,1]);
      }
    }else if(asya||cashier){
      const y=asya?.081:-.015,z=asya?-.095:-.101;
      for(let n=0;n<7;n++){
        const a=n*Math.PI*2/7;
        const coil=oval(head,hair,.020*Math.cos(a),y+.020*Math.sin(a),z,.037,.025,.039);
        coil.rotation.set(-.2,.25,a+1.15);
      }
      for(const s of [-1,1]){
        lock([[.006,.114,.021,.004,.002],[s*.046,.103,.042,.024,.009],
          [s*.074,.070,.035,.019,.011],[s*.082,.045,-.012,.014,.007],
          [s*.063,.040,-.063,.013,.006],[s*.019,y,-.101,.0002,.0002]],[0,.7,1]);
        lock([[s*.061,.066,.054,.003,.003],[s*.069,.042,.046,.005,.003],
          [s*.076,.020,.036,.0025,.0015],[s*.077,.004,.030,.0004,.0005]],[s,0,.4]);
      }
    }
    if(lev){
      const rim=cloth(0x4c3a31);
      for(const s of [-1,1]){
        const o=mesh(head,new T.TorusGeometry(.023,.00165,7,34),rim,s*.033,.013,.092);
        o.scale.set(1.20,.77,1);o.rotation.y=s*.22;
        line(head,rim,[s*.060,.018,.086],[s*.085,.011,-.011],.0016);
      }
      line(head,rim,[-.007,.017,.098],[.007,.017,.098],.0016);
    }
    if(cook){
      rings(head,ivory,[[.053,.091,.101,-.010],[.057,.092,.102,-.010],[.090,.093,.104,-.010],[.103,.094,.104,-.010],[.107,.097,.106,-.010]]);
      const crown=rings(head,ivory,[[.104,.088,.099],[.108,.099,.109],[.119,.107,.116],[.147,.111,.122],
        [.167,.101,.110],[.177,.074,.080],[.181,.010,.012]],64);
      const folds=crown.geometry.attributes.position;
      for(let n=0;n<folds.count;n++){
        const xx=folds.getX(n),zz=folds.getZ(n),yy=folds.getY(n);
        const ridge=.059*smooth((yy-.107)/.019)*Math.cos(16*Math.atan2(xx,zz)+yy*14);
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
        // Keep a uniform colour on single-fabric joints. Only multi-colour
        // groups need RGB per vertex, and only textured groups need UVs.
        let material=pieces[0].material;
        const geo=T.mergeGeometries(pieces.map(o=>{
          o.updateMatrix();
          const g=o.geometry.clone().applyMatrix4(o.matrix);
          if(!material.map)g.deleteAttribute('uv');
          return g;
        }));
        if(pieces.some(o=>o.material!==material)){
          material=material.clone();
          material.color.set(0xffffff);material.vertexColors=true;
          const colors=new T.Float32BufferAttribute(geo.attributes.position.count*3,3);
          let i=0;
          for(const o of pieces){
            const end=i+o.geometry.attributes.position.count*3;
            for(;i<end;i+=3)o.material.color.toArray(colors.array,i);
          }
          geo.setAttribute('color',colors);
        }
        joint.remove(...pieces);
        mesh(joint,geo,material);
      }
    }
    assemble(root);
    const phase=person.tile*.91;
    const movement=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? .16 : 1;
    return (t,tumble)=>{
      const breath=movement*Math.sin(t*1.72+phase);
      body.position.y=.025+.0016*breath;
      body.rotation.y=.028*movement*Math.sin(t*.43+phase);
      neck.rotation.set(.036*movement*Math.sin(t*.63+phase)+(mira?.052:.041),.11*movement*Math.sin(t*.39+phase),.025*movement*Math.sin(t*.31+phase));
      if(rita||anton||vera){
        const glance=movement*gaussian(Math.sin(.42*t+phase),.34);
        neck.rotation.x+=(rita?.11:anton?.15:.04)*glance;
        neck.rotation.y+=(rita?-.20:anton?.13:-.11)*glance;
      }
      const beat=(t+phase)%(3.67+person.tile*.09);
      blink(beat<.13);
      for(const {arm,elbow,upperX,lowerX,gesture,s} of armRigs){
        const motion=movement*Math.sin(t*(gesture&&asya?1.18:.82)+phase+s);
        arm.rotation.x=upperX+motion*(gesture?(asya?.088:anton?.098:vera?.072:.026):.026);
        if(gesture&&rita)arm.rotation.y=.095*movement*Math.sin(t*.92+phase);
        if(gesture&&vera)arm.rotation.z=s*(.35+.102*motion);
        elbow.rotation.x=lowerX+.043*motion;
      }
      if(!asya&&!vera)return;
      // The product leads stand away from their desks. Leave employees behind
      // the till and screens out of reach, even when the camera is zoomed in.
      const time=tumble?.age||0;
      const weight=smooth((time-.12)/.41)*(1-smooth((time-.7)/.5));
      const brace=smooth((time-.13)/.24)*(1-smooth((time-.62)/.28));
      const push=smooth((time-.59)/.34)*(1-smooth((time-.94)/.26));
      const drop=.752*weight;
      root.rotation.y=ry+(tumble?.turn||0)*weight;
      pelvis.position.set(0,.91-drop,-.46*weight);
      body.rotation.x=-.9*brace+.62*push;
      neck.rotation.x+=.23*brace;
      for(const {leg,shoe,rest,s,hip} of legs){
        leg.position.y=hip-drop;
        leg.position.z=(s<0?.009:-.011)-.46*weight;
        const angle=Math.acos(1-drop/.844);
        leg.rotation.x=rest*(1-weight)-angle;
        shoe.rotation.x=.37*angle;
      }
      for(const {arm,elbow,gesture,s} of armRigs){
        const lift=push+.8*brace;
        if(gesture&&vera)arm.rotation.z+=s*.51*brace;
        else arm.rotation.z=s*((gesture?.48:.14)+.51*brace);
        arm.rotation.x+=(-.94*lift-arm.rotation.x)*weight;
        elbow.rotation.x+=(-.36-elbow.rotation.x)*weight;
      }
    };
  };
})();
