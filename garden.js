function gardenPost(T, table, group, mesh, cylinder) {
  const letter = group(table, -0.2, 0.102, 0.97),
    postbox = group(table);
  const gold = 0xd6a956,
    red = 0x871f28,
    ink = 0x381b20,
    cream = 0xffecc9;
  const cube = new T.BoxGeometry();
  const block = (o, c, x, y, z, w, h, d) => mesh(o, c, x, y, z, w, h, d, cube);
  letter.rotation.y = 0.2;
  letter.rotation.x = 0.13;
  letter.position.y = 0.121;
  block(letter, 0xc4a16f, 0, 0, 0, 0.71, 0.028, 0.448);
  block(letter, cream, 0, 0.018, 0, 0.7, 0.011, 0.44);
  for (const s of [-1, 1]) {
    block(
      letter,
      0xb2854c,
      0.17 * s,
      0.025,
      -0.075,
      0.445,
      0.004,
      0.006,
    ).rotation.y = s * 0.68;
    block(
      letter,
      0xd8bd92,
      0.17 * s,
      0.025,
      0.14,
      0.383,
      0.004,
      0.005,
    ).rotation.y = -s * 0.43;
  }
  mesh(letter, red, 0, 0.036, 0.058, 0.076, 0.014, 0.076, cylinder);
  mesh(
    letter,
    gold,
    0,
    0.052,
    0.058,
    0.034,
    0.034,
    0.034,
    new T.TorusGeometry(1, 0.09, 8, 40),
  ).rotation.x = -Math.PI / 2;
  postbox.position.set(2.32, -1.34, -0.12);
  postbox.rotation.y = -0.36;
  const band = (y, r, h, c) => mesh(postbox, c, 0, y, 0, r, h, r, cylinder);
  const profile = [
    [0, 0],
    [0.61, 0],
    [0.61, 0.12],
    [0.58, 0.17],
    [0.54, 0.19],
    [0.54, 0.33],
    [0.5, 0.39],
    [0.49, 2.33],
    [0.55, 2.36],
    [0.55, 2.42],
    [0.515, 2.46],
    [0.515, 2.63],
    [0.605, 2.65],
    [0.63, 2.72],
    [0.595, 2.76],
    [0.54, 2.78],
    [0.47, 2.89],
    [0.33, 2.98],
    [0.16, 3.035],
    [0, 3.05],
  ];
  const housing = mesh(
    postbox,
    0x991e20,
    0,
    0,
    0,
    1,
    1,
    1,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      72,
    ),
  );
  housing.material.roughness = 0.63;
  const enamel=new T.TextureLoader().load("fast/PaintedMetal010.jpg",map=>{
    map.wrapS=T.RepeatWrapping;map.repeat.set(1.9,1);
    housing.material.roughnessMap=map;housing.material.bumpMap=map;
    housing.material.bumpScale=.0018;housing.material.needsUpdate=true
  });
  housing.material.addEventListener("dispose",()=>enamel.dispose());
  housing.material.metalness = 0.24;
  band(0.11, 0.62, 0.2, ink);
  band(0.28, 0.55, 0.13, ink);
  for (let [y, r, h] of [
    [0.206, 0.593, 0.032],
    [0.366, 0.535, 0.03],
    [0.83, 0.497, 0.024],
    [2.39, 0.558, 0.026],
    [2.72, 0.638, 0.022],
    [3.045, 0.127, 0.057],
  ])
    band(y, r, h, gold);
  mesh(postbox, gold, 0, 3.15, 0, 0.085, 0.11, 0.085);
  for (let j = 0; j < 32; j++) {
    let u = (j * Math.PI) / 16;
    mesh(
      postbox,
      0x761a19,
      0.493 * Math.sin(u),
      0.592,
      0.493 * Math.cos(u),
      0.015,
      0.19,
      0.015,
      cylinder,
    );
  }
  block(postbox, red, 0, 1.58, 0.425, 0.68, 1.37, 0.158);
  for (let s of [-1, 1]) {
    block(postbox, gold, s * 0.31, 1.58, 0.511, 0.013, 1.31, 0.015);
    for (let y of [0.98, 2.18])
      mesh(postbox, gold, s * 0.27, y, 0.52, 0.019, 0.019, 0.012);
  }
  block(postbox, gold, 0, 2.024, 0.522, 0.583, 0.202, 0.032);
  block(postbox, 0x180e0c, 0, 2.024, 0.542, 0.52, 0.134, 0.02);
  block(postbox, red, 0, 2.16, 0.563, 0.76, 0.054, 0.27).rotation.x = 0.27;
  block(postbox, gold, 0, 1.563, 0.521, 0.555, 0.303, 0.028);
  band(1.06, 0.499, 0.017, ink);
  mesh(postbox, gold, 0, 1.18, 0.523, 0.083, 0.083, 0.028);
  block(postbox, ink, 0, 1.18, 0.553, 0.019, 0.058, 0.012);
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 256;
  let ctx = cv.getContext("2d");
  ctx.fillStyle = "#ffeaca";
  ctx.fillRect(0, 0, 512, 256);
  ctx.textAlign = "center";
  ctx.fillStyle = "#6f2324";
  ctx.font = "bold 96px serif";
  ctx.fillText("邮  政", 256, 125);
  ctx.font = "42px Georgia";
  ctx.fillText("P O S T   •   1 2 3 0", 256, 210);
  let tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  let sign = new T.Mesh(
    new T.PlaneGeometry(0.522, 0.265),
    new T.MeshBasicMaterial({ map: tex }),
  );
  sign.position.set(0, 1.563, 0.539);
  postbox.add(sign);
  const shade = new T.PlaneGeometry(2, 2);
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d"),
    fall = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fall.addColorStop(0, "#210e1cef");
  fall.addColorStop(0.55, "#210e1caa");
  fall.addColorStop(1, "#210e1c00");
  g.fillStyle = fall;
  g.fillRect(0, 0, 128, 128);
  for (const [x, z, r] of [
    [2.32, -0.12, 1.13],
    [0, 0, 2.35],
  ]) {
    const o = new T.Mesh(
      shade,
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
      }),
    );
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, -1.339, z);
    o.scale.setScalar(r);
    table.add(o);
  }
  return { letter, postbox };
}
function patisserie(T,cake,mesh,cylinder,group) {
 const tau=Math.PI*2, radius=.51, top=.536, half=Math.PI/6;
 const swatches=[
   ['奶油',['黑森林','#57202b'],['玫瑰','#e695a2'],['香草','#fff2d8'],['开心果','#b4c989']],
   ['蛋糕胚',['可可','#5c3227'],['红丝绒','#a12535'],['戚风','#edbf72'],['抹茶','#849145']],
   ['夹心',['草莓','#d32c43'],['芒果','#ffa61b'],['蓝莓','#513682'],['巧克力','#582115']],
   ['蜡烛',['酒红','#ac1d36'],['蜂蜜','#ecac58'],['象牙白','#ffedd3'],['海蓝','#557d9f']]
 ];
 let choice=[0,0,0,0], placed=[], cut=false;
 try{const d=JSON.parse(localStorage.getItem("birthday-bake-v1"));if(d?.choice?.length===4&&d.choice.every(i=>[0,1,2,3].includes(i)))choice=d.choice}catch{}
 const base=group(cake,0,0,0),slice=group(cake,0,0,0),dish=group(cake,1.015,0,.205);
 const skins=[],candles=[],flames=[],added=[];
 const V=T.Vector3;
 function torus(parent,r,y,thick,c){
  const m=mesh(parent,c,0,y,0,1,1,1,new T.TorusGeometry(r,thick,10,96));
  m.rotation.x=Math.PI/2;return m
 }
 for(const [parent,r] of [[cake,.618],[dish,.358]]){
  mesh(parent,0xfff4df,0,.032,0,r,.049,r,cylinder);
  torus(parent,r-.01,.057,.009,0xc49647);
  torus(parent,r-.042,.058,.003,0xb87e38)
 }
 function tex(size,paint){
   const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=4;return map
 }
 const cross=tex(512,()=>{}), icing=tex(512,(ctx,n)=>{
   ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n);
   for(let j=0;j<60;j++){ctx.strokeStyle='rgba(108,67,45,.19)';ctx.lineWidth=1+Math.random()*2;ctx.beginPath();ctx.moveTo(0,j*9);ctx.quadraticCurveTo(240,9*j+9,512,9*j);ctx.stroke()}
 });
 function paint(){
  const [f,b,m,c]=choice.map((v,i)=>swatches[i][v+1][1]);
  skins.forEach(o=>o.material.color.set(f));candles.forEach(o=>o.material.color.set(c));
  let seed=583;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ctx=cross.image.getContext('2d');ctx.fillStyle=f;ctx.fillRect(0,0,512,512);
  ctx.fillStyle='#ffedc8';ctx.fillRect(0,25,495,487);
  for(let i=0;i<3;i++){
    const y=30+i*179;
    ctx.fillStyle=b;ctx.fillRect(0,y,495,122);
    for(let j=0;j<3800;j++){
      ctx.fillStyle=j%3?'rgba(28,9,1,.28)':'rgba(255,237,188,.32)';
      ctx.beginPath();ctx.ellipse(random()*493,y+random()*120,random()*4.7,.5+random()*3.5,0,0,tau);ctx.fill()
    }
    if(i===2)break;
    ctx.fillStyle=m;ctx.fillRect(0,y+140,495,19);
    for(let x=5;x<479;x+=29){
     ctx.fillStyle=m;ctx.beginPath();ctx.roundRect(x,y+132+random()*6,24+random()*12,32,9);ctx.fill();
     ctx.fillStyle='#fff2';ctx.fillRect(x+5,y+140,14,6)
    }
  }
  cross.needsUpdate=true;
  saveCake()
 }
 function pipe(parent,pts,r,col){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.min(128,pts.length*3),r,7,false);
  return mesh(parent,col,0,0,0,1,1,1,g)
 }
 const creamGeo=new T.SphereGeometry(1,42,22);
 const pos=creamGeo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const u=(pos.getY(i)+1)/2,a=Math.atan2(pos.getZ(i),pos.getX(i))+2.35*u;
   const r=Math.pow(1-u,.8)*Math.min(1,Math.sqrt(u*7))*(1+.19*Math.cos(a*7-u*16));
   pos.setXYZ(i,r*Math.cos(a)+.32*u**4,1.6*u,r*Math.sin(a))
 }
 creamGeo.computeVertexNormals();
 function ornament(parent,k,x,y,z,s=1){
   const g=group(parent,x,y,z);g.scale.setScalar(s);
   if(k===0){
     const fruit=mesh(g,0x970d23,0,.052,0,.054,.052,.054);
     fruit.material.roughness=.19;
     pipe(g,[new V(0,.095,0),new V(.005,.14,0),new V(.04,.188,-.018)],.0027,0x655025);
     mesh(g,0xffb394,-.021,.08,.036,.008,.005,.006)
   }else if(k===1)mesh(g,0xffebc8,0,0,0,.074,.071,.074,creamGeo);
   else{
     const star=new T.Shape();
     for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.022:.05;star[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
     star.closePath();
     const m=mesh(g,0xffbe46,0,.008,0,1,1,1,new T.ExtrudeGeometry(star,{depth:.005,bevelSize:.002,bevelThickness:.003,bevelSegments:2}));
     m.rotation.x=-Math.PI/2;m.material.metalness=.38
   }
   return g
 }
 for(const [g,start,len] of [[base,half,tau-2*half],[slice,-half,half*2]]){
   const side=mesh(g,0xffffff,0,(.06+top)/2,0,1,1,1,new T.CylinderGeometry(radius,radius,top-.06,96,1,true,start,len));
   side.material.map=side.material.bumpMap=icing;side.material.bumpScale=.007;side.material.roughness=.65;skins.push(side);
   const cap=mesh(g,0xffffff,0,top,0,1,1,1,new T.CircleGeometry(radius,96,start-Math.PI/2,len));
   cap.rotation.x=-Math.PI/2;cap.material.roughness=.58;cap.material.map=cap.material.bumpMap=icing;cap.material.bumpScale=.002;skins.push(cap);
   for(const a of [start,start+len]){
    const face=mesh(g,0xffffff,Math.sin(a)*radius/2,(top+.06)/2,Math.cos(a)*radius/2,1,1,1,new T.PlaneGeometry(radius,top-.06));
    face.rotation.y=a-Math.PI/2;face.material.map=cross;face.material.side=T.DoubleSide;face.castShadow=false
   }
   for(const [y,r] of [[top-.005,.01],[.079,.014]]){
     skins.push(pipe(g,Array.from({length:85},(_,j)=>new V(.504*Math.sin(start+j*len/84),y,.504*Math.cos(start+j*len/84))),r,0xffffff))
   }
   for(let i=0;i<9;i++){
     let r=.06+.038*i;
     skins.push(pipe(g,Array.from({length:65},(_,j)=>new V(r*Math.sin(start+j*len/64),top-.003,r*Math.cos(start+j*len/64))),.0045,0xffffff))
   }
 }
 for(let i=0;i<24;i++){
   const a=tau*(i+.5)/24,g=Math.cos(a)>Math.cos(half)?slice:base;
   const item=ornament(g,i%2,.428*Math.sin(a),top,.428*Math.cos(a),i%2?1.04:.95);item.rotation.y=a;
 }
 // Batch all icing pearls into two draw calls, one per moving section.
 for(const [parent,part] of [[base,false],[slice,true]]){
   const pearls=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial({color:0xffecc7,roughness:.54}),320);
   const matrix=new T.Matrix4();let n=0;
   for(const [count,r,size] of [[80,.509,.021],[240,.51,.008]]){
     for(let i=0;i<count;i++){
       const a=tau*(i+.5)/count;
       if((Math.cos(a)>Math.cos(half))!==part)continue;
       const y=count===80?.105:.345+.039*Math.cos(a*12);
       matrix.makeScale(size,size,size).setPosition(r*Math.sin(a),y,r*Math.cos(a));
       pearls.setMatrixAt(n++,matrix)
     }
   }
   pearls.count=n;parent.add(pearls)
 }
 const script=tex(512,c=>{c.fillStyle='#edc67e';c.font='italic 148px Georgia,serif';c.textAlign='center';c.fillText('12.30',256,300)});
 const inscription=mesh(cake,0xffffff,0,top+.005,0,1,1,1,new T.PlaneGeometry(.44,.44));
 inscription.rotation.x=-Math.PI/2;inscription.material.map=script;inscription.material.transparent=true;inscription.castShadow=false;
 for(let sign of [-1,1]){
   const wax=group(base,sign*.219,top,-.152);
   candles.push(mesh(wax,0xffffff,0,.17,0,.021,.34,.021,cylinder));
   pipe(wax,Array.from({length:120},(_,j)=>new V(.021*Math.cos(j*.37),j*.00283,.021*Math.sin(j*.37))),.0028,0xffcb7f);
   mesh(wax,0x261c18,0,.352,0,.0035,.028,.0035,cylinder);
   flames.push(candleLight(T,wax,sign))
 }
 function saveCake(){try{localStorage.setItem("birthday-bake-v1",JSON.stringify({choice,placed}))}catch{}}
 function place(k,x,z,save=true){
   if(placed.length>=16||Math.hypot(x,z)>.339||Math.hypot(Math.abs(x)-.219,z+.152)<.065||placed.some(a=>Math.hypot(x-a[1],z-a[2])<.076))return false;
   placed.push([k,x,z]);added.push(ornament(z>Math.abs(x)*Math.sqrt(3)?slice:base,k,x,top+.004,z,.81));if(save)saveCake();return true
 }
 try{for(let a of JSON.parse(localStorage.getItem("birthday-bake-v1"))?.placed||[])place(...a,false)}catch{}
 paint();
 let fraction=0;
 return {swatches,choice,place,slice,dish,
   setCut(v){cut=v},
   choose(k,i){choice[k]=i;paint()},
   undo(){let g=added.pop();if(g){placed.pop();g.removeFromParent();g.traverse(o=>{o.material?.dispose();if(o.geometry?.type==="TubeGeometry"||o.geometry?.type==="ExtrudeGeometry")o.geometry.dispose()});saveCake()}},
   tick(t,lit,out){
     fraction+=((cut?1:0)-fraction)*.11;
     dish.visible=fraction>.025;dish.scale.setScalar(fraction);
     slice.position.set(.725*fraction,.115*Math.sin(fraction*Math.PI),.096*fraction);
     slice.rotation.y=1.18*fraction;
     inscription.visible=fraction<.05;

     flames.forEach(f=>f(t,lit,out))
   }
 }
}
function candleLight(T,parent,seed){
 const mapCanvas=document.createElement('canvas');mapCanvas.width=128;mapCanvas.height=192;
 const c=mapCanvas.getContext('2d'),map=new T.CanvasTexture(mapCanvas);map.colorSpace=T.SRGBColorSpace;
 const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 sprite.scale.set(.265,.397,1);sprite.position.y=.424;sprite.raycast=()=>{};
 const light=new T.PointLight(0xff9b39,0,1.25,1.55);light.position.y=.41;
 parent.add(sprite,light);
 return (t,lit,out)=>{
   let time=t*.001+seed*7,scale=lit?1:Math.max(0,1-out/.34);
   sprite.visible=lit||out<2.1;
   light.intensity=scale*(.275+.025*Math.sin(17*time)+.02*Math.cos(27*time));
   if(!sprite.visible)return;
   c.clearRect(0,0,128,192);c.save();c.translate(64,127);
   if(scale>0){
    c.scale(1,scale*(1+.075*Math.sin(18*time)+.04*Math.sin(time*31)));
    const sway=5*Math.sin(7*time)+2*Math.sin(21*time)+25*(1-scale);
    let g=c.createRadialGradient(0,-24,1,0,-24,63);
    g.addColorStop(0,'#ff9d36ee');g.addColorStop(.26,'#ff691a77');g.addColorStop(1,'#ff500000');c.fillStyle=g;c.fillRect(-64,-100,128,160);
    for(let k=0;k<3;k++){
      const w=[14,9,5][k],h=[62,48,19][k];
      c.fillStyle=['#ff791e','#ffe592','#fffef4'][k];c.beginPath();c.moveTo(0,4);
      c.bezierCurveTo(-w*1.65,-4,-w,-h*.54,sway,-h);
      c.bezierCurveTo(sway*.4+w,-h*.43,w*1.6,-6,0,4);c.fill()
    }
    for(let j=0;j<9;j++){
      let u=(time*.88+j*.413)%1;if(u<0)u++;
      c.fillStyle='rgba(255,195,95,'+(.78*(1-u))+')';c.beginPath();c.arc(Math.sin(j*53+time*4)*u*18,-23-u*82,.95*(1-u)+.25,0,7);c.fill()
    }
   }
   c.restore();
   if(!lit){
     for(let j=0;j<28;j++){
       let u=out-.16-j*.026;if(u<0||u>1.2)continue;
       const x=64+17*u+Math.sin(8*u-time*2.4)*14*u,y=127-u*96,r=2.7+u*11;
       let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(222,222,232,'+.22*(1-u/1.2)+')');g.addColorStop(1,'#b9cadd00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
     }
   }
   map.needsUpdate=true
 }
}
function birthdaySky(){
 const tau=2*Math.PI,rand=Math.random,colors=['255,185,89','255,108,138','154,210,255','255,218,151','240,156,255'];
 const shells=[[.96,.22,.39,0,.3],[1.5,.78,.33,1,.32],[2.1,.49,.25,3,.38],[2.8,.13,.43,2,.23],[3.14,.9,.44,0,.26],[4.2,.48,.38,0,.4],[5.12,.095,.32,3,.215],[5.55,.873,.25,1,.22],[6.8,.75,.64,2,.24],[7.9,.32,.24,4,.28],[8.36,.66,.3,0,.29]].map(([start,x,y,color,r])=>({
  start,x,y,color:colors[color],r,particles:Array.from({length:265},(_,i)=>{
    const a=i*2.39996,rad=Math.sqrt(1-(2*i/265-1)**2)*(.84+rand()*.23);
    return [rad*Math.cos(a),rad*Math.sin(a),1.32+rand()*1.52,rand()*tau]})
 }));
 let letters=[],size='',englishFont,englishX;
 const greeting='Happy Birthday, Andrew';
 function type(w,h){
   let el=document.createElement('canvas');el.width=w;el.height=h;let g=el.getContext('2d');
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';
   let s=Math.min(w*.131,h*.198);
   g.font='bold '+s+'px "STSong","SimSun",serif';g.fillText("尹正生日快乐",w/2,h*.415);
   englishFont='italic '+Math.min(w*.058,h*.077)+'px Georgia,"Times New Roman",serif';
   g.font=englishFont;
   const metrics=g.measureText(greeting);
   englishX=w/2+((metrics.actualBoundingBoxLeft-metrics.actualBoundingBoxRight)||0)/2;
   g.fillText(greeting,englishX,h*.628);
   let data=g.getImageData(0,0,w,h).data;letters=[];
   let step=Math.max(2,Math.round(s/31));
   for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(data[(y*w+x)*4+3]>110)letters.push([x+rand()*.8,y+rand()*.8,rand()*tau,rand()*.7]);
   size=w+'x'+h
 }
 return (c,t,w,h)=>{
  if(t<.25||t>11.5)return;
  c.save();c.globalCompositeOperation='lighter';
  function halo(x,y,r,col,a){
    let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(.23,'rgba('+col+','+a*.29+')');g.addColorStop(1,'rgba('+col+',0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let q of shells){
    let age=t-q.start;if(age<-.75||age>2.7)continue;
    let x=w*q.x,y=q.y*h,R=Math.min(w*.6,h)*q.r;
    if(age<0){
      let u=1+age/.75,yy=y+(1.03*h-y)*(1-u)**1.6,xx=x+Math.sin(u*4)*w*.024*(1-u);
      halo(xx,yy,11,q.color,.95);c.fillStyle='#ffeabd';c.fillRect(xx-1,yy,2,4);
      for(let j=1;j<22;j++){c.fillStyle='rgba(255,188,98,'+(1-j/22)*.68+')';c.fillRect(xx+rand()*4-2,yy+j*h*.004,1.3,2)}
      continue
    }
    halo(x,y,R*.83,q.color,.32*Math.exp(-2.4*age));
    if(age<.22)halo(x,y,R*.47,'255,237,189',1-age/.22);
    for(let [a,b,life,o] of q.particles){
      if(age>life)continue;
      const willow=q.color===colors[0]||q.color===colors[3];
      const d=1-Math.exp(-age*2.38),fall=age*age*(willow?.224:.111);
      let xx=x+R*(a*d+.02*age),yy=y+R*(b*d+fall),l=1-age/life;
      let opacity=Math.sqrt(l)*(.81+.19*Math.sin(o+age*23));
      const fade=(willow?.46:.21)*(.65+.35*Math.sin(o))*(.38+.62*l);
      if(o<2.3){c.fillStyle='rgba('+q.color+','+opacity*.18+')';c.beginPath();c.arc(xx,yy,3.7*l+.5,0,tau);c.fill()}
      c.strokeStyle='rgba('+q.color+','+opacity*.83+')';c.lineWidth=Math.min(1.8,.68+l);c.beginPath();c.moveTo(xx,yy);
      for(let j=1;j<5;j++){
        const u=Math.max(0,age-fade*j*.25),d1=1-Math.exp(-u*2.38);
        c.lineTo(x+R*(a*d1+.02*u),y+R*(b*d1+(willow?.224:.111)*u*u))
      }
      c.stroke();
      if(willow&&o<3.6){
        const u=Math.max(0,age-.45*o/3.6),d2=1-Math.exp(-u*2.38);
        c.fillStyle='rgba(255,213,128,'+(opacity*.65)+')';
        c.fillRect(x+R*(a*d2+.02*u),y+R*(b*d2+.224*u*u),1.6,1.6)
      }
      c.fillStyle='rgba(255,241,193,'+opacity+')';c.fillRect(xx-1,yy-1,1.7,1.7)
    }
  }
  if(t>3.65&&t<10.9){
    if(size!==w+'x'+h)type(w,h);
    const r=Math.max(.9,Math.min(h*.0026,w*.0019));
    // Keep the small italic strokes continuous while the sparks are settled.
    const steady=Math.max(0,Math.min(1,(t-4.94)/.64,(9.08-t)/.68));
    if(steady>0){
      c.save();
      c.globalCompositeOperation='source-over';
      c.font=englishFont;c.textAlign='center';c.textBaseline='middle';
      c.globalAlpha=steady;c.fillStyle='#ffe9b4';
      c.shadowColor='rgba(255,166,67,.58)';c.shadowBlur=3;
      c.fillText(greeting,englishX,h*.628);
      c.restore();
    }
    for(let [x,y,a,delay] of letters){
      const u=t-3.65-delay;if(u<0)continue;
      const q=Math.max(0,1-u/1.23)**3,fall=Math.max(0,u-4.75);
      let xx=x+q*(w*.5-x+Math.cos(a)*100)+fall*fall*Math.sin(a)*15,yy=y+q*(h*.38-y+Math.sin(a)*96)+fall*fall*(67+a*6);
      c.globalAlpha=Math.max(0,1-fall*.63)*(.73+.26*Math.sin(t*8+a));
      if(y>h*.55)c.globalAlpha*=1-steady;
      c.fillStyle='#ff8e364d';c.fillRect(xx-2*r,yy-2*r,4*r,4*r);
      c.fillStyle='#fff3b9';c.fillRect(xx-r,yy-r,r*2,r*2)
    }
  }
  c.restore()
 }
}

// Revolved crystal profiles use Three.js LatheGeometry (MIT).
function toastPair(T,table){
 const pair=new T.Group();table.add(pair);
 function shell(parent,profile,material){
  const mesh=new T.Mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),56),material);
  parent.add(mesh);return mesh
 }
 const crystal=new T.MeshPhongMaterial({color:0xffe9d0,specular:0xffffff,shininess:95,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide});
 const trim=new T.MeshStandardMaterial({color:0xffce7b,metalness:.32,roughness:.22});
 const glint=new T.MeshBasicMaterial({color:0xfff3de,opacity:.65,transparent:true,depthWrite:false});
 const make=()=>{
   const glass=new T.Group();pair.add(glass);
   shell(glass,[[0,0],[.113,0],[.114,.006],[.098,.012],[.04,.017],[.018,.029],[.011,.058],[.008,.245],[.016,.279],[.043,.304],[.087,.318],[.139,.35],[.164,.387],[.17,.438],[.166,.438],[.158,.389],[.134,.355],[.085,.325],[.04,.312],[0,.31]],crystal);
   const wine=shell(glass,[[0,.314],[.039,.315],[.081,.326],[.132,.356],[.15,.383],[.15,.388],[0,.388]],new T.MeshPhongMaterial({color:0xffed99,emissive:0x66521b,specular:0xfff8d5,shininess:85,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));
   wine.renderOrder=1;
   for(const [r,y,m] of [[.17,.438,trim],[.112,.006,trim],[.012,.266,trim],[.15,.389,glint]]){
     let rim=new T.Mesh(new T.TorusGeometry(r,.0025,6,56),m);rim.rotation.x=Math.PI/2;rim.position.y=y;glass.add(rim)
   }
   for(const a of [-1.18,.72,1.01]){
     let curve=new T.CatmullRomCurve3([[.097,.329],[.14,.351],[.165,.391],[.171,.434]].map(([r,y])=>new T.Vector3(r*Math.sin(a),y,r*Math.cos(a))));
     glass.add(new T.Mesh(new T.TubeGeometry(curve,12,a===.72?.004:.0019,5,false),glint))
   }
   shell(glass,[[.006,.044],[.006,.273]],glint);
   const bubbles=new T.BufferGeometry();
   const dots=new Float32Array(30*3);bubbles.setAttribute('position',new T.BufferAttribute(dots,3));
   const fizz=new T.Points(bubbles,new T.PointsMaterial({color:0xfff7cd,size:.008,opacity:.79,transparent:true}));glass.add(fizz);fizz.raycast=()=>{};fizz.frustumCulled=false;
   return {glass,wine,bubbles,dots}
 };
 const glasses=[make(),make()];
 let start=-Infinity,hit=false;
 function clink(){
   if(silent||!ac)return;
   for(let [freq,amp,d] of [[1325,.096,.76],[2186,.053,.46],[3831,.027,.19],[1494,.06,.64]]){
     let osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
     osc.frequency.value=freq;osc.connect(g);g.connect(ac.destination);
     g.gain.setValueAtTime(level*amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);osc.start(t);osc.stop(t+d)
   }
 }
 const ease=x=>T.MathUtils.smootherstep(x,0,1);
 return {pair,play(){
   if(performance.now()-start<1920)return;
   if(!silent){ac??=new AudioContext();ac.resume()}
   start=performance.now();hit=false
 },tick(t,split,close){
   const age=(t-start)/1000,lift=ease(age/.6)-ease((age-1.28)/.63);
   const join=ease((age-.34)/.48)-ease((age-.82)/.59);
   if(!hit&&age>=.82&&age<1.94){hit=true;clink()}
   glasses.forEach(({glass,wine,dots,bubbles},i)=>{
     const sign=i?1:-1;
     const x=split?(i?1.133:-.54):(i?1.143:-.32);
     const z=split?.646:.13;
     const lean=.196*join;
     const dest=.4+sign*(.17*Math.cos(lean)+.438*Math.sin(lean));
     glass.userData.x??=x;glass.userData.z??=z;
     glass.userData.x+=(x-glass.userData.x)*.1;glass.userData.z+=(z-glass.userData.z)*.1;
     glass.position.set(T.MathUtils.lerp(glass.userData.x,dest,join),.055+lift*(close?.4:.7),T.MathUtils.lerp(glass.userData.z,.775,ease(age/.43)-ease((age-1.48)/.43)));
     glass.rotation.z=sign*lean;
     wine.rotation.z=-sign*lean*.34;wine.position.x=Math.sin(wine.rotation.z)*.38;
     for(let j=0;j<30;j++){
       const u=(t*.00059+j*.67)%1,r=(.036+.09*u)*(.45+.53*Math.cos(23*j));
       dots[3*j]=r*Math.cos(j*4);dots[3*j+1]=.325+.06*u;dots[3*j+2]=r*Math.sin(j*4)
     }
     bubbles.attributes.position.needsUpdate=true
   })
 }}
}

