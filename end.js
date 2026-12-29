let endStop = () => {},
  resumeEnd = () => {},
  sky = () => {};
async function finale() {
  document.body.className = "end";
  main.innerHTML =
    '<div id="garden"></div><div class="night" style="opacity:0"></div><h2 id="endTitle">尹正 · 生日专场</h2><nav></nav>';
  const host = $("#garden"),
    night = $(".night"),
    nav = $("nav"),
    title = $("#endTitle");
  let phase = 0,
    angle = 0,
    pitch = 0,
    focus = "",
    disposed = false,
    frame,
    renderer,
    scene,
    cam,
    flowers,
    cake,
    fire,
    stars = [],
    music,
    origin,
    tilt;
  if (cfg.song) {
    music = new Audio(cfg.song);
    music.loop = true;
    music.muted = silent;
    music.volume = level;
    main.append(music);
    music.play().catch(() => {});
  }
  const fireworks=birthdaySky();
  let tab=0,decorating=false,tool=0,cut=false,blown=-Infinity,showing=false;
  const act=(name,fn,on=false)=>'<button data-act="'+fn+'" aria-pressed="'+on+'">'+name+'</button>';
  const hint=document.createElement("output");
  hint.id="gardenHint";
  host.append(hint);
  function clearHint(){hint.textContent="";host.style.cursor=""}
  host.addEventListener("pointerleave",clearHint);
  host.addEventListener("pointerdown",clearHint);
  function controls(){
    clearHint();
    nav.className="";
    title.hidden=false;
    if(phase===1&&fire){
      nav.className="baking";
      title.textContent=decorating?"轻触蛋糕表面，放上装饰":cut?"轻触切片，放回原位":"轻触蛋糕，切下一块";
      let row=fire.swatches[tab];
      nav.innerHTML=decorating?
        '<div>'+['樱桃','裱花','金星'].map((v,i)=>act(v,'tool'+i,i===tool)).join('')+act('撤销','undo')+'</div>'+act('完成装饰','taste'):
        '<div>'+fire.swatches.map((v,i)=>act(v[0],'tab'+i,i===tab)).join('')+'</div><div>'+row.slice(1).map(([name,col],i)=>act('<i style="background:'+col+'"></i>'+name,'pick'+i,fire.choice[tab]===i)).join('')+'</div>'+
        act('装饰蛋糕','decorate')+act('点燃蜡烛','light')+act('返回','back');
      return
    }
    document.body.classList.toggle("skyShow",showing);
    if(showing){title.hidden=true;nav.innerHTML="";return}
    if(phase===4){
      title.hidden=true;
      nav.innerHTML=act('再看烟花','replay')+act('重做蛋糕','again')+act('查看第十奖','award')+btn("写一封信","writePost()")+btn("信箱抽信","drawPost()")+btn("返回档案室","go(1)");
      return
    }
    nav.innerHTML=phase===0?
      btn("写一封信","writePost()")+btn("信箱抽信","drawPost()")+btn("制作蛋糕","wish()","primary")+btn("返回档案室","go(1)"):
      act("调整蛋糕","again")+btn(phase===2?"闭眼许愿":"吹灭蜡烛","wish()","primary");
  }
  nav.onclick=e=>{
    const key=e.target.closest('button')?.dataset.act;if(!key)return;
    if(key==="award"){cert(9);return}
    if(key==="light"){wish();return}
    if(key==="replay"){phase=3;wish();return}
    if(key==="again"){if(phase===4)cut=false;phase=0;night.style.opacity=0;blown=-Infinity;wish();return}
    if(key==="back"){phase=0;resetView();title.textContent="尹正 · 生日专场"}
    if(key.startsWith("tab"))tab=+key.slice(3);
    if(key.startsWith("pick"))fire.choose(tab,+key.slice(4));
    if(key.startsWith("tool"))tool=+key.slice(4);
    if(key==="undo")fire.undo();

    if(key==="decorate")decorating=true;
    if(key==="taste")decorating=false;
    fire.setCut(cut);
    controls()
  };
  controls();
  function resetView() {
    focus=phase===1||phase===2||phase===3?"cake":"";
    angle=0;pitch=phase===4?.43:0
  }
  resumeEnd=()=>{resetView();controls()};
  window.bouquet=()=>{
    focus="flower";angle=pitch=0;
    nav.innerHTML=btn("旋转花束","turnFlowers()")+btn("放回","putBack()")
  };
  window.turnFlowers=()=>{if(flowers)flowers.rotation.y+=.8};
  window.putBack=()=>{resetView();controls()};
  window.wish=()=>{
    if(!fire||showing)return;
    if(phase===4){phase=0;blown=-Infinity}
    phase++;angle=pitch=0;focus="cake";
    if(phase===1){tab=0}
    decorating=false;fire.setCut(cut);
    title.textContent=["","十二月三十日","烛光已亮","把愿望留在心里",""][phase];
    night.style.opacity=phase===4?1:phase>=2?.08:0;
    if(phase===4){
      blown=performance.now();showing=true;foley("air");
      if(!gardenPreview)localStorage.setItem("award10","1");
    }
    controls()
  };
  drag(host, (dx, dy) => {
    if(showing||focus==="cake")return;
    angle = origin - dx * 0.005;
    pitch = Math.min(1, Math.max(-0.7, tilt + dy * 0.004));
  });
  host.addEventListener("pointerdown", () => {
    origin = angle;
    tilt = pitch;
  });
  endStop = () => {
    mailboxMotion?.dispose();mailboxMotion=null;
    endHands();
    disposed = true;
    cancelAnimationFrame(frame);
    sky = () => {};
    music?.pause();
    scene?.traverse((o) => {
      if(o.isInstancedMesh)o.dispose();
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    renderer?.dispose();
  };
  for (let i = 0; i < 520; i++)
    stars.push([Math.random(), Math.random() * 0.61, Math.random() * 2]);
  sky = (t, c) => {
    let w = innerWidth,
      h = innerHeight;
    if(phase<2||!panel.hidden)return;
    if(showing)fireworks(c,(t-blown)/1000-1.38,w,h);
    for (let [x, y, r] of stars) {
      if(focus==="cake"&&x>.26&&x<.74)continue;
      c.fillStyle =
        "rgba(245,238,212," + (0.55 + 0.4 * Math.sin(t / 840 + x * 178)) + ")";
      c.fillRect(
        ((((x + angle / 6.283) % 1) + 1) % 1) * w,
        (y + pitch * 0.25) * h,
        r,
        r,
      );
    }
  };
  try {
    let T = cinema3D.T;
    if (disposed) return;
    renderer = new T.WebGLRenderer({ antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    host.append(renderer.domElement);
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(60, 1, 0.01, 100);
    cam.rotation.order = "YXZ";
    let texture = new T.TextureLoader().load("art/4.png");
    texture.colorSpace = T.SRGBColorSpace;
    let globe = new T.Mesh(
      new T.SphereGeometry(45, 72, 48),
      new T.MeshBasicMaterial({ map: texture, side: T.BackSide }),
    );
    globe.scale.set(-1, 0.55, 1);
    globe.rotation.y = -Math.PI / 2;
    scene.add(globe);
    const fillLight=new T.HemisphereLight(0xffe1e8,0x876578,1.58);scene.add(fillLight);
    let sun = new T.DirectionalLight(0xffd1a3, 1.92);
    sun.position.set(-5, 4, -1.35);
    sun.target.position.set(0, -0.8, -3.65);
    scene.add(sun.target);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -2,
      right: 2,
      top: 2,
      bottom: -2,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.004;
    scene.add(sun);
    const group = (parent, x, y, z) => {
      let o = new T.Group();
      parent.add(o);
      o.position.set(x, y, z);
      return o;
    };
    const ballGeo = new T.SphereGeometry(1, 24, 16),
      cylGeo = new T.CylinderGeometry(1, 1, 1, 64);
    function mesh(parent, color, x, y, z, a, b, d, geo = ballGeo) {
      let o = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({ color, roughness: 0.53 }),
      );
      o.position.set(x, y, z);
      o.scale.set(a, b, d);
      o.castShadow = o.receiveShadow = true;
      parent.add(o);
      return o;
    }
    let table = group(scene, 0, -1.08, -3.65);
    const linen = new T.CylinderGeometry(1.505, 1.53, 1.325, 240, 28, true);
    const vertices = linen.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      let x = vertices.getX(i),
        z = vertices.getZ(i),
        y = vertices.getY(i),
        u = Math.atan2(z, x),
        d = (0.663 - y) / 1.326;
      let fold =
        1 +
        d *
          (0.031 * Math.sin(u * 36) +
            0.017 * Math.sin(u * 18 + 0.45) +
            0.006 * Math.cos(u * 72));
      vertices.setXYZ(i, x * fold, y + 0.015 * d * Math.cos(u * 18), z * fold);
    }
    linen.computeVertexNormals();
    const skirt=mesh(table,0xffeee1,0,-.66,0,1,1,1,linen);
    const fabric=document.createElement('canvas');fabric.width=fabric.height=512;
    const ctx=fabric.getContext('2d');
    ctx.fillStyle='#fffaf3';ctx.fillRect(0,0,512,512);
    for(let i=0;i<512;i+=2){
      ctx.fillStyle=i%6?'#89664e18':'#97725332';ctx.fillRect(i,0,1,512);ctx.fillRect(0,i,512,1)
    }
    function textile(obj,repeat){
      const sample=fabric.cloneNode();sample.getContext("2d").drawImage(fabric,0,0);
      const m=obj.material;m.map=new T.CanvasTexture(sample);m.map.colorSpace=T.SRGBColorSpace;
      m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(repeat,1);
      m.roughness=.94;m.bumpMap=m.map;m.bumpScale=.001
    }
    const surface=mesh(table,0xfff6ed,0,0,0,1.509,.09,1.509);
    textile(surface,1);
    for(let y of [42,51,76,82,477,489]){
      ctx.fillStyle='#b4854e';ctx.fillRect(0,y,512,2)
    }
    for(let j=0;j<16;j++){
      ctx.beginPath();ctx.ellipse(j*32+16,63,12,4,-.32,0,Math.PI*2);ctx.strokeStyle='#b9905e';ctx.stroke()
    }
    textile(skirt,7);

    cake = group(table, 0.42, 0.08, -0.04);
    flowers = group(table, -0.74, 0.05, -0.22);
    const { letter, postbox } = gardenPost(T, table, group, mesh, cylGeo);
    const glasses=toastPair(T,table);
    fire=patisserie(T,cake,mesh,cylGeo,group);
    summerBouquet(T,flowers);
    const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
    const brush=shadowCanvas.getContext('2d'),fade=brush.createRadialGradient(64,64,0,64,64,64);
    fade.addColorStop(0,'#230e13');fade.addColorStop(.56,'#230e13bb');fade.addColorStop(1,'#230e1300');
    brush.fillStyle=fade;brush.fillRect(0,0,128,128);
    const soft=new T.CanvasTexture(shadowCanvas);soft.colorSpace=T.SRGBColorSpace;
    function contact(x,y,z,w,h,opacity){
      const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:soft,transparent:true,opacity,depthWrite:false}));
      o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.raycast=()=>{};table.add(o);return o
    }
    contact(0,-1.32,0,4.8,4.4,.86);
    // Two small patches of meadow mask the hard edge against the panorama.
    function meadow(radius,count,z){
      const geo=new T.BufferGeometry(),vertices=[],colors=[];
      const palette=[0x556633,0x88713e,0x737139,0x414526].map(c=>new T.Color(c));
      const color=new T.Color();
      for(let i=0;i<count;i++){
        const a=i*2.39996,r=radius+.19*Math.sin(7.17*i)+.066*Math.sin(9*a);
        const x=r*Math.sin(a),y=r*Math.cos(a),h=.082+.128*(.5+.5*Math.cos(i*12.5)),w=.008+.009*(.5+.5*Math.sin(i));
        vertices.push(x-w,0,y,x+w,0,y,x+.056*Math.sin(3*i),h,y+.044*Math.cos(i));
        color.copy(palette[i%4]);
        colors.push(...color.toArray(),...color.toArray(),...color.multiplyScalar(1.72).toArray())
      }
      geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
      geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const grass=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
      grass.position.set(0,-1.35,z);grass.raycast=()=>{};table.add(grass);return grass
    }
    meadow(1.61,940,0);
    const postGrass=meadow(.598,365,-.12);
    const foot=contact(2.32,-1.32,-.12,1.95,1.92,.92),
      baseShadow=contact(.42,.047,-.04,1.62,1.59,.52),
      vaseShadow=contact(-.74,.047,-.22,.56,.55,.66);
    const glassShadows=glasses.pair.children.map(()=>contact(0,.047,0,.34,.32,.39));
    mailboxMotion=gardenMailMotion(T,table,postbox,cam,contact);
    const edge=new T.DirectionalLight(0xffe3d0,1.1);
    edge.position.set(2,2,-6);edge.target=table;scene.add(edge);
    const ray = new T.Raycaster();
    function pickTable(e){
      ray.setFromCamera(
        {
          x: (2 * e.clientX) / innerWidth - 1,
          y: 1 - (2 * e.clientY) / innerHeight,
        },
        cam,
      );
      const target=ray.intersectObjects([glasses.pair,letter,postbox,flowers,cake],true)[0]?.object;
      let hit=target,part=false;
      while(hit&&hit.parent!==table){
        if(hit===fire.slice||hit===fire.dish)part=true;
        hit=hit.parent;
      }
      return {hit,part};
    }
    host.onpointermove=e=>{
      if(e.buttons||e.pointerType==="touch"||phase!==0||focus||showing)return;
      const {hit}=pickTable(e);
      const label=hit===cake?"轻触蛋糕选口味":hit===glasses.pair?"轻触酒杯碰杯":"";
      if(hint.textContent!==label)hint.textContent=label;
      host.style.cursor=label?"pointer":"";
    };
    host.onclick = (e) => {
      clearHint();
      if(showing||Math.abs(angle-origin)>.03||Math.abs(pitch-tilt)>.03)return;
      const {hit,part}=pickTable(e);
      if(hit===glasses.pair){glasses.play();return}
      if(phase===1&&decorating){
        const point=new T.Vector3();
        if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),.464),point)){
          (part&&cut?fire.slice:cake).worldToLocal(point);
          const isPiece=point.z>Math.abs(point.x)*Math.sqrt(3);
          const valid=hit===cake&&(!cut||isPiece===part);
          title.textContent=valid&&fire.place(tool,point.x,point.z)?"轻触蛋糕表面，放上装饰":"换一处空白，或撤销上一个装饰";
        }
        return
      }
      if(phase>=1&&phase<=3){
        if(hit===cake&&(!cut||part)){
          cut=!cut;fire.setCut(cut);
          if(phase===1)controls();
        }
        return
      }
      if (hit === letter) writePost();
      if (hit === postbox) drawPost();
      if (hit === flowers) focus === "flower" ? putBack() : bouquet();
      if (hit === cake) wish();
    };
    const skyTint=new T.Color();
    let previousFrame=0;
    function render(t) {
      if (disposed) return;
      if (!cam.userData.ready || cam.aspect !== innerWidth / innerHeight) {
        cam.userData.ready = true;
        cam.aspect = innerWidth / innerHeight;
        cam.updateProjectionMatrix();
        renderer.setSize(innerWidth, innerHeight);
      }
      const dt=previousFrame?Math.min(.1,(t-previousFrame)/1000):1/60;
      previousFrame=t;
      const out=(t-blown)/1000;
      fire.tick(t,phase===2||phase===3,out);
      if(showing&&out>1.24){focus="";pitch=.49}
      if(showing&&out>12.88){showing=false;night.style.opacity=0;controls();if(panel.hidden)cert(9)}
      const dim=phase>=2;
      const dusk=1-Math.exp(-dt*3);
      fillLight.color.lerp(skyTint.set(dim?0xaaaee0:0xffe1e8),dusk);
      fillLight.intensity+=((dim?.88:1.58)-fillLight.intensity)*dusk;
      globe.material.color.lerp(skyTint.set(dim?0x685780:focus==="cake"?0xc6a5ae:0xffffff),.05);
      sun.intensity+=((dim?.39:1.92)-sun.intensity)*dusk;
      const breeze=Math.sin(t*.00125)+.37*Math.sin(t*.00264+.45);
      flowers.userData.stems.rotation.z=.036*breeze;
      flowers.userData.stems.rotation.x=.017*Math.cos(t*.00114);
      const dessert=focus==="cake",split=cut;
      glasses.tick(t,split,dessert);
      const alpha=t===0?1:1-Math.exp(-dt*5.8);
      cake.position.x+=((split?.045:.42)-cake.position.x)*alpha;
      flowers.position.x+=((split?-.898:-.74)-flowers.position.x)*alpha;
      postbox.position.x+=((split?2.75:2.32)-postbox.position.x)*alpha;
      edge.intensity=dim?.34:1.14;
      postGrass.position.x=foot.position.x=postbox.position.x;baseShadow.position.x=cake.position.x;vaseShadow.position.x=flowers.position.x;
      glassShadows.forEach((shadow,i)=>{
        const pos=glasses.pair.children[i].position;
        shadow.position.set(pos.x,.047,pos.z);shadow.material.opacity=.39*Math.max(0,1-5*(pos.y-.055))
      });
      const widePhone=innerHeight<540?Math.max(0,cam.aspect-1.9):0;
      if(mailboxMotion?.moving||mailboxMotion?.reading)mailboxMotion.tick(t,alpha);
      else if(dessert){
        const elevation=decorating?1.535:split?.423:.49;
        const dist=decorating?Math.max(1.65,(split?2.45:1.2)/cam.aspect):split?Math.max(1.98,2.1/cam.aspect):Math.max(phase===1?1.97:1.71,1.35/cam.aspect);
        const targetY=decorating?-.69:split?(phase===1?-.85:-.703):phase===1?-.86:-.615;
        cam.position.lerp(new T.Vector3(split?.425:.42,targetY+dist*Math.sin(elevation),-3.69+dist*Math.cos(elevation)),alpha);
        cam.rotation.x+=(-elevation-cam.rotation.x)*alpha;
      }else{
        cam.position.lerp(new T.Vector3(focus?-.74:.68,focus?.065:0,focus?(cam.aspect<1?-1.15:-1.96):Math.max(1.67-Math.min(.94,widePhone*1.3),4.48/cam.aspect-3.18)),alpha);
        cam.rotation.x+=(pitch-(focus?.22:Math.min(.147,.143*cam.aspect)+Math.min(.04,widePhone*.06))-cam.rotation.x)*(t===0?1:1-Math.exp(-dt*4.3))
      }
      if(!mailboxMotion?.moving&&!mailboxMotion?.reading)cam.rotation.y+=(angle-cam.rotation.y)*.1;
      renderer.render(scene, cam);
      frame = requestAnimationFrame(render);
    }
    render(0);
  } catch (err) {
    console.warn(err);
    host.style.background = "url(art/4.png) center/auto 100% repeat-x";
    drag(host, (x) => (host.style.backgroundPositionX = x + "px"));
  }
}
