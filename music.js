const playlist = [
  "永远不回头",
  "回到唐人街",
  "跟着感觉走",
  "街道办事HOOD",
  "给电影人的情书",
  "存在",
  "一剪梅",
  "好春光 (Live)",
  "笨小孩 (Live) (Live)",
  "与我并肩",
  "风继续吹 (Live)",
  "Nine's",
  "让我爱你",
];
const sessionSongs = {};
async function musicList() {
  const media = await fetch("music.json", { cache: "no-store" })
    .then((r) => r.json())
    .catch(() => ({}));
  return [...new Set([...playlist, ...Object.keys(media)])].map((title, i) => ({
    title: title.replace(" (Live) (Live)", " (Live)"),
    ...media[title],
    ...cfg.records[i],
    ...sessionSongs[title],
  }));
}
function attachFiles(files, current = 0) {
  for (let f of files) {
    let n = playlist.find((s) => f.name.includes(s)) || playlist[current],
      r = (sessionSongs[n] ??= {}),
      key = f.type.startsWith("image/") ? "cover" : "src";
    if (r[key]) URL.revokeObjectURL(r[key]);
    r[key] = URL.createObjectURL(f);
  }
}
function deckAudio(a) {
  if (silent && !soundTouched) {
    silent = false;
    $("#vol").hidden = false;
  }
  volume();
  a.volume = level;
  a.muted = silent;
}
async function recordRoom() {
  show(
    '<div class="recordroom"><small>满不州里　·　私人唱片室</small><div id="turntable"><button class="disc" aria-label="播放或暂停"><span aria-hidden="true">●</span></button><i></i></div><p id="trackName">把唱片拖到转盘，或轻触唱片播放</p><div id="tracks"></div><label class="import">装入本机歌曲与封面<input type="file" accept="audio/*,image/*" multiple hidden></label><audio></audio></div>',
  );
  let a = $(".recordroom audio"),
    rack = $("#tracks"),
    disc = $(".disc"),
    tip = $("#trackName"),
    turn = $("#turntable"),
    selected = 0;
  let list = await musicList();
  if (!a.isConnected) return;
  function toggle() {
    if (!a.getAttribute("src")) return pick(selected);
    if (!a.paused) return a.pause();
    deckAudio(a);
    a.play().catch(() => {
      if (a.isConnected) tip.textContent = "暂时无法播放，请检查这张唱片的文件";
    });
  }
  function pick(i) {
    selected = i;
    let song = list[i];
    a.pause();
    a.removeAttribute("src");
    a.load();
    Array.from(rack.children).forEach((b, j) =>
      b.classList.toggle("chosen", i === j),
    );
    disc.innerHTML = song.cover
      ? '<img alt="专辑封面">'
      : "<span>" + String(i + 1).padStart(2, "0") + "</span>";
    if (song.cover) disc.querySelector("img").src = song.cover;
    tip.textContent =
      song.title + (song.src ? "　·　轻触转盘暂停或继续" : "　·　待装入音频");
    if (song.src) {
      a.src = song.src;
      toggle();
    }
  }
  function fill() {
    rack.replaceChildren();
    list.forEach((r, i) => {
      let b = document.createElement("button");
      b.className = "sleeve";
      b.style.setProperty("--h", (i * 39 + 347) % 360);
      b.innerHTML =
        "<span>" + String(i + 1).padStart(2, "0") + "</span><small></small>";
      b.querySelector("small").textContent = r.title;
      if (r.cover) {
        let img = new Image();
        img.src = r.cover;
        b.prepend(img);
      }
      rack.append(b);
      let moved = false;
      b.onclick = () => {
        if (!moved) pick(i);
      };
      drag(
        b,
        (x, y) => {
          if (Math.hypot(x, y) < 5) return;
          moved = true;
          b.style.zIndex = 9;
          b.style.translate = x + "px " + y + "px";
        },
        (x, y, e) => {
          let r = turn.getBoundingClientRect();
          b.style.translate = "";
          b.style.zIndex = "";
          if (
            moved &&
            e.clientX > r.left &&
            e.clientX < r.right &&
            e.clientY > r.top &&
            e.clientY < r.bottom
          )
            pick(i);
          setTimeout(() => (moved = false), 100);
        },
      );
    });
  }
  $(".recordroom input").onchange = async (e) => {
    attachFiles(e.target.files, selected);
    list = await musicList();
    if (!a.isConnected) return;
    fill();
    pick(selected);
  };
  disc.onclick = toggle;
  a.onplay = () => turn.classList.add("on");
  a.onpause = () => turn.classList.remove("on");
  a.onended = () => {
    let j = list.findIndex((r, i) => i > selected && r.src);
    if (j >= 0) pick(j);
  };
  fill();
  stop = () => {
    a.pause();
    a.removeAttribute("src");
    a.load();
  };
}
const touchRace = () =>
  matchMedia("(pointer:coarse)").matches ||
  (navigator.maxTouchPoints > 0 && innerWidth < 900);
