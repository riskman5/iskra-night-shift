/* The empty floor. Four door bits per bay, in clockwise order from north. */
window.iskraLiminal=(()=>{
  const {PI,sin,cos,hypot,min,max,abs,round,floor,atan2,exp}=Math;
  const N=161,count=N*N,start=(count-1)/2,step=[-N,1,N,-1],dx=[0,1,0,-1],dz=[-1,0,1,0];
  const size=5.4,half=size/2,speed=3.55;
  const cx=i=>(i%N-(N>>1))*size,cz=i=>(floor(i/N)-(N>>1))*size;
  const cell=(x,z)=>start+round(x/size)+N*round(z/size);
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  // Limit the input itself so reversing a swipe moves the lens immediately.
  const lookPitch=(n,first)=>first?clamp(n,-1.1,1.1):clamp(n,-.64,.24);
  function randomFrom(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  const scoreKey='iskra.liminal.spot.1';
  let sessionScore=0;
  function bestScore(){
    try{
      const n=Number(localStorage.getItem(scoreKey));
      if(Number.isInteger(n)&&n>0&&n<=3)sessionScore=max(sessionScore,n);
    }catch{}
    return sessionScore;
  }
  let gallery;
  const mosaicKey='iskra.liminal.mosaic.1';
  const inks=['','#ffda38','#65f6dc','#ff729a','#f4f7ff'];
  const sample='00000000'+'01100110'+'14111111'+'11111111'+'01111110'+'00111100'+'00011000'+'00000000';
  function wallpaper(){
    try{
      const data=localStorage.getItem(mosaicKey);
      if(/^[0-4]{64}$/.test(data)&&/[1-4]/.test(data))return data;
    }catch{}
    return '';
  }
  const wing=20,period=4;
  const bridgeKey='iskra.liminal.telecast.1';
  const plotKey='iskra.liminal.plot.1';
  function bridgeBest(){
    try{
      const n=Number(localStorage.getItem(bridgeKey));
      return Number.isSafeInteger(n)&&n>=10?n:0;
    }catch{return null}
  }
  const runway=3*size,flightKey='iskra.liminal.glider.1';
  function flightRecord(){
    try{
      const saved=localStorage.getItem(flightKey);
      return /^[1-8]$/.test(saved)?Number(saved):0;
    }catch{return null}
  }
  // A pair of real booths on the central aisle, one on each dry bank.
  const hall=start-2*N,farOffice=start-12*N,orbitRoom=hall+2,garden=hall-2,balanceRoom=hall+4,plotRoom=hall-4;
  const gardenKey='iskra.liminal.sakura.1';
  function gardenBest(){
    try{
      const n=Number(localStorage.getItem(gardenKey));
      return Number.isSafeInteger(n)&&n>=6?n:0;
    }catch{return null}
  }
  const lineKey='iskra.liminal.line.1';
  const santaKey='iskra.liminal.santa.1';
  function savedGifts(){
    try{
      const bits=localStorage.getItem(santaKey);
      return /^[0-7]$/.test(bits)?Number(bits):0;
    }catch{return null}
  }
  const skyKey='iskra.liminal.aurora.1';
  function skyRecord(){
    try{
      const r=JSON.parse(localStorage.getItem(skyKey));
      if(Number.isSafeInteger(r?.best)&&r.best>=9&&typeof r.on==='boolean')return {best:r.best,on:r.on};
    }catch(e){
      if(!(e instanceof SyntaxError))return null;
    }
    return {best:0,on:false};
  }
  let lineInMemory=false;
  const lobby=i=>abs(cx(i))<=wing*size&&cz(i)<=0&&cz(i)>gallery.near;
  const pattern=i=>lobby(i)?start+round(cx(i)/size)%period+round(cz(i)/size)*N:i;
  // Both wings repeat beyond the fog. Keep a five-bay buffer on both
  // sides of the splice so the two visible sets of rooms match exactly.
  function repeatWing(p){
    if(abs(p.x)>=(wing-6.5)*size&&lobby(cell(p.x,p.z)))p.x-=Math.sign(p.x)*period*size;
  }
  // All furniture fits in a quadrant. Even at the end of a desk bank the
  // centre lines of the bay stay clear for the guide, both ways.
  function offices(doors,exit,seed){
    const rooms=new Map();
    return i=>{
      if(rooms.has(i))return rooms.get(i);
      const fixtures=[],x=cx(i),z=cz(i),first=lobby(i);
      const add=(kind,x,z,w,d)=>fixtures.push({kind,x,z,w,d});
      if(i===orbitRoom||i===garden||i===balanceRoom){
        // Keep both centre lines clear past the two glass doors.
        if(i===garden)add('garden',x,z-1.51,2.32,1.07);
        else if(i===balanceRoom)add('balance',x,z-1.51,1.77,.96);
        else add('meeting',x,z-1.51,1.66,1.08);
        for(const side of [-1,1])add('pane',x+side*1.78,z+2.25,.89,.035);
      }else if(i!==exit&&!(abs(x)<gallery.span&&z<gallery.near&&z>gallery.far)){
        const random=randomFrom(seed+Math.imul(pattern(i),95471));
        for(const side of [-1,1]){
          const link=doors[i]&(side===1?2:8);
          for(const row of [-1,1]){
            if(i===plotRoom&&row<0){
              if(side===-1)add('plotter',x,z-1.55,1.45,.57);
              continue;
            }
            if(first&&(!link||z===0&&row>0))continue;
            const px=x+side*1.96,pz=z+row*1.35,roll=random();
            const booth=abs(px)<2&&z< -10&&row>0||abs(px)>13&&roll<.125;
            const line=(i===hall||i===farOffice)&&side===-1&&row===1;
            if(line||(first?booth:roll<.084)){
              add('pod',px,pz,.61,.58);
              if(line)fixtures[fixtures.length-1].line=true;
              if(i===hall&&side===1&&row===1)fixtures[fixtures.length-1].aurora=true;
            }else if(!first&&roll<.31){
              if(roll<.18)add('plant',px,pz,.24,.62);
            }else{
              const clock=first&&px===-1.96&&z===-size&&row===1;
              add(clock?'clock':'desk',px,pz-.35,.74,.4);
              // Three desks on the right of the first aisle. Never duplicate
              // a delivery when a distant office repeats the same layout.
              if(side===1){
                if(i===start+1&&row<0)fixtures[fixtures.length-1].santa=0;
                if(i===start+1-N)fixtures[fixtures.length-1].santa=row>0?1:2;
              }
              // The three switches belong to the actual entrance, never a repeated wing.
              if(first&&z===0&&row===-1){
                const bit=i===start&&side===1?1:i===start-2&&side===1?2:i===start+2&&side===-1?4:0;
                if(bit)fixtures[fixtures.length-1].star=bit;
                if(i===start&&side===-1)fixtures[fixtures.length-1].panorama=true;
              }
              // Adjacent chairs leave only an 18 cm slit between their wheels.
              add('seat',px,pz+.35,first?.44:.34,.36);
              if(first?abs(px)<2&&!clock||abs(px)>8&&row<0:roll>.88)
                add('plant',px-side*.966,pz,.206,.563);
            }
          }
        }
      }
      rooms.set(i,fixtures);
      return fixtures;
    };
  }
  function maze(seed){
    const random=randomFrom(seed),doors=new Uint8Array(count);
    const stack=new Int32Array(count),distance=new Uint16Array(count),next=new Uint8Array(count);
    function join(i,d){
      doors[i]|=1<<d;
      doors[i+step[d]]|=1<<(d^2);
    }
    // Separate the entrance office from the flooded gallery. The two
    // thresholds on the centre line remain the only ways in and out.
    // Mark the actual hand-built bays once. measure() clears this scratch
    // space before computing any distances.
    const reserved=distance;
    for(let n=0;n<12;n++){
      const width=n<3?wing:2;
      for(let x=-width;x<=width;x++){
        const i=start-n*N+x;
        reserved[i]=1;
        // Suites are separated by glass. The cross aisle by the lift never ends.
        const partition=(x<0?-x-1:x)%period===2;
        if(x<width&&(!n||n>2||!partition))join(i,1);
        if(x===0||n!==2&&n!==11)join(i,0);
      }
    }
    let top=1;
    stack[1]=farOffice;
    while(top>0){
      const i=stack[top];
      let choice=-1,options=0;
      // Keep the N/E/S/W reservoir sample in the same order for each seed.
      const col=i%N;
      if(i>=N&&!doors[i-N]&&random()*++options<1)choice=0;
      if(col<N-1&&!doors[i+1]&&random()*++options<1)choice=1;
      if(i<count-N&&!doors[i+N]&&random()*++options<1)choice=2;
      if(col&&!doors[i-1]&&random()*++options<1)choice=3;
      if(choice<0){top--;continue}
      join(i,choice);stack[++top]=i+step[choice];
    }
    // Knock out internal partitions in banks of bays. Keep the original
    // spanning tree between suites, so no office becomes an isolated island.
    for(let i=0;i<count;i++){
      if(reserved[i])continue;
      const col=i%N,row=floor(i/N);
      if(col<N-1&&!reserved[i+1]&&((col+1)%4||random()<.055))join(i,1);
      if(row<N-1&&!reserved[i+N]&&((row+1)%3||random()<.055))join(i,2);
    }
    function measure(from){
      distance.fill(65535);distance[from]=0;
      stack[0]=from;
      let end=1;
      for(let k=0;k<end;k++){
        const i=stack[k],mask=doors[i],dist=distance[i]+1;
        if((mask&1)&&distance[i-N]===65535){distance[i-N]=dist;next[i-N]=2;stack[end++]=i-N}
        if((mask&2)&&distance[i+1]===65535){distance[i+1]=dist;next[i+1]=3;stack[end++]=i+1}
        if((mask&4)&&distance[i+N]===65535){distance[i+N]=dist;next[i+N]=0;stack[end++]=i+N}
        if((mask&8)&&distance[i-1]===65535){distance[i-1]=dist;next[i-1]=1;stack[end++]=i-1}
      }
      if(end!==count)throw Error('Disconnected floor');
    }
    // Choose by walkable distance, never by straight-line distance through walls.
    measure(start);
    let exit=-1,score=Infinity,wall=0;
    for(let i=0;i<count;i++){
      if(doors[i]===15)continue;
      const weight=abs(distance[i]-98)+random();
      if(weight<score){exit=i;score=weight}
    }
    wall=next[exit]^2;
    while(doors[exit]&(1<<wall))wall=(wall+1)%4;
    measure(exit);
    // Among equally short routes take the unobstructed cross aisle back
    // to the lift before turning into the central passage.
    for(let j=1;j<=wing;j++){
      next[start+j]=3;
      next[start-j]=1;
    }
    return {doors,distance,next,exit,wall,office:offices(doors,exit,seed)};
  }
  // Sliding collision against partitions, including the ends of walls in the adjacent bay.
  function clear(map,p,a,b,r,eye=false){
    const limit=half-r;
    if(gallery.blocked(a,b,p))return false;
    const i=cell(a,b),u=a-cx(i),v=b-cz(i),h=u>0?1:3,k=v>0?2:0;
    const side=abs(u)>limit,end=abs(v)>limit;
    if(side&&!(map.doors[i]&(1<<h))||end&&!(map.doors[i]&(1<<k)))return false;
    if(side&&end&&(!(map.doors[i+step[h]]&(1<<k))||!(map.doors[i+step[k]]&(1<<h))))return false;
    // Adjacent desktops can meet on the seam between bays.
    return !occupied(map,i,a,b,eye)&&
      !(abs(u)>half-.32&&occupied(map,i+step[h],a,b,eye));
  }
  function occupied(map,i,a,b,eye){
    for(const f of map.office(i)){
      // A monitor or a chair back can hide the entire walker from the lens.
      const pad=eye&&f.kind!=='pod'&&f.kind!=='pane'?0:.31;
      if(abs(a-f.x)<f.w+pad&&abs(b-f.z)<f.d+pad)return true;
    }
    return false;
  }
  function move(map,p,x,z){
    const free=(a,b)=>clear(map,p,a,b,.58);
    const parts=max(1,Math.ceil(hypot(x,z)/.16));
    for(let j=0;j<parts;j++){
      if(free(p.x+x/parts,p.z))p.x+=x/parts;
      if(free(p.x,p.z+z/parts))p.z+=z/parts;
    }
  }
  function art(T,w,h,paint){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function surfaces(T){
    // Each felt panel sits between pairs of ash battens. Bake the
    // grazing light, contact shadows and fibres without reading pixels back.
    const wall=art(T,256,112,(g,w,h)=>{
      const sheet=g.createImageData(w,h),a=sheet.data;
      const value=new Float32Array(w),light=new Float32Array(w);
      const rib=[-86,-36,19,5,2,0,0,0,0,0,0,0,0,0,-5,-19];
      for(let x=0;x<w;x++){
        const u=x%64,v=x%128-63.5;
        value[x]=rib[u%16]-(u<16||u>=48?11:0)+(u===0?-32:0);
        light[x]=1/(1+v*v*.00165);
      }
      const fibre=randomFrom(214);
      for(let y=0,i=0;y<h;y++){
        const t=y/h,pool=125/(1+.022*(y-12)**2)+17;
        const base=209-51*t*t-105/(1+.032*y*y)-70/(1+.027*(y-h)**2);
        for(let x=0;x<w;x++){
          // Identical outer edges hide joins where the wall boxes overlap by 16 cm.
          const edge=x<8||x>=w-8;
          const spill=pool*(edge?.15:light[x]),v=base+(edge?-26:value[x]+fibre()*16-8);
          a[i++]=v+spill+4;a[i++]=v+.9*spill;a[i++]=v+.68*spill-8;a[i++]=255;
        }
      }
      g.putImageData(sheet,0,0);
      // Shadow gap, a recessed amber strip and a brushed aluminium kick plate.
      g.fillStyle='#2c3038';g.fillRect(0,91,w,4);
      g.fillStyle='#ffdf92';g.fillRect(0,93,w,1);
      for(let x=0;x<w;x+=64){
        for(let j=0;j<5;j++){
          g.fillStyle='#414956';g.fillRect(x+j*10+11,98,1,6);
          g.fillStyle='#e3dac8';g.fillRect(x+j*10+12,98,1,6);
        }
      }
    });
    // Keep floor knots and seams independent of wall resolution.
    const random=randomFrom(544450389);
    // Quarter-turned carpet tiles between the oak aisles. The mats
    // straddle the join between two 5.4 m office bays.
    const boards=art(T,288,288,(g,w,h)=>{
      const sheet=g.createImageData(w,h),pixels=sheet.data;
      const light=new Float32Array(h);
      for(let y=0;y<h;y++){
        const t=y%144-71.5;
        light[y]=.1*(1+cos(PI*t/72))+.36/(1+t*t*.038);
      }
      // Sample a different part of the same grain curve for each board.
      const rings=new Float32Array(320);
      for(let k=0;k<rings.length;k++){
        const t=k/8-6;
        rings[k]=8*sin(1.72*t+1.32*sin(.59*t))+3*sin(3.71*t)+4*sin(.48*t);
      }
      let seed=17;
      for(let row=0;row<h;row+=12){
        const side=row%144>=24&&row%144<120;
        let left=floor(random()*w);
        for(let j=0,remaining=w;j<3;j++){
          const length=j===2?remaining:79+floor(random()*32);
          const tone=93+random()*27,warm=random()*9,phase=random()*6;
          const knot=random()<.44,kx=16+random()*(length-32),ky=3+random()*6;
          const slope=(random()-.5)*.028;
          for(let x=0;x<length;x++){
            const col=(left+x)%w;
            if(side&&(col<104||col>=184))continue;
            const dx=(x-kx)*(.29+.04*warm),bow=x*slope+1.16*sin(x*.052+phase)+.26*sin(x*.17);
            let i=4*(row*w+col);
            for(let y=0;y<12;y++,i+=4*w){
              const dy=y-ky,r=dx*dx+dy*dy,flow=knot?1/(1+r*.092):0;
              const v=y+bow*(1-flow)-dy*flow,grain=rings[round((v+6+phase*3)*8)]-36*flow*flow;
              seed=Math.imul(seed,1664525)+1013904223|0;
              const noise=(seed>>>28)-7;
              let c=tone+noise+grain;
              if(!y||!x)c-=28;
              else if(y===1||x===1)c+=14;
              else if(y===11||x===length-1)c-=6;
              const sheen=light[row+y]*(1+.014*grain+.016*noise);
              pixels[i]=c+warm+sheen*113;pixels[i+1]=c-17+sheen*138;pixels[i+2]=c-31-warm+sheen*178;pixels[i+3]=255;
            }
          }
          left+=length;remaining-=length;
        }
      }
      // Slate and petrol blue tiles, with a woven stripe and brass edging.
      for(const row of [24,168])for(let y=0;y<96;y++){
        const wash=light[row+y]*32;
        for(let x=0;x<208;x++){
          const col=(x+184)%w,i=4*((row+y)*w+col);
          const edge=min(x,207-x,y,95-y);
          if(edge<2){
            pixels[i]=edge?215:37;pixels[i+1]=edge?175:34;pixels[i+2]=edge?107:40;
          }else{
            seed=Math.imul(seed,1664525)+1013904223|0;
            const turn=(floor(x/26)+floor(y/24))&1;
            const pile=turn?x:y,band=(floor(x/26)&1)?25-x%26:x%26;
            const line=abs(band-y%24);
            const stripe=line<3?17:line===5?10:0;
            const v=34+(seed>>>27)+wash+stripe+((pile&3)?0:9)-(x%26&&y%24?0:10);
            pixels[i]=v+turn*5;pixels[i+1]=v+14+turn*19;pixels[i+2]=v+30+turn*18;
          }
          pixels[i+3]=255;
        }
      }
      g.putImageData(sheet,0,0);
    });
    // Suspended acoustic cassettes. The lamp rows are 2.7 m apart.
    // Bake shadows at the four fin positions and the warm spill in between.
    const tiles=art(T,144,160,(g,w,h)=>{
      g.fillStyle='#252e3e';g.fillRect(0,0,w,h);
      const metal=g.createLinearGradient(0,0,33,0);
      for(const [t,c] of [[0,'#4a5566'],[.06,'#c6cdd6'],[.1,'#eef1ec'],[.25,'#b1bac4'],[.85,'#95a1af'],[1,'#535e71']])
        metal.addColorStop(t,c);
      for(let x=0;x<w;x+=36){
        g.save();g.translate(x,0);
        g.fillStyle=metal;g.fillRect(0,0,33,h);
        g.fillStyle='#3e465633';
        for(let j=5;j<=28;j+=3)g.fillRect(j,0,1,h);
        g.fillStyle='#c8cdd5';g.fillRect(35,0,1,h);
        // Return vents set into folded metal frames.
        const y=x%72?88:8;
        g.fillStyle='#d2d8d9';g.fillRect(3,y,28,28);
        g.fillStyle='#151f31';g.fillRect(3,y,28,26);
        g.fillStyle='#5f6877';g.fillRect(4,y+1,26,24);
        g.fillStyle='#252e3e';
        for(let v=3;v<24;v+=3)g.fillRect(6,y+v,22,2);
        g.fillStyle='#ffc84a';g.fillRect(24,y+23,5,2);
        g.restore();
      }
      for(let y=0;y<h;y+=80){
        const spill=g.createLinearGradient(0,y,0,y+80);
        for(const [t,c] of [[0,'#0e172d91'],[.1,'#1e304a91'],[.23,'#1f253628'],[.3,'#0c1c3191'],[.44,'#fff1c488'],[.5,'#ffedb8f0'],[.56,'#fff1c488'],[.7,'#0c1c3191'],[.77,'#1f253628'],[.9,'#1e304a91'],[1,'#0e172d91']])
          spill.addColorStop(t,c);
        g.fillStyle=spill;g.fillRect(0,y,w,80);
        g.fillStyle='#253042';g.fillRect(0,y,w,4);
        g.fillStyle='#aab4c3';g.fillRect(0,y,w,1);
        for(let x=0;x<w;x+=36)g.fillRect(x+31,y,5,5);
      }
    });
    const halo=art(T,128,128,g=>{
      const glow=g.createRadialGradient(64,64,0,64,64,64);
      glow.addColorStop(0,'#fff9e186');glow.addColorStop(.39,'#fff3d934');glow.addColorStop(1,'#fff4c100');
      g.fillStyle=glow;g.fillRect(0,0,128,128);
    });
    const ao=art(T,8,128,g=>{
      const shadow=g.createLinearGradient(0,0,0,128);
      shadow.addColorStop(0,'#23170fb0');shadow.addColorStop(.19,'#41261566');shadow.addColorStop(1,'#54332600');
      g.fillStyle=shadow;g.fillRect(0,0,8,128);
    });
    const sign=art(T,384,100,g=>{
      g.fillStyle='#af2b1c';g.fillRect(0,0,384,100);
      g.fillStyle='#fff3c6';g.font='bold 72px Arial';g.textAlign='center';g.fillText('ВЫХОД',192,76);
    });
    return {wall,boards,tiles,halo,ao,sign};
  }
  // The same view is printed on the hanging monitor and drawn at full
  // resolution on the receiver. Only the receiver animates the bridge.
  function neva(g,lift){
    g.save();g.scale(g.canvas.width/480,g.canvas.height/240);
    const sky=g.createLinearGradient(0,0,0,240);
    for(const [p,c] of [[0,'#131644'],[.36,'#744997'],[.67,'#ff997e'],[.68,'#6e5a9d'],[1,'#101d49']])sky.addColorStop(p,c);
    const rect=(color,...r)=>{g.fillStyle=color;g.fillRect(...r)};
    const disc=(color,x,y,r)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
    const rand=randomFrom(1703),ink='#121937',gold='#ffdb7d';
    rect(sky,0,0,480,240);
    for(let i=0;i<86;i++)disc('#fff4e5aa',480*rand(),103*rand(),rand()*1.35);
    for(const [r,c] of [[40,'#ffbfb017'],[29,'#ffdba326'],[21,'#fff3ca']])disc(c,244,66,r);
    for(const [x,r] of [[79,13],[376,20]]){
      rect('#49346a',x-r,115,2*r,48);disc('#49346a',x,115,r);
      rect('#402b60',x-2,81,4,32);
      rect(gold,x-1,x<100?29:67,2,30+(x<100?30:0));disc(gold,x,x<100?29:67,2.5);
    }
    for(let x=0;x<480;){
      const y=119+rand()*23,w=16+rand()*32;
      rect(rand()<.5?'#362956':'#433360',x,y,w,163-y);
      rect('#342558',x-1,y,w+2,3);
      for(let i=4;i<w-2;i+=7)for(let j=y+6;j<158;j+=9)if(rand()<.72)rect(gold,x+i,j,3,5);
      x+=w;
    }
    for(let i=0;i<320;i++){
      const y=164+rand()*76;
      rect(i%3?'#ec90a557':'#8adaef77',rand()*480,y,rand()*21,1.5);
      if(i%5===0)rect('#ffe6a28c',242+(rand()-.5)*(y-142),y,14,1.5);
    }
    for(const side of [-1,1]){
      g.save();g.translate(240-side*76,151);g.scale(side,1);
      rect(ink,-165,0,169,11);rect(ink,-14,7,23,20);
      rect(gold,-165,0,168,2);
      for(let x=-152;x<0;x+=38){
        rect(ink,x,-16,2,16);disc(gold,x+1,-17,2.8);disc('#ffcb5b36',x+1,-17,6);
        rect('#fed07877',x-2,15,5,12);
      }
      g.rotate(-.94*lift);
      rect(ink,0,0,76,9);rect(gold,0,0,76,2);
      for(let x=5;x<76;x+=9)disc('#fff6cd',x,5,1.4);
      disc('#ff7182',75,0,2.6);g.restore();
    }
    // A little river boat passes between the raised leaves.
    const x=150+90*lift;
    rect('#fff7da',x-13,166,27,7);rect(ink,x-20,173,40,6);rect('#ff765d',x-16,179,32,3);
    for(let i=-9;i<=9;i+=6)rect('#445471',x+i,168,4,3);
    rect('#ffe3a0b0',x-32,185,48,1.6);g.restore();
  }
  // Equal masses exchange the horizontal velocity at the bottom of the arc.
  // Phase is measured in half periods. Apply restitution only at impacts,
  // so the peak angle and the number of transfers are independent of FPS.
  function pendulum(elapsed,limit){
    const halfPeriod=PI*Math.sqrt(.74/9.81)*(1+.88**2/16);
    const phase=elapsed/halfPeriod,hits=min(limit,floor(phase+.5));
    const angle=hits===limit?0:-.88*.86**hits*cos(PI*phase);
    return {hits,angle,done:hits===limit};
  }
  // The preview, the print in the room and the reward share one drawing.
  function mail(g,printed){
    g.save();g.scale(g.canvas.width/384,g.canvas.height/216);
    const night=g.createLinearGradient(0,0,245,245);
    night.addColorStop(0,'#17617a');night.addColorStop(1,'#0a1b3b');
    g.fillStyle=night;g.fillRect(0,0,384,216);
    function shape(fill,d){
      g.fillStyle=fill;g.fill(new Path2D(d));
    }
    function dot(x,y,r,c){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
    }
    const gold='#ffda62',white='#fff7dd',ink='#152139';
    g.strokeStyle='#98eae980';g.lineWidth=1;g.strokeRect(8,8,368,200);
    if(printed){
      for(let i=0;i<54;i++){
        const x=15+(i*53)%354,y=16+(i*i*37)%181;
        if(x<173||y<42||y>174)dot(x,y,i%3+.4,'#b0ecf7aa');
      }
      for(const [x,y] of [[39,70],[156,36],[215,174],[309,39],[351,168]]){
        g.save();g.translate(x,y);shape(gold,'M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12');g.restore();
      }
      shape('#e49230','M29 102 97 50 165 102V181H29Z');
      shape('#ef5c24','M52 92 46 30 81 55 Q97 51 113 55 L148 30 142 92 153 107 97 147 41 107Z');
      shape(ink,'M50 40 72 59 55 73ZM144 40 122 59 139 73Z');
      shape(white,'M41 107 Q60 75 97 111 Q134 75 153 107L97 156Z');
      for(const x of [77,117])dot(x,86,4.4,ink);
      shape(ink,'M89 107 Q97 103 105 107 Q97 125 89 107');
      shape(gold,'M29 102 97 148 165 102V181H29Z');
      shape('#f6ac36','M29 181 97 131 165 181Z');
      shape('#ffe489','M29 181 97 139 165 181Z');
      g.font='bold 32px Arial';g.fillStyle=white;
      g.fillText('С Новым',187,92);g.fillText('годом!',187,129);
    }else{
      g.lineWidth=4;g.lineJoin='round';g.strokeStyle=gold;
      g.stroke(new Path2D('M29 179V92L97 40 165 92V179H29L165 92H29L165 179'));
      g.font='bold 30px Arial';g.fillStyle=white;
      g.fillText('Одной',188,92);g.fillText('линией',188,127);
    }
    g.fillStyle=gold;g.font='bold 14px Arial';g.fillText('T–SPACE    /    17',189,155);
    g.restore();
  }
  function environment(T,map,seed,eco){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.028,76);
    scene.background=new T.Color(0xa38868);scene.fog=new T.Fog(0xaa8e68,7,24);
    const materials=surfaces(T),batches=[],obj=new T.Object3D(),color=new T.Color();
    const boxGeo=new T.BoxGeometry(),flat=new T.PlaneGeometry(),post=new T.CylinderGeometry(1,1,1,10);
    const light=new T.DirectionalLight(0xfff7ed,1.82);
    light.position.set(-1.6,4,1.7);
    scene.add(light,new T.HemisphereLight(0xeef6ff,0xb9b2ac,1.52));
    const furniture=[],clip=new T.Frustum(),vp=new T.Matrix4(),lastView=new T.Matrix4();
    function upload(attr,count){
      attr.clearUpdateRanges();
      attr.addUpdateRange(0,count*attr.itemSize);
      attr.needsUpdate=true;
    }
    // Dense fixtures have baked colours, unit scale and no reflection pass.
    // Cache bounds on a room change and repack only when the visible set changes.
    function cullFurniture(){
      camera.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(lastView.equals(vp))return;
      lastView.copy(vp);
      clip.setFromProjectionMatrix(vp);
      for(const group of furniture){
        const {mesh,bounds,matrices,indices,tints}=group;
        if(tints&&!wingView)continue;
        let visible=group.base||0,changed=false;
        for(let j=0;j<group.count;j++){
          if(!clip.intersectsSphere(bounds[j]))continue;
          if(indices[visible]!==j){
            indices[visible]=j;changed=true;
            mesh.setMatrixAt(visible,matrices[j]);
            if(tints)mesh.setColorAt(visible,tints[j]);
          }
          visible++;
        }
        if(changed||visible>mesh.count){
          upload(mesh.instanceMatrix,visible);
          if(tints)upload(mesh.instanceColor,visible);
        }
        mesh.count=visible;
      }
    }
    let wingView=false;
    // The same small palette is repeated on thousands of office fixtures.
    const palette=new Map();
    function batch(geometry,n,map,shaded=false,transparent=false){
      const params=map?{map}:{};
      if(geometry.attributes.color)params.vertexColors=true;
      if(transparent)Object.assign(params,{transparent:true,depthWrite:false});
      const mat=shaded?new T.MeshLambertMaterial(params):new T.MeshBasicMaterial(params);
      const mesh=new T.InstancedMesh(geometry,mat,n);
      // Let each camera reject entire out-of-view signs and screens.
      mesh.frustumCulled=geometry===flat&&!transparent&&n<=64;
      scene.add(mesh);mesh.count=0;
      batches.push(mesh);
      const bank=geometry===boxGeo&&!map?
        {mesh,bounds:[],matrices:[],tints:[],indices:[]}:null;
      if(bank)furniture.push(bank);
      return (x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>{
        if(mesh.count>=n)return;
        if(rx||ry||rz){
          obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();
        }else obj.matrix.makeScale(w,h,d).setPosition(x,y,z);
        let tint=palette.get(c);
        if(!tint){tint=new T.Color().setHex(c);palette.set(c,tint)}
        if(bank&&wingView){
          if(bank.count+bank.base>=n)return;
          const j=bank.count++;
          (bank.matrices[j]??=new T.Matrix4()).copy(obj.matrix);
          const bound=bank.bounds[j]??={center:new T.Vector3()};
          bound.center.set(x,y,z);bound.radius=.5*Math.sqrt(w*w+h*h+d*d)+.001;
          bank.tints[j]=tint;
          return;
        }
        mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,tint);
      };
    }
    const wall=batch(boxGeo,600,materials.wall),ground=batch(flat,165,materials.boards);
    let broadcast,record=bridgeBest()||0;
    function tune(best){
      record=best;
      const g=materials.cast.image.getContext('2d');
      if(record)neva(g,1);
      else{
        g.fillStyle='#122840';g.fillRect(0,0,240,120);
        g.strokeStyle='#6bf3ee';g.lineWidth=4;g.beginPath();
        for(let x=14;x<227;x++)g.lineTo(x,39+sin(x*.16)*22*exp(-((x-120)**2)/2800));
        g.stroke();g.fillStyle='#ffdd45';g.font='800 29px Arial';
        g.fillText('ТЕЛЕМОСТ',35,99,175);
      }
      materials.cast.needsUpdate=true;
    }
    function receiver(){
      if(broadcast)return;
      materials.cast=art(T,240,120,()=>{});
      broadcast=new T.Mesh(flat,new T.MeshBasicMaterial({map:materials.cast}));
      broadcast.layers.set(1);broadcast.position.set(-3*size,2.48,-2.775);
      broadcast.scale.set(1.7,.85,1);scene.add(broadcast);tune(record);
    }
    const ceiling=batch(flat,165,materials.tiles),shade=batch(flat,580,materials.ao,false,true);
    // Each of the 11×11 bays needs two lamps and at most two sign posts.
    // Only the inner 5×5 can have mugs (four desks, two cylinders each).
    const glare=batch(flat,185,materials.halo,false,true),basic=batch(boxGeo,2*121+10);
    const box=batch(boxGeo,8100,null,true),rod=batch(post,2*121+8*25+12,null,true);
    const coal=0x292635,metal=0x8e8380;
    camera.layers.enable(1);
    const H=3.08;
    // Bake one copy of each piece. The banks share geometry and an instance
    // buffer instead of submitting every caster, leaf and key individually.
    function fixture(make,n){
      const pos=[],rgb=[],indices=[],v=new T.Vector3(),up=new T.Vector3(0,1,0);
      function vertex(x,y,z,light=1){
        pos.push(x,y,z);rgb.push(color.r*light,color.g*light,color.b*light);
      }
      function face(c,a,b,d){
        const j=pos.length/3;
        indices.push(j,j+1,j+2);
        color.setHex(c);vertex(...a);vertex(...b);vertex(...d);
      }
      function bake(geo,c){
        obj.updateMatrix();color.setHex(c);
        const attr=geo.attributes.position;
        // Keep the four distinct corners of each box face. Hard edges
        // stay sharp; round tubing still uses separate flat facets.
        const offset=pos.length/3,box=geo===boxGeo;
        for(let i=0;i<geo.index.count;i++)indices.push(offset+(box?geo.index.getX(i):i));
        const count=box?attr.count:geo.index.count;
        for(let i=0;i<count;i++){
          v.fromBufferAttribute(attr,box?i:geo.index.getX(i)).applyMatrix4(obj.matrix);
          vertex(v.x,v.y,v.z);
        }
      }
      function block(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
        obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);
        obj.scale.set(w,h,d);bake(boxGeo,c);
      }
      const cyl=new T.CylinderGeometry(1,1,1,6);
      function pipe(x,y,z,a,b,d,r,c){
        obj.position.set((x+a)/2,(y+b)/2,(z+d)/2);
        v.set(a-x,b-y,d-z);obj.scale.set(r,v.length(),r);
        obj.quaternion.setFromUnitVectors(up,v.normalize());bake(cyl,c);
      }
      make(block,pipe,face);cyl.dispose();
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true}),n);
      // Single leaf surfaces share their vertices with the reverse side.
      if(make===buildPlanter)mesh.material.side=T.DoubleSide;
      mesh.frustumCulled=false;scene.add(mesh);mesh.count=0;
      mesh.layers.set(1);
      geo.computeBoundingSphere();
      const bounds=Array.from({length:n},()=>geo.boundingSphere.clone());
      const matrices=Array.from({length:n},()=>new T.Matrix4());
      const group={mesh,bounds,matrices,indices:new Int16Array(n),count:0};
      furniture.push(group);
      return (x,z,ry=0)=>{
        if(group.count>=n)return;
        const j=group.count++;
        matrices[j].makeRotationY(ry).setPosition(x,0,z);
        bounds[j].copy(geo.boundingSphere).applyMatrix4(matrices[j]);
      };
    }
    function buildSeat(box,pipe,face){
      const graphite=0x222934,trim=0x262c36,cloth=0x2e3540,steel=0x87939e;
      function quad(color,a,b,c,d){
        face(color,a,b,c);face(color,a,c,d);
      }
      function band(color,lo,hi){
        for(let i=0;i<lo.length;i++){
          const j=(i+1)%lo.length;
          quad(color,lo[i],hi[i],hi[j],lo[j]);
        }
      }
      // Tapered spokes and rolling castors, with a telescoping gas lift.
      for(let k=0;k<5;k++){
        const a=k*Math.PI*.4,s=Math.sin(a),c=Math.cos(a);
        const p=(x,y,z)=>[x*c+z*s,y,z*c-x*s];
        const from=[p(-.028,.134,0),p(.028,.134,0),p(.028,.091,0),p(-.028,.091,0)];
        const end=[p(-.019,.084,.278),p(.019,.084,.278),p(.019,.052,.278),p(-.019,.052,.278)];
        band(steel,from,end);
        quad(trim,end[0],end[3],end[2],end[1]);
        pipe(...p(-.027,.032,.262),...p(.027,.032,.262),.035,graphite);
      }
      pipe(0,.078,0,0,.25,0,.052,graphite);
      pipe(0,.25,0,0,.39,0,.03,steel);
      box(0,.383,.015,.268,.064,.29,graphite);
      // Padded seat with a rolled front edge.
      const rim=[[-.76,-1],[.76,-1],[1,-.74],[1,.70],[.73,1],[-.73,1],[-1,.70],[-1,-.74]];
      const cushion=(y,w,d)=>rim.map(([x,z])=>[w*x,y,d*z]);
      const base=cushion(.395,.222,.191),edge=cushion(.431,.259,.233);
      const seam=cushion(.466,.26,.24),top=cushion(.495,.235,.216);
      band(graphite,base,edge);band(trim,edge,seam);band(cloth,seam,top);
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face(cloth,[0,.495,0],top[j],top[i]);
        face(graphite,[0,.395,0],base[i],base[j]);
      }
      // The back curves in at the waist and rounds over at the shoulders.
      const rail=[[.209,.424,.205],[.205,.621,.195],[.227,.888,.267],[.218,1.044,.310],[.180,1.102,.322]];
      for(const sign of [-1,1]){
        let prev;
        for(const [w,y,z] of rail){
          const x=w*sign;
          const next=[[x-.018,y,z-.021],[x+.018,y,z-.021],[x+.018,y,z+.021],[x-.018,y,z+.021]];
          if(prev)band(graphite,prev,next);
          prev=next;
        }
        box(sign*.257,.533,.012,.04,.195,.052,trim);
        box(sign*.266,.646,-.006,.079,.047,.257,graphite);
      }
      box(0,.533,.201,.416,.06,.04,trim);
      box(0,.621,.197,.427,.082,.061,graphite);
      box(0,.625,.231,.096,.017,.009,0xf9bf33);
      box(0,1.091,.321,.405,.053,.051,graphite);
      box(0,1.159,.317,.051,.124,.031,graphite);
      box(0,1.244,.31,.295,.146,.082,trim,.09);
      // Open weave. Each strip is visible from either side of the desk.
      for(let i=0;i<16;i++){
        const y=.565+i*.032;
        const n=y<.621?0:y<.888?1:2;
        const [x0,y0,z0]=rail[n],[x1,y1,z1]=rail[n+1],t=(y-y0)/(y1-y0);
        const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
        const a=[-x,y,z],b=[x,y,z],c=[x,y+.021,z+.005],d=[-x,y+.021,z+.005];
        quad(trim,a,b,c,d);quad(cloth,d,c,b,a);
      }
    }
    function buildPod(box,pipe,face,pink=false){
      const shell=pink?0xc52a6d:0x3baf68,trim=pink?0x74123d:0x1b6a50,seal=0x213533,steel=0x9caeaf,oak=0xd9ae77;
      // Rounded shell, bevel, door seal and acoustic lining.
      function ring(inset,z){
        const out=[],r=.15-inset;
        for(let k=0;k<4;k++){
          const x=(k===0||k===3) ? .45 : -.45,y=k<2 ? 2.15 : .15;
          for(let i=0;i<=4;i++){
            const a=(k*4+i)*Math.PI/8;
            out.push([x+r*Math.cos(a),y+r*Math.sin(a),z]);
          }
        }
        return out;
      }
      function quad(c,a,b,d,e){face(c,a,b,d);face(c,a,d,e)}
      const back=ring(0,-.555),inner=ring(.084,-.505);
      let prev=back;
      for(const [c,next] of [[shell,ring(0,.452)],[pink?0xeb649b:0x5dc37a,ring(.02,.476)],[shell,ring(.073,.476)],[trim,ring(.084,.448)],[seal,ring(.084,.425)],[0x718280,inner]]){
        for(let i=0;i<prev.length;i++){
          const j=(i+1)%prev.length;
          quad(c,prev[i],prev[j],next[j],next[i]);
        }
        prev=next;
      }
      for(let i=0;i<back.length;i++){
        const j=(i+1)%back.length;
        face(trim,[0,1.15,-.555],back[j],back[i]);
        face(0x607372,[0,1.15,-.505],inner[i],inner[j]);
      }
      for(let i=-7;i<=7;i++){
        const x=i*.063;
        quad(0x4c605e,[x,.135,-.504],[x+.009,.135,-.504],[x+.009,2.165,-.504],[x,2.165,-.504]);
      }
      // Recessed ceiling lamp and ventilation slots.
      box(0,2.205,0,.69,.026,.51,seal);
      box(0,2.189,0,.63,.01,.45,0xfff8d6);
      for(let i=0;i<4;i++){
        const z=.30+i*.028;
        quad(seal,[-.25,2.214,z],[.25,2.214,z],[.25,2.214,z+.012],[-.25,2.214,z+.012]);
      }
      // Oak counter, laptop and a charging outlet.
      box(0,1.02,-.29,1.032,.045,.428,oak);
      box(0,.97,-.36,.97,.056,.25,trim);
      box(.07,1.05,-.255,.356,.015,.233,steel);
      box(.07,1.058,-.289,.314,.004,.115,seal);
      box(.07,1.165,-.382,.356,.224,.014,seal,-.13);
      box(.07,1.168,-.374,.331,.194,.004,0x568398,-.13);
      box(-.345,1.174,-.491,.198,.091,.028,seal);
      box(-.30,1.174,-.475,.048,.014,.006,0xffcf48);
      pipe(.372,1.043,-.185,.372,1.16,-.185,.043,0xfff4db);
      pipe(.372,1.155,-.185,.372,1.17,-.185,.047,seal);
      for(let i=0;i<5;i++){
        const x=.014+i*.029,y=1.118+[.038,.064,.055,.098,.122][i];
        const screen=(u,v)=>[u,v,-.37-(v-1.168)*.131];
        quad(i===4 ? 0xffda59 : 0xb7e1ed,screen(x,1.118),screen(x+.019,1.118),screen(x+.019,y),screen(x,y));
      }
      // Adjustable stool.
      pipe(-.16,.084,.163,-.16,.105,.163,.19,seal);
      pipe(-.16,.105,.163,-.16,.685,.163,.033,steel);
      pipe(-.16,.665,.163,-.16,.747,.163,.186,0xe4ac37);
      box(-.16,.345,.08,.024,.022,.17,steel);
      box(-.16,.345,.002,.254,.024,.026,steel);
      for(const s of [-1,1]){
        box(s*.6,.285,-.025,.006,.193,.804,0x181f24);
        for(let k=0;k<5;k++)box(s*.605,.213+.034*k,-.025,.007,.009,.781,0x384346);
        box(s*.596,1.15,.44,.016,2.045,.026,seal);
      }
      // Door hardware; glass is a separate transparent mesh at z=.437.
      for(const y of [.46,1.84])box(-.51,y,.46,.086,.14,.054,seal);
      for(const y of [.966,1.294])box(.408,y,.486,.035,.038,.108,steel);
      pipe(.408,.935,.54,.408,1.325,.54,.019,seal);
      box(0,2.256,.481,.25,.044,.016,seal);
      box(0,2.256,.491,.184,.016,.006,0xa4ffc3);
    }
    function buildDesk(block){
      const ink=0x1c2530,silver=0xbac0c6;
      for(const s of [-1,1]){
        block(s*.61,.026,0,.066,.052,.68,silver);
        block(s*.61,.23,0,.083,.41,.118,0xdee2e3);
        block(s*.61,.56,0,.072,.34,.096,silver);
      }
      block(0,.651,-.18,1.19,.093,.127,0x616b73);
      block(0,.738,0,1.474,.046,.796,0xfff7eb);
      block(0,.954,-.362,1.456,.422,.029,0xb1b6bf);
      for(const s of [-1,1])block(s*.481,1.152,-.362,.068,.047,.039,0x535c66);
      block(.045,.77,-.147,.314,.018,.159,ink);
      block(.045,.975,-.197,.052,.408,.055,ink);
      block(.045,1.177,-.125,.764,.445,.047,ink);
      block(.045,1.141,-.17,.447,.246,.065,0x333840);
      block(.045,1.42,-.128,.073,.044,.05,ink);
      block(.045,1.42,-.10,.019,.019,.009,0x61748c);
      block(.045,.78,.201,.465,.031,.164,ink);
      block(.414,.778,.185,.07,.034,.111,0x343941,0,-.12);
      block(.557,.79,-.269,.176,.066,.112,0x4c505a);
    }
    function buildPlanter(block,pipe,face){
      const frame=0x34383a,rand=randomFrom(83465);
      for(const end of [-1,1])for(const s of [-1,1]){
        block(.151*s,.182,end*.44,.024,.364,.028,frame,0,0,s*.108);
      }
      block(0,.48,0,.39,.312,1.102,frame);
      block(0,.595,0,.41,.073,1.126,0x424748);
      for(let j=0;j<34;j++){
        const z=(rand()-.5)*.914,a=j*2.4,r=.14+.19*rand(),y=.724+rand()*.33;
        const c=[0x407756,0x779734,0x497143,0x2f6640,0x789c52][j%5];
        // Dark stems, raised midribs and light tips in the office light.
        const p=(u,h,w,light)=>[u*sin(a)+w*cos(a),h,z+u*cos(a)-w*sin(a),light];
        const stem=p(.012,.615,0,.24),ridge=p(r*.6,y,0,1.58),tip=p(r,y-.041-rand()*.124,0,1.2);
        for(const s of [-1,1]){
          const base=p(r*.32,y-.083,s*.049,.58),edge=p(r*.64,y-.034,s*.068,.82);
          const lip=p(r*.89,(tip[1]+y)*.5,s*.038,.96);
          for(const [a,b,d] of [[stem,ridge,base],[base,ridge,edge],[edge,ridge,lip],[lip,ridge,tip]]){
            face(c,a,b,d);
          }
        }
      }
    }
    const desk=fixture(buildDesk,164),seat=fixture(buildSeat,56),planter=fixture(buildPlanter,80);
    const green=fixture(buildPod,40),pink=fixture((...tools)=>buildPod(...tools,true),40);
    // Bake the pendant highlights into the glass once, including after
    // the panorama wakes up. The rows still share the same screen maps.
    function reflectLights(c){
      const g=c.getContext('2d'),w=c.width,h=c.height;
      g.save();g.scale(w,h);
      const sheen=g.createLinearGradient(.04,0,.84,.64);
      for(const [u,tint] of [[0,'#e5f8ff35'],[.28,'#b3d9f412'],[.29,'#aac5ec04'],[1,'#08132918']])
        sheen.addColorStop(u,tint);
      g.fillStyle=sheen;g.fillRect(0,0,1,1);
      g.transform(1,-.065,.14,1,0,.035);
      for(const x of [-.12,.45]){
        g.fillStyle='#d3f6ff17';g.fillRect(x,.074,.51,.047);
        g.fillStyle='#e1fbff42';g.fillRect(x,.09,.51,.012);
      }
      g.restore();
    }
    function print(key,w,h,paint,n=164,alpha=false){
      materials[key]=art(T,w,h,paint);
      if(['panorama','code','bank'].includes(key))reflectLights(materials[key].image);
      return batch(flat,n,materials[key],false,alpha);
    }
    function shield(g,x,y,r){
      g.save();g.translate(x,y);g.scale(r,r);
      g.fillStyle='#ffdd2d';g.beginPath();g.moveTo(-41,-42);g.lineTo(41,-42);
      g.lineTo(41,4);g.quadraticCurveTo(41,25,0,46);g.quadraticCurveTo(-41,25,-41,4);g.fill();
      g.fillStyle='#121822';g.fillRect(-26,-22,52,12);g.fillRect(-7,-16,14,36);g.restore();
    }
    const badge=print('guide',768,128,g=>{
      g.fillStyle='#1b222c';g.fillRect(0,0,768,128);
      shield(g,71,64,.93);g.font='bold 71px Arial';g.fillStyle='#f7f8fd';g.fillText('T-Space',143,88);
      g.font='bold 48px Arial';g.fillStyle='#ffdf3c';g.fillText('17   /   ∞',531,81);
    },64);
    // Freestanding direction signs above the long aisle.
    function guide(x,z,a){
      for(const s of [-1,1])rod(x+s*.785*cos(a),2.811,z-s*.785*sin(a),.012,.51,.012,0x343b47);
      box(x,2.39,z,2.19,.384,.06,0x1c222d,a);
      for(const s of [-1,1])badge(x+s*.032*sin(a),2.39,z+s*.032*cos(a),2.16,.36,1,0xffffff,a+(s<0?PI:0));
    }
    const linePlate=print('line',256,72,(g,w,h)=>{
      g.fillStyle='#ffdb36';g.fillRect(0,0,w,h);
      g.fillStyle='#142330';g.font='800 38px Arial';g.fillText('Линия 17',72,50);
      g.strokeStyle=g.fillStyle;g.lineWidth=10;g.lineCap='round';
      g.beginPath();g.moveTo(30,19);g.lineTo(21,22);g.quadraticCurveTo(27,45,47,52);g.lineTo(52,43);g.stroke();
    },4);
    const auroraPlate=print('polarSign',192,54,(g,w,h)=>{
      g.fillStyle='#102330';g.fillRect(0,0,w,h);
      g.fillStyle='#83ffe2';g.font='bold 32px Arial';g.fillText('Сияние',56,38);
      g.strokeStyle=g.fillStyle;g.lineWidth=4;g.lineCap='round';
      for(let x=0;x<6;x++){
        const y=10+sin(x)*5;g.beginPath();g.moveTo(13+x*6,y);g.lineTo(13+x*6,y+24);g.stroke();
      }
    },2);
    const orbitPlate=print('orbitSign',192,48,(g,w,h)=>{
      g.fillStyle='#ffdc39';g.fillRect(0,0,w,h);
      g.strokeStyle=g.fillStyle='#122338';g.lineWidth=3;
      g.beginPath();g.arc(29,24,11,0,2*PI);g.fill();
      g.beginPath();g.ellipse(29,24,21,5,-.48,0,2*PI);g.stroke();
      g.font='bold 32px Arial';g.fillText('Орбита',59,35);
    },3);
    const plotPlate=print('plotSign',192,48,(g,w,h)=>{
      g.fillStyle='#133457';g.fillRect(0,0,w,h);
      g.lineWidth=3;g.strokeStyle='#ffdd57';
      g.stroke(new Path2D('M10 36V17L28 6 46 17V36H10M10 17L28 30 46 17'));
      g.fillStyle='white';g.font='bold 32px Arial';g.fillText('Плоттер',56,35,128);
    },2);
    const balancePlate=print('balanceSign',192,48,(g,w,h)=>{
      g.fillStyle='#11313e';g.fillRect(0,0,w,h);
      g.fillStyle=g.strokeStyle='#ffdb68';g.lineWidth=2;
      for(let i=0;i<4;i++){
        const x=18+i*10,u=i?x:7;
        g.beginPath();g.moveTo(x,8);g.lineTo(u,i?32:26);g.stroke();
        g.beginPath();g.arc(u,i?32:26,5,0,PI*2);g.fill();
      }
      g.fillStyle='white';g.font='bold 32px Arial';g.fillText('Баланс',62,35,124);
    },2);
    const flightPlate=print('flightSign',240,64,(g,w,h)=>{
      g.fillStyle='#102238';g.fillRect(0,0,w,h);
      g.fillStyle='#ffdd34';
      g.beginPath();g.moveTo(9,27);g.lineTo(62,10);g.lineTo(49,54);g.lineTo(32,38);g.lineTo(54,17);
      g.lineTo(26,34);g.fill();
      g.fillStyle='white';g.font='bold 29px Arial';g.fillText('Слалом 17',74,42);
    },1);
    const gardenPlate=print('gardenSign',192,48,(g,w,h)=>{
      g.fillStyle='#193e3c';g.fillRect(0,0,w,h);
      g.fillStyle='#ffafbf';
      for(let j=0;j<5;j++){
        g.save();g.translate(28,24);g.rotate(j*PI*.4);
        g.beginPath();g.ellipse(0,-10,5.6,9,0,0,PI*2);g.fill();g.restore();
      }
      g.fillStyle='#ffdf62';g.beginPath();g.arc(28,24,4,0,2*PI);g.fill();
      g.fillStyle='#ffefe4';g.font='bold 32px Arial';g.fillText('Сакура',57,34);
    },2);
    const santaPlate=print('santa',192,108,(g,w,h)=>{
      const glow=g.createRadialGradient(96,90,5,96,50,115);
      glow.addColorStop(0,'#254459');glow.addColorStop(1,'#081523');
      g.fillStyle=glow;g.fillRect(0,0,w,h);
      g.fillStyle='#fff';
      g.fillRect(71,38,50,11);g.fillRect(75,51,42,18);
      g.strokeStyle='#fff';g.lineWidth=4;
      for(const s of [-1,1]){
        g.beginPath();g.ellipse(96+s*9,31,11,5,s*-.49,0,2*PI);g.stroke();
        for(let i=0;i<6;i++){
          const x=96+s*(40+i*9),y=18+(i*27)%49;
          g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7);
        }
      }
      g.fillStyle='#162738';g.fillRect(92,38,8,31);
      g.fillStyle='white';g.font='bold 20px Arial';g.textAlign='center';
      g.fillText('Тайный Санта',96,96);
    },4);
    const idle=print('sleep',256,128,g=>{
      const r=g.createLinearGradient(0,0,256,46);
      for(const [p,c] of [[0,'#11161a'],[.22,'#313b45'],[.76,'#0f141b'],[1,'#181e25']])r.addColorStop(p,c);
      g.fillStyle=r;g.fillRect(0,0,256,128);
      // Reflections of the pendant rails and rows of screens in smoked glass.
      g.save();g.transform(1,.042,-.23,1,0,-6);
      for(let i=0;i<3;i++){
        g.fillStyle='#c6ecff10';g.fillRect(0,11+i*14,280,7);
        g.fillStyle='#d9edff3b';g.fillRect(0,13+i*14,280,2);
      }
      for(let x=8;x<300;x+=43){
        g.fillStyle='#9bc3d116';g.fillRect(x,48,39,56);g.fillRect(x+1,48,2,56);
      }
      g.restore();
      for(let i=0;i<4;i++){
        g.fillStyle='#0a0f16a0';g.fillRect(68*i-6,74+i%2*8,58,32);g.fillRect(68*i+19,103,6,22);
      }
      g.fillStyle='#91f1f5';g.fillRect(239,120,8,2);
    });
    // One atlas for the worktop, acoustic panel, keys and mouse. These
    // four faces share the former keyboard draw, including in Camera 17.
    materials.station=art(T,320,320,(g,w,h)=>{
      // Keep the atlas UVs in the same 384-unit design grid.
      g.scale(w/384,h/384);
      const rand=randomFrom(1943);
      // Ash veneer. Batch the pale and dark fibres in two strokes.
      g.fillStyle='#eadac5';g.fillRect(0,0,384,211);
      g.lineWidth=.96;
      for(const ink of ['#a5784724','#fffae075']){
        g.strokeStyle=ink;g.beginPath();
        for(let i=0;i<48;i++){
          const y=rand()*208,d=rand()*6-3;
          g.moveTo(0,y);g.bezierCurveTo(114,y+d,265,y-2*d,384,y+d);
          g.moveTo(0,y+2);g.bezierCurveTo(114,y+2+d,265,y,384,y+2+d);
        }
        g.stroke();
      }
      const wash=g.createLinearGradient(0,0,0,208);
      for(const [p,c] of [[0,'#201526bd'],[.12,'#49334293'],[.37,'#4a314516'],[.95,'#fff5db38'],[1,'#fff9dd66']])
        wash.addColorStop(p,c);
      g.fillStyle=wash;g.fillRect(0,0,384,208);
      function penumbra(x,y,w,h){
        g.save();g.translate(x,y);g.scale(w,h);
        const shade=g.createRadialGradient(0,0,.08,0,0,1);
        shade.addColorStop(0,'#151528c7');shade.addColorStop(.68,'#23192a46');shade.addColorStop(1,'#41212600');
        g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
      }
      penumbra(204,61,148,54);penumbra(205,69,72,35);
      penumbra(337,36,47,22);
      penumbra(207,156,151,58);
      // A paired lead runs from the recessed power block behind the stand.
      g.lineWidth=2;g.strokeStyle='#33343d';g.beginPath();
      g.moveTo(204,65);g.bezierCurveTo(239,9,294,70,340,32);g.stroke();
      g.strokeStyle='#666570';g.lineWidth=1.4;g.beginPath();
      g.moveTo(209,65);g.bezierCurveTo(245,14,297,76,340,32);g.stroke();
      // Woven desk mat, contrasting bound seam and a yellow pull tab.
      function mat(x,y,w,h,r){
        g.beginPath();
        if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
      }
      g.fillStyle='#3e30398c';mat(122,112,210,82,9);g.fill();
      const weave=g.createLinearGradient(174,111,185,191);
      weave.addColorStop(0,'#334152');weave.addColorStop(1,'#57697b');
      g.fillStyle=weave;mat(121,109,210,82,9);g.fill();
      g.setLineDash([3,3]);g.lineWidth=1;g.strokeStyle='#c2d1da';
      mat(124,112,204,76,7);g.stroke();g.setLineDash([]);
      g.fillStyle='#ffce37';g.fillRect(114,123,11,16);
      penumbra(207,159,95,38);penumbra(302,156,22,26);
      // Acoustic felt in deep channels, capped with a brushed metal rail.
      const felt=g.createLinearGradient(0,214,0,286);
      for(const [p,c] of [[0,'#58616d'],[.12,'#b4c7d1'],[.66,'#8597a9'],[1,'#48515e']])
        felt.addColorStop(p,c);
      g.fillStyle=felt;g.fillRect(0,211,384,75);
      for(let x=0;x<384;x+=12){
        g.fillStyle='#1621366c';g.fillRect(x,215,2.4,67);
        g.fillStyle='#ecf9ff57';g.fillRect(x+2.4,215,2.4,67);
      }
      g.fillStyle='#e9f2ffcf';g.fillRect(0,214,384,2);
      g.fillStyle='#394550';g.fillRect(0,277,384,6);
      g.fillStyle='#c8d0d8';g.fillRect(0,277,384,1.5);
      penumbra(206,254,132,52);
      g.fillStyle='#232937';g.fillRect(0,286,384,98);
      g.fillStyle='#626b77';g.fillRect(315,306,1,28);
      g.fillStyle='#111b28';g.fillRect(309,320,13,16);
      g.fillStyle='#c2ccd4';g.fillRect(313,321,5,14);
      g.translate(0,288);
      const rows=[[1,1,1,1,1,1,1,1,1,1,1,1,1,2],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],
        [1.8,1,1,1,1,1,1,1,1,1,1,1,2.2],[2.3,1,1,1,1,1,1,1,1,1,1,2.7],[1.5,1,1.5,6,1.5,1,1,1.5]];
      rows.forEach((row,j)=>{
        let x=4;
        row.forEach((u,i)=>{
          const y=4+j*18,w=u*18.7-2,accent=!i&&!j||j===2&&u>2;
          g.fillStyle=accent?'#ffcd49':'#4c5666';g.fillRect(x,y,w,15);
          g.fillStyle=accent?'#fff8bc':'#929daa';g.fillRect(x,y,w,2);
          g.fillStyle='#f1f3ff';g.fillRect(x+4,y+5,u>=5?w-8:4,2);
          x+=w+2;
        });
      });
    });
    const station=(()=>{
      const geometry=new T.BufferGeometry(),vertices=[],uv=[],indices=[];
      function panel(x,y,z,w,h,u,v,du,dv,tilt=0,upright=false){
        const j=vertices.length/3;
        for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){
          const dx=(a-.5)*w,dz=(b-.5)*h;
          if(upright)vertices.push(x+dx,y-dz,z);
          else vertices.push(x+dx*cos(tilt)+dz*sin(tilt),y,z+dz*cos(tilt)-dx*sin(tilt));
          uv.push((u+du*a)/384,1-(v+dv*b)/384);
        }
        indices.push(j,j+2,j+1,j+2,j+3,j+1);
      }
      panel(0,.762,0,1.47,.793,0,1,384,206);
      panel(0,.961,-.346,1.45,.401,0,214,384,68,0,true);
      panel(.045,.797,.201,.463,.162,1,289,286,94);
      panel(.414,.796,.185,.069,.11,300,306,31,52,-.12);
      geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geometry.setIndex(indices);
      return batch(geometry,64,materials.station);
    })();
    const skyline=print('panorama',200,100,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#1c184f');sky.addColorStop(.72,'#ff9760');sky.addColorStop(1,'#4a2967');
      g.fillStyle=sky;g.fillRect(0,0,w,h);
      g.fillStyle='#fff2a0';g.beginPath();g.arc(143,43,21,0,2*PI);g.fill();
      g.fillStyle='#101d42';
      for(let i=0;i<20;i++)g.fillRect(10*i,65+sin(i*4)*14,11,50);
      for(const x of [41,55,70])g.fillRect(x,x===55?24:39,12,55);
      for(const x of [39,79,119,159])g.fillRect(x,0,2,h);
    },1);
    function city(image){
      for(const map of [materials.panorama,materials.sleep]){
        const c=map.image;
        c.getContext('2d').drawImage(image,0,0,c.width,c.height);
        reflectLights(c);map.needsUpdate=true;
      }
    }
    // The hanging display and all custom desktops share one small canvas.
    let design=wallpaper();
    function paintSign(g){
      const pixels=design||sample;
      const sky=g.createRadialGradient(96,48,8,96,48,103);
      sky.addColorStop(0,'#293e68');sky.addColorStop(1,'#060d22');
      g.fillStyle=sky;g.fillRect(0,0,192,108);
      for(let i=0;i<64;i++){
        g.fillStyle=inks[pixels[i]]||'#48669350';
        g.fillRect(48+12*(i%8),6+12*(i>>3),11,11);
      }
      for(const side of [-1,1]){
        const x=96+side*66;
        g.fillStyle='#94bddd';
        for(let i=0;i<4;i++)g.fillRect(x+side*i*5,52,3,3);
        g.fillStyle='#ffdf52';
        for(const y of [17,89])g.fillRect(x-2,y-2,5,5);
      }
    }
    const signScreen=print('mosaic',192,108,paintSign,64);
    reflectLights(materials.mosaic.image);
    function showSign(data,state){
      if(design!==data){
        design=data;
        const t=materials.mosaic;
        paintSign(t.image.getContext('2d'));reflectLights(t.image);t.needsUpdate=true;
        previous=-1;
      }
      build(start-1,state);
      hero.visible=foot.visible=false;
      camera.position.set(-size,1.59,.78);camera.lookAt(-size,1.96,-2.76);
      camera.fov=clamp(74/camera.aspect,40,89);
      camera.updateProjectionMatrix();cullFurniture();
    }
    // A split workspace. Wide strokes keep the chart and code legible in
    // the rows, without text rasterization or per-monitor updates.
    const desktop=print('code',256,144,g=>{
      g.fillStyle='#0e192c';g.fillRect(0,0,256,144);
      g.fillStyle='#233248';g.fillRect(0,0,256,12);g.fillRect(0,12,38,132);
      g.fillStyle='#457d9e';g.fillRect(0,137,256,7);g.fillRect(0,42,38,10);
      const ink=['#73e1d7','#eb8cb0','#c6dffc','#ffce70'];
      for(let i=0;i<12;i++){
        const y=19+i*9,indent=i%5;
        g.fillStyle='#8daccc';g.fillRect(5,y,4,4);g.fillRect(12,y,22-indent*3,3);
        let x=46+indent*6;
        for(let j=0;j<3;j++){
          const w=8+(i*9+j*13)%21;
          g.fillStyle=ink[(i+j)%4];g.fillRect(x,y,w,3);x+=w+4;
        }
      }
      g.fillStyle=ink[0];g.fillRect(40,0,44,3);
      g.fillStyle='#183652';g.fillRect(154,18,96,86);g.fillRect(154,110,96,21);
      g.fillStyle='#358699';g.strokeStyle=ink[3];g.lineWidth=3;g.beginPath();
      [21,32,27,40,47,34,50,61,57,70].forEach((h,i)=>{
        const x=158+9*i;
        g.fillRect(x,99-h*.8,6,h*.8);g.lineTo(x+3,99-h);
      });
      g.stroke();
      g.fillStyle=ink[0];g.fillRect(160,116,42,9);g.fillRect(223,116,21,9);
    });
    const brand=print('bank',224,126,g=>{
      const grad=g.createRadialGradient(75,48,3,113,62,128);
      grad.addColorStop(0,'#476987');grad.addColorStop(.76,'#101a2d');grad.addColorStop(1,'#27324c');
      g.fillStyle=grad;g.fillRect(0,0,224,126);
      // Curved gold bands catch the light at opposite corners.
      const foil=g.createLinearGradient(0,0,224,126);
      foil.addColorStop(0,'#a56511');foil.addColorStop(.34,'#fff19f');foil.addColorStop(.73,'#ffbf1f');foil.addColorStop(1,'#93591c');
      g.strokeStyle=foil;
      for(const d of [0,9,23,37]){
        g.lineWidth=d===23?11:2;
        g.beginPath();g.ellipse(112,63,167,53+d,-.5,0,2*PI);g.stroke();
      }
      shield(g,112,62,.71);
    });
    function winter(g,on){
      const rand=randomFrom(1717),sky=g.createRadialGradient(96,51,3,96,51,99);
      sky.addColorStop(0,on?'#c97520':'#286b84');sky.addColorStop(1,'#081333');
      g.fillStyle=sky;g.fillRect(0,0,192,108);
      for(let i=0;i<56;i++){
        g.fillStyle=i%4?'#ffffff88':'#fff0ba';g.fillRect(rand()*192,rand()*105,2,2);
      }
      for(let i=0;i<20;i++){
        const y=104-rand()*29;
        g.fillStyle='#0a1930';g.fillRect(i*10,y,11,34);
        g.fillStyle='#ffe0a8';g.fillRect(i*10+3,y+6,3,3);
      }
      g.beginPath();
      for(let i=0;i<10;i++){
        const r=i%2?18:42,a=i*PI/5;
        g.lineTo(96+r*sin(a),51-r*cos(a));
      }
      g.closePath();g.lineJoin='round';g.strokeStyle=on?'#fff5be':'#ffe261';g.lineWidth=6;
      if(on){g.fillStyle='#ffd02c';g.fill()}
      g.stroke();
    }
    const unlitStar=print('star',192,108,g=>winter(g,false),3);
    const litStar=print('litStar',192,108,g=>winter(g,true),4);
    // One texture and one draw for all strands, including the bloom around each bulb.
    const festoon=print('lights',512,112,g=>{
      const dip=x=>8+58*(1-((x-256)/256)**2);
      g.strokeStyle='#27232d';g.lineWidth=2.4;
      g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(256,124,512,8);g.stroke();
      for(let x=16;x<512;x+=32){
        const y=dip(x)+10,c=['#ffba35','#ffe28c','#ff7859','#ffda5c','#64f4cd'][(x-16)/32%5];
        g.fillStyle='#2f3039';g.fillRect(x-2,y-11,4,9);
        const glow=g.createRadialGradient(x,y,2,x,y,29);
        glow.addColorStop(0,c);glow.addColorStop(.3,c+'92');glow.addColorStop(1,c+'00');
        g.fillStyle=glow;g.fillRect(x-29,y-29,58,58);
        g.fillStyle='#fffbd5';g.beginPath();g.ellipse(x,y,3.5,5,0,0,2*PI);g.fill();
      }
    },30,true);
    // Flip clock. The hinge and the glints on the glass are baked once,
    // then repainted on the same screen when the clock reaches midnight.
    function dial(g,night){
      const y=night?58:72,ink=night?'#ffe798':'#b9efff';
      g.fillStyle='#080e18';g.fillRect(0,0,256,144);
      const leaf=g.createLinearGradient(0,y-46,0,y+46);
      for(const [p,c] of [[0,'#455774'],[.5,'#1b293a'],[.51,'#344562'],[1,'#162434']])leaf.addColorStop(p,c);
      g.textAlign='center';g.font='bold 86px Arial';
      for(const x of [9,64,139,194]){
        g.fillStyle=leaf;g.fillRect(x,y-46,53,92);
        g.fillStyle='#ffffff55';g.fillRect(x,y-46,53,1);
      }
      g.fillStyle=ink;g.fillText(night?'00':'23',63,y+30);g.fillText(night?'00':'59',193,y+30);
      for(const d of [-18,11])g.fillRect(124,y+d,8,8);
      if(night){g.font='bold 20px Arial';g.fillText('С НОВЫМ ГОДОМ',128,132)}
      g.fillStyle='#050816aa';g.fillRect(9,y,238,2);
      reflectLights(g.canvas);
    }
    const clockFace=print('crt',256,144,g=>dial(g,false),1);
    const number=print('number',96,96,g=>{
      g.fillStyle='#13171d';g.beginPath();g.arc(48,48,48,0,2*PI);g.fill();
      g.fillStyle='#f9f6ed';g.beginPath();g.arc(48,48,43,0,2*PI);g.fill();
      g.fillStyle='#13171d';g.font='bold 51px Arial';g.textAlign='center';g.fillText('17',48,66);
    },144,true);
    const glass=print('glass',160,224,(g,w,h)=>{
      // Laminated glass. Both sides and all bays share one translucent map.
      const r=g.createLinearGradient(0,0,148,53);
      for(const [p,c] of [[0,'#e5faff60'],[.27,'#9ce1f01d'],[.28,'#e1ffff47'],
        [.43,'#caeff623'],[.48,'#e3ffff37'],[.49,'#7daebb19'],[1,'#43798929']])r.addColorStop(p,c);
      g.fillStyle=r;g.fillRect(0,0,w,h);
      // Reflected light rails, and a fine green tint along the exposed edges.
      g.save();g.transform(1,-.13,0,1,0,17);
      for(const y of [11,32,48]){
        g.fillStyle='#ccf4ff1d';g.fillRect(0,y-3,w,9);
        g.fillStyle='#ecffff6b';g.fillRect(0,y,w,2);
      }
      g.restore();
      for(const x of [2,w-5]){
        g.fillStyle='#0b615e63';g.fillRect(x,0,3,h);
        g.fillStyle='#eaffffb5';g.fillRect(x+1,0,1,h);
      }
      // Frosted skyline. Leave clear gaps for the view through the doors.
      g.fillStyle='#daf7ff48';g.fillRect(0,114,w,6);
      g.fillStyle='#eaffffbf';g.fillRect(0,119,w,2);g.fillRect(0,124,w,1);
      const towers=[8,14,20,10,15,31,26,11,17,8,12,15,24,36,13,18,11,22,17,8];
      for(let i=0;i<towers.length;i++){
        const x=i*8,y=119-towers[i];
        g.fillStyle='#dcfcff82';g.fillRect(x,y,7,119-y);
        g.fillStyle='#18647c84';
        if(i%3)g.fillRect(x+4,y+2,2,117-y);
        else for(let j=y+2;j<117;j+=4)g.fillRect(x+1,j,5,2);
        if(towers[i]>=26){
          g.fillStyle='#efffffd4';g.fillRect(x+3,y-8,1,8);
          g.fillStyle='#ffdb5a';g.fillRect(x+2,y-9,3,3);
        }
      }
    },120,true);
    const shadowPatch=print('contact',128,128,g=>{
      const k=g.createRadialGradient(64,64,0,64,64,64);
      k.addColorStop(0,'#02060fd1');k.addColorStop(.52,'#02071089');k.addColorStop(1,'#05081a00');
      g.fillStyle=k;g.fillRect(0,0,128,128);
    },420,true);
    // Camera 17 uses this actual workstation. Its mug and prize reuse the
    // office batches, so they need no extra texture or mesh per frame.
    function prize(x,z){
      const gold=0xffc12e;
      box(x,.785,z,.189,.048,.151,coal);
      rod(x,.828,z,.056,.058,.056,gold);
      rod(x,.877,z,.026,.075,.026,gold);
      rod(x,.924,z,.072,.074,.072,gold);
      rod(x,.992,z,.097,.075,.097,0xffd758);
      rod(x,1.03,z,.083,.004,.083,0xc98220);
      for(const s of [-1,1]){
        box(x+s*.123,.99,z,.069,.018,.021,gold);
        box(x+s*.148,.95,z,.019,.079,.021,gold);
        box(x+s*.11,.91,z,.09,.018,.021,gold);
      }
    }
    function mug(x,z){
      rod(x,.845,z,.067,.165,.067,0xffba2a);
      rod(x,.93,z,.074,.023,.074,coal);
      rod(x,.951,z,.065,.021,.065,0x394252);
      rod(x,.785,z,.066,.044,.066,0xfff3d8);
      shadowPatch(x,.763,z,.26,.24,1,0xffffff,0,-PI/2);
    }
    // Use the desk's existing instanced batches, including for the preview.
    function gift(x,z,item){
      const red=0xd32848,gold=0xffc926,teal=0x128982;
      shadowPatch(x,.764,z,.48,.33,1,0xffffff,0,-PI/2);
      if(item===0){
        mug(x,z);
        rod(x,.867,z,.069,.07,.069,red);
        box(x,.867,z+.07,.043,.043,.006,gold,0,0,PI/4);
        box(x,.966,z-.014,.1,.017,.048,red);
      }else if(item===1){
        // Miniature racing car with a raised rear wing and four slicks.
        box(x,.8,z,.272,.042,.098,red);
        box(x+.038,.826,z,.119,.032,.083,red);
        box(x,.843,z,.053,.027,.057,coal);
        box(x-.137,.797,z,.044,.014,.165,gold);
        box(x+.128,.838,z,.013,.061,.047,coal);
        box(x+.128,.865,z,.035,.014,.17,red);
        for(const s of [-1,1])for(const t of [-1,1]){
          rod(x+s*.091,.799,z+t*.072,.035,.044,.035,coal,0,PI/2);
          rod(x+s*.091,.799,z+t*.095,.018,.005,.018,gold,0,PI/2);
        }
      }else{
        for(const s of [-1,1]){
          const u=x+s*.027,v=z+s*.061;
          rod(u,.814,v,.018,.22,.018,metal,0,0,PI/2);
          for(const t of [-1,1]){
            rod(u+t*.091,.814,v,.052,.047,.052,teal,0,0,PI/2);
            rod(u+t*.116,.814,v,.023,.006,.023,gold,0,0,PI/2);
          }
        }
      }
    }
    // One static canopy. The second range contains only the flowering tips.
    // Both states share the trunk, the branches and the young leaves.
    let cherry,best=gardenBest()||0;
    function growTree(x,z){
      const points=[],tints=[],faces=[],buds=[],rng=randomFrom(1725);
      function point(x,y,z,c,k){
        color.setHex(c);points.push(x,y,z);
        tints.push(color.r*k,color.g*k,color.b*k);
        return points.length/3-1;
      }
      function branch(a,b,r,t){
        const u=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        const v=new T.Vector3(-u.y,u.x,0).normalize(),w=new T.Vector3().crossVectors(u,v);
        const base=points.length/3;
        for(let j=0;j<6;j++){
          const angle=j*PI/3,s=sin(angle),c=cos(angle);
          const X=c*v.x+s*w.x,Y=c*v.y+s*w.y,Z=s*w.z;
          const light=.56+.53*Y+.47*Z-.32*X;
          point(a[0]+r*X,a[1]+r*Y,a[2]+r*Z,0x744538,max(.24,light));
          point(b[0]+t*X,b[1]+t*Y,b[2]+t*Z,0x754433,max(.32,light+.18));
          const i=base+j*2,h=base+(j+1)%6*2;
          faces.push(i,h,i+1,i+1,h,h+1);
        }
      }
      function spray(a,b,r,depth){
        branch(a,b,r,r*.64);
        if(!depth){buds.push(b);return}
        const side=b[0]>a[0]?1:-1;
        for(let j=0;j<3;j++){
          const dx=side*(.37-.24*j+rng()*.11)*depth*.67;
          const dy=(.06+.13*j+rng()*.065)*depth*.67;
          spray(b,[b[0]+dx,b[1]+dy,b[2]+(rng()-.5)*.58],r*.54,depth-1);
        }
      }
      const root=[-.04,.53,.02],fork=[-.25,1.08,-.04],top=[.14,1.64,0];
      branch(root,fork,.15,.104);branch(fork,top,.11,.063);
      spray(fork,[-.87,1.35,.04],.073,2);
      spray([-.11,1.29,-.01],[.78,1.41,.16],.064,2);
      spray(top,[.43,1.97,-.14],.054,2);
      spray(top,[-.4,1.93,.03],.051,2);
      for(const [a,b,c] of buds)for(let j=0;j<6;j++){
        const t=j*2.4,S=sin(t),C=cos(t),r=.12+.11*rng(),y=b+rng()*.18-.10;
        const leaf=j%2?0x84b15c:0x3c8f75;
        const i=point(a,b,c,leaf,.53);
        point(a+S*.11+C*.048,y,c+C*.11-S*.048,leaf,.87);
        point(a+S*r,y-.035,c+C*r,leaf,1.25);
        point(a+S*.11-C*.048,y+.042,c+C*.11+S*.048,leaf,1.24);
        faces.push(i,i+1,i+2,i+2,i+3,i);
      }
      const bare=faces.length;
      // Five lobes around a pink centre. Tilt each flower independently.
      for(const [a,b,c] of buds)for(let j=0;j<5;j++){
        const t=j*2.4,r=.078+.06*rng(),u=a+.17*cos(t),v=b+rng()*.21-.03,w=c+.17*sin(t);
        const angle=rng()*2.6-1.3,s=sin(angle),k=cos(angle);
        const i=point(u,v,w,0xf87295,1);
        const tint=[0xffb8cd,0xffd5d7,0xf97eac,0xffeeee][j%4];
        for(let n=0;n<10;n++){
          const m=t+n*PI/5,l=n%2?r*.69:r,dx=l*cos(m),dy=l*sin(m);
          point(u+k*dx,v+dy,w+s*dx+l*.28,tint,n%2?.62:1.15);
          faces.push(i,i+1+n,i+1+(n+1)%10);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
      geo.setIndex(faces);geo.setDrawRange(0,best?faces.length:bare);
      cherry=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
      cherry.layers.set(1);cherry.position.set(x,0,z);scene.add(cherry);
    }
    function greenhouse(x,z,dist){
      const rear=z-1.02;
      box(x,1.51,rear,5.21,2.94,.095,0x153d3d);
      if(dist>16)return;
      for(const s of [-1,1]){
        for(let n=0;n<8;n++)box(x+s*(1.56+n*.13),1.51,rear+.078,.069,2.89,.083,0xc49565);
        box(x+s*1.48,1.51,rear+.059,.032,2.6,.03,0xffda98);
        planter(x+s*2.09,z+.08);
        box(x+s*1.32,.336,z+.18,.76,.61,.82,0x294a45);
        for(let k=-2;k<=2;k++)box(x+s*1.32,.674,z+.18+k*.169,.82,.056,.14,0xd7ae81);
      }
      gardenPlate(x+2.02,2.84,rear+.132,.96,.24,1,0xffffff);
      box(x,.28,z,1.91,.52,1.48,0x234749);
      box(x,.548,z,1.97,.086,1.54,0xeaaf70);
      box(x,.592,z,1.83,.029,1.39,0x34392c);
      shadowPatch(x,.608,z,1.7,1.25,1,0xffffff,0,-PI/2);
      for(const s of [-1,1])box(x+s*.85,.28,z+.75,.038,.5,.037,0xc18958);
      box(x,.46,z+.75,1.91,.043,.036,0x132e30);
      if(!cherry)growTree(x,z);
      cherry.visible=true;
    }
    function gardenView(score){
      if(score){
        best=score;
        cherry.geometry.setDrawRange(0,cherry.geometry.index.count);
      }
      hero.visible=foot.visible=false;
      const x=cx(garden),z=cz(garden)-1.51;
      camera.position.set(x,1.63,z+3.45);
      camera.lookAt(x,score?1.46:1.05,z);
      camera.fov=2*atan2(max(score?2.1:2.48,2.34/camera.aspect),3.45)*180/PI;
      camera.updateProjectionMatrix();cullFurniture();
    }
    // One boardroom off the second aisle. The room uses the same seats,
    // floor and glass as the rest of T-Space, even with the projector off.
    function meeting(x,z){
      const back=z-1.02;
      box(x,1.51,back,5.2,2.91,.095,0x282737);
      for(const s of [-1,1]){
        for(let i=0;i<6;i++)box(x+s*(1.94+i*.116),1.52,back+.07,.076,2.9,.093,0xbd9369);
        box(x+s*1.11,.35,z,.17,.71,.75,0x363744);
        for(let j=-1;j<=1;j++){
          const u=x+j*1.08,v=z+s*.73;
          seat(u,v,(s===1?0:PI)+j*s*.12);
          shadowPatch(u,.006,v,1.3,1.1,1,0xffffff,0,-PI/2);
        }
      }
      box(x,1.76,back+.079,3.66,1.65,.068,0x080f18);
      brand(x,1.76,back+.116,3.57,1.56,1,0xffffff);
      orbitPlate(x,2.8,back+.084,1.04,.26,1,0xffffff);
      box(x,.69,z,3.29,.081,.954,0x423530);
      box(x,.744,z,3.39,.043,1.02,0xe2c398);
      rod(x,.786,z,.33,.043,.33,coal);
      rod(x,.813,z,.258,.016,.258,0x9cbbcb);
      mug(x-1.35,z+.23);
      box(x+1.18,.78,z+.18,.39,.023,.28,coal,-.2);
      box(x+1.18,.795,z+.18,.35,.009,.25,0x549ab6,-.2);
    }
    let planets,moon,projecting=false;
    function planetarium(on){
      projecting=on;
      if(planets&&!on)planets.visible=false;
    }
    // The projector plugs into the main camera, photo mode and disposal
    // path. Build it once on demand, without another render target.
    function makeProjection(){
      planets=new T.Group();scene.add(planets);
      planets.position.set(cx(orbitRoom),1.62,cz(orbitRoom)-1.51);
      function part(geo,settings,x,y,z){
        const m=new T.Mesh(geo,new T.MeshBasicMaterial(settings));
        // Fill depth before the display, panelling and tiled wall behind it.
        if(!settings.transparent)m.renderOrder=settings.map?-1:-2;
        m.position.set(x,y,z);m.layers.set(1);planets.add(m);return m;
      }
      materials.chart=art(T,192,80,(g,w,h)=>{
        const rand=randomFrom(1702),sky=g.createLinearGradient(0,0,43,h);
        sky.addColorStop(0,'#050b21');sky.addColorStop(.52,'#253c69');sky.addColorStop(1,'#110f2c');
        g.fillStyle=sky;g.fillRect(0,0,w,h);
        g.fillStyle='#ffffff';
        for(let i=0;i<320;i++){
          g.globalAlpha=.25+rand()*.75;g.fillRect(rand()*w,rand()*h,1,1);
        }
        g.globalAlpha=1;g.strokeStyle='#91deffc4';g.lineWidth=.65;
        for(const a of [1,-1]){
          g.beginPath();
          for(const [u,v] of [[16,31],[35,47],[47,40],[58,57],[72,38],[47,40],[35,47],[25,65]]){
            const x=a===1?u:w-u,y=a===1?v:h-v;
            g.lineTo(x,y);g.fillRect(x-1,y-1,2.5,2.5);
          }
          g.stroke();
        }
      });
      materials.chart.anisotropy=1;
      part(flat,{map:materials.chart},0,.14,-.9).scale.set(3.57,1.56,1);
      const glow=part(flat,{map:materials.halo,transparent:true,depthWrite:false,color:0x55eeff},0,-.79,0);
      glow.scale.set(2.5,1.45,1);glow.rotation.x=-PI/2;
      // Bake the bands and side lighting into the sphere. The ring gaps
      // are real openings, so the far arc disappears behind the planet.
      const sphere=new T.SphereGeometry(.52,32,40),normal=sphere.attributes.normal,rgb=[];
      for(let i=0;i<normal.count;i++){
        const x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i);
        const light=.034+.95*max(0,-.75*x+.48*y+.37*z);
        const belt=.72+.14*sin(27*y)+.11*cos(73*y)+.22*cos(11*y);
        rgb.push(light*belt+.024,light*belt*belt*.63+.053,light*belt**3*.36+.14);
      }
      sphere.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      const planet=part(sphere,{vertexColors:true},0,0,0);
      planet.rotation.set(.34,0,.32,'ZXY');
      const ring=new T.BufferGeometry(),vertices=[],indices=[],tones=[];
      for(const [a,b,c] of [[.624,.687,.41],[.695,.817,1],[.824,.879,.73],[.91,.958,.95],[.968,.99,.56]]){
        const first=vertices.length/3;
        for(let j=0;j<=48;j++){
          const t=j*PI/24,k=c*(sin(t)<0&&cos(t)>.72?.22:1);
          for(const r of [a,b]){
            vertices.push(r*cos(t),0,r*sin(t));tones.push(k,k*.79,k*.56);
          }
          const n=first+2*j;
          if(j<48)indices.push(n,n+1,n+2,n+1,n+2,n+3);
        }
      }
      ring.setIndex(indices);ring.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      ring.setAttribute('color',new T.Float32BufferAttribute(tones,3));
      part(ring,{vertexColors:true,side:T.DoubleSide},0,0,0).rotation.copy(planet.rotation);
      moon=part(new T.SphereGeometry(.078,12,8),{color:0x9fefff},0,0,0);
    }
    let cradle;
    function makeCradle(x,z){
      // The close view renders just this small part of the same room.
      const stage=new T.Scene();
      stage.background=new T.Color(0x0c232c);
      stage.position.set(x,.9,z);scene.add(stage);
      function instances(geometry,count,options={}){
        const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(options),count);
        mesh.layers.set(1);stage.add(mesh);return mesh;
      }
      // Bake the two office light strips, window and desk reflection onto
      // the steel. Only the centres move, so no reflection pass is needed.
      function steel(cols,rows){
        const sphere=new T.SphereGeometry(.117,cols,rows),normals=sphere.attributes.normal,rgb=[];
        for(let i=0;i<normals.count;i++){
          const a=normals.getX(i),b=normals.getY(i),c=normals.getZ(i);
          const line=b+.12*a+.22*a*a;
          const shine=exp(-((line-.47)**2)*280)*max(0,c)+.8*exp(-((a+.54)**2)*190-((b-.23)**2)*4);
          const sky=max(0,line),floor=max(0,-line),edge=(1-abs(c))**3;
          rgb.push(.025+sky*.59+floor*.63+shine+edge*.5,
            .052+sky*.79+floor*.37+shine+edge*.6,.09+sky*.94+floor*.22+shine+edge*.73);
        }
        sphere.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        return sphere;
      }
      const distant=steel(12,9);
      let close;
      const balls=instances(distant,5,{vertexColors:true}),wires=instances(boxGeo,10);
      const shade=instances(flat,5,{map:materials.halo,color:0x01070c,transparent:true,depthWrite:false});
      const rack=instances(boxGeo,64);
      rack.count=0;
      function beam(x,y,z,w,h,d,tint){
        rack.setMatrixAt(rack.count,obj.matrix.makeScale(w,h,d).setPosition(x,y,z));
        rack.setColorAt(rack.count++,color.setHex(tint));
      }
      beam(0,.56,-.82,5.12,2.04,.054,0x163844);
      for(const s of [-1,1]){
        for(let j=0;j<10;j++)beam(s*(1.5+j*.111),.56,-.76,.067,2.03,.06,j%2?0x22505a:0x2a5c63);
        beam(s*1.4,.56,-.77,.014,1.8,.042,0xffdc94);
      }
      beam(0,-.016,0,3.49,.04,1.62,0xc48f62);
      beam(0,.068,0,2.72,.128,.83,0x132131);
      beam(0,.085,.416,2.64,.012,.005,0xf1b645);
      beam(0,.136,0,2.67,.016,.79,0x31606b);
      beam(0,.15,0,2.6,.016,.72,0x132d38);
      for(const s of [-1,1]){
        const d=s*.295;
        for(const end of [-1,1]){
          const u=end*1.24;
          beam(u,.6,d,.052,.98,.052,0xc59550);
          beam(u-.013,.6,d+.027,.011,.98,.003,0xffe6a1);
          beam(u,.19,d,.095,.064,.098,0xffcc60);
        }
        beam(0,1.088,d,2.534,.066,.064,0xd79c45);
        beam(0,1.109,d+.033,2.534,.012,.004,0xffebaf);
        for(let j=-2;j<=2;j++)beam(j*.234,1.088,d,.037,.074,.069,0x845127);
      }
      const up=new T.Vector3(0,1,0),delta=new T.Vector3();
      const key='iskra.liminal.balance.1';
      let count=1;
      try{
        const n=Number(localStorage.getItem(key));
        if(n===2||n===3)count=n;
      }catch{}
      function pose(angle,n){
        for(let i=0;i<5;i++){
          const a=(angle<0?i<n:i>=5-n)?angle:0;
          const u=(i-2)*.234,dx=.74*sin(a),dy=.74*cos(a);
          balls.setMatrixAt(i,obj.matrix.makeTranslation(u+dx,1.08-dy,0));
          balls.setColorAt(i,color.setHex(a?0xffcc64:0xe2f6ff));
          const w=.4*cos(a);
          obj.position.set(u+dx,.16,0);obj.rotation.set(-PI/2,0,0);
          obj.scale.set(w,w*.76,1);obj.updateMatrix();shade.setMatrixAt(i,obj.matrix);
          for(let j=0;j<2;j++){
            const z=j?.295:-.295;
            delta.set(-dx,dy,z);obj.scale.set(.007,delta.length(),.007);
            obj.position.set(u+dx/2,1.08-dy/2,z/2);
            obj.quaternion.setFromUnitVectors(up,delta.normalize());
            obj.updateMatrix();wires.setMatrixAt(i*2+j,obj.matrix);
          }
        }
        for(const m of [balls,wires,shade])m.instanceMatrix.needsUpdate=true;
        balls.instanceColor.needsUpdate=true;
      }
      pose(-.88,count);
      // Bounds include both ends of the swinging arc, even after changing n.
      for(const m of [balls,wires,shade]){
        m.computeBoundingSphere();
        m.boundingSphere.center.set(0,.66,0);m.boundingSphere.radius=1.48;
      }
      // From the aisle each ball spans just a few pixels. Upload the
      // polished mesh only when the player reaches the room.
      function detail(near){
        stage.visible=true;
        shade.visible=near;
        balls.geometry=near?(close??=steel(32,22)):distant;
      }
      return {stage,pose,key,count,detail,dispose(){
        (balls.geometry===close?distant:close)?.dispose();
      }};
    }
    function balance(x,z,dist){
      box(x,1.5,z-1,5.22,2.97,.11,0x103338);
      if(dist>15)return;
      for(const s of [-1,1]){
        box(x+s*1.47,.44,z,.13,.88,1.25,0x264043);
        seat(x+s*1.36,z+.57,s*.36);
        shadowPatch(x+s*1.36,.006,z+.57,1.35,1.34,1,0xffffff,0,-PI/2);
      }
      box(x,.85,z,3.52,.1,1.63,0xc0834e);
      balancePlate(x,2.68,z-.93,1.22,.305,1,0xffffff);
      if(!cradle)cradle=makeCradle(x,z);
      cradle.detail(dist<5);
    }
    let sheet,printed=false;
    function publish(){
      if(printed)return;
      printed=true;
      mail(materials.mail.image.getContext('2d'),true);materials.mail.needsUpdate=true;
    }
    function plotter(x,z,dist){
      box(x,1.52,z-.86,3.21,3.04,.1,0x254053);
      if(dist>15)return;
      if(!sheet){
        try{printed=localStorage.getItem(plotKey)==='1'}catch{}
        materials.mail=art(T,eco?288:384,eco?162:216,g=>mail(g,printed));
        sheet=new T.Mesh(flat,new T.MeshBasicMaterial({map:materials.mail}));
        sheet.layers.set(1);sheet.position.set(x,1.69,z+.54);
        sheet.scale.set(2.08,1.17,1);scene.add(sheet);
      }
      sheet.visible=true;
      for(const s of [-1,1]){
        box(x+s*1.22,1.26,z,.15,2.5,.82,0x29303a);
        box(x+s*1.22,.1,z,.27,.18,1.11,0x141c2a);
      }
      box(x,.77,z,2.83,.52,.94,0xced5df);
      box(x,1.07,z+.43,2.3,.09,.27,0x273444);
      if(dist<10){
        box(x,.79,z+.47,2.24,.24,.034,0x233040);
        box(x,.81,z+.49,2.09,.14,.02,0x0d1827);
        box(x,.76,z+.55,1.94,.02,.19,0xfff9e2);
        box(x,.69,z+.56,2.26,.055,.24,0x566675);
        for(const s of [-1,1])for(let i=0;i<4;i++)
          box(x+s*1.27,.71+i*.054,z+.47,.14,.021,.02,0x35495a);
        for(const [i,c] of [0x16b2de,0xe13d70,0xffd237,0x253046].entries())
          box(x-1.29+i*.073,2.48,z+.57,.05,.13,.02,c);
      }
      box(x,1.68,z+.51,2.17,1.26,.04,0xfff7e4);
      box(x,2.47,z,2.86,.38,1.14,0xe8e3cf);
      box(x,2.32,z+.55,2.28,.08,.1,0x141c2a);
      plotPlate(x,2.49,z+.576,1.07,.2675,1,0xffffff);
      box(x+1.2,2.49,z+.57,.23,.1,.02,0x51f7ce);
    }
    function furnish(id,rand){
      const u=cx(previous),v=cz(previous);
      for(const f of map.office(id)){
        const {x,z,kind}=f,dist=hypot(x-u,z-v),style=rand();
        if(dist>22)continue;
        const close=dist<10,watched=id===start-N&&x>0&&z>-size;
        if(dist<15)shadowPatch(x,.005,z,f.w*3.4,f.d*3.7,1,0xffffff,0,-PI/2);
        if(kind==='garden'){
          greenhouse(x,z,dist);
        }else if(kind==='plotter'){
          plotter(x,z,dist);
        }else if(kind==='balance'){
          balance(x,z,dist);
        }else if(kind==='meeting'){
          meeting(x,z);
        }else if(kind==='pane'){
          for(const s of [-1,1]){
            glass(x,1.51,z,1.78,3.02,1,0xffffff,s<0?PI:0);
            box(x+s*.873,1.51,z,.043,3.02,.065,0x303e45);
          }
          box(x,1.13,z,1.78,.055,.05,0x989da5);
        }else if(kind==='plant'){
          if(dist<13)planter(x,z);
          else{
            box(x,.47,z,.39,.33,1.1,0x34383a);
            box(x,.766,z,.435,.29,1.155,0x487243);
          }
        }else if(kind==='pod'){
          const booth=x>0?pink:green;
          booth(x,z);
          glass(x,1.15,z+.437,1.094,2.194,1,0xffffff);
          if(f.aurora){
            auroraPlate(x,1.81,z+.444,.91,.256,1,0xffffff);
            auroraPlate(x-.606,1.81,z-.05,.91,.256,1,0xffffff,-PI/2);
          }
          if(f.line){
            // Door, aisle side and back, below the hanging T-Space sign.
            linePlate(x,1.81,z+.444,.91,.256,1,0xffffff);
            linePlate(x+.606,1.81,z-.05,.91,.256,1,0xffffff,PI/2);
            linePlate(x,1.81,z-.561,.91,.256,1,0xffffff,PI);
          }
        }else if(kind==='seat'){
          if(dist<9)seat(x,z+(watched&&staged ? .115 : 0),watched&&staged?[0,-1.68,1.68][staged[1]]:(style-.5)*.54);
          else{
            box(x,.446,z,.49,.091,.45,coal);
            box(x,.83,z+.24,.454,.594,.072,coal,0,.13);
            box(x,.21,z,.09,.42,.09,metal);
          }
        }else{
          const clock=kind==='clock';
          if(dist<12||clock)desk(x,z);
          else{
            box(x,.739,z,1.47,.05,.785,0xf8f9fb);
            box(x,1.17,z-.125,.76,.445,.047,0x172130);
            box(x,.65,z-.2,1.27,.96,.065,0x899299);
          }
          if(dist<12||clock){
            const santa=f.santa!==undefined,delivered=santa&&(gifts&(1<<f.santa));
            const display=santa?santaPlate:watched?(staged?[brand,desktop,litStar][staged[0]]:brand):clock?clockFace:f.star?(lights&f.star?litStar:unlitStar):f.panorama?skyline:
              design&&lobby(id)&&abs(x)>2&&(cz(id)===0||style<.3)?signScreen:
              polar&&lobby(id)&&(abs(x)<2||style<.55)?polarScreen:style<.13?brand:style<.31?desktop:idle;
            display(x+.045,1.181,z-.10,.737,.407,1,santa?(delivered?0x70ffce:0xffdb52):0xffffff);
            number(x-.549,1.18,z-.336,.155,.155,1,0xffffff);
            if(close){
              station(x,0,z,1,1,1,0xffffff);
              if(santa){
                if(delivered)gift(x-.465,z+.11,f.santa);
              }else if(watched&&staged)mug(x+(staged[2] ? .61 : -.58),z-.124);
              else if(watched&&hasCup)prize(x-.484,z+.05);
              else if(style>.7){
                rod(x-.46,.83,z+.054,.043,.138,.043,0xfffbeb);
                rod(x-.46,.903,z+.054,.047,.016,.047,coal);
              }
            }
          }
        }
      }
    }
    // Inverted oxblood chair. Loft one indexed mesh, then instance it across the maze.
    const invertedChair=(()=>{
      const pos=[],rgb=[],index=[],finish=[],pigment=new T.Color();
      const leather=0x9d4937,trim=0x592c27,shell=0x322c2e,rubber=0x242126,chrome=0xc8c6c3;
      const shape=(v,e=.52)=>Math.sign(v)*Math.pow(abs(v),e);
      function loft(col,kind,rows,point,n=16){
        const first=pos.length/3;
        pigment.setHex(col);
        rows.forEach((row,i)=>{
          for(let j=0;j<n;j++){
            const t=j*2*PI/n,[x,y,z,ambient=1]=point(row,cos(t),sin(t));
            pos.push(x,y,z);
            rgb.push(pigment.r*ambient,pigment.g*ambient,pigment.b*ambient);
            finish.push(kind);
            const a=first+i*n+j,b=j===n-1?a+1-n:a+1;
            if(i)index.push(a-n,a,b-n,b-n,a,b);
          }
        });
        const top=first+(rows.length-1)*n;
        for(let i=1;i<n-1;i++)index.push(first,first+i,first+i+1,top,top+i+1,top+i);
      }
      function post(x,z,col,kind,rows,n=16){
        loft(col,kind,rows,([y,r,ao],c,s)=>[x+c*r,y,z+s*r,ao],n);
      }
      function pad(x,y,z,w,h,d,col,kind=0){
        loft(col,kind,[[-1,.84,.62],[-.64,1,.94],[.56,1,1],[1,.85,1.08]],
          ([a,b,ao],c,s)=>[x+shape(c,.34)*w*b,y+a*h,z+shape(s,.34)*d*b,ao]);
      }
      const contacts=[];
      for(let i=0;i<5;i++){
        const a=i*2*PI/5+.28,u=cos(a),v=sin(a),ox=.343*v,oz=.343*u;
        // Tapered cast-aluminium spoke, paired tyres, recessed axle and pivot.
        loft(chrome,1,[[.036,.158,.037,.023],[.085,.155,.035,.022],[.25,.126,.024,.016],
          [.333,.102,.018,.016],[.356,.099,.016,.014],[.363,.099,.012,.008]],
          ([d,y,w,h],c,s)=>[v*d+u*w*shape(c),y-h*shape(s),u*d-v*w*shape(c)],10);
        post(ox,oz,shell,0,[[.034,.016],[.056,.022],[.075,.02],[.079,.012],[.099,.012]],10);
        const turn=a+.64+.97*i,C=cos(turn),S=sin(turn),x=ox+.021*S,z=oz+.021*C;
        contacts.push([x,z]);
        for(const sign of [-1,1]){
          const axle=(col,kind,rows)=>loft(col,kind,rows,([w,r,ao],c,s)=>
            [x+C*w+S*s*r,.033-c*r,z-S*w+C*s*r,ao],12);
          const roll=sign*.018;
          axle(rubber,0,[[roll-.01,.029,.55],[roll-.007,.034],[roll+.007,.034],[roll+.01,.029,.55]]);
          axle(chrome,1,[[roll-.012,.012],[roll-.011,.017],[roll+.011,.017],[roll+.012,.012]]);
        }
        post(ox,oz,chrome,1,[[.078,.014],[.082,.015],[.088,.014]],10);
      }
      post(0,0,chrome,1,[[.091,.034],[.104,.044],[.152,.067],[.177,.066],[.193,.046]]);
      post(0,0,shell,0,[[.158,.032],[.19,.041],[.243,.039],[.251,.036],[.257,.036],[.31,.033],[.316,.029]]);
      post(0,0,chrome,1,[[.308,.034],[.319,.035],[.322,.023],[.412,.023]]);
      pad(0,.394,-.025,.126,.032,.162,shell);
      post(0,.072,rubber,0,[[.323,.029],[.333,.046],[.372,.044],[.38,.032]]);
      pad(.133,.394,.007,.121,.008,.01,chrome,1);
      pad(.25,.39,.009,.047,.014,.028,rubber);
      for(const side of [-1,1]){
        // Curved support returns into the back shell, with a second channel for the armrest.
        loft(chrome,1,[[.401,.06,-.121],[.423,.101,-.207],[.446,.124,-.269],
            [.506,.133,-.318],[.614,.144,-.318],[.711,.152,-.291]],
          ([y,x,z],c,s)=>[side*x+.019*shape(c),y,z+.015*shape(s)],10);
        loft(chrome,1,[[.404,.11],[.405,.253],[.424,.312],[.45,.339],[.497,.344],[.624,.344]],
          ([y,x],c,s)=>[side*x+.016*shape(c),y,-.032+.042*shape(s)],12);
        pad(side*.344,.61,-.032,.024,.071,.047,shell);
        pad(side*.344,.694,-.021,.048,.026,.172,rubber);
        pad(side*.344,.711,-.021,.048,.02,.169,trim,2);
        pad(side*.367,.645,-.038,.004,.014,.022,chrome,1);
      }
      function seat(col,kind,rows){
        loft(col,kind,rows,([y,w,d,ao],c,s)=>{
          const dx=shape(c,.42),dz=shape(s,.42);
          return [w*dx,y+.024*dx*dx-.016*dz-.012*dz**4,.006+d*dz,ao*(1-.23*dx*dx)];
        },32);
      }
      seat(shell,0,[[.417,.174,.181,.35],[.435,.247,.241,.75],[.461,.287,.266,1],[.476,.288,.269,.8]]);
      seat(leather,2,[[.462,.274,.251,.5],[.47,.289,.268,.74],[.497,.295,.279,.84],[.501,.291,.275,.48],
        [.507,.295,.28,1],[.532,.285,.27,1],[.549,.257,.242,.97],[.555,.2,.187,.91],[.556,.07,.07,.75]]);
      seat(trim,2,[[.496,.294,.279,.85],[.5,.298,.282,1.2],[.504,.295,.28,1]]);
      function back(col,kind,rows){
        loft(col,kind,rows,([y,w,d,z,ao],c,s)=>{
          const dx=shape(c,.65),dz=shape(s,.65);
          return [w*dx,y-.016*dx*dx,z+dz*d+.069*dx*dx,ao*(1-.2*dx*dx)];
        },36);
      }
      back(shell,0,[[.571,.167,.008,-.301,.45],[.595,.217,.022,-.301,.73],[.684,.249,.029,-.299,1],
        [.797,.246,.027,-.316,.96],[1.016,.272,.024,-.36,1],[1.113,.247,.023,-.383,1],
        [1.143,.211,.018,-.391,.87],[1.152,.16,.011,-.393,.7]]);
      // Rolled edges and gathered seams in the three leather panels.
      back(leather,2,[[.58,.15,.014,-.252,.32],[.592,.216,.041,-.251,.47],[.621,.243,.059,-.247,.74],
        [.686,.256,.07,-.24,1],[.754,.253,.057,-.252,.91],[.765,.248,.049,-.26,.53],
        [.77,.243,.043,-.262,.35],[.777,.249,.053,-.263,.72],[.815,.256,.063,-.263,1],
        [.928,.273,.061,-.298,1],[.946,.272,.056,-.302,.74],[.952,.266,.048,-.305,.31],
        [.959,.273,.056,-.305,.81],[1.013,.276,.066,-.307,1],[1.103,.255,.057,-.33,1],
        [1.137,.234,.046,-.343,1.06],[1.157,.205,.034,-.349,.94],[1.164,.164,.015,-.354,.85]]);
      pad(0,.641,-.332,.079,.014,.009,chrome,1);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('albedo',new T.Float32BufferAttribute(rgb,3));
      geo.setAttribute('finish',new T.Float32BufferAttribute(finish,1));
      geo.setIndex(index);geo.computeVertexNormals();
      const mat=new T.ShaderMaterial({
        fog:true,uniforms:{fogNear:{value:0},fogFar:{value:0},fogColor:{value:new T.Color()},fogDensity:{value:0}},
        vertexShader:`
          attribute vec3 albedo;
          attribute float finish;
          varying vec3 base,N,P,local;
          varying float kind;
          #include <fog_pars_vertex>
          void main(){
            P=(instanceMatrix*vec4(position,1.)).xyz;
            vec4 mvPosition=viewMatrix*vec4(P,1.);
            gl_Position=projectionMatrix*mvPosition;
            base=albedo;N=mat3(instanceMatrix)*normal;kind=finish;local=position;
            #include <fog_vertex>
          }`,
        fragmentShader:`
          varying vec3 base,N,P,local;
          varying float kind;
          #include <fog_pars_fragment>
          void main(){
            vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
            float rim=pow(1.-clamp(dot(n,v),0.,1.),4.);
            float key=max(0.,dot(n,normalize(vec3(-1.,.48,.21))));
            float glow=pow(max(0.,dot(r,normalize(vec3(-1.,.54,.22)))),12.);
            vec3 c=base*vec3(1.,.90,.75)*(.51+.84*key+.11*n.y);
            if(kind>.5 && kind<1.5){
              float band=smoothstep(.02,.18,r.y)-smoothstep(.48,.63,r.y);
              c=base*(.14+.24*key+.66*band+rim*.36)+vec3(1.,.92,.8)*glow*.94;
            }else{
              if(kind>1.5){
                float grain=sin(local.x*1550.)*sin((local.y+local.z)*1490.);
                c*=1.+grain*.07*(1.-smoothstep(.0008,.003,length(fwidth(local))));
              }
              c+=vec3(1.,.88,.75)*(.048*rim+.075*glow);
            }
            gl_FragColor=vec4(c,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
          }`
      });
      const mesh=new T.InstancedMesh(geo,mat,121);
      mesh.name='Перевёрнутые кресла';mesh.count=0;scene.add(mesh);batches.push(mesh);
      materials.chairShadow=art(T,192,192,(g,w,h)=>{
        g.translate(w/2,h/2);g.scale(w/1.35,h/1.35);
        function shade(x,z,r,alpha){
          const fade=g.createRadialGradient(x,z,0,x,z,r);
          fade.addColorStop(0,'rgba(30,18,14,'+alpha+')');fade.addColorStop(1,'rgba(30,18,14,0)');
          g.fillStyle=fade;g.fillRect(x-r,z-r,r*2,r*2);
        }
        shade(0,0,.62,.47);
        for(const [x,z] of contacts){shade(-x,-z,.123,.36);shade(-x,-z,.051,.83)}
      });
      const shadow=batch(flat,121,materials.chairShadow,false,true);
      return (x,z,a)=>{
        if(hypot(x-cx(previous),z-cz(previous))>19)return;
        // A room change repopulates the batch. Let both cameras test the
        // new bounds, including after a long stretch with no ceiling chairs.
        mesh.boundingSphere=null;
        obj.position.set(x,H,z);obj.rotation.set(0,a,PI,'YXZ');obj.scale.setScalar(1.055);obj.updateMatrix();
        mesh.setMatrixAt(mesh.count++,obj.matrix);
        shadow(x,H-.003,z,1.424,1.424,1,0xffffff,a,PI/2);
      };
    })();
    const door=new T.Group();
    function terminal(i,d,exit){
      const x=cx(i)+dx[d]*(half-.125),z=cz(i)+dz[d]*(half-.125),angle=-d*PI/2;
      const s=sin(angle),c=cos(angle);
      const frame=(u,y,v,w,h,t,col,on=false)=>(on?basic:box)(x+c*u+s*v,y,z-s*u+c*v,w,h,t,col,angle);
      frame(0,1.194,.01,1.79,2.388,.075,0x47372c);
      for(const sign of [-1,1]){
        frame(sign*.829,1.18,.076,.083,2.36,.137,exit?0xc65631:metal);
        if(!exit){
          frame(sign*.386,1.126,.065,.758,2.252,.045,0x9d8e82);
          frame(sign*.386,1.127,.091,.66,2.201,.014,0x82766c);
        }
      }
      frame(0,2.294,.112,1.574,.086,.102,exit?0xffc26e:metal,exit);
      if(exit){
        frame(0,1.125,.065,1.59,2.25,.04,0xfffcde,true);
        door.position.set(x-.765*c+.101*s,.02,z+.765*s+.101*c);
        door.rotation.y=angle;scene.add(door);
        function leaf(u,y,v,w,h,d,color,lit=false){
          const m=lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color});
          const part=new T.Mesh(boxGeo,m);part.scale.set(w,h,d);part.position.set(u,y,v);door.add(part);
        }
        leaf(.729,1.086,0,1.462,2.164,.064,0x9a361f);
        leaf(.73,1.56,.036,.476,.636,.042,0x451610);
        leaf(.73,1.56,.062,.395,.551,.015,0xffedb5,true);
        leaf(.73,.923,.074,1.23,.131,.105,0x472d28);
        leaf(.73,.923,.138,1.14,.067,.039,0xf5c684);
        leaf(.73,.167,.041,1.283,.251,.012,0xc58263);
        glare(x+s*1.04,.011,z+c*1.04,3.8,3.8,1,0xffc371,angle, -PI/2);
        const sign=new T.Mesh(flat,new T.MeshBasicMaterial({map:materials.sign}));
        sign.position.set(x+s*.11,2.598,z+c*.11);sign.rotation.y=angle;
        sign.scale.set(1.184,.307,1);scene.add(sign);
        const lit=new T.PointLight(0xffb653,5.6,4.7);
        lit.position.set(x+s*.74,1.7,z+c*.74);scene.add(lit);
      }else{
        frame(1.04,1.23,.04,.173,.331,.059,coal);
        frame(1.04,1.23,.078,.115,.019,.015,0xff6945,true);
        frame(0,2.56,.04,.442,.17,.035,coal);
        frame(0,2.56,.066,.235,.027,.02,0xff6247,true);
      }
    }
    terminal(start,2,false);terminal(map.exit,map.wall,true);
    const reserved=batches.map(o=>o.count);
    // The extra screen batch exists only on floors where the puzzle was solved.
    let polar=false,polarScreen,polarFloor,polarCeiling;
    // Tint the existing surfaces along each lamp row. A few strips of
    // vertex colour replace full-width transparent quads on both planes.
    function wash(top){
      const plane=new T.PlaneGeometry(1,1,1,16),pos=plane.attributes.position,colors=[];
      for(let i=0;i<pos.count;i++){
        const z=pos.getY(i)*(top?1:-1),t=(.5-.5*cos(4*PI*z))**2;
        if(top)colors.push(z<0?.69-.39*t:.69+.19*t,z<0?.8+.25*t:.8-.35*t,1);
        else colors.push(z<0?1-.47*t:1+1.32*t,z<0?1+1.64*t:1+.09*t,1+1.88*t);
      }
      plane.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      return batch(plane,40,top?materials.tiles:materials.boards);
    }
    function lighting(on){
      if(polar===on)return;
      polar=on;previous=-1;
      if(!on||polarScreen)return;
      polarScreen=print('aurora',192,108,(g,w,h)=>{
        const random=randomFrom(1712),sky=g.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,'#060b28');sky.addColorStop(.68,'#265074');sky.addColorStop(1,'#ea9ea7');
        g.fillStyle=sky;g.fillRect(0,0,w,h);
        g.fillStyle='#fffced';
        for(let i=0;i<116;i++)g.fillRect(random()*w,random()*76,1.2,1.2);
        const curtain=g.createLinearGradient(0,-66,0,0);
        for(const [y,c] of [[0,'#6430ff00'],[.32,'#a974ee82'],[.81,'#20e3b8bb'],[.95,'#8fffdf'],[1,'#51f4c100']])curtain.addColorStop(y,c);
        g.fillStyle=curtain;
        for(let x=0;x<w;x++){
          const y=52+16*sin(x*.043)+5*sin(x*.12);
          g.setTransform(1,0,-.2,1,x,y);g.globalAlpha=.66+random()*.34;g.fillRect(0,-66,1.5,66);
        }
        g.resetTransform();g.globalAlpha=1;g.fillStyle='#091225';
        for(let x=0;x<w;x++)g.fillRect(x,86+7*sin(x*.07)+3*sin(x*.26)-5*random(),1,45);
      },100);
      reflectLights(materials.aurora.image);
      polarFloor=wash(false);polarCeiling=wash(true);
      reserved.push(0,0,0);
    }
    let previous=-1,lights=0,staged=null,hasCup=bestScore()===3;
    let gifts=savedGifts()||0,previewCounts;
    let flying=false,flightBest=flightRecord()||0;
    function build(i,state,objects=null,flight=false){
      if(previous===i&&lights===state&&staged===objects&&flying===flight)return;
      flying=flight;
      previous=i;lights=state;staged=objects;
      if(cherry)cherry.visible=false;
      if(cradle)cradle.stage.visible=false;
      if(broadcast)broadcast.visible=false;
      if(sheet)sheet.visible=false;
      lastView.identity();
      // From the lift aisle all office batches are on this side of the
      // water. Restore them to the mirror as we approach the arch.
      const layer=lobby(i)&&cz(i)===0?1:0;
      batches.forEach((o,j)=>{o.count=reserved[j];o.layers.set(layer)});
      // Far down either wing the camera stays outside the 8 m mirror
      // corridor. Cull lamps and partitions against the main view only
      // there. The two lift terminals keep their fixed slots up front.
      wingView=lobby(i)&&abs(cx(i))>=3*size;
      for(const group of furniture){
        if(group.tints)group.base=group.mesh.count;
        group.count=0;group.indices.fill(-1);
      }
      // In flight the camera always looks along +X, one bay behind the nose.
      for(let v=-5;v<=5;v++)for(let u=flight?-1:-5;u<=5;u++){
        if(i%N+u<0||i%N+u>=N||floor(i/N)+v<0||floor(i/N)+v>=N)continue;
        const id=i+u+N*v,x=cx(id),z=cz(id),random=randomFrom(seed+Math.imul(pattern(id),163819));
        if(abs(x)<gallery.span&&z<gallery.near&&z>gallery.far)continue;
        // The lobby is enclosed. Don't submit entire offices hidden behind it.
        if(lobby(i)&&!lobby(id))continue;
        const dist=hypot(u,v)*size;
        if(dist>30)continue;
        const lit=lobby(id)||random()>.12;
        const warm=lights&&lobby(id)&&abs(x)<=2*size&&(lights&(x<0?2:x>0?4:1));
        if(warm){
          for(const a of [0,PI])festoon(x,2.512,z-(id===start-1?3.86:1.98),size,1.18,1,0xffffff,a);
          glare(x,.009,z-.85,5.4,3.15,1,0xffb843,0,-PI/2);
        }
        const ribbon=polar&&lobby(id);
        (ribbon?polarFloor:ground)(x,0,z,size+.003,size+.003,1,lit?0xffffff:0x999eae,0,-PI/2);
        (ribbon?polarCeiling:ceiling)(x,H,z,size+.003,size+.003,1,ribbon?0xffffff:warm?0xffe6bd:lit?0xe3e8ee:0x787c8f,0,PI/2);
        if(dist<26)furnish(id,random);
        // Service trays behind the acoustic fins, with continuous light strips.
        for(const s of [-1,1]){
          const line=z+s*1.35;
          if(dist<16){
            box(x,H-.057,line+.3,size,.112,.213,0x9eabb6);
            for(let j=-2;j<=2;j++)if(j!==0)box(x,H-.16,line+j*.536,size,.117,.047,0x5d6872);
          }
          box(x,H-.172,line,size,.145,.126,0x676d75);
          const tint=ribbon?(s<0?0x54ffde:0xd691ff):0;
          basic(x,H-.249,line,size,.012,.103,tint||(warm?0xffe193:lit?0xfffdf3:0x8996a2));
          if(lit&&dist<16&&!ribbon)glare(x,H-.257,line,size*1.6,.81,1,0xe0f5ff,0,PI/2);
        }
        if(id===start-N)guide(0,z-1.51,0);
        if(id===start-3&&dist<14){
          box(x,2.48,-2.82,1.78,.93,.078,coal);
          for(const s of [-1,1])box(x+s*.54,2.99,-2.82,.03,.18,.03,coal);
          receiver();broadcast.visible=true;
        }
        if(id===start-1||id===start+1){
          // Keep the overhead monitor above the walker and the chase camera.
          box(x,2.47,-2.82,1.62,.94,.078,coal);
          for(const s of [-1,1])box(x+s*.54,2.99,-2.82,.03,.18,.03,coal);
          if(id===start-1)signScreen(x,2.47,-2.775,1.55,.87,1,0xffffff);
          else santaPlate(x,2.47,-2.775,1.55,.87,1,gifts===7?0x70ffce:0xffdb52);
        }
        if(id===start+3){
          box(x,2.33,-2.46,2.44,.69,.075,coal);
          for(const s of [-1,1])box(x+s*.91,2.87,-2.46,.022,.41,.022,coal);
          flightPlate(x,2.33,-2.42,2.36,.63,1,flightBest>=6?0x85ffda:0xffffff);
        }
        if(id===start+2-N||id===start-2-N||id===balanceRoom+N||id===plotRoom+N){
          // The sign faces the lift aisle, clear of the camera in the room.
          box(x,2.4,z+2.44,1.78,.46,.071,coal);
          (id===plotRoom+N?plotPlate:id===balanceRoom+N?balancePlate:x>0?orbitPlate:gardenPlate)(x,2.4,z+2.48,1.72,.43,1,0xffffff);
          for(const s of [-1,1])box(x+s*.68,2.85,z+2.44,.019,.46,.019,coal);
        }
        if(lobby(id)&&z===0&&abs(x)>4&&round(x/size)%period===0)guide(x,.63,PI/2);
        if(id===start-2*N)glare(x,.009,z-half+.18,6.8,5.24,1,0xa9d7fe,0,-PI/2);
        if(lobby(id)&&abs(x)>14&&round(x/size)%period===0&&z===-size)
          invertedChair(x-1.5,z+.25,-.7);
        if(!lobby(id)&&id!==map.exit&&id%31===3&&dist<12)invertedChair(x-1.5,z+.25,random()*2*PI);
        for(let d=0;d<4;d++){
          if(map.doors[id]&(1<<d))continue;
          const opposite=id+step[d];
          if((d===2&&id<count-N||d===3&&id%N>0)&&(!lobby(i)||lobby(opposite)))continue;
          const a=-d*PI/2,xx=x+dx[d]*half,zz=z+dz[d]*half;
          const portal=id===map.exit||opposite===map.exit||id===start||opposite===start;
          const glassWing=lobby(id)&&lobby(opposite);
          const divider=glassWing||!portal&&!lobby(id)&&!lobby(opposite)&&id%3===0&&
            abs(xx)<(N-1)*half&&abs(zz)<(N-1)*half&&(abs(xx)>gallery.span||zz<gallery.far||zz>gallery.near);
          if(divider){
            for(const side of [-1,1])glass(xx,H*.5,zz,size,H,1,0xffffff,a+(side>0?PI:0));
            for(let k=-2;k<=2;k++)box(xx+cos(a)*k*1.35,H*.5,zz-sin(a)*k*1.35,.062,H,.09,0x313a43,a);
            box(xx,1.12,zz,size,.079,.054,0xaab0b5,a);
          }else{
            const accent=!portal&&(lobby(id)?pattern(id)%4===2:id%7===3);
            wall(xx,H/2,zz,size+.16,H,.17,accent?0xe3b635:lit?0xe1e3e5:0x9ea7b3,a);
            if(!portal&&dist<18&&(accent||!lobby(id)&&id%5===2)){
              for(const s of [-1,1])badge(xx-s*dx[d]*.101,1.78,zz-s*dz[d]*.101,2.64,.44,1,0xffffff,a+(s<0?PI:0));
            }
          }
          box(xx,.069,zz,size+.12,.138,.212,0x393c43,a);
          box(xx,H-.079,zz,size+.16,.158,.191,0x5f6770,a);
          for(const s of [-1,1])shade(xx+dx[d]*s*.314,.001,zz+dz[d]*s*.314,size,.451,1,0xffffff,a+(s>0?PI:0),-PI/2);
        }
      }
      // Only upload the live prefix. A rapid turn or a short trip can
      // rebuild several rooms before the next render consumes the ranges.
      for(const mesh of batches)if(mesh.count){
        if(mesh.frustumCulled)mesh.boundingSphere=null;
        upload(mesh.instanceMatrix,mesh.count);
        if(mesh.instanceColor)upload(mesh.instanceColor,mesh.count);
      }
    }
    const stripe=new T.MeshBasicMaterial({color:0xff9b54});
    const route=new T.InstancedMesh(boxGeo,stripe,42);
    route.frustumCulled=false;scene.add(route);
    function thread(i,on,p){
      route.count=0;
      if(!on)return;
      const aim=gallery.turn(p);
      if(aim){
        if(!gallery.steps(p.x,p.z)){
          const len=hypot(aim.x-p.x,aim.z-p.z);
          obj.position.set((p.x+aim.x)*.5,.015,(p.z+aim.z)*.5);
          obj.rotation.set(0,atan2(aim.x-p.x,aim.z-p.z),0);obj.scale.set(.038,.008,len);obj.updateMatrix();
          route.setMatrixAt(route.count++,obj.matrix);
        }
        route.instanceMatrix.needsUpdate=true;
        return;
      }
      for(let j=0;j<6;j++){
        const d=i===map.exit?map.wall:map.next[i],length=i===map.exit?half-.38:size;
        const x=cx(i),z=cz(i),angle=-d*PI/2;
        function line(dist,lateral,a,w,h){
          obj.position.set(x+dx[d]*dist+cos(angle)*lateral,.006,z+dz[d]*dist-sin(angle)*lateral);
          obj.rotation.set(0,a,0);obj.scale.set(w,.005,h);obj.updateMatrix();
          route.setMatrixAt(route.count++,obj.matrix);
        }
        line(length/2,0,angle,.036,length+.03);
        for(const s of [-1,1])line(length*.43,.089*s,angle+s*.68,.052,.319);
        if(i===map.exit)break;
        i+=step[d];
      }
      route.instanceMatrix.needsUpdate=true;
    }
    // Share the office walker and give it back to the lift on every exit.
    const kit=window.iskraInteriorKit,hero=kit.walker(),parent=hero.parent;
    const saved={position:hero.position.clone(),rotation:hero.rotation.clone(),scale:hero.scale.clone(),visible:hero.visible};
    hero.scale.setScalar(.475);hero.visible=true;scene.add(hero);
    // The office needs only a thin fringe over the textured coat. Keep
    // uniformly spaced strands and leave the original rig intact on return.
    const parts=[],replacements=[];
    // Copy every fifth complete fibre, including its skin weights and
    // morph targets. An index alone would still upload the entire coat.
    function strands(a){
      const copy=new a.constructor(undefined,a.itemSize,a.normalized);
      copy.count=3*Math.ceil(a.count/15);
      const stride=a.itemSize*3,src=a.array;
      const dst=copy.array=new src.constructor(copy.count*a.itemSize);
      for(let i=0,j=0;i<dst.length;i+=stride,j+=stride*5){
        for(let k=0;k<stride;k++)dst[i+k]=src[j+k];
      }
      return copy;
    }
    // The front of the muzzle is hidden from the chase camera. Use
    // the posed head frame, so a close wall, portrait or water mirror
    // always restores the full mesh before the next frame.
    const head=hero.userData.head,eye=new T.Vector3(),muzzles=[];
    for(const part of head.children){
      const g=part.geometry;
      if(!g?.index||!g.morphAttributes.position||part.renderOrder===4)continue;
      const full=g.index,v=g.attributes.position,visible=[],ix=full.array;
      const covered=i=>abs(v.getX(i))<.126&&v.getZ(i)>.12&&v.getY(i)<.06&&v.getY(i)>-.25;
      for(let j=0;j<ix.length;j+=3){
        if(covered(ix[j])&&covered(ix[j+1])&&covered(ix[j+2]))continue;
        visible.push(ix[j],ix[j+1],ix[j+2]);
      }
      if(visible.length===ix.length)continue;
      g.setIndex(visible);muzzles.push({g,full,rear:g.index});g.setIndex(full);
    }
    function rearView(on){
      for(const {g,full,rear} of muzzles)g.setIndex(on?rear:full);
    }
    let inGallery=false,reach=2.31;
    hero.traverse(o=>{
      if(!o.isMesh)return;
      parts.push([o,o.layers.mask]);
      o.layers.set(1);
      // At walking distance a scarf loop spans only a few dozen pixels.
      // Sample the original transformed rings, including the woven band's
      // custom UVs. Keep the full-resolution mesh for the lift and office.
      const source=o.geometry,ring=source.parameters;
      if(source.type==='TorusGeometry'&&ring.radialSegments===18&&ring.tubularSegments===148){
        const stride=4,columns=ring.tubularSegments/stride;
        const slim=new T.TorusGeometry(ring.radius,ring.tube,ring.radialSegments,columns);
        for(const [key,attr] of Object.entries(slim.attributes)){
          const original=source.attributes[key];
          for(let row=0;row<=ring.radialSegments;row++)for(let col=0;col<=columns;col++)
            attr.copyAt(row*(columns+1)+col,original,row*(ring.tubularSegments+1)+col*stride);
        }
        replacements.push([o,source]);o.geometry=slim;
      }
      if(o.renderOrder!==4||source.index)return;
      const coat=new T.BufferGeometry();
      for(const [key,attr] of Object.entries(source.attributes))coat.setAttribute(key,strands(attr));
      for(const [key,poses] of Object.entries(source.morphAttributes))coat.morphAttributes[key]=poses.map(strands);
      coat.morphTargetsRelative=source.morphTargetsRelative;
      replacements.push([o,source]);o.geometry=coat;
    });
    const foot=new T.Mesh(flat,new T.MeshBasicMaterial({map:materials.contact,transparent:true,depthWrite:false}));
    foot.rotation.x=-PI/2;foot.scale.set(.95,1.38,1);scene.add(foot);
    // The same badge moves from the aisle to the scarf. No allocations
    // for visitors who have not started the search.
    let pass,passShadow;
    function badgeMesh(){
      if(pass)return pass;
      const texture=materials.pass=art(T,128,192,g=>{
        g.fillStyle='#202839';g.fillRect(53,0,22,35);
        g.fillStyle='#ffdb36';g.fillRect(60,0,8,32);
        g.beginPath();g.roundRect(3,27,122,162,12);g.clip();
        const gold=g.createLinearGradient(5,30,110,169);
        gold.addColorStop(0,'#fff3a7');gold.addColorStop(.36,'#ffdc3a');gold.addColorStop(1,'#ffb517');
        g.fillStyle=gold;g.fillRect(0,26,128,166);
        g.fillStyle='#1b2433';g.fillRect(45,33,38,7);g.fillRect(0,147,128,45);
        g.textAlign='center';g.font='bold 22px Arial';g.fillText('T-Space',64,65);
        g.font='bold 90px Arial';g.fillText('17',64,139);
        g.fillStyle='white';g.font='bold 26px Arial';g.fillText('ИСКРА',64,178);
      });
      pass=new T.Mesh(flat,new T.MeshBasicMaterial({map:texture,alphaTest:.5,side:T.DoubleSide}));
      pass.name='Пропуск Искры';pass.layers.set(1);return pass;
    }
    function wearPass(){
      const card=badgeMesh();
      if(passShadow)passShadow.visible=false;
      hero.userData.torso.add(card);
      card.visible=true;card.scale.set(.37,.555,1);
      card.rotation.set(-1.37,PI,-.09,'YXZ');card.position.set(0,.455,-.025);
    }
    function lostPass(target,yaw,t){
      const card=badgeMesh();
      if(!passShadow){
        passShadow=foot.clone();passShadow.scale.set(.6,.59,1);
        passShadow.layers.set(1);scene.add(passShadow);
      }
      passShadow.position.set(target.x,.009,target.z);passShadow.visible=true;
      if(card.parent!==scene){
        scene.add(card);card.scale.set(.44,.66,1);
      }
      card.visible=true;card.rotation.set(0,-yaw,-.12);
      card.position.set(target.x,.88+.055*sin(t*3),target.z);
    }
    function restore(){
      if(pass)scene.add(pass);
      rearView(false);
      hero.removeFromParent();
      for(const [part,source] of replacements){part.geometry.dispose();part.geometry=source}
      for(const [part,mask] of parts)part.layers.mask=mask;
      hero.position.copy(saved.position);hero.rotation.copy(saved.rotation);
      hero.scale.copy(saved.scale);hero.visible=saved.visible;parent?.add(hero);
    }
    // The walls and furniture are fixed. Idle animation still runs while
    // the camera keeps the same boom limit, including its damped return.
    let lastArm,armX,armZ,armSin,armCos;
    function clearance(p,s,c){
      if(armX===p.x&&armZ===p.z&&armSin===s&&armCos===c)return lastArm;
      let arm=0;
      for(let d=.11;d<=2.37;d+=.11){
        if(!clear(map,p,p.x-s*d,p.z+c*d,.27,true))break;
        arm=d;
      }
      armX=p.x;armZ=p.z;armSin=s;armCos=c;lastArm=arm;
      return arm;
    }
    // Close-up of the booth's laptop. The two maps exist only while
    // connected to its terminal. No extra scene, context or animation loop.
    function terminalView(booth){
      const {x,z}=booth;
      function panel(w,h,pw,ph,y,d,tilt,paint){
        const map=art(T,w,h,paint);
        const panel=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({map}));
        panel.position.set(x+.07,y,z+d);panel.rotation.x=tilt;
        scene.add(panel);return panel;
      }
      const display=panel(512,300,.332,.195,1.168,-.361,-.13,()=>{});
      const keys=panel(384,144,.316,.118,1.061,-.289,-PI/2,g=>{
        g.fillStyle='#303b47';g.fillRect(0,0,384,144);
        for(let row=0;row<6;row++)for(let k=0;k<15;k++){
          if(row===5&&k>3&&k<10)continue;
          const a=6+25*k,b=4+23*row,w=row===5&&k===3?171:21;
          g.fillStyle=k===14&&row===3?'#ffce42':'#111722';g.fillRect(a,b,w,19);
          g.fillStyle='#8397a5';g.fillRect(a+3,b+4,5,2);
        }
      });
      const texture=display.material.map,g=texture.image.getContext('2d');
      function paint(far,connected){
        const bg=g.createLinearGradient(0,0,490,300);
        bg.addColorStop(0,'#133a45');bg.addColorStop(1,'#081520');
        g.fillStyle=bg;g.fillRect(0,0,512,300);
        shield(g,42,40,.44);
        g.textAlign='left';g.fillStyle='#fff';g.font='bold 29px Arial';g.fillText('T-Space',74,51);
        g.fillStyle='#ffdc45';g.textAlign='right';g.fillText('ЛИНИЯ 17',486,51);
        g.strokeStyle='#467379';g.lineWidth=2;g.beginPath();g.moveTo(24,78);g.lineTo(488,78);g.stroke();
        g.textAlign='center';g.font='bold 24px Arial';
        for(let j=0;j<3;j++){
          g.beginPath();g.strokeStyle='#63bfd5';g.lineWidth=3;
          for(let u=-46;u<=46;u++)g.lineTo(256+u,158+9*j+3.7*sin(u*.2));
          g.stroke();
        }
        g.setLineDash(connected?[]:[11,9]);g.lineWidth=6;
        g.strokeStyle=connected?'#69fbd6':'#93acb0';
        g.beginPath();g.moveTo(81,133);g.lineTo(431,133);g.stroke();g.setLineDash([]);
        for(const right of [false,true]){
          const at=right?431:81,here=right===far;
          g.fillStyle=here?'#ffde44':connected?'#69fbd6':'#9cb3bb';
          g.beginPath();g.arc(at,133,here?21:15,0,2*PI);g.fill();
          g.fillText(right?'Офис':'Холл',at,194);
          g.fillStyle='#162935';g.beginPath();g.arc(at,133,8,0,2*PI);g.fill();
        }
        g.fillStyle=connected?'#69fbd6':'#ffdf94';g.font='bold 28px Arial';
        g.fillText(connected?'Связь установлена':far?'Ожидание подключения':'Офис не отвечает',256,260);
        texture.needsUpdate=true;
      }
      hero.visible=foot.visible=false;
      return {
        paint,
        aim(){
          camera.position.set(x+.025,1.36,z+.19);
          camera.lookAt(x+.07,1.12,z-.36);
          camera.fov=2*atan2(max(.224,.233/camera.aspect),.58)*180/PI;
          camera.updateProjectionMatrix();cullFurniture();
        },
        dispose(){
          for(const m of [keys,display]){
            scene.remove(m);m.material.map.dispose();m.material.dispose();m.geometry.dispose();
          }
        }
      };
    }
    function showRows(on,state){
      lighting(on);build(start,state);
      hero.visible=foot.visible=false;
      camera.position.set(0,1.48,.73);camera.lookAt(0,1.56,-6);
      camera.fov=clamp(82/camera.aspect,61,97);
      camera.updateProjectionMatrix();cullFurniture();
    }
    function observe(desk,objects,angle,won){
      if(won&&!hasCup){hasCup=true;previous=-1}
      build(start-N,lights,objects);
      hero.visible=foot.visible=false;
      const offset=[-.28,.25,-.10][angle],rise=[1.53,1.56,1.64][angle];
      camera.position.set(desk.x+offset,1+rise,desk.z+2.24);
      camera.lookAt(desk.x,.845,desk.z+.30);
      camera.fov=2*atan2(max(1.13,1.19/camera.aspect),2.23)*180/PI;
      camera.updateProjectionMatrix();
      cullFurniture();
    }
    function showGift(i,desk,item,mask){
      // The room is stationary. Replace just the temporary instances at
      // the end of the buffers, rebuilding the room only on a delivery.
      if(previewCounts){
        batches.forEach((mesh,j)=>mesh.count=previewCounts[j]);
        previewCounts=null;
      }
      if(gifts!==mask){gifts=mask;previous=-1}
      build(i,lights);
      if(!desk)return;
      if(!(mask&(1<<desk.santa))){
        previewCounts=batches.map(mesh=>mesh.count);
        gift(desk.x-.465,desk.z+.11,item);
        batches.forEach((mesh,j)=>{
          const first=previewCounts[j],added=mesh.count-first;
          if(added>0)for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
            attr.addUpdateRange(first*attr.itemSize,added*attr.itemSize);
            attr.needsUpdate=true;
          }
        });
      }
      hero.visible=foot.visible=false;
      camera.position.set(desk.x-.51,1.43,desk.z+.94);
      camera.lookAt(desk.x-.18,1.01,desk.z+.04);
      camera.fov=2*atan2(max(.74,.665/camera.aspect),1)*180/PI;
      camera.updateProjectionMatrix();cullFurniture();
    }
    function fly(x,z){
      build(cell(x-1,0),lights,null,true);
      if(planets)planets.visible=false;
      hero.visible=false;foot.visible=true;
      foot.position.set(x,.008,z);foot.rotation.z=PI/2;
      cullFurniture();
    }
    function photograph(p,yaw,tilt,portrait){
      const s=sin(yaw),c=cos(yaw),base=hero.position.y;
      rearView(false);
      hero.visible=portrait;
      foot.visible=portrait&&!gallery.depthZone(p);
      if(portrait){
        // The walker faces the lens. Lift the camera in cramped aisles
        // instead of pushing its near plane through a screen or partition.
        const arm=min(2,clearance(p,s,c)),rise=max(0,1.55-arm);
        hero.rotation.y=-yaw;
        camera.position.set(p.x-s*arm,base+1.07+rise*.79+tilt*.44,p.z+c*arm);
        camera.lookAt(p.x,base+.65,p.z);
        camera.fov=64+min(22,26*rise);
      }else{
        camera.position.set(p.x,base+1.45,p.z);
        camera.rotation.set(tilt,-yaw,0,'YXZ');
        camera.fov=clamp(78+18*(1-camera.aspect),68,87);
      }
      camera.updateProjectionMatrix();
      cullFurniture();
    }
    function follow(p,yaw,pitch,age,stride,depth,skin,dt,reduce,first){
      if(projecting){
        if(abs(p.x-cx(orbitRoom))<8&&abs(p.z-cz(orbitRoom))<9&&lobby(previous)){
          if(!planets)makeProjection();
          planets.visible=true;
          const t=reduce?.48:age*.71;
          moon.position.set(1.29*cos(t),.49*sin(t+.52),.77*sin(t));
        }else if(planets)planets.visible=false;
      }
      hero.visible=!first;
      const height=gallery.steps(p.x,p.z),wet=height?0:depth;
      const s=sin(yaw),c=cos(yaw),lift=height-wet*.51;
      // Only draw the walker in the water mirror while in the gallery.
      const reflect=gallery.depthZone(p);
      if(reflect!==inGallery){
        inGallery=reflect;
        for(const [part] of parts)if(part.renderOrder!==4)part.layers.set(reflect?0:1);
      }
      hero.rotation.set(0,PI-yaw,0);
      hero.position.set(p.x,lift+.01,p.z);
      kit.poseWalker(hero,age,stride*(1-.5*wet),skin);
      foot.position.set(p.x,height+.008,p.z);foot.visible=!first&&!wet;foot.rotation.z=yaw;
      if(first){
        // Stay on the collision-tested path, independent of the walk cycle.
        // Keep the walker posed for an immediate switch to a portrait.
        camera.position.set(p.x,1.42+lift,p.z);
        camera.rotation.set(pitch-.075,-yaw,0,'YXZ');
        cullFurniture();
        return;
      }
      // Stop before glass, tall furniture or an arch. In tight spaces
      // raise the sight line above the monitors and look down at Искра.
      let arm=clearance(p,s,c);
      // Retract immediately. Damp the return as a wall clears the lens.
      arm=reach=min(arm,reach+dt*5.8);
      const tilt=atan2(1.52,arm)-min(.278,arm*.265);
      camera.position.set(p.x-s*arm,1.92+lift+min(.35,height),p.z+c*arm);
      camera.rotation.set(-tilt+lookPitch(pitch,false)*min(.7,.36*arm),-yaw,0,'YXZ');
      head.worldToLocal(eye.copy(camera.position));
      rearView(!reflect&&eye.z< -3&&abs(eye.x)<-.24*eye.z&&eye.y>=0&&eye.y<-.50*eye.z);
      cullFurniture();
    }
    function dispose(){
      restore();
      cradle?.dispose();
      const all=new Set(Object.values(materials));
      scene.traverse(o=>{
        if(o.geometry)all.add(o.geometry);
        if(o.material)all.add(o.material);
        if(o.isInstancedMesh)all.add(o);
      });
      all.forEach(o=>o.dispose());
      scene.clear();
    }
    function midnight(){
      dial(materials.crt.image.getContext('2d'),true);
      materials.crt.needsUpdate=true;
    }
    return {scene,camera,clip,build,thread,dispose,door,midnight,follow,photograph,observe,terminalView,city,wearPass,lostPass,lighting,showRows,planetarium,showSign,
      get design(){return design},showGift,get gifts(){return gifts},gardenView,get gardenBest(){return best},
      fly,get flightBest(){return flightBest},recordFlight(n){flightBest=n},
      tune,get bridgeBest(){return record},
      publish,get printed(){return printed},
      get cradle(){return cradle},
      hidePass(){if(pass)pass.visible=false;if(passShadow)passShadow.visible=false}};
  }
  function hum(sound){
    const enabled=()=>typeof sound==='function'?sound():sound;
    let ac,bus,air,send,noise,wet=0,mix=-1,dropAt=0;
    function unlock(){
      if(!enabled()||!window.AudioContext)return;
      if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
      try{
        ac=new AudioContext();
        bus=ac.createGain();bus.connect(ac.destination);
        air=ac.createGain();air.gain.value=0;air.connect(bus);
        for(const hz of [99.87,100.16,200.3]){
          const tone=ac.createOscillator();tone.frequency.value=hz;
          tone.connect(air);tone.start();
        }
        // One stereo impulse for the tiled hall. Short reflections precede the diffuse tail.
        const rate=ac.sampleRate,ir=ac.createBuffer(2,Math.floor(rate*1.6),rate);
        for(let c=0;c<2;c++){
          const a=ir.getChannelData(c);
          for(let i=0;i<a.length;i++){
            const t=i/rate;
            if(t>.06)a[i]=(Math.random()-.5)*Math.exp(-4.3*t);
          }
          for(const t of [.032,.054,.083])a[Math.floor(rate*(t+.006*c))]=4;
        }
        const room=ac.createConvolver();room.buffer=ir;
        send=ac.createGain();send.gain.value=0;bus.connect(send).connect(room).connect(ac.destination);
        noise=ac.createBuffer(1,Math.floor(rate*.46),rate);
        const a=noise.getChannelData(0);
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
        water(wet);
      }catch{dispose()}
    }
    function strike(src,hz,end,volume,span,delay=0){
      const t=ac.currentTime+delay,level=ac.createGain();
      level.gain.setValueAtTime(0,t);
      level.gain.linearRampToValueAtTime(volume,t+.008);
      level.gain.exponentialRampToValueAtTime(.00001,t+span);
      if(hz){
        src.frequency.value=hz;src.frequency.exponentialRampToValueAtTime(end,t+span*.43);
        src.connect(level);
      }else{
        const filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=end;
        src.buffer=noise;src.connect(filter).connect(level);
      }
      level.connect(bus);src.start(t);src.stop(t+span);
    }
    function water(amount){
      wet=amount;
      if(!ac)return;
      if(!enabled()){dispose();return}
      const now=ac.currentTime;
      if(Math.abs(mix-wet)>.01||mix!==wet&&(wet===0||wet===1)){
        air.gain.setTargetAtTime(.008*(1-.88*wet),now,.16);
        send.gain.setTargetAtTime(1.45*wet,now,.16);
        if(mix<.5&&wet>=.5)dropAt=now+1.6;
        mix=wet;
      }
      if(wet>.5&&now>=dropAt){
        const hz=720+Math.random()*620;
        strike(ac.createOscillator(),hz,1.8*hz,.021,.12);
        dropAt=now+3+Math.random()*6;
      }
    }
    function foot(){
      if(ac?.state!=='running')return;
      strike(ac.createOscillator(),129,51,.043-.021*wet,.15);
      strike(ac.createBufferSource(),0,430+wet*(840+Math.random()*730),.058+.094*wet,.18+.21*wet);
      if(wet>.23)strike(ac.createOscillator(),276+Math.random()*180,812,.018*wet,.09,.062);
    }
    function chime(index){
      if(ac?.state!=='running')return;
      const hz=[293.66,440,587.33][index];
      strike(ac.createOscillator(),hz,hz,.037,1.9);
      strike(ac.createOscillator(),2.01*hz,2*hz,.014,.85);
    }
    function dispose(){ac?.close().catch(()=>{});ac=null;mix=-1}
    return {unlock,water,foot,chime,hide:()=>ac?.suspend().catch(()=>{}),show:()=>ac?.resume().catch(()=>{}),dispose};
  }
  function open({done,reduce=false,sound,skin=0}){
    if(document.getElementById('liminal'))return;
    gallery=window.iskraBaths;
    const T=window.iskraInteriorKit.T;
    const seed=Math.floor(Math.random()*4294967296),map=maze(seed);
    const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
    let eco=false;
    try{eco=localStorage.getItem('iskra.visual.1')==='0'}catch{}
    const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    const view=environment(T,map,seed,eco),{scene,camera}=view;
    const baths=gallery.open(T,scene,camera,reduce,touch,eco),haze=new T.Color(0x9daab6);
    const root=document.createElement('dialog'),canvas=renderer.domElement;
    root.id='liminal';root.setAttribute('aria-label','Пустой этаж');root.dataset.phase='walk';
    root.innerHTML=`<style>
#liminal[open]{
  --edge:max(17px,3vw,env(safe-area-inset-left),env(safe-area-inset-right));
  --top:max(10px,2.4vh,env(safe-area-inset-top));--foot:max(20px,4vh,env(safe-area-inset-bottom));
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
  margin:0;padding:0;border:0;background:#352317;color:white;touch-action:none;user-select:none;
  font:500 clamp(15px,1.3vw,19px)/1.35 Onest,Arial,sans-serif;
  text-shadow:0 1px 3px #1c0c06,0 1px 7px #150705
}
#liminal [hidden]{display:none!important}
#liminal canvas{position:static;display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#liminal canvas:active{cursor:grabbing}
#liminal:before,#liminal:after{content:"";position:absolute;inset:0;pointer-events:none}
#liminal:before{background:radial-gradient(ellipse at 50% 43%,transparent 42%,#06112031 85%,#09122155),
  linear-gradient(#0b14249c,transparent 23%,transparent 77%,#07111c9c)}
#liminal:after{background:#ffefd6;opacity:var(--fade,0)}
#liminal[data-zone=water]:before{background:radial-gradient(ellipse at 50% 46%,transparent 42%,#04123020 83%,#02162e53),
  linear-gradient(#0717316e,transparent 23%,transparent 81%,#02173374)}
#liminal header,#liminal footer{position:absolute;left:var(--edge);right:var(--edge);display:flex;align-items:center;
  justify-content:space-between;pointer-events:none;gap:14px}
#liminal header{top:var(--top)}
#liminal header button{flex:none}
#liminal footer{bottom:var(--foot);align-items:end}
#liminal p{font:inherit;margin:0;text-wrap:balance;max-width:37em}
#liminal button{pointer-events:auto;border:0;padding:0;background:none;color:white;margin:0;font:inherit;min-height:44px;
  min-width:44px;text-shadow:inherit;cursor:pointer;box-shadow:none;border-radius:0;touch-action:none}
#liminal button:focus-visible{outline:2px solid #fff9da;outline-offset:3px}
#liminal button:hover{color:#ffdc94;filter:none}
#liminal .lAbort{white-space:nowrap;margin-left:auto}
#liminal :is(.lView,.lPhoto){display:flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap}
#liminal .lView{margin-left:auto}
#liminal :is(.lView,.lPhoto) svg{width:25px;height:25px;stroke:currentColor;fill:none;stroke-width:1.8;filter:drop-shadow(0 1px 2px #111)}
#liminal .lPhoto:disabled{opacity:.5;cursor:progress}
#liminal .lPhoto + .lAbort{margin-left:0}
@media(min-width:701px) and (max-width:899px){#liminal .lView span{display:none}}
@media(max-width:700px){
 #liminal :is(.lView,.lPhoto){position:absolute;right:0;top:47px;border-radius:50%;background:#09111ebb}
 #liminal .lView{right:50px}
 #liminal :is(.lView,.lPhoto) span{display:none}
 #liminal header p{max-width:calc(100% - 104px)}
 #liminal .lPhoto + .lAbort{margin-left:auto;align-self:flex-start}
}
#liminal .lView[aria-pressed=true]{color:#ffda46}
#liminal .lView[aria-pressed=true] circle{fill:currentColor}
#liminal nav{margin-left:auto;display:flex;gap:1.55em}
#liminal .lPath[aria-pressed=true]{color:#ffe49d}
#liminal .lSearch{color:#ffde65;display:flex;align-items:center;gap:.5em;font-weight:640}
#liminal .lSearch:before{content:"17";display:grid;place-items:center;width:1.6em;height:2em;
  background:#ffda46;color:#192336;border-radius:.2em;font:bold .8em Arial;text-shadow:none}
#liminal .lMeter{font-variant-numeric:tabular-nums;line-height:1.35}
#liminal .lMeter b{display:block;font-size:1.12em;color:#fff0c6}
#liminal .lMeter i{display:block;height:4px;width:135px;margin-top:6px;
  background:repeating-linear-gradient(to right,transparent 0 12px,#142035ac 12px 15px),
    linear-gradient(to right,#75ebff,#ffdf40 var(--near),#ffffff4d var(--near))}
#liminal .lMeter:not([hidden]) ~ p{display:none}
#liminal .lMeter:not([hidden]) ~ .lAbort{align-self:flex-start}
#liminal .lGuide{position:absolute;top:calc(var(--top) + 52px);left:50%;transform:translateX(-50%);
  text-align:center;pointer-events:none;font-variant-numeric:tabular-nums}
#liminal .lArrow{display:inline-block;width:25px;height:25px;background:#ffdd98;clip-path:polygon(50% 0,95% 90%,50% 68%,5% 90%)}
#liminal .lStick{position:absolute;width:118px;height:118px;border-radius:50%;border:1px solid #fffa;
  background:#190e0419;bottom:var(--foot);left:var(--edge);touch-action:none}
#liminal .lStick b{position:absolute;inset:31%;border-radius:50%;background:#fffaddb8;pointer-events:none}
#liminal .lExit{position:absolute;bottom:17%;left:var(--edge);white-space:nowrap;
  font-size:1.22em;font-weight:650;border-bottom:2px solid #fff3c9}
#liminal .lStick:not([hidden]) ~ .lExit{left:50%;transform:translateX(-50%);bottom:55%;font-size:1.06em}
@media(max-width:700px){#liminal .lExit{left:50%;transform:translateX(-50%);bottom:55%;font-size:1.06em}#liminal header p{font-size:14px}#liminal nav{flex-direction:column;align-items:end;gap:5px}}
@media(max-width:700px) and (min-height:431px){
 #liminal .lGuide[hidden] ~ .lExit{bottom:66%}
 #liminal .lGuide{top:calc(var(--top) + 99px)}
}
@media(max-height:430px){#liminal .lGuide{top:var(--top)}#liminal header p{max-width:36vw}}
#liminal[data-line] > :is(header,footer,.lGuide,.lExit,.lStick){display:none}
#liminal:is([data-plot],[data-balance],[data-receiver],[data-runway],[data-garden],[data-orbit],[data-sign],[data-present]) .lStick:not([hidden]) ~ .lExit{left:auto;right:var(--edge);transform:none;bottom:calc(var(--foot) + 54px);background:#12172bea;padding:0 13px;border:1px solid #ffe374;border-radius:24px;color:#ffdf55}
#liminal:is([data-plot],[data-balance],[data-receiver],[data-runway],[data-garden],[data-orbit],[data-sign],[data-present]) .lGuide:not([hidden]) ~ .lExit{bottom:calc(var(--foot) + 103px)}
#liminal[data-phase=cradle] > :is(header,footer,.lGuide,.lExit,.lStick){display:none}
#liminal .lCradle{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
  padding:var(--top) var(--edge) var(--foot);background:linear-gradient(#041824de,transparent 27%,transparent 65%,#021326ed)}
#liminal .lCradle > div{display:flex;align-items:center;justify-content:space-between;gap:6px}
#liminal .lCradle b{font-size:1.24em;letter-spacing:.06em;color:#ffdc77}
#liminal .lCradle button{font-weight:650;border-radius:14px;background:#0b2436db;border:1px solid #d2ebff69}
#liminal .lCradle button[aria-pressed=true]{color:#81ffdf;border-color:currentColor;background:#11474a}
#liminal .lCradle button:last-child{padding:0 .8em}
#liminal .lCradle > div:last-child{flex-wrap:wrap;justify-content:center}
#liminal .lCradle p{width:100%;max-width:none;text-align:center;margin-bottom:.3em}
#liminal .lCradle .lRelease{min-width:7em;color:#132332;background:#ffdb61;text-shadow:none}
@media(min-width:490px){
  #liminal .lRelease[title]::after{content:' · ' attr(title)}
}
@media(max-height:390px){
  #liminal .lCradle{padding-top:4px;padding-bottom:max(6px,env(safe-area-inset-bottom))}
  #liminal .lCradle p{margin:0;font-size:14px}
}
#liminal .lLine{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  padding:var(--top) var(--edge) var(--foot);text-align:center;
  background:linear-gradient(#091520cb,transparent 22%,transparent 54%,#071626dd 81%,#061120)}
#liminal .lLine h2{display:flex;align-items:center;gap:.65em;font:700 clamp(17px,2vw,24px)/1.2 Onest,Arial,sans-serif;
  letter-spacing:0;margin:.4em 0;color:white}
#liminal .lLine h2 b{background:#ffdd2d;color:#162333;border-radius:5px;text-shadow:none;padding:.25em .55em}
#liminal .lLine p{max-width:29em;margin:0 auto 14px}
#liminal .lLine button{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;
  font-size:.98em;padding:0 14px;border-radius:7px;font-weight:650}
#liminal .lLine .lCall{background:#ffdf42;color:#102134;text-shadow:none}
#liminal .lLine .lHang{margin-left:8px;background:#1c3447}
@media(max-width:420px){
 #liminal .lLine{font-size:14px;padding-inline:12px}
 #liminal .lLine button{padding-inline:10px}
}
@media(max-height:420px){
 #liminal .lLine{font-size:14px;padding-bottom:max(6px,env(safe-area-inset-bottom))}
 #liminal .lLine p{max-width:38em;margin-bottom:5px}
}
</style>
<header><div class="lMeter" hidden><b></b><span></span><i></i></div>
<p role="status">T-Space · Этаж без конца. Найди освещённую дверь.</p>
<button class="lView" aria-label="Глазами Искры" aria-keyshortcuts="V" title="Вид от первого лица">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12Q12-4 22.5 12Q12 28 1.5 12Z"/><circle cx="12" cy="12" r="3.6"/></svg>
<span>Глазами Искры</span></button>
<button class="lPhoto" aria-label="Фоторежим" aria-keyshortcuts="C" title="Фоторежим">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5h4L9 3h6l2 3.5h4q1 0 1 1v12q0 1-1 1H3q-1 0-1-1v-12q0-1 1-1Z"/><circle cx="12" cy="13" r="4.2"/></svg>
<span>Фото</span></button><button class="lAbort">Прервать</button></header>
<div class="lGuide" hidden><span class="lArrow"></span><p></p></div>
<div class="lStick" hidden><b></b></div>
<footer><p></p><nav><button class="lSearch" hidden aria-keyshortcuts="R"></button>
<button class="lTurn" hidden>К пути</button>
<button class="lPath" aria-pressed="false">Показать путь</button></nav></footer>
<button class="lExit" hidden>Выйти</button>
<section class="lLine" hidden aria-labelledby="lineTitle">
 <h2 id="lineTitle"><b>Линия 17</b><span></span></h2>
 <div><p role="status"></p><button class="lCall"></button><button class="lHang">Остаться</button></div>
</section>`;
    const q=s=>root.querySelector(s),abort=q('.lAbort'),tip=q('header p'),help=q('footer p'),leave=q('.lExit');
    const guide=q('.lGuide'),pointer=q('.lArrow'),length=q('.lGuide p'),path=q('.lPath'),turn=q('.lTurn'),pad=q('.lStick');
    const events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{capture:true,signal:events.signal});
    const audio=hum(sound),held=new Set(),p={x:0,z:location.hash==='#poolrooms'?-15.7:0};
    let chapter=false,returned=!!window.iskraLife?.found('aftertime');
    if(returned)view.midnight();
    let frame,last=0,age=0,travel=0,closed=false,escaped=false,fade=0,where=-1,show=false;
    let yaw=0,pitch=gallery.depthZone(p)?.113:0,look=null,stick=null,ax=0,ay=0,aligning=false,pace=0;
    const photo=q('.lPhoto'),eyes=q('.lView'),viewKey='iskra.liminal.view.1';
    let first=false;
    try{first=localStorage.getItem(viewKey)==='first'}catch{}
    eyes.setAttribute('aria-pressed',first);
    function changeView(){
      if(chapter||escaped)return;
      first=!first;
      pitch=0;mirrorAt=-1;
      eyes.setAttribute('aria-pressed',first);
      try{localStorage.setItem(viewKey,first?'first':'third')}catch{}
      root.focus({preventScroll:true});
    }
    // Photos and Camera 17 share the still-frame controls and pause walking.
    let studio;
    if(!touch){
      photo.lastElementChild.textContent+=' · C';
      eyes.lastElementChild.textContent+=' · V';
    }
    pad.hidden=!touch;
    help.textContent=touch?'':'WASD · Идти     Мышь · Обзор';
    if(!touch){
      abort.textContent+=' · Esc';turn.textContent+=' · Пробел';path.textContent+=' · F';
      leave.textContent+=' · E';
    }
    function reset(){
      held.clear();look=stick=null;ax=ay=0;pad.firstChild.style.transform='';aligning=false;last=0;
    }
    function close(){
      if(closed)return;
      closed=true;studio?.dispose();puzzle?.();events.abort();cancelAnimationFrame(frame);audio.dispose();baths.dispose();view.dispose();
      renderer.dispose();renderer.forceContextLoss();root.close();root.remove();done(escaped);
    }
    function destination(){
      const turn=gallery.turn(p);
      if(turn)return atan2(turn.x-p.x,p.z-turn.z);
      if(where===map.exit)return atan2(cx(where)+dx[map.wall]*half-p.x,p.z-cz(where)-dz[map.wall]*half);
      const d=map.next[where],j=where+step[d];
      // Aim at the side exit without cutting through a chair or the planter.
      if((where===orbitRoom&&d===3||where===garden&&d===1)&&
         (p.x-cx(where))*dx[d]<1&&p.z>=cz(where)-.3)
        return atan2(cx(where)+dx[d]*(half-.4)-p.x,p.z-cz(where));
      // A diagonal to the next room can cut straight through a desk.
      // Return to the clear centre line first, as drawn by the floor guide.
      if(abs(d%2?p.z-cz(where):p.x-cx(where))>.3)
        return atan2(cx(where)-p.x,p.z-cz(where));
      return atan2(cx(j)-p.x,p.z-cz(j));
    }
    function update(){
      const exit=where===map.exit;
      root.dataset.zone=gallery.depthZone(p)?'water':'office';
      root.dataset.phase=exit?'exit':'walk';
      path.setAttribute('aria-pressed',String(show));
      path.textContent=(show?'Скрыть путь':'Показать путь')+(touch?'':' · F');
      leave.hidden=!exit;path.hidden=exit;turn.hidden=guide.hidden=!show||exit;
      view.thread(where,show,p);
    }
    function toggle(){
      if(escaped||chapter||where===map.exit)return;
      if(lost)cancelSearch();
      toBooth=false;show=!show;update();
      if(!show)aligning=false;
    }
    function orient(){
      if(!show||where===map.exit||escaped)return;
      if(reduce){yaw=destination();pitch=0}
      else aligning=true;
    }
    const nearPlot=()=>!lost&&where===plotRoom&&p.z<cz(plotRoom)+1.96;
    let plotHint=false,loadingPlot=false;
    async function openPlotter(){
      if(loadingPlot)return;
      if(!window.iskraPlotter){
        loadingPlot=true;
        try{await window.iskraFloors.load(window.iskraFloorFiles.plotter)}
        catch{
          if(!closed&&!chapter&&nearPlot()){
            tip.textContent='Не удалось открыть плоттер. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+4;
          }
          return;
        }finally{loadingPlot=false}
      }
      if(closed||chapter||escaped||!nearPlot())return;
      chapter=true;reset();cancelAnimationFrame(frame);
      studio=window.iskraPlotter({root,touch,mail,printed:view.printed,resize:drawFrame,
        finish(){
          view.publish();
          let saved=false;
          try{
            if(localStorage.getItem(plotKey)!=='1')localStorage.setItem(plotKey,'1');
            saved=true;
          }catch{}
          tip.textContent=saved?'Открытка останется на плоттере.':'Открытка на плоттере до выхода из T-Space.';
          tip.hidden=false;hintUntil=age+5;
          return saved;
        },
        done(){
          studio.dispose();studio=null;chapter=false;reset();fit();update();
          root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
        }
      });
    }
    const nearCradle=()=>!lost&&where===balanceRoom&&p.z<cz(balanceRoom)+1.96;
    let balanceHint=false;
    function playCradle(){
      chapter=true;reset();cancelAnimationFrame(frame);
      root.dataset.phase='cradle';
      const kit=view.cradle,ui=document.createElement('section');
      ui.className='lCradle';
      ui.innerHTML=`<div><b>БАЛАНС</b><button>В офис</button></div>
        <div><p></p><button aria-label="Один шар">1</button><button aria-label="Два шара">2</button>
        <button aria-label="Три шара">3</button><button class="lRelease"></button></div>`;
      root.append(ui);
      const [quit,one,two,three,release]=ui.querySelectorAll('button');
      const label=ui.querySelector('p'),choices=[one,two,three];
      let n=kit.count,running=false,hits=0,elapsed=0,raf,prev=0,saved=true;
      function render(){
        // Frame the whole arc above the controls even on a short screen.
        const {x,y,z}=kit.stage.position;
        const span=max(1.55/camera.aspect,.98,1.37/(2-216/max(240,root.clientHeight)));
        camera.position.set(x,y+.94,z+2.45);
        camera.lookAt(x,y+.64-span*.096,z);
        camera.fov=2*atan2(span,2.43)*180/PI;
        camera.updateProjectionMatrix();
        renderer.render(kit.stage,camera);
      }
      function status(){
        const count=n===1?'1 шар':n+' шара';
        label.textContent=hits?'Передач · '+hits+(running?'':' · Шары остановились'):
          running?count+' в движении':'Сколько шаров отвести?';
        if(!saved)label.textContent+=' · Без сохранения';
        release.textContent=running?'Поймать':hits?'Ещё раз':'Отпустить';
      }
      function tick(now){
        if(document.hidden){prev=0;return}
        if(prev)elapsed+=min((now-prev)*.001,.25);
        prev=now;
        const swing=pendulum(elapsed,reduce?4:18);
        if(swing.done)running=false;
        if(hits!==swing.hits){hits=swing.hits;status()}
        kit.pose(swing.angle,n);render();
        if(running)raf=requestAnimationFrame(tick);
      }
      function lift(value){
        cancelAnimationFrame(raf);running=false;hits=0;n=value;
        choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i+1===n)));
        kit.pose(-.88,n);status();render();
      }
      function drop(){
        if(running){lift(n);return}
        kit.count=n;
        try{localStorage.setItem(kit.key,String(n));saved=true}catch{saved=false}
        running=true;elapsed=hits=prev=0;status();raf=requestAnimationFrame(tick);
      }
      function dispose(){
        cancelAnimationFrame(raf);kit.pose(-.88,kit.count);ui.remove();
      }
      function back(){
        dispose();studio=null;chapter=false;reset();fit();update();
        root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
      }
      choices.forEach((button,i)=>button.onclick=()=>lift(i+1));
      release.onclick=drop;quit.onclick=back;
      studio={dispose,back,resize(){
        cancelAnimationFrame(raf);prev=0;render();
        if(running)raf=requestAnimationFrame(tick);
      },key(e){
        if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
        e.stopImmediatePropagation();
        const enter=e.code==='Enter'||e.code==='NumpadEnter';
        if(enter&&e.target.tagName==='BUTTON'){if(e.repeat)e.preventDefault();return}
        e.preventDefault();if(e.repeat)return;
        if(e.code==='Escape'||e.code==='KeyE')back();
        else if(enter||e.code==='Space')drop();
        else if(/^(Digit|Numpad)[123]$/.test(e.code))lift(Number(e.code.at(-1)));
      }};
      if(!touch){quit.textContent+=' · Esc';release.title='Пробел'}
      root.focus({preventScroll:true});lift(n);
    }
    const orbitKey='iskra.liminal.orbit.1';
    const inOrbit=()=>!lost&&where===orbitRoom&&p.z<cz(orbitRoom)+1.96;
    let projector=false,orbitHint=false;
    try{projector=localStorage.getItem(orbitKey)==='on'}catch{}
    view.planetarium(projector);
    function project(){
      projector=!projector;
      view.planetarium(projector);
      if(projector){
        reset();yaw=atan2(cx(orbitRoom)-p.x,p.z-cz(orbitRoom)+1.51);pitch=.12;
      }
      let note=projector?'Сатурн и Титан · Переговорная «Орбита».':'Проектор выключен.';
      try{localStorage.setItem(orbitKey,projector?'on':'off')}catch{note+=' До выхода с этажа.'}
      hintUntil=age+5;tip.textContent=note;tip.hidden=false;
      audio.chime(projector?2:0);
    }
    const clock=map.office(start-N).find(o=>o.kind==='clock');
    const toClock=()=>atan2(clock.x-p.x,p.z-clock.z+.14);
    const atClock=()=>hypot(p.x-clock.x,p.z-clock.z)<2.56;
    const stars=[start,start-2,start+2].map(i=>map.office(i).find(f=>f.star));
    const screen=map.office(start).find(f=>f.panorama);
    const atScreen=()=>p.x<-.42&&hypot(p.x-screen.x,p.z-screen.z)<2.38;
    const cityKey='iskra.liminal.moscow.1';
    let best=0,puzzle;
    try{
      const n=Number(localStorage.getItem(cityKey));
      if(Number.isSafeInteger(n)&&n>=4)best=n;
    }catch{}
    async function panorama(){
      if(!window.iskraPanorama)await window.iskraFloors.load(window.iskraFloorFiles.panorama);
      return window.iskraPanorama;
    }
    if(best)panorama().then(game=>{if(!closed)view.city(game.picture())}).catch(()=>{});
    async function playCity(){
      chapter=true;reset();cancelAnimationFrame(frame);leave.hidden=true;
      tip.hidden=false;tip.textContent='Включаем монитор…';
      function resume(won,message){
        if(closed)return;
        puzzle=null;chapter=false;reset();fit();
        tip.textContent=message||(won?'Москва на всех спящих экранах!':'Найди освещённую дверь.');
        tip.hidden=false;hintUntil=age+5;
        root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
      }
      try{
        const game=await panorama();
        if(closed)return;
        puzzle=game.open({touch,best,done:resume,chime:audio.chime,win(moves,image){
          best=best?min(best,moves):moves;
          try{localStorage.setItem(cityKey,String(best))}catch{}
          view.city(image);
        }});
      }catch(e){console.warn('Панорама',e);resume(false,'Нет сигнала. Попробуй ещё раз.')}
    }
    const watched=map.office(start-N).find(f=>f.kind==='desk'&&f.x>0&&f.z>-size);
    const atWatch=()=>p.x>.12&&p.z< -2.65&&hypot(p.x-watched.x,p.z-watched.z)<2.54;
    async function inspect(){
      chapter=true;reset();cancelAnimationFrame(frame);
      leave.hidden=true;tip.hidden=false;tip.textContent='Камера 17 · Подключаемся…';
      let best=bestScore();
      function done(message){
        if(closed)return;
        studio?.dispose();studio=null;chapter=false;reset();fit();
        view.build(where,litMask());update();mirrorAt=-1;
        tip.textContent=typeof message==='string'?message:best===3?'Кубок на столе. Найди освещённую дверь.':'Найди освещённую дверь.';
        tip.hidden=false;hintUntil=age+4;
        root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
      }
      try{
        if(!window.iskraSpot)await window.iskraFloors.load(window.iskraFloorFiles.spot);
        if(closed)return;
        view.thread(where,false,p);
        studio=window.iskraSpot({root,touch,reduce,best,done,chime:audio.chime,
          draw(objects,angle){
            view.observe(watched,objects,angle,best===3);
            drawFrame();
          },
          win(score){
            best=sessionScore=max(score,bestScore());
            try{localStorage.setItem(scoreKey,String(best))}catch{}
            return best;
          }
        });
      }catch(e){
        console.warn('Камера 17',e);
        q('.spot')?.remove();delete root.dataset.spot;
        done('Нет сигнала. Попробуй ещё раз.');
      }
    }
    async function takePhoto(){
      if(escaped||chapter||photo.disabled)return;
      photo.disabled=true;
      let paused=false;
      try{
        if(!window.iskraSnapshot)await window.iskraFloors.load(window.iskraFloorFiles.snapshot);
        if(closed||chapter||escaped)return;
        paused=chapter=true;reset();cancelAnimationFrame(frame);
        view.thread(where,false,p);
        studio=window.iskraSnapshot({root,canvas,touch,yaw,water:gallery.depthZone(p),
          draw(angle,tilt,portrait){
            view.photograph(p,angle,tilt,portrait);
            mirrorAt=-1;drawFrame();
          },
          snap:()=>audio.chime(1),
          done(){
            studio.dispose();studio=null;
            chapter=false;reset();fit();update();
            root.focus({preventScroll:true});
            frame=requestAnimationFrame(loop);
          }
        });
      }catch(e){
        if(closed||escaped||chapter&&!paused)return;
        if(paused){chapter=false;reset();fit();update();frame=requestAnimationFrame(loop)}
        tip.textContent='Камера недоступна. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+4;
      }finally{photo.disabled=false}
    }
    const lightKey='iskra.liminal.lights.1';
    // Low three bits are the discovered stations. Only a completed row can be switched off.
    function savedLights(){
      try{
        const stored=localStorage.getItem(lightKey);
        return /^(?:[0-7]|15)$/.test(stored)?Number(stored):0;
      }catch{return null}
    }
    let lights=savedLights()||0,hintUntil=7;
    const litMask=()=>lights===15?0:lights;
    // The cross aisle and each bay's centre line are always clear, even
    // where a glass partition closes one of the side entrances.
    const passKey='iskra.liminal.pass.1',search=q('.lSearch'),meter=q('.lMeter');
    const range=q('.lMeter b'),bearing=q('.lMeter span');
    const suffix=touch?'':' · R';
    let earned=false,lost=null,signal=-1,atTurn=false;
    try{earned=localStorage.getItem(passKey)==='17'}catch{}
    if(earned)view.wearPass();
    function offer(){
      search.textContent=(lost?'Отменить':earned?'Искать снова':'Найти пропуск')+suffix;
    }
    offer();
    const entrance=()=>abs(p.x)<2.7&&abs(p.z)<2.7;
    const inReach=()=>lost&&hypot(p.x-lost.x,p.z-lost.z)<1.65;
    function cancelSearch(){
      lost=null;meter.hidden=true;
      if(earned)view.wearPass();else view.hidePass();
      offer();
    }
    function findPass(){
      const first=!earned;
      earned=true;cancelSearch();
      let message=first?'Пропуск найден! Теперь он на Искре.':'Пропуск снова на Искре!';
      try{localStorage.setItem(passKey,'17')}catch{message+=' До выхода с этажа.'}
      tip.textContent=message;tip.hidden=false;hintUntil=age+6;
      leave.hidden=true;audio.chime(2);
    }
    function startSearch(){
      if(chapter||escaped||show)return;
      if(lost){cancelSearch();return}
      if(!entrance())return;
      const side=Math.random()<.5?-1:1;
      lost={x:side*size*(3+floor(Math.random()*3)),z:-size*(1+floor(Math.random()*2))};
      signal=-1;meter.hidden=false;tip.hidden=true;hintUntil=age;
      offer();scan();audio.chime(0);
    }
    function scan(){
      const dx=lost.x-p.x,dz=lost.z-p.z,d=hypot(dx,dz),n=round(d*10);
      const turn=abs(dx)<.44&&abs(p.z)<1.2;
      if(n!==signal||turn!==atTurn){
        atTurn=turn;
        range.textContent='Пропуск · '+(n/10).toFixed(1).replace('.',',')+' м';
        meter.style.setProperty('--near',clamp(300/(3+d),5,100)+'%');
        const hint=d<1.65?'Забери бейдж':turn?'Здесь проход вглубь':
          signal<0||entrance()?(lost.x<0?'Слева от лифта':'Справа от лифта'):
          (n<signal?'Теплее':'Холоднее');
        if(bearing.textContent!==hint)bearing.textContent=hint;
        if((signal>60&&n<=60)||(signal>=17&&n<17))audio.chime(1);
        signal=n;
      }
      view.lostPass(lost,yaw,reduce?0:age);
    }
    const collected=()=>Number(!!(lights&1))+Number(!!(lights&2))+Number(!!(lights&4));
    function station(){
      if(abs(p.x)>12||abs(p.z)>4.2)return;
      for(const f of stars){
        if((lights&7)!==7&&(lights&f.star))continue;
        if(hypot(p.x-f.x,p.z-f.z)<2.38)return f;
      }
    }
    function clue(){
      const next=stars.find(f=>!(lights&f.star));
      if(!next)return 'Гирлянда 17 · 3/3. Управляй огнями у любой звезды.';
      const side=next.x>0?'справа':'слева';
      return 'Гирлянда 17 · '+collected()+'/3. Звезда '+side+' от лифта.';
    }
    function switchStar(f){
      // Another tab may already have found a different star. Collecting
      // merges discoveries, only an explicit switch changes a completed row.
      const complete=(lights&7)===7,stored=savedLights();
      lights=complete?lights^8:lights|f.star|(stored||0);
      if(stored!==null)try{localStorage.setItem(lightKey,String(lights))}catch{}
      view.build(where,litMask());
      audio.chime(litMask()?collected()-1:0);
      tip.hidden=false;hintUntil=age+6;
      tip.textContent=complete?(litMask()?'Гирлянда включена':'Гирлянда выключена'):
        lights===15?'Гирлянда 17 · 3/3. Огни выключены.':lights===7?'Гирлянда 17 · 3/3. Весь зал сияет!':clue();
      leave.hidden=true;
    }
    const booths=[hall,farOffice].map(i=>map.office(i).find(f=>f.line));
    const pinkBooth=map.office(hall).find(f=>f.aurora),sky=skyRecord()||{best:0,on:false};
    let hinted=false,loadingSky=false,skySaved=true;
    view.lighting(sky.on);
    const atPink=()=>!lost&&p.x>.12&&p.x<half&&abs(p.z-pinkBooth.z)<2.28&&hypot(p.x-pinkBooth.x,p.z-pinkBooth.z)<2.78;
    async function circuit(){
      // Keep walking and Esc available while the optional script downloads.
      if(loadingSky)return;
      if(!window.iskraAurora){
        loadingSky=true;
        tip.hidden=false;tip.textContent='Включаем пульт…';hintUntil=age+5;
        try{await window.iskraFloors.load(window.iskraFloorFiles.aurora)}
        catch{
          if(!closed&&!chapter&&atPink()){
            tip.textContent='Пульт не отвечает. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+5;
          }
          return;
        }finally{loadingSky=false}
      }
      if(closed||chapter||escaped||!atPink())return;
      chapter=true;reset();cancelAnimationFrame(frame);
      view.thread(where,false,p);
      function done(){
        studio.dispose();studio=null;chapter=false;reset();fit();
        view.build(where,litMask());update();
        tip.hidden=false;hintUntil=age+5;
        tip.textContent=sky.on?'Сияние включено. В розовой кабинке можно вернуть обычный свет.':'Найди освещённую дверь.';
        root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
      }
      studio=window.iskraAurora({root,touch,sky,stored:skySaved,done,chime:audio.chime,
        preview(){
          view.showRows(sky.on,litMask());drawFrame();
        },
        save(){
          // Keep a better run from another tab. If reading failed,
          // leave the stored score untouched and still light this floor.
          const other=skyRecord();
          skySaved=false;
          if(other){
            if(other.best)sky.best=min(other.best,sky.best);
            try{localStorage.setItem(skyKey,JSON.stringify(sky));skySaved=true}catch{}
          }
          return skySaved;
        }
      });
    }
    const panel=q('.lLine'),call=q('.lCall'),hang=q('.lHang');
    let toBooth=false;
    function boothAt(){
      if(lost||p.x>.62||p.x< -half||gallery.depthZone(p))return;
      const booth=p.z<gallery.far?booths[1]:booths[0];
      if(booth&&abs(p.z-booth.z)<2.28&&hypot(p.x-booth.x,p.z-booth.z)<2.78)return booth;
    }
    function phone(booth){
      const far=booth===booths[1];
      let connected=false;
      try{connected=localStorage.getItem(lineKey)==='17'}catch{}
      const terminal=view.terminalView(booth);
      chapter=true;reset();cancelAnimationFrame(frame);
      view.thread(where,false,p);root.dataset.line=far?'office':'hall';
      panel.hidden=false;panel.querySelector('span').textContent=far?'Дальний офис':'Холл';
      function redraw(){
        terminal.aim();
        renderer.render(scene,camera);
      }
      function display(){
        const active=connected||lineInMemory;
        const text=active?'Кабинки соединены. Можно перейти в '+(far?'холл':'дальний офис')+' мимо воды.':
          far?'Ты за галереей. Подключи вторую кабинку, чтобы открыть короткий путь в обе стороны.':
          'Пройди через воду и подключи зелёную кабинку слева в дальнем офисе. Тогда сюда можно будет вернуться сразу.';
        panel.querySelector('p').textContent=text+(active&&!connected?' Связь до перезагрузки.':'');
        call.textContent=(active?far?'В холл':'В дальний офис':far?'Подключить':'Показать путь')+(touch?'':' · E');
        terminal.paint(far,active);redraw();
      }
      function dispose(){
        terminal.dispose();call.onclick=hang.onclick=null;
        delete root.dataset.line;panel.hidden=true;
      }
      function back(message){
        dispose();studio=null;chapter=false;reset();fit();place();update();
        if(message){
          tip.textContent=message;tip.hidden=false;hintUntil=age+6;
        }
        root.focus({preventScroll:true});
        frame=requestAnimationFrame(loop);
      }
      function answer(){
        if(!connected&&!lineInMemory){
          if(!far){
            toBooth=show=true;
            back('Держись стрелки. Сразу за водой слева — вторая кабинка.');
            return;
          }
          try{localStorage.setItem(lineKey,'17');connected=true}catch{lineInMemory=true}
          display();audio.chime(2);return;
        }
        // Only move to a guaranteed clear aisle, never a saved world
        // position. Every new visit generates a different maze.
        p.x=0;p.z=far?booths[0].z+.65:cz(farOffice);
        yaw=far?PI:map.next[farOffice]*PI/2;pitch=pace=0;
        if(far)show=false;
        audio.chime(1);
        back(far?'Холл. Лифт прямо по коридору.':'Дальний офис. Кабинка вернёт тебя в холл.');
      }
      call.onclick=answer;hang.onclick=()=>back();
      studio={back:()=>back(),dispose,resize:redraw,key(e){
        if(e.code==='Tab'||e.altKey||e.ctrlKey||e.metaKey)return;
        e.stopImmediatePropagation();e.preventDefault();
        if(e.repeat)return;
        if(e.code==='Escape')back();
        else if(e.code==='KeyE')answer();
        else if(['Space','Enter','NumpadEnter'].includes(e.code)){
          if(document.activeElement===hang)back();else answer();
        }
      }};
      display();call.focus({preventScroll:true});audio.chime(0);
    }
    async function readClock(){
      chapter=true;reset();audio.hide();cancelAnimationFrame(frame);
      leave.hidden=true;tip.hidden=false;tip.textContent='Подключение к ночной смене…';
      function resume(won,privateLine,error){
        if(closed)return;
        if(won){
          returned=true;view.midnight();window.iskraMilestone?.('aftertime');
          yaw=toClock();pitch=-.095;
        }
        chapter=false;reset();fit();
        if(!document.hidden)audio.show();
        tip.hidden=false;
        tip.textContent=error?'Связь прервалась. Попробуй ещё раз.':!won?'Найди освещённую дверь.':
          privateLine?'«Спасибо, что остался на линии». Теперь на часах полночь.':'«Слышно на всех этажах!» Теперь на часах полночь.';
        age=0;hintUntil=6;mirrorAt=-1;
        frame=requestAnimationFrame(loop);
      }
      try{
        await window.iskraFloors.load(window.iskraFloorFiles.aftertime);
        if(closed)return;
        window.iskraAftertime.open({shared:renderer,sound,reduce,done:resume});
      }catch(e){console.warn('23:59',e);resume(false,false,true)}
    }
    const atSign=()=>!lost&&abs(p.x+size)<1.39&&p.z> -1.8&&p.z<1.8&&!atScreen();
    let loadingSign=false;
    async function editSign(){
      if(loadingSign)return;
      if(!window.iskraMosaic){
        loadingSign=true;
        try{await window.iskraFloors.load(window.iskraFloorFiles.mosaic)}
        catch{
          if(!closed&&!chapter){
            tip.textContent='Нет связи с экраном. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+5;
          }
          return;
        }finally{loadingSign=false}
      }
      if(closed||chapter||escaped||!atSign())return;
      chapter=true;reset();cancelAnimationFrame(frame);
      view.thread(where,false,p);
      studio=window.iskraMosaic({root,touch,inks,pixels:view.design||sample,
        preview(data){view.showSign(data,litMask());drawFrame()},
        save(data){
          try{
            if(data)localStorage.setItem(mosaicKey,data);
            else localStorage.removeItem(mosaicKey);
            return true;
          }catch{return false}
        },
        done(){
          studio.dispose();studio=null;chapter=false;reset();fit();update();
          root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
        }
      });
    }
    const desks=[start+1,start+1-N].flatMap(i=>map.office(i).filter(f=>f.santa!==undefined))
      .sort((a,b)=>a.santa-b.santa);
    function giftDesk(){
      if(lost||p.x<size-.88||p.x>size+1)return;
      return desks.find(d=>abs(p.z-d.z-1.57)<=size/4);
    }
    const atRunway=()=>!lost&&where===start+3&&abs(p.x-runway)<1.96;
    const atReceiver=()=>!lost&&where===start-3&&abs(p.x+runway)<1.96;
    let loadingCast=false,castHint=false;
    async function connect(){
      if(loadingCast)return;
      if(!window.iskraTelecast){
        loadingCast=true;
        try{await window.iskraFloors.load(window.iskraFloorFiles.telecast)}
        catch{
          if(!closed&&!chapter&&atReceiver()){
            tip.textContent='Не удалось открыть телемост. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+4;
          }
          return;
        }finally{loadingCast=false}
      }
      if(closed||chapter||escaped||!atReceiver())return;
      chapter=true;reset();cancelAnimationFrame(frame);
      studio=window.iskraTelecast({root,touch,reduce,neva,best:view.bridgeBest,resize:drawFrame,
        finish(moves){
          const prior=bridgeBest(),best=min(prior||Infinity,view.bridgeBest||Infinity,moves);
          view.tune(best);
          tip.textContent='Петербург на связи! Вид на Неву останется на экране.';
          tip.hidden=false;hintUntil=age+5;
          let saved=false;
          if(prior!==null)try{
            if(prior!==best)localStorage.setItem(bridgeKey,String(best));
            saved=true;
          }catch{}
          return {best,saved};
        },
        done(){
          studio.dispose();studio=null;chapter=false;reset();fit();update();
          root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
        }
      });
    }
    let loadingGlider=false,flightHint=false;
    async function launchGlider(){
      if(loadingGlider)return;
      if(!window.iskraGlider){
        loadingGlider=true;
        try{await window.iskraFloors.load(window.iskraFloorFiles.glider)}
        catch{
          if(!closed&&!chapter&&atRunway()){
            tip.textContent='Не удалось запустить слалом. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+4;
          }
          return;
        }finally{loadingGlider=false}
      }
      if(closed||chapter||escaped||!atRunway())return;
      chapter=true;reset();cancelAnimationFrame(frame);view.thread(where,false,p);
      studio=window.iskraGlider({root,T,scene,camera,touch,reduce,best:view.flightBest,
        // Wrap the plane and all gates together. Keep the walker's coordinates
        // and the lift route intact, even beyond the repeating section.
        position(m){
          const pos={x:runway+m,z:0};
          repeatWing(pos);return pos.x;
        },
        draw(x,z){view.fly(x,z);renderer.render(scene,camera)},
        finish(score){
          const prior=flightRecord(),best=max(prior||0,view.flightBest,score);
          view.recordFlight(best);
          let saved=false;
          if(prior!==null)try{
            if(prior!==best)localStorage.setItem(flightKey,String(best));
            saved=true;
          }catch{}
          return {best,saved};
        },
        done(){
          studio.dispose();studio=null;chapter=false;reset();fit();
          view.build(where,litMask());update();
          root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
        }
      });
    }
    const inGarden=()=>!lost&&where===garden&&p.z<cz(garden)+1.96;
    let loadingGarden=false,gardenHint=false;
    async function water(){
      if(loadingGarden)return;
      if(!window.iskraSakura){
        loadingGarden=true;
        try{await window.iskraFloors.load(window.iskraFloorFiles.sakura)}
        catch{
          if(!closed&&!chapter){
            tip.textContent='Не удалось открыть оранжерею. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+5;
          }
          return;
        }finally{loadingGarden=false}
      }
      if(closed||chapter||escaped||!inGarden())return;
      chapter=true;reset();cancelAnimationFrame(frame);
      view.thread(where,false,p);
      studio=window.iskraSakura({root,touch,best:view.gardenBest,
        draw(score){view.gardenView(score);drawFrame()},
        win(moves){
          const stored=gardenBest(),best=min(moves,view.gardenBest||Infinity,stored||Infinity);
          let saved=false;
          if(stored!==null)try{
            if(stored!==best)localStorage.setItem(gardenKey,String(best));
            saved=true;
          }catch{}
          return {best,saved};
        },
        done(){
          studio.dispose();studio=null;chapter=false;reset();fit();update();
          root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
        }
      });
    }
    let loadingSanta=false,giftsSaved=true;
    async function openGift(desk){
      if(loadingSanta)return;
      if(!window.iskraSanta){
        loadingSanta=true;
        try{await window.iskraFloors.load(window.iskraFloorFiles.santa)}
        catch{
          if(!closed&&!chapter){
            tip.textContent='Не удалось открыть записку. Попробуй ещё раз.';tip.hidden=false;hintUntil=age+5;
          }
          return;
        }finally{loadingSanta=false}
      }
      if(closed||chapter||escaped||giftDesk()!==desk)return;
      chapter=true;reset();cancelAnimationFrame(frame);
      view.thread(where,false,p);
      let mask=view.gifts|savedGifts();
      studio=window.iskraSanta({root,touch,index:desk.santa,mask,saved:giftsSaved,
        draw(item){view.showGift(where,desk,item,mask);drawFrame()},
        give(){
          const stored=savedGifts();
          mask|=stored|(1<<desk.santa);
          giftsSaved=false;
          if(stored!==null)try{localStorage.setItem(santaKey,String(mask));giftsSaved=true}catch{}
          return {mask,saved:giftsSaved};
        },
        done(){
          studio.dispose();studio=null;chapter=false;reset();fit();
          view.showGift(where,null,null,mask);update();santaHint();
          root.focus({preventScroll:true});frame=requestAnimationFrame(loop);
        }
      });
    }
    function santaHint(){
      if(show)return;
      tip.textContent=view.gifts===7?'Тайный Санта · Все три подарка на местах!':
        view.gifts?'Тайный Санта · Ищи жёлтые экраны в этом проходе.':'Тайный Санта · Три записки в этом проходе. Подбери подарок каждому.';
      tip.hidden=false;hintUntil=age+5;
    }
    function exit(){
      if(escaped||chapter)return;
      if(lost){
        if(inReach())findPass();
        return;
      }
      if(atRunway())return launchGlider();
      if(atReceiver())return connect();
      if(nearPlot())return openPlotter();
      if(nearCradle())return playCradle();
      if(inGarden())return water();
      if(inOrbit())return project();
      if(atWatch())return inspect();
      if(atClock())return readClock();
      if(atScreen())return playCity();
      if(atSign())return editSign();
      const desk=giftDesk();
      if(desk)return openGift(desk);
      if(atPink())return circuit();
      const booth=boothAt();
      if(booth)return phone(booth);
      const star=station();
      if(star)return switchStar(star);
      if(gallery.landing(p)){
        // The stair at the far end of this doorway is on the ceiling.
        reset();p.x=7.21;p.z=-33.3;yaw=0;pitch=lookPitch(.47,first);place();
        audio.chime(1);baths.ripple(p);
        if(!reduce)root.style.setProperty('--fade',1);
        return;
      }
      if(where!==map.exit)return;
      escaped=true;root.dataset.phase='opening';leave.hidden=true;abort.hidden=true;
      reset();if(reduce)close();
    }
    function place(){
      const id=cell(p.x,p.z);
      if(where!==id){
        where=id;view.build(id,litMask());update();
        if(id===map.exit){
          // Do not turn a held strafe into a step back out of the doorway.
          reset();
          if(reduce){yaw=destination();pitch=0}
          else aligning=true;
        }
      }
    }
    function advance(dt){
      if(escaped){
        fade=min(1,fade+dt*1.35);root.style.setProperty('--fade',fade*fade);
        view.door.rotation.y=-map.wall*PI/2-1.42*fade*(2-fade);
        if(fade>=1)close();
        return;
      }
      age+=dt;
      if(root.style.getPropertyValue('--fade')){
        const alpha=Number(root.style.getPropertyValue('--fade'))-dt*1.52;
        if(alpha<=0)root.style.removeProperty('--fade');else root.style.setProperty('--fade',alpha);
      }
      const key=(a,b)=>Number(held.has(a)||held.has(b));
      const rotate=key('ArrowRight')-key('ArrowLeft');
      if(rotate){yaw+=2.1*rotate*dt;aligning=false}
      if(aligning){
        const diff=destination()-yaw,t=atan2(sin(diff),cos(diff));
        yaw+=clamp(t,-5*dt,5*dt);pitch*=exp(-10*dt);
        if(abs(t)<.005)aligning=false;
      }
      const forward=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+ay;
      const right=key('KeyD')-key('KeyA')+ax,v=speed*dt/max(1,hypot(forward,right));
      const oldX=p.x,oldZ=p.z,oldStep=floor(travel/1.49);
      if(forward||right)move(map,p,v*(forward*sin(yaw)+right*cos(yaw)),v*(right*sin(yaw)-forward*cos(yaw)));
      const d=hypot(oldX-p.x,oldZ-p.z);
      repeatWing(p);
      travel+=d;pace+=((d>.001?1:0)-pace)*(1-exp(-11*dt));
      baths.update(p,age,dt,audio);
      const dry=clamp(max(p.z-gallery.near,gallery.far-p.z,abs(p.x)-gallery.span)/6,0,1);
      scene.background.lerp(haze,dry);
      scene.fog.color.copy(scene.background);
      if(floor(travel/1.49)>oldStep){
        audio.foot();
        if(baths.depth(p)>0&&!gallery.steps(p.x,p.z))baths.ripple(p);
      }
      place();
      view.follow(p,yaw,pitch,age,pace,baths.depth(p),skin,dt,reduce,first);
      if(lost&&!lobby(where))cancelSearch();
      if(lost)scan();
      const hideSearch=show||!lost&&!entrance();
      if(search.hidden!==hideSearch)search.hidden=hideSearch;
      const landing=gallery.landing(p);
      const found=inReach(),watch=!lost&&atWatch(),monitor=!lost&&!watch&&atClock(),city=!lost&&!monitor&&atScreen();
      const star=!lost&&!monitor&&!city&&station();
      const pink=atPink(),booth=pink?pinkBooth:boothAt();
      const orbit=inOrbit(),inside=inGarden(),runwayHere=atRunway();
      const cast=atReceiver(),balance=nearCradle(),plot=nearPlot();
      if(plot!==root.hasAttribute('data-plot'))root.toggleAttribute('data-plot',plot);
      if(!plotHint&&!lost&&!show&&p.x< -18.4&&p.x> -22.8&&abs(p.z)<2){
        plotHint=true;tip.hidden=false;hintUntil=age+6;
        tip.textContent='Плоттер · Напечатай открытку в четвёртом проходе слева.';
      }
      if(balance!==root.hasAttribute('data-balance'))root.toggleAttribute('data-balance',balance);
      if(!balanceHint&&!lost&&!show&&p.x>18.4&&p.x<22.8&&abs(p.z)<2){
        balanceHint=true;tip.hidden=false;hintUntil=age+6;
        tip.textContent='«Баланс» · Маятник Ньютона за стеклом в четвёртом проходе справа.';
      }
      if(cast!==root.hasAttribute('data-receiver'))root.toggleAttribute('data-receiver',cast);
      if(!castHint&&!lost&&!show&&p.x< -11.8&&p.x> -18&&abs(p.z)<2){
        castHint=true;tip.hidden=false;hintUntil=age+6;
        tip.textContent=view.bridgeBest?'Телемост · Петербург на связи! Можно настроить сигнал ещё раз.':
          'Телемост · Поймай сигнал из Петербурга в третьем проходе слева от лифта.';
      }
      if(runwayHere!==root.hasAttribute('data-runway'))root.toggleAttribute('data-runway',runwayHere);
      if(!flightHint&&!lost&&!show&&p.x>11.8&&p.x<18&&abs(p.z)<2){
        flightHint=true;tip.hidden=false;hintUntil=age+6;
        tip.textContent='Слалом 17 · Запусти бумажный самолётик у третьего прохода справа от лифта.';
      }
      const sign=atSign();
      const desk=giftDesk();
      if(!!desk!==root.hasAttribute('data-present')){
        root.toggleAttribute('data-present',!!desk);
        if(desk)santaHint();
      }
      if(sign!==root.hasAttribute('data-sign')){
        root.toggleAttribute('data-sign',sign);
        if(sign&&!show){
          tip.textContent='Нарисуй заставку для мониторов T-Space.';
          tip.hidden=false;hintUntil=age+5;
        }
      }
      if(orbit!==root.hasAttribute('data-orbit'))root.toggleAttribute('data-orbit',orbit);
      if(inside!==root.hasAttribute('data-garden'))root.toggleAttribute('data-garden',inside);
      if(!gardenHint&&!lost&&!show&&p.x< -size-1&&p.x> -11.5&&abs(p.z)<2){
        gardenHint=true;tip.hidden=false;hintUntil=age+6;
        tip.textContent='«Сакура» · Оранжерея во втором проходе слева от лифта.';
      }
      if(!orbitHint&&!lost&&!show&&p.x>size+1&&p.x<11.5&&abs(p.z)<2){
        orbitHint=true;tip.hidden=false;hintUntil=age+6;
        tip.textContent='«Орбита» · Планетарий во втором проходе справа от лифта.';
      }
      if(booth&&!show&&!hinted&&!loadingSky&&abs(p.z-pinkBooth.z)<2.28){
        hinted=true;tip.hidden=false;hintUntil=age+5;
        tip.textContent='Слева «Линия 17». Шагни вправо к розовой кабинке, чтобы '+(sky.best?'настроить':'включить')+' северное сияние.';
      }
      if(toBooth&&booth===booths[1]){
        toBooth=show=aligning=false;update();
        tip.textContent='Ты у второй кабинки. Открой «Линию 17», чтобы подключить её.';
        tip.hidden=false;hintUntil=age+6;
      }
      const hideAction=!plot&&!balance&&!cast&&!runwayHere&&!desk&&!sign&&!orbit&&!inside&&!found&&!landing&&!monitor&&!star&&!city&&!watch&&!booth&&where!==map.exit;
      if(leave.hidden!==hideAction)leave.hidden=hideAction;
      if(!leave.hidden){
        const target=found?lost:watch?watched:city?screen:booth||star;
        const left=sin((target?atan2(target.x-p.x,p.z-target.z):toClock())-yaw);
        const arrow=(!monitor&&!target)||abs(left)<.45?'':left<0?'← ':'→ ';
        const action=plot?'Плоттер':balance?'Маятник':cast?'Телемост':runwayHere?'Слалом 17':inside?(view.gardenBest?'Сакура · Ещё раз':'Полить сакуру'):
          orbit?(projector?'Погасить':'Планетарий'):found?'Забрать пропуск':watch?'Что изменилось?':monitor?(returned?'Повторить · 23:59':'Монитор · 23:59'):
          city?'Окно в Москву':sign?'Заставка':desk?'Санта · '+['Маша','Никита','Павел'][desk.santa]:pink?'Северное сияние':booth?'Линия 17':
          star?(lights===7?'Выключить огни':lights===15?'Включить огни':'Зажечь ★ · '+collected()+'/3'):
          landing?'Шагнуть в свет':'Выйти';
        const label=arrow+action+(touch?'':' · E');
        if(leave.textContent!==label)leave.textContent=label;
      }
      if(show&&where!==map.exit){
        if(gallery.depthZone(p))view.thread(where,true,p);
        pointer.style.transform='rotate('+(destination()-yaw)+'rad)';
        const j=where+step[map.next[where]];
        const meters=round(hypot(p.x-cx(j),p.z-cz(j))+map.distance[j]*size);
        const label=toBooth?'Линия 17 · '+round(hypot(p.x,p.z-cz(farOffice)))+' м':
          lobby(where)&&abs(p.x)>gallery.span?'В холл':meters+' м';
        if(length.textContent!==label)length.textContent=label;
      }
      if(where===map.exit){
        if(tip.hidden)tip.hidden=false;
        if(tip.textContent!=='Нашлась дверь!')tip.textContent='Нашлась дверь!';
      }else if(age>hintUntil&&!tip.hidden)tip.hidden=true;
      const hideHelp=age>8||show;
      if(help.hidden!==hideHelp)help.hidden=hideHelp;
    }
    let mirrorAt=-1,mirrorYaw=0,mirrorPitch=0;
    function drawFrame(){
      // Only a sliver of water is visible from deep in the office. Reuse
      // its reflection between updates, unless the player turns the camera.
      const far=max(p.z-gallery.near,gallery.far-p.z)>7;
      if(!baths.inFrame(view.clip))mirrorAt=-1;
      else if(!far||age>=mirrorAt||abs(yaw-mirrorYaw)+abs(pitch-mirrorPitch)>.085){
        baths.render(renderer);
        mirrorAt=age+.18;mirrorYaw=yaw;mirrorPitch=pitch;
      }
      renderer.render(scene,camera);
    }
    function fit(){
      mirrorAt=-1;
      const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
      renderer.setPixelRatio(min(devicePixelRatio,eco?1:1.65,Math.sqrt((eco?850000:1760000)/(w*h))));
      renderer.setSize(w,h,false);baths.fit(w,h);camera.aspect=w/h;
      camera.fov=clamp(74+19*(1-camera.aspect),65,87);
      camera.updateProjectionMatrix();
    }
    function loop(now){
      const dt=last?min(.085,(now-last)/1000):0;last=now;
      if(!document.hidden)advance(dt);
      if(closed||chapter)return;
      drawFrame();
      frame=requestAnimationFrame(loop);
    }
    on(window,'keydown',e=>{
      if(studio){studio.key(e);return}
      if(chapter||e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();audio.unlock();
      if((e.code==='Enter'||e.code==='NumpadEnter')&&e.target.tagName==='BUTTON')return;
      e.preventDefault();
      if(e.repeat||escaped)return;
      if(e.code==='Escape')close();
      else if(e.code==='KeyF')toggle();
      else if(e.code==='KeyC')takePhoto();
      else if(e.code==='KeyV')changeView();
      else if(e.code==='KeyR')startSearch();
      else if(e.code==='Space')orient();
      else if(e.code==='KeyE'||e.code==='Enter'||e.code==='NumpadEnter')exit();
      else held.add(e.code);
    });
    on(window,'keyup',e=>{if(chapter)return;e.stopImmediatePropagation();held.delete(e.code)});
    on(window,'blur',e=>{if(e.target===window){reset();studio?.pause?.()}});
    on(document,'visibilitychange',()=>{
      if(chapter&&!studio)return;
      reset();
      if(document.hidden){audio.hide();studio?.pause?.()}
      else{audio.show();studio?.resize()}
    });
    on(window,'resize',()=>{
      if(!chapter||studio)fit();
      studio?.resize();
    });
    on(photo,'click',takePhoto);
    on(eyes,'click',changeView);
    on(root,'cancel',e=>{e.preventDefault();if(studio)studio.back();else close()});
    on(root,'pointerdown',audio.unlock);
    on(search,'click',startSearch);
    // Touch can lose its native click during or immediately after a stick
    // drag. Never apply a held tap to a different prompt after moving.
    let tap;
    on(root,'touchstart',e=>{
      const button=e.target.closest('button');
      if(button&&(!chapter||studio)&&!button.closest('.mPixels'))tap={button,id:e.changedTouches[0].identifier,label:button.textContent};
    });
    on(root,'touchcancel',()=>{tap=null});
    on(root,'touchend',e=>{
      if(!tap||chapter&&!studio||!e.cancelable)return;
      const touch=Array.from(e.changedTouches).find(t=>t.identifier===tap.id);
      if(!touch)return;
      const {button,label}=tap;tap=null;e.preventDefault();
      if(button.textContent===label&&button.contains(document.elementFromPoint(touch.clientX,touch.clientY))){
        button.click();
      }
    });
    on(abort,'click',close);on(path,'click',toggle);on(turn,'click',orient);on(leave,'click',exit);
    on(canvas,'pointerdown',e=>{
      if(chapter||look||escaped)return;
      canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY};aligning=false;
    });
    on(canvas,'pointermove',e=>{
      if(chapter||e.pointerId!==look?.id)return;
      yaw+=(e.clientX-look.x)*4.3/max(360,root.clientWidth);
      pitch=lookPitch(pitch-(e.clientY-look.y)*2.1/root.clientHeight,first);
      look.x=e.clientX;look.y=e.clientY;
    });
    on(canvas,'lostpointercapture',e=>{if(e.pointerId===look?.id)look=null});
    function slide(e){
      if(e.pointerId!==stick)return;
      const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      const d=max(38,hypot(x,y));
      ax=x/d;ay=-y/d;pad.firstChild.style.transform='translate('+38*ax+'px,'+-38*ay+'px)';
    }
    on(pad,'pointerdown',e=>{
      if(stick!==null||escaped)return;
      pad.setPointerCapture(e.pointerId);stick=e.pointerId;slide(e);
    });
    on(pad,'pointermove',slide);
    function releaseStick(e){
      if(e.pointerId===stick){stick=null;ax=ay=0;pad.firstChild.style.transform=''}
    }
    on(pad,'pointerup',releaseStick);on(pad,'pointercancel',releaseStick);
    on(pad,'lostpointercapture',releaseStick);
    on(canvas,'webglcontextlost',close);
    if(location.hash==='#poolrooms')tip.textContent='За водой снова офисы. Найди освещённую дверь.'
    else tip.textContent='Слева «Окно в Москву» и «Заставка», справа «Что изменилось?» '+clue();
    root.prepend(canvas);document.body.append(root);root.showModal();root.focus({preventScroll:true});
    fit();place();frame=requestAnimationFrame(loop);
  }
  return {open};
})();
