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
  await Promise.all([qr.decode(),ticketReady]);if(!box.isConnected)return;
  const sheet=document.createElement("canvas");sheet.width=1600;sheet.height=740;
  const c=sheet.getContext("2d"),wine="#681b21",gold="#ffdfa2";
  function label(str,x,y,size,color=wine,width=920){
    c.fillStyle=color;c.textAlign="center";c.font='bold '+size+'px Georgia,TicketSong,"Songti SC",SimSun,serif';c.fillText(str,x,y,width)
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
    label("尹正宇宙颁奖典礼",643,257,100);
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
  let pendingName=null;
  link.onclick=async event=>{
    if(!pendingName)return;
    event.preventDefault();
    await pendingName;
    if(box.isConnected&&!pendingName)link.click();
  };
  input.oninput=()=>{
    const name=input.value;
    print();
    pendingName=ticketNickname(name).then(()=>{
      if(box.isConnected&&input.value===name){print();pendingName=null;}
    });
  };
  print();send.disabled=false;
  if(!navigator.share)send.textContent="分享指引";
  send.onclick=async()=>{
    try{
      await pendingName;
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
