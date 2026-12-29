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
// Shared foley bus. Only noise and filtering, no additional media downloads.
let foleyBus,noiseBuffer,surf;
function enableFoley(){
  if(silent||!window.AudioContext)return;
  ac??=new AudioContext();
  if(ac.state==="suspended")ac.resume().catch(()=>{});
  if(foleyBus)return;
  foleyBus=ac.createGain();foleyBus.connect(ac.destination);
  noiseBuffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
  const samples=noiseBuffer.getChannelData(0);
  for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
  syncFoley()
}
function syncFoley(){
  if(!foleyBus)return;
  const t=ac.currentTime,quiet=silent||document.hidden||document.querySelector("video,.race");
  foleyBus.gain.setTargetAtTime(quiet?0:level,t,.015);
  if(room===3&&!quiet){
    if(surf)return;
    const src=ac.createBufferSource(),low=ac.createBiquadFilter(),gain=ac.createGain();
    const swell=ac.createOscillator(),depth=ac.createGain();
    src.buffer=noiseBuffer;src.loop=true;
    low.type="lowpass";low.frequency.value=740;low.Q.value=.28;
    swell.frequency.value=.147;depth.gain.value=485;
    swell.connect(depth).connect(low.frequency);
    gain.gain.value=0;gain.gain.setTargetAtTime(.24,t,.56);
    src.connect(low).connect(gain).connect(foleyBus);src.start();swell.start();
    surf=()=>{gain.gain.setTargetAtTime(0,ac.currentTime,.07);src.stop(ac.currentTime+.4);swell.stop(ac.currentTime+.4)}
  }else if(surf){surf();surf=null}
}
function foley(kind){
  enableFoley();if(!foleyBus||silent)return;
  function burst(delay,hz,end,len,vol,q=.55){
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),t=ac.currentTime+delay;
    src.buffer=noiseBuffer;filter.type="bandpass";filter.Q.value=q;
    filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+len);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+len*.18);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    src.connect(filter).connect(gain).connect(foleyBus);src.start(t,Math.random()*2);src.stop(t+len)
  }
  if(kind==="drawer"){burst(0,220,510,.38,.31,1.4);burst(.31,146,83,.12,.58)}
  if(kind==="paper"){burst(0,1200,5090,.24,.093);burst(.105,4360,850,.32,.104)}
  if(kind==="air")burst(0,920,290,.6,.165);
  if(kind==="spray")burst(0,5700,2380,.34,.085);
  if(kind==="cloth")burst(0,2150,470,.82,.11)
}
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
const aqua = "radio/aqua.mp3";
let activeSong = null,
  userPause = false;
