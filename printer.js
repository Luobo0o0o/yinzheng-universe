// Scoped to the two ticket canvases. Noto Serif SC, see ticket-font/OFL.txt.
const ticketFaces=new Map();
function ticketFace(key,src){
  if(!ticketFaces.has(key)){
    const face=new FontFace('TicketSong',src,{weight:'700'});
    document.fonts.add(face);
    ticketFaces.set(key,face.load().catch(()=>{document.fonts.delete(face);ticketFaces.delete(key)}));
  }
  return ticketFaces.get(key);
}
const ticketReady=ticketFace('fixed','url(data:font/woff2;base64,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)');
function ticketNickname(name){
  const pending=new Set();
  for(const ch of name){
    const code=ch.codePointAt(0);
    if(!((code>=0x3400&&code<=0x9fff)||(code>=0x20000&&code<=0x323af)))continue;
    if('尹正宇宙颁奖典礼电影本身就是一场梦仅限人入十二月三日午夜零点请保留票根排座特别放映终章纪念观众收集项亮角色期满不洲里扫码生日快乐'.includes(ch))continue;
    const key=Math.floor(code/512);
    pending.add(ticketFace(key,'url(ticket-font/'+key+'.woff2)'));
  }
  return Promise.all(pending);
}
function printTicket(back=false){
  const ticketArt = document.createElement("canvas");
  ticketArt.width = 1000;
  ticketArt.height = 466;
  const ink = ticketArt.getContext("2d");
  let tan = ink.createLinearGradient(0, 0, 1000, 260);
  tan.addColorStop(0, "#dfb370");
  tan.addColorStop(0.5, "#fff0c9");
  tan.addColorStop(1, "#dcb274");
  ink.fillStyle = tan;
  ink.fillRect(0, 0, 1000, 466);
  ink.fillStyle = ink.strokeStyle = "#652519";
  ink.textAlign = "center";
  for (let m of [23, 33]) {
    ink.lineWidth = m === 23 ? 5 : 2;
    ink.strokeRect(m, m, 1000 - 2 * m, 466 - 2 * m);
  }
  ink.setLineDash([10, 7]);
  ink.beginPath();
  ink.moveTo(808, 0);
  ink.lineTo(808, 466);
  ink.stroke();
  ink.setLineDash([]);
  ink.lineWidth=1.25;
  function printLine(txt,x,y){ink.fillText(txt,x,y);ink.strokeText(txt,x,y)}
  ink.font = "bold 34px Georgia";
  printLine(back?"✧     M I D N I G H T     ✧":"✧     A D M I T   O N E     ✧", 422, 105);
  ink.font = "71px TicketSong,SimSun,Songti SC,serif";
  printLine(back?"电影本身就是一场梦":"尹正宇宙颁奖典礼", 422, 229);
  ink.font = "40px TicketSong,SimSun,Songti SC,serif";
  printLine(back?"仅限一人入梦":"十二月三十日　午夜零点", 422, 314);
  ink.font = "30px Georgia,TicketSong,SimSun,Songti SC,serif";
  printLine(back?"请保留票根":"12 排　 30 座", 422, 391);
  ink.translate(875, 233);
  ink.rotate(Math.PI / 2);
  ink.font = "bold 46px Georgia";
  ink.fillText("№ 1230   ✧", 0, 0);
  return ticketArt;
}
function dispense() {
  show(`<div class="dispenser">
 <div class="brass"><div class="plaque">午夜电影院<small>BOX OFFICE　·　№ 12</small></div>
 <div class="rollers"></div></div>
 <button class="fresh" aria-label="领取电影票" disabled><canvas width="1080" height="640"></canvas></button>
 <p role="status">正在出票…</p></div>`);
  const paper = document.querySelector(".fresh"),
    tip = document.querySelector(".dispenser p");
  const ticketArt=printTicket(),out=paper.firstElementChild.getContext("2d");
  const start = performance.now(),
    quick = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let frame,
    clicks = 0;
  function print(t) {
    if (!paper.isConnected) return;
    const age = quick ? 4 : (t - start) / 1000,
      progress = Math.min(1, Math.max(0, (age - 0.16) / 1.24)),
      length = Math.round(466 * (progress * progress * (3 - 2 * progress)));
    if (length > clicks * 80) {
      tone(156 + clicks * 12, 0.048);
      clicks++;
    }
    out.clearRect(0, 0, 1080, 640);
    let y = 0,
      depth = 0;
    for (let row = 0; row < length; row++) {
      const s = row / 466,
        swing =
          Math.sin(10 * (age - 1.25)) * Math.exp(-3 * Math.max(0, age - 1.25));
      const angle =
        0.21 +
        1.27 * (1 - Math.exp(-6 * s)) +
        0.2 * s * s * s +
        0.31 * s * s * swing;
      depth += Math.cos(angle);
      const scale = 1 + depth * 0.00047,
        h = scale * Math.sin(angle),
        w = 1000 * scale;
      const left = (1080 - w) * 0.5;
      out.drawImage(
        ticketArt,
        0,
        466 - length + row,
        1000,
        1,
        left,
        y,
        w,
        h + 1,
      );
      out.fillStyle =
        "rgba(39,12,5," + (0.74 * Math.exp(-s * 17) + 0.11 * s * s) + ")";
      out.fillRect(left, y, w, h + 0.45);
      y += h;
    }
    if (progress === 1 && paper.disabled) {
      tone(618, 0.09);
      tip.textContent = "轻触票面，或向下抽出电影票";
      paper.disabled = false;
    }
    if (age < 3) frame = requestAnimationFrame(print);
  }
  frame = requestAnimationFrame(print);
  stop = () => cancelAnimationFrame(frame);
  function collect() {
    if (paper.disabled || !paper.isConnected) return;
    paper.disabled = true;
    tip.textContent = "";
    const lift = paper.animate(
      [
        { transform: paper.style.transform || "none" },
        { transform: "translateY(58px) rotate(-3deg) scale(1.08)", opacity: 0 },
      ],
      { duration: 270, fill: "forwards" },
    );
    lift.onfinish = () => {
      if (paper.isConnected) ticket();
    };
  }
  paper.onclick = collect;
  drag(
    paper,
    (_, y) =>
      (paper.style.transform =
        "translateY(" + Math.min(62, Math.max(0, y)) + "px)"),
    (_, y) => {
      if (y > 22) collect();
      else paper.style.transform = "";
    },
  );
}
