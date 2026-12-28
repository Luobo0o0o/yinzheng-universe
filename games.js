const games = [
  camera,
  diff,
  story,
  makeup,
  quiz,
  strings,
  () => rally(),
  () => helmet(),
  fish,
];
function later(f, ms) {
  let h = setTimeout(f, ms);
  stop = () => clearTimeout(h);
}
function story() {
  game(
    '<div class="paper script">场次 12　·　内景　·　夜　<hr>' +
      cfg.script.join('<input maxlength="16" aria-label="剧本填空">') +
      "</div>" +
      btn("敲下最后一个字", "typeIt()"),
  );
}
function typeIt() {
  let words = $$(".script input");
  for (let w of words) {
    if (!w.value.trim()) return w.focus();
  }
  let s = cfg.script.map((a, i) => a + (words[i]?.value || "")).join("");
  recordAward();
  localStorage.setItem("midnightScript",s);
  show('<small>扬名立万　·　李家辉</small><div class="paper script"></div>');
  const paper=$(".script");
  let finish;
  let j = 0,
    t = setInterval(() => {
      paper.textContent = s.slice(0, ++j);
      if (j % 3 === 0) tone(240, 0.04);
      if (j >= s.length) {
        clearInterval(t);
        finish=setTimeout(()=>cert(2),1200);
      }
    }, 36);
  stop = () => {clearInterval(t);clearTimeout(finish)};
}
function saveText() {
  const lines=localStorage.getItem("midnightScript")?.match(/.{1,19}/gu);
  if(!lines)return;
  let c = document.createElement("canvas");
  c.width = 960;
  c.height = Math.max(1100,320+lines.length*70);
  let g = c.getContext("2d");
  g.fillStyle = "#f5dfba";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#482115";
  g.font = "36px serif";
  g.fillText("尹正宇宙颁奖典礼　/　午夜剧本", 72, 100);
  lines.forEach((a, j) => g.fillText(a, 72, 230 + j * 70));
  save(c);
}
function save(c) {
  let a = document.createElement("a");
  a.href = c.toDataURL();
  a.download = "尹正宇宙颁奖典礼.png";
  a.click();
}
function makeup() {
 if(!cfg.opera)return atelier();
  const names = cfg.opera
    ? ["底妆", "描眉", "眼妆", "唇妆", "头面", "珠翠", "戏服"]
    : ["铺金线", "点翠羽", "缀珠花", "嵌红宝", "挂流苏", "上绒球", "披云肩"];
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const arc = (fn) =>
    repeat(
      9,
      (i) =>
        '<g transform="translate(' +
        (32 + i * 22) +
        " " +
        (116 + Math.pow(i - 4, 2) * 3) +
        ") rotate(" +
        (i - 4) * 9 +
        ')">' +
        fn(i) +
        "</g>",
    );
  const layers = [
    repeat(
      4,
      (i) =>
        '<path d="M22 ' +
        (151 + i * 5) +
        " Q120 " +
        (51 + i * 6) +
        " 218 " +
        (151 + i * 5) +
        '" fill="none" stroke="#f5c875" stroke-width="2"/>',
    ),
    arc(
      () =>
        '<path d="M0 2 Q-24 -30 0 -54 Q24 -30 0 2" fill="#06738a" stroke="#ffcd89"/><path d="M0 0V-45 M0 -20L9 -34 M0 -26L-8 -38" stroke="#79edef"/>',
    ),
    arc(() =>
      repeat(
        7,
        (j) =>
          '<ellipse cy="-10" rx="4" ry="8" transform="rotate(' +
          (j * 360) / 7 +
          ')" fill="#e3ffff" stroke="#ad844a"/>',
      ),
    ),
    arc(
      () => '<circle r="7" fill="#ca163e" stroke="#ffd480" stroke-width="2"/>',
    ),
    [27, 39, 201, 213]
      .map((x) =>
        repeat(
          13,
          (j) =>
            '<circle cx="' +
            x +
            '" cy="' +
            (171 + j * 6) +
            '" r="2.8" fill="' +
            (j % 3 ? "#ffebbd" : "#1cb6bb") +
            '"/>',
        ),
      )
      .join(""),
    arc(
      () =>
        '<circle cy="-54" r="9" fill="#e02b42" stroke="#ffa878" stroke-width="2" stroke-dasharray="1 2"/>',
    ),
    '<path d="M0 300V262L78 227Q120 274 162 227L240 262V300" stroke="#ebb964" stroke-width="5" fill="#97132e"/>' +
      repeat(
        11,
        (j) =>
          '<circle cx="' +
          (20 + j * 20) +
          '" cy="' +
          (259 + Math.abs(j - 5) * 4) +
          '" r="5" fill="#e6d9a1"/>',
      ),
  ];
  let stage = 0,
    v = 0;
  game(
    "<small>" +
      (cfg.opera ? "妆镜" : "头面工房 · 妆照待补") +
      '</small><div class="mirror"><svg viewBox="0 0 240 300"><defs>' +
      names
        .map((n, i) => '<clipPath id="paint' + i + '"></clipPath>')
        .join("") +
      '</defs><g opacity="' +
      (cfg.opera ? 0 : 1) +
      '"><path d="M64 235Q103 177 53 127Q120 66 187 127Q137 177 176 235Q120 269 64 235" fill="#331821" stroke="#b4884f"/></g>' +
      layers
        .map(
          (a, i) =>
            '<g opacity="0" class="layer">' +
            (cfg.opera
              ? '<image width="240" height="300" href="opera/' + i + '.png"/>'
              : a) +
            "</g>",
        )
        .join("") +
      '<path opacity="' +
      0 +
      '" d="M69 138Q95 158 109 141M171 138Q145 158 131 141" stroke="#241620" fill="none" stroke-width="5"/></svg></div><p id="tip"></p><button id="brush"></button>',
  );
  let b = $("#brush"),
    m = $(".mirror"),
    l = $$(".layer");
  function step() {
    b.innerText = names[stage] || "登台放映";
    $("#tip").innerText = !cfg.opera
      ? stage < 7
        ? "沿头面滑动或拖入配饰 · " + stage + "/7"
        : "头面齐备 · 请检查珠翠"
      : stage < 4
        ? "在妆镜内滑动上妆，或轻触下方工具"
        : stage < 7
          ? "把饰物拖入妆镜，或轻触佩戴"
          : "妆成 · 请检查妆容";
  }
  function add(n) {
    if (stage === 7) return;
    v = Math.min(1, v + n);
    l[stage].style.opacity = 1;
    if (v === 1) l[stage].removeAttribute("clip-path");
    if (v >= 1) {
      stage++;
      v = 0;
      tone();
      step();
    }
  }
  step();
  drag(m, (x, y, e) => {
    if (stage >= 4) return;
    let r = m.getBoundingClientRect(),
      u = ((e.clientX - r.left) * 240) / r.width,
      w = ((e.clientY - r.top) * 300) / r.height;
    if (
      cfg.opera &&
      (Math.abs(u - 120) > 98 ||
        Math.abs(w - [146, 122, 143, 191][stage]) > (stage ? 39 : 92))
    )
      return;
    l[stage].setAttribute("clip-path", "url(#paint" + stage + ")");
    $("#paint" + stage).insertAdjacentHTML(
      "beforeend",
      '<circle cx="' + u + '" cy="' + w + '" r="25"/>',
    );
    add(0.044);
  });
  let moved = false;
  drag(
    b,
    (x, y) => {
      moved = true;
      b.style.translate = x + "px " + y + "px";
    },
    (x, y) => {
      b.style.translate = "";
      if (y < -25) add(1);
      setTimeout(() => (moved = false), 100);
    },
  );
  b.onclick = () => {
    if (moved) return;
    if (stage === 7) win();
    else add(1);
  };
}
function quiz(j = 0) {
  if (j === 5) {
    game("<h2>✦ ✦ ✦ ✦ ✦</h2>真霸王认证");
    return later(win, 750);
  }
  let [q, a, b] = cfg.quiz[j],
    answers = j % 2 ? [b, a] : [a, b];
  game(
    '<div class="paper"><small>梨 园 戏 单　·　霸 王 别 姬</small><hr><h2 style="color:#ae5923;text-shadow:0 0 9px orange">' +
      "✦ ".repeat(j) +
      "◇ ".repeat(5 - j) +
      "</h2><p>" +
      q +
      "</p>" +
      answers.map((t) => "<button>" + t + "</button>").join("") +
      '<p id="hint"></p></div>',
  );
  $$(".paper button").forEach(
    (e) =>
      (e.onclick = () => {
        if (e.textContent === a) {
          tone(470 + j * 70);
          quiz(j + 1);
        } else $("#hint").textContent = "再试一次 · 留意「" + a[0] + "」字";
      }),
  );
}
function strings() {
  mixBar();
}
function fish() {
  game(
    '<div class="ocean"><div id="sea" style="width:100%"></div></div><p id="catch">鱼群将出现 ' +
      cfg.fishSeconds +
      ' 秒</p><button class="start">开始捕鱼</button>',
  );
  $(".start").onclick = () => {
    $(".start").remove();
    let score = 0,
      end = Date.now() + cfg.fishSeconds * 1000,
      sea = $("#sea");
    function spawn() {
      let b = document.createElement("button"),
        n = 1 + Math.floor(Math.random() * 3);
      b.innerHTML =
        '<svg viewBox="0 0 90 50"><path fill="' +
        ["", "#ffc880", "#ff8872", "#a2fff9"][n] +
        '" d="M4 7L25 20Q53 -8 86 25Q55 57 25 30L4 45Z"/><circle fill="black" cx="67" cy="21" r="3"/></svg>';
      b.style.cssText =
        "left:" +
        Math.random() * 77 +
        "%;top:" +
        Math.random() * 75 +
        "%;width:" +
        (26 - 3 * n) +
        "%";
      sea.append(b);
      b.onclick = () => {
        score += n;
        tone(600);
        b.disabled = true;
        b.textContent = "✧ +" + n;
        b.animate([{ transform: "translateY(-42px)", opacity: 0 }], 500);
        setTimeout(() => b.remove(), 480);
      };
      setTimeout(() => b.remove(), 2050 - 310 * n);
    }
    spawn();
    let h = setInterval(() => {
      let left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) return finishFishing();
      $("#catch").textContent = left + " 秒　/　" + score + " 分";
      spawn();
    }, 530);
    let scored=false;
    function saveCatch(){
      if(scored)return;
      scored=true;
      recordAward();
      localStorage.setItem("lastCatch",String(score));
    }
    function finishFishing(){
      saveCatch();
      cert(8);
    }
    const timer=setTimeout(finishFishing,Math.max(0,end-Date.now()));
    stop = () => {
      clearInterval(h);
      clearTimeout(timer);
      if(Date.now()>=end)saveCatch();
    };
  };
}
