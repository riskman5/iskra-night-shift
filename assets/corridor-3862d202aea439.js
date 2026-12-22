/* Moscow · floor 3. Geometry shares the office lighting and navigation. */
window.iskraCorridor = function (a) {
  const { T, box, cyl, ball, plane, sign } = a;
  const halfTurn = Math.PI;
  const side = Math.PI / 2;
  const towardAisle = -side;
  const navy = 0x142747;
  const ink = 0x17232f;
  const brass = 0xb69b69;
  const blue = 0x1833b0;
  const milk = 0xf1e8d5;
  const steel = new T.MeshStandardMaterial({ color: 0xc4c5c6, roughness: 0.29, metalness: 0.42 });
  const enamel = new T.MeshStandardMaterial({ color: 0x1534bb, roughness: 0.31, metalness: 0.09 });
  const warmLamp = new T.MeshBasicMaterial({ color: 0xffe6ae });
  const blueLamp = new T.MeshBasicMaterial({ color: 0x365cff });

  function panel(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'));
    return canvas;
  }

  // Swept surfaces are kept in material batches. A shelf of pottery and all
  // its handles, for example, use the same draw call. Dimensions are metres.
  const {shadow, rounded} = a;
  const tau = 2 * halfTurn, rand = noise(218);
  const clay = new T.MeshStandardMaterial({vertexColors:true, roughness:.37});
  const pastry = new T.MeshLambertMaterial({vertexColors:true});
  const nickel = new T.MeshStandardMaterial({vertexColors:true, roughness:.24, metalness:.24});
  const sheet = new T.MeshStandardMaterial({color:0xb4e9fb, roughness:.17,
    transparent:true, opacity:.095, depthWrite:false, side:T.DoubleSide});
  const parts = new Map(), colors = new Map();
  function sweep(m, rows, n, sample) {
    if (!parts.has(m)) parts.set(m,{points:[],tints:[],indices:[]});
    const {points,tints,indices}=parts.get(m);
    for(let i=0;i<rows;i++){
      const first=points.length/3;
      for(let j=0;j<n;j++){
        const [x,y,z,tone,power=1]=sample(i,j,tau*j/n);
        points.push(x,y,z);
        if(m.vertexColors){
          if(!colors.has(tone)) colors.set(tone,new T.Color(tone));
          const c=colors.get(tone);
          tints.push(c.r*power,c.g*power,c.b*power);
        }
        if(i){
          const l=first+j, r=first+(j+1)%n;
          indices.push(l-n,l,r-n,r-n,l,r);
        }
      }
    }
  }
  function finishSurfaces(parent=a.scene){
    for(const [m,{points,tints,indices}] of parts){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      if(tints.length)g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
      g.setIndex(indices);g.computeVertexNormals();
      parent.add(new T.Mesh(g,m));
    }
    parts.clear();
  }
  // [elevation, radius, colour, ambient occlusion, depth radius, offset x, offset z].
  function turn(m,x,y,z,profile,color,n=20,flutes=0){
    sweep(m,profile.length,n,(i,j,t)=>{
      const [h,r,c=color,p=1,d=r,dx=0,dz=0]=profile[i];
      const k=flutes&&i>0&&i<profile.length-1 ? 1+.038*Math.cos(t*flutes):1;
      const gleam=m===nickel?1+.16*Math.cos(4*t)+.21*Math.sin(7*t):1;
      return [x+dx+r*Math.cos(t)*k,y+h,z+dz+d*Math.sin(t)*k,c,p*k*gleam];
    });
  }
  // Parallel transport keeps a tube's cross section continuous around a bend.
  function pipe(m,path,color,n=8){
    const nodes=path.map(p=>new T.Vector3(...p.slice(0,3)));
    let u;
    const frame=nodes.map((p,i)=>{
      const tangent=new T.Vector3().subVectors(nodes[Math.min(i+1,nodes.length-1)],nodes[Math.max(i-1,0)]).normalize();
      if(!u)u=Math.abs(tangent.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
      u=u.clone().addScaledVector(tangent,-u.dot(tangent)).normalize();
      return [u,new T.Vector3().crossVectors(u,tangent)];
    });
    sweep(m,path.length,n,(i,j,t)=>{
      const [x,y,z,r,c=color,gain=1,r2=r]=path[i], [u,v]=frame[i];
      const co=r*Math.cos(t), si=r2*Math.sin(t);
      return [x+u.x*co+v.x*si,y+u.y*co+v.y*si,z+u.z*co+v.z*si,c,
        gain*(m===nickel?1+.27*Math.cos(4*t):1)];
    });
  }
  function loop(m,x,y,z,r,tube,c,steps=24){
    const points=[];
    for(let i=0;i<=steps;i++){
      const t=tau*i/steps;
      points.push([x+r*Math.cos(t),y,z+r*Math.sin(t),tube]);
    }
    pipe(m,points,c,6);
  }
  function leafPot(x,y,z,size) {
    const s=size;
    const clayBlue=0x295a97;
    turn(clay,x,y,z,[[0,.20,ink,.5],[.04,.23],[.37,.28],[.415,.27],[.43,.235],
      [.396,.224,0x42392f],[.39,0,0x42392f,.65]].map(([h,r,...rest])=>[h*s,r*s,...rest]),clayBlue,32,16);
    shadow(x,y,z,.42*s,.42*s);
    for(let i=0;i<19;i++){
      const t=i*2.4, dx=Math.sin(t), dz=Math.cos(t);
      const h=(.46+rand()*.32+i*.027)*s, span=(.47-i*.013+rand()*.08)*s;
      const stem=[x+span*.57*dx,y+h,z+span*.57*dz];
      pipe(pastry,[[x+dx*.06*s,y+.37*s,z+dz*.06*s,.008*s],[x+dx*.11*s,y+.86*h,z+dz*.11*s,.005*s],
        [...stem,.003*s]],0x55714b,5);
      const tint=[0x33654b,0x557a45,0x648345,0x194835][i%4];
      sweep(pastry,7,6,(row,j)=>{
        const u=row/6, w=Math.pow(Math.sin(halfTurn*u),.69);
        const mid=Math.cos(j*tau/6), lateral=Math.sin(j*tau/6)*w*.105*s;
        const radius=u*s*(.21+span*.25/s);
        const depth=s*((.16+.14*i/22)*u-.29*u*u+.035*w*mid);
        return [stem[0]+radius*dx+dz*lateral,stem[1]+depth,stem[2]+radius*dz-dx*lateral,
          j===0?0x8ba36a:tint,.56+.42*u+.09*mid];
      });
    }
  }

  const pearl=0xfff2dc, chrome=0xc9d2d3, gold=0xc79852;
  // Static grout, grain and terrazzo are baked once; they cost no extra scene objects.
  function surface(w, h, draw, roughness) {
    const map = new T.CanvasTexture(panel(w, h, draw));
    map.colorSpace = 'srgb';
    return new T.MeshStandardMaterial({ map, roughness });
  }
  function noise(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const width=8.15, length=22, railX=184, unit=width/512, centre=9.02;
  const granite = surface(512, 1024, g => {
    const rand = noise(690);
    g.fillStyle = '#494e56';
    g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 20; j++) {
      for (let i = 0; i < 7; i++) {
        const tone = Math.floor(rand() * 12);
        g.fillStyle = 'rgb(' + [59 + tone, 65 + tone, 72 + tone].join(',') + ')';
        g.fillRect(i * 74 + 1, j * 52 + 1, 73, 51);
      }
    }
    for (let i = 0; i < 33000; i++) {
      g.fillStyle = i % 3 ? '#e3d7c714' : '#08172826';
      g.fillRect(rand() * 512, rand() * 1024, 0.5 + rand() * 1.7, rand() * 1.8);
    }
    const reflection = g.createLinearGradient(0, 0, 512, 0);
    reflection.addColorStop(0, '#648fbb26');
    reflection.addColorStop(0.39, '#648fbb00');
    reflection.addColorStop(0.81, '#f2ac7312');
    reflection.addColorStop(1, '#f2ac7300');
    g.fillStyle = reflection;
    g.fillRect(0, 0, 512, 1024);
    // Brass inlay in the granite leads to the serving line, with a blue
    // branch at the coffee counter. Bake it before adding the reflections.
    g.save();
    g.translate(railX,0);
    g.scale(1,2*width/length);
    const rail=new Path2D('M0 1242 V154 Q0 108 -46 108 H-71 Q-101 108 -101 78 V0');
    const cafe=new Path2D('M0 792 H109');
    const gold=g.createLinearGradient(0,0,0,1230);
    for(const [at,c] of [[0,'#99744a'],[.18,'#edce85'],[.37,'#987851'],[.57,'#e0b773'],
      [.69,'#ffdd93'],[.85,'#b79764'],[1,'#edcf8a']])gold.addColorStop(at,c);
    g.lineCap='round';
    for(const [path,c] of [[rail,'#153c40'],[cafe,'#1d357c']]){
      for(const [width,color] of [[19,'#151c25'],[16,gold],[12,c]]){
        g.strokeStyle=color;g.lineWidth=width;g.stroke(path);
      }
    }
    g.fillStyle=gold;
    for(let y=170;y<1240;y+=28){
      if(Math.abs(y-792)<58||Math.abs(y-300)<44)continue;
      g.beginPath();g.moveTo(0,y-6);g.lineTo(3,y);g.lineTo(0,y+6);g.lineTo(-3,y);g.fill();
    }
    g.restore();
    // Window spill, pools of downlight and edge occlusion on the stone.
    for(let i=0;i<11;i++){
      const glow=g.createRadialGradient(0,i*93+46,3,0,i*93+46,105);
      glow.addColorStop(0,'#95cafa41');glow.addColorStop(.8,'#639cd006');glow.addColorStop(1,'#47689700');
      g.fillStyle=glow;g.fillRect(0,i*93-47,111,188);
    }
    const bar=g.createLinearGradient(255,0,368,0);
    bar.addColorStop(0,'#ffc98000');bar.addColorStop(.6,'#ffe0a842');bar.addColorStop(1,'#4e290900');
    g.fillStyle=bar;
    for(let y=342;y<666;y++){
      g.globalAlpha=Math.min(1,(y-342)/52,(666-y)/52);
      g.fillRect(255,y,113,1);
    }
    g.globalAlpha=1;
    for(let i=0;i<5;i++){
      g.save();g.translate(172,50+i*214);g.scale(1,.7);
      const glow=g.createRadialGradient(0,0,0,0,0,128);
      glow.addColorStop(0,'#ffedcb36');glow.addColorStop(.32,'#ffe5ba2e');
      glow.addColorStop(.72,'#ffe6bc0c');glow.addColorStop(1,'#ffefa300');
      g.fillStyle=glow;g.fillRect(-130,-130,260,260);g.restore();
    }
    const seam=g.createLinearGradient(0,0,512,0);
    for(const [s,color] of [[0,'#0e1221a6'],[.11,'#211d2000'],[.84,'#211d2000'],[1,'#150c17ac']])
      seam.addColorStop(s,color);
    g.fillStyle=seam;g.fillRect(0,0,512,1024);
  }, 0.43);
  const wood = surface(256, 64, g => {
    const rand = noise(65);
    g.fillStyle = '#966c4b';
    g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 150; i++) {
      const y = rand() * 64;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(75, y + rand() * 5, 194, y - rand() * 6, 256, y);
      g.strokeStyle = i % 3 ? '#42281b38' : '#f5cb973b';
      g.lineWidth = 0.3 + rand();
      g.stroke();
    }
  }, 0.68);
  const brushed = surface(512, 128, g => {
    const rand = noise(178);
    const sheen = g.createLinearGradient(0, 0, 504, 24);
    for (const [stop, tone] of [[0, '#9d9790'], [.25, '#b8af9e'], [.45, '#95999a'], [.62, '#c6beb1'], [.9, '#ababaa'], [1, '#918d87']])
      sheen.addColorStop(stop, tone);
    g.fillStyle = sheen;
    g.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = i % 2 ? '#f0e2d71a' : '#34364316';
      g.fillRect(rand() * 512, rand() * 128, 12 + rand() * 72, .6);
    }
    const base = g.createLinearGradient(0, 0, 0, 128);
    base.addColorStop(0, '#553c2944');
    base.addColorStop(.2, '#4d483900');
    base.addColorStop(.85, '#4d483916');
    base.addColorStop(1, '#2b323641');
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 128);
  }, 0.34);
  brushed.metalness=.29;
  const tiles = surface(512, 256, g => {
    const rand = noise(72);
    g.fillStyle = '#414955';
    g.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 14) {
      for (let x = 0; x < 512; x += 16) {
        const tone = Math.floor(rand() * 11);
        g.fillStyle = 'rgb(' + [25 + tone, 42 + tone, 57 + tone].join(',') + ')';
        g.fillRect(x, y, 15, 13);
        g.fillStyle = '#adbdc821';
        g.fillRect(x + 1, y + 1, 13, 1);
      }
    }
    // Baked light pools and shadow under the cabinetry. UVs on the long
    // side of the alcove increase towards the terminals.
    const grd=g.createLinearGradient(0,0,0,256);
    for(const [u,c] of [[0,'#e1ac6979'],[.13,'#c8955f19'],[.39,'#1d334411'],
      [.69,'#1b243007'],[.74,'#00020cb0'],[1,'#02081250']])grd.addColorStop(u,c);
    g.fillStyle=grd;g.fillRect(0,0,512,256);
    for(const [x,y,w,h,tint] of [[250,80,170,102,'#487fe59c'],[252,99,69,32,'#ffe7a562'],
      [78,115,153,29,'#ffc980a7'],[78,149,140,21,'#ffd9a8eb'],[366,139,145,54,'#ffc58068']]){
      g.save();g.translate(x,y);g.scale(w,h);
      const bloom=g.createRadialGradient(0,0,0,0,0,1);
      bloom.addColorStop(0,tint);bloom.addColorStop(1,'#ffcd7900');
      g.fillStyle=bloom;g.fillRect(-1,-1,2,2);g.restore();
    }
    for(const y of [81,115]){
      const shelf=g.createLinearGradient(0,y,0,y+20);
      shelf.addColorStop(0,'#15141c00');shelf.addColorStop(1,'#12171fd7');
      g.fillStyle=shelf;g.fillRect(19,y,156,20);
    }

  }, 0.56);

  // The whale silhouette follows the Drinkit shop sign.
  const whalePath = new Path2D('M122 32 C149 4 175 -5 196 3 Q226 10 227 53 Q228 76 222 105 Q222 109 227 111 Q198 148 171 130 Q184 150 212 138 Q188 179 162 186 Q173 225 164 227 Q158 232 132 200 Q145 196 152 189 Q116 202 75 185 Q84 168 89 151 Q72 183 32 215 Q7 237 1 224 Q-1 202 38 155 Q13 118 31 73 Q39 54 50 42 Q33 65 17 75 Q-2 86 1 65 Q7 42 37 15 Q58 -2 69 1 Q76 7 56 34 Q84 6 103 1 Q124 -4 102 28 Q80 61 54 78 Q34 82 66 49 Q75 39 69 41 Q47 60 33 83 Q17 111 42 102 Q58 97 82 71Z M154 115 C154 105 168 106 168 115 C168 124 154 124 154 115Z');
  function whale(g, x, y, size, color) {
    g.save();
    g.translate(x, y);
    g.scale(size / 228, size / 228);
    g.fillStyle = color;
    g.fill(whalePath, 'evenodd');
    g.restore();
  }
  const wordmark = panel(1024, 116, g => {
    g.font = '600 94px Arial, sans-serif';
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.shadowColor = '#e5b160';
    g.shadowBlur = 7;
    g.fillStyle = '#fff6db';
    g.fillText('drinkit coffee', 453, 62);
    whale(g, 762, 14, 86, '#fff6db');
  });
  const cubeLogo = panel(128, 128, g => {
    g.fillStyle = '#2040cf';
    g.fillRect(0, 0, 128, 128);
    whale(g, 35, 29, 61, '#fff9e8');
  });

  // Longitudinal glazing. The exterior plane sits behind the mullions,
  // giving the player parallax when passing the window bays.
  // Restrict triangles crossing the near plane to a single bay on narrow cameras.
  granite.map.anisotropy=4;
  const walkway=new T.Mesh(new T.PlaneGeometry(width,length,8,22),granite);
  walkway.rotation.x=-side;walkway.position.z=centre;walkway.renderOrder=1;a.scene.add(walkway);

  // Three enamel inlays share a single strip. The large stone map can stay
  // at 512 pixels across, while the small symbols stay sharp at hoof level.
  const marks=[
    [0,300,34,'#155a55','M-23 32V1 M-35 -33V-11Q-35 4 -23 4Q-11 4 -11 -11V-33 M-23 -33V-7 M22 32V-33Q7 -21 7 6H22'],
    [0,792,29,'#24489b','M-25 -24L0 0L-25 24 M5 -24L30 0L5 24'],
    [109,792,37,'#24489b','M-35 -9H22Q21 21 -6 21Q-32 21 -35 -9Z M23 -6Q48 -7 28 9L18 10 M-37 30H31 M-18 -20C-24 -26 -10 -30 -17 -37 M3 -20C-3 -26 11 -30 4 -37']
  ];
  const cell=a.eco?128:224;
  const inlay=panel(cell*marks.length,cell,g=>{
    marks.forEach(([x,y,r,tone,line],i)=>{
      g.save();g.translate(cell*(i+.5),cell/2);g.scale(cell/160,cell/160);
      const metal=g.createLinearGradient(-64,-42,64,42);
      for(const [p,c] of [[0,'#c9894c'],[.23,'#fff2b1'],[.48,'#a46a36'],[.8,'#ffdc89'],[1,'#f8e6bc']])
        metal.addColorStop(p,c);
      const glaze=g.createRadialGradient(-20,-52,3,0,0,75);
      glaze.addColorStop(0,tone);glaze.addColorStop(1,'#0b182c');
      for(const [radius,fill] of [[78,'#101824'],[74,metal],[67,glaze]]){
        g.fillStyle=fill;g.beginPath();g.arc(0,0,radius,0,tau);g.fill();
      }
      g.fillStyle=metal;
      for(let j=0;j<40;j++){
        g.rotate(tau/40);
        if(j%10)g.fillRect(-1,57,2,4);
        else {g.beginPath();g.moveTo(0,50);g.lineTo(-4,57);g.lineTo(0,63);g.lineTo(4,57);g.fill()}
      }
      g.lineWidth=6;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#fff1bb';
      if(x)g.rotate(side); // Read the cup while facing the counter.
      g.stroke(new Path2D(line));g.restore();
    });
  });
  // The enamel gradient is baked above. The only moving shadow here is
  // the player's contact patch, which is drawn separately over the inlay.
  const badgeMap=new T.CanvasTexture(inlay);
  badgeMap.colorSpace='srgb';badgeMap.anisotropy=4;
  const badges=new T.MeshBasicMaterial({map:badgeMap,alphaTest:.5});
  const discs=marks.map(([x,y,r],i)=>{
    const g=new T.PlaneGeometry(2*r*unit,2*r*unit),uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/marks.length);
    g.rotateX(-side);
    g.translate((railX+x)*unit-width/2,.003,centre-length/2+y*unit);
    return g;
  });
  a.scene.add(new T.Mesh(T.mergeGeometries(discs),badges));
  box(0, 3.96, 9, 8.16, 0.13, 22.1, 0x27272c);
  box(4.05, 1.95, 9, 0.12, 3.9, 22, 0x647078);
  box(-4, 0.15, 9, 0.15, 0.30, 22, 0x384553);
  a.polish(walkway,a.sky(-4.085,2.02,9.05,22,4.12,side),.37);
  const mullion = new T.MeshStandardMaterial({ color: 0x364755, roughness: 0.35, metalness: 0.3 });
  for (let z = -2; z <= 20; z += 2) {
    box(-3.94, 2.03, z, 0.16, 3.77, 0.070, mullion);
    box(-3.85, 2.04, z, 0.018, 3.76, 0.019, 0x76828b);
  }
  for (const y of [0.26, 2.64, 3.76]) box(-3.94, y, 9, 0.13, 0.065, 22, mullion);
  box(-3.84, 0.34, 9, 0.24, 0.08, 22, steel);
  for (let i = 0; i < 43; i++) {
    const x = -3.94 + i * 0.187;
    if (x < 1.1) box(x, 3.85, 9, 0.091, 0.14, 22, wood);
    else {
      box(x, 3.85, 2.04, 0.091, 0.14, 8.08, wood);
      box(x, 3.85, 17.12, 0.091, 0.14, 5.76, wood);
    }
  }
  const ringGeo = new T.TorusGeometry(1, 0.028, 6, 48);
  function ceilingRing(x, y, z, radius) {
    const halo = new T.Mesh(ringGeo, warmLamp);
    halo.rotation.x = side;
    halo.scale.setScalar(radius);
    halo.position.set(x, y, z);
    a.scene.add(halo);
    cyl(x, y + .215, z, .044, .044, .29, ink, 10);
    cyl(x, y + 0.043, z, radius + 0.035, radius + 0.045, 0.082, 0x635140, 40);
    cyl(x, y - 0.001, z, radius - 0.039, radius - 0.039, 0.012, 0x3c3935, 40);
  }
  for (const z of [0.45, 5.15, 10.1, 15.1, 18.75]) ceilingRing(-1.35, 3.54, z, 0.66);

  finishSurfaces();
  // Recessed brushed doors with two nested reveals, a smoked-glass call
  // panel and shadow gaps in the vertical walnut panelling.
  a.shaft(0,1.94,20.065,8.1,3.88,.13,wood);
  a.shaft(0,1.83,19.982,3.23,3.667,.092,0x243447);
  for(const s of [-1,1]){
    for(let j=0;j<20;j++)box(s*(1.68+j*.116),1.839,19.953,.066,3.68,.083,wood);
    box(s*1.632,1.88,19.933,.017,3.56,.024,warmLamp);
    box(s*1.218,1.847,19.914,.011,3.66,.018,ink);
    box(s*2.813,.095,19.893,2.52,.184,.078,ink);
  }
  a.shaft(0,1.294,19.89,2.098,2.574,.11,brushed);
  a.shaft(0,1.252,19.824,1.918,2.489,.071,ink);
  box(0,2.451,19.762,1.767,.029,.062,warmLamp);
  box(0,.004,19.718,1.99,.012,.191,ink);
  for(let i=0;i<5;i++)box(0,.018,19.784-i*.034,1.97,.024,.026,steel);
  rounded(0,2.812,19.893,.744,.246,.115,ink,.028);
  sign(0,2.813,19.832,.665,.203,'03  ▲','#ffe8a3','#182534',halfTurn);
  rounded(1.379,1.194,19.907,.201,.599,.084,steel,.025);
  rounded(1.379,1.194,19.857,.177,.547,.037,ink,.011);
  for(const [y,label] of [[1.112,'▼'],[1.289,'▲']]){
    cyl(1.379,y,19.830,.06,.06,.026,y<1.2?blueLamp:steel,24).rotation.x=side;
    cyl(1.379,y,19.811,.051,.051,.018,0x222932,24).rotation.x=side;
    sign(1.379,y,19.799,.066,.059,label,'#fff5cd','',halfTurn);
  }
  sign(-1.39,1.73,19.925,.361,.32,'03','#fce0ac','',halfTurn);
  box(0,3.466,19.902,7.77,.029,.054,warmLamp);

  for (const [z, length] of [[2.03, 8.07], [17.12, 5.76]]) {
    box(3.96, 1.90, z, 0.12, 3.8, length, wood);
    box(3.87, 0.12, z, 0.055, 0.19, length, ink);
    box(3.86, 3.33, z, 0.04, 0.025, length, warmLamp);
  }
  for (const z of [-1.4, -0.2, 1, 2.2, 3.4, 4.6, 5.8, 14.8, 16, 17.2, 18.4, 19.6])
    box(3.883, 1.94, z, 0.018, 3.68, 0.018, 0x5d493f);

  finishSurfaces();
  // A freely suspended wayfinder is legible from the elevator.
  box(-0.15, 2.98, 3.25, 2.54, 0.38, 0.095, ink);
  sign(-0.15, 2.98, 3.31, 2.43, 0.32, '↑   Столовая', '#fff0cc', '#17232f');
  sign(-0.15, 2.98, 3.19, 2.43, 0.32, '↑   Лифты', '#fff0cc', '#17232f', halfTurn);
  for (const x of [-1.02, 0.72]) cyl(x, 3.525, 3.25, 0.013, 0.013, 0.75, ink, 8);
  sign(3.84, 1.63, 16.9, 2.05, 0.49, '←   Столовая', '#fff0ca', '#233440', towardAisle);
  sign(-3.81, 2.38, 4.34, 1.48, 0.30, 'Теннис   →', '#fff4da', '#27364d', side);
  box(3.86, 1.58, 1.58, 0.05, 1.36, 1.62, 0x263244);
  const directions=panel(576,304,g=>{
    g.fillStyle='#152338';g.fillRect(0,0,576,304);
    g.fillStyle='#ffdd88';g.fillRect(0,0,576,9);
    g.font='bold 110px Onest, Arial';g.fillText('03',24,182);
    g.font='bold 31px Onest, Arial';g.fillStyle='#e9f1fc';
    g.fillText('СТОЛОВАЯ',282,110);g.fillText('ЛИФТЫ',282,220);
    g.fillStyle='#95a2ad';g.fillRect(194,45,2,214);g.fillRect(225,153,313,2);
    g.lineWidth=7;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#ffdd88';
    g.stroke(new Path2D('M263 97H226L242 81M226 97L242 113M226 207H263L247 191M263 207L247 223'));
  });
  plane(3.815,1.62,1.58,1.35,.71,directions,towardAisle);

  // Rounded leather pads on tapered oak legs with an inset brass foot rail.
  const cushion=surface(128,128,g=>{
    g.fillStyle='#77543f';g.fillRect(0,0,128,128);
    for(let i=0;i<4000;i++){
      g.fillStyle=i%3?'#efa77947':'#381b1775';g.fillRect(rand()*128,rand()*128,1,1);
    }
  },.8);
  function bench(z) {
    shadow(-3.23,.003,z,.76,1.48,.67);
    rounded(-3.22,.38,z,.58,.087,1.67,wood,.025);
    for (const dz of [-.57,.57]) {
      for(const s of [-1,1]){
        const x=-3.22+s*.18;
        turn(nickel,x,0,z+dz,[[0,.03,ink],[.089,.027,brass,1,.028,s*-.012],
          [.35,.031,ink,1,.033,s*-.046]],ink,8);
      }
      pipe(nickel,[[-3.4,.33,z+dz,.021],[-3.525,.57,z+dz,.022],[-3.58,.81,z+dz,.02]],ink);
    }
    pipe(nickel,[[-3.07,.23,z-.57,.012],[-3.07,.23,z+.57,.012]],brass);
    for(const dz of [-.413,.413]){
      rounded(-3.2,.467,z+dz,.529,.11,.82,cushion,.048);
      rounded(-3.47,.73,z+dz,.121,.38,.82,cushion,.053).rotation.z=.15;
      for(const d of [-.17,.17])ball(-3.405,.73,z+dz+d,.008,.015,.015,0x52382e);
    }
  }
  bench(15.8);bench(1.4);
  for(const z of [-.43,6.42,14.18,17.55])leafPot(-3.24,.006,z,1.14);
  // Window-side standing bar with built-in lighting and round swivel seats.
  shadow(-3.3,.005,10.25,.78,3.8,.60);
  rounded(-3.54,1.04,10.25,.58,.085,5.75,wood,.035);
  box(-3.29,.99,10.25,.021,.015,5.64,warmLamp);
  for(const z of [7.6,10.28,12.85])box(-3.62,.50,z,.23,1,.049,ink);
  for(const z of [8.14,9.34,10.96,12.1]){
    shadow(-2.87,.002,z,.42,.49,.5);
    turn(nickel,-2.87,0,z,[[0,.22,ink],[.036,.218],[.064,.135],[.08,.04],[.628,.031],
      [.65,.096],[.66,.196],[.68,.21]],0x62574e);
    loop(nickel,-2.87,.25,z,.17,.011,brass);
    pipe(nickel,[[-3.04,.25,z,.011],[-2.7,.25,z,.011]],brass);
    turn(clay,-2.87,.68,z,[[0,.20],[.017,.223],[.063,.216],[.079,.19],[.082,0]],0xa2724c);
    if(z===10.96||z===8.14)takeaway(-3.48,1.084,z-.13,z===10.96?milk:blue);
  }
  leafPot(-3.49,1.083,10.07,.36);
  // Brushed metal grille over perimeter heating, window seals and brass handrail.
  for(let i=0;i<136;i++)box(-3.847,.383,-1.92+i*.16,.16,.006,.032,ink);
  box(-3.83,.962,9,.055,.05,21.98,brass);
  for(let z=-2;z<20;z+=2)box(-3.861,.96,z,.089,.092,.062,ink);

  // The practice table sits along the glass, off the through route.
  box(-3.17, .755, 4.12, 1.23, .052, 2.46, 0x25445d);
  for (const x of [-3.75, -2.59]) {
    box(x, .784, 4.12, .014, .005, 2.4, milk);
    for (const z of [3.18, 5.06]) box(x, .368, z, .044, .736, .044, ink);
    cyl(x, .88, 4.12, .011, .011, .20, steel, 8);
  }
  for (const z of [2.93, 5.31]) box(-3.17, .784, z, 1.18, .005, .012, milk);
  box(-3.17, .784, 4.12, .009, .005, 2.4, milk);
  const net = panel(256, 40, g => {
    g.fillStyle = '#d9dfdb';
    g.fillRect(0, 0, 256, 4);
    g.fillStyle = '#c9d2d3ac';
    for (let x = 0; x < 256; x += 6) g.fillRect(x, 4, 1, 36);
    for (let y = 9; y < 40; y += 6) g.fillRect(0, y, 256, 1);
  });
  plane(-3.17, .88, 4.12, 1.17, .17, net);
  shadow(-3.17,.003,4.12,1.119,1.859,.47);
  for(const d of [-1,1]){
    const z=4.12+d*.942;
    for(const x of [-3.75,-2.59]){
      pipe(nickel,[[x,.22,z,.021],[x,.718,4.12+d*.262,.021]],ink);
      turn(nickel,x,.007,z,[[0,.047],[.035,.051],[.054,.031],[.107,.023]],ink,8);
      cyl(x,.739,4.12,.024,.024,.089,brass,12);
    }
    box(-3.17,.291,z,1.202,.034,.028,ink);
    box(-3.17,.708,z,.831,.05,.106,ink);
  }
  box(-2.586,.174,4.12,.027,.049,1.921,ink);
  box(-2.553,.714,4.12,.017,.041,2.43,0x163040);
  for(const [z,c] of [[3.48,0xb04c3a],[4.76,0xdcac41]]){
    const dir=z>4.12?1:-1;
    turn(clay,-2.87,.781,z,[[0,.072,ink,1,.087],[.004,.076,0xd4a274,1,.093],
      [.011,.076,0xd4a274,1,.093],[.012,.076,c,1,.093],[.016,.075,c,1,.092],[.016,0]],c);
    rounded(-2.87,.791,z+dir*.132,.038,.02,.128,wood,.009);
    box(-2.87,.802,z+dir*.142,.009,.002,.091,ink);
    shadow(-2.87,.781,z,.12,.143,.47);
  }
  finishSurfaces();

  ball(-2.98, .802, 3.53, .021, .021, .021, milk);
  shadow(-2.98,.783,3.53,.037,.036,.69);

  // Café shell: a curved fascia, a dark soffit and a separate blue reveal.
  // Keeping the centre open gives a view through to the equipment and the barista.
  box(3.02, 0.014, 10, 2.10, 0.028, 8.2, 0xb28666);
  box(3.97, 1.89, 10, 0.11, 3.58, 8.36, tiles);
  box(3.9, 0.13, 10, 0.07, 0.22, 8.28, ink);
  shadow(1.89,.003,9.91,.86,4.0,.62);
  // A single rolled aluminium profile around the two tangent quarter bends.
  // Continuous vertices avoid cracks and bright seams on the curved returns.
  const outline=[[3.91,6.05]];
  function corner(z,start){
    for(let i=0;i<=18;i++){
      const t=start-i*side/18;
      outline.push([2.08+.74*Math.cos(t),z+.74*Math.sin(t)]);
    }
  }
  corner(6.79,-side);
  corner(13.21,halfTurn);
  outline.push([3.91,13.95]);
  const lip=[[.11,3.019,ink],[.139,3.039,0x64564c],[.14,3.062,0xa29584],[.14,3.09,0xbcb19c],
    [.14,3.31,0xcac1b2],[.14,3.53,0xb9aa96],[.134,3.564,0xd3c5b7],[.11,3.58,0xb4a893],
    [-.16,3.58,0x665144],[-.16,3.017,0x6a6865],[-.135,2.994,0x595951],[-.06,2.994,ink]];
  const strip=[];
  sweep(pastry,outline.length,lip.length,(i,j)=>{
    const from=outline[Math.max(0,i-1)],to=outline[Math.min(i+1,outline.length-1)];
    const angle=Math.atan2(to[1]-from[1],to[0]-from[0]);
    const [x,z]=outline[i], [r,h,c]=lip[j];
    if(!j)strip.push([x+.081*Math.sin(angle),2.994,z-.081*Math.cos(angle),.024]);
    return [x-r*Math.sin(angle),h,z+r*Math.cos(angle),c];
  });
  pipe(blueLamp,strip,blue,8);
  plane(1.184,3.311,10.02,3.38,.389,wordmark,towardAisle);
  plane(2.978,3.31,14.098,1.98,.28,wordmark);
  // An illuminated ticker hangs inside the soffit over the espresso bar.
  const tick=panel(2048,64,g=>{
    g.fillStyle='#153acc';g.fillRect(0,0,2048,64);
    g.fillStyle='#f9f6ec';g.font='600 44px Onest,sans-serif';g.textAlign='center';
    for(let i=0;i<6;i++) {
      const x=i*2048/6;
      g.fillText('drinkit coffee',x+145,47,251);
      whale(g,x+284,11,45,'#fffae9');
    }
  });
  const map=new T.CanvasTexture(tick);
  map.colorSpace='srgb';map.anisotropy=4;
  const ribbon=new T.Mesh(new T.CylinderGeometry(.954,.954,.155,64,1,true),
    new T.MeshBasicMaterial({map}));
  ribbon.position.set(2.48,2.91,10.15);
  // The inside carries a separate print, readable from the counter.
  const inside = new T.Mesh(ribbon.geometry, new T.MeshBasicMaterial({map,side:1}));
  inside.position.copy(ribbon.position);
  inside.scale.x=-1;
  a.scene.add(ribbon,inside);
  loop(nickel,2.48,2.996,10.15,.953,.012,chrome,56);
  loop(nickel,2.48,2.824,10.15,.953,.012,chrome,56);
  for(const z of [6.8,8.25,11.6,13.15])cyl(1.47,3.66,z,.023,.023,.48,ink,8);
  for(const z of [9.44,10.86])for(const x of [1.84,3.12])cyl(x,3.44,z,.009,.009,.92,ink,8);
  for(let i=0;i<13;i++)box(1.52+i*.192,3.78,10,.12,.24,7.51,wood);
  box(3.76,3.391,10,.076,.031,7.89,warmLamp);

  // Bake the needle clusters and light spill together. Only the bulbs,
  // wire and glass ornaments need parallax when walking past the counter.
  function spruce(x,y,z,length,sags,depth) {
    const rng=noise(552+sags), width=length>5?(a.eco?1024:1792):(a.eco?896:1280);
    const h=t=>.5-.5*Math.cos(sags*tau*t);
    const drop=t=>depth*h(t)+.009*Math.sin(51*t);
    const bulbs=Math.floor(length*10);
    const rig=Array.from({length:bulbs},(_,i)=>{
      const t=(i+.25+rng()*.5)/bulbs;
      return [t,drop(t)+.071*(rng()-.42)];
    });
    const height=.25+depth, pixels=width/length;
    const sprigs=panel(width,Math.ceil(height*pixels),g=>{
      g.scale(pixels,pixels);g.translate(0,.118);
      g.lineCap='round';g.lineWidth=.064;g.strokeStyle='#112b25';
      g.beginPath();
      for(let i=0;i<=120;i++){
        const t=i/120;
        g.lineTo(.05+t*(length-.10),drop(t));
      }
      g.stroke();
      for(let layer=0;layer<3;layer++)for(let i=.086;i<length-.095;i+=.011+rng()*.015){
        const t=i/length,d=i<length*.5?-1:1;
        g.save();g.translate(i,drop(t)+.04*(rng()-.51));
        g.scale(d,1);g.rotate((i%.076>.038?1:-1)*(.21+rng()*1.08));
        const len=.044+rng()*.055;
        g.fillStyle=['#14271f','#1e4337','#2c5948'][layer];
        g.fillRect(0,-.002,len,.004);
        g.lineWidth=.0031;
        for(const s of [-1,1]){
          g.beginPath();
          for(let j=0;j<14;j++){
            const u=len*j/14;
            g.moveTo(u,0);
            g.lineTo(u+.013+rng()*.018,s*(.012+.017*rng())*(1-j/18));
          }
          g.strokeStyle=(s===1?['#0a241c','#15352b','#23533e']:['#193932','#375849','#628362'])[layer];
          g.stroke();
        }
        g.restore();
      }
      for(const [t,v] of rig){
        const glow=g.createRadialGradient(t*length,v,0,t*length,v,.076);
        glow.addColorStop(0,'#fff9c9');glow.addColorStop(.17,'#ffcb6799');
        glow.addColorStop(.44,'#ff972947');glow.addColorStop(1,'#ff9c2300');
        g.fillStyle=glow;g.fillRect(t*length-.076,v-.076,.152,.152);
      }
      // Trim the hidden side of the garland inside the solid worktop.
      if(y<1)g.clearRect(0,-.12,length,.066);
    });
    const bough=plane(x,y+.118-height/2,z,length,height,sprigs,towardAisle);
    bough.material.depthWrite=false;bough.material.map.anisotropy=4;
    for(const [i,[t,v]] of rig.entries()){
      const pz=z+length*(t-.5), py=y-v;
      turn(warmLamp,x-.012,py,pz,[[-.012,0],[0,.012],[.012,0]],milk,6);
      if(i%5!==2)continue;
      const bottom=y-drop(t)-.116;
      pipe(nickel,[[x,y-drop(t),pz,.002],[x-.02,bottom+.047,pz,.002]],gold,4);
      turn(nickel,x-.02,bottom,pz,[[-.04,0],[-.03,.027],[0,.041],[.029,.028],
        [.036,.011,gold],[.046,.01,gold],[.046,0,gold]],i%3===0?blue:i%3===1?gold:0xb53025,12);
    }
  }
  spruce(1.159,3.61,10.02,6.55,5,.068);

  // Return counter, stainless plinth and the smart pickup slots.
  box(1.88, 0.074, 9.91, 0.59, 0.148, 5.7, ink);
  rounded(1.86, 0.52, 9.91, 0.68, 0.78, 5.77, brushed,.047);
  rounded(1.83, 0.93, 9.91, 0.75, 0.075, 5.86, 0xe7daca,.019);
  box(1.51,.18,9.91,.026,.018,5.75,warmLamp);
  for (const z of [7.09, 8.48, 9.91, 11.35, 12.73])
    box(1.516, 0.55, z, 0.016, 0.70, 0.018, 0x686b68);
  // A continuous winter illustration printed on the three metal service doors.
  const polarNight=panel(1536,224,g=>{
    const sky=g.createLinearGradient(0,0,0,224);
    sky.addColorStop(0,'#071537');sky.addColorStop(.43,'#153998');sky.addColorStop(1,'#416be5');
    g.fillStyle=sky;g.fillRect(0,0,1536,224);
    // Aurora behind the skyline on the two outer panels.
    const ribbon=new Path2D('M0 74 C182 33 191 136 305 76 C390 31 420 34 490 74');
    const glow=new Path2D(ribbon);
    glow.bezierCurveTo(420,-16,390,-9,305,22);
    glow.bezierCurveTo(191,68,182,-18,0,24);
    for(const [x,dir] of [[0,1],[1536,-1]]){
      g.save();g.translate(x,16);g.scale(dir,1);
      g.fillStyle='#49dde236';g.fill(glow);
      g.lineWidth=4;g.strokeStyle='#76ffeeaa';g.stroke(ribbon);
      g.strokeStyle='#76ffee48';g.translate(0,-10);g.stroke(ribbon);
      g.restore();
    }
    const rng=noise(233);
    for(let i=0;i<240;i++){
      const px=rng()*1536,py=rng()*210;
      g.fillStyle=i%5?'#cde8ff9e':'#fff8c7';
      g.beginPath();g.arc(px,py,.65+rng()*1.93,0,tau);g.fill();
      if(i%12===0){g.fillRect(px-1,py-8,2,16);g.fillRect(px-6,py-1,12,2);}
    }
    // A lit winter skyline framing the wordmark on the service doors.
    for(const [x,y] of [[294,111],[1110,136],[1394,84]]){
      const glow=g.createRadialGradient(x,y,2,x,y,96);
      glow.addColorStop(0,'#ffdcae85');glow.addColorStop(1,'#f1a09000');
      g.fillStyle=glow;g.fillRect(x-96,y-96,192,192);
    }
    for(let x=6;x<1510;x+=39){
      if((x>446&&x<1038)||(x>1140&&x<1290)||(x>1340&&x<1450))continue;
      const y=82+rng()*62;
      g.fillStyle='#16235a';g.fillRect(x,y,38,193-y);
      g.fillStyle='#b1e0ff';g.fillRect(x,y-2,38,3);
      g.fillStyle='#4f7bc5';g.fillRect(x+30,y,8,185-y);
      for(let u=x+5;u<x+29;u+=8)for(let v=y+6;v<175;v+=11){
        g.fillStyle=rng()<.36?'#ffd17b':'#2b479e';
        g.fillRect(u,v,4,7);
      }
    }
    for(let i=0;i<3;i++){
      g.fillStyle=['#658be7','#aac8fb','#fdf9e9'][i];
      g.beginPath();g.moveTo(0,224);
      for(let px=0;px<=1540;px+=4)g.lineTo(px,168+i*17+14*Math.sin(px*.013+i*2)+8*Math.cos(px*.022+i));
      g.lineTo(1540,224);g.fill();
    }
    g.font='bold 72px Arial, sans-serif';g.textAlign='center';
    g.fillStyle='#0a205e';g.fillText('drinkit coffee',769,150,445);
    g.fillStyle='#fff9df';g.fillText('drinkit coffee',768,145,445);
    for(const px of [105,1200,1370])whale(g,px,84,px===1200?84:57,'#fffbe9');
    for(const px of [39,198,259,368,460,1075,1155,1313,1465,1508]){
      const scale=.5+rng()*.8;
      g.save();g.translate(px,182);g.scale(scale,scale);
      for(let i=0;i<4;i++){
        const r=14+7*i;
        g.fillStyle=i%2?'#fdf9ed':'#c1e3ff';
        g.beginPath();g.moveTo(0,-95+i*20);g.lineTo(-r,-62+i*23);g.lineTo(r,-62+i*23);g.fill();
        g.fillStyle='#486fbd82';g.beginPath();g.moveTo(0,-95+i*20);
        g.lineTo(0,-62+i*23);g.lineTo(r,-62+i*23);g.fill();
      }
      g.restore();
    }
    // Recessed enamel panels under the three swags, in the same print.
    for(let i=0;i<16;i++){
      const t=1-i/16;
      g.fillStyle='#040c26';g.globalAlpha=.82*t;g.fillRect(0,6*i,1536,6);
      g.globalAlpha=.47*t;g.fillRect(0,222-2*i,1536,2);
      for(const x of [0,522,1046,1536]){
        g.fillStyle='#040d21';g.globalAlpha=.78*t*t;g.fillRect(x+2*i,0,2,224);
        g.fillRect(x-2-2*i,0,2,224);
        g.fillStyle='#daf0ff';g.globalAlpha=.15*t*t;g.fillRect(x-5-5*i,0,5,224);
      }
    }
    g.globalAlpha=1;g.fillStyle='#d8edff88';
    for(const x of [0,522,1046])g.fillRect(x+3,0,3,224);
    g.fillStyle='#fdf3c7cd';g.fillRect(0,218,1536,2);
  });
  plane(1.511,.567,10.605,4.207,.611,polarNight,towardAisle);
  spruce(1.462,.876,10.605,4.224,3,.094);
  // Wall return with a vertical ceramic breeze screen behind the kiosks.
  // This breaks the long blank edge visible from the lift.
  rounded(3.848,1.82,13.94,.179,3.52,.23,ink,.028);
  for(let i=0;i<20;i++){
    const x=3.831, y=.13+i*.171;
    for(const d of [-1,1]){
      const X=x+d*.085;
      const pts=[];
      for(let j=0;j<=4;j++){
        const t=j*halfTurn/4;
        pts.push([X-.035*Math.cos(t),y+.059+.035*Math.sin(t),14.082,.006]);
      }
      for(let j=0;j<=4;j++){
        const t=halfTurn+j*halfTurn/4;
        pts.push([X-.035*Math.cos(t),y-.015+.035*Math.sin(t),14.082,.006]);
      }
      pts.push(pts[0]);
      pipe(nickel,pts,i%3?chrome:gold,5);
    }
  }
  const warmStone=surface(256,256,g=>{
    g.fillStyle='#c39776';g.fillRect(0,0,256,256);
    for(let i=0;i<3600;i++){
      g.fillStyle=i%3?'#3e2d2424':'#fff7dd3e';
      g.fillRect(rand()*256,rand()*256,1,1.2);
    }
    for(let i=0;i<8;i++){
      g.fillStyle='#825c42';g.fillRect(0,i*32,256,.42);
      g.fillRect(i*32,0,.42,256);
    }
  },.8);
  rounded(2.803,.0225,13.42,2.164,.045,1.29,warmStone,.017);
  leafPot(3.464,.047,13.72,.847);
  for(const z of [6.84,8.41,10,11.59,13.16]){
    cyl(3.553,3.235,z,.057,.062,.157,ink,12);
    cyl(3.553,3.492,z,.013,.013,.392,ink,8);
    cyl(3.553,3.154,z,.055,.055,.009,warmLamp,12);
  }
  for(const y of [.42,.703]){
    box(3.282,y,10.132,.033,.026,7.23,0x233141);
    for(let i=0;i<7;i++)rounded(3.255,y-.137,7.18+i*.92,.038,.023,.194,chrome,.009);
  }
  // Controlled under-counter highlights and a tiled return at pickup.
  box(1.51,.887,9.91,.039,.018,5.697,brass);
  box(1.514,.257,9.91,.032,.013,5.69,brass);
  rounded(2.852,.969,6.64,2.05,.065,.78,milk,.015);
  rounded(2.85,.52,6.64,1.98,.84,.72,brushed,.03);
  box(2.85,.051,6.64,1.87,.102,.64,ink);
  shadow(2.265,.003,6.76,.94,.59,.56);
  leafPot(2.103,1.003,6.584,.511);
  pitcher(2.59,1.003,6.64,1.12);
  pitcher(2.86,1.003,6.65,.85);

  sign(1.505, 0.69, 7.86, 1.17, 0.15, 'Выдача заказов', '#142c67', '#d2d0c7', towardAisle);


  function takeaway(x,y,z,c,parent) {
    const contact=shadow(x,y,z,.10,.10,.54);
    turn(clay,x,y,z,[[0,.049,c,.51],[.007,.056],[.16,.071],[.165,.073,pearl],
      [.17,.077,pearl],[.18,.076,pearl],[.184,.069,pearl],[.193,.064,pearl],[.195,.059,pearl],[.182,.054,pearl,.92],
      [.18,0,pearl,.9]],c);
    const ex=x>0?-1:1;
    const mark=panel(96,96,g=>whale(g,3,3,90,c===milk?'#3044bf':'#fff4d6'));
    const logo=plane(x+.065*ex,y+.097,z,.064,.064,mark,ex*side);
    const vent=ball(x+.058*ex,y+.194,z,.005,.002,.013,ink);
    parent?.add(contact,logo,vent);
  }
  function saucer(x,y,z,r){
    turn(clay,x,y,z,[[0,.055],[.007,.082,r,.7],[.022,.146],[.028,.15],
      [.033,.146],[.023,.098],[.019,.054,r,.76],[.02,0]],r,28);
  }
  function ceramic(x,y,z,c,s=1,dir=1){
    const profile=[[0,.045,c,.56],[.005,.046],[.017,.06],[.044,.076],[.08,.085],
      [.098,.085,pearl],[.104,.082,pearl],[.102,.078,pearl],[.083,.076,pearl,.92],[.038,.057,pearl,.74],[.022,0,pearl,.64]];
    turn(clay,x,y,z,profile.map(([h,r,k,p])=>[h*s,r*s,k,p]),c,24);
    const handle=[];
    for(let i=0;i<13;i++){
      const t=halfTurn*i/12;
      handle.push([x,y+s*(.061+.027*Math.cos(t)),z+dir*s*(.066+.062*Math.sin(t)),.009*s]);
    }
    pipe(clay,handle,c);
  }
  function latte(x,z,c,dir) {
    const y=.97;
    shadow(x,y,z,.205,.211,.46);
    saucer(x,y,z,pearl);
    ceramic(x,y+.019,z,c,1,dir);
    cyl(x,y+.11,z,.077,.077,.007,0x954e22,28);
    // Concentric milk arcs fan out from an off-centre pour.
    const foam=panel(256,256,g=>{
      const coffee=g.createRadialGradient(108,105,24,128,128,126);
      coffee.addColorStop(0,'#deb379');coffee.addColorStop(.83,'#b76729');coffee.addColorStop(1,'#e1a34b');
      g.beginPath();g.arc(128,128,126,0,tau);g.fillStyle=coffee;g.fill();
      g.translate(128,128);g.rotate(dir*.35);
      for(let j=0;j<7;j++){
        const w=92-j*10,h=78-j*9;
        g.fillStyle=j%2?'#ce874e':'#ffefd4';
        g.beginPath();g.moveTo(0,h);g.bezierCurveTo(-w*1.6,h*.5,-w,-h,0,-h*.5);
        g.bezierCurveTo(w,-h,w*1.6,h*.5,0,h);g.fill();
        g.translate(0,-7);
      }
      g.fillStyle='#ffefd4';g.beginPath();g.moveTo(0,-57);g.quadraticCurveTo(-7,68,0,151);
      g.quadraticCurveTo(9,65,0,-57);g.fill();
    });
    plane(x,y+.115,z,.151,.151,foam).rotation.x=-side;
  }
  function pitcher(x,y,z,s){
    shadow(x,y,z,.135*s,.125*s,.43);
    const profile=[[0,.071],[.012,.077],[.045,.079],[.127,.067],[.161,.07],
      [.176,.073],[.176,.068],[.14,.064],[.058,.064],[.036,0]];
    sweep(nickel,profile.length,24,(i,j,t)=>{
      const [h,r]=profile[i], spout=Math.max(0,Math.cos(t+2.55))**15*Math.max(0,(h-.114)/.062);
      const radius=r+spout*.03;
      return [x+s*radius*Math.cos(t),y+s*(h+spout*.022),z+s*radius*Math.sin(t),chrome,
        (i>6?.44:1)*(.83+.29*Math.cos(t*4)+.32*Math.sin(t*7))];
    });
    pipe(nickel,[[x,y+.149*s,z+.061*s,.01*s],[x,y+.145*s,z+.131*s,.01*s],
      [x,y+.069*s,z+.114*s,.011*s],[x,y+.046*s,z+.073*s,.009*s]],chrome);
  }
  for(let i=0;i<3;i++){
    const z=7.35+i*.54;
    rounded(1.75,.978,z,.43,.031,.45,navy,.012);
    rounded(1.529,.999,z,.022,.018,.38,i===1?blueLamp:0x7889a1,.006);
    sign(1.502,.817,z,.225,.082,'0'+(i+3),'#fff4e6','#273a57',towardAisle);
    if(i===1)takeaway(1.76,.995,z,blue);
  }
  // Takeaway lids and a walnut organiser for stirrers and napkins.
  for(let i=0;i<2;i++){
    const x=1.986,z=8.24+i*.22;
    turn(clay,x,.969,z,[[0,.053],[.006,.052],[.165,.069]],i?blue:milk);
    for(let j=0;j<9-i*4;j++) turn(clay,x,1.128+j*.014,z,[[0,.07],[.007,.073],[.013,.071]],i?blue:pearl);
  }
  rounded(1.884,1.05,8.845,.264,.17,.415,wood,.014);
  rounded(1.884,1.135,8.845,.236,.009,.385,ink,.004);
  for(let i=0;i<27;i++){
    const x=1.8+rand()*.16,z=8.7+rand()*.108;
    box(x,1.208+rand()*.026,z,.011,.197,.005,0xdfc79c).rotation.x=rand()*.29-.146;
  }
  for(let i=0;i<10;i++) box(1.843+i*.012,1.168,8.924,.011,.128,.169,pearl).rotation.z=i*.015-.09;
  latte(1.765,9.52,blue,-1);latte(1.79,10.047,0x33404a,1);
  pitcher(2.037,.968,9.22,.91);
  for(let i=0;i<6;i++)saucer(1.756,.971+.022*i,12.41,milk);
  leafPot(1.98,.97,12.59,.48);

  finishSurfaces();
  // Two decks of pastries. Each croissant is a bent, tapered tube with
  // overlapping laminations; the cut ganache cakes have three biscuit layers.
  const garnish=noise(2479);
  function croissant(x,y,z,scale,almond) {
    const path=[];
    for(let i=0;i<43;i++){
      const u=i/21-1, fold=i%6;
      const r=(.012+.046*(1-u*u))*[.87,.92,.99,1,.96,.91][fold]*scale;
      const crust=[0x9a461b,0xd67c34,0xffbc69,0xf5ae52,0xe99645,0xb65a25][fold];
      path.push([x-.087*u*u*scale,y+.018*scale+r*.57,z+u*.124*scale,
        r*(i===0||i===42?.13:.92),crust,.9+.14*rand(),r*1.16]);
    }
    pipe(pastry,path,0xdb8126,10);
    if(almond)for(let j=0;j<20;j++){
      const [px,py,pz,r]=path[8+Math.floor(27*garnish())];
      const t=garnish()*2.3-.78, dx=Math.sin(t), dy=Math.cos(t);
      const flake=[];
      for(const u of [-1,0,1])flake.push([px-r*dx+u*.011*dy,py+r*dy+u*.011*dx,pz+.004*u,
        u?.001:.003,milk,.89+garnish()*.12,u?.002:.008]);
      pipe(pastry,flake,pearl,5);
    }
  }
  function brioche(x,y,z,pistachio) {
    turn(pastry,x,y,z,[[0,.068,0x79391c],[.01,.099],[.036,.105],[.06,.099,0xbd5e1f],
      [.074,.098,0xad561e],[.086,.085,0xe3a45b],[.105,0]],0xdd8742,24,9);
    const icing=[];
    for(let i=0;i<=58;i++){
      const t=i*.32, r=.094*(1-i/59);
      icing.push([x+r*Math.cos(t),y+.113-.035*(r/.095)**2,z+r*Math.sin(t),
        .013+garnish()*.003, pistachio?0xffefd3:0x874222]);
    }
    pipe(pastry,icing,0xffecca,7);
    for(let i=0;i<14;i++){
      const t=garnish()*tau, r=garnish()*.082, px=x+r*Math.cos(t), py=y+.125-.035*(r/.095)**2;
      turn(pastry,px,py,z+r*Math.sin(t),[[0,.007],[.007,.005],[.01,0]],i%2?(pistachio?0x8ca235:0xecc288):0x733f19,5);
    }
  }
  function gateau(x,y,z,cream){
    const dark=0x451b14, sponge=0x80391f;
    turn(pastry,x,y,z,[[0,.082],[.008,.084],[.026,.082,sponge],[.027,.082,milk],[.035,.082,milk],
      [.036,.082],[.05,.082,sponge],[.051,.082,0xd68368],[.065,.082,0xd68368],
      [.066,.082],[.083,.082,sponge],[.09,.084,dark],[.103,.082],[.106,0]],dark,16);
    if(cream){
      const rosette=[];
      for(let i=0;i<31;i++){
        const u=i/30, r=.046*(1-u);
        rosette.push([x+r*Math.cos(i*.45),y+.115+.039*u,z+r*Math.sin(i*.45),.019*(1-u**6)]);
      }
      pipe(pastry,rosette,pearl,7);
    }
    for(let i=0;i<(cream?2:5);i++){
      const t=tau*(i+1)/5+garnish()*.21, px=x-(cream?.05:.036)*Math.sin(t), pz=z+.045*Math.cos(t);
      turn(clay,px,y+.104,pz,[[0,.017],[.016,.024],[.03,.019],[.038,.007],[.032,0]],i%2?0x991026:0xdb2934,9);
    }
    pipe(pastry,[[x+.042,y+.12,z,.007],[x+.014,y+.149,z+.037,.019],[x-.01,y+.157,z+.045,.001]],0x5c922d,6);
  }
  function caseLabel(z,title,price){
    const card=panel(360,108,g=>{
      g.fillStyle='#ffefd7';g.fillRect(0,0,360,108);
      g.fillStyle='#20253c';g.font='600 39px Onest,sans-serif';g.fillText(title,19,45,315);
      g.fillStyle='#825634';g.font='bold 34px Onest,sans-serif';g.fillText(price+' ₽',19,89);
      whale(g,295,54,40,'#1f49be');
    });
    plane(1.476,1.026,z,.252,.076,card,towardAisle);
  }
  const glassEdge=new T.MeshBasicMaterial({color:0xc6f2fd,transparent:true,opacity:.40,depthWrite:false});

  const caseZ=11.2;
  shadow(1.815,.969,caseZ,.51,1.49,.62);
  rounded(1.828,1.02,caseZ,.686,.098,2.0,0x27323b,.018);
  rounded(1.827,1.067,caseZ,.696,.027,2.01,brass,.012);
  for(const z of [caseZ-.976,caseZ+.976]){
    box(1.824,1.286,z,.635,.408,.006,sheet);
    for(const x of [1.525,2.122]){
      cyl(x,1.279,z,.009,.009,.452,steel,10);
      cyl(x,1.10,z,.018,.018,.042,brass,12);
    }
    box(1.823,1.489,z,.619,.026,.014,brass);
  }
  // Narrow trim keeps the showcase readable without hiding the desserts.
  for(const y of [1.09,1.292,1.497]){
    box(1.816,y,caseZ,.614,.013,1.96,y===1.09?ink:sheet);
    box(1.507,y,caseZ,.009,.009,1.953,glassEdge);
    box(1.546,y-.011,caseZ,.016,.014,1.948,warmLamp);
    box(2.108,y,caseZ,.018,.023,1.95,brass);
  }
  const glint=panel(512,128,g=>{
    const f=g.createLinearGradient(0,0,504,128);
    for(const [u,c] of [[0,'#def4ff12'],[.11,'#bbe1ff31'],[.21,'#b3daff02'],[.39,'#bbc7df15'],[.635,'#cef4ff07'],
      [.645,'#cef4ff29'],[.655,'#cef4ff03'],[.685,'#cef4ff04'],[.695,'#cef4ff21'],[.8,'#cef4ff03'],[1,'#c7e9f941']])
      f.addColorStop(u,c);
    g.fillStyle=f;g.fillRect(0,0,512,128);
    g.fillStyle='#ffeab537';g.fillRect(0,3,512,3);
  });
  const cover=plane(1.507,1.29,caseZ,1.955,.419,glint,towardAisle);
  cover.material.depthWrite=false;cover.renderOrder=2;
  const pastryShelf=[0,1].map(level=>surface(320,256,g=>{
    g.fillStyle=level?'#f9e6cb':'#ac7757';
    g.fillRect(0,0,320,256);
    for(let i=0;i<1900;i++){
      g.fillStyle=i%2?'#6c2b1418':'#fbe0ad21';
      g.fillRect(rand()*320,rand()*256,level?1:9,1);
    }
    for(const x of [80,240])for(const y of [64,192]){
      const f=g.createRadialGradient(x,y,0,x,y,76);
      f.addColorStop(0,'#2a0d05d9');f.addColorStop(.58,'#49241a82');f.addColorStop(1,'#56392200');
      g.fillStyle=f;g.fillRect(x-76,y-76,152,152);
    }
    for(let i=0;i<219;i++){
      g.fillStyle=i%2?'#5c24066d':'#fde5be80';
      g.fillRect(rand()*320,rand()*256,rand()*3,rand()*4);
    }
  },.71));

  for(let rack=0;rack<2;rack++){
    const y=1.097+.202*rack;
    for(let j=0;j<3;j++){
      const z=caseZ+(j-1)*.635;
      rounded(1.827,y+.011,z,.522,.023,.592,pastryShelf[rack],.009);
      for(const row of [-1,1])for(const offset of [-1,1]){
        const x=1.83+row*.118+(rand()-.5)*.021, pz=z+offset*.137+(rand()-.5)*.015;
        if(j===0)croissant(x+.016,y+.024,pz,.85+rand()*.15,rack);
        else if(j===1)brioche(x,y+.024,pz,rack);
        else gateau(x,y+.024,pz,rack);
      }
    }
  }
  finishSurfaces();
  caseLabel(10.565,'Круассан',180);
  caseLabel(11.2,'Синнабон',230);
  caseLabel(11.835,'Вишня и какао',260);

  box(2.03, 2.57, 7.92, 0.35, 0.36, 0.35, enamel);
  plane(1.85, 2.57, 7.92, 0.335, 0.35, cubeLogo, towardAisle);
  plane(2.03, 2.57, 8.10, 0.335, 0.35, cubeLogo);
  cyl(2.03, 3.21, 7.92, 0.013, 0.013, 0.93, ink, 8);

  // Back bar. Leave 2.65 / 9.4 completely clear for the character.
  box(3.62, .055, 10.12, .5, .054, 7.23, ink);
  box(3.62, 0.51, 10.12, 0.58, 0.9, 7.35, 0x535f68);
  box(3.61, 0.985, 10.12, 0.65, 0.06, 7.40, milk);
  plane(3.902, 2.45, 9.73, 1.65, .20, wordmark, towardAisle);
  for (let i = 0; i < 3; i++) {
    const z = 8.53 + i * .32, y = 2.79 + .15 * (i % 2);
    cyl(2.80, (3.9 + y) / 2, z, .009, .009, 3.9 - y, ink, 8);
    cyl(2.8,y-.148,z,.025,.025,.30,warmLamp,12);
    turn(nickel,2.8,y,z,[[0,.03],[.061,.03],[.084,.018],[.14,.017]],gold);
  }
  for (let i = 0; i < 7; i++) {
    const z = 7.18 + i * 0.92;
    box(3.302, .548, z, .068, .746, .86, steel);
  }
  // Multi-group espresso machine. Lapped stainless steel, brass brew heads,
  // wood portafilters, dial manometers, folding steam pipes and a cup rail.
  const charcoal=0x202126;
  function gauge(z){
    const dial=panel(128,128,g=>{
      g.translate(64,64);g.fillStyle='#ffead8';g.beginPath();g.arc(0,0,60,0,tau);g.fill();
      g.fillStyle='#25252a';
      for(let i=0;i<19;i++){g.rotate(.26);g.fillRect(-2,-56,4,i%3?7:13)}
      g.fillStyle='#ae2c16';g.fillRect(-2,-51,4,62);
    });
    cyl(3.135,1.56,z,.045,.045,.03,steel,20).rotation.z=side;
    plane(3.118,1.56,z,.079,.079,dial,towardAisle);
  }
  shadow(3.52,1.017,11.538,.484,.83,.62);
  rounded(3.53,1.061,11.54,.60,.096,1.232,ink,.028);
  rounded(3.68,1.326,11.54,.257,.47,1.21,brushed,.045);
  rounded(3.476,1.563,11.54,.646,.206,1.239,brushed,.052);
  rounded(3.148,1.56,11.54,.028,.118,1.092,charcoal,.013);
  box(3.28,1.455,11.54,.169,.012,1.04,warmLamp);
  for(const z of [11.314,11.766]){
    turn(nickel,3.376,1.345,z,[[0,.03],[.033,.036],[.04,.076],[.067,.083],
      [.072,.09,gold],[.101,.079],[.122,.086]],chrome);
    const d=z<11.5?-1:1;
    pipe(nickel,[[3.394,1.40,z,.012],[3.287,1.389,z+d*.036,.013],
      [3.26,1.386,z+d*.044,.021],[3.241,1.38,z+d*.055,.025,0x85451e],
      [3.11,1.366,z+d*.108,.028,0xa46739],[3.105,1.367,z+d*.11,.001,0x77401d]],chrome,10);
    for(let i=-2;i<=2;i++){
      const dz=z+i*.047;
      cyl(3.126,1.563,dz,.017,.017,.022,i===-1?blueLamp:warmLamp,12).rotation.z=side;
    }
    ceramic(3.352,1.121,z,pearl,.817,d);
  }
  gauge(11.54);
  for(const d of [-1,1]){
    const z=11.54+d*.562;
    rounded(3.62,1.32,z,.29,.45,.114,blue,.04);
    cyl(3.115,1.55,z,.046,.048,.083,ink,18).rotation.z=side;
    cyl(3.07,1.55,z,.027,.027,.017,steel,18).rotation.z=side;
    pipe(nickel,[[3.291,1.46,z,.015],[3.21,1.405,z,.012],
      [3.183,1.345,z+d*.046,.016,charcoal],[3.168,1.26,z+d*.128,.011],[3.188,1.19,z+d*.143,.009]],chrome);
    pipe(nickel,[[3.29,1.661,z,.009],[3.29,1.734,z,.008],[3.726,1.734,z,.008],[3.726,1.66,z,.008]],chrome);
  }
  for(let i=0;i<25;i++)box(3.389,1.115,10.989+i*.046,.327,.013,.024,steel);
  for(let i=0;i<6;i++)ceramic(3.437,1.666,11.087+i*.181,i%2?pearl:blue,.78);
  pipe(nickel,[[3.29,1.734,10.978,.009],[3.29,1.734,12.102,.009]],chrome);
  pitcher(3.366,1.017,12.36,.96);
  function grinder(z) {
    shadow(3.51,1.016,z,.314,.202,.42);
    rounded(3.50,1.044,z,.422,.054,.308,charcoal,.021);
    turn(clay,3.59,1.063,z,[[0,.136],[.212,.124],[.313,.127],[.343,.157],[.40,.147],
      [.43,.139],[.45,.111,chrome]],charcoal,24);
    loop(nickel,3.59,1.493,z,.126,.01,chrome);
    // Closed hopper with an uneven ellipsoid layer of visible roasted beans.
    turn(nickel,3.59,1.52,z,[[0,.07],[.162,.138],[.218,.142],[.218,0]],0x58392c);
    turn(sheet,3.59,1.497,z,[[0,.075],[.187,.15],[.309,.149]],0x888888,24);
    turn(clay,3.59,1.802,z,[[0,.162],[.026,.156],[.034,.118],[.035,0]],charcoal);
    for(let i=0;i<37;i++){
      const h=.025+rand()*.194, t=side+rand()*halfTurn, r=Math.min(.143,.065+h*.46);
      turn(pastry,3.59+r*Math.cos(t),1.515+h,z+r*Math.sin(t),
        [[0,.002],[.009,.013],[.017,0]],i%2?0x653a1c:0x492515,6);
    }
    rounded(3.444,1.398,z,.074,.121,.137,ink,.017);
    sign(3.405,1.405,z,.109,.065,z===10.49?'18.5 g':'17.0 g','#b7edff','#101835',towardAisle);
    turn(nickel,3.403,1.269,z,[[0,.034],[.057,.039],[.076,.054],[.096,.055]],chrome);
    for(const d of [-1,1])box(3.419,1.202,z+.047*d,.164,.015,.013,brass);
  }
  grinder(10.49);grinder(10.08);
  // Gusseted paper bags with crimped seals on lit shelves.
  function bag(z,y,c){
    sweep(pastry,5,16,(i,j,t)=>{
      const signed=v=>Math.sign(v)*Math.pow(Math.abs(v),.37);
      const dx=signed(Math.cos(t)),dz=signed(Math.sin(t));
      const [h,r,s,shade]=[[0,.082,.107,.63],[.03,.095,.114,1],[.20,.072,.126,1],
        [.276,.009,.121,.93],[.299,.009,.121,.81]][i];
      return [3.695+dx*r,y+h,z+dz*s,c,shade];
    });
    box(3.607,y+.119,z,.012,.09,.13,pearl);
    box(3.599,y+.122,z,.009,.014,.078,navy);
    box(3.599,y+.096,z,.01,.006,.056,brass);
    box(3.695,y+.299,z,.021,.01,.238,ink);
  }
  for (const y of [1.71,2.18]) {
    rounded(3.72,y,7.70,.46,.056,2.54,wood,.013);
    box(3.491,y-.035,7.70,.03,.016,2.46,warmLamp);
    for(let i=0;i<7;i++){
      const z=6.71+i*.318;
      if(i===5&&y>2){leafPot(3.67,y+.029,z,.354);continue}
      bag(z,y+.029,[0x2342c2,0xdfb57b,0x273b75,0x274fc6,0xc96b42,0x1d51af,0x1d51af][i]);
    }
  }
  for (let i=0;i<4;i++){
    const z=12.62+i*.237, fill=[0xa75823,0xba7b42,0x612d1c,0x802337][i];
    turn(nickel,3.54,1.018,z,[[0,.066],[.016,.071],[.24,.071],[.275,.065],[.319,.031],
      [.345,.026,brass],[.36,.031,ink],[.398,.014,ink]],fill,16);
    turn(clay,3.54,1.111,z,[[0,.072],[.103,.072]],milk);
    box(3.469,1.168,z,.011,.036,.052,navy);
    rounded(3.487,1.419,z,.148,.027,.038,ink,.01);
  }

  // A little menu illustration reads at countertop scale and does not
  // introduce a separate downloaded image or a live canvas animation.
  function drinkMenu(title, subtitle, dark) {
    return panel(256, 368, g => {
      const bg = g.createLinearGradient(0, 0, 230, 368);
      bg.addColorStop(0, dark ? '#2356c7' : '#be5134');
      bg.addColorStop(1, dark ? '#132450' : '#5c2225');
      g.fillStyle = bg;
      g.fillRect(0, 0, 256, 368);
      const rng=noise(dark?125:371);
      for(let i=0;i<65;i++){
        const x=rng()*256,y=44+rng()*205;
        g.fillStyle='#fff8d39e';
        g.beginPath();g.arc(x,y,.4+rng()*1.4,0,tau);g.fill();
        if(i%10===0){g.fillRect(x-1,y-6,2,12);g.fillRect(x-5,y-1,10,2);}
      }
      whale(g, 19, 15, 22, '#ffefc9');
      g.fillStyle = '#fff8e6';
      g.font = 'bold 18px Arial';
      g.fillText('drinkit', 49, 33);
      g.fillStyle = '#10132144';
      g.beginPath(); g.ellipse(135, 258, 76, 13, 0, 0, 2 * halfTurn); g.fill();
      const cupTone = g.createLinearGradient(64, 0, 183, 0);
      cupTone.addColorStop(0, dark ? '#b5c5d5' : '#bd885d');
      cupTone.addColorStop(0.37, dark ? '#fcf2dc' : '#ffcb8c');
      cupTone.addColorStop(1, dark ? '#a4a19a' : '#976245');
      g.fillStyle = cupTone;
      g.beginPath(); g.moveTo(59, 126); g.lineTo(76, 243);
      g.bezierCurveTo(86, 261, 161, 262, 177, 245); g.lineTo(194, 126); g.fill();
      g.beginPath(); g.ellipse(126, 125, 68, 21, 0, 0, 2 * halfTurn);
      g.fillStyle = '#f9e3be'; g.fill();
      g.beginPath(); g.ellipse(126, 124, 61, 15, 0, 0, 2 * halfTurn);
      g.fillStyle = dark?'#be8058':'#64352b'; g.fill();
      g.strokeStyle = '#ffeac4'; g.lineWidth = 3;
      if(dark)for (let i = 0; i < 4; i++) {
        g.beginPath(); g.ellipse(125, 123, 10 + i * 8, 2 + i * 2, -0.06, 0.2, 5.6); g.stroke();
      }else{
        for(const [x,y,r] of [[96,122,-.21],[123,113,.17],[127,127,-.12],[156,117,.4]]){
          g.save();g.translate(x,y);g.rotate(r);
          g.fillStyle='#daae8b';g.fillRect(-10,-6,20,13);
          g.fillStyle='#ffefd6';g.fillRect(-10,-8,20,10);g.restore();
        }
      }
      g.lineWidth=2.5;g.strokeStyle='#fffce378';
      for(const x of [94,121,152]){
        const y=50+rng()*26;
        g.beginPath();g.moveTo(x,97);
        g.bezierCurveTo(x+13,80,x-14,y+16,x,y);g.stroke();
      }
      whale(g, 103, 163, 48, dark ? '#243b96' : '#fff3d4');
      g.fillStyle = '#fff8ed'; g.font = 'bold 27px Arial'; g.fillText(title, 19, 307,224);
      g.fillStyle = '#fff0d6'; g.font = '20px Arial'; g.fillText(subtitle, 20, 337);
    });
  }
  const cocoaMenu = drinkMenu('Какао', '200 ₽', false);
  const espressoMenu = drinkMenu('Капучино', '160 ₽', true);
  for (const [z, artwork] of [[11.01, cocoaMenu], [12.00, espressoMenu]]) {
    box(3.845, 2.41, z, 0.15, 1.08, 0.77, ink);
    plane(3.763, 2.41, z, 0.715, 1.025, artwork, towardAisle);
  }
  for (const [z,artwork] of [[13.12,cocoaMenu],[13.77,espressoMenu]]) {
    shadow(2.108,.046,z,.525,.489,.59);
    turn(nickel,2.104,.017,z,[[.028,.221,ink],[.039,.225,ink],[.063,.192,ink],[.091,.192,chrome,.89],
      [.94,.192],[1.028,.187],[1.045,.171],[1.046,0]],chrome,28);
    turn(clay,2.104,1.052,z,[[0,.106],[.201,.064]],ink);
    box(1.905,.803,z,.021,.015,.185,ink);
    rounded(1.882,.933,z,.099,.149,.143,ink,.023);
    rounded(1.826,.945,z,.019,.062,.10,blueLamp,.008);
    const frame=rounded(2.05,1.397,z,.093,.667,.487,ink,.036);
    frame.rotation.z=-.233;
    const screen=plane(2.001,1.409,z,.439,.602,artwork,towardAisle);
    screen.rotation.set(0,towardAisle,-.233,'ZXY');
    ball(1.945,1.103,z,.009,.009,.009,warmLamp);
  }
  finishSurfaces();
  // Slide the lid, sleeve and contact shadow together along the worktop.
  const cup=new T.Group();
  cup.name='Стакан с собой';
  takeaway(1.61,.969,9.815,blue,cup);
  finishSurfaces(cup);
  a.scene.add(cup);
  return progress=>{
    cup.visible=progress!=null;
    if(cup.visible)cup.position.x=.486*(1-progress*progress*(3-2*progress));
  };
};