opening.preload = "none";
opening.src = aqua;
document.addEventListener("click", unlockOpening, true);
document.addEventListener("touchend", unlockOpening, true);
function unlockOpening(e) {
  if(!silent)enableFoley();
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
  syncFoley();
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
  enableFoley();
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
  document.body.classList.remove("panelOpen");
}
function closeBox() {
  if(room===4&&mailboxMotion?.moving)return;
  if(room===4&&mailboxMotion?.reading)return returnLetter();
  clean();
  if (!room) set.style.transform = "";
  if (room === 4) resumeEnd();
}
function show(html) {
  clean();
  panel.hidden = false;
  document.body.classList.add("panelOpen");
  panel.innerHTML =
    "<article>" + html + "</article>" + btn("×", "closeBox()", "exit");
  $(".exit").id = "close"; $(".exit").setAttribute("aria-label","关闭");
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
async function go(n,inside=false) {
  if (locked || (n === 4 && won.length !== 9 && !gardenPreview)) return;
  if(!inside&&studio&&n!==room&&document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
    locked=true;
    const transition=document.startViewTransition(async()=>{
      locked=false;
      await go(n,true);
    });
    return transition.updateCallbackDone
  }
  locked = true;
  set.querySelectorAll("button").forEach((b) => b.remove());
  main.querySelectorAll("nav").forEach((e) => e.remove());
  clean();
  if (room === 4) endStop();
  let pic = new Image();
  set.onclick = null;
  if (n === 0 || n === 4) pic.src = asset("art/" + n + ".png");
  if (room !== n && !studio && !inside) {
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
  world.scrollLeft = n === 0 ? 0 : (world.scrollWidth - innerWidth) / 2;
  if (n === 1) {
    await mountStudio();
    loader.hidden = true;
    return;
  }
  if (n === 4) return finale();
  if (n === 2 || n === 3) {
    await mountVenue(n);
    loader.hidden = true;
    if(n===3&&!navigator.connection?.saveData)prepareGesture().catch(()=>{});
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
      "</div><footer><span>DEC　30　 ───　 00 : 00</span><span>✧　满不洲里　✧</span></footer>";
    set.onclick = booth;
    return;
  }
}
function directory() {
  const start=(room-1)*3;
  show('<div class="roleDirectory" aria-label="'+places[room]+'">'+
    roles.slice(start,start+3).map(([name],j)=>btn(name,"play("+(start+j)+")")).join("")+
    '</div>');
}
function lightSwitch() {
  world.classList.toggle("mirrorLit");
  tone(180);
}
function look() {
  set.style.transformOrigin = "66% 36%";
  set.style.transform = set.style.transform ? "" : "scale(1.5)";
}
function stub(){ticket(true)}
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
    setTimeout(theatreDoors,180);
  }, 1050);
}
function ticket(stored=false) {
  show('<div class="ticket" role="img"></div><button class="flipTicket">翻面</button>'+
    (stored?'':'<p>向下拖动电影票，或轻触检票口</p>'+btn("━━　检票口　━━","admit()","slot")));
  const t=$(".ticket"),flip=$(".flipTicket");
  let back=false;
  function face(){
    t.replaceChildren(printTicket(back));
    t.setAttribute("aria-label",back?"电影本身就是一场梦 · 仅限一人入梦":"尹正宇宙颁奖典礼 · 十二月三十日 午夜零点 · 12排30座");
  }
  face();
  flip.onclick=async()=>{
    flip.disabled=true;
    await t.animate([{transform:"rotateY(0)"},{transform:"rotateY(90deg)"}],160).finished;
    back=!back;face();
    await t.animate([{transform:"rotateY(-90deg)"},{transform:"rotateY(0)"}],160).finished;
    flip.disabled=false;
  };
  if(stored){t.style.cursor="default";return}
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
let oakLeaves;
function theatreDoors(){
  const aspect=innerWidth/(2*innerHeight);
  const h=1100,w=Math.round(h*Math.min(1.65,Math.max(.22,aspect)));
  const unit=Math.min(1,w/615),rail=100*unit;
  if(oakLeaves?.[0].width===w)return oakLeaves;
  function leaf(side){
    const board=document.createElement('canvas');board.width=w;board.height=h;
    const g=board.getContext('2d');
    let seed=7231+side*825;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const grad=(x,y,a,b,colors)=>{
      const f=g.createLinearGradient(x,y,a,b);
      colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
    };
    const brass=['#412210','#916035','#ebbf73','#976335','#583118','#ba8345','#ffdfa1','#936031','#351906'];
    const dark='#140605';
    function wood(x,y,W,H){
      g.fillStyle=grad(x,y,x+W,y,['#33100c','#542016','#73301b','#502018','#30110c']);
      g.fillRect(x,y,W,H);
      for(let i=0;i<W*2;i++){
        const u=x+rand()*W,k=u/75,amp=3+4*Math.sin(k),v=y+rand()*H*.64;
        g.strokeStyle=rand()<.52?'#23070330':'#ffb46018';g.lineWidth=.4+rand()**5*6;
        g.beginPath();g.moveTo(u,y-25);
        g.bezierCurveTo(u+amp,v,u-amp*2,v+H*.14,u+Math.sin(k)*8,y+H+25);g.stroke()
      }
    }
    wood(0,0,w,h);
    function line(path,width,color){g.strokeStyle=color;g.lineWidth=width;g.stroke(path)}
    function trim(y,b,arch){
      const margin=rail,arc=Math.min(w*.31,200);
      const outline=(d)=>{
        const p=new Path2D(),x=margin+d,Y=y+d,B=b-d;
        p.moveTo(x,B);p.lineTo(x,Y+arch*arc);
        if(arch)p.bezierCurveTo(x,Y-arc*.32,w-x,Y-arc*.32,w-x,Y+arc);
        else p.lineTo(w-x,Y);
        p.lineTo(w-x,B);p.closePath();return p
      };
      const p=outline(0);
      g.save();g.shadowColor='#100100';g.shadowBlur=18*unit;g.shadowOffsetY=9*unit;
      line(p,53*unit,dark);g.restore();
      for(const [size,color] of [[52,'#260e08'],[49,'#965532'],[46,'#451610'],[39,'#29100d'],[35,'#a6653e'],[32,'#78321a'],[24,'#421709'],[16,'#1c0806'],[12,'#85442b'],[9,'#2b0a07']])line(p,size*unit,color);
      const gold=grad(0,y,w,b,brass);
      line(outline(-20*unit),3.2*unit,gold);
      g.save();g.clip(p);wood(margin,y,w-margin*2,b-y);
      g.shadowColor='#0e0201';g.shadowBlur=24*unit;g.shadowOffsetY=10*unit;
      line(p,17*unit,dark);g.restore();
      for(const [inset,color] of [[19,'#9b5a35'],[22,'#29100b'],[28,'#421910'],[33,'#b26234'],[35,'#371409']])
        line(outline(inset*unit),3.4*unit,color);
      line(outline(46*unit),1.8*unit,gold);
      if(arch){
        // Paired acanthus scrolls, sized to clear the inside of the arch.
        const scale=Math.min(1.55,(w-2*margin-112*unit)/354);
        const blade=new Path2D("M0 0 C-7 -12 -22 -13 -23 -32 Q-18 -26 -12 -27 C-24 -39 -17 -54 -19 -59 Q-13 -55 -10 -49 C-10 -65 4 -72 15 -77 C6 -65 17 -55 3 -42 Q11 -47 17 -46 C15 -30 1 -29 -1 -20 Q6 -26 12 -24 C3 -18 4 -7 0 0Z");
        const vein=new Path2D("M0 -2 Q-8 -24 -5 -42 Q-3 -59 11 -73 M-5 -27 Q-15 -30 -18 -45 M-5 -34 Q6 -36 12 -42");
        function leafAt(x,y,angle,size){
          g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
          g.fillStyle=grad(-21,-42,15,-31,['#562912','#ae7034','#f2ce84','#905025','#633013','#c58742']);
          g.fill(blade);line(blade,1.25,'#54270f');line(vein,1.45,'#593116');
          g.translate(1,-1);line(vein,.85,'#ffdc94');g.restore()
        }
        function curl(path,width){
          const vine=new Path2D(path);
          line(vine,width+2,'#391607');line(vine,width,'#a8682e');
          g.save();g.translate(0,-width*.26);line(vine,width*.28,'#edc37a');g.restore()
        }
        g.save();g.translate(w/2,y+arc*.58+118*unit);g.scale(scale,scale);
        g.lineCap='round';g.lineJoin='round';
        g.shadowColor='#200801bb';g.shadowBlur=3*scale;g.shadowOffsetY=3*scale;
        for(const direction of [-1,1]){
          g.save();g.scale(direction,1);
          curl("M0 54 C48 36 46 -29 97 -31 C142 -33 147 22 113 26 C85 29 82 -7 103 -8 Q115 -8 112 4",5);
          curl("M12 48 C56 30 62 69 91 50 Q105 40 96 35",3);
          curl("M34 22 C55 -13 12 -12 22 -43 Q28 -59 40 -48",3);
          leafAt(5,52,.32,.89);leafAt(38,18,1.35,.62);
          leafAt(46,1,.38,.92);leafAt(69,-24,.93,.63);
          leafAt(130,-5,1.07,.65);leafAt(83,54,1.43,.72);
          leafAt(34,45,1.99,.56);leafAt(6,51,2.56,.49);
          g.restore()
        }
        g.restore()
      }
    }
    trim(54,682,1);trim(775,982,0);
    const x=side?rail*.38:w-rail*.38;
    const edge=side?0:w-9*unit;
    g.fillStyle=grad(edge,0,edge+9*unit,0,brass);g.fillRect(edge,0,9*unit,h);
    function bolt(X,Y,R){
      const p=g.createRadialGradient(X-R*.36,Y-R*.47,0,X,Y,R);
      ['#fff0af','#bd8440','#512810','#1a0804'].forEach((c,i)=>p.addColorStop(i/3,c));
      g.fillStyle=p;g.beginPath();g.arc(X,Y,R,0,7);g.fill()
    }
    for(const Y of [729,1058]){
      const half=Y===729?9*unit:28;
      g.fillStyle=grad(0,Y-half,0,Y+half,brass);g.fillRect(14,Y-half,w-28,half*2);
      for(let i=0;i<5;i++)bolt(25+(w-50)*i/4,Y,4*unit)
    }
    g.save();g.translate(x,536);g.scale(Math.max(.56,unit),Math.max(.72,unit));
    const plate=new Path2D();plate.moveTo(0,-171);
    for(const k of [1,-1]){
      plate.lineTo(k*14,-146*k);plate.lineTo(22*k,-135*k);plate.lineTo(22*k,135*k);plate.lineTo(14*k,146*k);plate.lineTo(0,171*k)
    }
    plate.closePath();g.shadowColor='#0a0000';g.shadowBlur=14;g.shadowOffsetX=6;g.shadowOffsetY=10;
    g.fillStyle=grad(-22,0,22,0,brass);g.fill(plate);g.shadowBlur=g.shadowOffsetY=g.shadowOffsetX=0;
    line(plate,2,'#d69854');line(plate,1,'#442315');
    for(const d of [-1,1]){
      bolt(0,d*140,5);bolt(0,d*99,27);bolt(0,d*99,18);
    }
    g.shadowColor='#100300';g.shadowBlur=9;g.shadowOffsetX=10;g.shadowOffsetY=13;
    g.fillStyle=grad(-13,0,13,0,brass);g.fillRect(-13,-102,26,204);
    g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;
    for(const y of [-102,-94,-85,81,90,98])g.fillRect(-17,y,34,5);
    g.restore();
    // Patina, small scratches and a warm pool of light over the handles.
    for(let i=0;i<14500;i++){
      g.fillStyle=rand()>.5?'#ffe19833':'#17030044';
      g.fillRect(rand()*w,rand()*h,.4+rand()*1.8,.8+rand()**14*8)
    }
    const light=g.createRadialGradient(x,399,0,x,399,Math.max(790,w*1.08));
    light.addColorStop(0,'#ffa94824');light.addColorStop(.54,'#18020722');light.addColorStop(1,'#0b0104ce');
    g.fillStyle=light;g.fillRect(0,0,w,h);
    return board
  }
  return oakLeaves=[leaf(0),leaf(1)]
}

async function openGate(n) {
  if (locked || document.querySelector(".entranceGate")) return;
  const gate = document.createElement("div");
  gate.className = "gate entranceGate";
  gate.innerHTML = "<i></i><i></i>";
  theatreDoors().forEach((canvas,i)=>gate.children[i].append(canvas));
  document.body.append(gate);
  const paint = () => new Promise(resolve => requestAnimationFrame(resolve));
  try {
    // Keep the doors opaque until both the scene and its first mobile frame are ready.
    const hold = new Promise(resolve => setTimeout(resolve, 720));
    await paint();
    await paint();
    await go(n,true);
    await hold;
    await paint();
    await paint();
    await paint();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gate.classList.add("opening");
    await new Promise(resolve => {
      const timer = setTimeout(resolve, 2100);
      gate.addEventListener("animationend", e => {
        if(e.target===gate){clearTimeout(timer);resolve()}
      });
    });
  } finally {
    gate.remove();
  }
}
function admit() {
  const ticketEl=$(".ticket");
  if(!ticketEl || ticketEl.dataset.admitting || locked)return;
  ticketEl.dataset.admitting="1";
  tone(120, 0.1);
  let a = ticketEl.animate(
    [{ transform: "translateY(155px) scale(.48,0)" }],
    { duration: 500, fill: "forwards" },
  );
  a.onfinish = () => {
    if (ticketEl.isConnected) {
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

function archivalReel(previewOnly=false) {
  show(`<div class="finder"><video playsinline preload="auto" aria-label="小岛幸夫 · 档案短片"></video>
    <div class="gate"></div><small>档案室　 /　 01　　小岛幸夫</small>
    <button class="startReel">开始放映</button>
    <footer><button class="hold">暂停</button><time>00:00</time><progress max="19" value="0"></progress>
    <button class="leave">${previewOnly?"回到档案室":"查看证书"} ›</button></footer></div>`);
  const v=panel.querySelector("video"), gate=panel.querySelector(".startReel"), hold=panel.querySelector(".hold");
  const leave=()=>previewOnly?closeBox():cert(0);
  panel.querySelector(".leave").onclick=leave;
  let alive=true;
  function pauseLabel(text) { gate.textContent=text; gate.hidden=false; hold.hidden=true; }
  function start() {
    if(v.error) v.load();
    pauseLabel("放映准备中…");
    v.play().catch(()=>{if(alive && !v.error && v.paused) pauseLabel("轻触放映")});
  }
  gate.onclick=start;
  hold.onclick=()=>v.pause();
  v.onclick=()=>v.paused?start():v.pause();
  v.onplaying=()=>{gate.hidden=true; hold.hidden=false};
  v.onwaiting=()=>pauseLabel("缓冲中…");
  v.onpause=()=>{if(!v.ended && !v.error) pauseLabel("继续放映")};
  v.onerror=()=>pauseLabel("加载中断 · 重新放映");
  v.onended=leave;
  v.ontimeupdate=()=>{
    panel.querySelector(".finder progress").value=v.currentTime;
    panel.querySelector(".finder time").textContent="00:"+String(Math.floor(v.currentTime)).padStart(2,"0");
  };
  const hide=()=>{if(document.hidden)v.pause()};
  document.addEventListener("visibilitychange",hide);
  stop=()=>{
    alive=false;
    document.removeEventListener("visibilitychange",hide);
    v.onended=v.ontimeupdate=v.onpause=v.onerror=v.onplaying=v.onwaiting=null;
    v.pause();v.removeAttribute("src");v.load();
  };
  v.src=cfg.videos[0]+"?cut=darkroom3";
  volume();
  if(previewOnly) pauseLabel("开始放映"); else start();
}
function recordAward() {
  if (!won.includes(id)) {
    won.push(id);
    localStorage.setItem("bts1", JSON.stringify(won));
    update();
  }
}
function win(burned = false) {
  recordAward();
  if (id === 0 && burned === true) return cert(0);
  if (id === 0 && cfg.videos[0]) return archivalReel();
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
  const catchScore=k===8?localStorage.getItem("lastCatch"):null;
  const extra=k===2&&localStorage.getItem("midnightScript")
    ? '<button type="button" class="scriptSave" onclick="event.stopPropagation();saveText()">保存剧本</button>'
    : catchScore!==null?'　·　渔获 '+(Number(catchScore)||0)+' 分':'';
  if (last && won.length !== 9 && !gardenPreview) return;
  const [name, title, award, icon, color] = last
    ? ["尹正", "生日特别奖", cfg.finaleAward, "✧", "#7b202b"]
    : roles[k];
  tone(880, 1);
  show(
    '<div style="--ink:' +
      color +
      '" class="paper cert award"><small>尹正宇宙颁奖典礼　 /　' +
      (last ? "特别荣誉奖" : String(k + 1).padStart(2, "0")) +
      '</small><div class="trophy">' +
      emblem(k,true) +
      "</div><h2>" +
      award +
      '</h2><div class="recipient">' +
      (last ? "<small>获奖人</small>　尹正" : name) +
      "</div>" +
      (last ? "十二月三十日　·　生日快乐" : "《" + title + "》" + extra) +
      (last ? "<hr>颁奖人　满不洲里</div>" : "<hr>满不洲里　 ·　 12.30</div>") +
      (last
        ? btn("领取纪念票根","souvenir(true)","primary")+btn(room===4?"回到星空":"奖项册",room===4?"closeBox()":"shelf()")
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
            emblem(k)+ "<b>"+a+"</b><small>"+n+" · "+(won.includes(k)?"已获奖":"待解锁")+"</small>",
            won.includes(k) ? "cert(" + k + ")" : "visit(" + k + ")",
          ),
        )
        .join("") +
      "</div>" +
      (localStorage.getItem("award10") && won.length === 9
        ? btn(cfg.finaleAward+" · 尹正", "cert(9)")
        : "") +
      btn("分享纪念票根","souvenir()","primary")+btn("清除进度", "resetSave()"),
  );
}
async function visit(k) {
  if (locked) return;
  await go(1 + Math.floor(k / 3));
  play(k);
}
const publicCinema="https://luobo0o0o.github.io/yinzheng-universe/";
async function souvenir(fromAward=false){
  show('<div class="souvenir"><img alt="尹正宇宙颁奖典礼纪念票根"><div><input maxlength="20" aria-label="观众昵称" placeholder="观众昵称（选填）" autocomplete="off"><button class="primary">分享票根</button><a download="尹正宇宙-纪念票根.png">保存图片</a><button>复制链接</button></div><p role="status">长按图片也能保存 · 扫码进入午夜电影院</p></div>');
  const box=$(".souvenir"),img=box.querySelector("img"),input=box.querySelector("input"),link=box.querySelector("a"),hint=box.querySelector("p");
  const [send,copy]=box.querySelectorAll("button");
  const qr=new Image();qr.src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZoAAAGaAQAAAAAefbjOAAAC/klEQVR4nO2cTW7jMAxGH8cCslSAHCBHsW8wRxr0ZtZRcoAA1rKADM5Ckqs0q04LO2PTCyN19FAJYfnzkakoX77Cr68zYJBBBhlkkEEG7ROScjlkYJb8bIgihPMsMsS6YNhkewatD/WqqjoBxJPKwCz6dgaIDqBTVVV9hNbbnkHrQ3FxAMxCEJethF4TOgIi4rbbnkHbQeG6eAtmgXh6rk//tzMZ9B2ov4nI4FWLU/Dvi/P44d9k0EtCNRJ4BSIoJAfMDvzdCf6eF7Se4sXPZNAPQEFERM4gQzxpjhX9rd5gzqXGVtszaG0f0TiAcH0XYBYN14SGa6J4kC22Z9BWUBCHDFFEdeoU6B5sIDpMjzgIhJYrVVFCE+U2dQq+qBDNkvHFz2TQ9yEZokPfRLIUIXIGwjVR6lCfqFrVFtszaHUfkdUofOst8rsjnepIl7Uq8xH7h+rffbwkDUMpJhRmp8Qz4CcEQMP5XjPQFz+TQT8EyeBzXaEictIsU/2ZgH6C2vDYbHsGrQOVzHKsxYWOPmUTaDNLn8pqixq7h2oeMUH54L2qjr7UGiWFmCD3vNQsYu8QTZc7ewZNT28s3XCziP1DzQevo1fNsaKfOtXRa35V11mtcQSo1Br9CAIuwTJD1d9cylJ2XhMvKmtvz6DVoWIRQbrUVpq5m5EQPPkZ/fhuna4DQDVq+EQpOHxaIkmXc8z6qihZFjV2DS3VJ1TNUqs+2fQ1ujJXZRaxeyhHDel1dkp0uc5Q4kXLAE10ScPvu4BPVeB88TMZ9B2oUahyXMgRAqh+I7U38xG7hx46XVCFqKkUox/dcFOoDgIt8xE1hVjyyZpKLq1Q8xEHgj6+0wXMD8PX0ZVbf7P5iCNATdQojYwH4RLyaMSyxHzE3qG207Uo1g/5pLbPLGocDiqSVDOi76rRWNQ4BOQ+/Sz4LrcvlHipw/p+gnBVrK+xf+hzHlFV7HbYEuqcpeUR+4eexiDGj7GZ5UsbfTUVyyP2D4n9ZzKDDDLIIIMMMugfob81dGYbP+JwsQAAAABJRU5ErkJggg==";
  send.disabled=true;
  const date=new Date(),day=[date.getFullYear(),date.getMonth()+1,date.getDate()].map(x=>String(x).padStart(2,"0")).join(".");
  const final=fromAward||!!(won.length===9&&localStorage.getItem("award10"));
  const prizes=final?10:won.length;
  const watched=new Set(JSON.parse(localStorage.getItem("watchedRoles")||"[]")).size;
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(publicCinema);hint.textContent="已复制影院入口"}
    catch{hint.textContent=publicCinema;hint.style.userSelect="text"}
  };
  // Fixed SimSun lettering for the final ticket, including devices without the font.
  const finalTitle=new Image();
  if(final)finalTitle.src="data:image/png;base64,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";
  await Promise.all([qr.decode(),final&&finalTitle.decode()]);if(!box.isConnected)return;
  const sheet=document.createElement("canvas");sheet.width=1600;sheet.height=740;
  const c=sheet.getContext("2d"),wine="#681b21",gold="#ffdfa2";
  function label(str,x,y,size,color=wine,width=920){
    c.fillStyle=color;c.textAlign="center";c.font='bold '+size+'px Georgia,"Songti SC",SimSun,serif';c.fillText(str,x,y,width)
  }
  function line(x,y,x2,y2,color=wine,w=2){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  const paper=c.createLinearGradient(0,0,1200,600);
  ["#dcac68","#ffeac0","#fff1d0","#e6bc7d"].forEach((v,i)=>paper.addColorStop(i/3,v));
  function print(){
    c.fillStyle=paper;c.fillRect(0,0,1600,740);
    for(const margin of [27,38]){
      c.lineWidth=margin===27?6:2;
      c.strokeStyle=wine;c.strokeRect(margin,margin,1600-2*margin,740-2*margin);
    }
    for(let i=0;i<40;i++){
      c.fillStyle=wine;c.fillRect(57+i*30,57,17,10);c.fillRect(57+i*30,672,17,10)
    }
    c.setLineDash([10,9]);line(1262,40,1262,700,"#a6673d",3);c.setLineDash([]);
    label("M I D N I G H T     C I N E M A     /     2 0 2 6 . 1 2 . 3 0",643,131,29);
    if(final)c.drawImage(finalTitle,223,158);
    else label("尹正宇宙颁奖典礼",643,257,100);
    line(118,318,451,318);line(835,318,1168,318);
    label(final?"特别放映 · 终章纪念":"特别放映 · 观影纪念",643,329,35);
    label(input.value.trim()||"午夜观众",643,431,60,wine,825);
    line(118,474,1168,474);line(118,591,1168,591);
    label("收集奖项   "+prizes+" / 10",376,548,42);
    line(643,492,643,572);
    label("点亮角色   "+watched,891,548,42);
    label("观影日期   "+day+"      ·      12 排   30 座      ·      满不洲里",643,646,30);
    label("纪 念 票 根",1411,130,39);
    line(1309,169,1513,169);
    label("12 · 30",1411,273,56);label("ADMIT ONE",1411,327,26);
    c.imageSmoothingEnabled=false;c.drawImage(qr,1287,373,246,246);
    label("扫码入场",1411,666,32);
    img.src=link.href=sheet.toDataURL("image/png");
    hint.textContent="长按图片也能保存 · 扫码进入午夜电影院"
  }
  img.onclick=()=>box.classList.toggle("enlarged");
  input.oninput=print;print();send.disabled=false;
  if(!navigator.share)send.textContent="分享指引";
  send.onclick=async()=>{
    try{
      const bytes=Uint8Array.from(atob(img.src.split(",")[1]),x=>x.charCodeAt(0));
      const file=new File([bytes],"尹正宇宙-纪念票根.png",{type:"image/png"});
      if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:"尹正宇宙颁奖典礼"});
      else if(navigator.share){
        hint.textContent="此设备支持分享链接。分享带二维码的票根请保存图片";
        await navigator.share({title:"尹正宇宙颁奖典礼",url:publicCinema})
      }else hint.textContent="保存图片后发给朋友，长按或扫描票根二维码即可入场";
    }catch(e){if(e.name!=="AbortError")hint.textContent="请长按票根保存，或复制链接分享"}
  }
}
function resetSave() {
  if (confirm("清除本机全部九幕的收集进度？")) {
    won = [];
    localStorage.removeItem("bts1");
    localStorage.removeItem("award10");
    localStorage.removeItem("midnightScript");
    localStorage.removeItem("lastCatch");
    localStorage.removeItem("birthday-bake-v1");
    localStorage.removeItem("drinks");
    localStorage.removeItem("bar11");
    localStorage.removeItem("reelSecret");
    localStorage.removeItem("reelPrint");
    localStorage.removeItem("wallRead");localStorage.removeItem("watchedRoles");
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
    set.style.setProperty("--drift", Math.max(-.45, Math.min(.45, (e.clientX / innerWidth - .5) * .9))+"%");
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
  if(room===0||room===2)for (let j = 1; j < (room?46:135); j++) {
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
  if(preview==="souvenir"&&["127.0.0.1","localhost"].includes(location.hostname)){
    await go(0);return souvenir()
  }
  const target = {
    camera: 1, reel: 1,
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
  if(preview==="camera") play(0);
  if(preview==="reel") archivalReel(true);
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
    btn('<span class="roomPrefix">档案室 · </span>目录', "directory()") +
    btn("阳台门 ›", "door()") +
    '</nav><button class="backDesk" hidden>退回桌前</button>';
  document.body.insertBefore(host, dust);
  try {
    let { build } = {build:cinema3D.archive};
    if (room !== 1 || !host.isConnected) return;
    studio = build(host, {
      tone,
      foley,
      play,
      earned: (n) => won.some((i) => roles[i][0] === n),
      paused: () => !panel.hidden,
      coast: () => go(3),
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
async function mountVenue(n) {
  let host = document.createElement("div");
  host.id = "studio";
  host.innerHTML =
    "<output>正在准备场景…</output><nav>" +
    btn("‹ 档案室", "go(1)") +
    btn('<span class="roomPrefix">'+places[n]+' · </span>目录', "directory()") +
    (n === 2
      ? btn("海岸 ›", "go(3)")
      : btn("烟花", "studio.sky()") + btn("戏台幕后 ›", "go(2)")) +
    '</nav><button hidden class="backDesk">退回场景</button><button class="gestures" hidden>手势烟花 · 摄像头</button>';
  document.body.insertBefore(host, dust);
  try {
    let { build } = {build:cinema3D.venues};
    if (room !== n || !host.isConnected) return;
    studio = build(host, {
      n,
      tone,
      foley,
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


function emblem(k,certificate=false){
 const d=[
 'M12 2a10 10 0 1 0 .1 0M12 5a2 2 0 1 0 .1 0M7 10a2 2 0 1 0 .1 0M17 10a2 2 0 1 0 .1 0M12 15a2 2 0 1 0 .1 0M12 22h11',
 'M10 2a8 8 0 1 0 .01 0M16 16l6 6M6 10q0-4 4-4',
 'M3 21l4-12 8-4 4 4-4 8zM3 21l7-7M11 11a1.5 1.5 0 1 0 .1 0M14 4l2-2 6 6-2 2z',
 'M12 6C6-4 2 6 6 9C-4 9 3 19 7 16C4 25 15 23 12 18C19 26 24 16 18 14C27 10 19 2 16 8Q18 1 12 6M12 9a3 3 0 1 0 .1 0',
 'M2 6l6 5 4-8 4 8 6-5-3 11H5zM5 20h14M12 12v2',
 'M2 5h20L12 15zM12 15v6M7 21h10M7 9h10M15 8l5-6',
 'M4 22V4q5-3 9 0t8 0v11q-4 3-8 0t-9 0M4 9q5-3 9 0t8 0M10 3v11M16 6v10',
 'M3 18Q0 3 12 3q10 0 10 12l-2 5H4zM21 10H9l3 5h10M6 16h1',
 'M2 12Q10 1 17 11l5-4v10l-5-4Q10 23 2 12zM7 11h.4M9 7l3-4 3 6',
 'M3 20V10h18v10zM3 14q3 4 6 0 3 4 6 0 3 4 6 0M12 10V7M12 2q-4 5 0 4 3 0 0-4'
 ][k]
 let wheat='<path d="M-4 19Q-31 13-22-14" fill="none"/>'
 for(let i=0;i<8;i++){
   const t=(i+1)/9,u=1-t
   wheat+='<g transform="translate('+(-4*u*u-62*t*u-22*t*t)+' '+(19*u*u+26*t*u-14*t*t)+') rotate('+(-74+i*13)+')" stroke="none"><path d="M0 0Q-4-1-4-6Q0-5 0 0M0 0Q0-5 4-6Q4-1 0 0"/></g>'
 }
 return '<svg aria-hidden="true" viewBox="'+(certificate?'-38 -23 76 46':'-13 -13 26 26')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="currentColor">'+(certificate?wheat+'<g transform="scale(-1 1)">'+wheat+'</g>':'')+'<path transform="translate(-12 -12)" fill="none" stroke-width="1.6" d="'+d+'"/></svg>'
}
