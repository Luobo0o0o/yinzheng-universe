const evidence = [
  [315, 10, 174, 185, "挂钟指针"],
  [683, 201, 124, 76, "街角的车"],
  [1054, 200, 148, 202, "地图标注"],
  [1392, 179, 102, 56, "抽屉拉手"],
  [117, 495, 104, 84, "花盆釉色"],
  [699, 461, 65, 48, "物证照片"],
  [330, 609, 103, 62, "茶杯盖"],
  [426, 793, 145, 78, "钥匙串"],
  [910, 745, 103, 94, "铅笔"],
  [1199, 701, 41, 42, "录音键"],
];
async function diff() {
  show(
    '<div class="inspection"><small>刑 侦 科　 /　 现 场 复 核　 ·　 陆离</small><h2>同一间办公室，两次勘查。</h2><div id="prints"><canvas></canvas><canvas></canvas></div><div id="eStatus">正在冲洗照片…</div><div class="filmTools"><button id="zoom">放大</button><button id="clue">查看提示</button><button onclick="closeBox()">收起案卷</button></div></div>',
  );
  let canvases = $$("#prints canvas"),
    found = new Set(),
    zoom = 1,
    dx = 0,
    dy = 0,
    clue = -1,
    ready = false;
  let images = ["case", "case2"].map((n) => {
    let i = new Image();
    i.src = asset("art/" + n + ".png");
    return i;
  });
  function draw() {
    if (!ready) return;
    dx = Math.max(0, Math.min(1536 - 1536 / zoom, dx));
    dy = Math.max(0, Math.min(1024 - 1024 / zoom, dy));
    canvases.forEach((canvas, j) => {
      let c = canvas.getContext("2d");
      c.setTransform(zoom, 0, 0, zoom, -dx * zoom, -dy * zoom);
      c.drawImage(images[0], 0, 0, 1536, 1024);
      if (j)
        for (let [x, y, w, h] of evidence) {
          c.save();
          c.beginPath();
          c.rect(x, y, w, h);
          c.clip();
          c.drawImage(images[1], 0, 0, 1536, 1024);
          c.restore();
        }
      evidence.forEach(([x, y, w, h], i) => {
        if (!found.has(i) && clue !== i) return;
        c.beginPath();
        c.ellipse(
          x + w / 2,
          y + h / 2,
          w * 0.62 + 16,
          h * 0.62 + 16,
          -0.14,
          0,
          Math.PI * 2,
        );
        c.strokeStyle = i === clue ? "#ffe89c" : "#ff654d";
        c.lineWidth = 6 / Math.sqrt(zoom);
        c.stroke();
      });
    });
    $("#eStatus").textContent =
      found.size === 10
        ? "复核完毕　·　十处变化已归档"
        : found.size +
          " / 10　　" +
          (clue >= 0
            ? "留意" + evidence[clue][4]
            : zoom > 1
              ? "拖动同步查看两张照片"
              : "点选两张照片中不同的地方");
  }
  function scale(z, x = dx + 768 / zoom, y = dy + 512 / zoom) {
    zoom = z;
    dx = x - 768 / z;
    dy = y - 512 / z;
    $("#zoom").textContent = z === 1 ? "放大" : "还原";
    draw();
  }
  $("#zoom").onclick = () => scale(zoom === 1 ? 2.25 : 1);
  $("#clue").onclick = () => {
    clue = evidence.findIndex((_, i) => !found.has(i));
    scale(1);
  };
  for (let c of canvases) {
    c.width = 1536;
    c.height = 1024;
    let startX, startY;
    c.onwheel = (e) => {
      e.preventDefault();
      let r = c.getBoundingClientRect();
      scale(
        Math.min(3, Math.max(1, zoom - e.deltaY * 0.004)),
        dx + ((e.clientX - r.left) * 1536) / r.width / zoom,
        dy + ((e.clientY - r.top) * 1024) / r.height / zoom,
      );
    };
    c.addEventListener("pointerdown", () => {
      startX = dx;
      startY = dy;
    });
    drag(
      c,
      (a, b) => {
        dx = startX - (a * 1536) / c.clientWidth / zoom;
        dy = startY - (b * 1024) / c.clientHeight / zoom;
        draw();
      },
      (a, b, e) => {
        if (!ready || Math.hypot(a, b) > 9) return;
        let r = c.getBoundingClientRect(),
          u = dx + ((e.clientX - r.left) * 1536) / r.width / zoom,
          v = dy + ((e.clientY - r.top) * 1024) / r.height / zoom;
        let i = evidence.findIndex(
          ([x, y, w, h]) =>
            u >= x - 19 && u <= x + w + 19 && v >= y - 19 && v <= y + h + 19,
        );
        if (i < 0 || found.has(i)) return;
        found.add(i);
        clue = -1;
        tone(510 + found.size * 34);
        draw();
        if (found.size === 10) { recordAward(); later(win, 1100); }
      },
    );
  }
  await Promise.all(images.map((i) => i.decode()));
  if (!canvases[0].isConnected) return;
  ready = true;
  draw();
}
