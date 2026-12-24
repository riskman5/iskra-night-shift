/* Floor two. All dimensions in metres in the same frame as the training shots. */
window.iskraGymFloor=(()=>{
  const {PI,abs,sin,cos,min,max,hypot,atan2,exp}=Math,half=PI/2;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  // Stops are on the accessible side of each piece of equipment.
  const stations={
    bag:[1.68,9.22,'Собрать сумку'], water:[-1.42,-.8,'Приготовить шейк'],
    curl:[1.96,-.82,'Гантели'],press:[1.5,2.65,'Жим лёжа'],
    squat:[-1.57,2.65,'Присед со штангой'],split:[-1.64,5.08,'Выпады'],
    sauna:[-3.68,7.36,'Сауна'], pool:[3.68,7.36,'Бассейн'],
    lift:[0,11.86,'Вызвать лифт'], runner:[-1.7,10.05,'Беговая дорожка']
  };
  const walls=[
    [-2.64,.62,-3.48,-1.24],[.65,3.41,-3.48,-1.04],[-.65,.65,-.62,.65],
    [2.91,4.91,-2,1.05],[-4.91,-2.91,-2,1.05],
    [1.73,4.7,1.28,3.69],[-4.72,-1.86,1.33,3.76],[-4.25,-2.02,4.36,5.78],
    [1.95,4.95,9.56,10.97],[3.96,4.94,8.65,12.94],[-4.87,-1.99,8.81,11.56],
    [-4.94,-4.04,6.17,8.58],[4.04,4.94,6.17,8.58]
  ];
  function build({T,parent,moscow,box,rod,cyl,ball,put,flush,panel,tn,texture,shadow,
                  hard,steel,glow,walnut,bench,pressRack,pressBar,bar}){
    const room=new T.Group();parent.add(room);
    const navy=0x202534,slate=0x384353,iron=0x161b22,bright=0xffc33e,edge=0x808d9b,silver=0xd7d8da;
    const beam=0xffdec0,wood=0xb17b55,blue=0x4a92ef;
    function clone(item,x,y,z,a=0){
      const o=item.clone();o.position.set(x,y,z);o.rotation.y=a;o.visible=true;room.add(o);return o;
    }
    function label(title,x,y,z,w,h,angle=0,ink='#fff2dc',ground='#171e2b'){
      const g=tn(640,128);g.textAlign='center';g.textBaseline='middle';
      g.fillStyle=ground;g.fillRect(0,0,640,128);g.fillStyle=ink;
      g.font='bold 80px Onest, Arial';g.fillText(title,320,68,588);
      const mat=new T.MeshBasicMaterial({map:texture(g)});
      return panel(room,x,y,z,w,h,mat,angle);
    }
    const contact=(x,z,w,d)=>shadow(room,x,.009,z,w,d);
    // A continuous rubber track between the two wings. Warm oak under the lockers.
    const g=tn(1024,768);
    let seed=630;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<32;i++){
      const n=rand()*20;
      g.fillStyle='rgb('+(123+n)+','+(86+n)+','+(66+n)+')';g.fillRect(0,24*i,1024,24);
      g.fillStyle='#24192499';g.fillRect(0,24*i,1024,1.45);
      for(let j=0;j<68;j++){
        g.fillStyle=j%3?'#3f1e140d':'#fff3dc0e';g.fillRect(rand()*1050-100,i*24+rand()*24,rand()*266,.35+rand()*1.3);
      }
    }
    g.fillStyle='#202531';g.fillRect(327,0,370,768);
    // One tile of rubber flecks, with recessed edges and track markings.
    const fleck=tn(116,128);
    for(let j=0;j<1100;j++){
      fleck.fillStyle=j%3?'#c6ccdd22':'#070b19ac';
      fleck.fillRect(rand()*116,rand()*128,.7+rand(),1.3);
    }
    g.fillStyle=g.createPattern(fleck.canvas,'repeat');g.fillRect(327,0,370,768);
    const falloff=g.createLinearGradient(327,0,697,0);
    for(const [at,shade] of [[0,'#0a0713cd'],[.12,'#09091208'],[.5,'#6e749026'],[.88,'#09091208'],[1,'#0a0713cd']])
      falloff.addColorStop(at,shade);
    g.fillStyle=falloff;g.fillRect(327,0,370,768);
    for(let j=0;j<768;j+=128){
      g.fillStyle='#090c1780';g.fillRect(327,j,370,2);
      g.fillStyle='#a3a6bf2b';g.fillRect(327,j+2,370,1);
    }
    // Stencil beside the warm-up bay, visible when approaching from the lifts.
    g.save();g.translate(404,425);g.rotate(-half);
    g.textAlign='center';g.font='bold 21px Onest, Arial';g.fillStyle='#f1d496d9';
    g.fillText('СТАРТ',0,0);
    g.fillStyle='#efb653';
    for(const y of [-30,-39]){
      g.beginPath();g.moveTo(-22,y+8);g.lineTo(0,y);g.lineTo(22,y+8);g.lineTo(22,y+12);
      g.lineTo(0,y+4);g.lineTo(-22,y+12);g.closePath();g.fill();
    }
    g.restore();
    for(const x of [342,677]){
      g.fillStyle='#edb449';g.fillRect(x,0,4,768);
      for(let y=36;y<754;y+=18)g.fillRect(x<500?x+12:x-16,y,y%90?5:13,2);
    }
    const floor=panel(room,0,0,9.74,10.24,7.2,new T.MeshStandardMaterial({map:texture(g),roughness:.63}));
    floor.rotation.x=-half;floor.receiveShadow=true;
    box(hard,navy,0,3.37,9.42,10,.32,7.84);
    const leaves=[];
    // The car is part of the room. Keep the centre of the back wall open.
    box(hard,slate,0,2.875,13.33,2.38,.713,.26);
    box(steel,edge,0,.002,14.23,2.32,.014,2.57);
    box(hard,navy,0,1.34,15.46,2.48,2.73,.17);
    box(hard,iron,0,2.64,14.23,2.47,.112,2.62);
    box(glow,beam,0,2.572,14.23,1.48,.036,1.61);
    for(let i=0;i<13;i++)box(walnut,wood,-1.088+.181*i,1.25,15.32,.174,2.482,.12);
    box(hard,navy,0,1.65,15.254,1.24,.27,.03);
    label(moscow?'02   МОСКВА':'ПЕТЕРБУРГ',0,1.65,15.236,1.22,.25,PI,'#ffe79d');
    for(const s of [-1,1]){
      box(hard,slate,3.13*s,1.6,13.33,3.88,3.2,.26);
      box(steel,slate,1.14*s,1.32,14.3,.15,2.64,2.3);
      box(glow,beam,1.044*s,1.33,15.198,.051,2.45,.036);
      for(const z of [13.58,15.06])box(steel,edge,1.031*s,.927,z,.09,.04,.04);
      box(steel,edge,.975*s,.927,14.32,.058,.06,1.84,.016);
      const leaf=new T.Group();room.add(leaf);leaves.push(leaf);
      for(const [x,w,c] of [[.5,.992,0x8993a2],[.018,.027,slate],[.925,.013,silver]]){
        const door=new T.Mesh(new T.BoxGeometry(w,2.42,.09),new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.61}));
        door.position.set(s*x,1.21,x===.5?12.96:12.905);
        leaf.add(door);
      }
    }
    room.userData.slide=amount=>leaves.forEach((leaf,j)=>leaf.position.x=(j?1:-1)*amount);

    for(let i=0;i<11;i++){
      const z=5.61+i*.72;
      box(steel,iron,0,3.14,z,10,.11,.08);
      if(i%2===0)box(glow,beam,0,3.078,z,8.1,.015,.045);
    }
    for(const s of [-1,1]){
      const x=s*5.06;
      box(hard,navy,x,1.6,9.39,.23,3.2,7.78);
      box(steel,iron,s*4.88,.085,9.36,.108,.17,7.8);
      box(glow,bright,s*4.82,.14,9.36,.018,.02,7.8);
      for(let j=0;j<51;j++)box(walnut,j%3?wood:0xa36c4b,s*4.924,1.6,5.58+j*.15,.078,3.2,.109);
      for(let j=0;j<19;j++)box(walnut,j%3?wood:0x965839,s*(1.59+j*.18),1.6,13.14,.14,3.2,.13);
      box(steel,iron,s*1.36,1.6,13.1,.283,3.2,.213);
      box(glow,beam,s*1.41,1.62,13,.027,3.13,.033);
      // Sauna and pool entrances, recessed glazed panels and long pulls.
      const tone=s===1?blue:0xf7923d,z=7.36;
      box(steel,iron,4.75*s,1.35,z,.35,2.7,2.22,.025);
      for(const d of [-1,1]){
        box(hard,s>0?0x224466:0x63442e,s*4.544,1.16,z+d*.475,.095,2.31,.93,.018);
        box(steel,iron,4.49*s,1.4,z+d*.49,.037,1.39,.54,.016);
        box(glow,tone,4.461*s,1.4,z+d*.49,.017,1.32,.465);
        for(let i=0;i<7;i++)box(hard,navy,4.444*s,1.08+i*.086,z+d*.49,.023,.027,.475);
        for(const y of [.72,1.39])box(steel,edge,s*4.39,y,z+d*.135,.226,.027,.031);
        cyl(steel,silver,4.285*s,1.06,z+d*.135,.023,.87,10);
        box(glow,tone,4.54*s,1.3,z+d*1.05,.09,2.55,.025);
      }
      label(s<0?'САУНА':moscow?'БАССЕЙН':'ДУШЕВЫЕ',4.564*s,2.49,z,1.48,.29,-s*half,s<0?'#ffd495':'#a9d8ff');
      contact(4.4*s,z,2.3,3.6);
      box(steel,iron,s*1.05,1.42,12.98,.16,2.84,.39);
      box(glow,beam,.98*s,1.21,12.78,.024,2.4,.022);
    }
    box(steel,iron,0,2.63,12.98,2.25,.42,.39,.024);
    label(moscow?'02   ЛИФТ':'ЛИФТ',0,2.62,12.77,1.28,.26,PI,'#ffe9ae');
    box(hard,iron,1.29,1.12,12.899,.186,.48,.234,.021);
    cyl(glow,bright,1.29,1.16,12.773,.05,.016,16,half);
    // Double-height lockers with vent slots, keypads and a slatted bench.
    box(steel,iron,4.55,1.24,10.775,.61,.03,4.06);
    for(let i=0;i<8;i++){
      const z=8.99+.51*i;
      for(let j=0;j<2;j++){
        const y=.68+j*1.12;
        box(hard,(i+2*j)%5===0?0xd89835:0x374458,4.55,y,z,.63,1.102,.494,.014);
        box(steel,iron,4.209,y+.06,z+.136,.061,.18,.084,.013);
        box(glow,i%4?beam:0xe75a41,4.175,y+.114,z+.136,.01,.015,.033);
        for(let k=0;k<4;k++)box(steel,iron,4.222,y+.34+k*.034,z,.036,.014,.235);
      }
    }
    box(steel,iron,4.55,.07,10.77,.6,.14,4.06);
    const seatX=3.15,seatZ=10.244,seatTop=.534,slat=.064;
    for(let i=-2;i<=2;i++)box(walnut,wood,seatX,seatTop-slat/2,seatZ+i*.122,2.07,slat,.11,.009);
    for(const s of [-1,1])box(steel,navy,3.12+s*.79,(seatTop-slat)/2,10.24,.095,seatTop-slat,.54,.015);
    contact(3.13,10.3,3.55,1.68);
    const kit=new T.Group();
    // The bag and both side props share the slats' top plane and long axis.
    kit.position.set(seatX,seatTop,seatZ);kit.rotation.y=PI;room.add(kit);
    room.userData.pack=window.iskraGymBag?window.iskraGymBag(T,kit,true):()=>{};
    if(!window.iskraGymBag)box(hard,navy,seatX,seatTop+.16,seatZ,.56,.32,.4,.06);
    // Use the very same bar, plates and bench as the workout rigs.
    clone(pressRack,3.03,0,2.79);clone(bench,3.03,0,2.63);clone(pressBar,3.03,1.106+.039+.0154,2.215);
    clone(bench,-3.08,0,5.08,half);clone(bar,-3.13,1.277+.091/2+.018,2.435);
    for(const s of [-1,1]){
      const x=-3.13+.646*s;
      box(steel,iron,x,.055,2.56,.127,.11,1.65,.018);
      box(steel,edge,x,1.17,2.27,.086,2.27,.113,.009);
      for(let k=0;k<16;k++)cyl(hard,iron,x,.39+.106*k,2.329,.018,.014,8,half);
      box(hard,bright,x,1.277,2.38,.115,.091,.26,.009);
      box(hard,bright,x,1.31,2.513,.11,.13,.048,.009);
      box(hard,iron,x,.79,2.74,.083,.073,.96);
      rod(steel,edge,[x,.16,3.04],[x,.79,2.41],.023);
    }
    box(steel,iron,-3.13,2.288,2.27,1.39,.085,.118,.008);
    for(const [x,z] of [[-3.12,2.5],[3.09,2.51],[-3.14,5.05]])contact(x,z,3.54,2.8);
    // Water dispenser and paper cups beside the jars.
    const counterTop=1.084,dispenserTop=counterTop+.443;
    box(hard,0xe4e3db,-1.35,counterTop+.443/2,-2.07,.32,.443,.354,.047);
    box(hard,navy,-1.35,1.28,-1.89,.26,.27,.077,.02);
    cyl(hard,0x6399b3,-1.35,dispenserTop+.312/2,-2.07,.134,.312,20);
    for(const y of [.036,.106,.216,.287])cyl(hard,0x92bbd7,-1.35,dispenserTop+y,-2.07,.14,.012);
    for(const s of [-1,1])box(hard,s===1?blue:0xc44729,-1.35+s*.061,1.37,-1.825,.051,.035,.092,.008);
    // Inclined consoles and running belts in the warm-up bay.
    // Moving print instead of five independent stripe meshes. A full turn
    // of the repeating belt covers 1.825 m, exactly the length of the deck.
    const rubber=tn(128,384),edgeShade=rubber.createLinearGradient(0,0,128,0);
    for(const [at,c] of [[0,'#0c1017'],[.12,'#282d37'],[.6,'#343947'],[.92,'#252d39'],[1,'#0c1018']])
      edgeShade.addColorStop(at,c);
    rubber.fillStyle=edgeShade;rubber.fillRect(0,0,128,384);
    for(let y=0;y<384;y+=3){
      rubber.fillStyle='#05071265';rubber.fillRect(0,y,128,1);
      rubber.fillStyle='#e9e9ff18';rubber.fillRect(0,y+1,128,1);
    }
    for(let y=0;y<384;y+=96){
      rubber.fillStyle='#111322';rubber.fillRect(0,y,128,2);
      rubber.fillStyle='#778196';rubber.fillRect(0,y+2,128,1);
      for(const x of [9,119]){
        rubber.fillStyle='#edb54f';rubber.fillRect(x-2,y+7,4,19);
        rubber.fillStyle='#c7cdde';rubber.fillRect(x-2,y+30,4,6);
      }
    }
    const belt=texture(rubber);belt.wrapT=1000;
    let display;
    for(const x of [-2.81,-3.97]){
      contact(x,10.22,1.39,3.16);
      box(steel,iron,x,.131,10.22,.91,.221,2.19,.06);
      box(hard,edge,x,.248,10.22,.678,.025,1.827);
      if(x===-2.81){
        const deck=panel(room,x,.278,10.22,.65,1.825,new T.MeshStandardMaterial({map:belt,roughness:.85}));
        deck.rotation.x=-half;deck.receiveShadow=true;
      }else box(hard,0x171b26,x,.267,10.22,.65,.022,1.825);
      for(const s of [-1,1]){
        for(const z of [9.32,11.12])box(hard,iron,x+s*.357,.018,z,.114,.036,.16,.009);
        rod(steel,edge,[x+s*.4,.215,9.92],[x+s*.4,1.13,9.48],.044);
        box(steel,navy,x+.405*s,1.116,9.79,.075,.085,.72,.034);
        box(hard,bright,x+.341*s,.237,10.22,.028,.021,1.98);
      }
      const tilt=-.17,screenY=.067,screenZ=(.147/2+.0015+screenY*sin(tilt))/cos(tilt);
      box(hard,navy,x,1.167,9.506,.914,.423,.147,.044,0,tilt);
      const lcd=tn(320,64);
      lcd.fillStyle='#101722';lcd.fillRect(0,0,320,64);
      lcd.font='bold 38px Onest, Arial';lcd.textAlign='center';lcd.textBaseline='middle';
      lcd.fillStyle='#ffcb6e';lcd.fillText('00:00     0.0',160,34,296);
      const screen=texture(lcd);
      panel(room,x,1.167+screenY,9.506+screenZ,.617,.13,new T.MeshBasicMaterial({map:screen})).rotation.x=tilt;
      if(x===-2.81)display=screen;
      box(hard,0xce4527,x,1.066,9.616,.163,.05,.061,.006);
    }
    // Three panels on a common plane. One clipped reflected view keeps the
    // rack, Pavel and Iskra aligned even at grazing angles.
    const planeX=-4.745,cz=3.12;
    const target=new T.WebGLRenderTarget(1,1);
    const eye=new T.PerspectiveCamera(),look=new T.Vector3();
    const frustum=new T.Frustum(),view=new T.Matrix4();
    const bounds={min:new T.Vector3(planeX-.01,.37,cz-2.11),max:new T.Vector3(planeX+.01,2.75,cz+2.11)};
    const mirror=panel(room,planeX,1.56,cz,4.22,2.38,new T.ShaderMaterial({
      uniforms:{sheet:{value:target.texture}},
      vertexShader:`varying vec4 clip;
        varying vec2 uv0;
        void main(){uv0=uv;clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}`,
      fragmentShader:`varying vec4 clip;
        varying vec2 uv0;
        uniform sampler2D sheet;
        void main(){
          vec2 st=.5+.5*clip.xy/clip.w;
          vec3 c=texture2D(sheet,vec2(1.-st.x,st.y)).rgb;
          float edge=smoothstep(.0,.08,min(min(uv0.x,1.-uv0.x),min(uv0.y,1.-uv0.y)));
          gl_FragColor=vec4(c*vec3(.69,.78,.85)*(.8+.2*edge)+vec3(.014,.02,.033),1.);
          #include <colorspace_fragment>
        }`
    }),half);
    for(let i=0;i<4;i++)box(steel,edge,planeX+.008,1.56,cz-2.11+i*4.22/3,.033,2.41,.016);
    for(const y of [.338,2.79]){
      box(steel,iron,planeX-.085,y,cz,.251,.064,4.32,.014);
      box(glow,beam,planeX+.043,y,cz,.009,.012,4.19);
    }
    room.userData.reflect=(renderer,scene,camera)=>{
      // Cull the entire mirror plane before paying for a second render of the gym.
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      if(!frustum.intersectsBox(bounds)){mirror.visible=false;return}
      camera.getWorldDirection(look);
      const c=camera.position;
      const {width:w,height:h}=renderer.domElement;
      const k=min(.66,768/max(w,h));
      target.setSize(max(1,Math.round(w*k)),max(1,Math.round(h*k)));
      eye.position.set(2*planeX-c.x,c.y,c.z);
      look.x=-look.x;eye.lookAt(look.add(eye.position));eye.updateMatrixWorld();
      eye.projectionMatrix.copy(camera.projectionMatrix);
      const m=eye.matrixWorld.elements,proj=eye.projectionMatrix.elements;
      const dist=m[12]-planeX-.012;
      const f=2/(abs(m[0])/proj[0]+abs(m[4])/proj[5]-m[8]+dist*(1+proj[10])/proj[14]);
      proj[2]=m[0]*f;proj[6]=m[4]*f;proj[10]=m[8]*f+1;proj[14]=dist*f;
      // Mirror coordinates are reversed along X. Only rasterize the part
      // visible on screen. Keep a two-texel border for bilinear filtering.
      const W=target.width,H=target.height,mv=view.elements;
      let left=1,right=0,bottom=1,top=0;
      for(const y of [.37,2.75])for(const z of [cz-2.11,cz+2.11]){
        const d=mv[3]*planeX+mv[7]*y+mv[11]*z+mv[15];
        // A corner behind the eye makes the projected extent unbounded.
        if(d<=0){left=bottom=0;right=top=1;break}
        const x=.5-.5*(mv[0]*planeX+mv[4]*y+mv[8]*z+mv[12])/d;
        const v=.5+.5*(mv[1]*planeX+mv[5]*y+mv[9]*z+mv[13])/d;
        left=min(left,x);right=max(right,x);bottom=min(bottom,v);top=max(top,v);
      }
      const x0=max(0,Math.floor(left*W)-2),x1=min(W,Math.ceil(right*W)+2);
      const y0=max(0,Math.floor(bottom*H)-2),y1=min(H,Math.ceil(top*H)+2);
      const width=x1-x0,height=y1-y0;
      if(width<=0||height<=0){mirror.visible=false;return}
      target.scissor.set(x0,y0,width,height);target.scissorTest=true;
      // Crop the frustum too, so off-screen objects can be culled before
      // drawing. Remap only X and Y, leaving the oblique near plane intact.
      target.viewport.copy(target.scissor);
      proj[0]*=W/width;proj[8]=1+((proj[8]-1)*W+2*x0)/width;
      proj[5]*=H/height;proj[9]=1+((proj[9]-1)*H+2*y0)/height;
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      mirror.visible=false;
      renderer.setRenderTarget(target);renderer.render(scene,eye);renderer.setRenderTarget(null);
      mirror.visible=true;
    };
    room.userData.rest=()=>target.setSize(1,1);
    // Opposite the mirror, a suspended training clock and climbing bands.
    const dial=tn(512,512);
    dial.fillStyle='#141d2a';dial.beginPath();dial.arc(256,256,254,0,PI*2);dial.fill();
    dial.translate(256,256);
    for(let i=0;i<60;i++){
      dial.rotate(PI/30);dial.fillStyle=i%5?'#b9c9de':'#ffce69';
      dial.fillRect(-3,-232,6,i%5?11:25);
    }
    dial.fillStyle='#fafaff';dial.font='600 54px Onest, Arial';dial.textAlign='center';dial.textBaseline='middle';
    for(let i=1;i<=12;i++)dial.fillText(i,172*sin(i*PI/6),-172*cos(i*PI/6));
    cyl(steel,iron,4.87,2.02,3.33,.19,.18,24,0,half);
    cyl(steel,edge,4.73,2.02,3.33,.632,.149,64,0,half);
    panel(room,4.65,2.02,3.33,1.22,1.22,new T.MeshBasicMaterial({map:texture(dial),alphaTest:.5}),-half);
    const hands=[.29,.43,.509].map((len,i)=>{
      const geo=new T.BoxGeometry(.012,i===2?.012:.035,len);
      geo.translate(0,0,len/2);
      const hand=new T.Mesh(geo,new T.MeshBasicMaterial({color:i===2?bright:0xf9eedf}));
      hand.position.set(4.626-.019*i,2.02,3.33);room.add(hand);return hand;
    });
    let second=-1;
    room.userData.clock=()=>{
      const now=new Date(),s=now.getSeconds();
      if(second===s)return;
      second=s;const minutes=now.getMinutes()+s/60;
      const a=[(now.getHours()+minutes/60)/12,minutes/60,s/60];
      hands.forEach((hand,i)=>hand.rotation.x=a[i]*2*PI-half);
    };
    cyl(glow,bright,4.616,2.02,3.33,.045,.1,16,0,half);
    for(const z of [1.92,4.74]){
      box(steel,iron,4.65,2.78,z,.59,.077,.079,.014);
      for(const sign of [-1,1]){
        const end=[4.44,1.42+.13*sign,z+sign*.16];
        rod(hard,sign>0?bright:iron,[4.44,2.8,z],end,.022);
        put(steel,edge,new T.TorusGeometry(.09,.014,7,18),end[0],end[1]-.073,end[2],half);
      }
    }
    flush(room,false);
    let digits='';
    room.userData.belt=(d,speed)=>{
      belt.offset.y=(d/1.825)%1;
      const info=Math.floor(d)+' м　'+speed+' км/ч';
      if(digits!==info){
        const c=display.image.getContext('2d');c.fillStyle='#101722';c.fillRect(0,0,320,64);
        c.fillStyle='#ffcb6e';c.fillText(info,160,34,296);display.needsUpdate=true;digits=info;
      }
    };
    return room;
  }

