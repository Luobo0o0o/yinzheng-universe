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
  function controls() {
    nav.innerHTML =
      (phase === 0 ? "<p>轻触桌上的信封，给尹正留一封信</p>" : "") +
      btn("写一封信", "writePost()") +
      btn("信箱抽信", "drawPost()") +
      btn(
        ["靠近蛋糕", "点燃蜡烛", "闭眼许愿", "吹灭蜡烛", "重看第十奖"][phase],
        "wish()",
        "primary",
      ) +
      btn("返回档案室", "go(1)");
  }
  controls();
  function resetView() {
    focus = "";
    angle = 0;
    pitch = phase === 4 ? 0.26 : 0;
  }
  resumeEnd = () => {
    resetView();
    controls();
  };
  window.bouquet = () => {
    focus = "flower";
    angle = pitch = 0;
    nav.innerHTML = btn("旋转花束", "turnFlowers()") + btn("放回", "putBack()");
  };
  window.turnFlowers = () => {
    if (flowers) flowers.rotation.y += 0.8;
  };
  window.putBack = () => {
    resetView();
    controls();
  };
  window.wish = () => {
    if (phase < 4) phase++;
    angle = 0;
    pitch = 0;
    focus = "cake";
    tone(400 + phase * 100, 0.6);
    title.textContent = ["", "十二月三十日", "烛光已亮", "把愿望留在心里", ""][
      phase
    ];
    if (phase >= 2) night.style.opacity = phase === 4 ? 1 : 0.55;
    if (phase === 4) {
      focus = "";
      pitch = 0.26;
      if (!gardenPreview) localStorage.setItem("award10", "1");
      title.textContent = "尹正，生日快乐";
      cert(9);
    }
    controls();
  };
  drag(host, (dx, dy) => {
    angle = origin - dx * 0.005;
    pitch = Math.min(1, Math.max(-0.7, tilt + dy * 0.004));
  });
  host.addEventListener("pointerdown", () => {
    origin = angle;
    tilt = pitch;
  });
  endStop = () => {
    endHands();
    disposed = true;
    cancelAnimationFrame(frame);
    sky = () => {};
    music?.pause();
    scene?.traverse((o) => {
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
    if (phase < 2) return;
    for (let [x, y, r] of stars) {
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
    let T = await import("./art/three.module.js");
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
    scene.add(new T.HemisphereLight(0xfff0da, 0x94566b, 2));
    let sun = new T.DirectionalLight(0xffd094, 2.4);
    sun.position.set(-4, 6, 3);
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
    mesh(table, 0xffe3d2, 0, -0.66, 0, 1, 1, 1, linen);
    mesh(table, 0xffedde, 0, 0, 0, 1.53, 0.09, 1.53);
    cake = group(table, 0.42, 0.08, -0.04);
    flowers = group(table, -0.74, 0.05, -0.22);
    const { letter, postbox } = gardenPost(T, table, group, mesh, cylGeo);
    patisserie(T, cake, mesh, cylGeo);
    fire = group(cake, 0, 0.96, 0);
    mesh(fire, 0xffd35c, 0, 0, 0, 0.045, 0.102, 0.045).material.emissive.setHex(
      0xff9911,
    );
    fire.add(new T.PointLight(0xff9c44, 1.4, 3));
    mesh(flowers, 0x42716e, 0, 0.26, 0, 0.25, 0.32, 0.25);
    mesh(flowers, 0xd3a04f, 0, 0.5, 0, 0.18, 0.1, 0.18, cylGeo);
    for (let i = 0; i < 23; i++) {
      let a = i * 2.4,
        r = 0.102 * Math.sqrt(i),
        x = r * Math.cos(a),
        z = r * Math.sin(a),
        y = 1.23 - r * 0.86;
      let stem = mesh(
        flowers,
        0x365335,
        x / 2,
        (y + 0.38) / 2,
        z / 2,
        0.011,
        Math.hypot(x, y - 0.38, z),
        0.011,
        cylGeo,
      );
      stem.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(x, y - 0.38, z).normalize(),
      );
      let rose = group(flowers, x, y, z);
      rose.rotation.set(0.9 + z, a, 0.2);
      for (let j = 0; j < 10; j++) {
        let u = j * 2.4,
          v = 0.012 * j;
        mesh(
          rose,
          [0xb52349, 0xf78384, 0xffd1ad, 0xfff0dc][i % 4],
          v * Math.sin(u),
          0.065 - v * 0.6,
          v * Math.cos(u),
          0.078,
          0.056,
          0.041,
        ).rotation.y = u;
      }
    }
    host.onclick = (e) => {
      if (Math.abs(angle - origin) > 0.03 || Math.abs(pitch - tilt) > 0.03)
        return;
      let ray = new T.Raycaster();
      ray.setFromCamera(
        {
          x: (2 * e.clientX) / innerWidth - 1,
          y: 1 - (2 * e.clientY) / innerHeight,
        },
        cam,
      );
      let hit = ray.intersectObjects([letter, postbox, flowers, cake], true)[0]
        ?.object;
      while (hit && hit.parent !== table) hit = hit.parent;
      if (hit === letter) writePost();
      if (hit === postbox) drawPost();
      if (hit === flowers) focus === "flower" ? putBack() : bouquet();
      if (hit === cake) wish();
    };
    function render(t) {
      if (disposed) return;
      if (!cam.userData.ready || cam.aspect !== innerWidth / innerHeight) {
        cam.userData.ready = true;
        cam.aspect = innerWidth / innerHeight;
        cam.updateProjectionMatrix();
        renderer.setSize(innerWidth, innerHeight);
      }
      fire.visible = phase === 2 || phase === 3;
      fire.scale.y = 1 + 0.07 * Math.sin(t * 0.024);
      flowers.rotation.z = 0.027 * Math.sin(t * 0.001);
      cam.position.lerp(
        new T.Vector3(
          focus === "cake" ? 0.42 : focus ? -0.74 : 0.68,
          focus ? -0.16 : 0,
          focus
            ? cam.aspect < 1
              ? -1.15
              : -1.78
            : Math.max(1.67, 4.48 / cam.aspect - 3.18),
        ),
        t === 0 ? 1 : 0.075,
      );
      cam.rotation.y += (angle - cam.rotation.y) * 0.1;
      cam.rotation.x +=
        (pitch -
          (focus ? 0.22 : Math.min(0.147, 0.143 * cam.aspect)) -
          cam.rotation.x) *
        (t === 0 ? 1 : 0.065);
      if (phase === 4) sun.intensity *= 0.96;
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
