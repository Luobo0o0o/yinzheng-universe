const mobile = matchMedia("(pointer:coarse)").matches || innerWidth < 850;
import * as T from "./art/three.module.js";
import { credits } from "./catalog.js";
import { woodFinish,metalFinish } from "./finishes.js";
export function build(host, api) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.03, 55),
    render = new T.WebGLRenderer({ antialias: !mobile }),
    V = T.Vector3,
    pi = Math.PI;
  host.append(render.domElement);
  render.setPixelRatio(mobile ? 1 : Math.min(1.45, devicePixelRatio));
  render.shadowMap.enabled = !mobile;
  render.shadowMap.type = T.PCFShadowMap;
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 48),
    sphere = new T.SphereGeometry(1, 32, 20),
    loader = new T.TextureLoader();
  const mat = (color, metalness = 0.1, roughness = 0.48) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const gold = mat(0xd19a52, 0.68, 0.29),
    rim = mat(0xffd69b, 0.62, 0.24),
    black = mat(0x201d1b, 0.45, 0.36),
    leather = mat(0x281b19, 0.13, 0.8),
    silver = mat(0xb1a494, 0.65),
    paper = mat(0xd0a46b),
    red = mat(0x862819);
  function group(p, x = 0, y = 0, z = 0, name = "") {
    let o = new T.Group();
    p.add(o);
    o.position.set(x, y, z);
    o.name = name;
    return o;
  }
  function mesh(p, g, m, x, y, z, w = 1, h = 1, d = 1) {
    let o = new T.Mesh(g, m);
    p.add(o);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  const box = (p, m, ...a) => mesh(p, cube, m, ...a),
    ball = (p, m, ...a) => mesh(p, sphere, m, ...a);
  function cyl(p, m, x, y, z, r, h, axis = "y") {
    let o = mesh(p, tube, m, x, y, z, r, h, r);
    if (axis === "z") o.rotation.x = pi / 2;
    if (axis === "x") o.rotation.z = pi / 2;
    return o;
  }
  function canvasMap(w, h, paint) {
    let c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d"));
    let t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function image(p, url, x, y, z, w, h) {
    const mini=url==="art/case.png"?"card-small":url==="art/4.png"?"print-small":url;
    let map = loader.load(mini,initial=>{
      if(url==="art/wall.png"){
        const full=new Image()
        full.fetchPriority="low"
        full.onload=()=>{if(alive){initial.image=full;initial.needsUpdate=true}}
        full.src=url.replace(/^art\/(\w+)\.png$/,"fast/$1.webp")
      }
    });
    map.colorSpace = T.SRGBColorSpace;
    let o = mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
      x,
      y,
      z,
    );
    o.castShadow = false;
    return o;
  }
  function writing(p, txt, x, y, z, w, h, col = "#ffcc83", size = 62) {
    let t = canvasMap(640, 160, (c) => {
      c.fillStyle = col;
      c.font = "bold " + size + "px serif";
      c.textAlign = "center";
      c.fillText(txt, 320, 103,620);
    });
    let o = mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
    o.raycast = () => {};
    o.castShadow = false;
    return o;
  }
  scene.background = new T.Color(0x1e0c08);
  let wall = image(scene, "art/wall.png", -0.5, 0.85, -4.5, 18, 10.13);
  wall.material.color.setScalar(0.58);
  let environment = canvasMap(1024, 512, (c) => {
    c.fillStyle = "#1a0c06";
    c.fillRect(0, 0, 1024, 512);
    for (let j = 0; j < 38; j++) {
      c.fillStyle = ["#ffce87", "#fff2cb", "#824620", "#351715"][j % 4];
      c.fillRect(
        (j * 361) % 1024,
        65 + ((j * 321) % 188),
        3 + (j % 5) * 3,
        70 + (j % 8) * 18,
      );
    }
    c.fillStyle = "#ffd3a3";
    c.fillRect(0, 66, 1024, 17);
    c.fillStyle = "#af623a";
    c.fillRect(0, 330, 1024, 6);
  });
  environment.mapping = T.EquirectangularReflectionMapping;
  scene.environment = environment;
  scene.environmentIntensity = 1.45;
  let grain = canvasMap(512, 512, (c) => {
    for (let j = 0; j < 48000; j++) {
      c.fillStyle = Math.random() > 0.5 ? "#ffe6bd77" : "#38271baa";
      c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
  });
  for (let m of [gold, rim, black, leather]) {
    m.bumpMap = grain;
    m.bumpScale = m === leather ? 0.011 : 0.002;
  }
  let wood = mat(0xffffff, 0.1, 0.49);
  wood.map = canvasMap(1536, 768, (c) => {
    c.fillStyle = "#703a24";
    c.fillRect(0, 0, 1536, 768);
    for (let j = 0; j < 9500; j++) {
      let y = Math.random() * 770,
        x = Math.random() * 1800 - 300;
      c.strokeStyle = j % 2 ? "#ffb36314" : "#10020124";
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + 80, y - 4, x + 160, y + 6, x + 350, y + 1);
      c.stroke();
    }
  });
  woodFinish(wood);
  const wear=metalFinish([black,gold,rim,silver]);
  box(scene, wood, 0, -0.16, 0, 12, 0.32, 5);
  box(scene, gold, 0, -0.1, 2.505, 12, 0.025, 0.015);
  let pad = mat(0x243128, 0.04, 0.78);
  box(scene, pad, 0, 0.009, 0.43, 4, 0.015, 2.82);
  for (let z of [-0.9, 1.76]) box(scene, gold, 0, 0.021, z, 3.85, 0.005, 0.01);
  for (let x of [-1.92, 1.92])
    box(scene, gold, x, 0.021, 0.43, 0.01, 0.005, 2.66);
  let smudge = canvasMap(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#0a0200f5");
    g.addColorStop(0.56, "#0a020099");
    g.addColorStop(1, "#0a020000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  for (let [x, z, w, d] of [
    [-2.24, 0.08, 2.9, 2.32],
    [2.47, 0.21, 3.4, 2.35],
    [0.66, -0.93, 1.55, 1.1],
    [0, 0.76, 2.44, 1.66],
    [-0.84, -0.37, 0.64, 0.74],
  ]) {
    let s = mesh(
      scene,
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: smudge,
        transparent: true,
        depthWrite: false,
      }),
      x,
      0.025,
      z,
    );
    s.rotation.x = -pi / 2;
    s.castShadow = false;
  }
  const sun = new T.DirectionalLight(0xffe4b6, 2.05);
  sun.position.set(5.6, 4.4, 1.7);
  sun.shadow.radius=2.2;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.009;
  scene.add(sun, new T.HemisphereLight(0xffe6ce, 0x987365, 1.14));
  // A strip of light across the desk, broken by the balcony window frame.
  const windowLight=canvasMap(512,256,g=>{
    const grad=g.createLinearGradient(0,0,512,0);
    grad.addColorStop(0,"#ffa35000");grad.addColorStop(.64,"#ffd89296");grad.addColorStop(1,"#ffc68600");
    g.filter="blur(6px)";g.fillStyle=grad;
    for(const y of [9,92,175])g.fillRect(0,y,512,67)
  });
  const lightStrip=mesh(scene,new T.PlaneGeometry(6.2,3.15),new T.MeshBasicMaterial({map:windowLight,transparent:true,depthWrite:false,opacity:.23,blending:T.AdditiveBlending}),3.37,.019,-.21);
  lightStrip.rotation.set(-pi/2,0,.48);lightStrip.raycast=()=>{};lightStrip.castShadow=false;
  const fill = new T.PointLight(0xff9a43, 16, 9);
  fill.position.set(-3, 4, -2);
  scene.add(fill);
  let lamp = group(scene, 0.66, 0, -0.93, "台灯");
  for (let [y, r, h] of [
    [0.065, 0.4, 0.12],
    [0.15, 0.31, 0.08],
    [0.25, 0.17, 0.17],
    [1, 0.05, 1.6],
    [1.61, 0.11, 0.13],
  ])
    cyl(lamp, gold, 0, y, 0, r, h);
  for (let x of [-0.65, 0.65]) {
    cyl(lamp, gold, x, 1.86, 0, 0.033, 0.51);
    ball(lamp, rim, x, 2.1, 0, 0.075, 0.075, 0.075);
  }
  cyl(lamp, gold, 0, 1.63, 0, 0.035, 1.35, "x");
  let shade = mat(0x08452c, 0.28, 0.18);
  ball(lamp, shade, 0, 2.09, 0, 0.68, 0.31, 0.34);
  let bulb = mat(0xffffdb);
  ball(lamp, bulb, 0, 1.91, 0.08, 0.61, 0.115, 0.31);
  let local = new T.PointLight(0xffba60, 7, 4.8);
  local.position.set(0, 1.66, 0.25);
  lamp.add(local);
  const specks=new T.BufferGeometry(),motes=[];
  for(let j=0;j<84;j++)motes.push(Math.sin(j*76)*1.06,(j*.673)%1.73,Math.cos(j*15)*.82+.33);
  const motePositions=new T.Float32BufferAttribute(motes,3);
  specks.setAttribute("position",motePositions);
  const moteLight=new T.PointsMaterial({color:0xffd08b,size:.014,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const airborne=new T.Points(specks,moteLight);
  airborne.raycast=()=>{};lamp.add(airborne);
  let chain = group(lamp, 0.46, 1.91, 0.19);
  cyl(chain, rim, 0, -0.22, 0, 0.009, 0.44);
  ball(chain, gold, 0, -0.45, 0, 0.04, 0.065, 0.04);
  let file = group(scene, -0.08, 0.04, 0.76, "案卷");
  file.rotation.y = -0.17;
  for (let i = 0; i < 6; i++)
    box(
      file,
      i % 2 ? paper : mat(0x90603c),
      0,
      0.018 * i,
      0,
      1.53,
      0.017,
      1.02,
    ).rotation.y = i * 0.018;
  let cover = group(file, 0, 0.125, 0);
  const leaf=new T.PlaneGeometry(1.52,1.01,18,14),xy=leaf.attributes.position;
  const sheet=mesh(file,leaf,mat(0xd6ab70,0,.91),0,.112,0);
  sheet.rotation.x=-pi/2;sheet.material.side=T.DoubleSide;
  const curls=[];
  for(let j=0;j<xy.count;j++){
    const d=Math.max(0,xy.getX(j)-xy.getY(j)-.87);
    if(d>0)curls.push([j,xy.getX(j),xy.getY(j),d*d])
  }
  cover.rotation.x = -pi / 2;
  writing(cover, "刑 侦 案 卷", 0, 0.19, 0.005, 1.2, 0.29, "#371f19", 88);
  writing(
    cover,
    "原 生 之 罪    ·    陆 离",
    0,
    -0.035,
    0.005,
    1.12,
    0.23,
    "#421a13",
  );
  writing(cover, "NO.  001230", 0, -0.32, 0.01, 0.8, 0.16, "#90211d");
  for (let x of [-0.62, 0.62]) box(file, gold, x, 0.13, 0, 0.021, 0.015, 1.02);
  let photo = image(file, "art/case.png", 0.76, 0.146, 0.18, 0.72, 0.48);
  photo.rotation.order = "YXZ";
  photo.rotation.set(-pi / 2, -0.23, 0);
  let writer = group(scene, 2.46, 0.03, 0.21, "打字机");
  writer.rotation.y = -0.34;
  box(writer, black, 0, 0.15, 0, 1.91, 0.28, 1.36);
  box(writer, gold, 0, 0.06, 0, 1.94, 0.025, 1.38);
  box(writer, black, 0, 0.42, -0.32, 1.84, 0.4, 0.65);
  cyl(writer, black, 0, 0.77, -0.44, 0.147, 2.12, "x");
  box(writer, paper, 0, 1.06, -0.55, 1.32, 0.82, 0.03).rotation.x = -0.19;
  writing(writer, "第 十二 场　　夜", 0, 1.25, -0.54, 1.19, 0.21, "#361809");
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 11; j++) {
      let x = (j - 5) * 0.15 + (i % 2) * 0.05,
        z = 0.52 - i * 0.137,
        y = 0.31 + i * 0.059;
      cyl(writer, gold, x, y, z, 0.066, 0.07);
      cyl(writer, black, x, y + 0.038, z, 0.052, 0.012);
    }
  for (let x of [-0.56, 0.56]) {
    cyl(writer, gold, x, 0.64, -0.25, 0.234, 0.04);
    cyl(writer, black, x, 0.67, -0.25, 0.205, 0.04);
    cyl(writer, rim, x, 0.705, -0.25, 0.04, 0.035);
  }
  box(writer, gold, 0, 0.32, 0.65, 0.85, 0.045, 0.075);
  for(const d of [-1,1]){
    cyl(writer,rim,d*1.061,.77,-.44,.132,.052,"x");
    cyl(writer,leather,d*1.124,.77,-.44,.118,.083,"x");
    box(writer,gold,d*.904,.593,-.398,.049,.31,.13);
  }
  const gauge=canvasMap(1024,80,g=>{
    g.fillStyle="#c09552";g.fillRect(0,0,1024,80);g.fillStyle="#381e16";
    g.font="bold 31px Georgia";
    for(let k=0;k<=100;k++){
      g.fillRect(k*10+10,0,3,k%5?18:36);
      if(k%10===0)g.fillText(k,4+k*10,69)
    }
  });
  mesh(writer,new T.PlaneGeometry(1.77,.112),new T.MeshBasicMaterial({map:gauge}),0,.755,-.282);
  const legends=canvasMap(1024,512,g=>{
    g.fillStyle="#ffedc9";g.textAlign="center";g.font="bold 48px Georgia";
    ["ZXCVBNM,./?","ASDFGHJKL:;","QWERTYUIOP$","1234567890-"].forEach((row,i)=>{
      for(let j=0;j<11;j++)g.fillText(row[j],64+j*87+(i%2)*29,467-i*128)
    })
  });
  const keyInk=mesh(writer,new T.PlaneGeometry(1.76,.6),new T.MeshBasicMaterial({map:legends,transparent:true,depthWrite:false}),.025,.449,.315);
  keyInk.rotation.x=-1.978;
  writing(writer, "R E M I N G T O N", 0, 0.51, 0.018, 1, 0.17);
  const machine = group(scene, -2.24, 0, 0.08, "摄影机");
  machine.rotation.y = -0.35;
  for (let [y, r, h] of [
    [0.06, 0.74, 0.11],
    [0.14, 0.63, 0.065],
    [0.23, 0.44, 0.14],
    [0.37, 0.22, 0.21],
  ])
    cyl(machine, y === 0.14 ? gold : black, 0, y, 0, r, h);
  box(machine, black, 0, 0.47, 0, 1.54, 0.12, 0.88);
  box(machine, gold, 0, 0.53, 0, 1.6, 0.034, 0.89);
  box(machine, black, 0, 1.13, -0.16, 1.72, 1.18, 0.54);
  for (let y of [0.58, 1.68]) box(machine, gold, 0, y, 0.2, 1.75, 0.09, 0.46);
  for (let x of [-0.82, 0.82])
    box(machine, black, x, 1.13, 0.21, 0.1, 1.1, 0.45);
  for (let [x, r, h, m] of [
    [0.96, 0.26, 0.31, black],
    [1.14, 0.32, 0.07, gold],
    [1.25, 0.265, 0.19, black],
    [1.38, 0.31, 0.075, rim],
    [1.52, 0.38, 0.22, black],
    [1.64, 0.38, 0.03, gold],
    [1.66, 0.335, 0.02, mat(0x183342, 0.5, 0.12)],
  ])
    cyl(machine, m, x, 1.18, -0.08, r, h, "x");
  let reels = [];
  const dial=canvasMap(1024,128,g=>{
    g.fillStyle="#1b1817";g.fillRect(0,0,1024,128);g.fillStyle="#f9ce89";g.font="bold 48px Georgia";
    for(let i=0;i<64;i++){
      g.fillRect(i*16,0,4,i%4?32:62);
      if(i%8===0)g.fillText(["2","2.8","4","5.6","8","11","16","22"][i/8],i*16+5,112)
    }
  });
  mesh(machine,new T.CylinderGeometry(.382,.382,.159,64,1,true),new T.MeshStandardMaterial({map:dial,roughness:.48}),1.52,1.18,-.08).rotation.z=-pi/2;
  for(const x of [1.187,1.213,1.239,1.265,1.291,1.317])cyl(machine,leather,x,1.18,-.08,.274,.014,"x");
  function reel(p, x, y, z, r) {
    let o = group(p, x, y, z);
    reels.push(o);
    let shape = new T.Shape();
    shape.absarc(0, 0, r, 0, 2 * pi, false);
    for (let i = 0; i < 5; i++) {
      let a = (i * 2 * pi) / 5,
        h = new T.Path();
      h.absarc(
        Math.sin(a) * r * 0.58,
        Math.cos(a) * r * 0.58,
        r * 0.265,
        0,
        pi * 2,
        true,
      );
      shape.holes.push(h);
    }
    let plate = new T.ExtrudeGeometry(shape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelSize: 0.009,
      bevelThickness: 0.008,
      bevelSegments: 2,
      curveSegments: 24,
    });
    cyl(o, leather, 0, 0, 0, r * 0.94, 0.123, "z");
    for (let d of [-0.097, 0.068]) mesh(o, plate, gold, 0, 0, d);
    cyl(o, rim, 0, 0, 0, r * 0.18, 0.25, "z");
    cyl(o, black, 0, 0, 0.131, r * 0.084, 0.04, "z");
    return o;
  }
  for (let x of [-0.61, 0.61]) {
    box(machine, black, x, 1.88, 0, 0.19, 0.59, 0.16);
    reel(machine, x, 2.16, 0.09, 0.59);
  }
  let hinge = group(machine, -0.89, 1.13, 0.48, "舱盖");
  const patina=canvasMap(512,384,g=>{
    g.fillStyle="#272222";g.fillRect(0,0,512,384);
    for(let k=0;k<12000;k++){
      g.fillStyle=k%2?"#a8795030":"#09050662";
      g.fillRect(Math.random()*512,Math.random()*384,2,2)
    }
    g.strokeStyle="#c894613d";
    for(let i=0;i<120;i++){
      const x=Math.random()*512,y=i%2?14+Math.random()*18:352+Math.random()*14;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*26,y-4);g.stroke()
    }
  });
  const casing=leather.clone();casing.map=patina;
  box(hinge, casing, 0.89, 0, 0, 1.78, 1.14, 0.09);
  for (let y of [-0.51, 0.51])
    box(hinge, gold, 0.89, y, 0.054, 1.72, 0.026, 0.024);
  for (let x of [0.064, 1.71]) {
    box(hinge, gold, x, 0, 0.054, 0.027, 1.03, 0.024);
    for (let y of [-0.45, 0.45])
      cyl(hinge, rim, x, y, 0.078, 0.026, 0.024, "z");
  }
  box(hinge, black, 0.88, 0.02, 0.06, 1.19, 0.56, 0.038);
  writing(hinge, "C I N É M A", 0.89, 0.073, 0.09, 1.12, 0.31, "#efcd87", 86);
  writing(hinge, "35 MM   •   N° 1230", 0.88, -0.102, 0.091, 0.85, 0.16);
  let latch = group(hinge, 1.6, 0, 0.12, "锁扣");
  cyl(latch, gold, 0, 0, 0, 0.09, 0.11, "z");
  box(latch, rim, 0, 0, 0.08, 0.065, 0.32, 0.068);
  let spool = reel(machine, 0.31, 1.13, 0.26, 0.372);
  spool.name = "片盘";
  reel(machine, -0.44, 1.14, 0.26, 0.282);
  let strip = group(machine, 0.48, 1.19, 0.39, "胶片");
  // One flexible emulsion ribbon. UVs stay fixed to the film during extraction.
  const pieces=Array.from({length:25},()=>group(strip));
  let frames=loader.load("card-small");
  const ribbon=new T.PlaneGeometry(1,1,120,16);
  const filmInk=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{frameTex:{value:frames},front:{value:1.2},extent:{value:1},clock:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform sampler2D frameTex;uniform float front,extent,clock;
    float hash(vec2 p){return fract(sin(dot(p,vec2(43.21,91.07)))*13451.4);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 uv=vec2(v.x*extent,v.y);
      float y=min(uv.y,1.-uv.y);
      vec2 hole=abs(vec2(fract(uv.x*32.)-.5,y-.073));
      if(length(max(hole-vec2(.17,.023),0.))<.014)discard;
      vec2 p=uv*vec2(36.,6.);
      float n=noise(p)*.064+noise(p*3.)*.024+noise(p*11.)*.011;
      float d=front-uv.x+n-.052+sin(uv.y*11.+clock*3.)*.013;
      if(d<0.)discard;
      float x=fract(uv.x*8.);
      vec3 col=vec3(.114,.064,.033);
      if(y>.14&&x>.038&&x<.962){
        vec3 frame=texture2D(frameTex,vec2(.12+.72*x+.012*floor(uv.x*8.),uv.y)).rgb;
        col=vec3(1.,.79,.49)*(.07+.76*dot(frame,vec3(.25,.64,.11)));
      }
      col+=.07*pow(.5+.5*sin(uv.x*12.+uv.y*.8),6.);
      col=mix(vec3(.055,.024,.019)+.08*hash(floor(p*16.)),col,smoothstep(.018,.068,d));
      col+=vec3(1.,.19,.016)*exp(-d*95.)*2.1+vec3(1.,.75,.2)*exp(-d*285.)*1.7;
      gl_FragColor=vec4(col,1.);
    }`});
  const filmMesh=mesh(strip,ribbon,filmInk,0,0,0);
  filmMesh.frustumCulled=false;filmMesh.castShadow=false;
  function curveFilm(t,burn){
    const front=state==="burn"?1.052-burn*1.12:1.3;
    filmInk.uniforms.front.value=front;
    filmInk.uniforms.extent.value=pull;
    filmInk.uniforms.clock.value=t*.001;
    const pos=ribbon.attributes.position,uv=ribbon.attributes.uv;
    for(let i=0;i<=120;i++){
      const u=i/120*pull, curl=state==="burn"?Math.exp(-Math.max(0,front-u)*16):0;
      const x=1.47*u-.064*curl,y=filmY*u+.12*Math.sin(u*4)+.085*curl,z=.13+.51*u+.09*Math.sin(u*5)+.105*curl;
      if(i%5===0)pieces[i/5].position.set(x,y,z);
      const twist=u*.36+curl*1.65, slope=(filmY+.48*Math.cos(4*u))/1.47;
      for(let j=0;j<=16;j++){
        const k=j*121+i,w=(uv.getY(k)-.5)*.25;
        pos.setXYZ(k,x-w*slope,y+w*Math.cos(twist)+curl*.014*Math.sin(17*w+t*.006),z+w*Math.sin(twist));
      }
    }
    pos.needsUpdate=true;
    ribbon.computeBoundingSphere();ribbon.computeBoundingBox();
  }
  const matches = group(scene, -1.24, 0.106, 1.55, "火柴盒");
  matches.rotation.y = -0.23;
  for (let d of [-1, 1]) {
    box(matches, red, 0, d * 0.096, 0, 0.74, 0.018, 0.45);
    box(matches, red, 0, 0, d * 0.216, 0.74, 0.18, 0.018);
  }
  box(matches, paper, 0, 0.109, 0, 0.68, 0.01, 0.4);
  writing(matches, "星 火", 0, 0.12, 0, 0.59, 0.29, "#982b15", 126).rotation.x =
    -pi / 2;
  box(matches, leather, 0, 0, 0.228, 0.71, 0.146, 0.012);
  for (let i = 0; i < 18; i++)
    box(
      matches,
      gold,
      i * 0.038 - 0.33,
      0,
      0.237,
      0.009,
      0.09,
      0.006,
    ).rotation.z = -0.4;
  const drawer = group(matches);
  box(drawer, paper, 0, -0.059, 0, 0.73, 0.035, 0.4);
  const stock = [];
  for (let d of [-1, 1]) {
    box(drawer, paper, 0, -0.024, d * 0.196, 0.72, 0.08, 0.008);
    box(drawer, paper, d * 0.36, -0.024, 0, 0.01, 0.08, 0.396);
  }
  for (let i = 0; i < 6; i++) {
    const row = group(drawer);
    stock.push(row);
    let z = 0.061 * i - 0.155;
    box(row, wood, 0, -0.012, z, 0.63, 0.023, 0.024);
    ball(row, red, 0.3, -0.012, z, 0.041, 0.028, 0.026);
  }
  const stick = group(scene, -0.6, 0.26, 0.84, "火柴");
  box(stick, paper, 0.26, 0, 0, 0.55, 0.026, 0.03);
  ball(stick, red, 0, 0, 0, 0.055, 0.042, 0.042);
  const glow = new T.PointLight(0xff7e24, 0, 2.7);
  scene.add(glow);
  let match = 0,
    matchAim = new V(),
    moveMatch = false;
  const embers = new T.BufferGeometry(),
    xyz = new Float32Array(420 * 3),
    rgb = new Float32Array(xyz.length);
  embers.setAttribute("position", new T.BufferAttribute(xyz, 3));
  embers.setAttribute("color", new T.BufferAttribute(rgb, 3));
  let sparks = new T.Points(
    embers,
    new T.PointsMaterial({
      size: 0.025,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
      map: canvasMap(32, 32, (c) => {
        let g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
        g.addColorStop(0, "white");
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(0, 0, 32, 32);
      }),
    }),
  );
  sparks.frustumCulled = false;
  sparks.raycast = () => {};
  scene.add(sparks);
  function handleMatch() {
    if (match < 2) {
      match++;
      if (match === 2)
        stick.position.copy(matches.localToWorld(new V(0.55, 0.19, 0.25)));
      api.tone(match === 3 ? 960 : 330, 0.12);
    }
  }
  const fireSheet=mesh(scene,new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{now:{value:0},wide:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float now,wide;
    void main(){
      float y=v.y,x=v.x-.5+.12*y*sin(now*11.+y*7.)+.06*y*sin(now*17.-y*8.);
      float wave=.12*sin(x*33.+now*9.-y*6.)+.08*sin(x*47.-now*12.+y*4.)+.04*cos(x*81.+now*13.);
      float b=.59+.07*sin(now*11.)+wide*wave-y-pow(abs(x)*2.45,1.55);
      float a=smoothstep(-.06,.085,b)*smoothstep(.05,.2,y);
      gl_FragColor=vec4(mix(vec3(1.,.19,.008),vec3(1.,.97,.63),smoothstep(0.,.46,b)),a);
    }`
  }),0,0,0);
  fireSheet.castShadow=false;fireSheet.raycast=()=>{};
  function fireTick(t, f, burn) {
    matches.visible = state !== "print";
    drawer.position.x += ((match ? 0.42 : 0) - drawer.position.x) * f;
    stock[5].visible = match < 2;
    stick.visible = state === "out" && match >= 2;
    if (!moveMatch) {
      const rest = match === 3 ? matchAim.set(-0.88,0.8,1.13)
        : matchAim.set(-2.2,0.46,2.08);
      stick.position.lerp(rest, f);
      stick.rotation.y = 0;
      stick.rotation.z = match === 3 ? -0.6 : 0.18;
    }
    const lit = stick.visible && match === 3,
      fire = state === "burn" && burn < 1;
    sparks.visible = lit || fire;
    if (!sparks.visible) {
      fireSheet.visible=false;
      glow.intensity = 0;
      return;
    }
    if (fire) {
      const k=T.MathUtils.clamp((1.052-burn*1.12)*24,0,23.999);
      glow.position.copy(pieces[Math.floor(k)].position).lerp(pieces[Math.ceil(k)].position,k%1);
      strip.localToWorld(glow.position);
    }
    else glow.position.copy(stick.position);
    fireSheet.visible=true;
    fireSheet.position.copy(glow.position);
    fireSheet.position.z+=.05;
    fireSheet.position.y+=fire?.155:.083;
    fireSheet.scale.set(fire?.49:.155,fire?.44:.225,1);
    fireSheet.material.uniforms.now.value=t*.001;
    fireSheet.material.uniforms.wide.value=fire?1:0;
    glow.intensity = (fire ? 3 : 1.1) * (0.95 + 0.15 * Math.sin(t * 0.048));
    sparks.position.copy(glow.position);
    for (let i = 0; i < 420; i++) {
      let a = (t * (0.0012 + (i % 5) * 0.0003) + i * 0.618) % 1,
        r = (fire ? 0.124 : 0.032) * (i % 8 === 0 ? 3 : 1),
        j = i * 3;
      xyz[j] =
        r *
        (Math.sin(i * 387) * (1 - a * 0.6) +
          Math.sin(t * 0.009 + i * 0.01) * a);
      xyz[j + 1] = a * (fire ? 0.59 : 0.22) * (i % 8 === 0 ? 1.75 : 1);
      xyz[j + 2] = r * Math.cos(i * 23);
      rgb[j] = (1 - a) * 1.7;
      rgb[j + 1] = (1 - a) ** 3 * 0.83;
      rgb[j + 2] = 0.09 * (1 - a) ** 4;
    }
    embers.attributes.position.needsUpdate =
      embers.attributes.color.needsUpdate = true;
  }

  for (let j = 0; j < 3; j++) {
    let x = -3.4 + j * 0.025;
    cyl(scene, silver, x, 0.1 + j * 0.18, 1.16, 0.54, 0.16);
    cyl(scene, gold, x, 0.18 + j * 0.18, 1.16, 0.555, 0.027);
  }
  let windowFrame = group(scene, 6, 1.23, -1.55, "阳台门");
  windowFrame.rotation.y = -0.74;
  image(windowFrame, "art/3.png", 0, 0, -0.42, 10.2, 5.85);
  let doors = [];
  for (let sign of [-1, 1]) {
    let p = group(windowFrame, sign * 2.3, 0, 0);
    doors.push(p);
    for (let i of [0, 1, 2])
      box(p, wood, -sign * i * 1.15, 0, 0, 0.103, 5.9, 0.14);
    for (let y of [-2.8, -1.4, 0, 1.4, 2.8])
      box(p, wood, -sign * 1.15, y, 0, 2.32, 0.09, 0.15);
    cyl(p, gold, -sign * 2.13, -0.05, 0.12, 0.035, 0.48);
  }

  const vault = group(scene, -4.42, 0.02, -0.57, "片库锁");
  vault.rotation.y = 0.25;
  const enamel = mat(0x1b3232, 0.4, 0.37);
  box(vault, black, 0, 0.92, -0.38, 1.8, 1.84, 0.28);
  for (let x of [-0.86, 0.86]) box(vault, enamel, x, 0.92, 0, 0.16, 1.84, 0.84);
  for (let y of [0.08, 1.76]) box(vault, enamel, 0, y, 0, 1.7, 0.16, 0.84);
  let lid = group(vault, -0.78, 0.92, 0.43);
  box(lid, enamel, 0.78, 0, 0, 1.55, 1.52, 0.14);
  for (let y of [-0.68, 0.68]) box(lid, gold, 0.78, y, 0.085, 1.43, 0.02, 0.01);
  for (let x of [0.08, 1.48]) box(lid, gold, x, 0, 0.085, 0.02, 1.38, 0.01);
  writing(lid, "私 人 片 库", 0.78, 0.46, 0.094, 1.19, 0.28);
  writing(lid, "排　　　　座", 0.78, -0.27, 0.1, 1.22, 0.26);
  let digits = [0, 0, 0, 0],
    knobs = [],
    numbers = [];
  let unlocked = localStorage.getItem("reelSecret") === "yes",
    exposed = localStorage.getItem("reelPrint") === "yes";
  for (let i = 0; i < 4; i++) {
    let dial = group(
      lid,
      0.26 + i * 0.322 + (i > 1 ? 0.08 : 0),
      0.074,
      0.115,
      "dial" + i,
    );
    knobs.push(dial);
    cyl(dial, rim, 0, 0, 0, 0.146, 0.112, "z");
    cyl(dial, black, 0, 0, 0.06, 0.124, 0.024, "z");
    numbers.push(writing(dial, "0", 0, 0, 0.079, 0.65, 0.237, "#ffe3a8", 129));
  }
  function dialTurn(i, d = 1) {
    if (unlocked) return;
    digits[i] = (digits[i] + d + 10) % 10;
    let n = numbers[i];
    n.material.map.dispose();
    n.geometry.dispose();
    n.material.dispose();
    n.removeFromParent();
    numbers[i] = writing(
      knobs[i],
      String(digits[i]),
      0,
      0,
      0.079,
      0.65,
      0.237,
      "#ffe3a8",
      129,
    );
    api.tone(265 + i * 42, 0.078);
    if (digits.join("") === "1230") {
      unlocked = true;
      localStorage.setItem("reelSecret", "yes");
      api.tone(879, 0.7);
    }
  }
  let negative = group(vault, 0, 0.91, 0.12, "底片");
  box(negative, gold, 0, 0, 0, 1.1, 0.83, 0.04);
  let print = image(negative, "art/4.png", 0, 0, 0.025, 0.98, 0.68);
  print.material.color.setScalar(0.28);
  let printTable = group(scene, 0.43, 0.056, -0.31, "洗印");
  printTable.rotation.x = -pi / 2;
  box(printTable, paper, 0, 0, 0, 0.88, 0.57, 0.02);
  let memory = image(printTable, "art/4.png", 0, 0.02, 0.013, 0.82, 0.464);
  writing(printTable, "12  /  30", 0, -0.236, 0.016, 0.32, 0.061, "#54200e");
  let printing = false;
  const gallery = group(scene, -13, 1.8, -1.8);
  gallery.visible = false;
  let wallX = 0,
    selected = -1,
    frames3 = [];
  const column=i=>i%10+(i>=30?1:0)-4.5
  let openedNames = new Set(
    JSON.parse(localStorage.getItem("watchedRoles") || "[]"),
  );
  let wallReady = false;
  async function prepare() {
    if (wallReady) return;
    wallReady = true;
    box(gallery, wood, 0, 0, -0.22, 25, 10, 0.35);
    for (let y of [-2.65, -2.61, 2.61, 2.65])
      box(gallery, gold, 0, y, 0, 24, 0.036, 0.04);
    for (let x = -10; x <= 10; x += 1.21)
      box(gallery, black, x, 0, -0.023, 0.023, 9, 0.03);
    const pics = {
      "万虎": "fast/solo01.webp",
      "包朗": "fast/r1.webp",
      "周欢歌": "fast/r2.webp",
      "孙宇强": "fast/r3.webp",
      "小岛幸夫": "fast/r4.webp",
      "山鸡": "fast/solo00.webp",
      "明浩": "fast/r6.webp",
      "李家辉": "fast/r7.webp",
      "苏三省": "fast/solo10.webp",
      "萧宏": "fast/r9.webp",
      "袁华": "fast/r10.webp",
      "邹志勇": "fast/solo02.webp",
      "郑传宗": "fast/r12.webp",
      "陆离": "fast/r13.webp",
      "商细蕊": "fast/r14.webp",
      "金啸天": "fast/r15.webp",
      "承瑞贝勒": "fast/r16.webp",
      "素水": "fast/r17.webp",
      "高酋": "fast/solo11.webp",
      "大河原": "fast/solo35.webp",
      "疯马": "fast/r20.webp",
      "杨十月": "fast/r21.webp",
      "唐僧／金蝉子": "fast/solo12.webp",
      "十二少": "fast/solo24.webp",
      "托尼": "fast/solo23.webp",
      "威廉": "fast/solo07.webp",
      "傅子遇": "fast/solo06.webp",
      "出租车司机": "fast/r32.webp",
      "金毛": "fast/r33.webp",
      "郎兴": "fast/solo04.webp",
      "乔慕渔": "fast/solo08.webp",
      "光绪帝": "fast/solo31.webp",
      "刘星": "fast/solo30.webp",
      "卡西法": "fast/solo29.webp",
      "青年周东海": "fast/solo25.webp",
      "大华哥": "fast/solo20.webp",
      "渔夫": "fast/solo13.webp",
      "艾青": "fast/solo03.webp"
};
    if (!alive) return;
    credits.forEach(([year, n, title], i) => {
      const o = group(gallery, 0, 0, 0.05, "role" + i),
        edge = mat(0x985821, 0.56);
      box(o, edge, 0, 0, 0, 0.88, 1.18, 0.064);
      box(o, black, 0, 0, 0.037, 0.825, 1.125, 0.03);
      let path = pics[n];
      if (path) {
        let pic = image(o, path, 0, 0.148, 0.063, 0.54, 0.72);
        pic.material.map.onUpdate = function () {
          let ratio = this.image.width / this.image.height;
          this.repeat.set(Math.min(1, 0.75 / ratio), Math.min(1, ratio / 0.75));
          this.offset.set((1 - this.repeat.x) / 2, (1 - this.repeat.y) * 0.72);
          this.updateMatrix();
          this.onUpdate = null;
        };
      } else {
        box(o, leather, 0, 0.148, 0.062, 0.54, 0.72, 0.011);
        writing(o, String(year), 0, 0.175, 0.077, 0.54, 0.15, "#c3935d", 112);
        writing(o, "待 入 影", 0, 0.054, 0.078, 0.43, 0.105, "#ab8456", 80);
      }
      writing(
        o,
        n,
        0,
        -0.314,
        0.076,
        0.78,
        0.15,
        "#ffedc1",
        Math.min(110, 585 / n.length),
      );
      const label = year + "  ·  " + title;
      writing(
        o,
        label,
        0,
        -0.46,
        0.078,
        0.789,
        0.145,
        "#e0ba88",
        Math.min(65, 790 / (title.length + 4)),
      );
      let light = ball(o, edge, 0.362, -0.311, 0.083, 0.018, 0.018, 0.018);
      
      const shine=group(o,0,0,.1)
      const gleam=new T.MeshBasicMaterial({color:0xffefae,transparent:true})
      for(const [x,y] of [[-.416,.562],[.416,-.562],[.416,.28]]){
        const glint=group(shine,x,y,0)
        for(let j=0;j<2;j++){
          const ray=mesh(glint,new T.OctahedronGeometry(.078),gleam,0,0,0)
          ray.scale.set(.16,1,.1);ray.rotation.z=j*Math.PI/2
        }
      }
      shine.visible=false
      frames3.push({o,edge,path,light,shine,gleam});
    });
  }
  function galleryMove() {
    let max = Math.max(0.5, 6.18 - Math.min(5.5, cam.aspect * 2.62));
    wallX = T.MathUtils.clamp(wallX, -max, max);
  }

  let viewer
  function dismiss(){
    if(viewer){viewer.close();viewer.remove();viewer=null}
    selected=-1
  }
  function readPhoto(k){
    dismiss()
    if(k<0)return
    selected=k
    const [year,name,title]=credits[k],path=frames3[k].path
    const panel=viewer=document.createElement('dialog')
    panel.className='roleView'
    panel.innerHTML='<div class="caption">'+year+'　·　《'+title+'》</div><strong>'+name+'</strong><div class="still"><img alt="'+name+'"></div><small aria-live="polite"></small><div class="roleActions"><button class="watch"></button><button class="put">放回相框</button></div>'
    host.append(panel)
    panel.showModal()
    const pic=panel.querySelector('img'),note=panel.querySelector('small'),mark=panel.querySelector('.watch')
    function sync(){
      const on=openedNames.has(name)
      panel.classList.toggle('lit',on)
      mark.setAttribute('aria-pressed',String(on))
      mark.textContent=on?'已点亮 · 取消':'看过 · 点亮徽章'
    }
    sync()
    mark.onclick=()=>{
      if(openedNames.has(name))openedNames.delete(name)
      else {openedNames.add(name);api.tone(880);setTimeout(()=>api.tone(1320),125)}
      sync()
      localStorage.setItem('watchedRoles',JSON.stringify([...openedNames]))
    }
    panel.querySelector('.put').onclick=dismiss
    panel.oncancel=e=>{e.preventDefault();dismiss()}
    if(path){
      const big=new Image()
      note.textContent='正在取出大图…'
      pic.src=asset(path)
      big.onload=()=>{
        if(viewer!==panel)return
        pic.src=big.src
        note.textContent=big.naturalWidth+' × '+big.naturalHeight+(Math.max(big.naturalWidth,big.naturalHeight)<1000?'　·　小图 · 轻触放大':'　·　轻触放大')
        pic.onclick=()=>panel.classList.toggle('zoom')
      }
      big.onerror=()=>{note.textContent='大图加载中断，轻触照片重试';pic.onclick=()=>{note.textContent='重新载入…';big.src=big.src.split('?')[0]+'?r='+Date.now()}}
      big.fetchPriority='high'
      big.src=path.replace('fast/','hd/')
    }else{
      pic.replaceWith(document.createTextNode('剧照待补'))
      note.textContent='看过这部作品，也可以点亮徽章'
    }
  }
  function wallView(f) {
    gallery.visible = true;
    prepare();
    galleryMove();
    let center = gallery.position.x + wallX;
    target.set(center, 1.8, 7.3);
    look.set(center, 1.8, -1.8);
    frames3.forEach(({ o, edge }, k) => {
      const on = openedNames.has(credits[k][1]);
      const {shine,gleam}=frames3[k]
      shine.visible=on
      edge.emissive.setHex(on?0xffac43:0x160804)
      if(on){
        const t=performance.now()*.003+k
        edge.emissiveIntensity=.71+.19*Math.sin(t)
        shine.children.forEach((star,j)=>star.scale.setScalar(.75+.62*Math.sin(t+j*2)))
      }
      o.position.set(column(k)*.987,(1.5-Math.floor(k/10))*1.25,.05);
    });
    if (selected >= 0) {
      const [year, n, title] = credits[selected];
      messages.gallery =
        year +
        "　·　" +
        n +
        "　《" +
        title +
        "》" +
        (frames3[selected]?.path ? "" : "　／　角色照待补") +
        "　·　轻触放回";
    } else
      messages.gallery =
        "已点亮　" +
        openedNames.size +
        " / " +
        credits.length +
        "　·　按年份排列　·　横滑浏览";
  }
  const imported = [],
    hands = [];
  let clockReverse = false;
  async function props() {
    const { GLTFLoader } = await import("./art/GLTFLoader.js");
    let gltf = new GLTFLoader();
    async function mount(key, name, x, y, z, width, rx, ry) {
      await loadProp(key);let { scene: model } = await gltf.loadAsync(
        "art/props/" + key + "/model.gltf",
      );
      if (!alive) return;
      let root = group(scene, x, y, z, name);
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
        if (/_hand$/.test(o.name))
          hands.push([
            o,
            o.name.includes("second")
              ? 1
              : o.name.includes("minute")
                ? 1 / 60
                : 1 / 720,
          ]);
        o.name = "";
      });
      root.add(model);
      root.updateMatrixWorld(true);
      model.rotation.set(rx, ry, 0, "YXZ");
      root.updateMatrixWorld(true);
      let b = new T.Box3().setFromObject(model),
        size = b.getSize(new V()),
        center = b.getCenter(new V());
      model.position.add(new V(x - center.x, y - b.min.y, z - center.z));
      root.scale.setScalar(width / Math.max(size.x, size.y, size.z));
      imported.push(root);
      root.updateMatrixWorld(true);
    }
    await Promise.all([
      mount("book_encyclopedia_set_01", "藏书", -1.15, 0.03, -1.76, 2.25, 0, 0),
      mount(
        "magnifying_glass_01",
        "放大镜",
        1.46,
        0.06,
        1.24,
        0.98,
        -pi / 2,
        -0.7,
      ),
      mount(
        "vintage_pocket_watch",
        "怀表",
        -1.35,
        0.04,
        1.43,
        0.59,
        -pi / 2,
        0.35,
      ),
    ]);
  }
  props().catch(console.error);

  let state = "desk",
    progress = 0,
    pull = 0,
    hingeAngle = 0,
    spin = -0.35,
    pan = 0,
    tilt = 0,
    px = 0,
    py = 0,
    down,
    frame,
    previous = 0,
    elapsed = 0,
    alive = true,
    light = true,
    filmY = 0;
  const view = new V(0, 1, 0),
    target = new V(),
    look = new V(),
    ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    surface = render.domElement,
    hint = host.querySelector("output"),
    nav = host.querySelector("nav");
  cam.position.set(0, 3.46, 8.4);
  function prompt(s) {
    if (hint.textContent !== s) hint.textContent = s;
  }
  function mode(next) {
    if (next !== "gallery") {
      gallery.visible = false;
      dismiss();
    }
    if (next !== "out") match = 0;
    moveMatch = false;
    state = next;
    host.classList.toggle("wallOpen",next==="gallery");
    hint.style.bottom = next === "out" ? "auto" : "";
    hint.style.top = next === "out" ? "max(70px, 11%)" : "";
    elapsed = 0;
    nav.hidden = !["desk", "window"].includes(next);
    host.querySelector(".backDesk").hidden = !nav.hidden;
    api.tone(180, 0.11);
    if (next === "desk") {
      spin = -0.35;
      pull = filmY = pan = tilt = 0;
    }
    if (next === "inspect") {
      spin = -0.15;
      pull = filmY = 0;
    }
    if (next === "open") spin = -0.12;
    if (next === "window") pan = 0;
  }
  function inspect() {
    mode("inspect");
  }
  // Measure the projected wooden shaft in CSS pixels, including the red tip.
  function pixel(point) {
    const r = surface.getBoundingClientRect(), q = point.clone().project(cam);
    return new T.Vector2(r.left+(q.x+1)*r.width/2,r.top+(1-q.y)*r.height/2);
  }
  function onMatch(e) {
    if (state !== "out" || !stick.visible) return false;
    const start = pixel(stick.position), end = pixel(stick.localToWorld(new V(.535,0,0)));
    const line = end.sub(start), d = new T.Vector2(e.clientX,e.clientY).sub(start);
    const u = T.MathUtils.clamp(d.dot(line)/Math.max(1,line.lengthSq()),0,1);
    return d.distanceTo(line.multiplyScalar(u)) <= (e.pointerType==="touch" ? 18 : 10);
  }
  function hit(e) {
    if (onMatch(e)) return "火柴";
    mouse.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
    ray.setFromCamera(mouse, cam);
    let obj = ray.intersectObjects(scene.children, true).find(({ object }) => {
      for (let a = object; a; a = a.parent) if (!a.visible) return false;
      return true;
    })?.object;
    while (obj) {
      if (
        obj.name &&
        (!["舱盖", "锁扣", "片盘", "胶片"].includes(obj.name) ||
          state !== "desk")
      )
        return obj.name;
      obj = obj.parent;
    }
  }
  let labels = {
    藏书: "走进角色回廊",
    放大镜: "陆离　·　复核现场",
    怀表: "拿起怀表",
    片库锁: "私人片库　·　查看锁盘",
    底片: "查看底片",
    洗印: "查看照片",
    摄影机: "小岛幸夫   /   检查摄影机",
    案卷: "陆离   /   拆开案卷",
    打字机: "李家辉   /   坐到打字机前",
    台灯: "拉动灯绳",
    阳台门: "走近阳台门",
    火柴盒: "火柴盒　·　与摄影机一起检查",
  };
  let hover = "";
  surface.onpointerdown = (e) => {
    if (down) return;
    surface.setPointerCapture(e.pointerId);
    down = {
      at: performance.now(),
      wallX,
      x: e.clientX,
      y: e.clientY,
      key: hit(e), pointer: e.pointerId,
      pan,
      spin,
      tilt,
      pull,
    };
    if (down.key === "火柴" && stick.visible) {
      moveMatch = true;
      down.grip = pixel(stick.position).sub(new T.Vector2(e.clientX,e.clientY));
      down.depth = Math.max(2.08,stick.position.z);
      surface.style.cursor = "grabbing";
    }
  };
  surface.onpointermove = (e) => {
    if (down && e.pointerId !== down.pointer) return;
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    if (!down) {
      hover = hit(e);
      surface.style.cursor = hover ? "pointer" : "grab";
      return;
    }
    let dx = e.clientX - down.x,
      dy = e.clientY - down.y;
    if (state === "desk") {
      pan = T.MathUtils.clamp(down.pan - (dx / innerWidth) * 5, -3.7, 4.3);
      tilt = T.MathUtils.clamp(down.tilt + (dy / innerHeight) * 2, -0.54, 0.56);
    }
    if (state === "gallery" && selected<0 && Math.hypot(dx,dy)>7) {
      down.panning = true;
      wallX = down.wallX - (dx / innerHeight) * 5.7;
    }
    if (state === "inspect") spin = down.spin + dx * 0.01;
    if (state === "out" && down.key?.startsWith("火柴")) {
      if (!down.grip) return;
      const tip = new T.Vector2(e.clientX,e.clientY).add(down.grip);
      const r = surface.getBoundingClientRect();
      mouse.set(2*(tip.x-r.left)/r.width-1,1-2*(tip.y-r.top)/r.height);
      ray.setFromCamera(mouse,cam);
      ray.ray.at((down.depth-ray.ray.origin.z)/ray.ray.direction.z,stick.position);
      if (match === 2) {
        const start = pixel(matches.localToWorld(new V(-.35,0,.24)));
        const line = pixel(matches.localToWorld(new V(.35,0,.24))).sub(start);
        const d = tip.clone().sub(start);
        const u = T.MathUtils.clamp(d.dot(line)/line.lengthSq(),0,1);
        if (d.distanceTo(line.clone().multiplyScalar(u)) < Math.max(9,line.length()*.11)) {
          down.origin ??= u;
          if (Math.abs(u-down.origin) > .28) {
            match=3;
            api.tone(970,.13);
          }
        } else down.origin=null;
      }
      return;
    }
    if (state === "out" && match >= 2 && !["胶片","片盘","摄影机","舱盖"].includes(down.key)) return;
    if (state === "open" || state === "out") {
      pull = T.MathUtils.clamp(
        down.pull + dx / Math.min(innerWidth * 0.32, innerHeight * 0.51),
        0,
        1,
      );
      filmY = T.MathUtils.clamp((-dy / innerHeight) * 2.5, -0.9, 0.8);
    }
  };
  function click(name) {
    if(state==="desk"&&["藏书","案卷","放大镜"].includes(name))api.foley("paper");
    if (state === "gallery") {
      if (selected >= 0) readPhoto(-1);
      else if (name?.startsWith("role")) readPhoto(+name.slice(4));
      return;
    }
    if (state === "watch") {
      clockReverse = !clockReverse;
      api.tone(480);
      return;
    }
    if (state === "desk") {
      if (name === "藏书") return mode("gallery");
      if (name === "放大镜") return mode("case");
      if (name === "怀表") return mode("watch");
    }
    if (state === "safe" && name?.startsWith("dial")) {
      dialTurn(+name.slice(4));
      return;
    }
    if (state === "safe" && unlocked && name === "底片") {
      printing = true;
      mode("print");
      return;
    }
    if (state === "print") {
      light = !light;
      api.tone(210);
      return;
    }
    if (state === "desk") {
      if (name === "片库锁" || name === "底片" || name?.startsWith("dial"))
        mode("safe");
      if (name === "洗印") mode("print");
      if (name === "摄影机" || name === "火柴盒") inspect();
      if (name === "台灯") {
        light = !light;
        api.tone(330, 0.08);
        chain.position.y = 1.81;
      }
      if (name === "案卷") mode("case");
      if (name === "打字机") mode("type");
      if (name === "阳台门") mode("window");
    } else if (state === "window") mode("walk");
    else if (state === "inspect" && ["舱盖", "锁扣", "摄影机"].includes(name))
      mode("open");
    else if (state === "open" && name) {
      pull = 1;
      mode("out");
    } else if (state === "out" && name?.startsWith("火柴")) handleMatch();
    else if (state === "out" && name === "胶片" && match === 3) mode("burn");
    else if (
      state === "out" &&
      ["片盘", "摄影机", "舱盖", "胶片"].includes(name)
    ) {
      pull = 0;
      mode("run");
    }
  }
  surface.onpointerup = (e) => {
    if (!down || e.pointerId !== down.pointer) return;
    surface.style.cursor = "grab";
    let dx = e.clientX - down.x,
      dy = e.clientY - down.y;
    if (state === "gallery" && down.panning) {down=null;return}
    if (
      state === "safe" &&
      down.key?.startsWith("dial") &&
      Math.abs(dy) > 8
    )
      dialTurn(+down.key.slice(4), dy < 0 ? 1 : -1);
    else if (Math.hypot(dx, dy) < 8) {
      moveMatch = false;
      click(down.key);
    } else if (state === "out" && down.key?.startsWith("火柴")) {
      moveMatch = false;
      if (match === 3) {
        if (
          (down.grip && pieces.some(p => pixel(p.getWorldPosition(new V())).distanceTo(pixel(stick.position)) < Math.max(16,innerHeight*.045))) ||
          pieces.some(
            (p) =>
              p.getWorldPosition(new V()).distanceTo(stick.position) < 0.28,
          )
        )
          mode("burn");
      } else handleMatch();
    } else if (state === "open" || state === "out") {
      if (state === "out" && match >= 2 && !["胶片","片盘","摄影机","舱盖"].includes(down.key)) { down=null; return; }
      if (state === "out" && dx < -28 && dy < 25) {
        pull = 0;
        mode("run");
      } else if (pull > 0.24) {
        pull = 1;
        mode("out");
      } else pull = 0;
    }
    down = null;
  };
  surface.onpointercancel = () => { down=null; moveMatch=false; surface.style.cursor="grab"; };
  function back() {
    if (state === "desk") return;
    mode("desk");
  }
  host.querySelector(".backDesk").onclick = back;
  function keys(e) {
    if(viewer)return;
    if (api.paused()) return;
    if (e.key === "Escape") back();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      let d = e.key === "ArrowLeft" ? -1 : 1;
      if (state === "gallery") wallX += d * 1.2;
      if (state === "desk") pan = T.MathUtils.clamp(pan + d * 0.6, -4, 4);
      if (state === "inspect") spin += d * 0.23;
      if (state === "out") {
        if (d < 0) click("片盘");
        else if (match === 3) mode("burn");
        else handleMatch();
      }
    }
    if (e.key === "Enter" && state !== "desk" && e.target === document.body)
      click("舱盖");
  }
  addEventListener("keydown", keys);
  let messages = {
    inspect: "拖动机身旋转查看　·　轻触黄铜锁扣打开侧盖",
    open: "向右拖出片盘里的胶片",
    out: "",
    burn: "胶片会烧尽。发生过的暴行不会消失。",
    run: "放映中",
    window: "轻触门把，推门去海岸",
    walk: "",
    case: "",
    type: "",
  };
  let focus = new V();
  function animate(t) {
    if (!alive) return;
    frame = requestAnimationFrame(animate);
    if (mobile && t - previous < 30) return;
    let dt = Math.min(0.075, (t - previous) / 1000);
    previous = t;
    if (api.paused() || viewer) return;
    elapsed += dt;
    let f = 1 - Math.exp(-dt * 5),
      aspect = innerWidth / innerHeight;
    if (
      cam.aspect !== aspect ||
      !surface.style.width ||
      surface.width !== Math.floor(innerWidth * render.getPixelRatio())
    ) {
      cam.aspect = aspect;
      cam.updateProjectionMatrix();
      render.setSize(innerWidth, innerHeight);
    }
    const close = !["desk", "window", "walk", "case", "type"].includes(state);
    let portrait = aspect < 1,
      dist = portrait ? Math.min(8, 4.25 / aspect) : 4.35;
    target.set(0.74 * pan + px * 0.38, 2.74 - py * 0.33, portrait ? 6.3 : 6.06);
    look.set(pan, 1 + tilt - py * 0.12, 0);
    if(state==="desk"){
      const narrow=T.MathUtils.clamp((1.38-aspect)/.83,0,1);
      target.z=6.06+5.9*narrow;
      target.y+=1.72*narrow;
      look.y-=.035*narrow;
      if(aspect>2.1&&mobile)look.y-=.18;
    }
    if (close) {
      target.set(
        -2.1,
        1.99,
        dist + (state === "out" || state === "burn" ? 1.15 : 0.43),
      );
      look.set(-2.1, state === "out" || state === "burn" ? 0.96 : 1.31, 0.08);
    }
    if(state==="burn"){
      target.set(-1.3,1.66,3.44);look.set(-.97,1.03,1.12)
    }
    if (state === "gallery") wallView(f);
    if (state === "watch") {
      target.set(-1.34, portrait ? 2.1 : 1.09, 1.89);
      look.set(-1.35, 0.04, 1.43);
      messages.watch = clockReverse
        ? "时间倒流　·　轻触恢复"
        : "轻触表盘，让时间倒流";
    }
    hands.forEach(
      ([o, rate]) =>
        (o.rotation.z += dt * rate * (clockReverse ? 5 : -pi / 30)),
    );
    lid.rotation.y += ((unlocked ? -1.76 : 0) - lid.rotation.y) * f;
    printTable.visible = printing || exposed;
    negative.visible = !printTable.visible;
    memory.material.color.setScalar(exposed ? 0.85 : 0.035);
    if (state === "safe") {
      target.set(-3.86, 1.31, portrait ? 4.26 : 2.71);
      look.set(-4.32, 0.95, -0.22);
      messages.safe = unlocked
        ? printTable.visible
          ? "底片已移至台灯下"
          : "锁已开启　·　取出底片"
        : "票根上的排与座　·　轻触或上下拨动四只旋钮";
    }
    if (state === "print") {
      target.set(0.43, 1.85, 0.66);
      look.set(0.43, 0.06, -0.31);
      if (light && elapsed > 0.95 && !exposed) {
        localStorage.setItem("reelPrint", "yes");
        exposed = true;
        api.tone(750, 0.34);
      }
      messages.print = exposed
        ? "一张来自终场的照片　·　十二月三十日"
        : "轻触开灯，等待底片显影";
    }
    if (state === "case") {
      target.set(-0.12, 2.12, 1.33);
      look.set(0, 0.12, 0.76);
    }
    if (state === "type") {
      target.set(2, 1.35, 2.4);
      look.set(2.4, 0.74, 0.1);
    }
    if (state === "window" || state === "walk") {
      let k = state === "walk" ? Math.min(elapsed / 1.72, 1) : 0;
      target.set(3.38 + k * 2.68, 1.5, 1.24 - k * 2.86);
      look.set(6.3, 1.24, -1.94);
      doors[0].rotation.y = k * 1.64;
      doors[1].rotation.y = -k * 1.64;
      if (k === 1) {
        api.coast();
        return;
      }
    } else doors.forEach((o) => (o.rotation.y *= 1 - f));
    if (state === "run" && elapsed > 1) {
      target.set(-2.1, 1.26, 0.77);
      look.set(-2.1, 1.23, 0.1);
    }
    cam.position.lerp(target, f);
    view.lerp(look, f);
    cam.lookAt(view);
    let opened = ["open", "out", "burn"].includes(state);
    machine.rotation.y += (spin - machine.rotation.y) * f;
    hingeAngle += ((opened ? -1.93 : 0) - hingeAngle) * f;
    hinge.rotation.y = hingeAngle;
    latch.rotation.z = hingeAngle * 0.8;
    let burn = state === "burn" ? Math.min(1, elapsed / 3.6) : 0;
    if (!down) filmY += ((state === "burn" ? -0.51 : 0) - filmY) * f;
    strip.visible = opened && pull > 0 && burn < 1;
    if(strip.visible)curveFilm(t,burn);
    spool.rotation.z = -pull * 6;
    if (state === "run") reels.forEach((o) => (o.rotation.z += dt * 6));
    fireTick(t, f, burn);
    messages.out =
      [
        "点开火柴盒，或把胶片向左推回放映",
        "从抽屉取一根火柴",
        "抓住火柴杆，让红头沿盒侧横擦",
        "把火苗拖到胶片，或轻触胶片点燃",
      ][match] + "　·　← 装回";

    local.intensity += (light ? 7 - local.intensity : -local.intensity) * f;
    bulb.emissive.setRGB(
      local.intensity * 0.26,
      local.intensity * 0.15,
      local.intensity * 0.05,
    );
    chain.position.y += (1.91 - chain.position.y) * f;
    shade.emissive.setRGB(
      0.001,
      0.013 * local.intensity,
      0.004 * local.intensity,
    );
    prompt(
      state === "desk"
        ? labels[hover] || (portrait?"左右拖动环顾　·　横屏视野更宽":"拖动环顾　·　探索桌上的物件")
        : messages[state],
    );
    if(state==="desk"){
      const wind=.11+.94*Math.max(0,Math.sin(t*.00083))**6;
      for(const [j,x,y,d] of curls)xy.setXYZ(j,x-.14*d*wind,y+.14*d*wind,d*wind);
      xy.needsUpdate=true;leaf.computeVertexNormals();
      moteLight.opacity=light?.64:.065;
      for(let j=0;j<motePositions.count;j++){
        const y=(motes[j*3+1]+t*.000056)%1.73;
        motePositions.setXYZ(j,motes[j*3]*(1.12-y*.44)+.13*Math.sin(j+t*.0009),y,motes[j*3+2]+.1*Math.cos(t*.001+j))
      }
      motePositions.needsUpdate=true
    }
    airborne.visible=state==="desk";
    render.render(scene, cam);
    if ((state === "case" || state === "type") && elapsed > 0.79) {
      let k = state === "case" ? 1 : 2;
      mode("desk");
      api.play(k);
    }
    if ((state === "run" || state === "burn") && elapsed > (state==="burn"?3.92:2.45)) {
      let burned = state === "burn";
      mode("desk");
      api.done(burned);
    }
  }
  animate(performance.now());
  return {
    inspect,
    safe: () => mode("safe"),
    gallery: () => mode("gallery"),
    watch: () => mode("watch"),
    door: () => mode("window"),
    dispose() {
      frames.dispose();
      dismiss();alive = false;
      cancelAnimationFrame(frame);
      removeEventListener("keydown", keys);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      grain.dispose();
      wear.dispose();
      environment.dispose();
      render.dispose();
      host.remove();
    },
  };
}