// A central lane connects all stations. F uses the same sliding collisions as free movement.
  function controller(root,touch,calm,onAction,sound=()=>{}){
    const hud=document.createElement('div');
    hud.id='gymWalk';hud.hidden=true;
    hud.innerHTML=`<div id="gymWalkPad"><i></i></div>
      <button id="gymWalkUse"></button><button id="gymWalkGo"><i></i><span></span></button>
      <div id="gymWalkHelp"></div>
      <button id="gymTempo" hidden>
        <svg width="24" height="22" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M0 11h6l4-9 5 16 4-10 2 3h5"/>
        </svg><span></span>
      </button>
      <section id="gymSplits" hidden aria-label="Темп Павла">
        <strong></strong><div class="paceBars"><i></i><i></i><i></i><i></i></div>
        <span role="status"></span><small></small>
      </section>
      <div id="gymWalkPace" hidden><button aria-label="Замедлиться">−</button><span></span><button aria-label="Ускориться">+</button></div>`;
    root.querySelector('#gymBoard').append(hud);
    const q=s=>hud.querySelector(s),pad=q('#gymWalkPad'),use=q('#gymWalkUse'),go=q('#gymWalkGo'),
      help=q('#gymWalkHelp'),pace=q('#gymWalkPace'),heading=root.querySelector('#gymHeading');
    const arrow=go.querySelector('i'),destination=go.querySelector('span'),readout=pace.children[1];
    const tempo=q('#gymTempo'),splits=q('#gymSplits'),bars=splits.querySelectorAll('i');
    const coach=splits.querySelector('span'),stats=splits.querySelector('small');
    const stops=Object.entries(stations);
    const label=(node,text)=>{if(node.textContent!==text)node.textContent=text};
    const hide=(node,hidden)=>{if(node.hidden!==hidden)node.hidden=hidden};
    const held=new Set(),p={x:0,z:10.27,face:PI,doors:0,yaw:0,pitch:.265,speed:0,belt:0,running:false};
    const hint=key=>touch?'':' · '+key;
    let ax=0,ay=0,stick=null,drag=null,active=false,auto=false,goal='',near='',city=false;
    let speed=6,runTime=0,distance=0,age=0,report="",turnTo=null;
    // Intervals do not advance the workout or touch the wallet.
    const recordKey='iskra.gym.tempo.1';
    let toBelt=false,race=null,bestScore=0,pending=false;
    // Another tab can finish a run while we walk or hold a split.
    function syncBest(score=0){
      let stored;
      try{
        const n=Number(localStorage.getItem(recordKey));
        stored=Number.isInteger(n)&&n>0&&n<=100?n:0;
        bestScore=max(bestScore,stored);
      }catch{}
      const record=score>bestScore;
      if(record){bestScore=score;pending=true}
      // Never overwrite an unseen record. Retry on the next start or finish.
      if(pending&&stored!==undefined)try{
        if(bestScore>stored)localStorage.setItem(recordKey,String(bestScore));
        pending=false;
      }catch{}
      return record;
    }
    pad.hidden=!touch;
    const layout=matchMedia('(orientation: landscape)');
    function clearGesture(){
      stick=drag=null;ax=ay=0;pad.firstChild.style.transform='';
    }
    function reset(){
      held.clear();turnTo=null;toBelt=auto=false;clearGesture();
    }
    function enable(value){
      if(value)layout.addEventListener('change',clearGesture);
      else layout.removeEventListener('change',clearGesture);
      active=value;hud.hidden=!value;reset();
      if(!value){p.speed=0;p.running=false;race=null}
    }
    function start(next,moscow,first=false){
      enable(true);city=moscow;age=0;goal=next;report='';
      if(first)Object.assign(p,{x:0,z:10.27,face:PI,yaw:0,pitch:.26});
      heading.textContent=next?stations[next][2]:'Свободная тренировка';
      update(0);
    }
    function travel(){
      if(!active||p.running)return;
      if(auto){reset();return}
      if(!goal)return;
      if(near===goal){interact();return}
      reset();auto=true;
    }
    function launchTempo(){
      if(!active||auto||race&&!race.done)return;
      if(!p.running&&near!=='runner'){
        if(p.z<8.83)return;
        reset();toBelt=auto=true;return;
      }
      reset();p.running=true;p.belt=runTime=distance=0;speed=6;
      syncBest();
      const plans=[[8,11,7,10],[9,7,10,13],[8,10,13,9]];
      race={targets:plans[Math.floor(Math.random()*plans.length)],index:0,elapsed:0,
        started:false,matched:0,score:0,done:false};
      for(const b of bars){b.className='';b.style.setProperty('--fill','0%')}
      sound('click');update(0);
    }
    // Each leg has a settling window and a timed hold. Integrate only the
    // part of this frame inside the hold, even on a slow device.
    const settle=1.6,hold=2.4,duration=settle+hold;
    function interval(dt){
      const r=race;
      // Speed changes and starts refresh labels via update(0). While a
      // reduced-motion split waits for a match, its display stays fixed.
      if(r.done||dt>0&&(!r.started||speed!==r.targets[r.index]&&calm()))return;
      if(r.started){
        const prev=r.elapsed,aligned=speed===r.targets[r.index];
        r.elapsed=min(duration,prev+dt);
        if(aligned)r.matched+=max(0,r.elapsed-max(prev,settle));
        const bar=bars[r.index];
        bar.style.setProperty('--fill',Math.floor(100*r.elapsed/duration)+'%');
        if(aligned!==bar.classList.contains('paceHit'))bar.classList.toggle('paceHit',aligned);
        if(r.elapsed>=duration){
          const earned=Math.round(25*r.matched/hold);
          r.score+=earned;bar.className=earned===25?'paceHit':earned?'':'paceMiss';
          r.elapsed=r.matched=0;
          if(++r.index===r.targets.length){
            r.done=true;
            const record=syncBest(r.score);
            const note=pending?'Рекорд до перезагрузки':record?'Новый рекорд':'Рекорд · '+bestScore;
            label(heading,'Темп Павла');
            label(splits.firstElementChild,r.score+' / 100');
            label(coach,r.score===100?'Павел · Шаг в шаг!':r.score>=70?'Павел · Отличный финиш!':'Павел · Давай ещё круг!');
            label(stats,note);sound(r.score>=70?'gold':'click');
            return;
          }
          sound('click');
        }
      }
      const target=r.targets[r.index],delta=target-speed,next=r.targets[r.index+1];
      label(heading,'Темп Павла · '+(r.index+1)+'/4');
      label(splits.firstElementChild,'Цель · '+target+' км/ч');
      label(coach,delta?(delta>0?'↑ Прибавь ':'↓ Сбавь ')+abs(delta)+' км/ч':'В темпе · держи!');
      label(stats,r.started?
        (r.score+Math.round(25*r.matched/hold))+' / 100　'+(next?'Дальше · '+next+' км/ч':'Финиш'):
        (touch?'Нажми +, чтобы начать':'W / S · меняй скорость')+
        (pending?'　До перезагрузки · '+bestScore:bestScore?'　Рекорд · '+bestScore:''));
    }
    function interact(){
      if(!active)return;
      if(p.running){
        p.running=false;p.speed=0;heading.textContent=goal?stations[goal][2]:'Свободная тренировка';age=0;
        report=race?(race.done?'Темп Павла · '+race.score+' / 100':''):'Пробежка · '+Math.floor(distance)+' м за '+Math.max(1,Math.round(runTime))+' с';
        race=null;
        reset();update(0);return;
      }
      if(near==='runner'){
        reset();p.running=true;p.belt=runTime=distance=0;speed=6;update(0);return;
      }
      if(near)onAction(near);
    }
    function key(code,pressed){
      if(!active)return;
      if(!pressed){held.delete(code);return}
      if(code==='KeyR')launchTempo();
      else if(code==='KeyF')travel();
      else if(['KeyE','Enter','NumpadEnter','Space'].includes(code))interact();
      else if(p.running){
        if(race?.done)return;
        const delta=['ArrowUp','KeyW'].includes(code)?1:['ArrowDown','KeyS'].includes(code)?-1:0;
        if(!delta)return;
        speed=clamp(speed+delta,3,16);
        if(race)race.started=true;
        update(0);
      }else if(/^(Key[WASD]|Arrow)/.test(code)){auto=toBelt=false;turnTo=null;held.add(code)}
    }
    // Allow for the muzzle in front of the pivot at the closed lift doors.
    const liftLimit=11.88;
    function valid(x,z){
      if(z>=12.36||(z>=liftLimit&&abs(x)<1.72))return false;
      return abs(x)<4.4&&z>-2.73&&!walls.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
    }
    // The shortcut can be used from a running treadmill or an exercise.
    // Keep the walker's actual position and the workout intact on cancel.
    function liftPose(doors,step){
      return {...p,x:0,z:11.05+2.68*step,yaw:PI,face:0,pitch:.21,
        doors,running:false,speed:step>0&&step<1?1:0};
    }
    function update(dt){
      age+=dt;
      const run=p.running,target=toBelt?'runner':goal;
      if(race)interval(dt);
      const done=!!race?.done;
      hide(pad,!touch||run);hide(pace,!run||done);hide(go,run||!target);
      hide(splits,!race);hide(tempo,auto||!!race&&!done||!run&&p.z<8.83);
      if(!tempo.hidden)label(tempo.lastElementChild,(done?'Ещё круг':'Темп Павла')+hint('R'));
      if(root.dataset.running!==String(run))root.dataset.running=String(run);
      if(run){
        if(!done){runTime+=dt;distance+=speed*dt/3.6}
        p.belt=distance;p.speed=done?0:speed/16;
        if(!race)label(heading,'Дорожка · '+Math.floor(runTime)+' с');
        label(readout,speed+' км/ч　'+Math.floor(distance)+' м');
        hide(use,false);label(use,'Сойти с дорожки'+hint('E'));
        label(help,touch||race?'':'W / S · Скорость');
        return;
      }
      const has=k=>Number(held.has(k));
      const turn=has('ArrowRight')-has('ArrowLeft');
      p.yaw+=turn*dt*2.35;
      let u=has('KeyD')-has('KeyA')+ax,v=has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown')+ay;
      let x=u*cos(p.yaw)+v*sin(p.yaw),z=u*sin(p.yaw)-v*cos(p.yaw);
      const dest=stations[target];
      if(auto&&dest){
        // Leave the equipment bay, move along the aisle, then approach from the aisle.
        // Exit the gaps behind the cooler and the left rack before crossing the aisle.
        const rear=p.z<=-1.04,rack=p.x<=-4.25&&p.z>4.36&&p.z<5.78;
        const aimZ=p.z>=liftLimit?11.72:rear?-.84:rack?5.98:dest[1];
        const lateral=abs(p.z-aimZ)>.066;
        let aimX=p.z>=liftLimit?p.x:lateral?(p.x<0?-.92:.92):dest[0];
        if(rear||rack)aimX=rear&&p.x<-2.64?-2.77:p.x;
        const centre=abs(p.x-aimX)>.09;
        x=centre?aimX-p.x:0;z=centre?0:aimZ-p.z;
        if(!centre&&!lateral){auto=false;x=z=0}
        const d=atan2(dest[0]-p.x,p.z-dest[1])-p.yaw;
        if(hypot(p.x-dest[0],p.z-dest[1])>1.3)p.yaw+=atan2(sin(d),cos(d))*(calm()?1:1-exp(-5*dt));
        p.pitch=.24;
      }
      const step=3.67*dt,scale=auto?min(1,step/max(.001,hypot(x,z))):step/max(1,hypot(x,z));
      const ox=p.x,oz=p.z;
      if(valid(p.x+x*scale,p.z))p.x+=x*scale;
      if(valid(p.x,p.z+z*scale))p.z+=z*scale;
      const dx=p.x-ox,dz=p.z-oz;
      if(abs(dx)+abs(dz)>.0001){
        const d=atan2(dx,dz)-p.face;
        p.face+=atan2(sin(d),cos(d))*(1-exp(-16*dt));
      }else if(dt&&auto)auto=toBelt=false;
      p.speed+=(min(1,hypot(dx,dz)/max(.001,step))-p.speed)*(1-exp(-13*dt));
      near='';let best=1.52;
      for(const [id,[x,z]] of stops){
        if(!city&&id==='pool')continue;
        const d=hypot(x-p.x,z-p.z);
        if(d<best){best=d;near=id}
      }
      if(auto&&near===target&&best<.58){
        auto=false;
        if(toBelt){
          root.dataset.station=near;launchTempo();return;
        }
        turnTo={water:-.29,curl:.34,bag:1.99,press:half,squat:-half,split:-half,sauna:-half}[goal]??p.yaw;
      }
      if(turnTo!==null){
        const d=turnTo-p.yaw,a=atan2(sin(d),cos(d));
        p.yaw+=calm()?a:clamp(a,-4*dt,4*dt);
        p.face=PI-p.yaw;
        if(abs(a)<.005||calm())turnTo=null;
      }
      if(auto)near='';
      hide(use,!near);
      if(near){
        const title=near==='bag'&&goal&&goal!=='bag'?'Сумка собрана':near==='water'&&goal!=='water'?(goal==='bag'?'Сначала собери сумку':'Шейк готов'):
          stations[near][2]+hint('E');
        label(use,title);
      }
      if(dest){
        arrow.style.transform='rotate('+(atan2(dest[0]-p.x,p.z-dest[1])-p.yaw)+'rad)';
        label(destination,(auto?'Остановиться':goal===near?'Начать':'К цели')+hint('F'));
      }
      label(help,age>8?'':report||(touch?'Стик · шаг　Взмах · обзор':'WASD · Идти　Мышь · Обзор'));
      if(root.dataset.station!==near)root.dataset.station=near;
    }
    const slide=e=>{
      if(stick!==e.pointerId)return;
      const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      const d=max(36,hypot(x,y));ax=x/d;ay=-y/d;
      pad.firstChild.style.transform='translate('+36*ax+'px,'+-36*ay+'px)';
    };
    pad.onpointerdown=e=>{
      if(stick!==null)return;
      turnTo=null;auto=toBelt=false;stick=e.pointerId;pad.setPointerCapture(stick);slide(e);
    };
    pad.onpointermove=slide;
    pad.onlostpointercapture=e=>{if(stick===e.pointerId){stick=null;ax=ay=0;pad.firstChild.style.transform=''}};
    hud.onpointerdown=e=>{
      if(e.target.closest('button,#gymWalkPad')||drag||p.running)return;
      turnTo=null;auto=toBelt=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY};hud.setPointerCapture(e.pointerId);
    };
    hud.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      p.yaw+=(e.clientX-drag.x)*4.7/max(340,hud.clientWidth);
      p.pitch=clamp(p.pitch+(e.clientY-drag.y)*1.6/hud.clientHeight,-.36,.74);
      drag.x=e.clientX;drag.y=e.clientY;
    };
    hud.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
    // While one thumb steers, browsers omit the click for another finger.
    // A release outside the original button cancels the tap.
    hud.onpointerup=e=>{
      if(!active||e.pointerType!=='touch'||e.isPrimary)return;
      const button=e.target.closest('button');
      if(button?.contains(document.elementFromPoint(e.clientX,e.clientY)))button.click();
    };
    pace.firstChild.onclick=()=>key('KeyS',true);
    pace.lastChild.onclick=()=>key('KeyW',true);
    use.onclick=interact;go.onclick=travel;tempo.onclick=launchTempo;
    return {start,enable,update,reset,key,p,liftPose};
  }
  return {build,controller};
})();
