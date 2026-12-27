let studio = null;
const $ = (s) => document.querySelector(s),
  set = $("#set"),
  world = $("#world"),
  main = $("main"),
  panel = $("section"),
  bag = $("#bag"),
  loader = $("#load");
let room = 0,
  id = 0,
  won = JSON.parse(localStorage.getItem("bts1") || "[]"),
  stop = () => {},
  silent = true,
  ac,
  level = 0.45,
  locked = false;
const btn = (t, f, c = "") =>
    '<button class="' + c + '" onclick="' + f + '">' + t + "</button>",
  photo = (i, n = 1) => "art/0" + (i + 1) + "-" + n + ".jpg";
function tone(h = 500, d = 0.16) {
  if (silent) return;
  ac ??= new AudioContext();
  ac.resume();
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.value = h;
  o.connect(g).connect(ac.destination);
  g.gain.value = 0.14 * level;
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
  o.start();
  o.stop(ac.currentTime + d);
}
const opening = new Audio();
opening.loop = true;
let entered = false;
const aqua = "stream/aqua.mp3";
let activeSong = null,
  userPause = false;
opening.preload = "none";
opening.src = aqua;
document.addEventListener("click", unlockOpening, true);
document.addEventListener("touchend", unlockOpening, true);
function unlockOpening(e) {
  if (soundTouched || e.target.closest?.("#sound")) return;
  if (!entered) {
    entered = true;
    silent = false;
    $("#vol").hidden = false;
    volume();
  } else if (opening.paused) syncScore();
}
document.addEventListener("pointerdown", unlockOpening, true);
document.addEventListener("keydown", unlockOpening, true);
function syncScore() {
  const quiet =
    !entered ||
    silent ||
    document.hidden ||
    userPause ||
    !!document.querySelector("video,.race") ||
    !opening.getAttribute("src");
  opening.volume = level * (activeSong ? 1 : 0.55);
  if (quiet) opening.pause();
  else if (opening.paused) opening.play().catch(() => {});
}
new MutationObserver(syncScore).observe(panel, {
  childList: true,
  subtree: true,
});
document.addEventListener("visibilitychange", syncScore);
function volume() {
  syncScore();
  let m = $("video,audio");
  if (m) {
    m.volume = level;
    m.muted = silent;
  }
  $("#wave").setAttribute(
    "d",
    silent ? "M16 9L22 15M16 15L22 9" : "M15 8Q19 12 15 16M18 5Q25 12 18 19",
  );
}
let soundTouched = false;
$("#sound").onclick = () => {
  soundTouched = true;
  entered = true;
  silent = !silent;
  $("#vol").hidden = silent;
  volume();
  tone();
};
$("#vol").oninput = (e) => {
  level = +e.target.value;
  volume();
};
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.();
$("#brand").onclick = () => go(0);
function clean() {
  stop();
  stop = () => {};
  document.onkeydown = null;
  let m = panel.querySelector("video");
  if (m) m.pause();
  panel.innerHTML = "";
  panel.hidden = true;
}
function closeBox() {
  clean();
  if (!room) set.style.transform = "";
  if (room === 4) resumeEnd();
}
function show(html) {
  clean();
  panel.hidden = false;
  panel.innerHTML =
    "<article>" + html + "</article>" + btn("×", "closeBox()", "exit");
  $(".exit").id = "close";
  panel.scrollTop = 0;
}
function drape() {
  for (let c of ["", "right"]) {
    let e = document.createElement("div");
    e.className = "drape " + c;
    document.body.append(e);
    e.onanimationend = () => e.remove();
  }
}
function drag(el, move, end = () => {}) {
  el.style.touchAction = "none";
  el.onpointerdown = (e) => {
    let x = e.clientX,
      y = e.clientY;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = (a) => move(a.clientX - x, a.clientY - y, a);
    el.onpointerup = (a) => {
      el.onpointermove = null;
      end(a.clientX - x, a.clientY - y, a);
    };
    el.onpointercancel = () => (el.onpointermove = null);
  };
}
function update() {
  bag.hidden = !room || room === 4;
  bag.textContent =
    won.length === 9 ? "✧ 生日专场" : "▤ " + won.length + " / 9";
}
const places = [
  "午夜电影院",
  "胶片与档案室",
  "戏台与幕后",
  "公路与海岸",
  "尹正宇宙颁奖典礼",
];
const points = [
  [],
  [
    [21, 52],
    [43, 68],
    [85, 62],
  ],
  [
    [17, 55],
    [53, 46],
    [85, 37],
  ],
  [
    [19, 55],
    [52, 63],
    [81, 68],
  ],
];
async function go(n) {
  if (locked || (n === 4 && won.length !== 9 && !gardenPreview)) return;
  locked = true;
  set.querySelectorAll("button").forEach((b) => b.remove());
  main.querySelectorAll("nav").forEach((e) => e.remove());
  clean();
  if (room === 4) endStop();
  let pic = new Image();
  set.onclick = null;
  if (n === 0 || n === 4) pic.src = asset("art/" + n + ".png");
  if (room !== n && !studio) {
    set.style.transform = "scale(1.6)";
    await new Promise((r) => setTimeout(r, 550));
  }
  if (!pic.complete) loader.hidden = false;
  if(pic.src)await Promise.race([pic.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1200))]);
  loader.hidden = n < 1 || n > 3;
  if (!loader.hidden) swim("场景就绪", 100, "正在布置灯光");
  locked = false;
  studio?.dispose();
  studio = null;
  room = n;
  syncScore();
  update();
  document.body.className = n ? "" : "home";
  world.className = n ? "" : "street";
  world.style.filter = "";
  main.innerHTML = set.innerHTML = "";
  set.style.cssText = pic.src
    ? "background-image:url(" + pic.src + ");transition:none"
    : "background:none";
  set.offsetWidth;
  set.style.transition = "";
  world.scrollLeft = (world.scrollWidth - innerWidth) / 2;
  if (n === 1) {
    await mountStudio();
    loader.hidden = true;
    return;
  }
  if (n === 4) return finale();
  if (n === 2 || n === 3) {
    await mountVenue(n);
    loader.hidden = true;
    if (
      n === 3 &&
      window.DecompressionStream &&
      !navigator.connection?.saveData
    ) {
      import("./art/vision.js")
        .then(async ({ FilesetResolver }) => {
          const files = await FilesetResolver.forVisionTasks("art/wasm");
          for (const file of [
            "hand.bin",
            files.wasmBinaryPath.split("/").pop() + ".bin",
          ]) {
            if (room !== 3 || document.querySelector("#gesture")) break;
            await fetch(file, { cache: "force-cache", priority: "low" }).then(
              (r) => r.blob(),
            );
          }
        })
        .catch(() => {});
    }
    return;
  }
  if (!n) {
    main.innerHTML =
      '<div class="hero"><small>尹正 · 生日特别放映</small><h1>尹正宇宙<em>颁奖典礼</em></h1><div class="en">YIN ZHENG UNIVERSE AWARDS</div><div class="orn">✧</div>' +
      btn(
        "<svg viewBox='0 0 26 26'><path d='M2 6H24V10Q19 13 24 16V20H2V16Q7 13 2 10Z M17 6V9M17 11V15M17 17V20'/></svg>进入影院",
        "booth()",
        "primary",
      ) +
      (won.length
        ? "<p>" + btn("继续探索 · " + won.length + "/9", "go(1)") + "</p>"
        : "") +
      "</div><footer><span>DEC　30　 ───　 00 : 00</span><span>✧　满不州里　✧</span></footer>";
    set.onclick = booth;
    return;
  }
}
function directory() {
  show(
    "<h2>" +
      places[room] +
      "</h2><p>直接探索场景中的物件，窄屏可左右滑动</p>" +
      (room === 1
        ? btn("私人片库", "closeBox();studio.safe()") +
          btn("查看票根", "stub()") +
          btn("8mm 放映机", "closeBox();studio.projector()") +
          btn("怀表", "closeBox();studio.watch()")
        : "") +
      points[room]
        .map((_, j) => {
          let k = (room - 1) * 3 + j;
          return btn(roles[k][0] + " · " + roles[k][1], "play(" + k + ")");
        })
        .join(""),
  );
}
function lightSwitch() {
  world.classList.toggle("mirrorLit");
  tone(180);
}
function look() {
  set.style.transformOrigin = "66% 36%";
  set.style.transform = set.style.transform ? "" : "scale(1.5)";
}
function stub() {
  show(
    '<div class="paper"><small>午夜电影院　·　存根</small><h2>尹正宇宙颁奖典礼</h2>十二月三十日　／　12 排　30 座</div>',
  );
}
function gram() {
  recordRoom();
}
function door() {
  if (studio) studio.door();
  else go(3);
}
function booth() {
  if (!entered) {
    entered = true;
    if (opening.getAttribute("src") && !soundTouched) {
      silent = false;
      $("#vol").hidden = false;
    }
    volume();
  }
  if (locked || !panel.hidden) return;
  set.style.transformOrigin = "71% 66%";
  set.style.transform = "scale(2.25)";
  tone(290);
  locked = true;
  setTimeout(() => {
    locked = false;
    dispense();
  }, 1050);
}
function ticket(back = false, big = false) {
  show(
    '<div class="paper ticket" style="width:' +
      (big ? "min(92vw,580px)" : "min(80vw,445px)") +
      '"><aside>№ 1230　✧</aside>' +
      (back
        ? "<p>仅限一人入梦</p><h2>电影本身就是一场梦</h2>请保留票根"
        : "ADMIT ONE<h2>尹正宇宙颁奖典礼</h2>十二月三十日　午夜零点<br>12 排　30 座") +
      "</div>" +
      btn("翻面", "ticket(" + !back + "," + big + ")") +
      btn(big ? "缩小" : "放大", "ticket(" + back + "," + !big + ")") +
      "<p>向下拖动电影票，或轻触检票口</p>" +
      btn("━━　检票口　━━", "admit()", "slot"),
  );
  let t = $(".ticket");
  t.animate([{ transform: "rotateY(90deg)" }, { transform: "none" }], 400);
  drag(
    t,
    (x, y) =>
      (t.style.transform =
        "translate(" + x + "px," + y + "px) rotate(" + x / 6 + "deg)"),
    (x, y) => {
      t.style.transform = "";
      if (y > 75) admit();
    },
  );
}
function openGate(n) {
  let gate = document.createElement("div");
  gate.className = "gate";
  gate.innerHTML = "<i></i><i></i>";
  document.body.append(gate);
  go(n);
  setTimeout(() => gate.remove(), 1650);
}
function admit() {
  tone(120, 0.1);
  let a = $(".ticket").animate(
    [{ transform: "translateY(155px) scale(.48,0)" }],
    { duration: 500, fill: "forwards" },
  );
  a.onfinish = () => {
    if ($(".ticket")) {
      tone(760);
      openGate(1);
    }
  };
}
function play(i) {
  clean();
  id = i;
  games[i]();
}
function game(html) {
  show(
    "<small>第 0" +
      (id + 1) +
      " 幕　 /　 " +
      roles[id][1] +
      "</small><h2>" +
      roles[id][0] +
      "</h2>" +
      html +
      "<p>" +
      btn("重新挑战", "play(window.currentRole())") +
      btn("返回场景", "closeBox()") +
      "</p>",
  );
}
function win(burned = false) {
  if (!won.includes(id)) {
    won.push(id);
    localStorage.setItem("bts1", JSON.stringify(won));
    update();
  }
  if (id === 0 && burned === true) return cert(0);
  let src = cfg.videos[id];

  if (!src) return cert(id);
  show(
    (src
      ? '<video playsinline controls autoplay src="' + src + '"></video>'
      : '<img src="' + photo(id) + '"><p>剧照试映 · 角色影片待提供</p>') +
      "<p>" +
      btn("查看证书", "cert(window.currentRole())", "primary") +
      btn("再体验", "play(window.currentRole())") +
      "</p>",
  );
  if (src) {
    volume();
    $("video").onended = () => cert(window.currentRole());
    $("video").onerror = () => {
      $("video").outerHTML = "<p>影片暂不可用</p>";
    };
  }
  if (id === 3 || id === 4) drape();
}
const $$ = (s) => [...document.querySelectorAll(s)];
function cert(k) {
  const last = k === 9;
  if (last && won.length !== 9 && !gardenPreview) return;
  const [name, title, award, icon, color] = last
    ? ["尹正", "生日特别奖", cfg.finaleAward, "✧", "#7b202b"]
    : roles[k];
  tone(880, 1);
  show(
    '<div style="--ink:' +
      color +
      '" class="paper cert award"><small>尹正宇宙颁奖典礼　 /　' +
      String(k + 1).padStart(2, "0") +
      '</small><div class="trophy">' +
      icon +
      "</div><h2>" +
      award +
      '</h2><div class="recipient">' +
      name +
      "</div>" +
      (last ? "十二月三十日　·　生日快乐" : "《" + title + "》") +
      "<hr>满不州里　 ·　 12.30</div>" +
      (last
        ? btn("回到星空", "closeBox()")
        : special() + btn("奖项册", "shelf()") + btn("继续探索", "closeBox()")),
  );
  $(".cert").onclick = (e) => e.currentTarget.classList.toggle("large");
}
function special() {
  return won.length === 9 ? btn("✧ 开启生日专场", "go(4)", "primary") : "";
}
function shelf() {
  show(
    "<h2>角色奖项　" +
      won.length +
      " / 9</h2>" +
      special() +
      '<div class="shelf">' +
      roles
        .map(([n, , a, i], k) =>
          btn(
            won.includes(k) ? i + " " + a : "◇ " + n,
            won.includes(k) ? "cert(" + k + ")" : "visit(" + k + ")",
          ),
        )
        .join("") +
      "</div>" +
      (localStorage.getItem("award10") && won.length === 9
        ? btn("第十奖 · 尹正", "cert(9)")
        : "") +
      btn("清除进度", "resetSave()"),
  );
}
async function visit(k) {
  if (locked) return;
  await go(1 + Math.floor(k / 3));
  play(k);
}
function resetSave() {
  if (confirm("清除本机全部九幕的收集进度？")) {
    won = [];
    localStorage.removeItem("bts1");
    localStorage.removeItem("award10");
    localStorage.removeItem("drinks");
    localStorage.removeItem("bar11");
    localStorage.removeItem("reelSecret");
    localStorage.removeItem("reelPrint");
    localStorage.removeItem("wallRead");
    localStorage.removeItem("wallOrder");
    go(0);
  }
}
bag.onclick = () => {
  if (!locked) shelf();
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeBox();
  if (e.key === "Enter" && !room && panel.hidden) booth();
});
addEventListener("pointermove", (e) => {
  if (
    room !== 4 &&
    panel.hidden &&
    e.pointerType === "mouse" &&
    innerWidth > innerHeight
  )
    set.style.translate = -50 + (e.clientX / innerWidth - 0.5) * 0.9 + "% -50%";
});
let dust = $("#dust"),
  dc = dust.getContext("2d");
