function mixBar() {
  const rows = [
    "金酒 朗姆 威士忌 伏特加 白兰地 龙舌兰",
    "青柠汁 橙汁 葡萄汁 桃汁 菠萝汁 石榴汁",
    "青柠 橙片 葡萄 蜜桃 菠萝 樱桃",
  ].map((s) => s.split(" "));
  const colors = [
    "89c7c3",
    "edab60",
    "a25323",
    "94bad2",
    "bd633c",
    "e7c471",
    "99ca54",
    "ff922c",
    "9456be",
    "ef8992",
    "f6d54c",
    "db2146",
  ];
  const recipes = [
    "000 雾中来信",
    "144 海岛往事",
    "211 午夜倒带",
    "355 红色证言",
    "422 玻璃背面",
    "510 夜班来客",
    "032 第二次回忆",
    "105 最后一镜",
    "253 不在场证明",
    "331 消失的一刻",
    "524 第十次重逢",
  ];
  const saved = new Set(JSON.parse(localStorage.getItem("bar11") || "[]")),
    sel = [null, null, null];
  show(
    '<div class="barroom"><small>明浩　/　记忆调酒室</small><div id="rack11"></div><div id="barStage"><div id="shaker" role="button" tabindex="0" aria-label="左右摇动调酒壶"><div><i></i><i></i></div></div><em></em><div id="rocks"><i></i><b></b></div></div><p id="barTip">基酒与果汁倒入左侧摇壶，水果放到右侧杯沿</p><div class="barControls"></div><details><summary></summary><div id="book11"></div></details></div>',
  );
  let cup = $("#rocks"),
    tip = $("#barTip"),
    actions = $(".barControls"),
    done = false;
  const shaker = $("#shaker"),
    liquid = shaker.querySelector("i"),
    blend = liquid.nextElementSibling,
    stream = $("#barStage em");
  let phase = 0,
    shakes = 0,
    origin = 0,
    dir = 0,
    mix;
  function ready() {
    return sel[0] != null && sel[1] != null;
  }
  function hint() {
    tip.textContent =
      phase === 2
        ? "已混匀 · 将摇壶拖向右侧玻璃杯"
        : ready()
          ? "左右拖动摇壶　" + shakes + " / 4　·　水果可提前放到杯沿"
          : sel.map((n, i) => rows[i][n] || "—").join(" ＋ ");
    actions.firstChild.disabled = !ready();
  }
  function book() {
    $(".barroom summary").textContent = "酒单　" + saved.size + " / 11";
    $("#book11").innerHTML = recipes
      .map(
        (r, i) =>
          "<p>" +
          (i === 10 && !saved.has(i)
            ? "隐藏款"
            : (saved.has(i) ? r.slice(4) : "未收藏") +
              "　" +
              r
                .slice(0, 3)
                .split("")
                .map((n, k) => rows[k][n])
                .join(" · ")) +
          "</p>",
      )
      .join("");
  }
  function fruit(j) {
    let c = "#" + colors[6 + j];
    return (
      '<svg viewBox="0 0 52 44" width="40" height="34"><g stroke="#ffe9b6" stroke-width="1.4" fill="' +
      c +
      '">' +
      (j < 2
        ? '<circle cx="26" cy="22" r="19"/><circle cx="26" cy="22" r="16"/>' +
          Array.from(
            { length: 8 },
            (_, k) =>
              '<path transform="rotate(' + 45 * k + ' 26 22)" d="M26 22v16"/>',
          ).join("")
        : j === 4
          ? '<path d="M5 37L26 4L47 37Q26 46 5 37Z M13 26L28 41M21 12L42 36M37 21L20 40"/>'
          : j === 3
            ? '<path d="M26 11C-3 -3 2 37 26 42C50 37 55 -3 26 11Q34 22 26 33"/>'
            : '<path d="M14 27L29 3L38 29" fill="none"/>' +
              (j === 2
                ? [
                    [17, 14],
                    [31, 14],
                    [12, 25],
                    [26, 25],
                    [40, 25],
                    [25, 36],
                  ]
                : [
                    [14, 29],
                    [37, 29],
                  ]
              )
                .map(
                  ([x, y]) =>
                    '<circle cx="' +
                    x +
                    '" cy="' +
                    y +
                    '" r="' +
                    (j === 2 ? 7 : 11) +
                    '"/>',
                )
                .join("")) +
      "</g></svg>"
    );
  }
  rows.forEach((row, i) => {
    let shelf = document.createElement("div");
    shelf.innerHTML = "<small>" + ["基酒", "果汁", "水果"][i] + "</small>";
    $("#rack11").append(shelf);
    row.forEach((name, j) => {
      let b = document.createElement("button");
      shelf.append(b);
      b.innerHTML =
        (i === 2
          ? fruit(j)
          : '<i style="--c:#' + colors[i * 6 + j] + '"></i>') + name;
      let moved = false;
      function use() {
        if (done || (phase !== 0 && i !== 2)) return;
        sel[i] = j;
        for (let q of shelf.querySelectorAll("button"))
          q.classList.toggle("selected", q === b);
        if (i === 2) {
          cup.lastElementChild.innerHTML = fruit(j);
          cup.lastElementChild.animate(
            [
              { transform: "translateY(-35px) rotate(-40deg)" },
              { transform: "none" },
            ],
            400,
          );
        } else {
          shakes = 0;
          const a = colors[sel[0] ?? 6 + sel[1]],
            z = sel[1] == null ? a : colors[6 + sel[1]];
          mix =
            "rgb(" +
            [0, 2, 4]
              .map((k) =>
                Math.round(
                  parseInt(a.slice(k, k + 2), 16) * 0.38 +
                    parseInt(z.slice(k, k + 2), 16) * 0.62,
                ),
              )
              .join(",") +
            ")";
          liquid.style.background =
            "linear-gradient(#" + z + " 24%, " + mix + " 49%, #" + a + " 79%)";
          liquid.style.height = ready() ? "76%" : "38%";
          blend.style.background =
            "linear-gradient(#" + z + " 0%, " + mix + " 52%, #" + a + " 100%)";
          let jet = document.createElement("span");
          jet.style.cssText =
            "position:absolute;left:48%;width:5px;top:-39px;height:97px;border-radius:50%;background:#" +
            colors[i * 6 + j] +
            ";box-shadow:inset 2px 0 2px #fff9;pointer-events:none";
          shaker.append(jet);
          jet.animate(
            [
              { clipPath: "inset(0 0 100% 0)" },
              { clipPath: "inset(0)" },
              { clipPath: "inset(100% 0 0 0)" },
            ],
            650,
          ).onfinish = () => jet.remove();
          shaker.animate([{ rotate: "-5deg" }, { rotate: "0deg" }], 320);
        }
        tone(290 + i * 125, 0.11);
        hint();
      }
      drag(
        b,
        (x, y) => {
          if (done || Math.hypot(x, y) < 5) return;
          moved = true;
          b.style.translate = x + "px " + y + "px";
          b.style.zIndex = 6;
        },
        (x, y, e) => {
          b.style.translate = "";
          b.style.zIndex = "";
          let r = (i === 2 ? cup : shaker).getBoundingClientRect();
          if (
            moved &&
            Math.abs(e.clientX - r.left - r.width / 2) < 78 &&
            Math.abs(e.clientY - r.top - r.height / 2) < 78
          )
            use();
          setTimeout(() => (moved = false), 150);
        },
      );
      b.onclick = () => {
        if (!moved) use();
      };
    });
  });
  actions.innerHTML =
    "<button disabled>摇一摇</button>" + btn("倒掉重来", "mixBar()");
  const action = actions.firstChild;
  function stir() {
    if (!ready() || phase !== 0) return;
    shaker.classList.add("sealed");
    shakes++;
    tone(170 + shakes * 40, 0.07);
    blend.style.opacity = shakes / 4;
    blend.style.transform =
      "rotate(" + (4 - shakes) * 7 * (shakes % 2 ? 1 : -1) + "deg)";
    hint();
    if (shakes === 4) {
      phase = 2;
      shaker.style.transform = "";
      shaker.classList.remove("sealed");
      action.textContent = "倒入玻璃杯";
      hint();
    }
  }
  async function auto() {
    if (!ready() || phase !== 0) return;
    phase = 1;
    action.disabled = true;
    shaker.classList.add("sealed");
    for (let i = shakes; i < 4; i++) {
      await shaker.animate(
        [
          { transform: "translate(-14px,-8px) rotate(-18deg)" },
          { transform: "translate(18px,-16px) rotate(22deg)" },
          { transform: "none" },
        ],
        260,
      ).finished;
      if (!shaker.isConnected) return;
      phase = 0;
      stir();
      if (phase !== 2) phase = 1;
    }
  }
  drag(
    shaker,
    (x, y) => {
      if (!ready() || phase === 1 || done) return;
      if (!phase) {
        shaker.style.transform =
          "translateX(" +
          Math.max(-32, Math.min(x, 32)) +
          "px) rotate(" +
          Math.sin(x * 0.04) * 18 +
          "deg)";
        let delta = x - origin;
        if (Math.abs(delta) > 19 && Math.sign(delta) !== dir) {
          dir = Math.sign(delta);
          origin = x;
          stir();
        }
      } else if (x > 78 && sel[2] != null) serve();
    },
    () => {
      origin = dir = 0;
      shaker.style.transform = "";
    },
  );
  shaker.onkeydown = (e) => {
    if (e.key === "Enter") action.click();
  };
  action.onclick = () => (phase === 2 ? serve() : auto());
  async function serve() {
    if (done || phase !== 2) return;
    if (sel[2] === null) {
      tip.textContent = "挑一片水果放到杯沿，再倒酒";
      return;
    }
    done = true;
    action.disabled = true;
    const pour = shaker.animate(
      [
        { transform: "none" },
        { transform: "translate(77px,-44px) rotate(105deg)" },
      ],
      { duration: 460, fill: "forwards" },
    );
    await pour.finished;
    if (!cup.isConnected) return;
    stream.style.background = mix;
    stream.style.opacity = 1;
    cup.firstElementChild.style.background = blend.style.background;
    cup.firstElementChild.style.height = "76%";
    liquid.style.height = blend.style.height = "0%";
    await new Promise((r) => setTimeout(r, 920));
    stream.style.opacity = 0;
    pour.reverse();
    if (!cup.isConnected) return;
    let k = recipes.findIndex((r) => r.startsWith(sel.join("")));
    tip.textContent =
      k < 0
        ? "即兴特调 · 这杯不进酒单"
        : (saved.has(k) ? "再次调制" : k === 10 ? "隐藏款" : "新收藏") +
          "　·　" +
          recipes[k].slice(4);
    if (k >= 0) {
      saved.add(k);
      localStorage.setItem("bar11", JSON.stringify([...saved]));
      book();
    }
    actions.innerHTML =
      btn("再调一杯", "mixBar()") + btn("收下奖项", "win()", "primary");
  }
  book();
}
const decals = [
  [
    "南澳岛",
    '<path fill="#126470" d="M12 70Q25 14 80 14Q140 10 148 69L107 106L45 102Z"/><circle fill="#fa9458" cx="82" cy="51" r="31"/><path fill="#ffe3a2" d="M36 70L78 45L88 58L119 38L144 70Z"/><path fill="#15374b" d="M17 65Q55 53 84 70T147 66L137 95H24Z"/>',
    "南澳岛",
    87,
  ],
  [
    "四海",
    '<path fill="#e25b3f" d="M12 46L52 38L65 15L147 28L129 87L75 102L13 86Z"/><path fill="#173547" d="M7 61L46 52L31 70L132 53L157 77L29 95Z"/>',
    "四 海",
    83,
  ],
  [
    "摩托",
    '<path fill="#172938" d="M8 83Q0 41 41 44L47 30L95 31L110 10L138 13L134 47Q157 53 151 86L136 105H26Z"/><g fill="none" stroke="#ffb54a" stroke-width="7"><circle cx="37" cy="73" r="20"/><circle cx="126" cy="73" r="20"/><path d="M37 73L62 40L83 73H37M83 73L109 35L126 73M111 35L102 20H124M46 39H74"/></g>',
    "",
    0,
  ],
  [
    "海浪",
    '<path fill="#135167" d="M9 92Q44 83 50 48Q73 0 119 24L150 54Q110 36 102 58Q87 79 150 82L125 104H24Z"/><path fill="#68cecc" d="M22 90Q56 82 65 47Q76 24 110 32Q75 40 80 65Q82 90 122 91Z"/>',
    "",
    0,
  ],
  [
    "周欢歌",
    '<path fill="#277065" d="M10 23L66 33L100 13L153 25L147 86L94 98L49 89L6 96Z"/><path fill="#e1aa39" d="M17 36L114 22L142 35L38 48Z"/>',
    "周欢歌",
    79,
  ],
  [
    "Andrew",
    '<path fill="#932323" d="M31 10H151L130 103H9Z"/><path fill="#f9b44f" d="M23 71L142 43L136 79L15 90Z"/><path fill="#232c39" d="M32 24H144L124 88H15Z"/>',
    "Andrew",
    72,
  ],
];
function stickerSource([name, paths, word, y]) {
  let edge = paths.match(/d="([^"]+)"/)[1];
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 160 120"><path d="' +
        edge +
        '" fill="white" stroke="white" stroke-width="11" stroke-linejoin="round"/>' +
        paths +
        '<text x="80" y="' +
        y +
        '" fill="#fffbea" font-family="sans-serif" font-weight="900" font-size="' +
        (word === "Andrew" ? 29 : 31) +
        '" text-anchor="middle">' +
        word +
        "</text></svg>",
    )
  );
}
async function helmet() {
  game(
    '<div class="garage"><div id="shell"></div><small>拖头盔旋转　·　拖贴纸移动　·　双击切换旋转模式</small><div id="paints"></div><div id="stick"></div><div id="tune"></div><button id="exportHelm">保存图片</button><button id="ride">出发</button></div>',
  );
  const host = $("#shell"),
    T = await import("./art/three.module.js");
  if (!host.isConnected) return;
  const scene = new T.Scene(),
    view = new T.PerspectiveCamera(36, 1, 0.05, 30),
    render = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
  view.position.z = 4.6;
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(render.domElement);
  let shell = new T.Group();
  scene.add(shell);
  let surface = document.createElement("canvas");
  surface.width = 2048;
  surface.height = 1024;
  const c = surface.getContext("2d"),
    texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  let paint = new T.MeshStandardMaterial({
    map: texture,
    roughness: 0.28,
    metalness: 0.21,
    side: T.DoubleSide,
  });
  function part(geometry, material) {
    let m = new T.Mesh(geometry, material);
    shell.add(m);
    return m;
  }
  let cap = part(
    new T.SphereGeometry(1.18, 112, 72, 0, Math.PI * 2, 0, 2.27),
    paint,
  );
  let border = new T.MeshStandardMaterial({
    color: 0x211f21,
    roughness: 0.34,
    side: T.DoubleSide,
  });
  let trim = part(new T.TorusGeometry(0.905, 0.048, 16, 96), border);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = -0.758;
  let shield = part(
    new T.SphereGeometry(
      1.224,
      72,
      24,
      Math.PI * 0.055,
      Math.PI * 0.89,
      1.28,
      0.64,
    ),
    new T.MeshStandardMaterial({
      color: 0x1d3844,
      roughness: 0.15,
      metalness: 0.42,
      side: T.DoubleSide,
    }),
  );
  for (let sign of [-1, 1]) {
    let screw = part(
      new T.CylinderGeometry(0.134, 0.134, 0.074, 32),
      new T.MeshStandardMaterial({ color: 0xd2aa6e, metalness: 0.61 }),
    );
    screw.rotation.z = Math.PI / 2;
    screw.position.set(sign * 1.18, -0.02, 0.196);
  }
  shell.scale.set(1, 0.99, 1.097);
  shell.rotation.order = "YXZ";
  shell.rotation.y = -1.57;
  scene.add(new T.HemisphereLight(0xffedd7, 0x758299, 1.95));
  for (let x of [-4, 3]) {
    let sun = new T.DirectionalLight(x < 0 ? 0xffead2 : 0xffc473, 2.15);
    sun.position.set(x, 4, x < 0 ? 3 : -1);
    scene.add(sun);
  }
  const ray = new T.Raycaster(),
    el = render.domElement,
    images = decals.map((d) => {
      let i = new Image();
      i.src = stickerSource(d);
      return i;
    });
  let style = { color: "#cc442e", items: [] },
    history = [],
    index = -1,
    rotateOnly = false,
    down;
  function mark() {
    history.push(structuredClone(style));
    if (history.length > 65) history.shift();
  }
  function draw() {
    c.fillStyle = style.color;
    c.fillRect(0, 0, 2048, 1024);
    c.fillStyle = "#f5ddb7";
    c.fillRect(0, 958, 2048, 23);
    c.fillStyle = "#1e2a32";
    c.fillRect(0, 990, 2048, 12);
    style.items.forEach((o) => {
      for (let shift of [-2048, 0, 2048]) {
        c.save();
        c.translate(o.x + shift, o.y);
        c.scale(1 / Math.max(0.46, Math.sin((1 - o.y / 1024) * 2.27)), 1.39);
        c.rotate(o.r);
        if (images[o.k].naturalWidth)
          c.drawImage(images[o.k], -o.s / 2, -o.s * 0.375, o.s, o.s * 0.75);
        c.restore();
      }
    });
    texture.needsUpdate = true;
    render.render(scene, view);
  }
  let ro = new ResizeObserver(() => {
    if (!host.clientWidth) return;
    view.aspect = host.clientWidth / host.clientHeight;
    view.updateProjectionMatrix();
    render.setSize(host.clientWidth, host.clientHeight);
    draw();
  });
  ro.observe(host);
  images.forEach((i) => (i.onload = draw));
  function uv(x, y) {
    let r = el.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((x - r.left) / r.width) * 2 - 1,
        y: 1 - (2 * (y - r.top)) / r.height,
      },
      view,
    );
    let hit = ray.intersectObjects(shell.children)[0];
    return hit?.object === cap
      ? [hit.uv.x * 2048, (1 - hit.uv.y) * 1024]
      : null;
  }
  function put(k, pt) {
    if (!pt) {
      shell.rotation.set(0, -1.57, 0);
      draw();
      let r = el.getBoundingClientRect();
      pt = uv(r.left + r.width * 0.5, r.top + r.height * 0.39) || [1024, 590];
    }
    mark();
    index = style.items.push({ k, x: pt[0], y: pt[1], s: 241, r: 0 }) - 1;
    draw();
  }
  function tool(where, label, fn) {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    $(where).append(b);
    return b;
  }
  for (let color of [
    "#cc442e",
    "#306971",
    "#eed9aa",
    "#273044",
    "#de9431",
    "#7e3054",
  ])
    tool("#paints", "●", () => {
      mark();
      style.color = color;
      draw();
    }).style.color = color;
  decals.forEach(([name], k) => {
    let moved = false,
      b = tool("#stick", "", () => {
        if (!moved) put(k);
      });
    b.title = name;
    b.append(images[k]);
    drag(
      b,
      (x, y) => {
        if (Math.hypot(x, y) < 6) return;
        moved = true;
        b.style.translate = x + "px " + y + "px";
      },
      (x, y, e) => {
        b.style.translate = "";
        if (moved) {
          let pt = uv(e.clientX, e.clientY);
          if (pt) put(k, pt);
        }
        setTimeout(() => (moved = false), 120);
      },
    );
  });
  el.style.touchAction = "none";
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    let p = uv(e.clientX, e.clientY),
      j =
        rotateOnly || !p
          ? -1
          : style.items.findLastIndex(
              (o) =>
                Math.hypot(
                  Math.min(Math.abs(o.x - p[0]), 2048 - Math.abs(o.x - p[0])),
                  o.y - p[1],
                ) <
                o.s * 0.53,
            );
    if (j >= 0) {
      index = j;
      mark();
    }
    down = {
      x: e.clientX,
      y: e.clientY,
      a: shell.rotation.y,
      b: shell.rotation.x,
      j,
    };
  };
  el.onpointermove = (e) => {
    if (!down) return;
    if (down.j < 0) {
      shell.rotation.y = down.a + (e.clientX - down.x) * 0.013;
      shell.rotation.x = Math.max(
        -0.62,
        Math.min(0.62, down.b + (e.clientY - down.y) * 0.01),
      );
    } else {
      let p = uv(e.clientX, e.clientY);
      if (p) [style.items[down.j].x, style.items[down.j].y] = p;
    }
    draw();
  };
  el.onpointerup = el.onpointercancel = () => (down = null);
  let lock = tool("#tune", "转动视角", () => {
    rotateOnly = !rotateOnly;
    lock.textContent = rotateOnly ? "移动贴纸" : "转动视角";
  });
  el.ondblclick = () => lock.click();
  ["放大", "缩小", "旋转", "删除", "撤销", "重置"].forEach((name, i) =>
    tool("#tune", name, () => {
      let o = style.items[index];
      if (i === 4) {
        style = history.pop() || style;
        index = style.items.length - 1;
      } else if (i === 5) {
        mark();
        style = { color: "#cc442e", items: [] };
        index = -1;
        shell.rotation.set(0, -1.57, 0);
      } else if (o) {
        mark();
        if (i === 0) o.s = Math.min(500, o.s + 25);
        if (i === 1) o.s = Math.max(60, o.s - 25);
        if (i === 2) o.r += Math.PI / 12;
        if (i === 3) {
          style.items.splice(index, 1);
          index = style.items.length - 1;
        }
      }
      draw();
    }),
  );
  $("#exportHelm").onclick = () => {
    draw();
    save(el);
  };
  $("#ride").onclick = () => win();
  stop = () => {
    ro.disconnect();
    shell.children.forEach((o) => {
      o.geometry.dispose();
      o.material.dispose();
    });
    texture.dispose();
    render.dispose();
  };
  draw();
}
