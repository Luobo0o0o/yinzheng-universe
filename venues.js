const mobile = matchMedia("(pointer:coarse)").matches || innerWidth < 850;
import { nightLights } from "./starlight.js";
import { woodFinish,metalFinish } from "./finishes.js";
import * as T from "./art/three.module.js";
const PI = Math.PI,
  V = T.Vector3,
  C = T.Color;
export function build(host, api) {
  const daySwitch = api.n === 3 ? document.createElement("button") : null;
  const sea = api.n === 3,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(43, 1, 0.04, 180);
  const renderer = new T.WebGLRenderer({ antialias: !mobile });
  renderer.setPixelRatio(mobile ? 1 : Math.min(1.5, devicePixelRatio));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = T.PCFShadowMap;
  let el = renderer.domElement;
  host.append(el);
  const lights = sea ? nightLights(host) : null;
  let info = host.querySelector("output"),
    nav = host.querySelector("nav"),
    returnBtn = host.querySelector(".backDesk");
  const group = (p, x = 0, y = 0, z = 0, name = "") => {
    let g = new T.Group();
    g.position.set(x, y, z);
    g.name = name;
    p.add(g);
    return g;
  };
  const mat = (color, metalness = 0.08, roughness = 0.56) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const flat = (color) => new T.MeshBasicMaterial({ color });
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 36),
    sphere = new T.SphereGeometry(1, 24, 16);
  function mesh(p, geo, m, x, y, z, a = 1, b = 1, c = 1) {
    let obj = new T.Mesh(geo, m);
    p.add(obj);
    obj.position.set(x, y, z);
    obj.scale.set(a, b, c);
    obj.castShadow = obj.receiveShadow = !!m.isMeshStandardMaterial;
    return obj;
  }
  const box = (p, m, ...v) => mesh(p, cube, m, ...v),
    ball = (p, m, ...v) => mesh(p, sphere, m, ...v);
  function cyl(p, m, x, y, z, r, h, axis = "y") {
    let o = mesh(p, tube, m, x, y, z, r, h, r);
    if (axis === "x") o.rotation.z = PI / 2;
    if (axis === "z") o.rotation.x = PI / 2;
    return o;
  }
  function line(p, m, a, b, r) {
    let start = new V(...a),
      end = new V(...b),
      v = end.clone().sub(start),
      center = start.lerp(end, 0.5),
      o = cyl(p, m, ...center.toArray(), r, v.length());
    o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
    return o;
  }
  function texture(w, h, draw) {
    let c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    let map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  function text(p, s, x, y, z, w, h, color = "#ffdda1", bg = "transparent") {
    let tw = Math.ceil((192 * w) / h);
    let map = texture(tw, 192, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, tw, 192);
      g.fillStyle = color;
      g.font = "bold " + Math.min(135, 700 / s.length) + "px SimSun,serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(s, tw / 2, 97, tw * 0.94);
    });
    return mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true }),
      x,
      y,
      z,
    );
  }
  const gold = mat(0xd89b45, 0.62, 0.29),
    bronze = mat(0x763e1b, 0.43),
    dark = mat(0x16151c),
    ivory = mat(0xffedd6, 0.12),
    red = mat(0x9e1426),
    wood = mat(0xffffff),
    glass = mat(0x193647, 0.4, 0.19);
  wood.map = texture(1024, 512, (g) => {
    g.fillStyle = sea ? "#99674a" : "#602c1c";
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 4900; i++) {
      let x = Math.random() * 1120 - 200,
        y = Math.random() * 512;
      g.strokeStyle = i % 2 ? "#fac09018" : "#210a0928";
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 180, y + Math.sin(i) * 7, x + 300, y);
      g.stroke();
    }
  });
  woodFinish(wood,sea);
  if(sea){
    wood.roughness=.91;wood.metalness=.015;
    wood.bumpMap=wood.map;wood.bumpScale=.0023
  }
  const weather=metalFinish([bronze,gold],sea);
  const env = texture(512, 256, (g) => {
    g.fillStyle = sea ? "#807484" : "#190b09";
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = i % 2 ? "#ffe7c2" : "#dd975b";
      g.fillRect(38 * i, 20, i % 2 ? 6 : 18, 105);
    }
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  let sun = new T.DirectionalLight(0xffdaaf, 2.2);
  sun.position.set(...(sea?[3.6,3.3,-8]:[-4,7,4]));
  sun.shadow.radius=2.4;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5 });
  sun.shadow.normalBias = 0.016;
  let hemi = new T.HemisphereLight(
    sea ? 0xffdfdb : 0xffd4ab,
    sea ? 0x576789 : 0x4e2035,
    1.15,
  );
  scene.add(sun, hemi);
  function lamp(p, color, n, x, y, z, r) {
    let l = new T.PointLight(color, n, r);
    p.add(l);
    l.position.set(x, y, z);
    return l;
  }
  let stool,
    stoolOut = false;
  const moveables = new Map();
  // Local props stay in room mode. Time advances only while the venue is active.
  const props = new Map();
  function toy(root,label,update,frequency=190){
    const state={on:false,age:Infinity,label,update,frequency};
    props.set(root.name,state);
  }
  function shade(parent,x,y,z,w,d,strength){
    const fade=texture(64,64,g=>{
      const a=g.createRadialGradient(32,32,0,32,32,32);
      a.addColorStop(0,"#160c18");a.addColorStop(.55,"#160c18b0");a.addColorStop(1,"#160c1800");
      g.fillStyle=a;g.fillRect(0,0,64,64)
    });
    const o=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fade,transparent:true,opacity:strength,depthWrite:false}),x,y,z);
    o.rotation.x=-PI/2;o.raycast=()=>{};return o
  }
  let tapTimer,
    prevTap = -1000,
    wardrobe = 0,
    headlights = false,
    toolOpen = false,
    toolLid,
    toolTray,
    state = "room",
    time = 0,
    elapsed = 0,
    pan = 0,
    pitch = 0,
    hover = "",
    action = "",
    down,
    frame,
    last = 0,
    night = 0,
    nightGoal = false,
    draw = () => {},
    strike = () => {},
    turn = 0,
    mirrorOn = true, switchedAt=0,
    curtain = false,
    raised = new Set(),
    bottles = [],
    complete = false,
    tip = "",
    hold = 0;
  const view = new V(0, 1.55, 0),
    look = new V(),
    pos = new V();
  cam.position.set(0, 3.2, 8);
  function mode(k) {
    clearTimeout(tapTimer);
    prevTap = -1000;
    state = k;
    if (k === "sky") lights?.show();
    else lights?.hide();
    elapsed = 0;
    hover = "";
    turn = 0;
    action = "";
    returnBtn.hidden = k === "room";
    nav.hidden = k !== "room";
    if (daySwitch) {
      daySwitch.hidden = nav.hidden;
      daySwitch.setAttribute("aria-checked", String(nightGoal));
      daySwitch.title = nightGoal ? "切换至白天" : "切换至夜晚";
    }
    if (k !== "sky") api.handsOff();
    if (k === "bottles") {
      raised.clear();
      complete = false;
    }
    if (k === "room") {
      raised.clear();
      complete = false;
    }
    host.querySelector(".gestures").hidden = k !== "sky";
  }
  function focus(k) {
    mode(k);
  }
  function play(i) {
    mode("room");
    if (i === 5) api.mingDone();
    else api.play(i);
  }
  function stage() {
    scene.background = new C(0x180e19);
    scene.fog = new T.FogExp2(0x29111a, 0.046);
    for (let i = 0; i < 21; i++)
      box(scene, wood, 0, -0.07, i * 0.42 - 5, 20, 0.12, 0.418);
    box(scene,dark,0,-.03,-.7,20,.025,8.8);
    const wallpaper=mat(0x532635,.02,.82);
    for(const d of [-1,1]){
      const wall=group(scene,d*7.35,0,-.44);
      wall.rotation.y=-d*PI/2;
      box(wall,wallpaper,0,3,0,7.9,6.1,.16);
      box(wall,wood,0,.67,.09,7.9,1.36,.055);
      for(const y of [.09,1.29,1.38,4.12])box(wall,bronze,0,y,.145,7.9,.047,.06);
      for(let x=-3.84;x<4;x+=.96){
        box(wall,wood,x,2.08,.135,.065,4.15,.085);
        box(wall,gold,x,2.72,.185,.012,2.56,.01)
      }
    }
    box(scene, wood, 0, 2.8, -4.36, 20, 7, 0.25);
    wood.roughness=.36;wood.bumpMap=wood.map;wood.bumpScale=.0017;
    const halo=texture(96,96,g=>{
      const a=g.createRadialGradient(48,48,0,48,48,48);
      for(let [x,c] of [[0,'#fff7df'],[.2,'#ffd092a1'],[.5,'#ffb96b36'],[1,'#ffb56700']])a.addColorStop(x,c);
      g.fillStyle=a;g.fillRect(0,0,96,96)
    });
    const glow=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false});
    let drapes = [];
    const velvet=mat(0x780f24,.015,.86);
    velvet.map=texture(192,256,g=>{
      g.fillStyle="#fff5e8";g.fillRect(0,0,192,256);
      for(let i=0;i<192;i+=2){g.fillStyle=i%6?"#2c07151a":"#3b10242a";g.fillRect(i,0,1,256)}
    });
    velvet.map.wrapS=T.RepeatWrapping;velvet.map.repeat.x=5;
    for (let sign of [-1, 1]) {
      let g = group(scene, sign * 2.63, 2.66, -2.72, "帷幕");
      drapes.push(g);
      let cloth = new T.PlaneGeometry(5.4, 5.8, 124, 16),
        a = cloth.attributes.position;
      for (let i = 0; i < a.count; i++) {
        let x = a.getX(i),
          y = a.getY(i);
        a.setZ(
          i,
          0.158 * Math.sin(x * 14 + y * 0.2) + 0.045 * Math.sin(x * 29),
        );
        a.setY(i, y + 0.04 * Math.sin(x * 8));
      }
      cloth.computeVertexNormals();
      mesh(g, cloth, velvet, 0, 0, 0);
      g.userData.folds=a;g.userData.atRest=a.array.slice();
      for (let i of [-1, 1]) cyl(g, gold, i * 2.65, 0, 0.2, 0.033, 5.8);
    }
    const vanity = group(scene, -2.53, 0, -0.12, "妆镜");
    shade(scene,-2.55,-.007,-.13,4.25,2.27,.87);
    shade(scene,-.18,-.006,-.27,2.62,2.02,.75);
    shade(scene,1.21,-.007,-.34,1.98,1.72,.8);
    shade(scene,3.74,-.007,-.68,5,2.22,.82);
    shade(scene,3.61,-.006,.86,2.28,2.25,.74);
    const seatShadow=shade(scene,-2.53,-.006,1.08,1.44,1.24,.77);
    vanity.rotation.y = 0.22;
    box(vanity, wood, 0, 0.78, 0, 2.86, 0.19, 1.36);
    for (let x of [-1.12, 1.12]) {
      box(vanity,wood,x,.37,-.30,.46,.77,.51);
      for(const side of [-1,1])box(vanity,wood,x+side*.216,.37,.25,.028,.74,.60);
      for(const y of [.02,.365,.695])box(vanity,wood,x,y,.25,.44,.04,.60);
      for (let y of [0.2, 0.53]) {
        const drawer=group(vanity,x,y,.58,"妆匣"+x+y);
        box(drawer,bronze,0,0,0,.42,.275,.055);
        box(drawer,wood,0,0,.03,.365,.218,.018);
        ball(drawer,gold,0,0,.061,.054,.054,.049);
        box(drawer,wood,0,-.109,-.29,.397,.035,.54);
        for(const d of [-1,1])box(drawer,wood,.187*d,0,-.29,.02,.233,.54);
        for(let k=0;k<4;k++){
          const m=[red,gold,ivory,glass][k];
          if(y>.3)cyl(drawer,m,(k%2-.5)*.16,-.025,-.128-.18*(k>>1),.072,.13);
          else box(drawer,m,0,-.077+k*.025,-.16,.25,.022,.205).rotation.y=k*.09;
        }
        toy(drawer,"拉开或推回妆匣",({on},dt)=>{
          drawer.position.z+=((on?1.025:.58)-drawer.position.z)*(1-Math.exp(-9*dt))
        },126);
      }
    }
    const trim = new T.TorusGeometry(1, 0.012, 8, 88);
    for (let scale of [1.04, 1.3])
      mesh(vanity, trim, gold, 0, 1.97, -0.31, scale, scale * 1.084, 1);
    for (let y of [0.695, 0.851])
      box(vanity, gold, 0, y, 0.683, 2.86, 0.011, 0.017);
    let jar = group(vanity, 0.856, 0.88, 0.04);
    mesh(
      jar,
      new T.LatheGeometry(
        [
          [0.09, 0],
          [0.124, 0.022],
          [0.103, 0.085],
          [0.14, 0.29],
          [0.151, 0.294],
          [0.15, 0.32],
          [0.12, 0.32],
          [0.1, 0.13],
        ].map((v) => new T.Vector2(...v)),
        36,
      ),
      mat(0x196159, 0.3, 0.18),
      0,
      0,
      0,
    );
    for (let y of [0.036, 0.285, 0.32])
      cyl(jar, gold, 0, y, 0, y > 0.12 ? 0.152 : 0.12, 0.009);
    for (let i = -3; i <= 3; i++) {
      let brush = group(jar, 0, 0.09, 0);
      brush.rotation.z = i * 0.145;
      brush.rotation.x = 0.17 * Math.cos(i * 5);
      let h = 0.54 + 0.095 * Math.cos(i * 3);
      cyl(brush, i % 2 ? wood : red, 0, h / 2, 0, 0.014, h);
      cyl(brush, gold, 0, h, 0, 0.022, 0.1);
      ball(brush, i % 2 ? ivory : dark, 0, h + 0.113, 0, 0.04, 0.085, 0.041);
    }
    // Cut glass, a porcelain scent flask and an amber atomizer.
    function lathe(parent,m,points,segments=40){
      return mesh(parent,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),segments),m,0,0,0)
    }
    const oldGold=mat(0xd7a154,.72,.23);
    const bottlesAtMirror=[
      [[0,0],[.116,0],[.134,.022],[.134,.245],[.127,.271],[.053,.317],[.047,.382],[0,.382]],
      [[0,0],[.087,0],[.101,.026],[.092,.063],[.146,.184],[.146,.238],[.127,.31],[.052,.396],[.039,.465],[0,.465]],
      [[0,0],[.108,0],[.125,.032],[.129,.164],[.114,.211],[.051,.252],[.049,.283],[0,.283]]
    ];
    for(const [i,profile] of bottlesAtMirror.entries()){
      const vial=group(vanity,-1.195+i*.326,.88,-.025,"香露"+i);
      const h=profile.at(-1)[1],color=[0xad2f48,0x167168,0xc87528][i];
      const enamel=mat(color,.28,.14);
      const body=lathe(vial,enamel,profile,i===1?44:12);
      if(i!==1){
        enamel.flatShading=true;
        const coat=mat(0xffede3,.35,.13);coat.transparent=true;coat.opacity=.24;coat.depthWrite=false;
        lathe(vial,coat,profile,12).scale.set(1.066,1.036,1.066)
      }
      for(const [r,y] of [[profile[1][0],.015],[.061,h-.017],[.063,h+.025]])cyl(vial,oldGold,0,y,0,r,.023);
      const label=group(vial,0,[.145,.22,.126][i],profile[2][0]+[.005,.045,.008][i]);
      ball(label,oldGold,0,0,0,.083,.079,.009);
      ball(label,ivory,0,0,.009,.076,.071,.009);
      text(label,["胭","露","香"][i],0,0,.02,.107,.108,"#601728");
      const stopper=group(vial,0,h+.04,0);
      cyl(stopper,oldGold,0,.018,0,.046,.063);
      if(i===2){
        cyl(stopper,bronze,0,.054,0,.053,.062);
        cyl(stopper,gold,0,.054,.052,.016,.046,"z");
        ball(stopper,red,.127,.053,0,.094,.059,.074);
      }else{
        const gem=mat(i===0?0xffd6ba:0x54b7a2,.38,.12);gem.flatShading=true;
        mesh(stopper,new T.DodecahedronGeometry(.089),gem,0,.105,0,1,i===1?1.28:.81,.89)
      }
      const mist=group(vial,0,h+.1,.068);

      const cloud=new T.BufferGeometry();
      const dots=[];
      for(let k=0;k<46;k++)dots.push(.19*Math.sin(k*18)*k/46,k*.007,.08*Math.cos(k*7));
      cloud.setAttribute("position",new T.Float32BufferAttribute(dots,3));
      const scent=new T.Points(cloud,new T.PointsMaterial({size:.018,color:0xffe6bd,transparent:true,depthWrite:false}));
      scent.raycast=()=>{};mist.add(scent);
      toy(vial,i===2?"轻按香水喷头":"轻启香露",s=>{
        const a=Math.min(s.age,1.15);
        stopper.position.y=h+.04+(i===2?-.039:.103)*Math.sin(PI*Math.min(1,a/.48));
        mist.visible=a<1.15;mist.position.y=h+.12+a*.37;mist.scale.setScalar(.4+a);
        scent.material.opacity=.85*(1-a/1.15)
      },380)
    }
    const mirror = group(vanity, 0, 1.97, -0.45);
    ball(mirror, gold, 0, 0, 0, 1.24, 1.36, 0.13);
    let reflected = mat(0x9baeb9,.18,.52);
    reflected.map=texture(256,256,g=>{
      let l=g.createLinearGradient(0,12,240,185);
      ['#32425a','#c5d4de','#eff4ef','#9fabb9','#b5b6b8','#483245'].forEach((c,i)=>l.addColorStop(i/5,c));
      g.fillStyle=l;g.fillRect(0,0,256,256);
      g.filter="blur(7px)";
      for(let x of [8,106,204]){
        g.fillStyle="#4523298c";g.fillRect(x,-8,16,274);
        g.fillStyle="#fff5d8ab";g.fillRect(x+22,16,41,133);
        g.fillStyle="#421e2ac4";g.fillRect(x-14,175,112,90)
      }
    });
    reflected.map.wrapS=T.MirroredRepeatWrapping;
    reflected.map.repeat.x=.68;
    reflected.emissiveMap=reflected.map;
    reflected.emissive.setHex(0x524659);
    const mirrorPane=mesh(mirror,new T.CircleGeometry(1,72),reflected,0,0,.136,1.13,1.24,1);
    mirrorPane.rotation.x=-.015;
    let bulbs = mat(0xffecd1);
    const mirrorLights=[];
    for (let i = 0; i < 21; i++) {
      let a = (i * 2 * PI) / 21;
      const spark=new T.Sprite(glow.clone());spark.raycast=()=>{};
      const filament=mat(0x7c5433,.07,.29);
      mirrorLights.push({spark,filament,delay:Math.abs(i-10.5)*.053});
      spark.position.set(1.17*Math.sin(a),1.26*Math.cos(a),.194);
      spark.scale.setScalar(.54);mirror.add(spark);
      cyl(mirror,bronze,1.17*Math.sin(a),1.26*Math.cos(a),.077,.082,.07,"z");
      ball(
        mirror,
        filament,
        1.17 * Math.sin(a),
        1.26 * Math.cos(a),
        0.12,
        0.064,
        0.064,
        0.064,
      );
    }
    let warm = lamp(mirror, 0xffcf92, 3.2, -.64, 1.15, .52, 4);
    let sw = group(vanity, 1.23, 0.995, 0.39, "镜灯");
    cyl(sw, gold, 0, 0, 0, 0.103, 0.22);
    ball(sw, bulbs, 0, 0.11, 0, 0.106, 0.105, 0.106);
    for (let j = 0; j < 5; j++) {
      let x = -1.05 + j * 0.196;
      const pot=group(vanity,x,.95,.34,"胭脂"+j);
      lathe(pot,j%2?red:ivory,[[.001,-.074],[.072,-.074],[.084,-.066],[.078,-.053],[.094,-.02],[.097,.03],[.089,.055],[.091,.077],[.074,.079]]);
      for(const y of [-.059,.059])cyl(pot,oldGold,0,y,0,y>0?.092:.083,.008);
      cyl(pot,mat([0xeb655a,0xde827a,0xab122f,0xf4b795,0xdf435f][j]),0,.081,0,.08,.006);
      const lid=group(pot,0,.084,-.09);
      cyl(lid,oldGold,0,.015,.09,.096,.029);
      ball(lid,j%2?ivory:red,0,.029,.09,.084,.021,.084);
      ball(lid,gold,0,.053,.09,.026,.019,.026);
      cyl(lid,glass,0,-.002,.09,.079,.005);
      toy(pot,"掀开或盖上胭脂盒",({on},dt)=>lid.rotation.x+=((on?-1.82:0)-lid.rotation.x)*(1-Math.exp(-11*dt)),460+j*46);
    }
    let crown = group(vanity, 0.31, 0.96, 0.24, "头面");
    for (let i = -4; i <= 4; i++) {
      let x = i * 0.106,
        y = 0.47 - Math.abs(i) * 0.056;
      line(crown, gold, [0, 0, 0], [x, y, 0.02], 0.021);
      ball(
        crown,
        i % 2 ? red : mat(0x127787, 0.43),
        x,
        y,
        0,
        0.085,
        0.114,
        0.056,
      );
      ball(crown, gold, x, y + 0.111, 0, 0.038, 0.038, 0.038);
    }
    const rail = group(scene, -4.84, 0, -0.08, "衣架");
    rail.rotation.y = 0.48;
    for (let x of [-0.93, 0.93]) {
      cyl(rail, wood, x, 1.5, 0, 0.047, 3);
      cyl(rail, gold, x, 0.07, 0, 0.22, 0.09);
    }
    line(rail, gold, [-1, 2.88, 0], [1, 2.88, 0], 0.04);
    // Flat embroidery is woven into each UV map so it follows every fold.
    function brocade(i, sleeve) {
      const goldThread=['#ffe6a4','#f5c98a','#f3d4a1'][i];
      const cloth=mat(0xffffff,.07,.48);
      cloth.side=T.DoubleSide;
      cloth.map=texture(384,768,g=>{
        g.fillStyle=['#15535a','#8a1933','#463252'][i];g.fillRect(0,0,384,768);
        g.fillStyle='#fff3ce0b';for(let x=0;x<384;x+=3)g.fillRect(x,0,1,768);
        function stroke(d,w,c=goldThread){
          g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))
        }
        function bloom(x,y,r){
          g.save();g.translate(x,y);
          for(let k=0;k<10;k++){
            g.rotate(1.2566);if(k===5){g.scale(.63,.63);g.rotate(.55)}
            g.beginPath();g.ellipse(0,r*.52,r*.31,r*.51,0,0,7);
            g.fillStyle=k<5?'#cd6973':'#ffe4be';g.fill();g.lineWidth=1.6;g.strokeStyle=goldThread;g.stroke();
          }
          g.restore()
        }
        for(let flip of [1,-1]){
          g.save();g.translate(flip===1?0:384,0);g.scale(flip,1);
          for(let k=0;k<3;k++){
            g.save();g.translate(35,166+k*159);
            stroke('M35 149 C-40 85 134 52 52 0 M50 86 Q127 66 97 30 M31 110 Q-12 96 8 57',3);
            for(let j=0;j<5;j++){
              g.save();g.translate(40+j*8,93-j*9);g.rotate(j%2?.48:-1.7);
              g.fillStyle='#80afa0';g.fill(new Path2D('M0 0 Q15 -29 40 -11 Q17 4 0 0'));g.restore()
            }
            bloom(55,16,30);bloom(109,120,19);g.restore()
          }
          g.restore()
        }
        for(let y of [650,660,723,731,753])stroke('M0 '+y+'h384',y===731?7:3);
        for(let x=0;x<384;x+=48)bloom(x+24,692,19);
        if(!sleeve){
          for(let w of [39,33,20,15])stroke('M55 0 L192 119 L329 0 M192 115 V646',w,w===39||w===20?goldThread:'#201829');
          for(let y=145;y<380;y+=43)stroke('M166 '+y+'h52',6)
        }else{
          g.fillStyle='#fff0d6';g.fillRect(0,598,384,170);
          for(let y of [576,582,596,754])stroke('M0 '+y+'h384',4)
        }
      });
      return cloth
    }
    // Parametric drape, with flattened tubular water sleeves and flared hems.
    const robes=[0,1,2].map(i=>{
      const robe=group(rail,(i-1)*.48,2.65,i*.12);
      line(robe,gold,[0,.24,0],[0,0,0],.012);
      const silk=brocade(i,false), cuff=brocade(i,true);
      for(let d of [0,-1,1]){
        const geo=new T.PlaneGeometry(1,1,56,26),p=geo.attributes.position;
        for(let j=0;j<p.count;j++){
          const u=p.getX(j)*2,v=.5-p.getY(j),a=PI*u;
          if(d){
            const r=.13+.105*v+.018*Math.cos(6*a+v);
            p.setXYZ(j,d*(.315+.22*(1-Math.exp(-5*v)))+Math.sin(a)*r,
              -.076-1.56*v+.044*Math.sin(a*4+.4)*v+.072*d*Math.sin(a),
              .035+.104*v+Math.cos(a)*r*.64);
          }else{
            const ripple=Math.cos(17*u+v*.85+i)+.38*Math.cos(31*u-v);
            p.setXYZ(j,u*(.432-.094*Math.sin(PI*v)+.15*v*v),
             -2.32*v-.154*u*u*(1-v)+.037*v*ripple,
             .064+(.022+.039*v)*ripple+.073*(1-u*u));
          }
        }
        geo.computeVertexNormals();mesh(robe,geo,d?cuff:silk,0,0,0);
      }
      return robe
    });
    let desk = group(scene, -0.18, 0, -0.27);
    box(desk, wood, 0, 0.836, 0, 1.59, 0.11, 1.19);
    box(desk, gold, 0, 0.797, 0, 1.6, 0.012, 1.2);
    for (let x of [-0.68, 0.68])
      for (let z of [-0.49, 0.49]) {
        cyl(desk, wood, x, 0.4, z, 0.055, 0.8);
        cyl(desk, bronze, x, 0.08, z, 0.061, 0.12);
      }
    let stand = group(desk, -0.3, 0.891, -0.08, "戏单");
    stand.rotation.y = 0.19;
    for (let z of [-0.33, -0.09, 0.15]) {
      const height = (0.399 - z) * Math.tan(0.281);
      box(stand, wood, 0, height / 2, z, 0.48, height, 0.035);
    }
    let poster = group(stand, 0, 0.129, 0, "戏单");
    poster.rotation.x = -1.29;
    box(poster, red, 0, 0, 0.005, 0.62, 0.83, 0.038);
    box(poster, ivory, 0, 0, 0.049, 0.599, 0.811, 0.06);
    box(poster, red, 0, 0, 0.09, 0.62, 0.83, 0.025);
    box(poster, ivory, 0.139, 0.075, 0.108, 0.151, 0.548, 0.005);
    for (let j = 0; j < 4; j++) {
      text(
        poster,
        "霸王别姬"[j],
        0.139,
        0.268 - j * 0.13,
        0.115,
        0.138,
        0.136,
        "#3d1510",
      );
      box(poster, gold, -0.262, 0.3 - j * 0.2, 0.11, 0.101, 0.014, 0.012);
    }
    for (let i = 0; i < 5; i++) {
      let bead = ball(
        desk,
        i % 2 ? ivory : mat(0x2b9593, 0.37, 0.22),
        0.17 + (i % 3) * 0.213,
        0.962,
        0.06 + Math.floor(i / 3) * 0.216,
        0.071,
        0.071,
        0.071,
      );
      bead.name = "珠" + i;
      moveables.set(bead.name, bead);
    }
    const slate=group(desk,.405,.902,-.32,"场记板");
    slate.rotation.y=-.14;
    box(slate,dark,0,.213,0,.684,.42,.058);
    for(const y of [.115,.293])box(slate,ivory,0,y,.032,.62,.009,.006);
    text(slate,"尹 正 宇 宙",0,.21,.034,.55,.14);
    text(slate,"SCENE    12     TAKE    30",0,.066,.034,.56,.074);
    const clap=group(slate,-.30,.422,0);
    for(const [base,x,y] of [[slate,0,.37],[clap,.30,.05]]){
      box(base,dark,x,y,0,.69,.094,.07);
      for(let i=-2;i<=2;i++)box(base,ivory,x+i*.125,y,.037,.054,.094,.007).rotation.z=-.47
    }
    cyl(clap,gold,0,.013,.045,.036,.019,"z");
    toy(slate,"拍一下场记板",s=>{
      const a=s.age;
      clap.rotation.z=a<.14?.4*(1-(a/.14)**2):a<.32?.045*Math.abs(Math.sin((a-.14)*35)):.4*T.MathUtils.smoothstep(a,.32,.92);
      if(a>=.14&&s.hit===false){api.tone(107,.085);api.tone(745,.044);s.hit=true}
    },0);
    let gram = group(scene, 1.21, 0, -0.34, "留声机");
    box(gram, wood, 0, 1.19, 0, 1.18, 0.055, 1.02);
    box(gram, gold, 0, 1.16, 0, 1.16, 0.016, 1);
    cyl(gram, gold, 0, 1.22, 0, 0.48, 0.067);
    cyl(gram, dark, 0, 1.265, 0, 0.446, 0.026);
    cyl(gram, red, 0, 1.283, 0, 0.137, 0.015);
    line(gram, gold, [0.28, 1.24, -0.33], [0.28, 1.86, -0.33], 0.052);
    let horn = new T.LatheGeometry(
      [
        new T.Vector2(0.048, 0),
        new T.Vector2(0.099, 0.26),
        new T.Vector2(0.22, 0.49),
        new T.Vector2(0.41, 0.64),
        new T.Vector2(0.56, 0.68),
      ],
      18,
    );
    let hm = gold.clone();
    hm.side = T.DoubleSide;
    mesh(gram, horn, hm, 0.28, 1.83, -0.33).rotation.set(0.96, 0, 0.54);
    // The lounge opens at the side of the stage, under a cooler light.
    let lounge = group(scene, 3.62, 0, -0.35);
    box(lounge, dark, 0.44, 2, -1.38, 4.31, 4.8, 0.17);
    for (let i = 0; i < 12; i++)
      box(lounge, bronze, -1.45 + i * 0.35, 2, -1.26, 0.024, 4.4, 0.045);
    let neon = flat(0x9adaff);
    for (let x of [-0.92, 0.16, 1.24]) {
      const frame = group(lounge, x, 2.37, -1.15);
      box(frame, wood, 0, 0, 0, 0.92, 1.36, 0.076);
      box(frame, gold, 0, 0, 0.04, 0.856, 1.29, 0.024);
      box(frame, dark, 0, 0, 0.06, 0.81, 1.24, 0.022);
      for (let k = -4; k <= 4; k++) {
        const u = k * 0.085;
        line(
          frame,
          bronze,
          [0, -0.56, 0.082],
          [u, 0.5 - Math.abs(u) * 0.8, 0.082],
          0.008,
        );
      }
      for (let r of [0.18, 0.24, 0.3])
        mesh(frame, new T.TorusGeometry(r, 0.008, 6, 40), gold, 0, 0.14, 0.096);
      ball(frame, neon, 0, 0.14, 0.117, 0.077, 0.077, 0.027);
    }
    lamp(lounge, 0x76acff, 6, 0.22, 1.99, -0.62, 4);
    const blue = mat(0x23505a,.02,.78);
    blue.map=texture(256,256,g=>{
      g.fillStyle='#e6dfd3';g.fillRect(0,0,256,256);
      for(let x=0;x<256;x+=3){
        g.fillStyle='#62514132';g.fillRect(x,0,1,256);g.fillRect(0,x,256,1)
      }
    });
    function upholstered(x, y, z, w, h, d) {
      const geo = new T.BoxGeometry(w, h, d, 18, 14, 12),
        pos = geo.attributes.position,
        r = Math.min(0.135, d * 0.39, h * 0.42);
      const bound = new V(w / 2 - r, h / 2 - r, d / 2 - r),
        min = bound.clone().negate();
      for (let i = 0; i < pos.count; i++) {
        const v = new V().fromBufferAttribute(pos, i),
          base = v.clone().clamp(min, bound);
        v.sub(base).normalize().multiplyScalar(r).add(base);
        if(h>.9&&v.z>.04){
          for(let u of [-.27,0,.27])for(let y of [-.058,.242])
            v.z-=.054*Math.exp(-((v.x-u)**2+(v.y-y)**2)/.006);
        }
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      return mesh(lounge, geo, blue, x, y, z);
    }
    box(lounge, wood, 0.16, 0.18, -0.28, 3.26, 0.14, 1.13);
    for (let i = -1; i <= 1; i++) {
      let x = 0.16 + i * 0.99;
      upholstered(x, 0.405, -0.22, 0.986, 0.32, 0.9);
      upholstered(x, 0.858, -0.72, 0.99, 0.97, 0.343).rotation.x = -0.1;
      for (let u of [-0.27, 0, 0.27])
        for (let v of [0.8, 1.1])
          ball(
            lounge,
            bronze,
            x + u,
            v,
            -0.584 - (v - 0.86) * 0.1,
            0.027,
            0.027,
            0.018,
          );
    }
    for (let d of [-1, 1]) {
      upholstered(0.16 + d * 1.55, 0.57, -0.3, 0.33, 0.77, 1.25);
      for (let z of [-0.68, 0.1])
        cyl(lounge, bronze, 0.16 + d * 1.42, 0.088, z, 0.061, 0.167);
    }
    const table = group(lounge, 0, 0, 1.23, "酒瓶");
    cyl(table, bronze, 0, 0.26, 0, 0.42, 0.49);
    cyl(table, gold, 0, 0.55, 0, 1.32, 0.048);
    cyl(table, dark, 0, 0.604, 0, 1.31, 0.075);
    let shard = mesh(
      table,
      new T.CircleGeometry(0.41, 6),
      mat(0xacc4e4, 0.85, 0.13),
      0,
      0.66,
      0,
    );
    shard.rotation.x = -PI / 2;
    let print = text(table, "明  浩", 0, 0.672, 0, 0.57, 0.2, "#331614");
    print.rotation.x = -PI / 2;
    for (let i = 0; i < 5; i++) {
      let a = group(table, 0, 0.79, 0, "b" + i),
        b = group(a, 0, -0.39, 0),
        m = mat(
          [0x224636, 0x61281c, 0x385645, 0x255367, 0x65321b][i],
          0.32,
          0.13,
        );
      let shape = new T.LatheGeometry(
        [
          [0.001, 0.01],
          [0.135, 0],
          [0.14, 0.03],
          [0.14, 0.49],
          [0.128, 0.54],
          [0.061, 0.62],
          [0.053, 0.804],
          [0.068, 0.81],
          [0.068, 0.85],
          [0.037, 0.85],
          [0.036, 0.72],
        ].map((p) => new T.Vector2(...p)),
        32,
      );
      mesh(b, shape, m, 0, 0, 0);
      cyl(b, i % 2 ? paper() : gold, 0, 0.245, 0, 0.142, 0.206);
      cyl(b, red, 0, 0.755, 0, 0.056, 0.075);
      const [x, z, angle] = [
        [-0.52, -0.56, 0.19],
        [0.49, -0.48, -0.69],
        [-0.69, 0.19, 1.18],
        [0.12, 0.09, -0.12],
        [0.38, 0.69, 0.35],
      ][i];
      a.position.set(
        x + (Math.random() - 0.5) * 0.042,
        0.792,
        z + (Math.random() - 0.5) * 0.04,
      );
      a.rotation.order = "YXZ";
      a.rotation.y = angle + Math.random() * 0.09;
      a.rotation.z = PI / 2;
    }
    function paper() {
      return mat(0xf1dfb3);
    }
    let chandelier = group(scene, -0.3, 3.76, -0.32, "帷幕");
    for (let i = 0; i < 24; i++) {
      let a = (i * PI) / 12,
        x = 0.48 * Math.cos(a),
        z = 0.48 * Math.sin(a),
        h = 0.31 + 0.14 * Math.cos(a * 6);
      cyl(chandelier, bronze, x, -h / 2, z, 0.006, h);
      mesh(
        chandelier,
        new T.OctahedronGeometry(0.053),
        gold,
        x,
        -h,
        z,
        1,
        1.8,
        1,
      );
    }
    for (let sign of [-1, 1]) {
      const knot = group(
        drapes[sign === 1 ? 1 : 0],
        -sign * 1.1,
        0,
        0.26,
        "帷幕",
      );
      for (let i = 0; i < 2; i++) {
        let path = new T.CatmullRomCurve3([
          new V(sign * 1.26, 1.6, 0),
          new V(0, 0.03 + i * 0.08, 0),
          new V(-sign * 0.28, -0.12, 0),
          new V(-sign * 0.33, -0.55 + i * 0.18, 0),
        ]);
        mesh(
          knot,
          new T.TubeGeometry(path, 36, 0.022, 8, false),
          gold,
          0,
          0,
          0,
        );
        let x = -sign * 0.33,
          y = -0.55 + i * 0.18;
        ball(knot, gold, x, y, 0, 0.071, 0.084, 0.071);
        mesh(
          knot,
          new T.CylinderGeometry(0.043, 0.103, 0.31, 20),
          bronze,
          x,
          y - 0.2,
          0,
        );
      }
    }
    cyl(chandelier, gold, 0, 0.4, 0, 0.022, 1.1);
    cyl(chandelier, gold, 0, 0, 0, 0.6, 0.052);
    for (let i = 0; i < 12; i++)
      ball(
        chandelier,
        bulbs,
        0.54 * Math.cos((i * PI) / 6),
        -0.088,
        0.54 * Math.sin((i * PI) / 6),
        0.063,
        0.16,
        0.063,
      );
    lamp(scene, 0xff9248, 6, 0, 3.12, 1, 6);
    draw = (t, f) => {
      robes.forEach((r, i) => {
        let k = (i + wardrobe) % 3;
        r.position.x += ((k - 1) * 0.48 - r.position.x) * f;
        r.position.z += (k * 0.19 - r.position.z) * f;
        r.rotation.y += ((k === 2 ? -0.2 : -0.94) - r.rotation.y) * f;
      });
      if (stool) {
        stool.position.z += ((stoolOut ? 1.85 : 1.08) - stool.position.z) * f;
        stool.rotation.y += ((stoolOut ? 0.55 : -0.31) - stool.rotation.y) * f;
      }
      if(stool)seatShadow.position.z=stool.position.z;
      let power=0;
      for(const {spark,filament,delay} of mirrorLights){
        const target=mirrorOn?T.MathUtils.smoothstep(time-switchedAt,delay,delay+.16):0;
        const k=spark.userData.brightness=(spark.userData.brightness||0)*(1-f*1.7)+target*f*1.7;
        spark.material.opacity=k*.75;filament.emissive.setRGB(k,k*.66,k*.34);power+=k
      }
      warm.intensity=.1+power*.15;
      reflected.map.offset.x=.15;
      reflected.emissiveIntensity=.38+power*.039;
      bulbs.emissive.setHex(mirrorOn ? 0xffc481 : 0x2f2010);
      drapes.forEach((d,i)=>{
        const delta=(i?1:-1)*(curtain?4.51:2.63)-d.position.x;
        d.position.x+=delta*f;
        const {folds,atRest}=d.userData;
        for(let row=0;row<=16;row++){
          const k=row/16,wind=.033*Math.sin(1.38*time+i*2+k*3.8)-delta*.145*k;
          for(let j=row*125;j<(row+1)*125;j++)
            folds.setX(j,atRest[3*j]+k*wind)
        }
        folds.needsUpdate=true
      });
      print.visible = shard.visible = false;
    };
  }
  function coast() {
    const skyFill=new T.DirectionalLight(0xffd6be,1);
    skyFill.position.set(-2,5,4);scene.add(skyFill);
    let skyGeo = new T.SphereGeometry(116, 48, 32);
    const skyMat = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 } },
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `
 varying vec3 v;uniform float night;
 void main(){vec3 d=normalize(v);float h=clamp(d.y*2.1,0.,1.);
 vec3 dusk=mix(vec3(1.,.55,.31),vec3(.12,.22,.43),pow(h,.68));
 vec3 dark=mix(vec3(.07,.12,.26),vec3(.002,.005,.03),sqrt(h));
 float s=distance(d,normalize(vec3(.39,.117,-1.)));
 vec3 col=mix(dusk,dark,night)+vec3(1.,.69,.34)*(1.-night)*(1.1*exp(-s*12.)+1.-smoothstep(.048,.05,s));
 gl_FragColor=vec4(col,1.);
 }`,
    });
    mesh(scene, skyGeo, skyMat, 0, 0, 0);
    let starGeo = new T.BufferGeometry(),
      dots = [];
    for (let i = 0; i < 1600; i++) {
      let a = Math.random() * PI * 2,
        h = Math.random() * 1.4;
      dots.push(
        Math.sin(a) * 85 * Math.cos(h),
        Math.sin(h) * 85,
        Math.cos(a) * 85 * Math.cos(h),
      );
    }
    starGeo.setAttribute("position", new T.Float32BufferAttribute(dots, 3));
    let starMat = new T.PointsMaterial({
      color: 0xfff5cf,
      size: 0.128,
      transparent: true,
      opacity: 0,
    });
    scene.add(new T.Points(starGeo, starMat));
    let water = new T.PlaneGeometry(135, 96, 165, 105);
    water.rotateX(-PI / 2);
    let waterMat = new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, night: { value: 0 } },
      vertexShader: `
 uniform float time;varying vec3 v;
 void main(){v=(modelMatrix*vec4(position,1.)).xyz;
 v.y+=.08*sin(v.x*1.4+time)+.08*sin(v.z*2.2+time*.9+sin(v.x*.87))+.04*sin(v.z*3.77-time*1.5);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader: `varying vec3 v;uniform float night,time;
 void main(){
 float r=sin(v.z*17.+sin(v.x*2.+time)*2.+time)+sin(v.z*8.-time+v.x)+sin(v.z*46.+sin(v.x*4.+time));
 float ripple=sin(3.72*v.z+time*1.12+sin(v.x*1.61+time*.46));
 float glint=exp(-abs((v.x-.39*(6.-v.z)+.43*ripple)/(.88-v.z*.093)));
 float sparkle=smoothstep(.65,2.1,r+.4*ripple);
 vec3 w=mix(vec3(.075,.265,.31),vec3(.008,.05,.13),night);
 w+=mix(vec3(1.,.59,.27),vec3(.23,.41,.6),night)*glint*(.38+.16*r+.84*sparkle);
 w+=vec3(1.,.91,.65)*glint*glint*sparkle*(1.-night)*.88;
 w+=vec3(.16,.16,.15)*smoothstep(1.84,2.95,r)+.022*r+.014*ripple;
 w=mix(w,mix(vec3(.62,.43,.4),vec3(.11,.12,.24),night),smoothstep(12.,66.,-v.z)*.74);
 gl_FragColor=vec4(w,1.);}`,
    });
    mesh(scene, water, waterMat, 0, -0.66, -50);
    let cliff = mat(0x584963);
    const coastRange = new T.PlaneGeometry(113, 9, 256, 5),
      verts = coastRange.attributes.position;
    for (let j = 0; j < verts.count; j++) {
      let x = verts.getX(j),
        h = verts.getY(j) + 4.5;
      verts.setY(
        j,
        -3 +
          h * (1-T.MathUtils.smoothstep(Math.abs(x),46,56)) *
            (0.53 +
              0.14 * Math.sin(x * 0.27) +
              0.058 * Math.sin(x * 0.7) +
              0.016 * Math.sin(x * 2.37)),
      );
      verts.setZ(j, Math.sin(x * 0.65) + Math.cos(x * 0.3));
    }
    coastRange.computeVertexNormals();
    mesh(scene, coastRange, cliff, 0, 0, -46);
    const mistRange=mesh(scene,coastRange,mat(0x896783,.01,.98),-6,0,-61,1.57,1.41,1);
    mistRange.rotation.y=-.08;
    // A small sloop on a continuous course, behind the pier.
    const yacht=group(scene,0,-.62,-25);
    const hull=mat(0x392839,.08,.76), sail=mat(0xffecd1,.02,.92);
    sail.side=T.DoubleSide;
    ball(yacht,hull,0,.034,0,1.41,.263,.38);
    box(yacht,sail,0,.197,0,2.34,.062,.51);
    box(yacht,hull,-.25,.278,0,.89,.18,.42);
    line(yacht,hull,[-1.08,.36,0],[1.19,.36,0],.024);
    cyl(yacht,hull,0,1.69,0,.026,3.13);
    for(const [side,w,h] of [[1,1.17,2.88],[-1,1.01,3.17]]){
      const canvas=new T.PlaneGeometry(1,1,9,12),p=canvas.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)+.5,v=p.getY(i)+.5;
        p.setXYZ(i,side*(.061+u*w*(1-v)**1.14),.39+v*(h-.39)+.094*u*(1-v),Math.sin(u*PI)*.21*(1-v))
      }
      canvas.computeVertexNormals();
      mesh(yacht,canvas,sail,0,0,0)
    }
    const wake=mat(0xf1cf9c,0,.9);wake.transparent=true;wake.opacity=.38;wake.depthWrite=false;
    for(const d of [-1,1])ball(yacht,wake,-1.46,.036,d*.39,1.76,.023,.063).rotation.y=d*.158;
    const wings=new T.BufferGeometry(),flight=new T.BufferAttribute(new Float32Array(5*12*3),3);
    wings.setAttribute("position",flight);
    const gullMat=flat(0x382939);gullMat.side=T.DoubleSide;
    const flock=new T.Mesh(wings,gullMat);flock.frustumCulled=false;scene.add(flock);
    yacht.traverse(o=>o.raycast=()=>{});flock.raycast=()=>{};
    function horizon(){
      yacht.position.x=(time*.63+34)%64-32;
      yacht.position.y=-.635+.059*Math.sin(time*1.81);
      yacht.rotation.z=.05*Math.sin(time*1.52);
      flock.visible=night<.68;
      if(!flock.visible)return;
      for(let i=0;i<5;i++){
        const phase=time*4.72+i*2.87,x=(time*1.78+15)%65-26-i*1.26;
        const y=2.83+.34*Math.sin(time*.88+i)+.32*(i%3),z=-14-i*.54;
        const beat=Math.sin(phase)*(.5+.5*Math.sin(time*1.36+i));
        for(const d of [-1,1]){
          let j=i*12+(d===1?6:0);
          flight.setXYZ(j++,x,y,z);flight.setXYZ(j++,x-.046,y+.102,z);
          flight.setXYZ(j++,x+d*.312,y+.152+.109*beat,z);
          flight.setXYZ(j++,x+d*.312,y+.099+.109*beat,z);flight.setXYZ(j++,x+d*.312,y+.152+.109*beat,z);
          flight.setXYZ(j,x+d*.676,y+.31*beat,z-.107)
        }
      }
      flight.needsUpdate=true
    }
    const lantern = mat(0xffb25d);
    lantern.emissive.setHex(0xff9241);
    for (let i = 0; i < 38; i++)
      ball(
        scene,
        lantern,
        Math.sin(i * 237) * 19,
        0.1 + Math.sin(i * 53) * 0.43,
        -20,
        0.046,
        0.035,
        0.046,
      );
    let tower = group(scene, -8, -0.6, -19, "灯塔");
    const basalt=mat(0x443941,.02,.98),stone=new T.DodecahedronGeometry(1,0);
    for(let i=0;i<12;i++){
      const a=i*2.4,r=.68+i*.115;
      const o=mesh(tower,stone,basalt,Math.sin(a)*r,-.19,Math.cos(a)*r,.63+.21*Math.sin(i),.38+.27*Math.cos(i*3),.74);
      o.rotation.y=a
    }
    cyl(tower,basalt,0,.035,0,.98,.31);
    mesh(tower, new T.CylinderGeometry(0.42, 0.83, 4.5, 24), ivory, 0, 2.25, 0);
    cyl(tower, red, 0, 4.45, 0, 0.72, 0.21);
    cyl(tower, lantern, 0, 4.93, 0, 0.44, 0.73);
    mesh(tower, new T.ConeGeometry(0.71, 0.68, 24), red, 0, 5.62, 0);
    for (let h of [1.54, 3.06])
      mesh(
        tower,
        new T.CylinderGeometry(
          0.831 - (h + 0.26) * 0.091,
          0.831 - (h - 0.26) * 0.091,
          0.52,
          48,
        ),
        red,
        0,
        h,
        0,
      );
    for (let h of [4.6, 4.88])
      mesh(
        tower,
        new T.TorusGeometry(0.675, 0.021, 6, 40),
        dark,
        0,
        h,
        0,
      ).rotation.x = PI / 2;
    for (let i = 0; i < 12; i++) {
      let t = (PI * i) / 6;
      cyl(
        tower,
        dark,
        0.674 * Math.sin(t),
        4.7,
        0.674 * Math.cos(t),
        0.017,
        0.41,
      );
      if (i % 2 === 0)
        cyl(
          tower,
          bronze,
          0.45 * Math.sin(t),
          4.94,
          0.45 * Math.cos(t),
          0.033,
          0.8,
        );
    }
    for (let h of [1, 2.32, 3.77])
      box(tower, glass, 0, h, 0.83 - h * 0.091, 0.157, 0.267, 0.044);
    cyl(tower, bronze, 0, 6.12, 0, 0.023, 0.47);
    ball(tower, gold, 0, 6.33, 0, 0.057, 0.057, 0.057);
    let beam = group(tower, 0, 4.89, 0);
    let ray = mesh(
      beam,
      new T.ConeGeometry(1.09, 15, 24, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffd99d,
        transparent: true,
        opacity: 0.088,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
      7.5,
      0,
      0,
    );
    ray.rotation.z = PI / 2;
    ray.raycast = () => {};
    let asphalt = mat(0x39333d);
    asphalt.map=texture(256,256,g=>{
      g.fillStyle='#f2efee';g.fillRect(0,0,256,256);
      for(let i=0;i<22000;i++){
        g.fillStyle=i%3?'#170d2040':'#d0c4b2a0';
        g.fillRect(Math.random()*256,Math.random()*256,1.5,1.1)
      }
    });
    asphalt.map.wrapS=asphalt.map.wrapT=T.RepeatWrapping;
    asphalt.map.repeat.set(28,4);asphalt.roughness=.93;
    box(scene, asphalt, 0, -0.22, 0, 40, 0.4, 6.3);
    shade(scene,-2.85,-.014,-.53,5.4,2.6,.92).rotation.z=-.34;
    shade(scene,-.066,-.013,.52,2.45,1.93,.76);
    const beach=group(scene,1.84,.273,1.244,"沙滩球");
    const air=mat(0xffffff,.02,.31);
    air.map=texture(512,256,g=>{
      ['#d44037','#fff2cb','#29979b','#ffcc51','#fff4db','#306aa0','#d4533a','#fff0dc'].forEach((c,i)=>{
        g.fillStyle=c;g.fillRect(64*i,0,64,256);
        g.fillStyle='#0002';g.fillRect(64*i,0,1,256);
        g.fillStyle='#fff6';g.fillRect(64*i+1,0,1,256)
      });
      g.fillStyle='#fff4df';for(const y of [0,238])g.fillRect(0,y,512,18)
    });
    ball(beach,air,0,0,0,.29,.29,.29).rotation.set(.72,0,-.32);
    const patch=shade(scene,1.84,-.009,1.244,.86,.54,.77);
    toy(beach,"踢一脚沙滩球",(s,dt)=>{
      if(!Number.isFinite(s.age))return;
      if(!s.hit){
        s.hit=true;s.from=beach.position.x;s.to=s.on?3.02:1.84;s.bounce=0
      }
      const u=Math.min(1,s.age/1.72);
      const x=T.MathUtils.lerp(s.from,s.to,1-(1-u)**2.1);
      beach.rotation.z-=(x-beach.position.x)/.29;
      beach.position.x=patch.position.x=x;
      const i=s.age<.45?0:s.age<.69?1:2;
      if(i!==s.bounce){api.tone(i===1?102:86,.075);s.bounce=i}
      const t=(s.age-[0,.45,.69][i])/[.45,.24,.12][i];
      const lift=Math.max(0,t*(1-t))*[.98,.28,.07][i];
      beach.position.y=.273+lift;patch.material.opacity=.77-lift*2;
      const squash=1-.08*Math.exp(-t*14);
      beach.scale.set(1/Math.sqrt(squash),squash,1);
    },139);
    for (let x = -12; x < 13; x += 2.1) {
      box(scene, ivory, x, 0.006, 1.61, 1.35, 0.014, 0.064);
      if (x < 2.28 || x > 5.5) cyl(scene, bronze, x, 0.41, -2.49, 0.06, 0.86);
    }
    for (let edge of [2.3, 5.46]) {
      cyl(scene, bronze, edge, 0.427, -2.49, 0.065, 0.855);
      const outer = edge < 3 ? -14.5 : 14.5;
      for (let y of [0.41, 0.78])
        cyl(
          scene,
          bronze,
          (outer + edge) / 2,
          y,
          -2.49,
          0.032,
          Math.abs(outer - edge),
          "x",
        );
    }
    const car = group(scene, -2.85, 0, -0.53, "赛车");
    car.rotation.y = -0.34;
    let paint = mat(0xffe6bb, 0.39, 0.27);
    // Smooth body panels interpolated between sections along the chassis.
    function panelSurface(pts,m){
      const geo=new T.BufferGeometry(),verts=[],indices=[],cols=pts[0].length;
      const rows=pts[0].map((_,c)=>new T.CatmullRomCurve3(pts.map(row=>new V(...row[c]))).getPoints(40));
      for(let i=0;i<=40;i++)for(let j=0;j<cols;j++){
        verts.push(...rows[j][i].toArray());
        const n=i*cols+j;
        if(i&&j)indices.push(n-cols-1,n-1,n,n-cols-1,n,n-cols)
      }
      geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
      const uv=[];
      for(let i=0;i<verts.length;i+=3)uv.push(verts[i+2]*.6+.5,(verts[i+1]-.9)*1.66);
      geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      m.side=T.DoubleSide;mesh(car,geo,m,0,0,0)
    }
    const sections=[[-1.946,.681,.669],[-1.835,.785,.744],[-1.49,.874,.774],[-.9,.931,.771],[-.46,.965,.769],[.44,.974,.769],[1.23,.937,.774],[1.78,.867,.757],[1.947,.722,.685]];
    panelSurface(sections.map(([x,h,w])=>[
      [x,.26,-w*.85],[x,.32,-w],[x,h-.1,-w],[x,h-.035,-w*.979],[x,h,-w*.91],
      [x,h+.028,0],[x,h,w*.91],[x,h-.035,w*.979],[x,h-.1,w],[x,.32,w],[x,.26,w*.85]
    ]),paint);
    const glazing=mat(0x48617b,.41,.2);
    glazing.map=texture(256,256,g=>{
      const grad=g.createLinearGradient(0,0,50,240);
      ['#a8bada','#566582','#8799b1','#323144'].forEach((c,i)=>grad.addColorStop(i/3,c));
      g.fillStyle=grad;g.fillRect(0,0,256,256)
    });
    function cabin(rows,m){
      panelSurface(rows.map(([x,y,w])=>[[x,y,-w],[x,y+.029,-w*.9],[x,y+.052,0],[x,y+.029,w*.9],[x,y,w]]),m)
    }
    cabin([[-.94,.941,.714],[-.62,1.225,.66],[-.342,1.438,.608]],glazing);
    cabin([[.714,1.443,.612],[1.053,1.21,.668],[1.364,.922,.723]],glazing);
    cabin([[-.388,1.419,.63],[-.277,1.472,.636],[.25,1.489,.642],[.676,1.47,.631],[.78,1.414,.625]],paint);
    for(const d of [-1,1]){
      for(const [l,r,L,R] of [[-.89,.132,-.329,.132],[.168,1.31,.168,.711]]){
        const map=new T.BufferGeometry();
        map.setAttribute("position",new T.Float32BufferAttribute([l,.925,d*.729,r,.925,d*.729,R,1.443,d*.621,L,1.443,d*.621],3));
        map.setAttribute("uv",new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
        map.setIndex([0,1,2,0,2,3]);map.computeVertexNormals();mesh(car,map,glazing,0,0,0)
      }
      for(let [x,a] of [[-.924,-.346],[.15,.15],[1.34,.746]])
        line(car,x===.15?dark:paint,[x,.936,d*.729],[a,1.438,d*.622],x===.15?.029:.052);
      line(car,paint,[-.353,1.443,d*.62],[.744,1.443,d*.62],.042);
      line(car,dark,[-.91,.963,d*.734],[1.33,.963,d*.734],.016);
      for(const x of [-1.19,1.19]){
        mesh(car,new T.TorusGeometry(.439,.058,10,48,PI),paint,x,.377,d*.789);
        box(car,dark,x+.422,.25,d*.753,.035,.342,.25)
      }
    }
    for (let side of [-1, 1]) {
      let z = side * 0.77;
      box(car, red, 0, 0.606, z, 3.62, 0.137, 0.024);
      box(car, dark, 0, 0.49, z, 3.60, 0.035, 0.015);
      for (let x of [-1.19, 1.19]) {
        cyl(car, dark, x, 0.377, z, 0.403, 0.25, "z");
        cyl(car, ivory, x, 0.377, z * 1.18, 0.271, 0.044, "z");
        cyl(car, blackRubber(), x, 0.377, z * 1.225, 0.126, 0.026, "z");
        for (let i = 0; i < 8; i++)
          cyl(
            car,
            dark,
            x + 0.195 * Math.cos((i * PI) / 4),
            0.377 + 0.195 * Math.sin((i * PI) / 4),
            z * 1.23,
            0.035,
            0.011,
            "z",
          );
      }
    }
    box(car,paint,1.913,.516,0,.103,.46,1.395).rotation.z=.13;
    box(car,dark,-1.928,.5,0,.085,.378,1.36);
    box(car,dark,-1.949,.345,0,.093,.11,1.49);
    line(car,dark,[.676,1.523,0],[.947,1.934,0],.009);
    const scoop=group(car,-.028,1.542,0);
    ball(scoop,paint,0,0,0,.241,.062,.215);
    ball(scoop,dark,-.141,.006,0,.107,.047,.191);
    const chrome = mat(0xb0aa9e, 0.82, 0.21);
    chrome.roughnessMap=weather;
    const dash=group(car,.535,1.22,.685);
    dash.rotation.x=-.2;
    text(dash,"09   孙宇强",0,.012,.017,.55,.139,"#ffeac8");
    text(dash,"BAYANBULAK",0,-.098,.032,.46,.082,"#efb365");
    for(const x of [-.71,-.56]){
      line(car,dark,[x,.99,-.52],[x+.127,1.106,.12],.012);
      line(car,dark,[x+.127,1.106,.12],[x+.062,1.06,.58],.012)
    }
    for(const d of [-1,1]){
      const badge=group(car,-1.49,.83,d*.754);
      box(badge,chrome,0,0,0,.195,.053,.025);
      for(let j=0;j<4;j++)box(badge,dark,j*.048-.072,0,d*.016,.021,.046,.012).rotation.z=-.35;
    }
    for (let d of [-1, 1]) {
      let z = 0.793 * d;
      for (let x of [-1.19, 1.19]) {
        mesh(
          car,
          new T.TorusGeometry(0.404, 0.035, 9, 42, PI),
          dark,
          x,
          0.377,
          z,
        );
        for (let r of [0.142, 0.269, 0.342])
          mesh(
            car,
            new T.TorusGeometry(r, 0.009, 6, 46),
            r > 0.3 ? dark : chrome,
            x,
            0.377,
            d * (r > 0.3 ? 0.901 : 0.963),
          );
        for (let i = 0; i < 5; i++) {
          let a = i * PI * 0.4;
          cyl(
            car,
            chrome,
            x + 0.08 * Math.cos(a),
            0.377 + 0.08 * Math.sin(a),
            d * 0.959,
            0.018,
            0.035,
            "z",
          );
        }
      }
      for (let x of [-0.57, 0.14, 0.904])
        line(car, dark, [x, 0.31, z], [x, 0.95, z], 0.006);
      for (let x of [0.016, 0.79])
        box(car, chrome, x, 0.846, z, 0.148, 0.023, 0.026);
      line(car, dark, [-0.54, 0.99, z], [-0.64, 1.05, d * 0.942], 0.026);
      ball(car, red, -0.61, 1.058, d * 0.984, 0.078, 0.07, 0.136);
      ball(car, chrome, -0.555, 1.057, d * 0.984, 0.03, 0.055, 0.11);
      box(car, dark, 1.626, 0.923, d * 0.478, 0.15, 0.199, 0.046);
      box(car, red, 1.785, 0.702, z * 0.98, 0.144, 0.107, 0.039);
      box(car,chrome,.15,.903,z,1.86,.016,.021);
    }
    box(car, paint, 1.647, 1.028, 0, 0.32, 0.05, 1.66).rotation.z = 0.113;
    for (let i = -4; i <= 4; i++)
      box(car, chrome, -1.965, 0.527 + i * 0.025, 0, 0.015, 0.006, 0.92);
    function blackRubber() {
      return dark;
    }
    cyl(car, ivory, 0.07, 0.608, 0.802, 0.322, 0.036, "z");
    text(car, "9", 0.07, 0.61, 0.832, 0.534, 0.471, "#151319");
    box(car, dark, -1.94, 0.535, 0, 0.035, 0.244, 1.19);
    for (let z of [-0.55, -0.25, 0.25, 0.55])
      cyl(car, lantern, -1.97, 0.62, z, 0.116, 0.086, "x").name = "大灯";
    const rear=group(car,1.941,.623,0,"大灯");
    rear.rotation.z=.227;
    const ruby=mat(0x941825,.24,.24);
    box(rear,dark,0,0,0,.044,.205,1.46);
    for(const d of [-1,1]){
      box(rear,ruby,.032,0,d*.506,.05,.156,.396);
      box(rear,ivory,.063,0,d*.369,.015,.13,.056);
      for(let j=0;j<3;j++)box(rear,chrome,.059,.044*(j-1),d*.54,.004,.006,.272);
      cyl(car,chrome,1.96,.268,d*.532,.06,.174,"x");
      cyl(car,dark,2.05,.268,d*.532,.046,.008,"x")
    }
    box(car,dark,1.975,.402,0,.096,.116,1.513);
    box(car,chrome,2.026,.44,0,.02,.022,1.469);
    text(rear,"RALLY  09",.036,0,0,.54,.148,"#26141a","#f9d8a1").rotation.y=PI/2;
    let head = lamp(car, 0xffcd82, 0, -2.27, 0.63, 0.55, 6);
    // Parked road bike. Its silhouette remains outside the helmet hit area.
    const bike=group(scene,1.116,0,-.399);
    bike.rotation.y=-.22;
    const fuel=mat(0x137573,.47,.23),leather=mat(0x49251b,.03,.61);
    const spokes=[];
    for(const x of [-.839,.839]){
      mesh(bike,new T.TorusGeometry(.309,.082,12,44),dark,x,.375,0);
      mesh(bike,new T.TorusGeometry(.251,.025,8,48),chrome,x,.375,0);
      cyl(bike,chrome,x,.375,0,.082,.239,"z");
      for(let j=0;j<28;j++){
        let a=j*PI/14;
        spokes.push(x,.375,j%2?.066:-.066,x+.249*Math.sin(a),.375+.249*Math.cos(a),0)
      }
      mesh(bike,new T.TorusGeometry(.416,.039,8,32,1.89),fuel,x,.375,0,1,1,2.35).rotation.z=x<0?.91:.76;
      for(const d of [-1,1])line(bike,chrome,[x,.375,d*.114],x<0?[-.42,.872,d*.133]:[.46,1.198,d*.116],.03)
    }
    const wires=new T.BufferGeometry();
    wires.setAttribute("position",new T.Float32BufferAttribute(spokes,3));
    bike.add(new T.LineSegments(wires,new T.LineBasicMaterial({color:0xb3a592})));
    for(const d of [-1,1]){
      for(const [[x,y],[u,v]] of [[[-.84,.375],[0,.4]],[[-.38,.87],[.48,1.03]],[[.48,1.03],[.219,.33]],[[.219,.33],[-.39,.88]]])
        line(bike,dark,[x,y,d*.099],[u,v,d*.099],.041);
      line(bike,chrome,[.458,1.167,0],[.432,1.309,d*.38],.022);
      line(bike,dark,[.432,1.309,d*.32],[.417,1.31,d*.504],.036);
      line(bike,chrome,[.43,1.315,d*.29],[.498,1.558,d*.415],.012);
      ball(bike,chrome,.5,1.558,d*.416,.038,.066,.104);
      cyl(bike,chrome,-.051,.501,d*.135,.169,.119,"z");
      cyl(bike,dark,-.051,.501,d*.201,.099,.012,"z")
    }
    for(let j=0;j<8;j++)box(bike,j%2?dark:chrome,.119,.564+j*.031,0,.259,.028,.322);
    ball(bike,leather,-.566,.922,0,.506,.102,.208);
    ball(bike,fuel,.107,.96,0,.412,.212,.239).rotation.z=.153;
    ball(bike,ivory,.149,.982,.216,.119,.046,.029);
    cyl(bike,chrome,.13,1.165,0,.06,.034);
    for(let i=0;i<9;i++){
      const x=-.902+.085*i;
      mesh(bike,new T.TorusGeometry(.17,.008,5,22),leather,x,.916,0,1,.53,1).rotation.y=PI/2
    }
    for(const d of [-1,1]){
      const shock=group(bike,-.764,.575,d*.166);shock.rotation.z=-.49;
      cyl(shock,chrome,0,0,0,.018,.529);
      for(let j=0;j<6;j++)cyl(shock,gold,0,j*.044-.099,0,.039,.017);
      ball(bike,bronze,.584,1.076,d*.178,.051,.048,.053);
      line(bike,dark,[.424,1.274,d*.32],[.5,1.09,d*.14],.013)
    }
    cyl(bike,chrome,.732,1.115,0,.161,.021,"x");
    cyl(bike,chrome,.384,1.184,0,.075,.09);
    cyl(bike,dark,.384,1.235,0,.068,.014);
    cyl(bike,chrome,.659,1.115,0,.155,.179,"x");
    ball(bike,ivory,.75,1.115,0,.055,.138,.138);
    ball(bike,red,-1.055,.91,0,.06,.056,.117);
    cyl(bike,chrome,-.617,.281,.205,.063,.958,"x");
    const pipe=new T.CatmullRomCurve3([[.184,.765,.142],[.327,.542,.187],[.23,.288,.202],[-.24,.281,.205]].map(a=>new V(...a)));
    mesh(bike,new T.TubeGeometry(pipe,22,.041,8,false),chrome,0,0,0);
    line(bike,dark,[-.21,.361,.093],[-.325,-.017,.397],.022);
    bike.traverse(o=>o.raycast=()=>{});
    shade(scene,1.116,-.012,-.399,3.6,1.17,.79);
    const spare=group(scene,-2.76,-.019,1.32,"路书");
    {
      const y=.132;
      cyl(spare,dark,0,y,0,.398,.252);
      for(const dy of [-.093,.093])mesh(spare,new T.TorusGeometry(.362,.042,8,48),dark,0,y+dy,0).rotation.x=PI/2;
    }
    const pad=group(spare,0,.289,.042);
    pad.rotation.order="YXZ";pad.rotation.y=.33;pad.rotation.x=-.87;
    box(pad,leather,0,.27,0,.694,.577,.042);
    box(pad,ivory,0,.27,.024,.641,.538,.03);
    const note=mat(0xffffff,0,.95);
    note.map=texture(512,420,()=>{});
    const page=mesh(pad,new T.PlaneGeometry(.627,.523),note,0,.27,.043);
    note.side=T.DoubleSide;
    for(let j=-3;j<=3;j++)
      mesh(pad,new T.TorusGeometry(.046,.009,6,14),chrome,j*.087,.536,.015).rotation.y=PI/2;
    function route(n){
      const g=note.map.image.getContext("2d");
      g.fillStyle="#fff2cd";g.fillRect(0,0,512,420);g.fillStyle="#87271b";
      g.font="bold 42px SimSun";g.fillText("09   孙宇强     0"+(n+1),18,53);
      g.fillStyle="#272433";g.font="bold 59px SimSun";
      [["左 4    120","右 2     80","直行   300"],["右 3    100","左 5     60","上坡   140"],["左 2    200","右 4    130","终点    50"]][n].forEach((v,i)=>{
        g.fillRect(14,74+110*i,484,4);g.fillText(v,29,155+110*i)
      });
      note.map.needsUpdate=true
    }
    route(0);
    toy(spare,"翻一页领航路书",s=>{
      if(!Number.isFinite(s.age))return;
      const t=Math.min(1,s.age/.55);
      const arc=1.68*Math.sin(PI*t);
      page.rotation.x=-arc;
      page.position.y=.531-.261*Math.cos(arc);page.position.z=.043+.261*Math.sin(arc);
      if(!s.hit&&t>.5){s.n=((s.n||0)+1)%3;route(s.n);s.hit=true}
      if(t===1){page.rotation.x=0;page.position.set(0,.27,.043);s.age=Infinity}
    },245);
    let table = group(scene, -.066, 0, 0.52, "头盔");
    const iron=mat(0x69605a,.76,.39),brass=mat(0xbb8241,.71,.37);
    const link=new T.TorusGeometry(.026,.008,7,18);
    for(const side of [-1,1]){
      const point=t=>new V(side*.431*t,.666+.049*t*t,.627+.056*(1-t*t));
      for(let i=0;i<9;i++){
        const a=point(i/9),b=point((i+1)/9),mid=a.clone().lerp(b,.5);
        const ring=mesh(table,link,iron,mid.x,mid.y,mid.z,1.38,.86,1);
        ring.rotation.order="ZXY";
        ring.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);
        ring.rotation.x=i%2?1.14:-.23;
      }
    }
    const padlock=group(table,0,.614,.704);
    padlock.rotation.z=-.08;
    mesh(padlock,new T.TorusGeometry(.044,.011,8,22,PI),iron,0,.048,0);
    for(const d of [-1,1])cyl(padlock,iron,d*.044,.024,0,.011,.05);
    box(padlock,brass,0,-.048,0,.147,.122,.062);
    for(const y of [.007,-.102])box(padlock,gold,0,y,0,.15,.01,.065);
    cyl(padlock,dark,0,-.039,.033,.015,.005,"z");
    box(padlock,dark,0,-.059,.033,.012,.032,.005);
    box(table, wood, 0, 0.46, 0, 1.41, 0.92, 1.11);
    for (let x of [-0.63, 0.63])
      box(table, bronze, x, 0.48, 0, 0.065, 0.93, 1.14);
    for (let y of [0.12, 0.8]) box(table, bronze, 0, y, 0, 1.46, 0.071, 1.15);
    for (let i of [-1, 1]) {
      let latch = group(table, i * 0.431, 0.62, 0.565);
      box(latch, bronze, 0, 0, 0, 0.147, 0.26, 0.029);
      box(latch, gold, 0, 0.018, 0.026, 0.075, 0.133, 0.035);
      for (let d of [-1, 1])
        ball(latch, dark, 0, d * 0.104, 0.018, 0.013, 0.013, 0.011);
    }
    for (let d of [-1, 1])
      line(table, dark, [d * 0.16, 0.55, 0.563], [d * 0.16, 0.44, 0.66], 0.023);
    line(table, bronze, [-0.16, 0.44, 0.66], [0.16, 0.44, 0.66], 0.031);
    let helmet = group(table, 0, 1.41, 0);
    helmet.rotation.y = -0.54;
    ball(helmet, red, 0, 0.061, 0, 0.542, 0.57, 0.533);
    ball(helmet, glass, 0, 0.091, 0.294, 0.535, 0.292, 0.368);
    const lacquer = mat(0x991721, 0.43, 0.22);
    ball(helmet, lacquer, 0, -0.202, 0.24, 0.502, 0.225, 0.422);
    for (let h of [-0.327, -0.303])
      mesh(
        helmet,
        new T.TorusGeometry(0.437, 0.012, 8, 64),
        h < -0.31 ? dark : ivory,
        0,
        h,
        0.138,
        1,
        1.026,
        1,
      ).rotation.x = PI / 2;
    for (let d of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        ball(
          helmet,
          dark,
          d * (0.19 + 0.054 * i),
          -0.219,
          0.622 - i * 0.024,
          0.012,
          0.039,
          0.009,
        ).rotation.z = d * 0.41;
      cyl(helmet, bronze, d * 0.553, 0.09, 0.144, 0.055, 0.019, "x");
    }
    text(helmet, "Andrew", 0, -0.2, 0.665, 0.34, 0.11);
    for (let x of [-0.5, 0.5])
      cyl(helmet, gold, x, 0.09, 0.144, 0.09, 0.09, "x");
    let dock = group(scene, 3.88, 0.015, -1.31, "渔具");
    for (let j = 0; j < 17; j++)
      box(dock, wood, 0, 0, 2 - j * 0.46, 3.05, 0.12, 0.439);
    const rope = mat(0xc49a66, 0.02, 0.94);
    const seaRed=mat(0xe24625,.02,.51);
    const buoy=group(dock,1.41,.986,2.017,"救生圈");
    const hoop=group(buoy,0,-.455,0);
    const ringTarget=ball(hoop,dark,0,0,0,.397,.397,.115);
    ringTarget.visible=false;ringTarget.userData.hitArea=true;
    mesh(hoop,new T.TorusGeometry(.302,.085,16,56),seaRed,0,0,0);
    mesh(hoop,new T.TorusGeometry(.406,.014,6,56),rope,0,0,0);
    for(let k=0;k<4;k++){
      const a=k*PI/2;
      mesh(hoop,new T.TorusGeometry(.302,.088,14,9,.38),ivory,0,0,0).rotation.z=a-.19;
      ball(hoop,rope,.39*Math.sin(a),.39*Math.cos(a),0,.026,.026,.024)
    }
    line(buoy,rope,[0,0,-.17],[0,-.056,0],.02);
    toy(buoy,"推一下救生圈",s=>{
      const a=Math.min(6,s.age);
      buoy.rotation.z=.64*Math.sin(a*6.4)*Math.exp(-a*1.45)
    },164);
    for (let x of [-1.41, 1.41]) {
      box(dock, wood, x, -0.14, -1.68, 0.18, 0.2, 7.78);
      for (let j = 0; j < 17; j++)
        cyl(dock, bronze, x, 0.061, 2 - j * 0.46, 0.017, 0.006);
      for (let z of [1.84, 0.01, -1.82, -3.65, -5.48]) {
        cyl(dock, wood, x, -0.35, z, 0.092, 2.72);
        cyl(dock, bronze, x, 0.995, z, 0.099, 0.071);
        for (let h of [0.52, 0.862]) {
          for (let r of [-1, 0, 1])
            mesh(
              dock,
              new T.TorusGeometry(0.096, 0.013, 6, 18),
              rope,
              x,
              h + 0.024 * r,
              z,
            ).rotation.x = PI / 2;
          if (z > -5) {
            let curve = new T.CatmullRomCurve3([
              new V(x, h, z - 0.085),
              new V(x, h - 0.152, z - 0.915),
              new V(x, h, z - 1.745),
            ]);
            mesh(
              dock,
              new T.TubeGeometry(curve, 16, 0.019, 7, false),
              rope,
              0,
              0,
              0,
            );
          }
        }
      }
    }
    cyl(dock, glass, 0, 0.43, 1.29, 0.53, 0.83);
    for (let h of [0.084, 0.201, 0.734])
      mesh(
        dock,
        new T.TorusGeometry(0.529, 0.016, 8, 48),
        chrome,
        0,
        h,
        1.29,
      ).rotation.x = PI * 0.5;
    for (let d of [-1, 1])
      cyl(dock, chrome, 0.541 * d, 0.748, 1.29, 0.031, 0.073, "x");
    const bail = new T.CatmullRomCurve3(
      Array.from(
        { length: 21 },
        (_, i) =>
          new V(
            0.563 * Math.cos((i * PI) / 20),
            0.75 - 0.43 * Math.sin((i * PI) / 20),
            1.29 + 0.594 * Math.sin((i * PI) / 20),
          ),
      ),
    );
    mesh(dock, new T.TubeGeometry(bail, 28, 0.014, 6, false), chrome, 0, 0, 0);
    cyl(dock, wood, 0, 0.321, 1.889, 0.039, 0.3, "x");
    cyl(dock, gold, 0, 0.86, 1.29, 0.55, 0.056);
    cyl(dock, dark, 0, 0.897, 1.29, 0.478, 0.025);
    for (let k of [-1, 1]) {
      const rod=group(dock,k*.096,.896,1.192);
      const end=new V(k*.744,1.984,-.552),len=end.length();
      rod.quaternion.setFromUnitVectors(new V(0,1,0),end.clone().normalize());
      mesh(rod,new T.CylinderGeometry(.008,.032,len,12),dark,0,len*.5,0);
      cyl(rod,rope,0,.178,0,.05,.37);
      for(const y of [.012,.29,.49,.7,1.13,1.61,1.98,len-.014]){
        cyl(rod,y<.3?dark:seaRed,0,y,0,y<.3?.053:.038-.011*y,.041);
        if(y>.6)mesh(rod,new T.TorusGeometry(.03,.005,5,12),chrome,0,y,.047).rotation.x=PI/2
      }
      cyl(rod,chrome,0,.387,.081,.098,.102,"z");
      cyl(rod,dark,0,.387,.141,.083,.034,"z");
      cyl(rod,gold,0,.387,.16,.058,.021,"z");
      line(rod,chrome,[0,.387,.184],[k*.117,.432,.185],.012);
      cyl(rod,wood,k*.117,.432,.203,.026,.067,"z");
      line(rod,ivory,[0,.495,.075],[0,len,.046],.0025);
      const fishing=group(dock,k*.84,2.88,.64,"浮漂"+k);
      cyl(fishing,rope,0,-.66,0,.005,1.32);
      ball(fishing,seaRed,0,-1.37,0,.079,.15,.079);
      cyl(fishing,ivory,0,-1.37,0,.081,.065);
      cyl(fishing,gold,0,-1.53,0,.014,.1);
      const hit=ball(fishing,dark,0,-1.37,0,.145,.215,.145);hit.visible=false;hit.userData.hitArea=true;
      toy(fishing,"轻拨浮漂",s=>{
        const a=Math.min(s.age,6);
        fishing.rotation.z=k*(.024*Math.sin(2*time+k)+.32*Math.sin(6*a)*Math.exp(-a*1.5))
      },k===1?550:410)
    }
    const fork=group(dock,.91,.067,2.005,"鱼叉");
    fork.rotation.z=-.25;
    cyl(fork,wood,0,.906,0,.032,1.814);
    cyl(fork,rope,0,.467,0,.04,.344);
    for(const y of [.28,.65,1.72,1.775])cyl(fork,bronze,0,y,0,.044,.04);
    for(let k=-1;k<=1;k++){
      line(fork,chrome,[0,1.79,0],[k*.142,1.922,0],.021);
      cyl(fork,chrome,k*.142,2.042,0,.016,.263);
      mesh(fork,new T.ConeGeometry(.044,.15,6),chrome,k*.142,2.236,0)
    }
    toy(fork,"敲一下鱼叉",s=>{
      const a=Math.min(4,s.age);
      fork.rotation.z=-.25+.16*Math.sin(a*10)*Math.exp(-a*2)
    },207);
    let lampPost = group(scene, 2.18, 0, -1.77, "海灯");
    cyl(lampPost, bronze, 0, 1.28, 0, 0.054, 2.6);
    cyl(lampPost, lantern, 0, 2.67, 0, 0.18, 0.49);
    mesh(lampPost, new T.ConeGeometry(0.361, 0.27, 16), dark, 0, 3.04, 0);
    for(const [y,r,h] of [[.14,.134,.28],[.32,.092,.1],[2.37,.144,.15],[2.433,.235,.06],[2.909,.239,.052],[3.188,.041,.086]]){
      cyl(lampPost,bronze,0,y,0,r,h);
      cyl(lampPost,gold,0,y+h*.48,0,r+.006,.014)
    }
    for(let i=0;i<6;i++)cyl(lampPost,bronze,.194*Math.sin(i*PI/3),2.67,.194*Math.cos(i*PI/3),.012,.45);
    let pool = lamp(lampPost, 0xff963c, 4, 0, 2.45, 0.12, 7);
    let points = new T.BufferGeometry(),
      count = innerWidth < 680 ? 4800 : 9600,
      arr = new Float32Array(count * 3),
      colors = new Float32Array(count * 3),
      seeds = [];
    points.setAttribute("position", new T.BufferAttribute(arr, 3));
    points.setAttribute("color", new T.BufferAttribute(colors, 3));
    const fireworks = new T.Points(
      points,
      new T.ShaderMaterial({
        vertexShader:
          "varying vec3 tint; void main(){tint=color;vec4 pos=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*pos;gl_PointSize=clamp(175./max(1.,-pos.z),4.,21.);}",
        fragmentShader:
          "varying vec3 tint;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float core=exp(-d*d*85.);float glow=exp(-d*d*6.);gl_FragColor=vec4(tint*(core*2.3+glow*.33)+vec3(core*length(tint)*.42),1.);}",
        transparent: true,
        vertexColors: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    fireworks.frustumCulled = false;
    fireworks.raycast = () => {};
    scene.add(fireworks);
    const lines = new T.BufferGeometry(),
      vertsTail = new Float32Array(count * 6),
      tints = new Float32Array(count * 6);
    lines.setAttribute("position", new T.BufferAttribute(vertsTail, 3));
    lines.setAttribute("color", new T.BufferAttribute(tints, 3));
    const streamers = new T.LineSegments(
      lines,
      new T.LineBasicMaterial({
        transparent: true,
        opacity: 0.54,
        blending: T.AdditiveBlending,
        depthWrite: false,
        vertexColors: true,
      }),
    );
    streamers.frustumCulled = false;
    streamers.raycast = () => {};
    scene.add(streamers);
    let offset = 0,
      volley = 0;

    strike = (x, y, double = false, power = 1) => {
      if (state !== "sky") return;
      nightGoal = true;
      let v = new V(x * 2 - 1, 1 - 2 * Math.min(0.75, y), 0.3)
        .unproject(cam)
        .sub(cam.position)
        .normalize()
        .multiplyScalar(14)
        .add(cam.position);
      if (typeof double === "string") {
        hold = 1;
        let dot = (dx, dy, color, life = 1) => {
          seeds[offset++ % count] = {
            x: v.x,
            y: v.y,
            z: v.z,
            a: 0,
            r: 0,
            vz: 0,
            t: time,
            col: new C(color),
            dx,
            dy,
            life,
            kind: double,
          };
        };
        if (double === "cake" || double === "wand" || double === "tilt") {
          lights.hit(x, y, double, power);
          if (double === "cake") api.tone(710, 0.3);
          return;
        }
        for (let i = 0; i < 60; i++) {
          let a = i * 0.105,
            r = double === "charge" ? 0.18 + power * 0.56 : i * 0.086;
          if (double === "meteor")
            dot(power * r, -r * 0.47 + Math.random() * 0.09, 0xabedff, 1.4);
          else
            dot(
              r * Math.cos(double === "tilt" ? power + r : a),
              r * Math.sin(double === "tilt" ? power + r : a),
              i % 2 ? 0xffb05e : 0xbbddff,
              0.48,
            );
        }
        return;
      }
      const style = volley++ % 5;
      for (let k of double ? [-1, 1] : [0]) {
        let col = new C(
          [0xffad52, 0x70daff, 0xff5e8c, 0xc4a6ff][
            Math.floor(Math.random() * 4)
          ],
        );
        for (let j = 0; j < (innerWidth < 680 ? 136 : 225); j++) {
          let a = Math.random() * 6.283,
            r =
              (style === 1
                ? 0.98 + Math.random() * 0.03
                : style === 2
                  ? j % 2
                    ? 0.56
                    : 1
                  : Math.random() ** 0.27) *
              2.75 *
              power;
          let vz = Math.random() - 0.5,
            hue = j % 6 === 0 ? new C(0xffdb87) : col;
          const duration =
              1.24 + Math.random() * 0.92 + (style === 3 ? 0.84 : 0),
            drag = 1.38 + Math.random() * 0.86,
            lift = 0.57 + 0.09 * k,
            wind = Math.random() * 0.16 + 0.07;
          for (let trail = 0; trail < 8; trail++) {
            seeds[offset++ % count] = {
              x: v.x + k * 1.7,
              y: Math.max(2, v.y),
              z: v.z,
              a,
              r,
              col: hue,
              trail,
              style,
              duration,
              drag,
              wind,
              lift,
              rocket: j === 0,
              t: time + lift,
              vz,
            };
          }
        }
      }
      api.tone(106, 0.55);
    };
    draw = (t, f) => {
      night += (+nightGoal - night) * f * 0.18;
      horizon();
      skyMat.uniforms.night.value = waterMat.uniforms.night.value = night;
      waterMat.uniforms.time.value = t * 0.001;
      starMat.opacity = night;
      sun.intensity = 2.23 - night * 1.95;
      skyFill.intensity=1.08-night*.94;
      hemi.intensity = 1.14 - night * 0.88;
      pool.intensity = night * 7;
      scene.environmentIntensity = 1 - night * 0.83;
      if (toolLid) {
        toolLid.rotation.x +=
          ((toolOpen ? -1.64 : 0) - toolLid.rotation.x) * f * 0.66;
        toolTray.position.y =
          0.103 +
          0.051 * T.MathUtils.smoothstep(-toolLid.rotation.x, 0.58, 1.65);
      }
      head.intensity += ((headlights ? 12 : 0) - head.intensity) * f;
      ruby.emissive.setHex(headlights?0xff2309:0x250000);
      beam.rotation.y = t * 0.00042;
      helmet.rotation.y = -0.52 + turn;
      if (state === "sky") {
        pos.set(0.4, 2.1, -3.26);
        look.set(0, 5.5, -15);
        tip = "长按蓄力 · 双击蛋糕 · 拖动仙女棒 · 横划流星";
        if (!hold && elapsed > 1.35) {
          hold = 1;
          strike(0.48, 0.39, true);
        }
      }
      let cursor = 0;
      for (let j = 0; j < seeds.length; j++) {
        let a = seeds[j],
          raw = time - a.t,
          s = Math.max(0, raw - (a.trail || 0) * 0.024),
          u = Math.min(1, s / (a.duration || 1.95)),
          r = a.r * (1 - Math.exp(-s * (a.drag || 2))),
          i = j * 3;
        arr[i] = a.x + Math.cos(a.a) * r + (a.wind || 0) * s * s;
        arr[i + 1] =
          a.y +
          Math.sin(a.a) * r -
          ((a.style === 3 ? 1.55 : 0.97) * s * s) / (1 + 0.33 * s);
        arr[i + 2] = a.z + a.vz * r;
        let intensity =
          (1 - u) ** 1.22 * (a.trail ? 0.42 * (1 - a.trail / 8) : 1.75);
        if (a.style === 4 && s > 0.35)
          intensity *= 0.56 + 0.44 * Math.sin(s * 25 + Math.floor(j / 8));
        if (a.trail && s === 0) intensity = 0;
        if (a.kind) {
          let age = Math.min(1, s / a.life),
            k =
              a.kind === "meteor"
                ? s * 2 - 0.6
                : a.kind === "cake"
                  ? Math.min(1, s * 2.5)
                  : 1;
          arr[i] = a.x + a.dx * k;
          arr[i + 1] = a.y + a.dy * k - Math.max(0, s - 2) ** 2;
          intensity = (1 - age) * (0.9 + Math.sin(j + t * 0.005) * 0.45) * 2;
        }
        if (raw < 0) {
          intensity = 0;
          if (a.rocket) {
            let h = Math.max(0, 1 + (raw - a.trail * 0.019) / a.lift);
            arr[i] = a.x * h + 0.38 * (1 - h) + 0.06 * Math.sin(h * 8);
            arr[i + 1] = a.y - (a.y - 0.15) * (1 - h) ** 1.6;
            intensity = 2 * (1 - a.trail / 8);
          }
        }
        if (a.trail && intensity > 0 && j > 0 && seeds[j - 1]?.a === a.a) {
          for (let b = 0; b < 3; b++) {
            vertsTail[cursor] = arr[i - 3 + b];
            tints[cursor++] = colors[i - 3 + b] * 0.8;
          }
          for (let b = 0; b < 3; b++) {
            vertsTail[cursor] = arr[i + b];
            tints[cursor++] =
              intensity * (b === 0 ? a.col.r : b === 1 ? a.col.g : a.col.b);
          }
        }
        colors[i] = a.col.r * intensity;
        colors[i + 1] = a.col.g * intensity;
        colors[i + 2] = a.col.b * intensity;
      }
      lines.setDrawRange(0, cursor / 3);
      lines.attributes.position.needsUpdate =
        lines.attributes.color.needsUpdate = true;
      points.attributes.position.needsUpdate =
        points.attributes.color.needsUpdate = true;
    };
  }

  if (sea) coast();
  else stage();
  let disposed = false;
  async function detail() {
    let { GLTFLoader } = await import("./art/GLTFLoader.js");
    const gl = new GLTFLoader();
    async function prop(n, name, x, y, z, w, rot = 0) {
      await loadProp(n);let model = (await gl.loadAsync("art/props/" + n + "/model.gltf")).scene;
      if (disposed) return;
      if (n === "metal_toolbox") {
        toolLid = model.getObjectByName("metal_toolbox_lid");
        toolTray = model.getObjectByName("metal_toolbox_tray");
        toolLid.rotation.x = 0;
        toolTray.position.y = 0.103;
        const steel = mat(0xb8bab9, 0.78, 0.24),
          grip = mat(0xc84223);
        for (let i = 0; i < 2; i++) {
          let tool = group(toolTray, 0, 0.016, i * 0.073 - 0.036);
          tool.rotation.y = i ? 0.08 : -0.06;
          cyl(tool, steel, 0, 0, 0, 0.006, 0.258, "x");
          if (i) {
            cyl(tool, grip, -0.084, 0, 0, 0.014, 0.12, "x");
            box(tool, steel, 0.136, 0, 0, 0.026, 0.003, 0.016);
          } else
            for (let d of [-1, 1])
              mesh(
                tool,
                new T.TorusGeometry(0.016, 0.005, 6, 20),
                steel,
                d * 0.137,
                0,
                0,
              ).rotation.x = PI / 2;
        }
      }
      model.traverse((o) => {
        o.name = "";
        if (o.isMesh) {
          o.receiveShadow = true;
          o.castShadow = n !== "coastal_cliff_02";
        }
      });
      let b = new T.Box3().setFromObject(model),
        size = b.getSize(new V()),
        center = b.getCenter(new V());
      let holder = group(scene, x, y, z, name);
      model.position.sub(new V(center.x, b.min.y, center.z));
      holder.add(model);
      if (n === "chinese_stool") stool = holder;
      holder.scale.setScalar(w / Math.max(size.x, size.y, size.z));
      if (n === "GothicCommode_01")
        holder.scale.set(1.12 / size.x, 1.15 / size.y, 0.95 / size.z);
      holder.rotation.y = rot;
      if (n === "coastal_cliff_02") {
        model.traverse((o) => {
          if (o.isMesh) {
            let a = o.geometry.attributes.position;
            for (let i = 0; i < a.count; i++) {
              let u = (a.getX(i) - b.min.x) / size.x;
              a.setY(
                i,
                b.min.y +
                  (a.getY(i) - b.min.y) *
                    Math.max(0, 1 - u ** 3) *
                    (0.86 + 0.18 * Math.cos(u * 21)),
              );
            }
            a.needsUpdate = true;
            o.geometry.computeVertexNormals();
          }
        });
      }
    }
    if (sea)
      await Promise.all([
        prop("coastal_cliff_02", "灯塔", -23, -1.5, -27, 32, 0.17),
        prop("metal_toolbox", "工具箱", -1.52, 0.02, 1.84, 1.04, -0.34),
        prop("wooden_barrels_01", "渔具", 5.39, 0.05, -1, 1.8, 0.35),
      ]);
    else
      await Promise.all([
        prop("chinese_stool", "妆凳", -2.53, 0.01, 1.08, 0.86, -0.31),
        prop("GothicCommode_01", "留声机", 1.21, 0.006, -0.34, 1.15),
        prop("vintage_suitcase", "戏单", -.19, .02, .17, 1.07, -.09),
      ]);
  }
  detail().catch(console.error);
  const locations = {
    妆镜: [-2.46, 1.73, -0.18, 3],
    头面: [-2.33, 1.24, 0.23, 3],
    戏单: [-0.44, 1.04, -0.32, 4],
    赛车: [-2.85, 1, -0.47, 6],
    头盔: [-.066, 1.37, 0.5, 7],
    渔具: [3.88, 0.86, 0.02, 8],
  };
  let names = {
    妆凳: "拉出或推回妆凳",
    珠0: "拖动珠子",
    珠1: "拖动珠子",
    珠2: "拖动珠子",
    珠3: "拖动珠子",
    珠4: "拖动珠子",
    妆镜: "商细蕊 · 入妆",
    头面: "商细蕊 · 试戴头面",
    戏单: "金啸天 · 验戏单",
    留声机: "听唱片",
    酒瓶: "明浩 · 记忆调酒室",
    镜灯: "开关镜灯",
    帷幕: "拉动帷幕",
    赛车: "孙宇强 · 查看路书",
    头盔: "周欢歌 · 装饰头盔",
    渔具: "袁华 · 出海",
    灯塔: "等待夜幕",
    海灯: "亮灯看烟花",
    衣架: "拨动戏服",
    大灯: "开关车灯",
    工具箱: "打开工具箱",
  };
  function run(name) {
    const toy=props.get(name);
    if(toy){
      toy.on=!toy.on;toy.age=0;toy.hit=false;
      if(name.startsWith("妆匣"))api.foley("drawer");
      else if(name.startsWith("香露"))api.foley("spray");
      else if(name==="路书")api.foley("paper");
      else if(toy.frequency)api.tone(toy.frequency,.09);
      return
    }
    if (name === "妆凳") {
      stoolOut = !stoolOut;
      api.tone(142, 0.15);
      return;
    }
    if (name === "工具箱") {
      toolOpen = !toolOpen;
      names.工具箱 = toolOpen ? "合上工具箱" : "打开工具箱";
      api.tone(toolOpen ? 370 : 190, 0.1);
    } else if (name === "衣架") {
      wardrobe++;
      api.tone(330);
    } else if (name === "大灯") {
      headlights = !headlights;
      api.tone(220);
    } else if (name === "酒瓶" || /^b\d$/.test(name)) api.bar();
    else if (name === "镜灯") {
      mirrorOn = !mirrorOn;
      switchedAt=time;
      api.tone(260);
    } else if (name === "帷幕") {
      curtain = !curtain;
      api.foley("cloth");
    } else if (name === "留声机") api.gram();
    else if (name === "灯塔" || name === "海灯") {
      hold = 0;
      nightGoal = true;
      mode("sky");
    } else if (locations[name]) {
      mode("zoom");
      action = name;
      api.tone(289);
    }
  }
  let ray = new T.Raycaster();
  function pick(e) {
    ray.setFromCamera(
      {
        x: (2 * e.clientX) / innerWidth - 1,
        y: 1 - (2 * e.clientY) / innerHeight,
      },
      cam,
    );
    // Three.js also intersects hidden meshes. Only intentional touch targets
    // may be invisible, and a hidden parent always disables the whole prop.
    for (const {object} of ray.intersectObjects(scene.children, true)) {
      let target = "";
      let visible = true;
      for (let o = object; o && o !== scene; o = o.parent) {
        if (!o.visible && !(o === object && o.userData.hitArea)) {
          visible = false;
          break;
        }
        if (!target && o.name) target = o.name;
      }
      if (visible) return target;
    }
    return "";
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    down = {
      at: performance.now(),
      x: e.clientX,
      y: e.clientY,
      obj: pick(e),
      pan,
      pitch,
      turn,
    };
  };
  el.onpointermove = (e) => {
    if (state === "sky" && e.shiftKey) {
      lights.hit(0.5, 0.42, "tilt", (e.clientY / innerHeight - 0.5) * 2.3);
      return;
    }
    if (!down) {
      hover = pick(e);
      el.style.cursor = hover || state === "sky" ? "pointer" : "grab";
      return;
    }
    let dx = e.clientX - down.x,
      dy = e.clientY - down.y;
    if (state === "room" && moveables.has(down.obj)) {
      const bead = moveables.get(down.obj),
        pt = new V();
      ray.setFromCamera(
        {
          x: (2 * e.clientX) / innerWidth - 1,
          y: 1 - (2 * e.clientY) / innerHeight,
        },
        cam,
      );
      if (ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), -0.962), pt)) {
        bead.parent.worldToLocal(pt);
        pt.x = T.MathUtils.clamp(pt.x, 0.143, 0.706);
        pt.z = T.MathUtils.clamp(pt.z, -0.5, 0.5);
        if (
          [...moveables.values()].every(
            (b) => b === bead || pt.distanceTo(b.position) > 0.146,
          )
        )
          bead.position.copy(pt);
      }
      return;
    }
    if (state === "room" && down.obj === "帷幕") {
      if (Math.abs(dx) > 14) curtain = dx * (down.x - innerWidth / 2) > 0;
      return;
    }
    if (state === "sky" && Math.hypot(dx, dy) > 5)
      lights.hit(e.clientX / innerWidth, e.clientY / innerHeight, "wand");
    if (state === "room") {
      pan = T.MathUtils.clamp(down.pan - (dx / innerWidth) * 6, -4.15, 4.1);
      pitch = T.MathUtils.clamp(
        down.pitch + (dy / innerHeight) * 2,
        -0.84,
        1.2,
      );
    }
    if (state === "zoom" && action === "头盔") turn = down.turn + dx * 0.013;
  };
  el.onpointerup = (e) => {
    if (!down) return;
    let { x, y, obj, at } = down;
    down = null;
    if (!api.active()) return;
    if (state === "sky") {
      let now = performance.now(),
        dx = e.clientX - x;
      let u = e.clientX / innerWidth,
        v = e.clientY / innerHeight;
      hold = 1;
      if (Math.abs(dx) > 50 && now - at < 370)
        strike(u, v, "meteor", Math.sign(dx));
      else if (Math.hypot(dx, e.clientY - y) < 12) {
        if (now - prevTap < 320) {
          clearTimeout(tapTimer);
          strike(u, v, "cake");
          prevTap = -1000;
        } else if (now - at > 300)
          strike(u, v, false, 1 + Math.min(0.75, (now - at) / 1800));
        else {
          prevTap = now;
          tapTimer = setTimeout(() => strike(u, v), 320);
        }
      }
    }
    if (Math.hypot(e.clientX - x, e.clientY - y) > 10) return;
    if (state === "zoom") {
      play(locations[action][3]);
      return;
    }
    if (state === "room") run(obj);
  };
  el.onpointercancel = () => (down = null);
  function keys(e) {
    if (!api.active()) return;
    if (e.key === "Escape") mode("room");
    if (e.key === "ArrowLeft" || e.key === "ArrowRight")
      pan = T.MathUtils.clamp(
        pan + (e.key === "ArrowLeft" ? -0.66 : 0.66),
        -4,
        4,
      );
    if (e.key === "Enter" && e.target === document.body) {
      if (state === "sky") strike(0.25 + Math.random() * 0.5, 0.32, true);
      else if (state === "zoom") play(locations[action][3]);
    }
  }
  addEventListener("keydown", keys);
  returnBtn.onclick = () => mode("room");
  host.querySelector(".gestures").onclick = () => api.hands(strike);
  function drawFrame(t) {
    frame = requestAnimationFrame(drawFrame);
    if (mobile && t - last < 30) return;
    let dt = Math.min(0.09, (t - last) / 1000);
    last = t;
    if (!api.active()) return;
    let f = 1 - Math.exp(-dt * 4.6);
    if (
      cam.aspect !== innerWidth / innerHeight ||
      !el.style.width ||
      parseInt(el.style.height) !== innerHeight
    ) {
      renderer.setSize(innerWidth, innerHeight);
      cam.aspect = innerWidth / innerHeight;
      cam.updateProjectionMatrix();
    }
    time += dt;
    elapsed += dt;
    pos.set(
      pan * 0.82,
      sea ? 2.47 : 2.28,
      Math.min(9.25, Math.max(5.1, 9.48 / Math.max(1.35,cam.aspect)) + Math.max(0,1.35-cam.aspect)*2.8),
    );
    look.set(pan, (sea ? 1.33 : 1.55) + pitch, 0);
    if (state==="room" && mobile && cam.aspect>2.1) look.y-=.13;
    if (sea && state === "room") {
      look.y -= 0.16;
      if (toolOpen) {
        pos.set(-1.96, 2.26, cam.aspect < 1 ? 4.86 : 3.65);
        look.set(-1.52, 0.36, 1.84);
      }
    }
    tip =
      names[hover] ||
      (/^b\d$/.test(hover)
        ? names.酒瓶
        : sea
          ? "拖动环顾　·　点亮海灯看烟花"
          : "拖动环顾　·　探索妆台与散场后的休息区");
    if (sea && state === "room" && toolOpen) tip = "轻触工具箱合盖";
    if (state === "zoom") {
      let [x, y, z] = locations[action];
      pos.set(x, y + 0.51, z + (cam.aspect < 1 ? 4.27 : 2.46));
      look.set(x, y, z);
      tip =
        names[action] +
        "　·　" +
        (action === "头盔" ? "拖动旋转，" : "") +
        "轻触进入";
    }
    if(state==="room"&&props.has(hover))tip=props.get(hover).label;
    for(const prop of props.values()){
      prop.age+=dt;
      prop.update(prop,dt)
    }
    draw(t, f);
    cam.position.lerp(pos, f);
    view.lerp(look, f);
    cam.lookAt(view);
    if (info.textContent !== tip) info.textContent = tip;
    renderer.render(scene, cam);
    if (state === "sky") lights.draw(t);
  }
  mode("room");
  if (daySwitch) {
    daySwitch.id="daySwitch";
    daySwitch.setAttribute("role","switch");
    daySwitch.setAttribute("aria-label","海岸夜景");
    daySwitch.setAttribute("aria-checked","false");
    daySwitch.title="切换至夜晚";
    daySwitch.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg><svg viewBox="0 0 24 24"><path d="M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z"/></svg>';
    daySwitch.onclick=toggleDay;
    document.querySelector("#full").before(daySwitch);
  }
  function toggleDay(){
    nightGoal=!nightGoal;
    mode("room");
  }
  drawFrame(performance.now());
  return {
    focus,
    sky: () => run("海灯"),
    day:toggleDay,
    dispose() {
      daySwitch?.remove();
      clearTimeout(tapTimer);
      disposed = true;
      cancelAnimationFrame(frame);
      api.handsOff();
      removeEventListener("keydown", keys);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
        o.shadow?.dispose();
      });
      env.dispose();
      weather.dispose();
      renderer.dispose();
      host.remove();
    },
  };
}