function air(t) {
  if (dust.width !== innerWidth || dust.height !== innerHeight) {
    dust.width = innerWidth;
    dust.height = innerHeight;
  }
  dc.clearRect(0, 0, innerWidth, innerHeight);
  dc.fillStyle = room ? "#ffe19b88" : "#b4d8ff41";
  for (let j = 1; j < 135; j++) {
    dc.fillRect(
      (j * 7919 + Math.sin(t / 2400 + j) * 28) % innerWidth,
      (j * 479 + t * (room ? 0.012 : 0.41)) % innerHeight,
      room ? 1.7 : 0.7,
      room ? 1.7 : 13,
    );
  }
  if (room === 4) sky(t, dc);
  requestAnimationFrame(air);
}
const preview = new URLSearchParams(location.search).get("preview");
const gardenPreview =
  preview === "garden" &&
  ["127.0.0.1", "localhost"].includes(location.hostname);
window.addEventListener("DOMContentLoaded", async () => {
  clearTimeout(watchdog);swim("放映就绪",100);
  const target = {
    gallery: 1,
    script: 1,
    records: 2,
    makeup: 2,
    stage: 2,
    garden: gardenPreview ? 4 : undefined,
    coast: 3,
    sky: 3,
    rally: 3,
    bar: 2,
  }[preview];
  if (typeof target !== "number") return go(0);
  await go(target);
  if (!studio) return;
  if (preview === "rally") play(6);
  if (preview === "makeup") play(3);
  if (preview === "gallery") studio.gallery();
  if (preview === "records") recordRoom();
  if (preview === "script") play(2);
  if (preview === "bar") play(5);
  if (preview === "sky") studio.sky();
});
requestAnimationFrame(air);

