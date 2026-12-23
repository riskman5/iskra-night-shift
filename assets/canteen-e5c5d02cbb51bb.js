/* Moscow, third floor. The serving stations are arranged around a walkable island. */
window.iskraCanteen = function (a) {
  const {T, box, cyl, ball, sign, sky} = a;
  const pi = Math.PI;
  const spruce = 0x254942, forest = 0x183a34;
  const charcoal = 0x252a29, cream = 0xf2e5ce, white = 0xfff8ea;
  const steel = new T.MeshStandardMaterial({color:0xbec9c8, metalness:.34, roughness:.34});
  const darkSteel = new T.MeshStandardMaterial({color:0x5d6b69, metalness:.27, roughness:.42});
  const brass = new T.MeshStandardMaterial({color:0xc9a468, metalness:.36, roughness:.37});
  const warm = new T.MeshBasicMaterial({color:0xffe6b2});
  const amber = new T.MeshBasicMaterial({color:0xffc058});
  let seed = 12031;
  function noise() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function surface(width, height, paint) {
    const canvas = document.createElement('canvas');
    const scale=a.eco&&width>=512?.75:1;
    canvas.width = width*scale; canvas.height = height*scale;
    const context=canvas.getContext('2d');
    context.scale(scale,scale);
    paint(context);
    const map = new T.CanvasTexture(canvas);
    if (T.SRGBColorSpace) map.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshStandardMaterial({map, roughness:.77});
    return material;
  }
  const floor = surface(1024,1024,g => {
    g.fillStyle = '#a59c8a'; g.fillRect(0,0,1024,1024);
    // Lay the aggregate in one pass, keeping the joints and brass at full contrast.
    const flecks=document.createElement('canvas');
    flecks.width=flecks.height=256;
    const mix=flecks.getContext('2d');
    for(const tone of ['#68483038','#fffcedb0','#88745858','#fef8e786','#42666350']){
      mix.fillStyle=tone;
      mix.beginPath();
      for(let i=0;i<380;i++){
        const x=noise()*256,y=noise()*256,r=.65+noise()**3*2.05;
        mix.moveTo(x-r,y);mix.lineTo(x+r*.38,y-r*.66);
        mix.lineTo(x+r,y+r*.46);mix.lineTo(x-r*.58,y+r*.7);mix.closePath();
      }
      mix.fill();
    }
    const colors = ['#d4cbbb','#d7cdbf','#d3c8b7','#d6ccbc','#d9d0c2'];
    for (let r=0;r<16;r++) for (let c=-1;c<16;c++) {
      const x = c*64 + (r%2)*32, y = r*64;
      g.fillStyle = colors[Math.floor(noise()*colors.length)]; g.fillRect(x+1,y+1,63,63);
      g.fillStyle='#fff8ed7a';g.fillRect(x+1,y+1,63,1);
    }
    g.fillStyle=g.createPattern(flecks,'repeat');g.fillRect(0,0,1024,1024);
    // Brass and malachite inlay follows the tray rail. Leave the outer aisle
    // in the lighter stone, so the seated diners and the stools read clearly.
    g.translate(512,512);
    // Continue the brass guide across the doorway to the tray stack.
    const gold=g.createLinearGradient(-300,210,300,320);
    ['#95662f','#f4d395','#b08243','#ffe9a4','#996728'].forEach((c,i)=>gold.addColorStop(i/4,c));
    for(const [width,ink] of [[16,gold],[11,'#275051']]){
      g.strokeStyle=ink;g.lineWidth=width;
      g.beginPath();g.moveTo(-156,513);g.lineTo(-156,270);g.stroke();
    }
    g.fillStyle='#e1c188';
    for(let y=301;y<512;y+=25){
      g.beginPath();g.moveTo(-156,y-5);g.lineTo(-153,y);g.lineTo(-156,y+5);g.lineTo(-159,y);g.fill();
    }
    for(const [d,w,c] of [[269,19,gold],[269,14,'#1f5049'],[274,1,'#56887b'],[285,2,'#916b3e'],[287,1,'#fff4d7']]){
      g.beginPath();g.roundRect(-d,-d,2*d,2*d,d-208);
      g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
    for(let j=0;j<4;j++){
      for(let i=-10;i<=10;i++){
        const x=i*20,y=269;
        g.fillStyle=i%3?'#d2b778':'#ffdf91';
        g.beginPath();g.moveTo(x-5,y);g.lineTo(x,y-3);g.lineTo(x+5,y);g.lineTo(x,y+3);g.fill();
      }
      g.save();g.translate(251,251);
      g.fillStyle='#214641';g.strokeStyle='#c8a767';g.lineWidth=2;
      g.beginPath();g.arc(0,0,18,0,pi*2);g.fill();g.stroke();
      g.fillStyle='#fdd88a';g.beginPath();
      for(let k=0;k<16;k++){
        const r=k%2?4:k%4?9:14;
        g.lineTo(Math.cos(k*pi/8)*r,Math.sin(k*pi/8)*r);
      }
      g.fill();g.restore();g.rotate(pi/2);
    }
  });
  floor.map.anisotropy=4;
  const oak = surface(512,256,g => {
    const gradient=g.createLinearGradient(0,0,512,48);
    gradient.addColorStop(0,'#ba8957');gradient.addColorStop(.35,'#d7af80');
    gradient.addColorStop(.8,'#c59865');gradient.addColorStop(1,'#c89e70');
    g.fillStyle=gradient;g.fillRect(0,0,512,256);
    for(let i=0;i<220;i++){
      const y=noise()*256, x=noise()*480-120, length=50+noise()*490;
      g.strokeStyle=i%4?'rgba(93,56,31,.16)':'rgba(255,237,196,.34)';
      g.lineWidth=.4+noise()*1.5;g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+length*.23,y-6,x+length*.7,y+6,x+length,y+noise()*2);
      g.stroke();
    }
  });
  const stone = surface(256,256,g=>{
    g.fillStyle='#e7e1d3';g.fillRect(0,0,256,256);
    for(let i=0;i<1300;i++){
      g.fillStyle=['#a39c90','#bdb3a3','#f7f3e5','#cabdab'][i%4];
      const x=noise()*256,y=noise()*256,r=noise()*2+.5;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+r*1.6,y+.5);g.lineTo(x+r,y+r);g.fill();
    }
  });

  // Terrazzo, oak door surrounds and acoustic ribs. The centre of the entrance stays open.
  const terrazzo=new T.Mesh(new T.PlaneGeometry(18.05,18.04,16,16),floor);
  terrazzo.rotation.x=-pi/2;
  terrazzo.position.z=-11;terrazzo.renderOrder=1;
  a.scene.add(terrazzo);
  box(0,3.98,-11,18.1,.16,18.07,charcoal);
  for(let x=-8.75;x<9;x+=.5) box(x,3.86,-11,.07,.10,17.92,0x353934);
  for (const sx of [-1,1]) {
    box(sx*6.5,1.94,-2.015,5,3.88,.12,cream);
    // The bridge looks onto the reverse side of the entrance wall.
    // Continue the tower cladding below the sill and beyond the transom.
    box(sx*6.51,0,-1.92,5,12,.06,0x162536);
    for(let i=0;i<8;i++){
      const x=sx*(4.32+i*.626);
      box(x,0,-1.881,.592,12,.046,i%2?0x334254:0x25374c);
      box(x-.27,0,-1.844,.038,12,.057,0x5d6878);
      if(i%3===1)box(x+.26,1.84,-1.84,.037,3.44,.036,warm);
    }
    for(const y of [-.09,3.84])box(sx*6.51,y,-1.835,5,.18,.102,charcoal);
    box(sx*4.06,1.8,-2.09,.12,3.6,.18,oak);
    // Keep the side piers and lintels, with open bays between them.
    box(sx*8.98,3.65,-11,.12,.58,18,0x31403c);
    box(sx*8.98,.41,-11,.12,.82,18,0x31403c);
    for(const [z,d] of [[-2.21,.42],[-8,.24],[-13.7,.24],[-19.64,.72]])
      box(sx*8.98,2.1,z,.12,2.65,d,0x31403c);
  }
  box(0,3.73,-20.02,18,.4,.12,0x25332f);
  for(const x of [-8.9,8.9])box(x,2.14,-20.02,.2,2.86,.12,0x25332f);
  // A continuous bank of windows looks onto the city beyond the far wall.
  a.polish(terrazzo,sky(0,2.18,-19.94,17.75,2.84),.22);
  for(let x=-8.25;x<=8.3;x+=1.65) box(x,2.18,-19.86,.075,2.84,.09,charcoal);
  box(0,3.52,-19.85,17.88,.12,.17,charcoal);
  box(0,1.1,-19.86,17.88,.055,.09,charcoal);
  box(0,.71,-19.83,17.95,.11,.34,oak);
  box(0,.33,-19.90,18,.65,.2,spruce);
  for(const sx of [-1,1]) {
    // Tall side panels, slatted dados, piers and wall washers between seating bays.
    for(let i=0;i<3;i++){
      const z=-5.15-i*5.7;
      sky(sx*8.88,2.11,z,5.46,2.56,-sx*pi/2);
      box(sx*8.86,2.13,z,.04,2.63,.068,charcoal);
      box(sx*8.76,3.43,z,.18,.12,5.55,charcoal);
      box(sx*8.86,.81,z,.05,.10,5.55,oak);
    }
    box(sx*8.903,.38,-11,.144,.76,17.92,oak);
    for(let i=0;i<4;i++){
      const z=-2.35-i*5.72;
      box(sx*8.69,1.95,z,.30,3.9,.26,stone);
      box(sx*8.51,2.68,z,.065,.51,.12,brass);
      box(sx*8.466,2.68,z,.035,.43,.075,warm);
    }
    for (const z of [-4.6,-10.65,-16.7]){
      cyl(sx*7.7,3.67,z,.018,.018,.49,charcoal,8);
      cyl(sx*7.7,3.36,z,.085,.33,.2,spruce,24);
      cyl(sx*7.7,3.256,z,.286,.286,.012,warm,24);
    }
  }

  // Framed graphic prints along the entrance tie the booths to the
  // counter colours. Use opaque canvas ink so they never occlude labels.
  for(const s of [-1,1]){
    const x=s*6.54;
    box(x,.529,-2.116,4.76,.94,.13,oak);
    box(x,1.02,-2.17,4.77,.028,.072,brass);
    for(let i=0;i<3;i++){
      const X=x+(i-1)*1.31;
      const canvas=document.createElement('canvas');
      canvas.width=a.eco?180:288;canvas.height=a.eco?245:392;
      const g=canvas.getContext('2d');
      g.scale(canvas.width/288,canvas.height/392);
      g.fillStyle=['#a44535','#22443f','#d69a56'][i];g.fillRect(0,0,288,392);
      g.fillStyle='#ffde93';g.beginPath();g.arc(169,136,83,0,pi*2);g.fill();
      g.lineWidth=5;g.strokeStyle='#e3bc76';
      g.beginPath();g.moveTo(-14,376);g.quadraticCurveTo(172,243,213,94);g.stroke();
      for(let j=0;j<12;j++){
        const t=j/12,dir=(j%2?1:-1)*s;
        const x=-14+372*t-145*t*t,y=376-266*t-16*t*t;
        g.fillStyle=(j+i)%2?'#f9efd6':'#6f995e';
        g.beginPath();g.ellipse(x+dir*27,y-(dir>0?5:37),47-12*t,14,-.61+dir*.965,0,pi*2);g.fill();
      }
      g.fillStyle='#fff4db';g.font='600 25px Onest,sans-serif';g.textAlign='right';
      g.fillText(['С ВЕТКИ','К СТОЛУ','С ЛЮБОВЬЮ'][i],262,357);
      a.rounded(X,2.14,-2.114,1.13,1.55,.083,oak,.016);
      box(X,2.14,-2.17,1.086,1.481,.03,cream);
      a.plane(X,2.14,-2.191,.964,1.312,canvas,pi);
    }
  }

  // Parametric crockery, folded leaves, rounded trays and metalwork. Each
  // counter contributes one indexed mesh, with the same batching for a
  // movable dish. Subtle vertex shading keeps the rim distinct in flat light.
  const porcelain = 0xfff1d8, rim = 0xc49953, ink = 0x184540;
  const chrome = 0xa2abb1, black = 0x202c2f, cherry = 0xc43220;
  const paint = new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.065,side:2});
  const colors = new Map();
  function modeller(parent=a.scene) {
    const xyz=[],rgb=[],tri=[];
    function vertex(x,y,z,c,f=1) {
      if(!colors.has(c))colors.set(c,new T.Color(c));
      const {r,g,b}=colors.get(c);
      xyz.push(x,y,z);rgb.push(r*f,g*f,b*f);
    }
    function join(n,open=false) {
      const o=xyz.length/3-n*2;
      for(let j=0;j<n-(open?1:0);j++){
        const i=o+j,k=o+(j+1)%n;
        tri.push(i,i+n,k,k,i+n,k+n);
      }
    }
    // A cross-section swept around the vertical axis. The first and last
    // rings may approach zero but retain a small radius for stable normals.
    function spin(x,y,z,c,profile,n=24,stretch=1) {
      if(a.eco&&n>=8)n=Math.round(n*.75);
      profile.forEach(([h,r,v=1,color=c],j)=>{
        for(let i=0;i<n;i++){
          const t=i*2*pi/n,shine=color===chrome?1+.15*Math.sin(t*7)+.11*Math.sin(t*13+.2):1;
          vertex(x+r*Math.cos(t),y+h,z+r*Math.sin(t)*stretch,color,v*shine);
        }
        if(j)join(n);
      });
    }
    function oval(x,y,z,w,h,d,c,n=8){
      spin(x,y,z,c,[[-h,.0001,.41],[-h*.65,w*.78,.59],[0,w,.91],[h*.67,w*.76,1.08],[h,.0001]],n,d/w);
    }
    // Offset square corners follow the same contour at every rim height.
    function rounded(x,y,z,w,d,r,c,profile,k=a.eco?3:4){
      profile.forEach(([h,inset,v=1,color=c],j)=>{
        for(let m=0;m<4;m++)for(let i=0;i<=k;i++){
          const theta=(m+i/k)*pi/2,rad=Math.max(.002,r-inset);
          vertex(x+Math.cos(theta)*rad+(m===0||m===3?1:-1)*(w/2-inset-rad),y+h,
                 z+Math.sin(theta)*rad+(m<2?1:-1)*(d/2-inset-rad),color,v);
        }
        if(j)join((k+1)*4);
      });
    }
    function plinth(x,y,z,w,h,d,r,c,bevel=.004,k=4) {
      rounded(x,y,z,w,d,r,c,[[0,bevel,.42],[bevel,0,.81],[h-bevel,0,.94],[h,bevel,1.12],[h,bevel*2,1]],k);
      const m=xyz.length/3,n=4*(k+1);
      vertex(x,y+h,z,c);
      for(let i=0;i<n;i++)tri.push(m,m-n+(i+1)%n,m-n+i);
    }
    // Circular rods with arbitrary end points. The elliptical section also
    // makes flattened utensil handles possible without individual draw calls.
    function rod(x,y,z,X,Y,Z,r,c,n=8,q=r) {
      const len=Math.hypot(X-x,Y-y,Z-z);
      if(len<.0001)return;
      const ux=(X-x)/len,uy=(Y-y)/len,uz=(Z-z)/len,f=Math.hypot(uy,ux);
      const ax=f?uy/f:1,ay=f?-ux/f:0;
      for(const h of [0,1]){
        for(let i=0;i<n;i++){
          const t=i*2*pi/n,cs=r*Math.cos(t),sn=q*Math.sin(t);
          vertex((h?X:x)+ax*cs+ay*uz*sn,(h?Y:y)+ay*cs-ax*uz*sn,(h?Z:z)+f*sn,c,.94+.15*Math.cos(t));
        }
      }
      join(n);
    }
    function leaf(x,y,z,length,w,up,angle,c) {
      const dx=Math.cos(angle),dz=Math.sin(angle);
      for(let i=0;i<5;i++){
        const t=i/4,s=Math.sin(t*pi),h=y+up*t+length*.23*s;
        for(const side of [-1,0,1]){
          const d=side*w*(.035+s);
          vertex(x+length*t*dx+d*dz,h+(side===0?.12*w:-.15*w)*s,z+length*t*dz-d*dx,c,(side===0?1.26:.8)*(.57+.59*t));
        }
        if(i)join(3,true);
      }
    }
    // Faceted paper window stars. The two folds catch different amounts of
    // light, with the bulb brightest at the centre.
    function star(x,y,z,r,side) {
      for(const d of [-1,1]){
        const start=xyz.length/3;
        vertex(x+(side?d*r*.23:0),y,z+(side?0:d*r*.23),0xfffbe4);
        for(let k=0;k<16;k++){
          const t=k*pi/8,l=r*(k%2?.34:k%4?.77:1);
          vertex(x+(side?0:l*Math.sin(t)),y+l*Math.cos(t),z+(side?l*Math.sin(t):0),k%2?0xff952d:0xffdb71);
          tri.push(start,start+1+k,start+1+(k+1)%16);
        }
      }
    }
    function finish(material=paint){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(tri);g.computeVertexNormals();
      parent.add(new T.Mesh(g,material));
    }
    function runner(turn,straight,r) {
      // The highlight follows the bent tube across all four corners.
      const light=[.67,.66,.9,.95,1.26,1.68,1.41,1.12,1.38,1.56,1.18,.88,.61,.45,.56,.67];
      const n=light.length;
      for(let segment=0;segment<=44;segment++){
        const quarter=Math.floor(segment/11)%4;
        const angle=(quarter+segment%11*.1)*pi/2;
        const x=quarter===0||quarter===3?straight:-straight,z=quarter<2?straight:-straight;
        for(let i=0;i<n;i++){
          const a=i*2*pi/n,d=turn+r*Math.cos(a);
          vertex(x+d*Math.cos(angle),.85+r*Math.sin(a),z-11+d*Math.sin(angle),chrome,light[i]);
        }
        if(segment)join(n);
      }
    }
    return {spin,oval,rounded,plinth,rod,runner,leaf,star,finish};
  }
  const shade=(x,z,rx,rz,y=.953,opacity=.44)=>a.shadow(x,y,z,rx,rz,opacity);
  const enamel = surface(512,256,g=>{
    g.fillStyle='#153837';g.fillRect(0,0,512,256);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++){
      const x=i*64,y=j*128,k=g.createLinearGradient(x,y,x+72,y+12);
      const col=['#336760','#396960','#306058','#407269'][Math.floor(noise()*4)];
      k.addColorStop(0,'#1c413d');k.addColorStop(.055,'#719584');k.addColorStop(.13,col);
      k.addColorStop(.79,col);k.addColorStop(.91,'#23514c');k.addColorStop(1,'#173937');
      g.fillStyle=k;g.fillRect(x+1,y+1,62,126);
      g.fillStyle='#f9fff54d';g.fillRect(x+3,y+1,58,2);
      for(let h=0;h<200;h++){g.fillStyle=h%2?'#ffffff0b':'#00000010';g.fillRect(x+noise()*62,y+noise()*126,2,2)}
    }
    const e=g.createLinearGradient(0,0,0,256);
    e.addColorStop(0,'#0e201f98');e.addColorStop(.15,'#ffb24018');e.addColorStop(.58,'#11393410');e.addColorStop(1,'#021c2684');
    g.fillStyle=e;g.fillRect(0,0,512,256);
  });
  enamel.roughness=.29;
  enamel.map.wrapS=1000;enamel.map.repeat.x=6;
  const marble=surface(1024,256,g=>{
    const tint=g.createLinearGradient(0,0,0,256);
    tint.addColorStop(0,'#c7bfad');tint.addColorStop(.12,'#dad6c8');tint.addColorStop(.85,'#dcd5c7');tint.addColorStop(1,'#bdb4a8');
    g.fillStyle=tint;g.fillRect(0,0,1024,256);
    for(const tone of ['#a7927c85','#6c727955','#fffcf28c','#7e63534c']){
      g.fillStyle=tone;g.beginPath();
      for(let i=0;i<1100;i++){
        const x=noise()*1024,y=noise()*256,r=.38+noise()**2*1.95;
        g.moveTo(x-r,y);g.lineTo(x,y-r);g.lineTo(x+r,y+.3*r);g.lineTo(x,y+r);g.closePath();
      }
      g.fill();
    }
  });
  marble.roughness=.38;marble.map.anisotropy=4;
  const led = new T.MeshBasicMaterial({color:0xffe6ae});
  // Deep green glazed tiles with a satin stone lip and a warm reveal.
  for(const s of [-1,1]){
    const z=-11+s*3.42;
    box(0,.097,z,7.53,.19,.76,charcoal);
    box(0,.47,z,7.77,.68,.94,enamel);
    box(0,.808,z,7.81,.026,.964,led);
    box(0,.842,z,7.84,.041,.986,oak);
    box(0,.87,z,7.86,.016,1,brass);
    box(0,.915,z,7.88,.075,1.02,marble);
    box(s*3.48,.105,-11,.76,.21,5.94,charcoal);
    box(s*3.48,.47,-11,5.9,.68,.90,enamel,pi/2);
    box(s*3.48,.808,-11,.92,.026,5.91,led);
    box(s*3.48,.842,-11,.94,.041,5.91,oak);
    box(s*3.48,.87,-11,.965,.016,5.91,brass);
    box(s*3.48,.915,-11,5.9,.075,.98,marble,pi/2);
    shade(0,z,6,1.4,0,.42);shade(s*3.48,-11,1.4,5,0,.42);
  }
  // Seamless tray track. Elbows bend around the four corners; support
  // brackets and turned standoffs hold the runners clear of the counter.
  const track=modeller();
  for(let i=0;i<3;i++)track.runner(.34-i*.093,3.858,.018);
  for(const s of [-1,1])for(const x of [-3.7,-2.1,-.7,.7,2.1,3.7]){
    track.rod(x,.69,-11+s*3.89,x,.82,-11+s*4.19,.024,0x4a5a58);
    track.rod(s*3.89,.69,-11+x,s*4.19,.82,-11+x,.024,0x4a5a58);
    for(const d of [4.012,4.105,4.198]){
      track.spin(x,.801,-11+s*d,rim,[[0,.013],[.033,.013]],8);
      track.spin(s*d,.801,-11+x,rim,[[0,.013],[.033,.013]],8);
    }
    box(x,.811,-11+s*4.025,.046,.023,.37,darkSteel);
    box(s*4.025,.811,-11+x,.37,.023,.046,darkSteel);
  }
  track.finish();


  // The cooks' prep bench and warming cabinet fill the working side of the servery.
  box(0,.098,-11.1,2.44,.19,1.05,darkSteel);
  box(0,.51,-11.1,2.50,.68,1.10,steel);
  box(0,.88,-11.1,2.57,.087,1.16,stone);
  for(const x of [-.80,0,.80]){
    box(x,.52,-10.540,.77,.57,.025,darkSteel);
    box(x,.52,-10.518,.738,.535,.023,steel);
    box(x,.71,-10.489,.27,.030,.038,charcoal);
  }
  a.rounded(.49,1.287,-11.36,1.21,.73,.60,darkSteel,.021);
  a.rounded(.49,1.30,-11.045,1.15,.61,.038,steel,.014);
  box(.41,1.31,-11.012,.81,.46,.042,charcoal);
  box(.41,1.31,-10.985,.72,.36,.025,0x4a3931);
  for(const y of [1.207,1.375]) {
    box(.41,y,-10.961,.69,.014,.026,steel);
    for(const x of [.16,.34,.54,.67])
      ball(x,y+.04,-10.960,.066,.030,.017,0xc4955b);
  }
  box(.91,1.46,-11.006,.155,.076,.035,0x243b37);
  sign(.91,1.46,-10.984,.142,.062,'175 °C','#ffbd62','#243b37');
  for(const y of [1.30,1.17])cyl(.91,y,-10.981,.047,.047,.043,charcoal,14).rotation.x=pi/2;
  box(.40,1.553,-10.966,.82,.039,.043,brass);
  box(-.67,.946,-10.95,.68,.054,.40,oak);
  for(let i=0;i<5;i++){
    const x=-.85+i*.086,z=-10.89+(i%2)*.10;
    ball(x,1.018,z,.065,.052,.059,i%3?0xc9583c:0xaf4834);
    cyl(x,1.073,z,.014,.021,.014,forest,6);
  }

  // An open timber canopy frames the kitchen without hiding the people or the dishes.
  for(const x of [-3.52,3.52]) {
    for(const z of [-7.65,-14.35]) {
      cyl(x,3.49,z,.022,.022,.826,charcoal,10);
      cyl(x,3.085,z,.077,.077,.07,brass,12);
    }
    box(x,2.92,-11,.18,.30,6.91,oak);
    box(x,2.762,-11,.065,.018,6.85,warm);
  }
  for(const z of [-7.54,-14.46]){
    box(0,2.92,z,7.21,.30,.18,oak);
    box(0,2.762,z,7.12,.018,.065,warm);
  }
  for(let x=-3.1;x<3.12;x+=.62) box(x,3.01,-11,.072,.10,6.88,oak);
  box(0,2.97,-7.40,3.85,.64,.14,spruce);
  sign(0,2.98,-7.319,3.55,.47,'СТОЛОВАЯ','#fff8ea','#254942');
  box(0,2.665,-7.312,3.85,.024,.038,brass);

  function garland(x1,x2,z,y) {
    const count=Math.ceil((x2-x1)*10);
    for(let i=0;i<=count;i++) {
      const t=i/count, x=x1+(x2-x1)*t;
      const dip=.08*Math.abs(Math.sin(t*pi*3));
      ball(x,y-dip,z,.116,.067,.072,[forest,spruce,0x305948][i%3]);
      if(i%4===0) ball(x,y-dip-.056,z+.050,.025,.025,.025,amber);
      if(i%11===1) ball(x,y-dip-.084,z+.040,.043,.054,.043,i%2?0xa73a30:brass);
    }
  }
  garland(-3.6,-1.96,-7.385,2.84);garland(1.96,3.6,-7.385,2.84);
  garland(-4.2,4.2,-19.72,3.43);

  // Back of the kitchen: no blank side of the warming oven is visible
  // from the salad or the pasta counter.
  const prep=modeller();
  for(const s of [-1,1]){
    const x=.49+s*.61;
    for(let i=0;i<13;i++)box(x,1.235+i*.02,-11.36,.018,.009,.38,charcoal);
    for(const z of [-11.55,-11.17]){
      cyl(x,1.585,z,.012,.012,.025,steel,8).rotation.z=pi/2;
      cyl(x,.99,z,.012,.012,.025,steel,8).rotation.z=pi/2;
    }
  }
  for(const x of [-.77,0,.77]) {
    a.rounded(x,.505,-11.66,.745,.562,.026,steel,.016);
    box(x,.691,-11.69,.251,.026,.059,charcoal);
  }
  for(let i=0;i<17;i++)box(.026+i*.058,1.331,-11.667,.021,.291,.018,charcoal);
  for(let i=0;i<7;i++)box(.40,1.10+i*.022,-11.677,.91,.01,.036,steel);
  const greens=[0x66913e,0x337046,0x7d9e36,0x548139];
  function herbPot(m,x,y,z,s) {
    m.spin(x,y,z,ink,[[0,.087*s,.54],[.134*s,.104*s,.94],[.143*s,.111*s,1.19,rim],[.154*s,.111*s,1,rim],
      [.154*s,.101*s,.78],[.137*s,.097*s,.5],[.136*s,.002,.25]]);
    for(let j=0;j<20;j++){
      const u=j*2.39,h=(.034+.18*noise())*s;
      m.leaf(x+.042*s*Math.cos(u),y+.136*s,z+.042*s*Math.sin(u),(.16*s-.57*h),.039*s,h,u,greens[j%4]);
    }
  }
  herbPot(prep,-.39,.923,-11.42,1.38);herbPot(prep,-.91,.923,-11.36,1.12);
  for(let i=0;i<3;i++){
    const x=.72+i*.16;
    prep.spin(x,.923,-10.73,porcelain,[[0,.065,.51],[.121,.064,.87],[.145,.052,1],[.146,.045,.58],[.124,.04,.48],[.124,.003,.48]],14);
    for(let j=0;j<5;j++)prep.rod(x+.006*j,1.049,-10.73,x-.05+j*.021,1.26+noise()*.08,-10.74,.005,chrome,5);
  }
  prep.finish();
  // Copper heat lamps, spun reflectors, braided leads and halo cards.
  const glow=document.createElement('canvas');
  glow.width=glow.height=192;
  const gl=glow.getContext('2d'),v=gl.createRadialGradient(96,96,.1,96,96,96);
  for(const [p,c] of [[0,'#ffecbbce'],[.28,'#ffaf5d55'],[.67,'#ff9b4524'],[1,'#ffb56600']])v.addColorStop(p,c);
  gl.fillStyle=v;gl.fillRect(0,0,192,192);
  const lamps=modeller();
  const stars=modeller(),halos=[];
  function windowStar(x,y,z,r,side) {
    stars.rod(x,3.42,z,x,y+r*.84,z,.005,rim,5);
    stars.star(x,y,z,r,side);
    warmLight(x,y,z,side?-Math.sign(x)*pi/2:0,r*3.9);
  }
  for(const s of [-1,1]){
    for(const z of [-5.15,-10.85,-16.55]){
      windowStar(s*8.67,1.74,z+.89,.27,true);
      windowStar(s*8.67,1.99,z-.89,.18,true);
    }
    for(let j=0;j<4;j++)windowStar(s*(.82+j*1.65),j%2?1.79:2.18,-19.74,j%2?.29:.18,false);
  }
  // The holiday string stays behind the tray runners, flush with the tile.
  for(const side of [false,true])for(const sign of [-1,1]){
    const length=side?5.78:7.6,depth=sign*(side?3.974:3.934),n=side?30:40;
    let last;
    for(let j=0;j<=n;j++){
      const p=length*(j/n-.5),y=.743-.173*Math.sin(pi*(j%10)/10);
      const x=side?depth:p,z=-11+(side?p:depth);
      if(last)lamps.rod(...last,x,y,z,.006,rim,5);
      if(j%2){
        stars.oval(x,y-.013,z,.022,.026,.022,0xffdf8a,6);
        warmLight(x,y-.014,z,side?pi/2:0,.186);
      }
      if(j%10===0)lamps.oval(x,y-.039,z,.043,.058,.043,j%20?0xa62321:rim);
      last=[x,y,z];
    }
  }
  stars.finish(new T.MeshBasicMaterial({vertexColors:true,side:2}));
  function warmLight(x,y,z,angle,size){
    halos.push([x,y,z,angle,size]);
  }
  for(const [x,z,rot] of [[-3.44,-9.87,-pi/2],[-3.44,-12.16,-pi/2],[-2.81,-14.4,pi],[-.98,-14.4,pi],
                           [1.12,-14.4,pi],[2.98,-14.4,pi],[3.42,-12.79,pi/2],[3.42,-11.19,pi/2],
                           [-3.61,-7.54,0],[-1.95,-7.54,0],[1.81,-7.54,0],[3.3,-7.54,0]]){
    const y=2.017;
    lamps.rod(x,y+.24,z,x,2.77,z,.009,black);
    lamps.spin(x,y,z,0xbd6e3d,[[0,.014,1.44],[0,.171,1.4],[.012,.186,1.15],[.026,.184,.91],[.036,.176,.73],
      [.079,.159,.89],[.135,.121,1.22],[.164,.068,1.11],[.169,.049,.46,black],
      [.222,.049,.93,black],[.23,.037,1.04],[.278,.018,.92,black]],20);
    cyl(x,y-.004,z,.17,.162,.014,warm,20);
    warmLight(x+.05*Math.sin(rot),y-.053,z+.05*Math.cos(rot),rot,.77);
  }
  lamps.finish();

  // Enamel cards raised behind the food. The number gives the direction
  // of the queue, while the price is legible even before entering a station.
  let number=0;
  function station(x,z,rotation,title,subtitle,lift=0) {
    const nx=Math.sin(rotation), nz=Math.cos(rotation),h=1.28+lift;
    for(const d of [-.34,.34]){
      cyl(x+d*nz,1.07+lift/2,z-d*nx,.014,.017,.24+lift,brass,12);
      cyl(x+d*nz,.966,z-d*nx,.033,.046,.026,brass,14);
    }
    a.rounded(x-nx*.027,h,z-nz*.027,1.109,.319,.047,brass,.019,rotation);
    const card=document.createElement('canvas'),scale=a.eco?.6:1;
    card.width=720*scale;card.height=200*scale;
    const g=card.getContext('2d');
    g.scale(scale,scale);
    const bg=g.createLinearGradient(0,0,20,206);
    bg.addColorStop(0,'#27514a');bg.addColorStop(1,'#102e2a');
    g.fillStyle=bg;g.fillRect(0,0,720,200);
    g.strokeStyle='#e7c68a';g.lineWidth=2;g.beginPath();g.roundRect(11,11,698,178,9);g.stroke();
    g.beginPath();g.arc(85,101,46,0,pi*2);g.stroke();
    g.fillStyle='#ffda91';g.font='600 44px Onest,sans-serif';g.textAlign='center';
    g.fillText('0'+(++number),85,116);
    g.textAlign='left';g.font='bold 72px Onest,sans-serif';g.fillStyle='#fffbef';
    g.fillText(title,162,100,527);
    g.fillStyle='#ffda91';g.font='600 41px Onest,sans-serif';g.fillText(subtitle,164,159,524);
    a.plane(x,h,z,1.083,.298,card,rotation);
  }
  station(-2.78,-7.97,0,'Подносы','НАЧАЛО ОЧЕРЕДИ',.08);
  station(-3.16,-8.67,-pi/2,'Приборы','ЛОЖКИ · ВИЛКИ · НОЖИ',.31);
  station(-3.15,-12.80,-pi/2,'Салат','160 ₽',.025);
  station(-1.85,-14.02,pi,'Тыквенный суп','180 ₽',.27);
  station(2.05,-14.02,pi,'Паста','290 ₽',.07);
  station(3.15,-12.05,pi/2,'Сырники','210 ₽',.05);
  station(3.14,-9.61,pi/2,'Касса','ОПЛАТА',.03);

  function tray(m,x,y,z,w,d,c) {
    m.plinth(x,y,z,w-.027,.011,d-.027,.041,c);
    m.rounded(x,y,z,w,d,.053,c,[
      [.001,.026,.48],[.005,.014,.57],[.027,.007,.94],[.031,0,.96],[.036,0,1.13],
      [.038,.012,1.22],[.036,.017,1.02],[.016,.027,.75],[.011,.038,.82]
    ],6);
  }
  const rack=modeller();
  for(let pile=0;pile<2;pile++){
    const x=-3.10+pile*.672,z=-7.55;
    shade(x,z,.49,.43,.953,.64);
    rack.plinth(x,.957,z,.64,.04,.55,.036,0x354240);
    const c=pile?0x316c60:0xbb7e44;
    for(let i=0;i<9-pile*3;i++)tray(rack,x+noise()*.01,.995+i*.029,z+noise()*.007,.606,.464,c);
    for(const s of [-1,1])for(const k of [-1,1]){
      const nx=x+.309*s,nz=z+.224*k;
      rack.spin(nx,.99,nz,chrome,[[0,.014,.44],[.195,.014],[.201,.008,1.21],[.201,.001]],8);
    }
  }
  function napkins(m,x,y,z){
    m.plinth(x,y,z,.225,.153,.241,.026,0x284943,.009);
    m.plinth(x,y+.153,z,.217,.015,.216,.019,rim);
    m.plinth(x,y+.168,z,.152,.003,.069,.021,black,.001);
    for(let i=0;i<11;i++){
      const angle=(i-5)*.11;
      m.rod(x,y+.17,z+angle*.042,x,y+.26-Math.abs(angle)*.041,z+angle*.144,.067,porcelain,8,.005);
    }
  }
  napkins(rack,-1.761,.957,-7.47);herbPot(rack,-1.447,.957,-7.64,.94);
  shade(-1.66,-7.57,.43,.32);
  rack.finish();

  // The menu is printed on the birch counter stand facing people arriving for lunch.
  const menu=document.createElement('canvas');
  menu.width=a.eco?380:760;menu.height=a.eco?290:580;
  const g=menu.getContext('2d');
  if(a.eco)g.scale(.5,.5);
  g.fillStyle='#ffefd5';g.fillRect(0,0,760,580);
  g.fillStyle='#254942';g.fillRect(24,22,712,536);
  g.fillStyle='#ffc95f';g.font='600 28px sans-serif';g.fillText('31 ДЕКАБРЯ',62,77);
  g.fillStyle='#fff5de';g.font='600 72px Georgia, serif';g.fillText('Сегодня на обед',58,165);
  g.fillStyle='#abc0a9';g.fillRect(60,194,635,2);
  [['Салат',160],['Тыквенный суп',180],['Паста',290],['Сырники',210]].forEach(([name,price],i)=>{
    const y=275+i*73;
    g.font='42px sans-serif';g.fillStyle='#fff5e3';g.fillText(name,62,y);
    g.textAlign='right';g.fillText(price+' ₽',696,y);g.textAlign='left';
  });
  box(.63,.983,-7.72,.87,.06,.24,oak);
  box(.63,1.304,-7.75,.90,.68,.054,oak);
  a.plane(.63,1.306,-7.718,.87,.65,menu,0);
  // Three perforated steel cups. Individual utensils are splayed slightly
  // so their profiles remain clear even from eye level across the counter.
  const tools=modeller();
  shade(-3.54,-8.70,.49,.93,.953,.64);
  a.rounded(-3.54,.99,-8.7,.54,.07,1.14,oak,.016);
  for(let k=0;k<3;k++){
    const x=-3.55,z=-9.05+k*.35;
    tools.spin(x,1.024,z,chrome,[[0,.126,.42],[.012,.133,.76],[.034,.133,1],[.176,.145,1.08],[.18,.151,.83],
      [.19,.151,1.43],[.192,.134,1.11],[.181,.132,.52],[.156,.128,.26],[.152,.001,.12]],28);
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const u=pi*.555+i*.295+j*.061,r=.137+j*.004;
      tools.oval(x+Math.cos(u)*r,1.079+j*.048,z+Math.sin(u)*r,.008,.009,.008,0x354548,5);
    }
    for(let i=0;i<8;i++){
      const u=i*2.39,t=(i-3.5)/3.5,px=x+Math.sin(u)*.072,pz=z+t*.129,h=1.288+.053*noise();
      tools.rod(x+(px-x)*.74,1.17,z+t*.073,px,h,pz,.008,chrome,8,.011);
      if(k===0)tools.oval(px,h+.046,pz,.012,.055,.034,chrome,12);
      if(k===1){
        tools.oval(px,h+.011,pz,.009,.018,.024,chrome);
        for(let j=-1.5;j<=1.5;j++){
          const Z=pz+j*.013;
          tools.rod(px,h+.017,Z,px+.011,h+.094,Z+t*.016,.0039,chrome,6);
        }
      }
      if(k===2){
        tools.rod(px,h-.008,pz,px,h+.104,pz+.014,.005,chrome,8,.017);
        tools.oval(px,h+.104,pz+.014,.005,.014,.017,chrome);
      }
    }
  }
  napkins(tools,-3.49,.955,-9.521);shade(-3.49,-9.52,.23,.22);
  herbPot(tools,-3.42,.955,-10.07,1.2);
  tools.finish();

  // Shared china profiles and garnishes for the servery and the player's meal.
  function centerpiece(m,x,y,z,s) {
    const h=y+s*.11;
    m.spin(x,y,z,ink,[[0,.083*s,.51],[.071*s,.108*s],[.082*s,.112*s,1.31,rim],[.091*s,.111*s,.84,rim],[.092*s,.001,.48]],14);
    for(let k=0;k<13;k++){
      const u=k*2.399;
      m.leaf(x,y+.08*s,z,s*(k%2?.17:.123),.041*s,(.027+k*.009)*s,u,[0x234538,0x3d7953,0x41654c][k%3]);
      if(k%2){
        const X=x+.118*s*Math.cos(u),Z=z+.118*s*Math.sin(u);
        m.oval(X,h+.039*s,Z,s*.032,s*.036,s*.032,k%3?0xcb1f2b:rim,7);
        m.oval(X,h+.074*s,Z,.009*s,.005*s,.009*s,porcelain,5);
      }
    }
    m.spin(x,h,z,0xb9312d,[[0,.061*s],[.138*s,.061*s],[.15*s,.064*s,1.3,rim],[.158*s,.054*s,.92,rim],[.157*s,.002,1,white]],15);
    ball(x,h+.184*s,z,.014*s,.034*s,.014*s,warm);
    warmLight(x,h+.181*s,z,Math.abs(x)>3?Math.sign(x)*pi/2:0,.48*s);
  }
  // A bowl of mandarins by the cashier and a second one by the trays.
  function mandarins(m,x,z){
    shade(x,z,.449,.434,.953,.53);
    m.spin(x,.956,z,ink,[[0,.14,.46],[.022,.178,.72],[.098,.284],[.124,.30,1.25,rim],[.132,.29,1,rim],
      [.126,.281,.85,porcelain],[.042,.15,.72,porcelain],[.043,.001]],22);
    for(let i=0;i<13;i++) {
      const u=i<8?i*pi/4:i*pi/2+.4,t=i<8?.198:i<12?.103:0;
      const px=x+Math.cos(u)*t,pz=z+Math.sin(u)*t,h=i<8?1.09:i<12?1.189:1.281;
      m.oval(px,h,pz,.077,.064,.077,[0xf18717,0xea6517,0xf3a020][i%3],9);
      m.oval(px,h+.063,pz,.013,.005,.014,forest,5);
      if(i%3===0)m.leaf(px,h+.062,pz,.105,.032,.005,u+.7,greens[1]);
    }
  }
  const fruit=modeller();
  mandarins(fruit,3.555,-10.017);
  mandarins(fruit,-.62,-7.502);
  centerpiece(fruit,1.626,.954,-7.472,1.58);
  fruit.finish();

  function china(m,x,y,z,r,deep=false,covered=false) {
    const h=(deep?.72:.158)*r;
    const profile=[[0,.57*r,.47],[.08*h,.59*r,.62],[.16*h,.67*r,.92],
      [.6*h,.86*r,.94],[.88*h,.97*r,.98],[.91*h,.998*r,1.12],[h,r,1.2],[1.02*h,r*.978,1.08],
      [h,.96*r,.91,ink],[.99*h,.939*r,.89,ink],[.94*h,.914*r,.99],
      [.56*h,.774*r,.84],[.28*h,.621*r,.95],[.28*h,.002,1.02]];
    // In the stack only the rim and outer wall are exposed.
    m.spin(x,y,z,porcelain,covered?profile.slice(0,11):profile,28);
    return y+h;
  }
  function plates(m,x,z,count,r,deep=false) {
    shade(x,z,r*1.52,r*1.48,.953,.53);
    for(let i=0;i<count;i++)china(m,x+i*.0007,.957+i*(deep?.047:.024),z+i*.001,r,deep,i<count-1);
  }
  function tomato(m,x,y,z,r){
    m.oval(x,y,z,r,r*.79,r,cherry,9);
    m.oval(x-.28*r,y+.655*r,z+r*.28,r*.23,r*.08,r*.13,0xff9459,5);
    for(let j=0;j<3;j++)m.leaf(x,y+.775*r,z,r*.7,r*.13,-r*.17,j*2.094,greens[1]);
  }
  function feta(m,x,y,z,r) {
    m.plinth(x,y,z,r,r*.73,r*.9,r*.144,0xfff3cc,r*.12,1);
  }
  function saladBed(m,x,y,z,r,d,round,qty) {
    if(!round)for(let i=0;i<7;i++)for(let j=0;j<8;j++){
      const dx=x+(i-3)*r/3,dz=z+(j-3.5)*d/3.5;
      m.oval(dx,y+.009,dz,.054,.021+noise()*.021,.055,greens[(i+2*j)%4],6);
      m.leaf(dx,y+.016,dz,.05,.024,.035,i+j,greens[(i+j)%4]);
    }
    const s=round?.021:.045;
    for(let i=0;i<qty;i++){
      const u=i*2.399,t=Math.sqrt((i+.5)/qty);
      const px=x+r*(round?t*Math.cos(u):(noise()*2-1));
      const pz=z+d*(round?t*Math.sin(u):(noise()*2-1));
      const h=y+s*((round?(1-t):.33)*.8+noise()*.3);
      for(let j=0;j<3;j++){
        m.leaf(px,h-.39*s,pz,(.74+noise())*s,.55*s,s*(.42+.75*noise()),u+j*2.094,greens[(i+j)%4]);
      }
      if(i%5===1)tomato(m,px,h+.81*s,pz,s*.91);
      else if(i%4===2)feta(m,px,h+.59*s,pz,s*1.11);
      else if(i%3===0)m.spin(px,h+.86*s,pz,0x392536,[[-.42*s,.22*s],[0,.52*s],[.33*s,.38*s],[.35*s,.19*s,1.42],[.09*s,.15*s,.2]],8,.81);
      else if(i%5===3){
        m.spin(px,h+.47*s,pz,ink,[[0,s*.71],[.42*s,.79*s],[.44*s,.69*s,1,0xc0cf71],[.46*s,.01*s,1.2,0xdfeb97]],10);
      }
    }
  }
  const vegetables=modeller();
  for(let k=0;k<2;k++) {
    const z=-12.36-k*.80;
    shade(-3.52,z,.51,.55,.953,.64);
    vegetables.plinth(-3.52,.957,z,.59,.071,.723,.049,chrome);
    vegetables.rounded(-3.52,1.016,z,.632,.754,.058,chrome,[
      [0,.001,.64],[.02,0,1.24],[.035,.007,1.27],[.035,.029,1],[.031,.04,.68],[.013,.051,.48]]);
    vegetables.plinth(-3.52,1.028,z,.536,.009,.66,.039,0x38551f);
    saladBed(vegetables,-3.52,1.039,z,.20,.27,false,52);
  }
  for(const s of [-1,1]){
    vegetables.rod(-3.30,1.262,-12.558,-3.51,1.101,-12.52+s*.065,.012,chrome);
    vegetables.oval(-3.51,1.101,-12.52+s*.065,.033,.026,.043,chrome);
  }
  plates(vegetables,-3.50,-11.65,7,.205);
  function oil(m,x,y,z,h,c){
    m.spin(x,y,z,c,[[0,.052,.39],[.018,.062,.76],[h*.58,.062],[h*.64,.059],[h*.715,.023],[h*.84,.022],
      [.84*h,.025,1,black],[h*.97,.026,1,rim],[h*.98,.025,1,black],[h,.001,1,black]],14);
    m.spin(x,y,z,porcelain,[[h*.14,.063],[h*.17,.063,1,rim],[h*.24,.063],[h*.51,.063],[h*.53,.063,1,rim]],14);
  }
  for(const [x,z,c] of [[-3.46,-11.142,0x6a6b22],[-3.61,-11.184,0x352824],[-3.44,-10.984,ink]]){
    oil(vegetables,x,.955,z,.34,c);
  }
  vegetables.finish();

  // A small cloud of back-lit steam curls above the soup on both sides.
  const vapor=document.createElement('canvas');
  vapor.width=256;vapor.height=384;
  const steam=vapor.getContext('2d');
  for(let strand=0;strand<8;strand++){
    for(let i=0;i<24;i++){
      const t=i/24,x=42+strand*23+22*Math.sin(10*t+strand*.86),y=384-348*t,r=13+24*t;
      const gradient=steam.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,'rgba(255,244,227,'+.092*(1-t)+')');gradient.addColorStop(1,'#fff0');
      steam.fillStyle=gradient;steam.fillRect(x-r,y-r,2*r,2*r);
    }
  }
  const steaming=a.plane(-1.92,1.526,-14.53,.61,.49,vapor,pi);
  steaming.material.depthWrite=false;
  function pumpkin(m,x,y,z,r){
    m.spin(x,y,z,0xe68826,[[-.032,r,.61],[0,r,.76],[.002,r*.95,1.06],[.002,.001,1.02]],32);
    let last;
    for(let j=0;j<=54;j++){
      const u=j*.26,d=r*(.14+.011*j),X=x+Math.cos(u)*d,Z=z+Math.sin(u)*d*.89;
      if(j)m.rod(last[0],y+.003,last[1],X,y+.003,Z,r*(.019+.013*Math.sin(u)),0xffeeaf,6);
      last=[X,Z];
    }
    for(let j=0;j<18;j++){
      const u=j*2.39,t=r*.65*Math.sqrt(j/18),px=x+Math.cos(u)*t,pz=z+Math.sin(u)*t;
      if(j%5===0)m.plinth(px,y+.002,pz,r*.154,r*.089,r*.163,r*.02,0xbb6724,r*.014,1);
      else m.leaf(px,y+.005,pz,r*.15,r*.049,r*.028,u,greens[j%3]);
    }
  }
  const tureen=modeller(),xs=-1.92,zs=-14.54;
  shade(xs,zs,.56,.47,.953,.71);
  tureen.spin(xs,.953,zs,black,[[0,.238,.58],[.031,.273,.74],[.068,.305,.88],[.133,.352],[.15,.356,.85],
    [.16,.344,.66,rim],[.164,.341,.41,chrome],[.187,.347,.78,chrome],[.287,.351,1.26,chrome],
    [.302,.366,.86,chrome],[.315,.369,1.23,chrome],[.325,.359,1.15,chrome],
    [.324,.334,.89,chrome],[.297,.325,.69,chrome],[.262,.327,.48,chrome]],38);
  pumpkin(tureen,xs,1.252,zs,.325);
  for(const s of [-1,1]){
    for(const j of [-1,1])tureen.rod(xs+s*.331,1.196,zs+j*.06,xs+s*.447,1.229,zs+j*.086,.016,rim);
    tureen.rod(xs+s*.447,1.229,zs+.095,xs+s*.447,1.229,zs-.095,.029,black);
  }
  tureen.oval(xs-.23,1.249,zs+.037,.066,.028,.061,chrome);
  tureen.rod(xs-.22,1.255,zs+.037,xs-.27,1.416,zs+.04,.009,chrome);
  tureen.rod(xs-.27,1.416,zs+.04,xs-.366,1.586,zs+.031,.019,black);
  tureen.oval(xs,1.052,-14.872,.068,.024,.021,black);
  tureen.oval(xs,1.059,-14.893,.024,.007,.008,0xf37c39);
  shade(-1.136,-14.50,.437,.418);
  tureen.spin(-1.136,.953,-14.50,chrome,[[0,.28,.66],[.008,.308,.94],[.024,.306,1.2],[.037,.27,.87],
    [.069,.231,1.03],[.083,.113,1.15],[.086,.034,.69],[.091,.028,.78,black],[.113,.044,1,black],[.131,.045,1,black],[.136,.001,1,black]],30);
  plates(tureen,-2.681,-14.51,5,.192,true);
  // Slashed, flour-dusted rolls on a fluted wooden bread board.
  shade(-3.411,-14.418,.436,.53,.953,.53);
  tureen.plinth(-3.411,.955,-14.418,.626,.047,.754,.042,0x995531);
  for(let i=0;i<6;i++){
    const x=-3.554+i%2*.282,z=-14.652+Math.floor(i/2)*.234;
    tureen.oval(x,1.044,z,.134,.082,.102,i%3?0xc27028:0x9e4f20,11);
    for(let k=-1;k<=1;k++){
      const h=1.126-.009*Math.abs(k),u=x+.052*k;
      tureen.rod(u-.025,h-.022,z-.053,u,h,z,.009,0xffd88a,6);
      tureen.rod(u,h,z,u+.025,h-.022,z+.053,.009,0xfac471,6);
    }
  }
  tureen.finish();

  // Twisted tagliatelle ribbons, cherry tomatoes and fresh basil.
  function tagliatelle(m,x,y,z,r,qty){
    m.spin(x,y,z,0xb45720,[[-.013,r*.93,.36],[0,r],[.012,.003]],20);
    for(let i=0;i<21;i++){
      const u=i*2*pi/21;
      const px=x+r*.819*Math.cos(u),pz=z+r*.819*Math.sin(u);
      m.leaf(px,y+.01,pz,.16*r,.048*r,.041*r,u+pi*.43,i%3?greens[1]:porcelain);
    }
    const s=qty>5?r*.298:r*.405;
    for(let i=0;i<qty;i++){
      const u=i*2.39,t=r*.74*Math.sqrt(i/qty),cx=x+t*Math.cos(u),cz=z+t*Math.sin(u);
      let X,Y,Z;
      for(let j=0;j<=39;j++){
        const a=j*.654+u,k=j/39,l=s*(.88+.09*Math.sin(j+u)-.34*k);
        const px=cx+l*Math.cos(a),pz=cz+l*.88*Math.sin(a),py=y+s*(.126+k*.53+.094*Math.sin(a*2+u));
        if(j)m.rod(X,Y,Z,px,py,pz,s*.153,i%2?0xffbd54:0xf1a13c,5,s*.098);
        X=px;Y=py;Z=pz;
      }
      if(i%2===0)tomato(m,cx,y+s*.80,cz,s*.49);
      if(i%2===1){
        m.leaf(cx,y+s*.69,cz,s*.86,s*.35,s*.31,u,greens[1]);
        m.leaf(cx,y+s*.69,cz,s*.91,s*.27,s*.26,u+2.35,greens[0]);
      }
      for(let j=0;j<4;j++){
        const px=cx+(noise()-.5)*s,pz=cz+(noise()-.5)*s;
        m.rod(px,y+.814*s,pz,px+s*.216,y+.841*s,pz+(noise()-.5)*s*.316,s*.026,porcelain,4);
      }
    }
  }
  const skillets=modeller();
  for(let k=0;k<2;k++){
    const x=1.66+k*.879,z=-14.53;
    const mist=new T.Mesh(steaming.geometry,steaming.material);
    mist.position.set(x,1.31,z);
    mist.scale.set(.47,.35,1);mist.rotation.y=pi+k*.4;
    a.scene.add(mist);
    shade(x,z,.56,.446,.953,.64);
    skillets.spin(x,.953,z,black,[[0,.26,.4],[.012,.268,.67],[.044,.317],[.106,.351],[.112,.356,1,chrome],
      [.117,.348,1,chrome],[.114,.341,1],[.041,.277,.58],[.034,.001,.63]],32);
    tagliatelle(skillets,x,1.052,z,.316,9);
    for(const side of [-1,1]){
      const px=x+side*.413;
      for(const d of [-1,1])skillets.rod(x+side*.333,1.027,z+d*.053,px,1.063,z+d*.078,.012,rim);
      skillets.rod(px,1.063,z+.09,px,1.063,z-.09,.019,rim);
    }
  }
  oil(skillets,.389,.952,-14.42,.352,0x53591f);
  herbPot(skillets,.087,.953,-14.57,1.32);
  plates(skillets,.914,-14.48,6,.216);
  skillets.finish();

  // Toasted crust, piped cream, crushed berries and mint.
  function syrnik(m,x,y,z,r,n){
    const toast=n%3===0?0xcb7833:0xd88b3f;
    m.spin(x,y,z,toast,[[0,r*.91,.49],[.14*r,r,.92],[.42*r,r,1.33],[.56*r,.969*r,1.41],[.642*r,.82*r,.77],
      [.66*r,.69*r,1.01],[.67*r,.01*r,.79]],16);
    for(let i=0;i<21;i++){
      const a=i*2.39,t=r*(.26+.54*noise()),px=x+t*Math.cos(a),pz=z+t*Math.sin(a);
      m.oval(px,y+r*.667,pz,r*.083,r*.022,r*.055,i%3?porcelain:0xb05617,5);
    }
    const h=y+.689*r;
    m.oval(x,h,z,r*.64,r*.104,r*.66,0xb20e32);
    m.oval(x+.15*r,h+.08*r,z,r*.414,r*.22,r*.327,porcelain);
    m.oval(x+.126*r,h+.237*r,z,r*.224,r*.171,r*.22,white);
    m.oval(x+.135*r,h+.367*r,z,r*.106,r*.117,r*.11,white);
    m.oval(x-.286*r,h+.19*r,z-.18*r,r*.206,r*.218,r*.211,0x29304d);
    m.oval(x-.288*r,h+.395*r,z-.18*r,r*.061,r*.017,r*.063,black);
    m.oval(x-.296*r,h+.156*r,z+.244*r,r*.237,r*.242,r*.231,0xcd2135);
    for(let i=0;i<9;i++){
      const a=2*pi*i/9;
      m.oval(x-.296*r+Math.cos(a)*r*.172,h+.246*r,z+.244*r+Math.sin(a)*r*.173,r*.102,r*.107,r*.107,0xbe1730,6);
    }
    m.leaf(x+.22*r,h+.18*r,z,r*.655,r*.22,.235*r,n,greens[1]);
    m.leaf(x+.15*r,h+.18*r,z,r*.606,r*.26,.218*r,n-1.6,greens[3]);
  }
  const dessert=modeller();
  shade(3.53,-12.04,.531,.93,.953,.62);
  a.rounded(3.53,.988,-12.04,.611,.07,1.381,oak,.029);
  dessert.plinth(3.53,1.024,-12.04,.572,.006,1.292,.036,0xe6d7bd,.001);
  for(let row=0;row<4;row++)for(let col=0;col<2;col++) {
    const x=3.393+col*.266,z=-12.50+row*.303;
    syrnik(dessert,x,1.03,z,.125,row*2+col);
  }
  china(dessert,3.54,.955,-12.998,.176,true);
  dessert.spin(3.54,1.065,-12.998,0xa31f37,[[-.023,.135],[0,.148],[.001,.001]],18);
  dessert.rod(3.54,1.047,-12.981,3.68,1.22,-13.084,.008,chrome);
  dessert.oval(3.684,1.22,-13.084,.013,.024,.016,chrome);
  plates(dessert,3.51,-11.064,7,.199);
  dessert.finish();

  // Point of sale with raised receipt roll, contactless terminal and keypad.
  const till=modeller();
  shade(3.53,-8.156,.492,.67,.953,.53);
  a.rounded(3.53,.978,-8.17,.54,.049,.68,oak,.019);
  a.rounded(3.55,1.029,-8.173,.33,.054,.36,darkSteel,.014);
  a.rounded(3.48,1.125,-8.173,.079,.211,.102,charcoal,.012);
  a.rounded(3.493,1.301,-8.178,.067,.313,.451,charcoal,.022);
  const pos=document.createElement('canvas');
  pos.width=460;pos.height=310;
  const ui=pos.getContext('2d');
  const screen=a.plane(3.529,1.301,-8.178,.397,.269,pos,pi/2);
  screen.name='Терминал столовой';
  let displayed;
  function showTotal(total,paid){
    // Repaint only on a change to the order. Visits to other stations
    // only move the tray and must not trigger another texture upload.
    const value=paid?-total:total;
    if(displayed===value)return;
    displayed=value;
    const accent=paid?'#8bf9c2':'#ffde75';
    const tint=ui.createLinearGradient(0,0,460,310);
    tint.addColorStop(0,paid?'#14634f':'#1c504e');tint.addColorStop(1,'#09272c');
    ui.fillStyle=tint;ui.fillRect(0,0,460,310);
    ui.fillStyle=accent;ui.font='bold 34px Onest,sans-serif';
    ui.fillText(paid?'ОПЛАЧЕНО':total?'К ОПЛАТЕ':'СТОЛОВАЯ',26,55);
    ui.fillRect(26,80,403,4);
    ui.fillStyle='#fffbea';ui.font='bold 95px Onest,sans-serif';
    ui.fillText(total?total+' ₽':'Касса',23,199,285);
    ui.font='bold 36px Onest,sans-serif';
    ui.fillText(total&&!paid?'Выберите способ':'Приятного аппетита!',26,271,408);
    ui.strokeStyle=accent;ui.lineWidth=12;ui.lineCap='round';ui.lineJoin='round';
    if(paid){
      ui.beginPath();ui.moveTo(330,158);ui.lineTo(359,185);ui.lineTo(414,122);ui.stroke();
    }else for(let i=0;i<3;i++){
      ui.beginPath();ui.arc(324,154,28+i*24,-.86,.86);ui.stroke();
    }
    screen.material.map.needsUpdate=true;
  }
  showTotal(0,false);
  till.plinth(3.719,1.005,-8.17,.216,.073,.279,.019,black,.012);
  till.plinth(3.66,1.08,-8.17,.076,.008,.22,.006,ink,.002);
  for(let i=0;i<12;i++){
    const color=i%4===0?(i===0?0xde4637:i===4?0xf9b726:0x47c875):0xbcc5bb;
    till.plinth(3.724+Math.floor(i/4)*.036,1.079,-8.239+(i%4)*.047,.031,.011,.036,.006,color,.002,2);
  }
  a.rounded(3.56,1.046,-7.647,.242,.184,.217,charcoal,.022);
  box(3.611,1.142,-7.647,.019,.012,.16,black);
  const paper=box(3.651,1.198,-7.647,.003,.149,.143,white);
  paper.rotation.z=-.569;
  for(let i=0;i<8;i++){
    box(3.638+i*.008,1.167+i*.012,-7.63,(i===4?.005:.003),.003,.086-(i%3)*.016,0x5e655e);
  }
  centerpiece(till,3.537,.955,-8.954,1.12);
  till.finish();


  // Channel-stitched banquettes with curved edge bolsters and fluted feet.
  const saddle=surface(224,512,g=>{
    const tint=g.createLinearGradient(0,0,224,0);
    tint.addColorStop(0,'#7f412f');tint.addColorStop(.24,'#ae6441');tint.addColorStop(.74,'#b46845');tint.addColorStop(1,'#84412c');
    g.fillStyle=tint;g.fillRect(0,0,224,512);
    for(let i=0;i<13631;i++){g.fillStyle=i%2?'#ffffff1c':'#2e10113c';g.fillRect(noise()*224,noise()*512,1,1)}
    g.fillStyle='#ffcb9c82';for(let i=0;i<67;i++)for(const x of [13,209])g.fillRect(x,i*8,1.3,5);
  });
  const lampGlass = new T.MeshBasicMaterial({color:0xffe1ad});
  for(const s of [-1,1]) {
    const seat=modeller();
    for(const z of [-5.7,-10.6,-15.5]) {
      const x=s*7.92;
      const isLunch=s===1&&z===-10.6;
      box(s*8.515,.20075,z,.524,.4015,2.486,oak);
      box(s*8.49,.082,z,.567,.016,2.467,brass);
      a.rounded(s*8.725,.676,z,.192,.643,2.52,0x793f2c,.037);
      a.rounded(s*8.585,1.004,z,.122,.021,2.46,0xca825f,.009);
      a.rounded(s*8.479,.473,z,.601,.159,2.476,0xb56949,.047);
      for(let j=0;j<14;j++){
        const center=z-1.144+j*.176;
        a.rounded(s*8.632,.773,center,.178,.461,.159,saddle,.026,pi/2);
      }
      a.rounded(x,.757,z,.854,.076,1.455,stone,.034);
      seat.plinth(x,.681,z,.796,.047,1.379,.038,rim,.008);
      seat.spin(x,0,z,black,[[0,.289,.38],[.023,.297,.85],[.045,.262],[.051,.095],[.071,.078,.72,rim],[.093,.072,.85,rim],
        [.117,.072,.69],[.582,.072],[.642,.113,.84],[.684,.22]],22);
      shade(x,z,.58,.624,0,.61);
      for(const d of [-.35,.35]){
        const X=s*7.31,Z=z+d;
        shade(X,Z,.387,.321,0,.55);
        seat.spin(X,.337,Z,black,[[0,.172,.51],[.027,.179],[.032,.201,.75,rim],[.057,.211,.92,rim],
          [.061,.207,.87,0x9b563e],[.091,.219,.89,0xb36a48],[.122,.202,1.08,0xc17a53],[.129,.017,1.04,0xb76a4a]],20);
        for(let j=0;j<4;j++){
          const u=j*pi/2+.781,dx=Math.sin(u),dz=Math.cos(u);
          seat.rod(X+dx*.209,.035,Z+dz*.209,X+dx*.138,.378,Z+dz*.138,.013,black);
          seat.rod(X+dx*.212,.002,Z+dz*.212,X+dx*.207,.047,Z+dz*.207,.015,rim);
          seat.rod(X,.135,Z,X+dx*.188,.135,Z+dz*.188,.009,black);
        }
      }
      const xp=x+.215*s, potZ=z+.556;
      centerpiece(seat,xp,.797,potZ,.89);
      shade(xp,potZ,.163,.136,.795,.5);
      const tx=x+.198*s,tz=z-.554;
      seat.spin(tx,.797,tz,rim,[[0,.086,.51],[.013,.086,1.16],[.029,.026],[.042,.016],[.225,.014],[.239,.068],[.243,.106]],18);
      cyl(tx,1.061,tz,.102,.122,.069,lampGlass,22);
      seat.spin(tx,1.09,tz,ink,[[0,.106,.57],[.061,.082,.92],[.082,.041],[.086,.008,1.19,rim]],20);
      shade(tx,tz,.173,.176,.795,.52);
      if(isLunch){
        warmLight(tx-.113,1.062,tz,-pi/2,.532);
        shade(x-.12*s,z-.59,.116,.169,.795,.54);
      }
      for(let j=0;j<2;j++){
        const px=x-.12*s,pz=z-.556-.091*j;
        seat.spin(px,.796,pz,j===0?porcelain:0x502f26,[[0,.032,.52],[.081,.036],[.108,.028,.97],[.114,.029,.9,chrome],[.131,.024,1.26,chrome],[.137,.004,.8,chrome]],12);
      }
      // Linen, a cup of berry tea and a ginger biscuit at the other booths.
      if(!isLunch){
        seat.plinth(x,.795,z,.81,.004,.867,.028,0x88302e,.001,2);
        for(const end of [-1,1])for(const row of [.381,.398]){
          seat.rod(x-.392,.8,z+end*row,x+.392,.8,z+end*row,.004,rim,4);
        }
        napkins(seat,x+.132*s,.8,z+.172);
        const cx=x-.083*s,cz=z-.136;
        shade(cx,cz,.216,.213,.799,.44);
        china(seat,cx,.801,cz,.168);
        seat.spin(cx,.816,cz,porcelain,[[0,.061,.43],[.023,.091],[.092,.11],[.132,.113,1,rim],
          [.139,.112,1.28,rim],[.139,.101],[.118,.099,.68],[.119,.001,1,0x942d13]],16);
        seat.oval(cx,.935,cz,.098,.003,.098,0x962b12,12);
        seat.oval(cx+.017,.939,cz+.025,.049,.004,.048,0xffbf36);
        for(let k=0;k<8;k++){
          const u=pi*k/8,t=u+pi/8;
          seat.rod(cx,.882+.042*Math.cos(u),cz-.092-.063*Math.sin(u),
            cx,.882+.042*Math.cos(t),cz-.092-.063*Math.sin(t),.011,porcelain,6);
        }
        const bx=x-.21*s,bz=z+.201;
        china(seat,bx,.802,bz,.129);
        seat.spin(bx,.816,bz,0xc57a32,[[0,.082,.58],[.019,.09],[.032,.081],[.033,.001]],11);
        for(let i=0;i<9;i++)seat.oval(bx+.055*Math.cos(i*2.39),.85,bz+.055*Math.sin(i*2.39),.009,.005,.009,0x4a2821,5);
      }
    }
    // Warm strings of festoon lights reflected in the windows behind the booths.
    for(let i=0;i<44;i++){
      const Z=-19.5+i*.386,Y=2.64-.30*Math.abs(Math.sin(i*pi/14));
      if(i%14===0||i===43)seat.rod(s*8.585,Y,Z,s*8.585,3.9,Z,.008,black,5);
      seat.rod(s*8.585,Y,Z,s*8.585,2.64-.30*Math.abs(Math.sin((i+1)*pi/14)),Z+.386,.005,black,5);
      seat.rod(s*8.585,Y,Z,s*8.585,Y-.067,Z,.012,black,5);
      ball(s*8.585,Y-.084,Z,.029,.043,.029,warm);
      if(i%4===0)warmLight(s*8.55,Y-.083,Z,-s*pi/2,.32);
    }
    seat.finish();
  }
  // Additive glows can all share one texture and one draw call, without
  // sorting transparent cards each time the camera turns.
  const glowMap=new T.CanvasTexture(glow);
  glowMap.colorSpace=T.SRGBColorSpace;
  const lights=new T.InstancedMesh(new T.PlaneGeometry(1,1),
    new T.MeshBasicMaterial({map:glowMap,side:2,transparent:true,depthWrite:false,blending:2}),halos.length);
  const pose=new T.Object3D();
  halos.forEach(([x,y,z,angle,size],i)=>{
    pose.position.set(x,y,z);pose.rotation.y=angle;pose.scale.set(size,size,1);pose.updateMatrix();
    lights.setMatrixAt(i,pose.matrix);
  });
  a.scene.add(lights);
  for(const x of [-7.62,7.62]) {
    const z=-19.08;
    shade(x,z,.589,.582,0,.49);
    const tree=modeller();
    tree.spin(x,0,z,rim,[[0,.183,.47],[.34,.235],[.383,.244,.66],[.395,.248,1.12],[.405,.209,.57],[.395,.001,.12]],20);
    tree.rod(x,.39,z,x,1.896,z,.036,0x613418);
    for(let j=0;j<7;j++){
      const r=.521-j*.064;
      for(let k=0;k<15;k++){
        const u=k*2.39+j*.374;
        tree.leaf(x,.901+j*.164,z,r,.176-j*.015,-.29+noise()*.129,u,[0x183c30,0x27513a,0x2d5239][k%3]);
      }
    }
    for(let i=0;i<46;i++){
      const y=.727+1.013*(i/46),r=.494*(1-i/49),t=i*2.399;
      const X=x+r*Math.cos(t),Z=z+r*Math.sin(t);
      if(i%3)ball(X,y,Z,.024,.024,.024,amber);
      else tree.oval(X,y,Z,.053,.064,.053,i%2?0xb64539:rim);
    }
    tree.finish();
    ball(x,1.944,z,.084,.093,.084,amber);
  }

  // The removable meal is built from the same shapes as the food behind
  // the counter. Each portion stays in a group for the order mask.
  const lunch=new T.Group();
  lunch.visible=false;
  lunch.position.set(7.91,.796,-10.62);
  a.scene.add(lunch);
  const tableShadow=shade(0,0,.465,.582,0,.48),cutlery=new T.Group();
  lunch.add(tableShadow,cutlery);
  const carriedTray=modeller(lunch);
  tray(carriedTray,0,.005,0,.72,.95,0x1e5148);
  carriedTray.finish();
  const cloth=modeller(cutlery);
  cloth.plinth(.043,.024,.361,.337,.009,.139,.009,0xe9d8bd,.002);
  for(const z of [.314,.364,.411]){
    cloth.rod(-.099,.044,z,.103,.044,z,.009,chrome);
    cloth.oval(-.093,.044,z,.023,.006,.013,chrome);
  }
  cloth.plinth(.117,.038,.314,.043,.009,.035,.01,chrome,.002);
  for(let i=0;i<4;i++)cloth.rod(.122,.042,.299+i*.01,.18,.044,.299+i*.01,.003,chrome,5);
  cloth.plinth(.134,.039,.364,.095,.013,.028,.011,chrome,.004);
  cloth.oval(.132,.043,.411,.04,.012,.022,chrome,11);
  cloth.finish();
  const portions=Array.from({length:4},()=>new T.Group());
  lunch.add(...portions);
  portions.forEach(part=>part.name='Блюдо');
  for(let i=0;i<4;i++) {
    const item=modeller(portions[i]);
    portions[i].add(shade(0,0,.179,.172,.016,.64));
    if(i===0){
      china(item,0,.019,0,.146);
      const top=china(item,0,.03,0,.126,true);
      pumpkin(item,0,top-.012,0,.107);
    }else if(i===1){
      china(item,0,.019,0,.146);
      tagliatelle(item,0,.041,0,.117,4);
    }else if(i===2){
      china(item,0,.019,0,.146);
      for(const [x,z] of [[-.058,-.023],[.055,-.025],[.002,.066]])syrnik(item,x,.027,z,.051,x*24);
    }else{
      china(item,0,.019,0,.134,true);
      item.spin(0,.098,0,0x5c7738,[[-.033,.088],[0,.106],[.009,.002]],16);
      saladBed(item,0,.103,0,.094,.094,true,21);
    }
    item.finish();
  }

  // Centre a single dish; distribute larger orders so every item is visible from the stool.
  const places=[[],[[0,-.055]],[[0,-.19],[0,.12]],
    [[-.153,-.18],[.153,-.18],[0,.135]],
    [[-.153,-.18],[.153,-.18],[-.153,.125],[.153,.125]]];
  // A removable, felt-lined carrier. The same dishes then move onto
  // the table so Iskra can never leave a second order behind.
  const carrier=new T.Group(),pad=modeller(carrier);
  lunch.name='Поднос';cutlery.name='Приборы';carrier.name='Подставка';
  carrier.rotation.y=-pi/2;
  lunch.add(carrier);
  pad.plinth(0,-.089,0,.61,.078,.66,.064,0x612533,.016);
  pad.plinth(0,-.016,0,.635,.021,.71,.066,0xd39c4d,.008);
  for(const side of [-1,1]){
    pad.plinth(side*.289,-.204,0,.051,.17,.51,.024,0x8f2732,.017);
    for(const z of [-.188,.188]){
      pad.plinth(side*.31,-.223,z,.028,.184,.074,.01,0x533028);
      pad.plinth(side*.325,-.177,z,.025,.078,.085,.011,0xe7b55d);
      pad.plinth(side*.338,-.162,z,.006,.048,.055,.002,0x533028);
    }
  }
  pad.finish();
  function serve({mask,tray,fork,placed,total,paid}){
    showTotal(total,paid);
    lunch.visible=tray;
    tableShadow.visible=placed;
    carrier.visible=!placed;
    cutlery.visible=fork;
    if(placed){
      lunch.position.set(7.91,.796,-10.62);
      lunch.scale.setScalar(1);
      lunch.rotation.y=0;
    }
    const ordered=portions.filter((part,i)=>(part.visible=Boolean(mask & (1<<i))));
    ordered.forEach((part,i)=>{
      const [x,z]=places[ordered.length][i];
      part.position.set(x,0,z);
    });
  }
  function follow(x,z,heading,back){
    if(!lunch.visible||!carrier.visible)return;
    lunch.scale.setScalar(.66);
    // The narrow side fits between the scarf and the raised tail.
    lunch.rotation.y=heading+pi/2;
    lunch.position.set(x-.19*Math.sin(heading),back+.297,z-.19*Math.cos(heading));
  }
  return {serve,follow};
};
