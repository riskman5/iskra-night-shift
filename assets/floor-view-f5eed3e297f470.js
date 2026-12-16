window.iskraFloorView = function(canvas, kit, files, repaint) {
  const T=kit.T;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  // The key light bakes one depth map per room. Staff and the removable
  // tray have separate contact shadows and never leave prints behind.
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.type=1;
  const camera=new T.PerspectiveCamera(64,1,.035,80);
  const city=new Image(), logo=new Image();
  city.src=files.sky;
  logo.src=files.logo;
  let board, meal, kiosks;
  let scene, callbacks=[], disposed=false, version=0;
  // Orbit the same rig as the main office. A shorter horizontal boom rises
  // over furniture, so turning at a wall never puts the lens in Iskra's head.
  const hero=kit.walker();
  const pivot=.63;
  let contact,limits,defaultFov,boom=0,previous=-1;
  // At a stop, frame the interaction over one shoulder; the player keeps
  // facing the counter. Mirrored angles keep the tills and monitors clear.
  const staffed=new Set(['mira','asya','lev','rita','anton','vera','drinkit','till','salad']);
  const shots={
    drinkit:.67,tennis:-.51,tray:.51,fork:-.54,salad:.26,soup:-.58,pasta:.56,
    cakes:-.55,till:.48,table:-.54,mira:-.62,lev:.62,asya:.68,studio:-.6,
    rita:-.62,anton:.62,vera:.23,museum:-.26
  };
  function fit(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(1760000/(w*h))));
    renderer.setSize(w,h,false);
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
      [-10,10,8.35,12,4],[-10,10,-12,-8.28,4],
      [-12,-8,-9,9,4],[8,12,-9,9,4],
      [-7,-2.92,.74,3.24,1.92],[2.92,7,.74,3.24,1.92],
      [-8,-2.82,-7.23,-3.79,2.7],[-.38,.38,-6.04,-5.36,1.8]
    ]
  };
  function follow(p,t){
    const portrait=camera.aspect<.93,weight=p.focus||0;
    const talking=p.speaking;
    const orbit=(shots[p.shot]||0)*weight;
    // Keep Iskra's horns in the foreground during a conversation. The
    // reverse angle at Mira's desk avoids the monitor between her and us.
    const over=orbit*(portrait?.42:.74);
    const azimuth=p.yaw-(talking?over:orbit*Math.min(1,camera.aspect/.86));
    const dx=-Math.sin(azimuth),dz=Math.cos(azimuth);
    const conversation=staffed.has(p.shot);
    const radius=talking?1.98:(portrait?3.18:3.30)-(conversation ? .60 : .25)*weight;
    const angle=talking ? .484 : Math.max(.22,Math.min(1.08,.355-p.pitch+(portrait ? .07 : 0)));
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
    const rise=Math.min(2.5,Math.sqrt(radius*radius-boom*boom));
    camera.position.set(p.x+dx*boom,pivot+rise,p.z+dz*boom);
    // Leave room under the hooves for the controls, and above for the route.
    const lead=(talking ? (portrait ? .18 : .265) : (portrait ? .049 : .117))*Math.min(1,boom/1.65);
    camera.rotation.set(lead-Math.atan2(rise,boom),-azimuth,0,'YXZ');
    // Keep both the actor and the object of attention in the portrait crop.
    const framing=talking ? (portrait ? over*.54 : over>0 ? -.029 : -.315) : orbit*(portrait ? .186 : .151);
    const slide=framing*Math.min(1,boom/1.8);
    camera.setViewOffset(canvas.width,canvas.height,canvas.width*slide,0,canvas.width,canvas.height);
    hero.position.set(p.x,.018,p.z);
    hero.rotation.y=Math.PI-(p.facing??p.yaw);
    contact.position.set(p.x,.025,p.z);
    contact.rotation.y=hero.rotation.y;
    kit.poseWalker(hero,t,p.stride||0,p.skin||0);
  }
  function release(){
    version++;
    if(!scene)return;
    // Rig materials are shared with the main campaign renderer.
    scene.remove(hero);
    const resources=new Set();
    scene.traverse(o=>{
      if(o.isLight)o.shadow?.dispose();
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)resources.add(o.geometry);
      for(const m of [o.material].flat())if(m){
        resources.add(m);
        if(m.map)resources.add(m.map);
      }
    });
    resources.forEach(o=>o.dispose());
    scene=null;callbacks=[];
  }
  function make(floor){
    release();board=meal=kiosks=null;
    const id=version, materials=new Map(), geometries=new Map(), batches=new Map();
    scene=new T.Scene();
    scene.background=new T.Color(0x15213c);
    scene.fog=new T.Fog(0x837b81,14,55);
    scene.add(new T.HemisphereLight(0xfff4e3,0xe2c6af,1.67));
    const key=new T.DirectionalLight(0xffefcf,1.62);
    key.position.set(0,14,5);
    key.castShadow=true;
    const depth=floor===3?21:10;
    const size=canvas.clientWidth<700?1024:2048;
    key.shadow.mapSize.set(floor===3?size/2:size,size);
    Object.assign(key.shadow.camera,{left:-10,right:10,bottom:-depth,top:depth,near:.1,far:32});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias=-.00022;
    key.shadow.normalBias=.012;
    renderer.shadowMap.needsUpdate=true;
    scene.add(key);
    const rim=new T.DirectionalLight(0xadcaff,1.18);
    rim.position.set(-7,4,-3);scene.add(rim);
    function light(x,y,z,color,intensity,radius){
      const o=new T.PointLight(color,intensity,radius);
      o.position.set(x,y,z);scene.add(o);
    }
    if(floor===3){
      light(1.1,3.18,10,0x83aaff,8,7);
      light(-2,3.6,-7.5,0xffd095,13,9);
      light(1,3.5,-14,0xffddaa,11,9);
    }else{
      light(0,3,-4.5,0xbddfff,12,8);
      light(-4,3.6,1,0xffcf87,10,7);
      light(4,3.6,1,0xffdfaa,11,7);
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
    const ball=(x,y,z,rx,ry,rz,c)=>shape('sphere',()=>new T.SphereGeometry(1,16,10),c,x,y,z,rx,ry,rz);
    function plane(x,y,z,w,h,source,ry=0){
      const map=new T.CanvasTexture(source);map.colorSpace='srgb';map.anisotropy=4;
      const m=new T.MeshBasicMaterial({map,transparent:true,side:2,alphaTest:.02});
      return shape('plane',()=>new T.PlaneGeometry(1,1),m,x,y,z,w,h,1,ry);
    }
    function surface(w,h){
      const c=document.createElement('canvas');
      const scale=Math.min(1024/w,512/h,440);
      c.width=Math.max(16,Math.round(w*scale));c.height=Math.max(16,Math.round(h*scale));
      return c.getContext('2d');
    }
    function paintLater(img,fn){
      if(img.complete&&img.naturalWidth)fn();
      else img.addEventListener('load',()=>{if(!disposed&&id===version){fn();repaint()}},{once:true});
    }
    function sign(x,y,z,w,h,text,fg,bg,ry){
      const g=surface(w,h),W=g.canvas.width,H=g.canvas.height;
      if(bg&&bg!=='transparent'){g.fillStyle=bg;g.fillRect(0,0,W,H)}
      const mesh=plane(x,y,z,w,h,g.canvas,ry);
      if(text==='Долями'){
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
    function sky(x,y,z,w,h,ry){
      const g=surface(w,h),W=g.canvas.width,H=g.canvas.height;
      const s=plane(x,y,z,w,h,g.canvas,ry);
      const tint=g.createLinearGradient(0,0,0,H);
      tint.addColorStop(0,'#051534');tint.addColorStop(.71,'#233554');tint.addColorStop(1,'#141829');
      g.fillStyle=tint;g.fillRect(0,0,W,H);
      paintLater(city,()=>{
        g.globalCompositeOperation='screen';
        const k=Math.max(W/city.width,H/city.height);
        g.drawImage(city,(W-city.width*k)/2,(H-city.height*k)*.65,city.width*k,city.height*k);
        g.fillStyle='#ffedd3ab';
        for(let i=1;i<110;i++)g.fillRect((i*73.9)%W,(i*109.3)%H,1.25,1.25);
        s.material.map.needsUpdate=true;
      });
      return s;
    }
    const a={T,scene,box,rounded,shadow,cyl,ball,sign,plane,sky,repaint};
    const crew=(...args)=>{
      const animate=window.iskraCrew(a,...args);
      if(typeof animate==='function')callbacks.push(animate);
    };
    if(floor===3){
      window.iskraCorridor(a);
      meal=window.iskraCanteen(a);
      crew('barista',2.65,9.4,-1.34);
      crew('cashier',2.69,-8.55,1.43);
      crew('cook',-2.64,-12.03,-1.84);
    }else if(floor===5){
      kiosks=window.iskraTPay(a);
      crew('rita',-4.65,2,1.35);
      crew('anton',4.65,2,-1.35);
      crew('vera',0,-5.7,.1);
    }else{
      board=window.iskraDolyame(a);
      crew('mira',-4.65,2,1.35);
      crew('lev',4.65,2,-1.35);
      crew('asya',0,-5.7,.1);
    }
    // Collect only static pieces that still belong to the scene. The
    // dish portions, staff, and movable furniture keep their own transforms.
    const flat=new Set(materials.values()),white=paint(0xffffff);
    for(const group of batches.values()){
      const first=group[0],mat=first.material;
      if(group.length<2||mat.transparent&&mat.map!==shadowMap)continue;
      const tint=flat.has(mat)&&!mat.map;
      const parts=group.filter(o=>o.parent===scene&&o.visible&&!o.children.length&&
        o.geometry===first.geometry&&(tint?flat.has(o.material)&&!o.material.map:o.material===mat));
      if(parts.length<2)continue;
      const batch=new T.InstancedMesh(first.geometry,tint?white:mat,parts.length);
      parts.forEach((o,i)=>{
        o.updateMatrix();
        batch.setMatrixAt(i,o.matrix);
        if(tint)batch.setColorAt(i,o.material.color);
        scene.remove(o);
      });
      scene.add(batch);
    }
    for(const mesh of scene.children){
      if(!mesh.isMesh||mesh.material.transparent||mesh.material.isMeshBasicMaterial)continue;
      mesh.receiveShadow=true;
      // Do not project the ceiling or the walls over the entire interior.
      if(mesh.isInstancedMesh)mesh.computeBoundingBox();
      else if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
      mesh.updateMatrix();
      const bounds=(mesh.isInstancedMesh?mesh:mesh.geometry).boundingBox.clone().applyMatrix4(mesh.matrix);
      mesh.castShadow=bounds.max.y>.055&&bounds.max.y<2.86;
    }
    limits=barriers[floor===5?4:floor];
    contact=shadow(0,0,0,.49,.79,.64);
    scene.add(hero);
    fit();
  }
  function render(p,t){
    if(!scene)return;
    follow(p,t);
    for(const animate of callbacks)animate(t);
    renderer.render(scene,camera);
  }
  function dispose(){
    disposed=true;release();renderer.dispose();renderer.forceContextLoss();
  }
  return {make,fit,render,dispose,payments:state=>kiosks?.(state),serve:mask=>meal?.(mask),design:(...v)=>board?.(...v)};
};
