window.iskraFloorView = function(canvas, kit, files, repaint) {
  const T=kit.T;
  // Cabin and rooms share one drawing buffer, including after a rotation.
  let eco=false;
  try{eco=localStorage.getItem('iskra.visual.1')==='0'}catch{}
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  // The key light bakes one depth map per room. Staff and the removable
  // tray have separate contact shadows and never leave prints behind.
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.type=1;
  // One WebGL context, one actor and at most one room besides the cabin.
  // Leave the room intact until a different floor is actually requested.
  const logo=new Image();
  logo.src=files.logo;
  // The walker's "removed" event frees its GPU buffers. Transfer its
  // parent within this renderer and detach the rig only at the end.
  const hero=kit.walker(),passenger=new T.Group();
  passenger.add(hero);
  // The three neighbouring floors use the same streets, window atlas
  // and traffic loop. Only the height of the observer changes.
  const skyline=new T.Group(),traffic=window.iskraDistrict(T,skyline,5);
  function level(n){return 3.2*(5-Math.max(1,Math.min(8,n)))}
  const inlay=window.iskraCabin?.finish(T);
  const room=layer(),lift=layer();
  let active=room;
  function disposeTree(root){
    const resources=new Set();
    root.traverse(o=>{
      if(o.isLight)o.shadow?.dispose();
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)resources.add(o.geometry);
      for(const m of [o.material].flat())if(m&&m!==inlay){
        resources.add(m);
        if(m.map)resources.add(m.map);
      }
    });
    resources.forEach(o=>o.dispose());
  }
  function layer(){
  const camera=new T.PerspectiveCamera(64,1,.035,180);
  let dispenser,doorPose,horns,booth;
  let board, meal, kiosks, cabin, cup, marquee;
  let scene, callbacks=[], disposed=false, version=0, colleague=null;
  let current=null,building=null,promise=null,needShadow=true;
  // Orbit the same rig as the main office. A shorter horizontal boom rises
  // over furniture, so turning at a wall never puts the lens in Iskra's head.
  const pivot=.63;
  const foot=new T.Vector3();
  let contact,feet,neck,limits,defaultFov,boom=0,previous=-1;
  // At a stop, frame the interaction over one shoulder; the player keeps
  // facing the counter. Mirrored angles keep the tills and monitors clear.
  const staffed=new Set(['mira','asya','lev','rita','anton','vera','drinkit','till','salad']);
  const shots={
    drinkit:.67,tennis:-.51,tray:.51,fork:-.54,salad:.26,soup:-.58,pasta:.56,
    cakes:-.55,till:.48,table:-.54,mira:-.62,lev:.62,asya:.68,studio:-.6,
    rita:-.62,anton:.62,vera:.23,museum:-.26,splitGame:-.32,pulseGame:-.32
  };
  function fit(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    const pixels=eco?(navigator.maxTouchPoints?650000:1380000):1760000;
    const ratio=Math.min(eco?.88:1.7,devicePixelRatio,Math.sqrt(pixels/(w*h)),4096/Math.max(w,h));
    if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
      renderer.setDrawingBufferSize(w,h,ratio);
    camera.aspect=w/h;
    defaultFov=Math.min(74,Math.max(54,65-13*(camera.aspect-1)));
    camera.fov=defaultFov;
    camera.updateProjectionMatrix();
    previous=-1;
  }
  // [left,right,back,front,height]. Include the overhangs of display cases
  // and lights above the island, not just the footprint used by pathfinding.
  const barriers={
    3:[
      [-12,12,19.55,24,4],[-12,12,-24,-19.45,4],
      [-12,-8.4,-20,-2,4],[8.4,12,-20,-2,4],
      [-12,-3.66,-2.36,20,4],[3.68,12,-2.36,20,4],
      [1.32,4,5.48,14.48,2.78],[-4,-2.48,2.77,5.44,1.04],
      [-4,-2.6,6,16.3,1.28],[-4.2,4.2,-15.27,-6.76,2.92],
      [7.03,9,-18.5,-3,1.23],[-9,-7.03,-18.5,-3,1.23]
    ],
    4:[
      [-10,10,8.35,12,4],[-10,10,-23,-19,4],
      [-12,-7.95,-20,9,4],[7.95,12,-20,9,4],...window.iskraFloors.walls,
      // Allow the near plane to pass the light strips inside the doorway.
      [1.84,2.04,-9.23,-8.81,4],[4,4.2,-9.23,-8.81,4],
      [-7,-2.92,.74,3.24,1.92],[2.92,7,.74,3.24,1.92],
      [-8,-2.82,-7.23,-3.79,2.7],[-.38,.38,-6.04,-5.36,1.8],
      [4.51,6.17,-8.4,-7.15,2.3]
    ]
  };
  function follow(p,t){
    const portrait=camera.aspect<.93,weight=p.focus||0;
    const talking=p.speaking;
    // Let the player see the landing beyond the horns. Weight vanishes
    // before regular camera input takes over again.
    const impact=p.tumble&&!p.tumble.still?Math.sin(Math.PI*p.tumble.age/1.2)**2:0;
    const orbit=(shots[p.shot]||0)*weight+.61*impact;
    // Keep Iskra's horns in the foreground during a conversation. The
    // reverse angle at Mira's desk avoids the monitor between her and us.
    const over=orbit*(portrait?.42:.74);
    const azimuth=p.yaw-(talking?over:orbit*Math.min(1,camera.aspect/.86));
    const dx=-Math.sin(azimuth),dz=Math.cos(azimuth);
    const conversation=staffed.has(p.shot);
    const radius=talking?1.98:(portrait?3.18:3.30)-(conversation ? .60 : .25)*weight;
    const angle=talking ? .484 : Math.max(.22,Math.min(1.08,.355-p.pitch+.19*impact+(portrait ? .07 : 0)));
    camera.fov=talking?(portrait?59:43):defaultFov;
    let distance=radius*Math.cos(angle);
    // Intersect the horizontal ray with the room. Keep clearance for the
    // near plane and allow low obstacles only when the line of sight clears.
    for(const [x0,x1,z0,z1,height] of limits){
      const a=(x0-p.x)/(dx||1e-8),b=(x1-p.x)/(dx||1e-8);
      const c=(z0-p.z)/(dz||1e-8),d=(z1-p.z)/(dz||1e-8);
      const enter=Math.max(0,Math.min(a,b),Math.min(c,d));
      if(enter>distance+.11||Math.min(Math.max(a,b),Math.max(c,d))<enter)continue;
      const clearance=height+.12-pivot;
      const above=clearance<2.48?radius*enter/Math.hypot(clearance,enter):0;
      distance=Math.min(distance,Math.max(.08,enter-.13,above));
    }
    const dt=t-previous;
    boom=previous<0||dt<=0||dt>.45?distance:Math.min(distance,boom+(distance-boom)*(1-Math.exp(-dt*9)));
    previous=t;
    const cx=p.x+dx*boom,cz=p.z+dz*boom;
    let rise=Math.min(2.5,Math.sqrt(radius*radius-boom*boom));
    // When the boom retracts at a jamb, ease the lens under the lounge
    // lintel. Use the camera position so backing out works as well.
    if(limits===barriers[4]&&rise>1.91){
      const d=Math.max(0,Math.abs(cz+9.02)-.42,Math.abs(cx-3.02)-1.38);
      if(d<1)rise=Math.min(rise,1.91+.59*d*d*(3-2*d));
    }
    camera.position.set(cx,pivot+rise,cz);
    // Leave room under the hooves for the controls, and above for the route.
    const lead=(talking ? (portrait ? .18 : .265) : (portrait ? .049 : .117))*Math.min(1,boom/1.65);
    camera.rotation.set(lead-Math.atan2(rise,boom),-azimuth,0,'YXZ');
    // Keep both the actor and the object of attention in the portrait crop.
    const framing=talking ? (portrait ? over*.54 : over>0 ? -.029 : -.315) : orbit*(portrait ? .186 : .151);
    const shift=portrait&&booth?.source&&p.shot==='photoWing'?.118*weight:0;
    const slide=(framing-shift)*Math.min(1,boom/1.8);
    camera.setViewOffset(canvas.width,canvas.height,canvas.width*slide,0,canvas.width,canvas.height);
    placeActor(p,t);
  }
  function placeActor(p,t){
    hero.position.set(p.x,.018,p.z);
    hero.rotation.y=p.angle??(Math.PI-(p.facing??p.yaw));
    contact.position.set(p.x-.09,.025,p.z-.11);
    contact.rotation.y=hero.rotation.y;
    kit.poseWalker(hero,t,p.stride||0,p.skin||0);
    if(p.tumble){
      const thrust=Math.sin(Math.PI*Math.min(1,p.tumble.age/.33));
      hero.userData.torso.rotation.x+=.17*thrust;
      hero.userData.head.rotation.x+=.48*thrust;
      hero.position.x+=thrust*p.tumble.dx;
      hero.position.z+=thrust*p.tumble.dz;
    }
    // Project the scarf and each moving hoof separately. All five stamps
    // reuse the stationary contacts' texture, without another shadow pass.
    const heading=hero.rotation.y;
    neck.position.set(p.x+.37*Math.sin(heading)-.18,.024,p.z+.37*Math.cos(heading)-.22);
    for(let i=0;i<feet.length;i++){
      hero.userData.legs[i].joints[3].localToWorld(foot.set(0,-.172,.052));
      const scale=Math.max(.34,1.12-4*Math.max(0,foot.y));
      feet[i].position.set(foot.x,.022,foot.z);
      feet[i].rotation.y=heading;
      feet[i].scale.set(.24*scale,.30*scale,1);
    }
    meal?.follow(p.x,p.z,heading,.54*hero.userData.torso.position.y);
  }
  function release(){
    version++;
    dispenser?.dispose();dispenser=doorPose=horns=booth=marquee=null;
    if(!scene)return;
    // Rig materials are shared with the main campaign renderer.
    scene.remove(passenger,skyline);
    disposeTree(scene);
    scene=null;callbacks=[];colleague=null;
  }
  function illuminate(floor){
    scene.background=new T.Color(0x15213c);
    scene.fog=new T.Fog(0x796e77,12,56);
    scene.add(new T.HemisphereLight(0xd5e4ff,0xe4b899,1.09));
    const key=new T.DirectionalLight(0xffebcc,1.84);
    key.position.set(3.6,16,4.4);
    key.shadow.camera.up.set(0,0,-1);
    key.castShadow=true;
    const depth=22;
    const size=eco||canvas.clientWidth<700?1024:2048;
    key.shadow.mapSize.set(floor===3?size/2:size,size);
    Object.assign(key.shadow.camera,{left:-10,right:10,bottom:-depth,top:depth,near:.1,far:42});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias=-.00022;
    key.shadow.normalBias=.012;
    scene.add(key);
    const rim=new T.DirectionalLight(0xa2c6ff,1.15);
    rim.position.set(-7,4,-3);scene.add(rim);
    function light(x,y,z,color,intensity,radius){
      const o=new T.PointLight(color,intensity,radius);
      o.position.set(x,y,z);scene.add(o);
    }
    if(floor===3){
      light(1.67,2.88,9.76,0xffdeba,11,6);
      light(-2,3.6,-7.5,0xffd095,13,9);
      light(1,3.5,-14,0xffddaa,11,9);
    }else{
      light(0,3,-4.5,0xa8d4ff,13,8);
      light(-4,3.6,1,0xffcf87,10,7);
      light(4,3.6,1,0xffdfaa,11,7);
    }
  }
  // A folded message on the coffee table. It climbs, banks and glides across the lounge.
  let note=null;
  function paperPlane(side){
    const geometry=new T.BufferGeometry(),positions=[],colors=[];
    const fold=(a,b,c,hue)=>{
      positions.push(...a,...b,...c);
      const color=new T.Color(hue);
      for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
    };
    const nose=[.36,0,0],tail=[-.16,-.082,0];
    for(const s of [-1,1]){
      const root=[-.14,.03,s*.026],tip=[-.25,.084,s*.259];
      fold(nose,tail,root,0xd78d1b);
      fold(nose,root,tip,s<0?0xffbe24:0xffe491);
      fold(nose,tip,[-.235,.129,s*.247],0xffffff);
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const obj=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
    // Rest both ends of the keel on the round tabletop until launch.
    const pitch=Math.atan2(tail[1]-nose[1],nose[0]-tail[0]);
    const height=.5015-nose[0]*Math.sin(pitch);
    scene.add(obj);note={obj,side,pitch,height};
    restPlane();
  }
  function restPlane(){
    const {obj,side,pitch,height}=note;
    obj.position.set(side*5.08,height,-16.67);
    obj.rotation.set(0,side>0?Math.PI:0,pitch);
  }
  function flight(v){
    const {obj,side,pitch,height}=note;
    const u=v*v*(3-2*v),lift=Math.sin(Math.PI*v);
    obj.position.set(side*(5.08-10.16*u),height+1.78*lift,-16.67+2.35*lift);
    const bank=lift*Math.cos(Math.PI*v);
    obj.rotation.y=(side>0?Math.PI:0)+side*.64*bank;
    obj.rotation.z=pitch+.51*bank;obj.rotation.x=.46*Math.sin(2*Math.PI*v);
    const small=camera.aspect<.93;
    camera.clearViewOffset();camera.fov=small?58:45;camera.updateProjectionMatrix();
    camera.position.set(obj.position.x-side*(.83+.58*lift),1.08+lift*1.14,obj.position.z+(small?1.38:1.04)+1.2*lift);
    camera.lookAt(obj.position.x,obj.position.y-.035,obj.position.z);
  }
  function* assemble(floor){
    note=null;
    release();board=meal=kiosks=cup=null;
    const id=version, materials=new Map(), geometries=new Map(), batches=new Map();
    scene=new T.Scene();
    if(floor==='cabin'){
      scene.name='Лифт';
      cabin=window.iskraCabin(T,scene,false,inlay);
    }else{
      cabin=null;
      illuminate(floor);
    }
    function paint(c){
      if(c?.isMaterial)return c;
      if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
      return materials.get(c);
    }
    function shape(k,build,c,x,y,z,w,h,d,ry=0){
      if(!geometries.has(k))geometries.set(k,build());
      const g=geometries.get(k),m=paint(c),o=new T.Mesh(g,m);
      o.scale.set(w,h,d);o.rotation.y=ry;o.position.set(x,y,z);scene.add(o);
      const section=floor===3?(z>2?'hall':z<-10?'kitchen':'front'):'office';
      const hue=c?.isMaterial?m.uuid:'paint';
      const group=section+':'+g.uuid+':'+hue;
      if(!batches.has(group))batches.set(group,[]);
      batches.get(group).push(o);
      return o;
    }
    const box=(x,y,z,w,h,d,c,ry)=>shape('cube',()=>new T.BoxGeometry(1,1,1),c,x,y,z,w,h,d,ry);
    function rounded(x,y,z,w,h,d,c,rad=.025,ry=0){
      const r=Math.min(rad,w*.49,h*.49,d*.49);
      if(r<=0)return box(x,y,z,w,h,d,c,ry);
      return shape('rounded'+[w,h,d,r],()=>new T.RoundedBoxGeometry(w,h,d,r>.027?2:1,r),c,x,y,z,1,1,1,ry);
    }
    let shadowMap;
    function shadow(x,y,z,rx,rz,opacity=.36,rotation=0){
      if(!shadowMap){
        const c=document.createElement('canvas');c.width=c.height=128;
        const g=c.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);
        for(const [t,a] of [[0,1],[.28,.88],[.55,.48],[.8,.12],[1,0]])v.addColorStop(t,'rgba(24,16,27,'+a+')');
        g.fillStyle=v;g.fillRect(0,0,128,128);
        shadowMap=new T.CanvasTexture(c);shadowMap.colorSpace='srgb';
      }
      const id='shadow'+opacity;
      if(!materials.has(id))materials.set(id,new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity,depthWrite:false}));
      const mesh=shape('plane',()=>new T.PlaneGeometry(1,1),materials.get(id),x,y+.002,z,rx*2,rz*2,1);
      mesh.rotation.set(-Math.PI/2,rotation,0,'YXZ');
      return mesh;
    }
    const cyl=(x,y,z,rt,rb,h,c,n=16)=>{
      const r=Math.max(rt,rb,.0001);
      return shape('c'+[rt/r,rb/r,n],()=>new T.CylinderGeometry(rt/r,rb/r,1,n),c,x,y,z,r,h,r);
    };
    // Tiny serving-line bulbs, garlands and workshop pins can share a lighter mesh.
    // Keep the original round silhouettes of full-size props.
    const beadRadius=floor===3 ? .12 : floor===4 ? .066 : 0;
    const ball=(x,y,z,rx,ry,rz,c)=>Math.max(rx,ry,rz)<beadRadius
      ?shape('bead',()=>new T.SphereGeometry(1,10,6),c,x,y,z,rx,ry,rz)
      :shape('sphere',()=>new T.SphereGeometry(1,16,10),c,x,y,z,rx,ry,rz);
    // Store one GPU copy per canvas in this room, even when the wall
    // menu and the order kiosks show the same artwork. Materials stay local.
    const prints=new WeakMap();
    function plane(x,y,z,w,h,source,ry=0){
      let map=prints.get(source);
      if(!map){
        map=new T.CanvasTexture(source);map.colorSpace='srgb';map.anisotropy=4;
        prints.set(source,map);
      }
      // A flat print has no overlapping back face to sort in a separate pass.
      const m=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,alphaTest:.02,forceSinglePass:true});
      return shape('plane',()=>new T.PlaneGeometry(1,1),m,x,y,z,w,h,1,ry);
    }
    function surface(w,h,wayfinding){
      const c=document.createElement('canvas');
      const scale=wayfinding?(eco?174:252):eco?Math.min(672/w,336/h,310):Math.min(1024/w,512/h,440);
      c.width=Math.max(16,Math.round(w*scale));c.height=Math.max(16,Math.round(h*scale));
      return c.getContext('2d');
    }
    function paintLater(img,fn){
      if(img.complete&&img.naturalWidth)fn();
      else img.addEventListener('load',()=>{if(!disposed&&id===version){fn();repaint()}},{once:true});
    }
    // Full-height gold arrow tabs remain visible from the far side of the hall.
    // Vector artwork can be rasterised directly into a smaller sign map.
    function wayfinder(g,text,arrow,fg,bg){
      const H=g.canvas.height,W=g.canvas.width;
      const ink=bg==='transparent'?'#172236':bg;
      const gold=g.createLinearGradient(0,0,.24*H,H);
      gold.addColorStop(0,'#fff09a');gold.addColorStop(1,'#ffbb32');
      g.fillStyle=ink;g.fillRect(0,0,W,H);
      const left=text.startsWith(arrow),label=text.replace(arrow,'').trim();
      const x=left?.53*H:W-.53*H;
      g.fillStyle=gold;g.fillRect(x-.53*H,0,1.06*H,H);
      g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';
      g.font='bold '+Math.round(.8*H)+'px Onest, sans-serif';
      g.fillText(label,W*.5+(left?.53:-.53)*H,.51*H,W-1.38*H);
      g.save();g.translate(x,H*.5);g.scale(H,H);
      g.rotate(arrow==='↑'?0:arrow==='←'?-Math.PI/2:Math.PI/2);
      g.strokeStyle=ink;g.lineWidth=.13;g.lineJoin=g.lineCap='round';
      g.beginPath();g.moveTo(0,.28);g.lineTo(0,-.28);
      g.moveTo(-.26,-.015);g.lineTo(0,-.28);g.lineTo(.26,-.015);g.stroke();
      g.restore();
    }
    function sign(x,y,z,w,h,text,fg,bg,ry){
      const arrow=/[А-Яа-я]/.test(text)&&text.match(/[↑←→]/)?.[0];
      const g=surface(w,h,arrow),W=g.canvas.width,H=g.canvas.height;
      if(!arrow&&bg&&bg!=='transparent'){g.fillStyle=bg;g.fillRect(0,0,W,H)}
      const mesh=plane(x,y,z,w,h,g.canvas,ry);
      if(arrow)wayfinder(g,text,arrow,fg,bg);
      else if(text==='Долями'){
        paintLater(logo,()=>{
          const lw=Math.min(W*.94,H*5.28);
          g.drawImage(logo,(W-lw)/2,(H-lw/5.28)/2,lw,lw/5.28);mesh.material.map.needsUpdate=true;
        });
      }else{
        g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
        g.font='700 '+Math.round(H*.67)+'px Onest, sans-serif';
        g.fillText(text,W/2,H*.51,W*.94);
      }
      return mesh;
    }
    // One flake atlas for all the windows. Moving its texture coordinates
    // takes no per-frame canvas uploads and cannot put snow inside the room.
    let snow;
    function snowfall(){
      if(snow)return snow;
      const c=document.createElement('canvas');c.width=768;c.height=384;
      const g=c.getContext('2d');
      let seed=4129;
      const random=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let i=0;i<208;i++){
        const x=4+random()*760,y=4+random()*376,r=.55+random()**3*2.25;
        const glow=g.createRadialGradient(x,y,0,x,y,r*1.45);
        glow.addColorStop(0,'#ffffff');glow.addColorStop(.45,'#ddedffcc');glow.addColorStop(1,'#dfedff00');
        g.fillStyle=glow;g.fillRect(x-5,y-5,10,10);
      }
      const map=new T.CanvasTexture(c);
      map.wrapS=map.wrapT=1000; // RepeatWrapping
      snow=new T.MeshBasicMaterial({map,transparent:true,opacity:.76,depthWrite:false});
      callbacks.push(t=>map.offset.set(.014*t+.018*Math.sin(t*.64),t*.085));
      return snow;
    }
    // One distant skyline beyond all three banks of windows. The blocks and
    // streets are real foreground geometry, shared by every bay of this room.
    let horizon;
    function exterior(){
      if(traffic)callbacks.push(traffic);
      // Only the vertical gradient is sampled here. Buildings use geometry.
      const c=document.createElement('canvas');c.width=4;c.height=1024;
      const g=c.getContext('2d');
      const tint=g.createLinearGradient(0,0,0,c.height);
      tint.addColorStop(0,'#051534');tint.addColorStop(.51,'#334968');tint.addColorStop(.8,'#11192e');
      g.fillStyle=tint;g.fillRect(0,0,c.width,c.height);
      horizon=new T.CanvasTexture(c);
      horizon.colorSpace='srgb';horizon.wrapS=1000;horizon.repeat.x=4;
      const curtain=new T.Mesh(new T.CylinderGeometry(52,52,68,72,1,true),
        new T.MeshBasicMaterial({map:horizon,fog:false,side:1}));
      // The distant sky can skip pixels already covered by buildings and walls.
      curtain.renderOrder=2;
      curtain.scale.x=-1;curtain.rotation.y=.62;scene.add(curtain);

    }
    function sky(x,y,z,w,h,ry=0){
      const key='snow'+[w,h];
      const flurry=shape(key,()=>{
        const pane=new T.PlaneGeometry(1,1,Math.ceil(w/2),2);
        const uv=pane.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/7,uv.getY(i)*h/3.5);
        return pane;
      },snowfall(),x+.012*Math.sin(ry),y,z+.012*Math.cos(ry),w,h,1,ry);
      flurry.renderOrder=-1;
      return flurry;
    }
    // Intersect the reflected view ray with the actual glazing. Reusing the
    // skyline's lower mip levels gives a satin finish without a second camera.
    function polish(floorMesh,pane,amount,twin=false){
      const {x,y,z}=pane.position,side=Math.abs(pane.rotation.y)>1;
      floorMesh.material.onBeforeCompile=shader=>{
        shader.uniforms.skyline={value:horizon};
        shader.uniforms.glass={value:[side?x:z,side?z:x,y,amount]};
        shader.uniforms.windowSize={value:[pane.scale.x,pane.scale.y,+side,+twin]};
        const varying='varying vec3 vGround;\n';
        shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.)).xyz;');
        shader.fragmentShader=varying+`uniform sampler2D skyline;
          uniform vec4 glass, windowSize;
        `+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray = vGround - cameraPosition;
          ray.y = -ray.y;
          vec3 origin = vGround;
          if (windowSize.z < .5) { ray = ray.zyx; origin = origin.zyx; }
          float wall = windowSize.w > .5 ? sign(ray.x) * abs(glass.x) : glass.x;
          float distanceToPane = (wall - origin.x) * sign(ray.x) / max(.001, abs(ray.x));
          vec2 hit = origin.zy + ray.zy * distanceToPane - glass.yz;
          hit.x *= windowSize.z > .5 ? sign(wall) : 1.;
          vec2 uvGlass = hit / windowSize.xy + .5;
          vec2 edge = min(uvGlass, 1. - uvGlass);
          if(distanceToPane > 0. && min(edge.x, edge.y) > 0.){
            float fade = smoothstep(0.,.065,edge.x) * smoothstep(0.,.17,edge.y);
            vec3 reflected = vGround - cameraPosition;
            reflected.y = -reflected.y;
            float b = dot(vGround.xz, reflected.xz);
            float a = max(.0001,dot(reflected.xz, reflected.xz));
            float c = dot(vGround.xz, vGround.xz) - 52.*52.;
            vec3 skylineHit = vGround + reflected * ((sqrt(b*b-a*c)-b)/a);
            vec2 coords = vec2((.62-atan(skylineHit.x,skylineHit.z))*.6366198,.5+skylineHit.y/68.);
            vec3 gleam = texture2D(skyline, coords, 2.3).rgb;
            // Grazing reflections brighten along the window, fading underfoot.
            float glancing = 1. - abs(normalize(ray).y);
            outgoingLight += gleam * glass.w * fade * (.48 + glancing * glancing);
          }
          #include <opaque_fragment>
        `);
      };
    }
    // Open a full-height shaft through the wall, not just a bright decal.
    function shaft(x,y,z,w,h,d,m){
      const half=floor===4?1.23:floor===5?.972:.914;
      const height=floor===4?2.61:floor===5?2.53:2.426;
      const span=w*.5-half;
      for(const s of [-1,1])box(s*(half+span*.5),y,z,span,h,d,m);
      if(y+h*.5>height)box(0,(height+y+h*.5)/2,z,2*half,y+h*.5-height,d,m);
    }
    function compress(start) {
      for(const mesh of scene.children.slice(start)){
        mesh.position.x=mesh.position.x*.66-.98;
        mesh.scale.x*=.66;
      }
    }
    // The landing and its moving metal leaves belong to the room. Keep them out of static batches.
    function landing() {
      const [w,h,z]=floor===3?[.914,2.426,19.795]:floor===4?[1.23,2.61,8.7]:[.972,2.53,8.45];
      const leaves=[], warm=new T.MeshBasicMaterial({color:0xffe6ae});
      const steel=new T.MeshStandardMaterial({color:0xb8bbca,roughness:.34,metalness:.18});
      // Slide into the jamb by clipping the outer UVs along with the
      // visible width. Scaling the artwork itself makes it fold like paper.
      const face=new T.PlaneGeometry(1,1);
      const back=z+2.6;
      box(0,h/2,back,w*2.35,h,.12,0x443329);
      box(0,.01,z+1.3,2.3*w,.034,2.72,0x464451);
      box(0,h,z+1.3,2.3*w,.05,2.66,warm);
      for(let j=-9;j<=9;j++)box(j*w/9,h*.51,back-.08,.087*w,h*.96,.05,j%3?0x95623d:0x815335);
      box(0,1.08,back-.19,2.12*w,.052,.075,steel);
      for(const side of [-1,1]){
        box(side*w,h/2,z+1.32,.08,h,2.6,0x524d52);
        box(side*w*.958,h/2,z+1.98,.042,h*.98,.026,warm);
        box(side*w*.948,1.09,z+1.46,.052,.06,2.24,steel);
        box(side*w*.916,h/2,back-.127,.025,h*.96,.018,warm);
        const leaf=new T.Group();
        scene.add(leaf);leaves.push(leaf);
        leaf.position.set(side*w*.5,0,z);
        const pane=new T.Mesh(face,inlay||steel);
        pane.position.set(0,h/2,-.031);pane.rotation.y=Math.PI;
        pane.scale.set(-side*w,h,1);leaf.add(pane);
      }
      const indicator=box(0,h-.02,z-.044,1.87*w,.035,.038,warm);
      doorPose=fraction=>{
        const width=1-fraction,uv=face.attributes.uv;
        uv.setX(1,width);uv.setX(3,width);uv.needsUpdate=true;
        leaves.forEach((leaf,j)=>{
          leaf.visible=width>0;
          leaf.scale.x=width;
          leaf.position.x=(j?1:-1)*w*(.5+.5*fraction);
        });
        indicator.visible=fraction>0;
      };
      doorPose(0);
    }
    function passage(){
      const pay=floor===5, ink=pay?0x242631:0x453951;
      const light=new T.MeshBasicMaterial({color:pay?0xffde81:0xffead5});
      const top=pay?4.31:4;
      for(const [x,w] of [[-3.52,10.92],[6.54,4.88]])box(x,top/2-.015,-9.02,w,top,.135,ink);
      box(3.02,(top+3)/2,-9.02,2.16,top-3,.14,ink);
      box(3.02,-.029,-8.93,2.18,.06,.55,0x7f725c);
      box(3.02,3.04,-9.02,2.34,.14,.29,0x775039);
      for(const s of [-1,1]) {
        box(3.02+s*1.14,1.53,-9.02,.12,3.06,.27,0x81563e);
        box(3.02+s*1.063,1.53,-9.02,.028,3.04,.27,light);
      }
      sign(3.02,3.42,-8.921,2.5,.4,'Лаунж   ↑','#fff1d2','transparent',0);
      sign(3.02,3.42,-9.117,2.5,.4,'Лифты   ↑','#fff1d2','transparent',Math.PI);
      const vending=window.iskraVending(T);
      const machine=vending.build();
      machine.rotation.y=-Math.PI/2;machine.position.set(6.94,0,-13.44);
      scene.add(machine);
      dispenser=vending;
    }
    if(!cabin)yield* buildRoom();
    function* buildRoom(){
      exterior();yield;
      const a={T,scene,eco,box,rounded,shadow,cyl,ball,sign,plane,sky,polish,repaint,shaft,compress};
      const crew=(role,x,z,yaw,floorY=floor===4?.0095:0)=>{
        if(role==='asya'||role==='vera')colleague={x,z,yaw};
        const animate=window.iskraCrew(a,role,x,z,yaw,floorY);
        if(typeof animate==='function')callbacks.push(animate);
      };
      if(floor===3){
        cup=window.iskraCorridor(a);yield;
        meal=window.iskraCanteen(a);yield;
        crew('barista',2.65,9.4,-1.34,.028);yield;
        crew('cashier',2.69,-8.55,1.43);yield;
        crew('cook',-2.64,-12.03,-1.84);
      }else if(floor===5){
        kiosks=window.iskraTPay(a);yield;
        crew('rita',-4.65,2,1.35);yield;
        crew('anton',4.65,2,-1.35);yield;
        crew('vera',0,-5.7,.1);
      }else{
        board=window.iskraDolyame(a);yield;
        crew('mira',-4.65,2,1.35);yield;
        crew('lev',4.65,2,-1.35);yield;
        crew('asya',0,-5.7,.1);
      }
      landing();
      if(floor===4||floor===5){
        marquee=window.iskraArcades.cabinet(a,floor);yield;
        passage();yield;
        booth=window.iskraWing(a,floor);yield;
      }
      // Classify individual parts before batching. A shared cube batch can
      // span the floor, the chair legs and the ceiling in a single room.
      for(const mesh of scene.children){
        if(!mesh.isMesh||mesh.material.transparent||mesh.material.isMeshBasicMaterial)continue;
        mesh.receiveShadow=true;
        if(mesh.isInstancedMesh)mesh.computeBoundingBox();
        else if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
        mesh.updateMatrix();
        const bounds=(mesh.isInstancedMesh?mesh:mesh.geometry).boundingBox.clone().applyMatrix4(mesh.matrix);
        mesh.castShadow=bounds.max.y>.055&&bounds.max.y<2.86&&bounds.min.y<2.08;
      }
      // Collect only static pieces that still belong to the scene. The
      // dish portions, staff, and movable furniture keep their own transforms.
      const flat=new Set(materials.values()),white=paint(0xffffff);
      for(const group of batches.values()){
        const first=group[0],mat=first.material;
        if(group.length<2||mat.transparent&&mat.map!==shadowMap)continue;
        const tint=flat.has(mat)&&!mat.map;
        const parts=[[],[]];
        for(const o of group){
          if(o.parent===scene&&o.visible&&!o.children.length&&o.geometry===first.geometry&&
             (tint?flat.has(o.material)&&!o.material.map:o.material===mat))parts[+o.castShadow].push(o);
        }
        for(const items of parts){
          if(items.length<2)continue;
          const batch=new T.InstancedMesh(first.geometry,tint?white:mat,items.length);
          batch.castShadow=items[0].castShadow;
          batch.receiveShadow=items[0].receiveShadow;
          items.forEach((o,i)=>{
            o.updateMatrix();
            batch.setMatrixAt(i,o.matrix);
            if(tint)batch.setColorAt(i,o.material.color);
            scene.remove(o);
          });
          scene.add(batch);
        }
      }
      if(floor===4||floor===5)paperPlane(floor===4?-1:1);
      horns=window.iskraHorns?.(a,floor);
      limits=barriers[floor===5?4:floor];
    }
    contact=shadow(0,0,0,.43,.76,.51);
    neck=shadow(0,0,0,.34,.34,.35);
    feet=hero.userData.legs.map(()=>shadow(0,0,0,.12,.15,.78));
  }
  function select(floor){
    if(current===floor)return;
    current=floor;needShadow=true;
    building=assemble(floor);promise=null;
  }
  function make(floor){
    select(floor);
    if(building){
      for(const _ of building){} // early skip or synchronous fallback
      building=null;
    }
    scene.add(passenger,skyline);
    if(!cabin){skyline.visible=true;skyline.position.y=level(floor)}
    doorPose?.(0);
    renderer.shadowMap.needsUpdate=!cabin&&needShadow;
    needShadow=false;
    fit();
  }
  function prepare(floor){
    select(floor);
    if(promise||!building)return promise;
    const job=building;
    const defer=()=>new Promise(resolve=>setTimeout(resolve,0));
    const valid=()=>!disposed&&job===building;
    return promise=(async()=>{
      // Keep input, loading controls and the real cabin responsive while
      // the restaurant, office, staff and furniture are assembled.
      do{
        await defer();
        if(!valid())return;
      }while(!job.next().done);
      if(renderer.extensions.has("KHR_parallel_shader_compile")){
        // Submit compilation during the ride. Three links the programs
        // needed by the first frame; unrelated programs (other layers,
        // off-screen props) should not hold the doors closed for 8 seconds.
        renderer.compile(scene,camera);
        renderer.compile(hero,camera,scene);
        await defer();
        if(!valid())return;
      }
      building=null;
    })().catch(error=>{
      if(!valid())return;
      current=null;building=null;
      console.warn('Подготовка этажа будет повторена при входе',error);
    });
  }
  function ride(actor,t,number,direction,open,progress,to,from=number){
    // Wide, steady three-quarter view. Follow at shoulder height on tall
    // screens so even at the handrails both horns stay inside the frame.
    const portrait=Math.min(1,Math.max(0,(1.08-camera.aspect)/.58));
    const distance=Math.max(3.3+portrait*.75,1.52/camera.aspect);
    camera.clearViewOffset();
    camera.fov=Math.max(48+9*portrait,2*Math.atan(1.82/distance)*180/Math.PI);
    camera.updateProjectionMatrix();
    const x=actor.x*portrait*.8;
    camera.position.set(x,1.58,distance+actor.z*.69);
    camera.lookAt(x,1.09,-.6+actor.z*.69);
    placeActor(actor,t);
    skyline.position.y=level(from)+(level(to)-level(from))*progress;
    // In portrait the opaque front wall can fill the entire view. Test
    // the far edge of both side windows, with clearance for the camera tilt.
    const halfWidth=(camera.position.z+1.84)/camera.projectionMatrix.elements[0];
    skyline.visible=Math.abs(x)+halfWidth>=1.86;
    if(skyline.visible)traffic?.(t);
    cabin(number,direction,open,progress,to);
    renderer.render(scene,camera);
  }
  function render(p,t){
    if(!scene)return;
    if(horns?.phase){
      placeActor(p,t);
      horns.look(camera,hero);
      previous=-1;
    }else if(booth?.playing){
      placeActor(p,t);booth.look(camera);previous=-1;
    }else follow(p,t);
    booth?.idle(t);
    if(note){
      if(p.paperFlight!=null)flight(p.paperFlight);
      else restPlane();
    }
    cup?.(p.cup);
    for(const animate of callbacks)animate(t,p.tumble);
    renderer.render(scene,camera);
  }
  function dispose(){
    disposed=true;building=null;release();
  }
  // Photograph the live scene at full resolution before the drawing buffer is recycled.
  function photo(p,angle=0) {
    const size=800, prev=renderer.getPixelRatio();
    renderer.setPixelRatio(1);
    renderer.setSize(size,size,false);
    camera.clearViewOffset();camera.aspect=1;camera.fov=43;camera.updateProjectionMatrix();
    booth?.settle();
    const group=!!booth?.source,center=group?.12+.47*angle:.49;
    camera.position.set(center+.13+Math.sin(angle)*(group?3.9:3.1),1.36,-16.3+Math.cos(angle)*(group?4.24:3.55));
    camera.lookAt(center,.94,-16.3);
    booth?.pose(angle);
    const pose={x:1.28,z:-16.33,angle:angle-.13,skin:p.skin};
    placeActor(pose,1.12);
    hero.userData.head.rotation.y+=.17;
    renderer.render(scene,camera);
    try{return canvas.toDataURL('image/jpeg',.9)}
    finally{renderer.setPixelRatio(prev);fit();render(p,0)}
  }
  return {make,fit,prepare,render,ride,dispose,photo,refreshCabinet:()=>marquee?.(),get horns(){return horns},get booth(){return booth},doors:t=>doorPose?.(t),
    vend:opts=>dispenser.open({...opts,renderer}),get colleague(){return colleague},payments:state=>kiosks?.(state),serve:state=>meal?.serve(state),design:(...v)=>board?.(...v)};
  }
  const layerAt=floor=>floor==='cabin'?lift:room;
  return {
    make(floor){active=layerAt(floor);active.make(floor)},
    prepare:floor=>layerAt(floor).prepare(floor),
    fit:()=>active.fit(),render:room.render,ride:lift.ride,photo:room.photo,
    doors:value=>active.doors(value),
    get horns(){return active.horns},get booth(){return active.booth},get colleague(){return active.colleague},
    vend:room.vend,refreshCabinet:room.refreshCabinet,payments:room.payments,serve:room.serve,design:room.design,
    dispose(lost=false){
      lift.dispose();room.dispose();
      passenger.remove(hero);
      disposeTree(skyline);
      if(inlay){inlay.map.dispose();inlay.dispose()}
      renderer.dispose();
      if(!lost)renderer.forceContextLoss();
    }
  };
};
