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
  ink.font = "bold 71px SimSun,serif";
  printLine(back?"电影本身就是一场梦":"尹正宇宙颁奖典礼", 422, 229);
  ink.font = "40px SimSun,serif";
  printLine(back?"仅限一人入梦":"十二月三十日　午夜零点", 422, 314);
  ink.font = "30px Georgia,serif";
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
