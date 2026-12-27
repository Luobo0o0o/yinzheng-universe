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
  housing.material.roughness = 0.32;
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
function patisserie(T, cake, mesh, cylinder) {
  const tau = 2 * Math.PI,
    cream = 0xfff1de,
    gold = 0xdca85c;
  function tube(points, r, color) {
    const path = new T.CatmullRomCurve3(points);
    mesh(
      cake,
      color,
      0,
      0,
      0,
      1,
      1,
      1,
      new T.TubeGeometry(path, points.length * 2, r, 7, false),
    );
  }
  function ring(radius, y, r, c) {
    mesh(
      cake,
      c,
      0,
      y,
      0,
      1,
      1,
      1,
      new T.TorusGeometry(radius, r, 8, 96),
    ).rotation.x = Math.PI / 2;
  }
  mesh(cake, 0xfff7ee, 0, 0.035, 0, 0.61, 0.052, 0.61, cylinder);
  ring(0.606, 0.058, 0.009, gold);
  mesh(cake, 0xffd5c9, 0, 0.27, 0, 0.512, 0.422, 0.512, cylinder);
  mesh(cake, cream, 0, 0.477, 0, 0.511, 0.025, 0.511, cylinder);
  ring(0.499, 0.472, 0.021, cream);
  for (let i = 0; i < 14; i++) {
    let a = (i * tau) / 14;
    for (let j = 0; j < 2; j++)
      tube(
        Array.from({ length: 13 }, (_, k) => {
          let u = k / 12,
            theta = a + (u * tau) / 14;
          return new T.Vector3(
            0.516 * Math.cos(theta),
            0.392 - 0.058 * j - (0.097 - 0.024 * j) * Math.sin(u * Math.PI),
            0.516 * Math.sin(theta),
          );
        }),
        0.009,
        cream,
      );
    mesh(
      cake,
      gold,
      0.521 * Math.cos(a),
      0.279,
      0.521 * Math.sin(a),
      0.017,
      0.019,
      0.017,
    );
  }
  const swirl = new T.SphereGeometry(1, 40, 18),
    pos = swirl.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i),
      a = Math.atan2(pos.getZ(i), pos.getX(i)),
      f = (1 + 0.162 * Math.cos(a * 8 + y * 4)) * (1 - 0.4 * y);
    pos.setXYZ(i, pos.getX(i) * f + 0.21 * y * y, y, pos.getZ(i) * f);
  }
  swirl.computeVertexNormals();
  for (let i = 0; i < 48; i++) {
    let a = (i * tau) / 48;
    mesh(
      cake,
      cream,
      0.507 * Math.cos(a),
      0.105,
      0.507 * Math.sin(a),
      0.04,
      0.052,
      0.04,
      swirl,
    ).rotation.y = -a;
    if (i % 2) continue;
    mesh(
      cake,
      cream,
      0.449 * Math.cos(a),
      0.535,
      0.449 * Math.sin(a),
      0.063,
      0.073,
      0.063,
      swirl,
    ).rotation.y = -a;
    let x = 0.318 * Math.cos(a),
      z = 0.318 * Math.sin(a);
    if (i % 6 === 0) {
      let berry = mesh(cake, 0xa60920, x, 0.578, z, 0.083, 0.085, 0.083);
      berry.material.roughness = 0.21;
      tube(
        [
          new T.Vector3(x, 0.65, z),
          new T.Vector3(x + 0.02, 0.732, z),
          new T.Vector3(x + 0.065, 0.751, z + 0.031),
        ],
        0.005,
        0x485533,
      );
    } else mesh(cake, 0x342145, x, 0.524, z, 0.046, 0.046, 0.046);
  }
  mesh(cake, cream, 0, 0.686, 0, 0.032, 0.401, 0.032, cylinder);
  tube(
    Array.from(
      { length: 114 },
      (_, i) =>
        new T.Vector3(
          0.032 * Math.cos(i * 0.35),
          0.497 + i * 0.00335,
          0.032 * Math.sin(i * 0.35),
        ),
    ),
    0.005,
    gold,
  );
  mesh(cake, 0x473024, 0, 0.902, 0, 0.005, 0.043, 0.005, cylinder);
}