window.currentRole = () => id;

async function mountStudio() {
  let host = document.createElement("div");
  host.id = "studio";
  host.innerHTML =
    "<output>正在布置档案室…</output><nav>" +
    btn("‹ 戏台幕后", "go(2)") +
    btn("角色墙", "studio.gallery()") +
    btn("档案室 · 目录", "directory()") +
    btn("阳台门 ›", "door()") +
    '</nav><button class="backDesk" hidden>退回桌前</button>';
  document.body.insertBefore(host, dust);
  try {
    let { build } = {build:cinema3D.archive};
    if (room !== 1 || !host.isConnected) return;
    studio = build(host, {
      tone,
      play,
      earned: (n) => won.some((i) => roles[i][0] === n),
      paused: () => !panel.hidden,
      coast: () => go(3),
      screen: (fn) => projection(cfg.projector, false, fn),
      done: (burned) => {
        id = 0;
        win(burned);
      },
    });
  } catch (e) {
    console.error(e);
    host.querySelector("output").textContent =
      "三维场景加载失败，请开启 WebGL 2 后刷新";
  }
}
function projection(src, isRole = false, onExit = () => {}) {
  show(
    (src
      ? "<video playsinline controls autoplay></video>"
      : '<div class="leader"><b>8</b></div><p>' +
        (isRole ? "小岛幸夫 · 角色视频待装片" : "8 mm · 放映机尚未装片") +
        "</p>") +
      (isRole
        ? btn("查看证书", "cert(0)") + btn("重新检查", "play(0)")
        : btn("收起银幕", "closeBox()")),
  );
  if (src) {
    let v = $("video");
    v.src = src;
    volume();
    v.onerror = () => (v.outerHTML = "<p>暂时无法放映，请检查片源。</p>");
    stop = onExit;
  } else {
    let count = 8,
      h = setInterval(() => {
        let b = $(".leader b");
        if (!b) return;
        b.innerText = --count || "END";
        if (!count) clearInterval(h);
      }, 490);
    stop = () => {
      clearInterval(h);
      onExit();
    };
  }
}
async function mountVenue(n) {
  let host = document.createElement("div");
  host.id = "studio";
  host.innerHTML =
    "<output>正在准备场景…</output><nav>" +
    btn("‹ 档案室", "go(1)") +
    btn(places[n] + " · 目录", "directory()") +
    (n === 2
      ? btn("海岸 ›", "go(3)")
      : btn("昼夜", "studio.day()") + btn("烟花", "studio.sky()")) +
    '</nav><button hidden class="backDesk">退回场景</button><button class="gestures" hidden>手势烟花 · 摄像头</button>';
  document.body.insertBefore(host, dust);
  try {
    let { build } = {build:cinema3D.venues};
    if (room !== n || !host.isConnected) return;
    studio = build(host, {
      n,
      tone,
      play,
      mingDone: () => {
        id = 5;
        win();
      },
      gram,
      bar: () => {
        id = 5;
        mixBar();
      },
      hands: handShow,
      handsOff: () => endHands(),
      active: () => panel.hidden && !locked,
    });
  } catch (e) {
    console.error(e);
    host.querySelector("output").textContent = "场景初始化失败，请开启 WebGL 2";
  }
}
function camera() {
  studio?.inspect();
}
