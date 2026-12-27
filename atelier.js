function atelier() {
  game(
    '<div id="atelier"><small>头面工房　／　点翠簪花</small><p id="guide" aria-live="polite"></p><canvas width="840" height="860" tabindex="0" aria-label="沿亮点铺羽、点翠，拖入三件饰物，再依序穿珠、缀额、收穗。键盘可按住右箭头描画，方向键移动饰物，回车落位。"></canvas><button hidden id="debut">开幕 · 登台</button></div>',
  );
  const c = $("#atelier canvas"),
    g = c.getContext("2d"),
    tip = $("#guide"),
    tau = Math.PI * 2;
  g.scale(2, 2);
  function pearl(x, y, r, col = "#fff1ca") {
    let fill = g.createRadialGradient(x - r * 0.35, y - r * 0.45, 0, x, y, r);
    fill.addColorStop(0, "white");
    fill.addColorStop(0.32, col);
    fill.addColorStop(1, "#502b17");
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fillStyle = fill;
    g.fill();
  }
  function petal(x, y, a, h, w, color) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-w, -h * 0.3, -w, -h * 0.8, 0, -h);
    g.bezierCurveTo(w, -h * 0.8, w, -h * 0.3, 0, 0);
    let f = g.createLinearGradient(0, 0, 0, -h);
    f.addColorStop(0, "#092434");
    f.addColorStop(0.66, color);
    f.addColorStop(1, "#133858");
    g.fillStyle = f;
    g.fill();
    g.lineWidth = 1.15;
    g.strokeStyle = "#e7b66b";
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -h * 0.88);
    g.stroke();
    g.restore();
  }
  function jewel(x, y, k) {
    const r = k === 1 ? 33 : 23;
    for (let j = 0; j < 10; j++) {
      let a = (j * tau) / 10;
      petal(x, y, a, r, r * 0.26, k === 1 ? "#ef5063" : "#64ddd6");
      pearl(x + r * Math.sin(a), y - r * Math.cos(a), 3);
    }
    pearl(x, y, r * 0.36, k === 1 ? "#00b8ce" : "#d52344");
  }
  let marks = Array.from({ length: 29 }, (_, i) => {
      let x = 63 + 10.5 * i;
      return [x, 158 + (x - 210) ** 2 * 0.0033];
    }),
    ink = new Set(),
    pieces = [0, 1, 2].map((i) => ({
      x: 96 + i * 114,
      y: 370,
      X: 87 + i * 123,
      Y: i === 1 ? 102 : 181,
      ok: false,
    })),
    held = null,
    inking = false;
  let step = 0,
    progress = 0,
    working = false;
  const work = [
    [
      "铺羽 · 从左至右拂过上排羽片",
      Array.from({ length: 17 }, (_, i) => [
        66 + i * 18,
        128 + (i - 8) ** 2 * 1.07,
      ]),
    ],
    ["点翠 · 沿下排金线横向擦过", marks],
    ["簪花 · 将三枚花簪拖入虚线圈，红花居中", []],
    [
      "穿珠 · 沿左侧金丝由上往下拉",
      Array.from({ length: 12 }, (_, i) => [66, 220 + i * 8]),
    ],
    [
      "穿珠 · 沿右侧金丝由上往下拉",
      Array.from({ length: 12 }, (_, i) => [354, 220 + i * 8]),
    ],
    [
      "缀额 · 顺着金线串起眉心珠链",
      Array.from({ length: 23 }, (_, i) => [
        100 + 10 * i,
        208 + 44 * Math.sin((i * Math.PI) / 22),
      ]),
    ],
    [
      "收穗 · 从眉心向下拉出红宝坠",
      Array.from({ length: 10 }, (_, i) => [210, 255 + i * 7]),
    ],
  ];
  function advance() {
    step++;
    progress = 0;
    working = false;
    inking = false;
    tone(680, 0.12);
  }
  function stitch(x, y) {
    const path = work[step]?.[1];
    if (!path?.length) return;
    while (
      progress < path.length &&
      Math.hypot(x - path[progress][0], y - path[progress][1]) < 24
    )
      progress++;
    if (progress === path.length) advance();
    draw();
  }
  function draw() {
    g.clearRect(0, 0, 420, 430);
    for (let i = -8; i <= 8; i++) {
      let x = 210 + i * 18,
        y = 155 + i * i * 1.07;
      petal(
        x,
        y,
        i * 0.065,
        64 + Math.cos(i * 1.5) * 17,
        19,
        step === 0 && i + 8 >= progress ? "#4f3631" : "#0c9aab",
      );
      pearl(x, y, 5);
    }
    for (let d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        let x = 210 + d * (134 + i * 12);
        let n = d < 0 ? 3 : 4;
        g.strokeStyle = "#d9ab6355";
        g.beginPath();
        g.moveTo(x, 216);
        g.lineTo(x, 303 - i * 16);
        g.stroke();
        if (step < n) continue;
        for (
          let j = 0;
          j < Math.min(10 - i * 2, step === n ? progress : 12);
          j++
        )
          pearl(x, 222 + j * 8, 4);
        if (step === n) continue;
        pearl(x, 303 - i * 16, 7, "#e33854");
      }
    for (let [i, [x, y]] of marks.entries()) {
      petal(
        x,
        y + 21,
        (i - 14) * 0.035,
        34,
        8,
        ink.has(i) ? "#54eafd" : "#403238",
      );
      pearl(x, y + 20, 3.7);
      pearl(x, y, ink.has(i) ? 6 : 2.4, ink.has(i) ? "#00ceea" : "#dabc76");
    }
    for (let i = 0; i < 3; i++) {
      let p = pieces[i];
      if (!p.ok) {
        g.save();
        g.globalAlpha = ink.size >= 26 ? 0.38 : 0.13;
        jewel(p.X, p.Y, i);
        g.restore();
        g.setLineDash([4, 4]);
        g.beginPath();
        g.arc(p.X, p.Y, i === 1 ? 39 : 29, 0, tau);
        g.strokeStyle = "#ffe0a9";
        g.stroke();
        g.setLineDash([]);
      }
      g.globalAlpha = ink.size >= 26 ? 1 : 0.4;
      jewel(p.x, p.y, i);
      g.globalAlpha = 1;
    }
    for (let n of [5, 6])
      if (step >= n)
        work[n][1].forEach(([x, y], i) => {
          if (step > n || progress > i)
            pearl(
              x,
              y,
              n === 5 ? 4.4 : i === 9 ? 11 : 3.6,
              n === 6 && i === 9 ? "#d92439" : "#fff1ca",
            );
        });
    let done = step >= 7;
    if (!done && step !== 2) {
      let path = work[step][1],
        pt = path[progress];
      g.beginPath();
      for (let [x, y] of path.slice(progress)) g.lineTo(x, y);
      g.setLineDash([3, 4]);
      g.strokeStyle = "#fff1b7";
      g.lineWidth = 2;
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.arc(...pt, 12, 0, tau);
      g.stroke();
      pearl(...pt, 5, "#ffcb6b");
    }
    tip.textContent = done
      ? "头面已齐 · 请检视珠翠"
      : step + 1 + " / 7　" + work[step][0];
    $("#debut").hidden = !done;
  }
  function move(e) {
    let b = c.getBoundingClientRect(),
      x = ((e.clientX - b.left) * 420) / b.width,
      y = ((e.clientY - b.top) * 430) / b.height;
    if (step !== 1 && step !== 2) {
      if (e.type === "pointerdown") {
        c.setPointerCapture(e.pointerId);
        working = true;
      }
      if (working) stitch(x, y);
      return;
    }
    if (e.type === "pointerdown") {
      c.setPointerCapture(e.pointerId);
      inking = ink.size < 26;
      held = inking
        ? null
        : pieces.find((p) => !p.ok && Math.hypot(p.x - x, p.y - y) < 43);
    }
    if (inking) {
      marks.forEach(([u, v], i) => {
        if (Math.hypot(x - u, y - v) < 34) ink.add(i);
      });
      if (ink.size >= 26) {
        marks.forEach((_, i) => ink.add(i));
        advance();
      }
    } else if (held) {
      held.x = x;
      held.y = y;
    } else return;
    draw();
  }
  function drop() {
    working = false;
    inking = false;
    if (!held) return;
    let p = held,
      i = pieces.indexOf(p);
    if (i !== 1 && Math.abs(p.x - p.X) > 120) {
      let q = pieces[2 - i];
      if (!q.ok) [p.X, q.X] = [q.X, p.X];
    }
    p.ok = Math.hypot(p.x - p.X, p.y - p.Y) < 50;
    p.x = p.ok ? p.X : 96 + i * 114;
    p.y = p.ok ? p.Y : 370;
    if (p.ok) tone(520 + i * 130);
    held = null;
    if (pieces.every((p) => p.ok)) advance();
    draw();
  }
  c.onpointerdown = c.onpointermove = move;
  c.onpointerup = c.onpointercancel = drop;
  c.onkeydown = (e) => {
    if (
      !["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Enter"].includes(
        e.key,
      )
    )
      return;
    e.stopPropagation();
    e.preventDefault();
    if (step !== 1 && step !== 2) {
      if (work[step] && e.key.startsWith("Arrow"))
        stitch(...work[step][1][progress]);
      return;
    }
    if (ink.size < 26) {
      if (e.key === "ArrowRight") ink.add(ink.size);
      if (ink.size >= 26) advance();
    } else {
      held ??= pieces.find((p) => !p.ok);
      if (!held) return;
      if (e.key === "Enter") return drop();
      held.x += 12 * ((e.key === "ArrowRight") - (e.key === "ArrowLeft"));
      held.y += 12 * ((e.key === "ArrowDown") - (e.key === "ArrowUp"));
    }
    draw();
  };
  $("#debut").onclick = () => win();
  draw();
}