// Botanical forms use thin, double-sided surfaces with curved margins.
function summerBouquet(T,root){
 const stems=root.userData.stems=new T.Group();root.add(stems);stems.position.y=.45;
 const V=T.Vector3, tau=2*Math.PI;
 let seed=1705;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const rgb=c=>new T.Color(c),green=rgb(0x46613a);
 const batches=[[],[]];
 function triangle(batch,a,b,c){
   for(const [p,k] of [a,b,c])batch.push(p.x,p.y,p.z,k.r,k.g,k.b)
 }
 function sheet(n,m,fn,batch=batches[0]){
   let prev;
   for(let i=0;i<=m;i++){
     let row=[];
     for(let j=0;j<=n;j++){
       row.push(fn(j/n*2-1,i/m));
       if(i&&j){
         triangle(batch,prev[j-1],prev[j],row[j]);
         triangle(batch,prev[j-1],row[j],row[j-1])
       }
     }
     prev=row;
   }
 }
 function frame(dir){
   let z=dir.clone().normalize(),x=new V(0,0,1).cross(z).normalize(),y=z.clone().cross(x);
   return (p,a,b,c)=>p.clone().addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c)
 }
 function stem(p,q,r=.005){
   const d=q.clone().sub(p),loc=frame(d);
   sheet(5,1,(u,t)=>[loc(p,r*Math.cos(u*Math.PI),r*Math.sin(u*Math.PI),t*d.length()),green],batches[1])
 }
 function leaf(p,dir,L){
   const loc=frame(dir);
   sheet(6,13,(u,t)=>{
     let w=Math.sin(t*Math.PI)**.8*(1+.055*Math.sin(t*38));
     return [loc(p,L*w*u*.18,L*(.19*Math.sin(t*4)+.048*Math.abs(u)*w),L*t),rgb(u===0?0x92a459:0x315736).multiplyScalar(.68+.54*t)]
   },batches[1])
 }
 function flower(p,r,kind,tone,dir){
   const loc=frame(dir),phase=rand()*tau;
   let count=kind===0?32:kind===1?9:5;
   for(let j=0;j<count;j++){
     const k=j/count,a=phase+j*(kind?tau/count:2.39996),ca=Math.cos(a),sa=Math.sin(a);
     const wobble=rand()*.08, length=.91+.14*rand();
     const inner=rgb(tone).multiplyScalar(kind?.62:.22+.46*k),edge=rgb(tone).lerp(rgb(0xffe6d7),.14+.17*rand());
     sheet(kind===2?4:10,kind===2?4:8,(u,t)=>{
       const w=Math.sin(t*2.11+.03)**.75;
       let x,y,z;
       if(kind===0){
         const spread=.09+.95*k**1.55;
         x=.023+.47*k+spread*(t*t*.62-.15*t)-u*u*t*(.042+.135*k);
         y=u*w*(.145+.35*k)+.055*t*t;
         z=t*(.95-.36*k+wobble)-.13*k*t**6+.095*u*u*t+.025*Math.sin(8*u+a)*t**5-.17*k;
       }else{
         x=.104+t*length*(1-.09*u*u);
         y=u*w*(kind===2?.64:.36);
         z=.1+.19*t+.11*Math.abs(u)*w+.045*Math.cos(u*8)*t+.07*Math.sin(j*3)*t+.085*t*t;
       }
       return [loc(p,r*(x*ca-y*sa),r*(x*sa+y*ca),r*z),inner.clone().lerp(edge,Math.min(1,t**1.6*(1.04+.07*Math.sin(u*18+j))))]
     })
   }
   if(kind){
    for(let i=0;i<(kind===1?55:9);i++){
      const a=i*2.4,d=Math.sqrt(i/(kind===1?55:9))*.224;
      const color=rgb(i%3?0xffb838:0x81370c);
      sheet(4,2,(u,t)=>[loc(p,r*(d*Math.cos(a)+.052*Math.cos(Math.PI*u)*(1-.6*t)),r*(d*Math.sin(a)+.052*Math.sin(Math.PI*u)*(1-.6*t)),r*(.07+t*(.25-.36*d))),color])
    }
   }
 }
 const start=new V(0,.455,0);
 for(let j=0;j<18;j++){
   let angle=j*2.39996,dist=.102*Math.sqrt(j),x=Math.cos(angle)*dist,z=Math.sin(angle)*dist;
   let y=1.095-.72*dist+rand()*.128;
   let p=new V(x,y,z),dir=new V(x*2+.12,1-dist*1.3,z*2+.36);
   const base=new V(x*.22,.43,z*.22);stem(base,p,.006);
   const k=[1,4,6,9,11,15,17].includes(j)?1:0;
   flower(p,k?.094+rand()*.028:.114+rand()*.052,k,k?(j%3?0xfff1cd:0xffb8a2):[0xa60b32,0xf2677c,0xfda395,0xc91b4c][j%4],dir);
   for(let l=0;l<2;l++){
     const b=angle+l*1.27;
     leaf(base.clone().lerp(p,.46+.21*l),new V(Math.cos(b),.46+rand()*.7,Math.sin(b)),.21+rand()*.14)
   }
 }
 for(let j=0;j<12;j++){
   const a=j*2.4,rad=.36+.125*rand(),p=new V(rad*Math.cos(a),.87+rand()*.39,rad*Math.sin(a));
   const base=new V(p.x*.19,.43,p.z*.19);stem(base,p,.003);
   for(let i=0;i<6;i++){
     let n=base.clone().lerp(p,.59+.065*i),d=new V(.09*Math.sin(i*4+j),.07+rand()*.07,.1*Math.cos(i*4+j));
     let bud=n.clone().add(d);stem(n,bud,.002);
     if(i<2)leaf(n,d,.145);
     else flower(bud,.018+rand()*.02,2,0xfff6e4,d)
   }
 }
 for(const data of batches){
   let geo=new T.BufferGeometry(),pos=[],col=[];
   for(let i=0;i<data.length;i+=6){pos.push(data[i],data[i+1],data[i+2]);col.push(data[i+3],data[i+4],data[i+5])}
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geo.computeVertexNormals();
   let m=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.76}));
   m.castShadow=m.receiveShadow=true;m.position.y=-.45;stems.add(m)
 }
 let vase=new T.Mesh(new T.LatheGeometry([[0,0],[.143,0],[.151,.021],[.154,.067],[.199,.184],[.2,.276],[.181,.34],[.138,.398],[.13,.442],[.144,.478],[.13,.478],[.122,.44],[.115,.385]].map(a=>new T.Vector2(...a)),72),new T.MeshStandardMaterial({color:0x295346,roughness:.23,side:T.DoubleSide}));
 vase.receiveShadow=vase.castShadow=true;root.add(vase);
 for(const [r,y] of [[.145,.478],[.151,.023],[.132,.433]]){
   let rim=new T.Mesh(new T.TorusGeometry(r,.005,8,64),new T.MeshStandardMaterial({color:0xeac488,metalness:.45,roughness:.2}));
   rim.rotation.x=Math.PI/2;rim.position.y=y;root.add(rim)
 }
}

