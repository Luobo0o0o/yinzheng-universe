const mobile = matchMedia("(pointer:coarse)").matches || innerWidth < 850;
import { nightLights } from "./starlight.js";
import * as T from "./art/three.module.js";
const PI = Math.PI,
  V = T.Vector3,
  C = T.Color;
export function build(host, api) {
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
  sun.position.set(-4, 7, 4);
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
    mirrorOn = true,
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
      box(scene, wood, 0, -0.07, i * 0.42 - 5, 20, 0.12, 0.409);
    box(scene, wood, 0, 2.8, -4.36, 20, 7, 0.25);
    let drapes = [];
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
      mesh(g, cloth, mat(0x770d22, 0.1, 0.69), 0, 0, 0);
      for (let i of [-1, 1]) cyl(g, gold, i * 2.65, 0, 0.2, 0.033, 5.8);
    }
    const stageWall = group(scene, 0, 2.17, -3.93, "帷幕");
    box(stageWall, wood, 0, 0, 0, 1.96, 3.34, 0.14);
    box(stageWall, gold, 0, 0, 0.082, 1.88, 3.26, 0.035);
    let portraitMap = new T.TextureLoader().load("art/stage-portrait.jpg");
    portraitMap.colorSpace = T.SRGBColorSpace;
    mesh(
      stageWall,
      new T.PlaneGeometry(1.8, 3.2),
      new T.MeshBasicMaterial({ map: portraitMap }),
      0,
      0,
      0.11,
    );
    const vanity = group(scene, -2.53, 0, -0.12, "妆镜");
    vanity.rotation.y = 0.22;
    box(vanity, wood, 0, 0.78, 0, 2.86, 0.19, 1.36);
    for (let x of [-1.12, 1.12]) {
      box(vanity, wood, x, 0.37, 0, 0.46, 0.77, 1.11);
      for (let y of [0.2, 0.53]) {
        box(vanity, bronze, x, y, 0.58, 0.42, 0.275, 0.055);
        ball(vanity, gold, x, y, 0.631, 0.054, 0.054, 0.049);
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
    for (let i = 0; i < 3; i++) {
      let perfume = group(vanity, -1.16 + i * 0.29, 0.875, -0.06);
      let enamel = mat([0x913539, 0x257178, 0xa37b2f][i], 0.4, 0.16);
      perfume.scale.y = 1 + 0.16 * i;
      mesh(
        perfume,
        new T.LatheGeometry(
          [
            [0, 0],
            [0.12, 0.012],
            [0.126, 0.065],
            [0.117, 0.208],
            [0.092, 0.239],
            [0.041, 0.256],
            [0.04, 0.32],
            [0, 0.32],
          ].map((a) => new T.Vector2(...a)),
          16,
        ),
        enamel,
        0,
        0,
        0,
      );
      cyl(perfume, gold, 0, 0.295, 0, 0.05, 0.055);
      ball(perfume, ivory, 0, 0.365, 0, 0.065, 0.057, 0.065);
      ball(perfume, gold, 0, 0.146, 0.123, 0.063, 0.079, 0.008);
    }
    const mirror = group(vanity, 0, 1.97, -0.45);
    ball(mirror, gold, 0, 0, 0, 1.24, 1.36, 0.13);
    let reflected = mat(0x657284, 0.75, 0.18);
    ball(mirror, reflected, 0, 0, 0.056, 1.13, 1.24, 0.119);
    let bulbs = mat(0xffecd1);
    for (let i = 0; i < 21; i++) {
      let a = (i * 2 * PI) / 21;
      ball(
        mirror,
        bulbs,
        1.17 * Math.sin(a),
        1.26 * Math.cos(a),
        0.12,
        0.064,
        0.064,
        0.064,
      );
    }
    let warm = lamp(mirror, 0xffae51, 5, 0, 0.5, 0.75, 4);
    let sw = group(vanity, 1.23, 0.995, 0.39, "镜灯");
    cyl(sw, gold, 0, 0, 0, 0.103, 0.22);
    ball(sw, bulbs, 0, 0.11, 0, 0.106, 0.105, 0.106);
    for (let j = 0; j < 5; j++) {
      let x = -1.05 + j * 0.196;
      cyl(vanity, j % 2 ? red : ivory, x, 0.95, 0.34, 0.092, 0.16);
      cyl(vanity, gold, x, 1.046, 0.34, 0.099, 0.046);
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
    const robes = [0x183d46, 0x932434, 0x594373].map((color, i) => {
      let robe = group(rail, (i - 1) * 0.48, 2.65, i * 0.12),
        silk = mat(color, 0.54);
      line(robe, gold, [0, 0.24, 0], [0, 0, 0], 0.016);
      let geo = new T.PlaneGeometry(1, 2.31, 36, 32),
        p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) {
        let u = p.getX(j),
          v = 1.155 - p.getY(j);
        p.setXYZ(
          j,
          u * (0.72 + v * 0.23),
          -v + 0.035 * Math.cos(u * 23) * v,
          0.044 * Math.sin(u * 32),
        );
      }
      geo.computeVertexNormals();
      silk.side = T.DoubleSide;
      mesh(robe, geo, silk, 0, 0, 0);
      for (let d of [-1, 1]) {
        line(robe, gold, [0, -0.31, 0.06], [d * 0.27, 0, 0.06], 0.015);
        let sleeve = group(robe, d * 0.37, -0.12, 0);
        sleeve.rotation.z = d * 0.38;
        cyl(sleeve, silk, 0, -0.51, 0, 0.16, 1.02);
        cyl(sleeve, gold, 0, -1, 0, 0.17, 0.045);
        cyl(sleeve, paper(), 0, -1.23, 0, 0.155, 0.39);
        for (let k = 0; k < 8; k++)
          for (let j = 0; j < 5; j++) {
            let a = j * 1.257;
            ball(
              robe,
              gold,
              d * (0.19 + 0.054 * Math.cos(a) + 0.056 * Math.sin(k * 2)),
              -0.47 - k * 0.213 + 0.055 * Math.sin(a),
              0.056,
              0.017,
              0.03,
              0.009,
            ).rotation.z = a;
          }
      }
      return robe;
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
    const blue = mat(0x163043, 0.14, 0.45);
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
            -0.544 - (v - 0.86) * 0.1,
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
      warm.intensity += ((mirrorOn ? 5 : 0.15) - warm.intensity) * f;
      bulbs.emissive.setHex(mirrorOn ? 0xffc481 : 0x2f2010);
      drapes.forEach(
        (d, i) =>
          (d.position.x +=
            ((i ? 1 : -1) * (curtain ? 4.51 : 2.63) - d.position.x) * f),
      );
      print.visible = shard.visible = false;
    };
  }
  function coast() {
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
 float glint=exp(-abs((v.x-.39*(6.-v.z))/(1.-v.z*.09)));
 vec3 w=mix(vec3(.075,.265,.31),vec3(.008,.05,.13),night);
 w+=mix(vec3(.86,.38,.16),vec3(.23,.41,.6),night)*glint*(.58+.38*r);
 w+=vec3(.18,.16,.15)*smoothstep(1.84,2.95,r)+.025*r;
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
          h *
            (0.53 +
              0.14 * Math.sin(x * 0.27) +
              0.08 * Math.sin(x * 0.7) +
              0.03 * Math.sin(x * 6.3)),
      );
      verts.setZ(j, Math.sin(x * 0.65) + Math.cos(x * 0.3));
    }
    coastRange.computeVertexNormals();
    mesh(scene, coastRange, cliff, 0, 0, -46);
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
    box(scene, asphalt, 0, -0.22, 0, 40, 0.4, 6.3);
    for (let x = -12; x < 13; x += 2.1) {
      box(scene, ivory, x, 0.006, 1.61, 1.35, 0.014, 0.064);
      if (x < 1.7 || x > 4.95) cyl(scene, bronze, x, 0.41, -2.49, 0.06, 0.86);
    }
    for (let edge of [1.74, 4.9]) {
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
    const car = group(scene, -2.43, 0, -0.53, "赛车");
    car.rotation.y = -0.34;
    let paint = mat(0xffe6bb, 0.39, 0.27);
    let carShape = new T.Shape();
    carShape.moveTo(-1.85, 0.29);
    for (let [x, y] of [
      [-1.89, 0.67],
      [-1.55, 0.86],
      [-0.84, 0.93],
      [-0.32, 1.48],
      [0.74, 1.47],
      [1.26, 0.91],
      [1.83, 0.79],
      [1.93, 0.38],
      [1.69, 0.25],
    ])
      carShape.lineTo(x, y);
    carShape.closePath();
    mesh(
      car,
      new T.ExtrudeGeometry(carShape, {
        depth: 1.41,
        bevelThickness: 0.055,
        bevelSize: 0.066,
        bevelSegments: 4,
      }),
      paint,
      0,
      0,
      -0.705,
    );
    for (let side of [-1, 1]) {
      let z = side * 0.77;
      box(car, red, 0, 0.606, z, 3.68, 0.147, 0.024);
      box(car, dark, 0, 0.49, z, 3.66, 0.035, 0.015);
      for (let [x, w] of [
        [-0.21, 0.69],
        [0.558, 0.695],
      ])
        box(car, glass, x, 1.154, z, w, 0.412, 0.019);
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
      box(
        car,
        glass,
        side * 0.925 + 0.19,
        1.177,
        0,
        0.035,
        0.68,
        1.38,
      ).rotation.z = side * 0.716;
    }
    const chrome = mat(0xb0aa9e, 0.82, 0.21);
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
      for (let h of [0.904, 1.384])
        box(car, chrome, 0.172, h, z, 1.47, 0.019, 0.018);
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
    let head = lamp(car, 0xffcd82, 0, -2.27, 0.63, 0.55, 6);
    let table = group(scene, 0.41, 0, 0.52, "头盔");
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
    let dock = group(scene, 3.32, 0.015, -1.31, "渔具");
    for (let j = 0; j < 17; j++)
      box(dock, wood, 0, 0, 2 - j * 0.46, 3.05, 0.12, 0.439);
    const rope = mat(0xc49a66, 0.02, 0.94);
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
      line(dock, bronze, [0, 0.66, 1.26], [k * 0.84, 2.88, 0.64], 0.037);
      line(dock, gold, [k * 0.84, 2.88, 0.64], [k * 0.84, 1.53, 0.64], 0.006);
      ball(dock, red, k * 0.84, 1.51, 0.64, 0.055, 0.12, 0.055);
    }
    let lampPost = group(scene, 1.64, 0, -1.77, "海灯");
    cyl(lampPost, bronze, 0, 1.28, 0, 0.054, 2.6);
    cyl(lampPost, lantern, 0, 2.67, 0, 0.18, 0.49);
    mesh(lampPost, new T.ConeGeometry(0.361, 0.27, 16), dark, 0, 3.04, 0);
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
      skyMat.uniforms.night.value = waterMat.uniforms.night.value = night;
      waterMat.uniforms.time.value = t * 0.001;
      starMat.opacity = night;
      sun.intensity = 2.18 - night * 1.94;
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
        prop("wooden_barrels_01", "渔具", 4.83, 0.05, -1, 1.8, 0.35),
      ]);
    else
      await Promise.all([
        prop("chinese_stool", "妆凳", -2.53, 0.01, 1.08, 0.86, -0.31),
        prop("GothicCommode_01", "留声机", 1.21, 0.006, -0.34, 1.15),
        prop("vintage_suitcase", "戏单", -1.05, 0.02, 0.73, 1.23, -0.21),
      ]);
  }
  detail().catch(console.error);
  const locations = {
    妆镜: [-2.46, 1.73, -0.18, 3],
    头面: [-2.33, 1.24, 0.23, 3],
    戏单: [-0.44, 1.04, -0.32, 4],
    赛车: [-2.38, 1, -0.47, 6],
    头盔: [0.41, 1.37, 0.5, 7],
    渔具: [3.3, 0.86, 0.02, 8],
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
      api.tone(260);
    } else if (name === "帷幕") {
      curtain = !curtain;
      api.tone(170, 0.4);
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
    let o = ray.intersectObjects(scene.children, true)[0]?.object;
    while (o) {
      if (o.name) return o.name;
      o = o.parent;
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
      cam.aspect < 1 ? 6.42 : Math.max(5.1, 9.48 / cam.aspect),
    );
    look.set(pan, (sea ? 1.33 : 1.55) + pitch, 0);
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
    draw(t, f);
    cam.position.lerp(pos, f);
    view.lerp(look, f);
    cam.lookAt(view);
    if (info.textContent !== tip) info.textContent = tip;
    renderer.render(scene, cam);
    if (state === "sky") lights.draw(t);
  }
  mode("room");
  drawFrame(performance.now());
  return {
    focus,
    sky: () => run("海灯"),
    day() {
      nightGoal = !nightGoal;
      mode("room");
    },
    dispose() {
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
      renderer.dispose();
      host.remove();
    },
  };
}
