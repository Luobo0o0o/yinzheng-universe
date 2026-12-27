export function nightLights(host) {
  const layer = document.createElement("canvas"),
    g = layer.getContext("2d");
  layer.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen";
  host.append(layer);
  let dust = [],
    trail = [],
    last = 0,
    cake = null,
    tip = null;
  const sprites = ["#fff7c8", "#ffad45", "#ff6689", "#8fdcff"].map((color) => {
    let s = document.createElement("canvas");
    s.width = s.height = 48;
    let c = s.getContext("2d"),
      f = c.createRadialGradient(24, 24, 0, 24, 24, 24);
    for (let [p, h] of [
      [0, "#ffffff"],
      [0.1, color],
      [0.22, color + "ac"],
      [0.52, color + "30"],
      [1, color + "00"],
    ])
      f.addColorStop(p, h);
    c.fillStyle = f;
    c.fillRect(0, 0, 48, 48);
    return s;
  });
  function glow(x, y, r, i, a = 1) {
    g.globalAlpha = Math.max(0, Math.min(1, a));
    g.drawImage(sprites[i], x - r, y - r, r * 2, r * 2);
  }
  const galaxy = Array.from({ length: 1800 }, (_, i) => {
    let r = Math.random() ** 1.35,
      angle =
        (i % 3) * 2.0944 + 4.6 * r + (0.5 - Math.random()) * (0.55 + r * 0.4);
    return [
      r,
      angle,
      (Math.random() + Math.random() - 1) * (0.11 - 0.052 * r),
      Math.random(),
      i % 6 < 3 ? 3 : i % 6 === 4 ? 2 : 0,
    ];
  });
  let disk = null;
  function hit(x, y, kind, power) {
    let t = performance.now(),
      w = innerWidth,
      h = innerHeight;
    x *= w;
    y *= h;
    if (kind === "tilt") {
      disk ??= { x, y, angle: power, alpha: 0 };
      disk.tx = x;
      disk.ty = y;
      disk.t = t;
      disk.goal = power;
      return;
    }
    if (kind === "wand") {
      tip = { x, y, t };
      return;
    }
    if (cake && !cake.end) {
      cake.end = t;
      return;
    }
    let size = Math.min(w * 0.36, h * 0.29),
      pts = [];
    const add = (x, y, z, k, r = 1) =>
      pts.push({ x, y, z, k, r, p: Math.random() * 6.28 });
    function ring(radius, y, k, frill = 0) {
      for (let i = 0; i < radius * 136; i++) {
        let a = (i / (radius * 136)) * Math.PI * 2;
        add(
          radius * Math.cos(a),
          y + frill * Math.abs(Math.sin(a * 7)),
          radius * Math.sin(a),
          k,
          1 + Math.random() * 0.65,
        );
      }
    }
    ring(1, 0.56, 1);
    ring(0.96, 0.6, 0);
    for (let [r, b] of [
      [0.88, 0.5],
      [0.62, 0.04],
      [0.39, -0.34],
    ]) {
      ring(r, b, 1);
      ring(r, b - 0.32, 0);
      ring(r, b - 0.3, 2, 0.085);
      for (let j = 0; j < 240; j++) {
        let a = Math.random() * 6.28;
        add(
          Math.cos(a) * r,
          b - 0.31 * Math.random(),
          Math.sin(a) * r,
          j % 3 ? 2 : 1,
          0.63,
        );
      }
      for (let j = 0; j < 14; j++) {
        let a = (j * Math.PI) / 7;
        add(Math.cos(a) * r, b - 0.32, Math.sin(a) * r, 2, 3);
      }
    }
    for (let j of [-1, 0, 1])
      for (let i = 0; i < 20; i++)
        add(0.21 * j, -0.66 - i * 0.012, 0, i % 6 < 3 ? 3 : 0, 1.45);
    cake = {
      t,
      pts,
      x: Math.min(w - size * 1.1, Math.max(size * 1.1, x)),
      y: Math.min(h - size, Math.max(size * 1.25, y)),
      size,
    };
  }
  function draw(t) {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(1.5, devicePixelRatio),
      dt = Math.min(0.06, (t - last) / 1000);
    last = t;
    if (
      layer.width !== Math.round(w * d) ||
      layer.height !== Math.round(h * d)
    ) {
      layer.width = Math.round(w * d);
      layer.height = Math.round(h * d);
      g.setTransform(d, 0, 0, d, 0, 0);
    }
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    if (disk) {
      let m = disk,
        f = 1 - Math.exp(-dt * 6),
        size = Math.min(w * 0.39, h * 0.44);
      m.alpha += ((t - m.t < 380 ? 1 : 0) - m.alpha) * f;
      m.angle += Math.sin((m.goal - m.angle) * 2) * f * 0.64;
      m.x += (m.tx - m.x) * f;
      m.y += (m.ty - m.y) * f;
      if (m.alpha < 0.008 && t - m.t > 500) disk = null;
      g.save();
      g.translate(m.x, m.y);
      g.rotate(m.angle);
      g.scale(1, 0.35);
      glow(0, 0, size, 3, 0.21 * m.alpha);
      glow(0, 0, size * 0.36, 1, 0.58 * m.alpha);
      g.restore();
      let co = Math.cos(m.angle),
        si = Math.sin(m.angle);
      for (let [r, a, z, q, k] of galaxy) {
        let u = a + (t * 0.00016) / (0.57 + r),
          x = Math.cos(u) * r * size,
          y = (Math.sin(u) * r * 0.36 + z) * size;
        glow(
          m.x + x * co - y * si,
          m.y + x * si + y * co,
          q > 0.975 ? 7 : 1.3 + q * 2.5,
          k,
          m.alpha * (1 - 0.5 * r) * (0.65 + 0.3 * Math.sin(t * 0.003 + a * 19)),
        );
      }
      glow(m.x, m.y, 23, 0, m.alpha);
    }
    if (cake) {
      const { x, y, pts, size } = cake,
        age = (t - cake.t) / 1000,
        end = cake.end ? (t - cake.end) / 1000 : Math.max(0, age - 8);
      let angle = 0.27 * age;
      for (let p of pts) {
        let a = Math.min(1, age * 1.6 - p.p * 0.036),
          s = (1 - a) ** 3,
          fade = Math.min(1, a * 3) * (1 - end);
        let u = p.x * Math.cos(angle) + p.z * Math.sin(angle),
          v = p.z * Math.cos(angle) - p.x * Math.sin(angle);
        let f = p.p + age * 0.75;
        glow(
          x + size * (u + (s + end * end) * Math.cos(f) * 1.8),
          y +
            size *
              (p.y +
                v * 0.19 +
                (s + end * end) * Math.sin(f) * 1.65 +
                end * end * 0.5),
          Math.max(2, size * 0.023) * p.r,
          p.k,
          fade * (0.65 + 0.32 * Math.sin(p.p + age * 4)) * (v < 0 ? 0.46 : 1),
        );
      }
      for (let j of [-1, 0, 1]) {
        let u = x + size * 0.21 * j * Math.cos(angle),
          v = y - size * (0.92 + 0.04 * j * Math.sin(angle));
        for (let k = 0; k < 9; k++)
          glow(
            u + k * 0.28 * Math.sin(age * 10 + j),
            v - k * size * 0.011,
            size * (0.042 - k * 0.003),
            k < 3 ? 0 : 1,
            Math.min(1, age * 1.5) * (1 - end),
          );
        glow(u, v, size * 0.22, 1, 0.24 * (1 - end));
      }
      if (end >= 1) cake = null;
    }
    if (tip && t - tip.t < 190) {
      let prev = trail.at(-1),
        x = tip.x,
        y = tip.y;
      if (prev && t - prev.t < 100) {
        x = prev.x + (x - prev.x) * 0.56;
        y = prev.y + (y - prev.y) * 0.56;
      }
      trail.push({ x, y, t });
      glow(x, y, 55, 1, 0.44);
      glow(x, y, 15, 0);
      for (let i = 0; i < Math.ceil(dt * 225); i++) {
        let a = Math.random() * 6.28,
          v = 45 + Math.random() ** 2 * 290;
        dust.push({
          x,
          y,
          t,
          vx: v * Math.cos(a),
          vy: v * Math.sin(a),
          life: 170 + Math.random() * 530,
        });
      }
    }
    trail = trail.filter((p) => t - p.t < 680);
    dust = dust.filter((p) => t - p.t < p.life);
    for (let i = 1; i < trail.length; i++) {
      let p = trail[i - 1],
        q = trail[i],
        f = 1 - (t - p.t) / 680;
      if (q.t - p.t > 130) continue;
      for (let j = 0; j < Math.hypot(q.x - p.x, q.y - p.y); j += 3) {
        let a = j / Math.hypot(q.x - p.x, q.y - p.y);
        glow(p.x + (q.x - p.x) * a, p.y + (q.y - p.y) * a, 7 * f, 1, f * 0.63);
      }
    }
    for (let p of dust) {
      let a = (t - p.t) / p.life,
        f = 1 - a,
        dx = p.vx * dt,
        dy = p.vy * dt;
      p.vy += 390 * dt;
      p.x += dx;
      p.y += dy;
      g.strokeStyle = "#ffc46a";
      g.globalAlpha = f * f;
      g.lineWidth = 0.5 + f;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - dx, p.y - dy);
      g.stroke();
      glow(p.x, p.y, 4 * f, 0, f);
    }
  }
  return {
    hit,
    draw,
    hide() {
      layer.style.display = "none";
      disk = cake = tip = null;
      dust = [];
      trail = [];
    },
    show() {
      layer.style.display = "block";
    },
  };
}