let mailboxMotion=null;
function gardenMailMotion(T,table,box,cam,contact){
  const V=T.Vector3, pi=Math.PI;
  const node=parent=>{const n=new T.Group();parent.add(n);return n};
  function plane(parent,w,h,color,x=0,y=0,z=0,geo=new T.PlaneGeometry(w,h)){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    m.position.set(x,y,z);parent.add(m);return m
  }
  const envelope=node(table), paper=node(table);
  envelope.visible=paper.visible=false;
  plane(envelope,.46,.28,0xe2bd84);
  const cover=node(envelope);
  plane(cover,.46,.28,0xffedc8,0,0,.006);
  const flap=node(cover);
  flap.position.set(0,.14,.009);
  const tri=new T.Shape();
  tri.moveTo(-.23,0);tri.lineTo(0,-.177);tri.lineTo(.23,0);
  plane(flap,0,0,0xdcb782,0,0,0,new T.ShapeGeometry(tri));
  plane(flap,0,0,0xffe8b9,0,.005,.001,new T.ShapeGeometry(tri));
  plane(flap,0,0,0x92252b,0,-.158,.003,new T.CircleGeometry(.035,28));
  plane(flap,0,0,0xe7ba72,0,-.158,.004,new T.RingGeometry(.024,.026,28));
  const folds=[];
  for(const sign of [-1,0,1]){
    const hinge=node(paper);
    hinge.position.y=sign*.1;
    if(sign)folds.push([hinge,sign]);
    const y=sign*.1;
    plane(hinge,.418,.2,sign===0?0xf4dfbb:0xffedcf,0,y);
    for(const x of [-.193,.193])plane(hinge,.002,.2,0xb88749,x,y,.001);
    if(sign)plane(hinge,.386,.002,0xb88749,0,y+sign*.084,.001);
    for(let i=-2;i<=2;i++)plane(hinge,.324,.0014,0xdec6a4,0,y+i*.031,.001)
  }
  // Flatten the resting sheets into a single shared stationery texture.
  const card=document.createElement('canvas');
  card.width=210;card.height=300;
  const pen=card.getContext('2d');
  pen.fillStyle='#f4dfbb';pen.fillRect(0,0,210,300);
  pen.strokeStyle='#b88749';pen.lineWidth=2;pen.strokeRect(8,8,194,284);
  pen.fillStyle='#cdb897';
  for(let i=0;i<14;i++)pen.fillRect(24,31+16*i,162,1.5);
  pen.fillStyle='#942d33';pen.beginPath();pen.arc(164,259,13,0,2*pi);pen.fill();
  const texture=new T.CanvasTexture(card);texture.colorSpace=T.SRGBColorSpace;
  const pool=Array.from({length:14},()=>{
    const sheet=plane(table,.418,.6,0xffffff);
    sheet.material.map=texture;sheet.visible=false;
    const shadow=contact(0,-1.322,0,.86,1,.6);
    shadow.visible=false;
    return {sheet,shadow}
  });
  let state='',start=0,resolve,serial=0,dest,spin,slot;
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  function begin(mode){
    state=mode; start=performance.now();
    document.body.classList.add('mailFlight');
    return new Promise(done=>resolve=done)
  }
  function finish(next,ok=true){
    state=next;document.body.classList.remove('mailFlight');
    resolve?.(ok);resolve=null
  }
  return {
    get reading(){return state==='read'},
    get moving(){return state==='out'||state==='down'},
    dispose(){finish('',false)},
    open(){return begin('out')},
    putAway(){
      slot=pool[serial++%pool.length];
      slot.sheet.visible=slot.shadow.visible=false;
      const a=serial*2.4+Math.random()*.8;
      dest=new V(2.26+.58*Math.cos(a),-1.305+.002*pool.indexOf(slot),1.24+.23*Math.sin(a));
      spin=Math.random()*pi*2-pi;
      return begin('down')
    },
    tick(t,alpha){
      const falling=state==='down';
      const speed=matchMedia('(prefers-reduced-motion: reduce)').matches?10:1;
      const s=Math.max(0,t-start)*.001*speed;
      const q=(at,len)=>smooth((s-at)/len);
      const dip=falling?q(0,.75):0;
      cam.position.lerp(new V(2.03,-.08,-3.65+Math.max(3.15,1.72/cam.aspect)),alpha);
      cam.rotation.x+=(-.27-.31*dip-cam.rotation.x)*alpha;
      cam.rotation.y+=(-.07-cam.rotation.y)*alpha;
      if(state==='read')return;
      const center=table.worldToLocal(new V(0,0,-1).applyQuaternion(cam.quaternion).add(cam.position));
      const scale=Math.min(1.52,cam.aspect*2.27);
      if(falling){
        paper.visible=true;
        const f=q(0,1.18);
        paper.position.copy(center).lerp(dest,f);
        paper.position.x+=.19*Math.sin(3*pi*f)*Math.sin(pi*f);
        paper.position.y+=.24*Math.sin(pi*f);
        paper.rotation.set(cam.rotation.x+(-pi/2-cam.rotation.x)*f+.24*Math.sin(4*pi*f),cam.rotation.y*(1-f),spin*f,'YXZ');
        paper.scale.setScalar(scale+(1-scale)*f);
        slot.shadow.visible=true;slot.shadow.position.x=dest.x;slot.shadow.position.z=dest.z;
        slot.shadow.material.opacity=.69*q(.72,.46);
        if(s>=1.18){
          slot.sheet.position.copy(dest);slot.sheet.rotation.set(-pi/2,0,spin);
          slot.sheet.visible=true;paper.visible=false;
          if(s>=1.46)finish('')
        }
        return
      }
      box.rotation.z=.036*Math.sin(s*33)*q(.1,.16)*(1-q(.36,.32));
      envelope.visible=s>.33;
      const fly=q(.55,.76),pull=q(1.45,.52),open=q(1.83,.48);
      envelope.position.copy(table.worldToLocal(box.localToWorld(new V(0,2.024,.36+.55*q(.33,.43))))).lerp(center,fly);
      envelope.position.y-=.49*Math.sin(pi*fly)+.53*pull;
      envelope.rotation.set(-pi/2+(pi/2+cam.rotation.x)*fly,box.rotation.y*(1-fly)+cam.rotation.y*fly,.14*Math.sin(pi*fly),'YXZ');
      flap.rotation.x=-pi*q(1.18,.35);
      envelope.visible=envelope.visible&&pull<1;
      paper.visible=s>1.44;
      paper.position.copy(center).add(new V(0,.12*Math.sin(pi*pull),.003).applyQuaternion(cam.quaternion));
      paper.quaternion.copy(cam.quaternion);
      paper.scale.setScalar(1+(scale-1)*open);
      for(const [h,sign] of folds)h.rotation.x=sign*(pi-.035)*(1-q(sign>0?1.8:1.93,.38));
      if(s>=2.32){paper.visible=false;finish('read')}
    }
  }
}
