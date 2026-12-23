/* Moscow, fourth floor — the Dolyame product studio. Dimensions are in metres. */
window.iskraDolyame = function (a) {
  'use strict';
  const { T, box, ball, sign, plane, sky, shadow, eco } = a;
  // Fine trim shares the room's instanced box. Desks, cushions and
  // other full-size silhouettes keep their own bevels.
  function rounded(x,y,z,w,h,d,c,r=.025,angle=0){
    return Math.min(r,.49*w,.49*h,.49*d)<(eco?.014:.006)?
      box(x,y,z,w,h,d,c,angle):a.rounded(x,y,z,w,h,d,c,r,angle);
  }
  function cyl(x,y,z,top,bottom,h,color,n=16){
    const r=Math.max(top,bottom);
    const limit=r<.012?6:r<.056?10:eco&&r<.17?16:n;
    return a.cyl(x,y,z,top,bottom,h,color,Math.min(n,limit));
  }
  const pi = Math.PI;
  const ink = 0x25292e, frame = 0x383c40, steel = 0x747c80;
  const ivory = 0xe7dfd1, linen = 0xbab5a8, honey = 0xc49962;
  const strip = new T.MeshBasicMaterial({ color: 0xfff1d8 });
  const lamp = new T.MeshBasicMaterial({ color: 0xffe6ad });
  const whiteLight = new T.MeshBasicMaterial({ color: 0xf6f7ff });

  function canvas(w, h) {
    const sheet = document.createElement('canvas');
    sheet.width = w;
    sheet.height = h;
    return sheet;
  }

  // Keep the design coordinates while rasterising directly at the target
  // resolution. The calendar is redrawn into the same canvas after a choice.
  function print(w,h,sheet=document.createElement('canvas')){
    const f=eco?.625:1;
    sheet.width=Math.round(w*f);sheet.height=Math.round(h*f);
    sheet.getContext('2d').scale(sheet.width/w,sheet.height/h);
    return sheet;
  }

  function panelPath(g,x,y,w,h,r) {
    g.beginPath();
    if(g.roundRect)g.roundRect(x,y,w,h,r);
    else g.rect(x,y,w,h);
  }

  // Grain and board joints are baked into the surface, even on the low graphics setting.
  function timber(floor) {
    const size=eco?768:1024;
    const sheet = canvas(floor ? size : 512, floor ? size : 128);
    const g = sheet.getContext('2d');
    let seed = 41;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const n = floor ? 42 : 5, h = sheet.height / n;
    for (let row = 0; row < n; row++) {
      let x = -random() * 140;
      while (x < sheet.width) {
        const w = floor ? (118 + random() * 90)*size/1024 : sheet.width + 150;
        g.fillStyle = 'hsl(' + (25 + random() * 4) + ', ' + (floor ? 25 : 32) + '%, ' + ((floor ? 39 : 52) + random() * 7) + '%)';
        g.fillRect(x, row * h, w + 1, h + 1);
        for (let j = 0; j < 13; j++) {
          const y = row * h + random() * (h - 3) + 1;
          g.strokeStyle = j % 3 ? 'rgba(77,44,25,.12)' : 'rgba(255,235,202,.13)';
          g.lineWidth = .55 + random() * .65;
          g.beginPath(); g.moveTo(x, y);
          g.bezierCurveTo(x + .24*w, y - 2, x + .56*w, y + 3, x + w, y); g.stroke();
        }
        g.fillStyle = 'rgba(65,49,39,.32)';
        g.fillRect(x, row*h, w, 1);
        if (floor) g.fillRect(x, row*h, 1, h);
        g.fillStyle = '#ffe3aa30';
        g.fillRect(x+1,row*h+1,w-2,.8);
        if(floor&&(row+Math.floor(x/53))%3===0){
          const u=x+w*.57,v=(row+.5)*h;
          g.lineWidth=.9;
          for(let j=0;j<4;j++){
            g.strokeStyle=j%2?'#ffd8923d':'#40271947';
            g.beginPath();g.ellipse(u,v,4+j*5,1+j*1.45,0,0,Math.PI*2);g.stroke();
          }
        }
        x += w;
      }
    }
    const texture = new T.CanvasTexture(sheet);
    texture.colorSpace = 'srgb';
    texture.anisotropy = 8;
    return new T.MeshStandardMaterial({ map: texture, roughness: .8 });
  }
  const parquet = timber(true), oak = timber(false);

  // A single, shared grain pattern keeps the upholstered pieces and acoustic panels related.
  const fabricMaps=new Map();
  function fabric(deep) {
    if(fabricMaps.has(deep))return fabricMaps.get(deep);
    const sheet=canvas(128,128),g=sheet.getContext('2d');
    g.fillStyle='#dedede';g.fillRect(0,0,128,128);
    for(let i=0;i<128;i+=4){
      g.fillStyle='rgba(65,59,82,.24)';g.fillRect(0,i,128,1);
      g.fillStyle='rgba(255,255,255,.32)';g.fillRect(i,0,2,128);
      for(let j=0;j<128;j+=4){
        g.fillStyle='rgba(31,21,34,'+(.18*(.5+.5*Math.sin(i*17+j*1.7)))+')';
        g.fillRect(i,j+(i%8?2:0),3,2);
      }
    }
    const map=new T.CanvasTexture(sheet);map.colorSpace='srgb';map.anisotropy=4;
    map.wrapS=map.wrapT=1000;
    map.repeat.set(deep?4:2,deep?3:2);
    fabricMaps.set(deep,map);
    return map;
  }
  function weave(color, deep=false) {
    return new T.MeshStandardMaterial({map:fabric(deep),color,roughness:.89});
  }
  const leather=weave(0x382a41), ash=weave(0x83999b), linenMat=weave(0xede8e0);
  const frost=weave(0xe4ddff), grape=weave(0x7d729c), felt=weave(0x555062,true);
  const chrome=new T.MeshStandardMaterial({color:0xb8bdc6,metalness:.36,roughness:.33});
  const brass=new T.MeshStandardMaterial({color:0xe9b370,metalness:.27,roughness:.39});
  const lilac=new T.MeshBasicMaterial({color:0xd9c8ff});
  const tea=0x9a8eb6;
  function floorShadow(x,z,w,d) {shadow(x,0,z,w*.5,d*.5)}
  // Preserve soft edges on grazing surfaces without an extra light per lamp.
  const halo=canvas(96,96),shade=halo.getContext('2d');
  const fade=shade.createRadialGradient(48,48,1,48,48,48);
  for(const [t,o] of [[0,.5],[.21,.25],[.64,.064],[1,0]])fade.addColorStop(t,'rgba(255,255,255,'+o+')');
  shade.fillStyle=fade;shade.fillRect(0,0,96,96);
  const bloom=new T.MeshBasicMaterial({map:new T.CanvasTexture(halo),transparent:true,
    depthWrite:false,color:0xffda96,blending:2,side:2,forceSinglePass:true});
  const glowQuad=new T.PlaneGeometry(1,1);
  const halos=[];
  function haloAt(x,y,z,w,h,angle=0,flat=false) {
    const glow=new T.Mesh(glowQuad,bloom);
    glow.position.set(x,y,z);glow.rotation.set(flat?-pi/2:0,angle,0);
    glow.scale.set(w,h,1);a.scene.add(glow);halos.push(glow);
  }

  function rod(x1, y1, z1, x2, y2, z2, radius, color) {
    const dx = x2-x1, dy = y2-y1, dz = z2-z1;
    const part = cyl((x1+x2)/2, (y1+y2)/2, (z1+z2)/2, radius, radius, Math.hypot(dx,dy,dz), color, 8);
    part.quaternion.setFromUnitVectors(part.position.clone().set(0,1,0), part.position.clone().set(dx,dy,dz).normalize());
    return part;
  }

  function slab(x,z,width,depth) {
    rounded(x,.746,z,width,.055,depth,oak,.016);
    rounded(x,.716,z,width-.022,.022,depth-.022,0x483a35,.009);
    box(x,.726,z+depth/2,.84*width,.004,.002,honey);
  }

  function suspension(x,y,z,r,color) {
    cyl(x,3.837,z,.06,.06,.134,ink);
    rod(x,3.8,z,x,y+.09,z,.006,ink);
    cyl(x,y+.13,z,.039,.037,.13,brass);
    cyl(x,y+.058,z,r*.3,r,.138,color,28);
    cyl(x,y-.009,z,r,r,.021,brass,28);
    cyl(x,y-.021,z,r*.88,r*.88,.013,lamp,28);
    ball(x,y-.03,z,r*.38,.065,r*.38,lamp);
    haloAt(x,y-.085,z,1.05,1.01,pi*.5);
    haloAt(x,y-.085,z,1.05,1.01);
  }

  // The four suspended light rings echo the four shares.
  const rings=new Map();
  function hoop(x,y,z,r,t,color,rotation=-pi/2) {
    const key=r+':'+t;
    if(!rings.has(key))rings.set(key,new T.TorusGeometry(r,t,6,r>.45?56:24));
    const obj=new T.Mesh(rings.get(key),color);
    obj.position.set(x,y,z);obj.rotation.x=rotation;a.scene.add(obj);
    return obj;
  }
  function chandelier(x,z,r,y) {
    for(let k=0;k<3;k++){
      const tx=x+r*Math.sin(2*pi*k/3),tz=z+r*Math.cos(2*pi*k/3);
      rod(tx,3.9,tz,tx,y,tz,.005,steel);
      cyl(tx,y+.052,tz,.018,.018,.045,brass,8);
    }
    hoop(x,y+.036,z,r,.038,brass);
    hoop(x,y-.007,z,r,.024,strip);
  }

  // Embroidered ice crystals and little four-point reflections. Compensate for
  // the aspect ratio of the long runner so the stitches stay circular in metres.
  function crystal(g,x,y,r,color) {
    g.save();g.translate(x,y);g.scale(r,r);
    g.strokeStyle=color;g.lineWidth=.084;g.lineCap='round';
    g.beginPath();
    for(let j=0;j<6;j++){
      g.moveTo(0,0);g.lineTo(0,-1);
      for(const s of [-1,1]){
        g.moveTo(.24*s,-.87);g.lineTo(0,-.63);g.lineTo(.27*s,-.36);
      }
      g.rotate(pi/3);
    }
    g.stroke();g.restore();
  }
  function glint(g,x,y,r,c) {
    g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,-r);
    for(let j=0;j<4;j++){
      g.quadraticCurveTo(.11*r,-.12*r,r,0);g.rotate(pi/2);
    }
    g.fill();g.restore();
  }
  function carpet(x,z,w,d,c) {
    const runner=d>w,h=512*d/w;
    const width=runner?(eco?320:448):(eco?320:512);
    const sheet=canvas(width,Math.round(width*d/w)),g=sheet.getContext('2d');
    g.save();g.scale(sheet.width/512,sheet.height/h);
    g.fillStyle=c;g.fillRect(0,0,512,h);
    const edge=g.createRadialGradient(256,h*.5,0,256,h*.5,h*.72);
    edge.addColorStop(0,'#dfb8e219');edge.addColorStop(1,'#16062267');
    g.fillStyle=edge;g.fillRect(0,0,512,h);
    for(let j=0;j<85;j++){
      glint(g,26+(j*167)%458,27+(j*j*109)%(h-54),j%7?3:8,j%7?'#f4cba044':'#ffebc785');
    }
    for(const side of [0,1]){
      g.save();g.translate(512*side,h*side);g.rotate(side*pi);
      for(let k=0;k<4;k++){
        g.strokeStyle=k===0?'#ffdc9899':'#b298b655';g.lineWidth=k===0?3:2;
        g.beginPath();g.arc(12,h-8,101+k*12,-1.55,-.02);g.stroke();
      }
      crystal(g,61,h-57,30,'#ffd692db');
      crystal(g,142,h-102,15,'#e9cde4b0');
      g.restore();
    }
    // Gold thread follows the folds of the plane on the workshop desk.
    if(runner){
      for(const side of [-1,1]){
        g.save();g.translate(256,0);g.scale(side,1);
        g.strokeStyle='#ffdc99a1';g.lineWidth=3;g.setLineDash([6,9]);
        g.beginPath();g.moveTo(105,h-25);g.bezierCurveTo(246,h-196,78,763,137,568);
        g.bezierCurveTo(180,419,198,225,50,125);g.stroke();g.setLineDash([]);
        for(const [x,y,angle] of [[159,h-249,-.21],[151,444,.23]]){
          g.save();g.translate(x,y);g.rotate(angle);
          for(const s of [-1,1]){
            g.beginPath();g.moveTo(0,-57);g.lineTo(s*40,43);g.lineTo(s*5,24);
            g.lineTo(0,34);g.closePath();g.fillStyle=s===side?'#e7ac70':'#ffe2a6';g.fill();
            g.fillStyle='#a66451';g.beginPath();g.moveTo(0,-57);g.lineTo(s*6,24);g.lineTo(0,34);g.fill();
          }
          g.restore();
        }
        g.restore();
      }
    }
    for(const x of [24,488]){
      g.strokeStyle='#ffe8b48c';g.lineWidth=3;g.beginPath();
      for(let y=36;y<h-28;y+=14){
        g.moveTo(x-4,y-5);g.lineTo(x,y);g.lineTo(x+4,y-5);
      }
      g.stroke();
    }
    for(let y=1;y<h;y+=3){
      g.fillStyle='#15182d27';g.fillRect(0,y,512,1);
    }
    g.fillStyle='#e7e6ff0e';
    for(let x=1;x<512;x+=3)g.fillRect(x,0,1,h);
    for(let i=0;i<2;i++){
      g.strokeStyle=i===0?'#f7d4a5b0':'#ebc4e057';g.lineWidth=2;
      panelPath(g,8+i*7,8+i*5,496-i*14,h-16-i*10,10);g.stroke();
    }
    g.restore();
    const map=new T.CanvasTexture(sheet);map.colorSpace='srgb';map.anisotropy=8;
    const wool=new T.MeshLambertMaterial({map});
    const rug=new T.Mesh(new T.PlaneGeometry(w,d,Math.ceil(w*2),Math.ceil(d*2)),wool);
    rug.rotation.x=-pi/2;rug.position.set(x,.0095,z);a.scene.add(rug);
    box(x,.001,z,w,.011,d,0x2e2338);
  }

  function windowWall(side) {
    const x = side*8.98, angle = -side*pi/2;
    const glass=sky(x,2.1,0,17.92,3.55,angle);
    if(side===1)a.polish(flooring,glass,.22,true);
    box(x,.19,0,.24,.38,18,frame);
    box(side*8.83,.41,0,.29,.07,17.98,oak);
    box(x,3.83,0,.24,.2,18,ink);
    for (let z = -9; z <= 9; z += 2.25) {
      box(side*8.93,2.09,z,.13,3.51,.068,ink);
      box(side*8.85,2.09,z,.026,3.51,.026,steel);
    }
    box(side*8.94,2.92,0,.1,.047,18,ink);
  }

  function ceilingRail(x, z, length) {
    box(x,3.52,z,.103,.096,length,ink);
    box(x,3.465,z,.075,.016,length-.06,strip);
    for (const end of [-1,1]) cyl(x,3.725,z+end*(length*.42),.009,.009,.35,steel,6);
  }

  // Keep the full texture on one draw call but use short triangles at grazing angles.
  const flooring=new T.Mesh(new T.PlaneGeometry(18.14,18.14,18,18),parquet);
  flooring.rotation.x=-pi/2;flooring.position.y=-.001;a.scene.add(flooring);
  box(0,3.99,0,18.14,.18,18.14,0x474953);
  for(const s of [-1,1]) {
    // Mains and return ducts down both sides, turned flanges and cable trays.
    const lane=1.88*s;
    rod(lane,3.69,-8.92,lane,3.69,8.92,.109,steel);
    for(let k=0;k<12;k++){
      const z=-8.28+k*1.5;
      rod(lane,3.69,z-.018,lane,3.69,z+.018,.121,chrome);
      box(lane+.264*s,3.68,z,.098,.349,.042,ink);
      rod(lane+.264*s,3.53,z,lane-.112*s,3.53,z,.015,ink);
    }
    for(let i=0;i<3;i++)rod(lane+.33*s,3.64+i*.053,-8.96,lane+.33*s,3.64+i*.053,8.97,.018,i?ink:brass);
    box(s*8.64,3.65,0,.4,.46,18,frame);
    box(s*8.46,3.398,0,.048,.025,17.92,strip);
    for(let i=0;i<6;i++)box(s*4.25,3.823,-7.5+i*3,8.5,.158,.08,frame);
  }
  for(const [x,z,r,y] of [[0,-4.76,1.38,3.42],[0,-4.76,.94,3.22],[-.27,1.05,1.21,3.34],[.39,1.15,.85,3.2]]){
    chandelier(x,z,r,y);
  }
  windowWall(-1); windowWall(1);
  // A punched paper lantern. The lit windows and cut-outs share one strip;
  // the folds narrow towards both brass end caps.
  function lanternPaper(){
    const image=print(512,256),g=image.getContext('2d');
    const light=g.createLinearGradient(0,0,0,256);
    for(const [at,c] of [[0,'#ad5942'],[.22,'#ffbc65'],[.49,'#fff5c5'],[.75,'#ffca74'],[1,'#a95235']]){
      light.addColorStop(at,c);
    }
    g.fillStyle=light;g.fillRect(0,0,512,256);
    for(let i=0;i<4;i++){
      crystal(g,64+i*128,103,38,'#a85136c2');
      for(const dx of [14,114])glint(g,i*128+dx,77+(dx%3)*18,12,'#fffee6');
    }
    // The lower band is four repeating blocks of the lamplit skyline.
    for(let i=0;i<32;i++){
      const y=156+(i*19)%48;
      g.fillStyle='#682f3a';g.fillRect(i*16,y,16,256-y);
      g.fillStyle='#ffe4a1';
      for(let j=0;j<3;j++)g.fillRect(i*16+4,y+5+j*11,8,5);
    }
    for(let x=0;x<512;x+=16){
      g.fillStyle='#5712222a';g.fillRect(x,0,8,256);
      g.fillStyle='#fff1b957';g.fillRect(x,0,1.5,256);
    }
    const map=new T.CanvasTexture(image);map.colorSpace='srgb';
    return new T.MeshBasicMaterial({map});
  }
  const lanternSkin=lanternPaper();
  const pleats=new T.CylinderGeometry(1,1,1,64,6,true);
  const pos=pleats.attributes.position;
  for(let i=0;i<pos.count;i++){
    const taper=(1-1.86*pos.getY(i)**2)*((i%65)%2?.91:1);
    pos.setXYZ(i,pos.getX(i)*taper,pos.getY(i),pos.getZ(i)*taper);
  }
  function lantern(x,y,z,r){
    const shade=new T.Mesh(pleats,lanternSkin);
    shade.position.set(x,y,z);shade.scale.set(r,2.44*r,r);a.scene.add(shade);
    rod(x,y+r,z,x,3.9,z,.006,brass);
    for(const dir of [-1,1]){
      cyl(x,y+dir*1.21*r,z,r*.57,r*.57,r*.14,brass);
      cyl(x,y+dir*1.3*r,z,r*.41,r*.41,r*.07,ink);
    }
    ball(x,y-1.41*r,z,r*.13,r*.15,r*.13,lamp);
    haloAt(x,y,z+.55*r,4.4*r,5*r);
    haloAt(x,y,z,4.4*r,5*r,pi/2);
  }
  for(const side of [-1,1]){
    lantern(side*2.87,2.78,.34,.216);
    lantern(side*3.44,2.51,.08,.135);
    lantern(side*7.59,2.4,-2.45,.276);
    lantern(side*7.98,2.9,-1.86,.145);
  }
  lantern(4.9,2.76,-6.6,.308);
  lantern(5.55,2.88,-6.78,.177);
  // Acoustic rafts and pendant lighting follow the two desk bays, leaving the central aisle open.
  for (const side of [-1,1]) {
    for (const z of [-5.6,.8,6]) {
      box(side*4.85,3.852,z,5.28,.102,2.88,0x424548);
      for (let k=0;k<8;k++) box(side*4.85,3.78,z-1.26+k*.36,5.12,.08,.065,0x35383a);
    }
    ceilingRail(side*4.85,1.5,4.15);
    ceilingRail(side*5.45,-5.7,2.62);
  }

  // The board stands above an upholstered presentation rug.
  carpet(0,-5.58,5.46,4.52,'#533c60');
  shadow(0,.011,-5.671,.633,.406,.615);
  for(const s of [-1,1])shadow(.129*s,.012,-5.69,.176,.242,.679);
  carpet(0,1.57,3.2,7.57,'#3c2a47');
  for(const side of [-1,1]){
    for(let k=0;k<4;k++){
      const lane=side*(1.73+.082*k);
      box(lane,.001,1.35,.025,.005,7.82+k*.13,k===0?brass:0x705543);
    }
  }
  // Four staggered luminous bars echo the four parts of the Dolyame mark.
  const boardStart=a.scene.children.length;
  box(.08,1.96,-8.87,7.94,3.9,.26,0x24282d);
  for(let j=0;j<30;j++){
    const x=-3.14+j*.216;
    box(x,2,-8.716,.196,3.83,.042,j%2?leather:felt);
  }
  for(let s of [-1,1]){
    rounded(3.21*s,1.97,-8.605,.06,1.78,.26,chrome,.012);
    box(3.96*s,1.96,-8.72,.035,3.91,.042,lilac);
    haloAt(3.51*s,2.1,-8.59,1.1,4.1);
  }
  box(0,.089,-8.7,7.9,.178,.24,frame);
  box(0,.182,-8.573,7.86,.016,.018,strip);
  for (let i=0;i<4;i++) {
    box(-3.83+i*.15,2.04+i*.12,-8.703,.097,2.23,.083,whiteLight);
    box(3.35+i*.15,2.04+i*.12,-8.703,.097,2.23,.083,whiteLight);
  }
  sign(0,3.35,-8.67,2.85,.54,'Долями','#ffffff','transparent');
  box(0,1.97,-8.6,6.45,1.75,.19,ink);
  const board = projectDisplay('board');
  const presentation = plane(0,1.97,-8.495,6.35,1.65,board);
  box(0,.63,-8.64,4.95,.36,.38,oak);
  box(0,.427,-8.66,4.59,.055,.29,frame);
  for (const x of [-1.6,0,1.6]) box(x,.63,-8.445,.012,.31,.012,ink);

  // The demo alcove includes a soundbar and a powered media cabinet.
  for(const s of [-1,1])box(s*.48,.847,-8.48,.13,.067,.088,frame);
  rounded(0,.929,-8.48,1.43,.101,.099,ink,.039);
  for(let i=-16;i<=16;i++)box(.038*i,.933,-8.43,.01,.054,.006,frame);
  ball(.609,.923,-8.422,.009,.009,.004,lilac);
  for(const s of [-1,1]){
    rounded(2.15*s,.995,-8.53,.237,.37,.22,leather,.033);
    for(const [y,r] of [[.932,.08],[1.098,.041]]){
      const o=cyl(2.15*s,y,-8.412,r,r,.026,ink,18);o.rotation.x=pi/2;
      ball(2.15*s,y,-8.396,r*.51,r*.51,.012,frame);
    }
    floorShadow(2*s,-8.5,2.2,1.08);
  }
  rounded(0,.802,-8.633,5.03,.024,.462,chrome,.01);
  for(const x of [-2.04,-.78,.78,2.04])box(x,.718,-8.43,.259,.017,.044,brass);
  box(0,.396,-8.512,4.65,.015,.05,lamp);

  a.compress(boardStart);
  function elevator() {
    a.shaft(0,1.95,9.045,18,3.9,.13,0xa79e8e);
    for (const side of [-1,1]) {
      box(side*5.21,1.95,8.94,7.46,3.9,.11,oak);
      for (let i=0;i<17;i++) box(side*(1.68+.439*i),1.95,8.865,.024,3.9,.045,0x665344);
    }
    a.shaft(0,1.42,8.85,2.91,2.85,.23,ink);
    for (const side of [-1,1]) {
      box(side*1.314,1.36,8.695,.091,2.72,.079,steel);

    }
    box(0,.011,8.62,2.64,.024,.299,steel);
    box(0,2.705,8.69,2.7,.082,.08,steel);
    for(const s of [-1,1]){
      box(s*1.438,1.409,8.71,.033,2.8,.062,strip);
      box(s*1.545,1.411,8.697,.057,2.835,.051,brass);
      box(s*1.545,1.411,8.8,.051,2.821,.18,ink);
      box(s*1.284,1.343,8.646,.042,2.7,.015,ink);
      for(let j=0;j<27;j++)box(s*(.161+j*.033),2.423,8.687,.019,.045,.009,steel);
    }
    for(let j=0;j<7;j++)box(0,.026,8.503+j*.033,2.542,.016,.009,frame);
    box(0,2.779,8.669,3.117,.076,.064,chrome);
    box(0,2.722,8.639,2.704,.022,.042,strip);
    box(0,3.088,8.943,.741,.297,.083,frame);
    rounded(0,3.088,8.881,.817,.366,.072,ink,.031);
    haloAt(0,2.642,8.63,3.52,.371,pi);
    sign(0,3.09,8.842,.76,.32,'↓  4','#ffdc90','#27292e',pi);
    sign(-2.87,2.08,8.82,1.56,.33,'Лифты','#fff7e6','transparent',pi);
    box(-1.791,1.19,8.851,.194,.431,.083,frame);
    rounded(-1.791,1.19,8.781,.231,.474,.086,chrome,.037);
    rounded(-1.791,1.19,8.731,.216,.451,.035,ink,.017);
    sign(-1.791,1.323,8.708,.179,.074,'04','#fceabe','transparent',pi);
    ball(-1.791,1.176,8.697,.061,.061,.022,chrome);
    hoop(-1.791,1.176,8.68,.046,.006,lamp,0);
    box(-1.791,1.068,8.704,.067,.012,.021,steel);
  }
  elevator();

  function mug(x,y,z,color) {
    shadow(x,y,z,.114,.093,.54);
    const porcelain=new T.MeshStandardMaterial({color,roughness:.31});
    cyl(x,y+.059,z,.064,.048,.115,porcelain,24);
    cyl(x,y+.116,z,.059,.059,.004,0x6a462f,24);
    hoop(x,y+.117,z,.061,.003,porcelain);
    const handle=hoop(x,y+.062,z+.061,.035,.008,porcelain,0);
    handle.rotation.y=pi/2;
    for(const s of [-1,1])for(let i=0;i<4;i++)
      box(x+.056*s,y+.058+i*.003,z+(i-1.5)*.009,.005,.033,.005,ivory);
  }

  // A contoured shell with an upholstered, independently suspended back, arm pads and twin casters.
  function chair(x,z,tint) {
    shadow(x,.011,z,.66,.59,.5);
    cyl(x,.176,z,.054,.064,.177,ink);
    cyl(x,.313,z,.037,.04,.192,chrome);
    cyl(x,.384,z,.139,.108,.076,frame);
    for (let n=0;n<5;n++) {
      const t=n*pi*.4+.24, px=x+.34*Math.cos(t), pz=z+.34*Math.sin(t);
      rod(x,.18,z,px,.118,pz,.022,frame);
      cyl(px,.093,pz,.016,.016,.066,chrome,8);
      for(const gap of [-.018,.018]){
        const hub=cyl(px+gap,.055,pz,.046,.046,.027,ink,12);
        hub.rotation.z=pi/2;
        ball(px+gap*1.77,.055,pz,.006,.02,.02,steel);
      }
    }
    rounded(x,.433,z,.56,.056,.522,ink,.027);
    rounded(x,.502,z,.585,.126,.549,tint,.061);
    for(const s of [-1,1]){
      rod(x+s*.15,.417,z+.046,x+s*.29,.49,z+.073,.019,frame);
      rounded(x+s*.29,.572,z+.064,.035,.179,.056,chrome,.016);
      rounded(x+s*.29,.688,z+.024,.081,.054,.275,ink,.027);
      rod(x,.433,z+.16,x+s*.158,.774,z+.323,.02,frame);
      rod(x+s*.158,.774,z+.323,x+s*.181,1.062,z+.379,.016,frame);
    }
    const back=rounded(x,.888,z+.308,.54,.662,.069,frame,.034);back.rotation.x=.134;
    const pad=rounded(x,.893,z+.274,.525,.625,.098,tint,.046);pad.rotation.x=.134;
    rounded(x,.729,z+.226,.478,.144,.107,tint,.051);
    rounded(x,1.18,z+.299,.394,.021,.027,frame,.008);
  }

  // Place the displays obliquely to the glass so visitors can read the working prototypes.
  function monitor(side) {
    const z=2.071+side*.746, x=side*3.90;
    const angle=-side*pi*.5-.19,cos=Math.cos(angle),sin=Math.sin(angle);
    const type=side<0?'design':'engineering';
    const panel=(u,y,v,w,h,d,m,r)=>rounded(x+u*cos+v*sin,y,z-u*sin+v*cos,w,h,d,m,r,angle);
    shadow(x,.775,z,.25,.435,.54);
    panel(0,.792,-.08,.329,.034,.251,chrome,.016);
    panel(0,1.02,-.114,.062,.46,.05,steel,.016);
    panel(0,1.27,-.071,.254,.175,.1,frame,.021);
    panel(0,1.287,0,.886,.545,.055,ink,.024);
    panel(0,1.043,.028,.84,.034,.004,chrome,.002);
    const display=projectDisplay(type);
    const g=display.getContext('2d');
    const glare=g.createLinearGradient(0,0,622,452);
    glare.addColorStop(0,'#e5e3ff32');glare.addColorStop(1,'#362f6d14');
    g.fillStyle=glare;g.fillRect(0,0,768,432);
    plane(x+.029*sin,1.296,z+.029*cos,.846,.47,display,angle);
    panel(0,1.565,.004,.119,.052,.045,ink,.018);
    ball(x+.032*sin,1.566,z+.032*cos,.016,.016,.016,chrome);
    ball(x+.044*sin,1.566,z+.044*cos,.011,.011,.011,ink);
    panel(.363,1.045,.032,.017,.007,.006,lilac,.003);
    for(let j=0;j<2;j++){
      const end=x+side*(.139+j*.027);
      rod(end,1.134,z-.1,end,.799,z-.062-j*.03,.005,ink);
      rod(end,.799,z-.062-j*.03,x+side*.365,.78,z-.144,.005,ink);
    }

    // Mechanical key rows, palm rest and the receiver.
    const u=side*3.624;
    rounded(u,.782,z+.034,.352,.012,.992,leather,.006);
    shadow(u,.792,z,.124,.38,.54);
    rounded(u,.801,z,.199,.026,.566,frame,.009);
    for(let row=0;row<5;row++)for(let col=0;col<14;col++){
      const space=row===4&&col>=4&&col<10;
      if(space&&col!==4)continue;
      box(u+(.064-row*.032)*side,.823,z-.247+col*.038+(space?.095:0),
        .028,.017,space?.223:.033,col===13?tea:col||row?linen:0xde8560);
    }
    ball(u,.815,z+.383,.078,.034,.053,ivory);
    ball(u-.025*side,.847,z+.383,.018,.009,.006,steel);
    rod(u-.019,.847,z+.385,u+.046,.847,z+.385,.0017,ink);
    // Handwritten reminders attached to the screen chin.
    for(let j=0;j<2;j++){
      const at=-.323+j*.105;
      panel(at,1.005,.046,.094,.1,.004,j?0xbddbc8:0xffdf8e,.002);
      for(let n=0;n<3;n++)panel(at-.003,1.034-.014*n,.049,.051-.009*n,.003,.001,steel,0);
    }
  }

  function notebook(x,z,side) {
    const y=.774;
    shadow(x,y,z,.303,.336,.41);
    rounded(x,y+.018,z,.367,.032,.421,side<0?grape:leather,.011);
    rounded(x,y+.044,z,.353,.028,.408,ivory,.011);
    for(let n=0;n<10;n++){
      const loop=hoop(x-.13+n*.029,y+.057,z-.197,.018,.0025,chrome,0);
      loop.rotation.y=pi/2;
    }
    for(let i=0;i<7;i++)box(x,y+.059,z-.134+i*.042,.264,.001,.002,0xb7afca);
    for(let i=0;i<4;i++){
      const color=side<0?[0x9379bd,0x584574,0x538979,0xc9745b][i]:ink;
      box(x-.071+.048*i,y+.061,z-.092,.041,.002,side<0?.075:.013,color);
      box(x-.071+.048*i,y+.061,z-.028,.036,.002,.006,steel);
    }
    rod(x-.096,y+.068,z+.059,x+.088,y+.068,z+.138,.009,ink);
    rod(x-.111,y+.068,z+.053,x-.096,y+.068,z+.059,.006,brass);
    rod(x+.087,y+.068,z+.138,x+.108,y+.068,z+.147,.009,brass);
  }

  function bookRow(x,y,z,n,stride,face=1) {
    const covers=[0x675e84,0xc57858,0xb4b5c5,0x5d8581,0x48475b,0xcdab69,0xbdb9ae];
    for(let i=0;i<n;i++){
      const height=.228+.073*(1+Math.cos(i*7.7)),width=stride-.006;
      const px=x+i*stride, pz=z+.016*Math.sin(i*12.23);
      box(px,y+height/2,pz,width,height,.211,covers[i%covers.length]);
      for(const dy of [.033,height-.052])box(px,y+dy,pz+.106*face,width,.009,.004,brass);
      box(px,y+height*.66,pz+.106*face,width*.47,.029,.005,ivory);
    }
  }

  function previewPhone(x,z,side) {
    shadow(x,.775,z,.143,.151,.48);
    rounded(x,.784,z,.126,.021,.132,ink,.01);
    const ry=-side*pi/2;
    rod(x,.791,z,x+side*.046,.891,z,.018,chrome);
    const device=rounded(x,.928,z,.132,.248,.02,ink,.009,ry);
    device.rotation.order='YXZ';device.rotation.x=-.19;
    const screen=canvas(148,264),g=screen.getContext('2d');
    g.fillStyle=side<0?'#e1dbf9':'#f8f6fa';
    panelPath(g,0,0,148,264,12);g.fill();
    g.fillStyle='#261f38';g.font='600 15px Onest,sans-serif';g.fillText('Долями',14,37);
    g.font='700 36px Onest,sans-serif';g.fillText('800 ₽',13,91);
    for(let i=0;i<4;i++){
      g.fillStyle=['#342849','#8c76d4','#bfb2e4','#bfb2e4'][i];
      panelPath(g,13+31*i,112,26,17,5);g.fill();
    }
    g.fillStyle='#77639b';g.fillRect(13,148,113,4);g.fillRect(13,159,85,4);
    g.fillStyle='#292432';panelPath(g,13,196,122,42,12);g.fill();
    g.fillStyle='#fff';g.font='600 17px Onest,sans-serif';g.fillText('200 ₽',44,223);
    const display=plane(x-.011*side,.93,z,.118,.218,screen,ry);
    display.rotation.order='YXZ';display.rotation.x=-.19;
  }

  function deskLamp(x,y,z,side) {
    shadow(x,y,z,.231,.218,.35);
    cyl(x,y+.014,z,.113,.126,.029,ink,24);
    cyl(x,y+.047,z,.046,.048,.076,brass);
    const bx=x+.054*side,bz=z-.103;
    for(const dx of [-.017,.017]){
      rod(x+dx,y+.079,z,bx+dx,y+.396,bz,.008,ink);
      rod(bx+dx,y+.396,bz,x+dx-side*.194,y+.602,z,.008,ink);
    }
    ball(bx,y+.396,bz,.033,.034,.033,brass);
    const sx=x-side*.194;
    cyl(sx,y+.57,z,.037,.047,.07,brass);
    cyl(sx,y+.484,z,.049,.121,.133,frame,24);
    cyl(sx,y+.416,z,.118,.12,.011,brass,24);
    cyl(sx,y+.407,z,.107,.107,.012,lamp,24);
    haloAt(sx,y+.398,z,.42,.33);
    haloAt(sx,y+.398,z,.42,.33,pi/2);
    haloAt(sx,y+.01,z,.78,.85,0,true);
  }

  function workBay(side) {
    const x=side*5,wing=side*3.812;
    carpet(side*5.09,2.1,4.52,2.82,side<0?'#81748b':'#516a75');
    shadow(x,.011,1.82,2.55,1.54,.48);
    slab(side*5.077,1.075,3.718,.661);
    slab(wing,2.347,1.175,1.88);
    for (const post of [wing,side*6.616]) {
      for (const z of [1.01,post===wing?3.03:1.248]) {
        rounded(post,.47,z,.085,.482,.085,frame,.014);
        rounded(post,.172,z,.107,.273,.099,ink,.02);
        rounded(post,.046,z,.57,.046,.112,frame,.015);
        for(const dx of [-.22,.22])cyl(post+dx,.025,z,.028,.034,.032,ink,10);
      }
    }
    box(x,.628,1.09,3.39,.097,.097,frame);
    const drawers=side*6.47;
    rounded(drawers,.358,1.195,.634,.645,.642,linen,.026);
    for(let i=0;i<3;i++){
      rounded(drawers,.16+i*.202,1.53,.61,.189,.044,i===2?tea:ivory,.016);
      rounded(drawers,.205+i*.202,1.554,.169,.017,.019,steel,.008);
    }
    monitor(side);
    chair(side*5.64,2.69,side<0?grape:ash);
    notebook(side*3.63,2.068-side*.128,side);
    mug(side*3.788,.775,2.068-side*.61,side<0?0xd89843:0x527b86);
    // Family of textile dividers with a pin strip and two generations of the prototype.
    rounded(x,1.047,.791,3.73,.591,.064,side<0?grape:ash,.031);
    for(const y of [.991,1.273]) box(x,y,.832,3.54,.014,.017,brass);
    for(let j=0;j<5;j++){
      const px=x+.22*j;
      const note=box(px,1.169,.826,.18,.176,.007,[honey,0xc4e4cd,0xf5dfb1,0xdbc2d2,ivory][j]);
      note.rotation.z=.078*Math.cos(8*j);
      ball(px,1.232,.835,.011,.011,.009,ink);
    }
    deskLamp(side*6.36,.775,1.167,side);
    bookRow(x-.69,.775,1.088,6,.053);
    plant(side*3.868,side<0?3.025:1.074,.527,.774);
    for(const z of [1.01,3.019])shadow(wing,.011,z,.584,.305,.44);
    // The handheld model is anchored on the guest-facing edge of the desk.
    previewPhone(side*4.095,2.127,side);

    // Perimeter library, set beyond the walkable strip.
    const back=side*7.99;
    for(const y of [.048,3.776])box(back,y,2.091,.163,.096,2.168,frame);
    for(let j=0;j<21;j++)box(back,1.948,1.102+j*.098,.115,3.87,.05,j%3===0?0x866452:oak);
    rounded(back-.11*side,2.386,2.091,.127,.501,1.897,leather,.05);
    sign(back-.188*side,2.39,2.091,1.59,.316,side<0?'Дизайн':'Разработка','#f6e8ff','transparent',-pi*side/2);
    for(const edge of [1.08,3.112])box(back-.086*side,1.875,edge,.045,3.661,.021,lilac);
    for(let j=0;j<4;j++)rounded(back-.075*side,2.82+j*.024,2.006+j*.071*side,.105,.221,.044,lilac,.012);
    shadow(side*4.65,.011,2,.524,.436,.49);
    for(let i=0;i<3;i++) {
      suspension(side*(6.14-.093*i),2.242+i*.183,3.73+.465*i,.146+.032*i,i===1?ivory:ink);
    }
    suspension(side*4.242,2.41,1.12,.208,side<0?tea:0x4e6367);
  }
  // One curved leaf template, bent along its midrib. Varying the span and pitch
  // lets the same mesh form the small desk plants and the large window palms.
  const blades=new T.PlaneGeometry(1,1,2,7);
  const bladePos=blades.attributes.position;
  for(let i=0;i<bladePos.count;i++){
    const u=i%3-1,t=Math.floor(i/3)/7;
    const edge=Math.sin(t*pi)**.69;
    bladePos.setXYZ(i,u*edge*.48,Math.sin(t*1.78),t*t*.62+.09*edge*Math.abs(u));
  }
  blades.computeVertexNormals();
  const leafMats=[0x506f53,0x679161,0x7f9a5c].map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  const leaves=leafMats.map(()=>[]);
  function plant(x,z,height,y=0) {
    const radius=height*.171, base=height*.286;
    shadow(x,y,z,radius*1.84,radius*1.71,.51);
    cyl(x,y+base*.5,z,radius,radius*.743,base,ivory,24);
    cyl(x,y+base*.894,z,radius*1.01,radius*.991,.05*height,linenMat,24);
    cyl(x,y+base*.972,z,radius*1.016,radius*1.016,.009*height,brass,24);
    cyl(x,y+base+.003,z,radius*.942,radius*.942,.011,0x423b30);
    for(let n=0;n<21;n++){
      const t=n*2.39,h=.3+.161*(n%3)+.091*Math.sin(1.37*n);
      const d=height*(.046+.042*Math.sin(1.57*n)),top=y+base+height*h*.43;
      const tx=x+Math.sin(t)*d,tz=z+Math.cos(t)*d;
      rod(x,y+base,z,tx,top,tz,height*.003,0x5c6e4a);
      const leaf=new T.Object3D();
      leaf.rotation.set(.46-.253*(n%3),t,.281*Math.cos(n),'YXZ');
      leaf.position.set(tx,top,tz);
      leaf.scale.set(height*(.074+.014*(n%4)),height*.445,height*(.449+.091*(n%4)));
      leaf.updateMatrix();
      leaves[(n%5)%3].push(leaf.matrix);
    }
  }
  workBay(-1); workBay(1);
  plant(-8.04,5.58,1.71);plant(7.85,-1.62,1.95);plant(-8.05,-2.14,1.556);
  plant(7.61,6.239,1.67);plant(-7.448,-5.511,1.49);
  for(const s of [-1,1]){
    plant(s*6.66,2.77,1.14);
    plant(s*6.48,.849,.447,.774);
  }

  // A curved reading nook by the windows. The stitched bolsters and
  // coffee tables are entirely outside the playable path.
  floorShadow(8.06,-5.1,1.62,4.25);
  box(8.18,.036,-5.1,.76,.074,3.34,ink);
  rounded(8.18,.213,-5.1,.94,.311,3.54,oak,.049);
  rounded(8.493,.624,-5.1,.227,.854,3.5,grape,.112);
  box(7.714,.123,-5.1,.03,.021,3.22,lamp);
  for(let i=0;i<3;i++){
    const z=-6.25+i*1.15;
    rounded(8.046,.428,z,.815,.161,1.131,linenMat,.079);
    const cushion=rounded(8.251,.713,z,.217,.481,.581,i===1?ash:frost,.1);
    cushion.rotation.set(i===1?.26:-.151,0,-.268);
    for(const dy of [-.135,.135])ball(8.145,.713+dy,z,.019,.016,.018,tea);
  }
  for(const s of [-1,1]){
    rounded(8.06,.53,-5.1+s*1.743,.876,.261,.119,grape,.059);
    const z=-5.104+s*.829;
    floorShadow(7.138,z,1.1,1.1);
    cyl(7.191,.32,z,.043,.073,.6,brass);
    cyl(7.191,.027,z,.264,.28,.056,ink);
    cyl(7.191,.636,z,.378,.359,.039,oak,32);
    hoop(7.19,.648,z,.37,.012,brass);
    mug(7.2,.655,z+.111,0xd4c4a8);
    plant(7.259,z-.119,.317,.656);
    suspension(7.708,2.213+s*.196,z,.283,tea);
  }
  plant(7.969,-7.696,1.591);

  // All the folds share one draw call. Separate vertices on each side keep
  // the creases sharp, even when the neighboring faces have the same tint.
  const paper=[0xfff2d5,0xe2cfa6,0xf5c355,0xd4a03e,0xefecf2,0xbfb8c8,0xf29368,0x407568,0x80b19a].map(color=>new T.Color(color));
  const folds=[],tints=[];
  function facet(parent,p,q,r,color) {
    for(const point of [p,q,r]){
      const v=parent.position.clone().set(...point).applyMatrix4(parent.matrix);
      folds.push(v.x,v.y,v.z);tints.push(color.r,color.g,color.b);
    }
  }
  function ornament(x,y,z,size,yaw,kind,tilt=0,roll=0) {
    const group=new T.Object3D();
    group.position.set(x,y,z);group.rotation.set(tilt,yaw,roll,'YXZ');group.scale.setScalar(size);
    group.updateMatrix();
    if(kind==='plane'){
      const nose=[0,0,-1],fold=[0,.17,.7];
      for(const wing of [-1,1]){
        const edge=[wing*.88,.06,.75],tail=[wing*.13,0,.46];
        facet(group,nose,edge,tail,paper[wing<0?2:0]);
        facet(group,nose,tail,fold,paper[wing<0?3:1]);
      }
    }else if(kind==='fir'){
      for(let k=0;k<3;k++){
        const branch=i=>{
          const r=(i%2?.176:.326)*(1-k*.21);
          return [Math.cos(i*pi/8)*r,.12+.225*k,Math.sin(i*pi/8)*r];
        };
        for(let i=0;i<16;i++){
          facet(group,branch(i),[0,.64+k*.18,0],branch(i+1),paper[7+i%2]);
        }
      }
    }else if(kind==='crane'){
      const breast=[-.34,-.12,0],back=[0,.23,0],hip=[.36,-.05,0];
      const head=[-.66,.63,0],neck=[-.69,.48,0],tail=[1.16,.52,0];
      facet(group,head,neck,[-.99,.32,0],paper[2]);
      facet(group,head,neck,breast,paper[1]);
      for(const s of [-1,1]){
        const shoulder=[-.23,.04,s*.16],base=[.28,.04,s*.12],belly=[0,-.27,s*.08];
        const tip=[.43,.95,s*1.07],edge=[.41,.24,s*.57];
        facet(group,head,breast,shoulder,paper[0]);
        facet(group,back,shoulder,base,paper[1]);
        facet(group,breast,shoulder,belly,paper[1]);
        facet(group,belly,shoulder,base,paper[0]);
        facet(group,hip,belly,base,paper[1]);
        facet(group,base,hip,tail,paper[0]);
        facet(group,shoulder,base,tip,paper[0]);
        facet(group,base,edge,tip,paper[s>0?2:6]);
        facet(group,base,edge,hip,paper[3]);
      }
    }else{
      for(let i=0;i<10;i++){
        const point=j=>{
          const theta=j*pi/5,r=j%2?.44:1;
          return [Math.sin(theta)*r,Math.cos(theta)*r,0];
        };
        facet(group,point(i),point(i+1),[0,0,.21],paper[(kind==='gold'?2:0)+i%2]);
      }
    }
  }

  function cuttingMat(x,y,z) {
    const sheet=print(720,384),g=sheet.getContext('2d');
    g.fillStyle='#1b5651';g.fillRect(0,0,720,384);
    for(let i=0;i<60;i++){
      const d=i*12;
      g.fillStyle=i%5?'#5e8980':'#b0c2ae';
      g.fillRect(d,0,1.1,384);g.fillRect(0,d,720,1.1);
      g.fillRect(d,0,3,i%5?7:13);
      if(!(i%5)){
        g.fillStyle='#c9d6c6';g.font='600 10px sans-serif';g.fillText(i,d+3,14);
      }
    }
    g.strokeStyle='#c9d6c680';
    for(let i=0;i<3;i++){
      g.beginPath();g.arc(104,289,58-i*16,0,pi*2);g.stroke();
      g.beginPath();g.moveTo(500,334);g.lineTo(685,334-(i+1)*99);g.stroke();
    }
    rounded(x,y-.009,z,1.451,.017,.779,0x36645c,.006);
    plane(x,y,z,1.442,.766,sheet).rotation.x=-pi/2;
  }

  function pegboard(x,z) {
    const sheet=print(1024,320),g=sheet.getContext('2d');
    const light=g.createLinearGradient(0,0,0,320);
    light.addColorStop(0,'#edb77f');light.addColorStop(.08,'#a27461');
    light.addColorStop(.37,'#674f5b');light.addColorStop(1,'#382c43');
    g.fillStyle=light;g.fillRect(0,0,1024,320);
    // Bake the perforated fibreboard once, including the lower lip of each hole.
    const tile=canvas(18,18),t=tile.getContext('2d');
    for(let i=0;i<44;i++){
      t.fillStyle=i%2?'#fff2cd16':'#1e102420';
      t.fillRect(i*7%18,i*i%17,2,1);
    }
    for(const [y,r,color] of [[13,2.8,'#fff1bf8c'],[11.7,2.9,'#28193199'],[12,2.1,'#1d1027bd']]){
      t.fillStyle=color;t.beginPath();t.arc(12,y,r,0,pi*2);t.fill();
    }
    g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,1024,320);
    const edge=g.createLinearGradient(0,0,1024,0);
    edge.addColorStop(0,'#1d102775');edge.addColorStop(.16,'#1d102700');
    edge.addColorStop(.84,'#1d102700');edge.addColorStop(1,'#1d102775');
    g.fillStyle=edge;g.fillRect(0,0,1024,320);
    rounded(x,1.543,z,3.456,1.147,.111,oak,.055);
    plane(x,1.543,z+.057,3.318,1.035,sheet);
    // Four pinned diagrams show how a square becomes the paper plane.
    const steps=print(920,268),d=steps.getContext('2d');
    const facet=(color,...points)=>{
      d.beginPath();d.moveTo(...points[0]);
      for(let k=1;k<points.length;k++)d.lineTo(...points[k]);
      d.closePath();d.fillStyle=color;d.fill();
    };
    for(let j=0;j<4;j++){
      d.save();d.translate(111+j*230,8);d.rotate([-.018,.013,-.009,.016][j]);
      const paper=d.createLinearGradient(-88,0,72,252);
      paper.addColorStop(0,'#fff9e3');paper.addColorStop(.75,'#fce8c4');paper.addColorStop(1,'#dfbf94');
      d.save();d.shadowColor='#211028bb';d.shadowOffsetY=4;d.shadowBlur=4;
      facet(paper,[-103,0],[103,0],[103,229],[81,250],[-103,250]);d.restore();
      facet('#b49672',[79,226],[103,229],[81,250]);
      facet('#fff7dc',[83,230],[103,229],[81,250]);
      d.fillStyle='#52444d';d.font='600 22px Onest, sans-serif';d.fillText('0'+(j+1),-89,34);
      d.translate(0,137);d.scale(1.16,1.16);
      d.lineWidth=2.6;d.strokeStyle='#56436b';d.lineJoin='round';
      const tip=[0,-68],front='#ac99cc',lit='#ddd3ed',shade='#796699';
      if(j===3){
        const nose=[72,-71],spine=[-24,26];
        facet('#56436b',[-38,45],nose,[-2,42]);
        facet(lit,[-72,49],nose,spine);d.stroke();
        facet(front,[34,63],nose,spine);d.stroke();
        facet(shade,spine,nose,[-6,35]);
        facet('#f8ecff',[-70,48],nose,[-47,38]);
      }else{
        const w=j===2?34:47,h=j===0?-68:j===1?-21:27;
        facet(front,tip,[w,h],[w,68],[-w,68],[-w,h]);d.stroke();
        facet('#c8b9e1',tip,[-w,h],[-w,68],[0,68]);
        if(j){
          const crease=[0,j===1?16:51];
          facet(lit,tip,[-w,h],crease);d.stroke();
          facet(shade,tip,[w,h],crease);d.stroke();
        }
        d.setLineDash([6,5]);d.beginPath();d.moveTo(0,-68);d.lineTo(0,68);d.stroke();
      }
      d.restore();
    }
    plane(x,1.525,z+.073,1.695,.489,steps);
    for(let j=0;j<4;j++)ball(x-.648+j*.424,1.738,z+.085,.016,.016,.012,j%2?honey:tea);
    for(const s of [-1,1]){
      rounded(x+s*1.257,1.361,z+.171,.663,.048,.213,oak,.018);
      box(x+s*1.257,1.341,z+.251,.624,.014,.017,strip);
      for(let j=0;j<5;j++){
        const px=x+s*(1.021+j*.11);
        cyl(px,1.461,z+.186,.05,.05,.171,ivory);
        cyl(px,1.47,z+.186,.053,.055,.116,[tea,0xdb926c,0x759d92,honey,0xcc6c6f][j]);
        cyl(px,1.555,z+.186,.046,.047,.021,brass);
      }
    }
  }

  function workshop() {
    // All equipment stays inside the same collision island as the original bench.
    const x=-5.345,z=-4.965;
    carpet(x,-5.477,4.136,3.389,'#8e7168');
    shadow(x,.011,z,2.261,1.073,.58);
    rounded(x,.837,z,3.216,.124,1.343,oak,.049);
    rounded(x,.788,z+.012,3.198,.041,1.329,0x604536,.013);
    for(const s of [-1,1]){
      const tx=x+1.405*s;
      for(const j of [-1,1]){
        const tz=z+.514*j;
        rounded(tx,.407,tz,.101,.733,.123,frame,.022);
        rounded(tx,.043,tz,.149,.069,.17,ink,.028);
        rod(tx,.476,tz,tx-s*.284,.799,tz,.021,brass);
        ball(tx,.365,tz+.063,.017,.017,.007,chrome);
        shadow(tx,.014,tz,.28,.198,.5);
      }
      box(tx,.248,z,.068,.084,1.069,ink);
    }
    rounded(x,.209,z-.197,2.806,.081,.732,oak,.017);
    box(x,.757,z+.591,2.672,.022,.034,lamp);
    haloAt(x,.67,z+.61,3.26,.372);
    for(let i=0;i<3;i++){
      const px=x-.785+i*.783;
      rounded(px,.401,z-.142,.695,.305,.549,i===1?grape:linenMat,.025);
      rounded(px,.563,z-.142,.71,.048,.557,i===1?leather:linen,.024);
      rounded(px,.414,z+.142,.241,.077,.023,brass,.009);
      sign(px,.416,z+.155,.214,.058,['Бумага','Ленты','Картон'][i],'#2a1921','#f5e8cb');
    }
    cuttingMat(x-.104,.918,z+.015);
    for(let i=0;i<7;i++){
      const px=x-1.159+.006*i;
      rounded(px,.9055+i*.013,z+.036,.449,.013,.602,[ivory,tea,honey,0x78a694][i%4],.006,-.17+i*.047);
    }
    // Spools, ruler, pencil jar and articulated lamp give the bench its working scale.
    for(let j=0;j<3;j++){
      const tx=x+.847+j*.179;
      cyl(tx,.963,z+.169,.068,.071,.107,[0xb5564a,0xd39847,tea][j]);
      for(const y of [.906,1.023])cyl(tx,y,z+.169,.077,.077,.014,ivory);
      cyl(tx,1.031,z+.169,.023,.024,.004,0x563928);
    }
    box(x+.311,.926,z+.263,.577,.014,.05,honey);
    for(let j=0;j<33;j++)box(x+.039+j*.017,.934,z+.249,.002,.001,j%4?.013:.024,ink);
    rod(x-.534,.93,z+.141,x-.26,.93,z+.037,.011,ink);
    rod(x-.569,.93,z+.155,x-.534,.93,z+.141,.009,brass);
    shadow(x+.42,.918,z-.18,.403,.305,.44);
    ornament(x+.42,.918,z-.133,.298,.69,'plane');
    shadow(x-.202,.918,z-.119,.243,.247,.51);
    ornament(x-.202,.918,z-.119,.192,.18,'gold',-pi/2);
    cyl(x+1.387,1.015,z-.216,.088,.081,.229,ivory,20);
    for(let i=0;i<7;i++) {
      const px=x+1.387+.049*Math.cos(i*1.85), pz=z-.216+.049*Math.sin(i*1.85);
      rod(px,1.10,pz,px+.029*Math.cos(i),1.274+.035*(i%3),pz+.037*Math.sin(i),.01,i%2?ink:honey);
    }
    deskLamp(x-1.321,.9,z-.387,-1);
    for(const [dx,h] of [[-.775,.452],[-.548,.263]]){
      shadow(x+dx,.9,z-.461,h*.4,h*.4,.54);
      cyl(x+dx,.9+h*.06,z-.461,h*.144,h*.144,h*.12,brass);
      ornament(x+dx,.9,z-.461,h,0,'fir');
      ball(x+dx,.9+h,z-.461,.026,.026,.026,lamp);
    }
    plant(x+.894,z-.364,.483,.899);
    // The feature wall is raked forward from the glazing, lit by a concealed strip.
    box(x,1.904,-7.137,3.799,3.816,.153,leather);
    for(let j=0;j<42;j++)box(x-1.853+.09*j,1.904,-7.029,.064,3.82,.095,oak);
    rounded(x,2.451,-6.966,3.126,.559,.096,leather,.045);
    sign(x,2.463,-6.913,2.744,.356,'Мастерская','#fff1d2','transparent');
    box(x,2.147,-6.831,3.379,.051,.365,frame);
    box(x,2.114,-6.731,3.335,.02,.055,strip);
    haloAt(x,2.097,-6.681,3.696,.28);
    box(x,1.54,-6.964,3.32,1.076,.13,frame);
    pegboard(x,-6.874);
    for(let i=0;i<2;i++){
      const y=.496+i*.467;
      for(const dx of [-1.4,0,1.4])box(x+dx,y-.046,-6.864,.052,.045,.36,frame);
      rounded(x,y,-6.693,3.678,.061,.522,oak,.019);
      bookRow(x-1.466,y+.031,-6.647,8,.068);
      bookRow(x+.963,y+.031,-6.647,6,.081);
    }
    for(const [u,y,v,size,yaw,kind] of [
      [-1.36,2.30,-.192,.287,.15,'gold'],[-.858,2.777,-.305,.199,.07,'star'],
      [-1.121,1.965,.059,.197,-.74,'plane'],[1.479,2.238,-.289,.319,1.041,'plane'],
      [1.308,2.841,-.221,.196,-.18,'gold'],[.438,2.765,-.317,.341,.23,'star']
    ]){
      rod(x+u,y+size*.22,z+v,x+u,3.9,z+v,.003,brass);
      ornament(x+u,y,z+v,size,yaw,kind,0,kind==='plane'?-.22:0);
    }
  }
  workshop();

  // Paper cranes from the workshop hang at the window and perch on the desks.
  for(const side of [-1,1]){
    const x=side*7.44;
    for(const [z,y,size] of [[.26,2.27,.29],[-.65,2.68,.395],[-1.44,2.44,.25]]){
      rod(x,y+.16*size,z,x,3.9,z,.004,brass);
      ball(x,y+1.12*size,z,.028,.028,.028,lamp);
      ornament(x,y,z,size,-side*1.02,'crane',side*.14);
    }
    const u=side*3.604,v=2.11-side*.91;
    shadow(u,.774,v,.14,.135,.54);
    cyl(u,.788,v,.108,.108,.027,brass,24);
    ornament(u,.832,v,.105,side*1.11,'crane');
  }
  const folded=new T.BufferGeometry();
  folded.setAttribute('position',new T.Float32BufferAttribute(folds,3));
  folded.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  folded.computeVertexNormals();
  a.scene.add(new T.Mesh(folded,new T.MeshLambertMaterial({vertexColors:true,side:2})));

  // A floor-to-ceiling library frames the returns to the lifts. Slim horizontal
  // lighting beneath each shelf helps separate silhouettes at night.
  for(const s of [-1,1]){
    const x=s*5.378,shelfZ=8.674;
    for(const dx of [-1.68,-.562,.562,1.68]){
      box(x+dx,1.48,shelfZ,.051,2.96,.417,frame);
    }
    for(let row=0;row<5;row++){
      const y=.39+.593*row;
      box(x,y,shelfZ,3.41,.054,.451,oak);
      box(x,y-.033,shelfZ-.182,3.303,.014,.035,lamp);
      if(row===4)continue;
      for(let section=-1;section<=1;section++){
        const px=x+1.12*section;
        const n=(row+section+1+(s>0?1:0))%3;
        if(!n)plant(px,shelfZ-.014,.426,y+.028);
        else if(n===1){
          // Face the spines into the room.
          bookRow(px-.332,y+.028,shelfZ-.076,8,.089,-1);
        }else{
          rounded(px,y+.211,shelfZ,.796,.344,.346,section===0?leather:ash,.021);
          box(px,y+.211,shelfZ-.183,.192,.051,.019,brass);
        }
      }
    }
    suspension(s*2.52,2.625,7.764,.269,ink);
    plant(s*7.461,8.039,1.581);
  }
  leaves.forEach((list,k)=>{
    const inst=new T.InstancedMesh(blades,leafMats[k],list.length);
    list.forEach((m,i)=>inst.setMatrixAt(i,m));a.scene.add(inst);
  });

  // The board compresses some lights. Batch only after the final transforms.
  const glowBatch=new T.InstancedMesh(glowQuad,bloom,halos.length);
  halos.forEach((o,i)=>{
    o.updateMatrix();glowBatch.setMatrixAt(i,o.matrix);a.scene.remove(o);
  });
  a.scene.add(glowBatch);
  function projectDisplay(kind, focus = '', canvas = document.createElement('canvas'), launched = false) {
    const board = kind === 'board';
    const width=board?1536:768,height=board?400:432;
    print(width,height,canvas);
    const g = canvas.getContext('2d');
    const ink = '#25242b', muted = '#625f6c', lilac = '#cebef4';
    const periods = ['31 дек', '14 янв', '28 янв', '11 фев'];

    function panel(x, y, w, h, r, color) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
      g.fill();
    }
    function text(value, x, y, size, weight = 500, color = ink) {
      g.font = weight + ' ' + size + 'px Onest, Arial, sans-serif';
      g.textBaseline = 'alphabetic';
      g.fillStyle = color;
      g.fillText(value, x, y);
    }
    function tick(x, y, size, color) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + size * .34, y + size * .35);
      g.lineTo(x + size, y - size * .42);
      g.strokeStyle = color;
      g.lineWidth = size * .16;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.stroke();
    }

    g.fillStyle = '#faf9f7';
    g.fillRect(0, 0, width, height);
    if (board) {
      panel(52, 33, 248, 39, 19, launched ? '#ccebd8' : '#ece7f4');
      text(launched ? 'Показ для команды' : 'Проверка прототипа', 72, 59, 21, 600);
      text('Календарь', 49, 184, 93, 700);
      text('покупок', 49, 270, 93, 700);
      text('Одна покупка — четыре платежа', 55, 348, 28, 500, muted);

      panel(660, 25, 851, 350, 29, '#eeebf1');
      const balance = focus === 'Остаток к оплате';
      text(focus || 'Ближайший платёж', 702, 86, 28, 550, muted);
      text(balance ? '600 ₽' : '14 января', 699, 164, 66, 650);
      text(balance ? 'из 800 ₽' : '200 ₽', 1154, 162, 51, 650);
      periods.forEach((date, i) => {
        const x = 702 + 193 * i;
        panel(x, 211, 176, 67, 13, [ink, lilac, '#dddae0', '#dddae0'][i]);
        text('25%', x + 17, 256, 32, 650, i === 0 ? '#ffffff' : ink);
        if (i === 0) tick(x + 126, 244, 22, '#ffffff');
        text(balance ? (i === 0 ? 'Оплачено' : '200 ₽') : date, x + 3, 324, 27, i === 1 ? 650 : 500);
      });
    } else if (kind === 'design') {
      text('Макет интерфейса', 34, 47, 21, 550, muted);
      text('Календарь покупок', 32, 103, 53, 650);
      panel(34, 137, 464, 266, 21, '#eeebf1');
      text('Январь', 58, 185, 35, 650);
      const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
      weekdays.forEach((d, col) => text(d, 64 + col * 61, 222, 18, 600, muted));
      // January 2027 begins on a Friday.
      for (let day = 1; day <= 31; day++) {
        const slot = day + 3;
        const x = 64 + (slot % 7) * 61;
        const y = 253 + Math.floor(slot / 7) * 32;
        const payDay = day === 14 || day === 28;
        if (payDay) panel(x - 9, y - 22, 43, 29, 11, lilac);
        text(String(day), x, y, 21, payDay ? 700 : 500);
      }
      text('14 января', 528, 206, 35, 650);
      text('Платёж 2 из 4', 530, 249, 24, 500, muted);
      text('200 ₽', 527, 327, 50, 650);
    } else {
      text('Тестовый заказ', 34, 47, 21, 550, muted);
      text('Проверка расчёта', 32, 103, 53, 650);
      panel(34, 137, 232, 263, 21, '#e8e1f3');
      text('Покупка', 55, 180, 23, 550, muted);
      text('800 ₽', 53, 242, 46, 650);
      tick(55, 335, 19, '#376350');
      text('Совпало', 86, 344, 28, 650, '#376350');
      periods.forEach((date, i) => {
        const y = 177 + i * 65;
        text(date, 306, y, 27, 550);
        text('200 ₽', 546, y, 28, 650);
        tick(697, y - 9, 15, '#477660');
        if (i < 3) panel(304, y + 23, 425, 2, 1, '#e0dde2');
      });
    }
    return canvas;
  }
  let shown = '', presenting = false;
  // Only allocate the hanging print on first use. The frame loop never
  // redraws it. Subsequent edits reuse both the texture and the mesh.
  let flake;
  return function updateBoard(label = '', launched = false, pattern) {
    if(pattern!==undefined){
      if(pattern){
        if(!flake){
          flake=plane(-4.54,2.5,-4.62,.93,2.79,canvas(192,576),.1);
          flake.name='Бумажная снежинка';
        }
        const map=flake.material.map;
        window.iskraPaper.draw(map.image,pattern);
        map.needsUpdate=true;
      }
      if(flake)flake.visible=!!pattern;
    }
    if ((label === shown && presenting === launched) || !['', 'Даты платежей', 'Остаток к оплате'].includes(label)) return;
    shown = label;presenting = launched;
    projectDisplay('board', label, board, launched);
    presentation.material.map.needsUpdate = true;
  };
};