let rallyFile;
async function rally() {
  const touch = touchRace();
  show(
    '<div class="rallyStart"><small>飞驰人生　·　孙宇强</small><h2>永远不回头</h2><p>尾段冲刺　/　32 秒</p><p>' +
      (touch
        ? "触屏版　·　黑格到金线时点按对应轨道<br>遇到箭头，在该轨道向左、向右或向上滑"
        : "键盘版　·　黑格到金线时按 D　F　J　K<br>箭头音符只按对应方向键 ←　↑　→") +
      '</p><button class="primary" id="sprint" disabled>准备音频…</button><p id="audioState"></p></div>',
  );
  const start = $("#sprint"),
    src =
      cfg.rallySong ||
      (await musicList()).find((x) => x.title === "永远不回头")?.src;
  if (!start.isConnected) return;
  if (!src) {
    start.textContent = "未找到本地录音";
    return;
  }
  try {
    if (rallyFile?.src !== src) {
      const response = await fetch(src);
      if (!response.ok) throw Error();
      const blob = await response.blob();
      if (!start.isConnected) return;
      if (rallyFile) URL.revokeObjectURL(rallyFile.url);
      rallyFile = { src, url: URL.createObjectURL(blob) };
    }
  } catch {
    start.textContent = "录音加载失败，点击重试";
    start.disabled = false;
    start.onclick = rally;
    return;
  }
  start.disabled = false;
  start.textContent = "开始领航";
  start.onclick = () => {
    const notes = [],
      beat = 60 / 154,
      pattern = [0, 2, 1, 3, 1, 0, 2, 3, 2, 1, 3, 0, 1, 2, 0, 3];
    for (let i = 0; i < 80; i++) {
      if (i % 16 === 7 || i % 16 === 15 || (i < 16 && i % 2)) continue;
      let dir =
        i % 8 === 6
          ? ["←", "↑", "→", "↑", "←", "→"][Math.floor(i / 8) % 6]
          : "";
      notes.push({ t: 0.8 + i * beat, lane: pattern[i % 16], dir });
    }
    race(notes, 32, rallyFile.url, 259.953);
  };
}
function race(notes, duration, src, offset) {
  show(
    '<div class="race"><div id="meter"></div><div class="highway"><div class="judgement"></div><output></output></div><div class="keys"></div><button id="halt">暂停</button><button id="retryRun">重新开始</button><audio preload="auto"></audio></div>',
  );
  let a = $(".race audio"),
    board = $(".highway"),
    status = $(".highway output"),
    meter = $("#meter"),
    halt = $("#halt"),
    start = performance.now() + 1300,
    frame,
    paused = 0,
    combo = 0,
    max = 0,
    points = 0,
    counts = { Perfect: 0, Good: 0, Bad: 0, Miss: 0 },
    next = 0,
    live = [],
    playing = false;
  let now = () =>
    src && playing
      ? a.currentTime - offset
      : (performance.now() - start) / 1000;
  function judge(note, type) {
    if (note) {
      note.el.remove();
      live.splice(live.indexOf(note), 1);
    }
    counts[type]++;
    let award = type === "Perfect" ? 2 : type === "Good" ? 1 : 0;
    combo = award ? combo + 1 : 0;
    points += award;
    max = Math.max(combo, max);
    status.textContent = type + (combo > 1 ? " × " + combo : "");
    status.dataset.judge = type;
    status.animate(
      [
        { opacity: 1, transform: "scale(1.22)" },
        { opacity: 0.6, transform: "scale(1)" },
      ],
      260,
    );
  }
  const touch = touchRace(),
    arrows = { ArrowLeft: "←", ArrowUp: "↑", ArrowRight: "→" };
  function press(lane, dir = "") {
    if (paused || !playing || a.paused) return;
    const t = now(),
      n = live
        .filter((o) => (lane == null ? o.dir : o.lane === lane))
        .sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
    if (!n || Math.abs(t - n.t) * 1000 > cfg.bad) return judge(null, "Bad");
    const d = Math.abs(n.t - t) * 1000;
    judge(
      n,
      n.dir !== dir
        ? "Bad"
        : d <= cfg.perfect
          ? "Perfect"
          : d <= cfg.good
            ? "Good"
            : "Bad",
    );
  }
  for (let i = 0; i < 4; i++) {
    let b = document.createElement("button");
    b.textContent = touch ? "◆" : "DFJK"[i];
    b.setAttribute("aria-label", "轨道" + (i + 1));
    $(".keys").append(b);
  }
  let fingers = new Map();
  for (const zone of [board, $(".keys")]) {
    zone.onpointerdown = (e) => {
      e.preventDefault();
      zone.setPointerCapture(e.pointerId);
      let r = board.getBoundingClientRect(),
        lane = Math.max(
          0,
          Math.min(3, Math.floor(((e.clientX - r.left) * 4) / r.width)),
        );
      let n = live.find(
        (o) => o.lane === lane && o.dir && Math.abs(o.t - now()) < 0.34,
      );
      if (!n) {
        press(lane);
        return;
      }
      fingers.set(e.pointerId, { lane, x: e.clientX, y: e.clientY });
    };
    zone.onpointermove = zone.onpointerup = (e) => {
      let f = fingers.get(e.pointerId);
      if (!f) return;
      let x = e.clientX - f.x,
        y = e.clientY - f.y;
      if (Math.hypot(x, y) < 16 && e.type !== "pointerup") return;
      fingers.delete(e.pointerId);
      press(
        f.lane,
        Math.hypot(x, y) < 16
          ? ""
          : Math.abs(x) > Math.abs(y)
            ? x < 0
              ? "←"
              : "→"
            : y < 0
              ? "↑"
              : "↓",
      );
    };
    zone.onpointercancel = (e) => fingers.delete(e.pointerId);
  }
  document.onkeydown = (e) => {
    let lane = "dfjk".indexOf(e.key.toLowerCase());
    if (lane < 0 && !arrows[e.key]) return;
    e.preventDefault();
    if (!e.repeat) press(lane < 0 ? null : lane, arrows[e.key] || "");
  };
  if (src) {
    a.src = src;
    a.currentTime = offset;
    a.onerror = () => {
      if (a.isConnected) meter.textContent = "音频载入失败，请重新开始";
    };
    deckAudio(a);
  }
  function resume() {
    a.play().catch(() => {
      if (!a.isConnected) return;
      paused = performance.now();
      halt.textContent = "点击继续播放";
    });
  }
  halt.onclick = () => {
    if (!paused) {
      paused = performance.now();
      a.pause();
      halt.textContent = "继续";
    } else {
      start += performance.now() - paused;
      paused = 0;
      halt.textContent = "暂停";
      if (playing) resume();
    }
  };
  $("#retryRun").onclick = () => race(notes, duration, src, offset);
  function visibility() {
    if (document.hidden && !paused) halt.click();
  }
  document.addEventListener("visibilitychange", visibility);
  stop = () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", visibility);
    a.pause();
    a.removeAttribute("src");
    a.load();
  };
  function loop() {
    frame = requestAnimationFrame(loop);
    if (paused) return;
    let t = now();
    if (src && !playing && t >= 0) {
      playing = true;
      resume();
      t = 0;
    }
    if (playing && t < -1.6) return;
    if (t >= duration || a.ended) {
      for (let n of [...live]) judge(n, "Miss");
      game(
        "<h2>终点　·　" +
          Math.round((points / (notes.length * 2)) * 100) +
          "%</h2><p>" +
          Object.entries(counts)
            .map(([k, v]) => k + " " + v)
            .join("　") +
          "</p><p>最高连击　" +
          max +
          "</p>" +
          btn("再跑一次", "rally()") +
          btn("领取奖项", "win()"),
      );
      return;
    }
    meter.textContent =
      (src ? "永远不回头" : "无声练习") +
      "　" +
      Math.max(0, Math.floor(t)) +
      " / " +
      Math.round(duration) +
      " s　　" +
      combo +
      " 连击";
    while (next < notes.length && notes[next].t - t <= 1.45) {
      let n = { ...notes[next++], el: document.createElement("i") };
      n.el.style.left = n.lane * 25 + "%";
      if (n.dir) {
        n.el.className = "flick";
        n.el.textContent = n.dir;
      }
      board.append(n.el);
      live.push(n);
    }
    for (let n of [...live]) {
      n.el.style.top = 89 - (n.t - t) * 66 + "%";
      if (t - n.t > cfg.bad / 1000) judge(n, "Miss");
    }
  }
  loop();
}
