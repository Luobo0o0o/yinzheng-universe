function handPose(p) {
  const d = (a, b) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y);
  let fingers = [8, 12, 16, 20].map((i) => d(i, 0) > d(i - 2, 0) * 1.14);
  if (fingers[0] && !fingers.slice(1).some(Boolean)) return "point";
  if (fingers.every(Boolean)) return "open";
  if (fingers.every((v) => !v)) return "fist";
  if (fingers[0] && fingers[1] && !fingers[2] && !fingers[3]) return "v";
  return "";
}
let endHands = () => {};
async function handShow(burst, retried = false) {
  if ($("#gesture")) {
    endHands();
    return;
  }
  const badge = document.createElement("div");
  badge.id = "gesture";
  let timer;
  let stage = "申请权限",
    errors = 0;
  const overlay = document.createElement("canvas"),
    ctx = overlay.getContext("2d");
  overlay.style.cssText =
    "position:fixed;bottom:calc(80px + env(safe-area-inset-bottom));right:14px;width:min(25vw,155px);height:auto;border:1px solid #dfbe7677;background:#080e1b99;border-radius:12px;pointer-events:none;z-index:8";
  main.append(overlay, badge);
  badge.onclick = () => endHands();
  const video = document.createElement("video");
  video.playsInline = true;
  video.muted = true;
  let pairFrames = 0,
    lastFist = -Infinity,
    released = -Infinity,
    since = 0,
    prior = null,
    model,
    stream,
    last = 0,
    raf,
    active = true,
    armed = false,
    prev = "",
    repeats = 0,
    lastShot = 0;
  function release() {
    clearTimeout(timer);
    active = false;
    overlay.remove();
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
    model?.close();
    model = null;
  }
  endHands = () => {
    release();
    badge.remove();
  };
  function fail(err) {
    if (
      !retried &&
      (err.name === "NotReadableError" ||
        err.message === "视频流中断" ||
        err.name === "AbortError")
    ) {
      release();
      badge.textContent = "视频流中断 · 正在重新连接";
      setTimeout(() => {
        if (badge.isConnected) {
          badge.remove();
          handShow(burst, true);
        }
      }, 650);
      return;
    }
    console.error(stage, err);
    release();
    let reason = /dynamically imported module|module script/i.test(err.message) ? "识别脚本未加载，请检查站点连接及脚本格式" :
      {
        NotAllowedError: "浏览器或系统未允许摄像头",
        NotFoundError: "没有检测到摄像头",
        NotReadableError: "摄像头无法读取，可能被占用",
        OverconstrainedError: "摄像头不支持当前参数",
      }[err.name] || err.message;
    badge.textContent = stage + "失败 · " + reason + " · 点此重试";
    badge.onclick = () => {
      badge.remove();
      handShow(burst);
    };
  }
  try {
    badge.textContent = "手势识别仅在本机进行　·　等待摄像头权限";
    if (!isSecureContext || !navigator.mediaDevices?.getUserMedia)
      throw Error("请使用 HTTPS 或本机 127.0.0.1 打开");
    timer = setTimeout(() => {
      if (!active) return;
      badge.textContent =
        "尚未取得视频 · 请检查地址栏权限和系统摄像头设置 · 点此重试";
      badge.onclick = () => {
        endHands();
        handShow(burst);
      };
    }, 12000);
    stream = await navigator.mediaDevices.getUserMedia({
      video: retried ? true : { width: 480, height: 360, facingMode: "user" },
      audio: false,
    });
    if (!active) return release();
    clearTimeout(timer);
    badge.onclick = () => endHands();
    stage = "读取视频";
    timer = setTimeout(() => {
      if (active) fail(Error("视频启动超时"));
    }, 12000);
    video.srcObject = stream;
    stream.getVideoTracks()[0].onended = () => {
      if (active) fail(Error("视频流中断"));
    };
    await video.play();
    clearTimeout(timer);
    if (!active) return;
    stage="下载手势资源"
    badge.textContent="正在准备手势 · 轻触取消"
    const {HandLandmarker,files,binary,weights}=await prepareGesture(msg=>{if(active)badge.textContent=msg})
    if(!active)return
    timer=setTimeout(()=>{if(active)fail(Error("模型启动超时"))},30000)
    stage = "启动手势识别";
    badge.textContent = "正在启动手势识别 · 轻触取消";
    const wasmURL = URL.createObjectURL(
      binary.slice(0, binary.size, "application/wasm"),
    );
    files.wasmBinaryPath = wasmURL;
    const modelAssetBuffer = new Uint8Array(await weights.arrayBuffer());
    const init = async (delegate) =>
      HandLandmarker.createFromOptions(files, {
        baseOptions: { delegate, modelAssetBuffer: modelAssetBuffer.slice() },
        runningMode: "VIDEO",
        numHands: 2,
      });
    if (!active) return release();
    try {
      model = await init("GPU");
    } catch (e) {
      if (!active) return;
      model = await init("CPU");
    } finally {
      URL.revokeObjectURL(wasmURL);
    }
    clearTimeout(timer);
    badge.textContent = "手势已就绪 · 请把手放入镜头";
    if (!active) return release();
    stage = "识别手势";
    function scan(t) {
      if (!active) return;
      raf = requestAnimationFrame(scan);
      if (t - last < 50 || video.readyState < 2) return;
      last = t;
      try {
        let hands = model.detectForVideo(video, t).landmarks,
          p = hands[0];
        overlay.width = 300;
        overlay.height = 225;
        ctx.strokeStyle = "#ffdf98";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#ff9753";
        ctx.shadowBlur = 6;
        for (let h of hands)
          for (let chain of [
            [0, 1, 2, 3, 4],
            [0, 5, 6, 7, 8],
            [5, 9, 10, 11, 12],
            [9, 13, 14, 15, 16],
            [13, 17, 18, 19, 20],
            [17, 0],
          ]) {
            ctx.beginPath();
            for (let i of chain)
              ctx.lineTo((1 - h[i].x) * overlay.width, h[i].y * overlay.height);
            ctx.stroke();
          }
        errors = 0;
        if (t - lastFist > 1450) armed = false;
        if (!p) {
          pairFrames = 0;
          badge.textContent = "请把手举到镜头前　·　轻触此处关闭";
          if (armed) badge.textContent = "蓄力保留中 · 请张掌";
          prior = null;
          prev = "";
          repeats = 0;
          return;
        }
        let pose = handPose(p);
        repeats = pose === prev ? repeats + 1 : 0;
        prev = pose;
        let x = 1 - p[9].x,
          y = p[9].y * 0.65;
        pairFrames = hands.length === 2 && !armed ? pairFrames + 1 : 0;
        if (pairFrames >= 3) {
          let q = hands[1][9];
          burst(
            (x + 1 - q.x) / 2,
            0.4,
            "tilt",
            Math.atan2(p[9].y - q.y, x - 1 + q.x),
          );
          armed = false;
          badge.textContent = "双手倾斜 · 转动星河";
          return;
        }
        if (!armed && pose === "point" && repeats >= 1) {
          burst(1 - p[8].x, p[8].y * 0.65, "wand", 0.07);
          armed = false;
        }
        if (pose === "fist" && repeats >= 1 && !pairFrames) {
          if (!armed) since = t;
          armed = true;
          lastFist = t;
          burst(x, y, "charge", Math.min(1, (t - since) / 1400));
        } else if (pose === "open" && armed) {
          released = t;
          burst(x, y, false, 1 + Math.min(0.7, (t - since) / 1800));
          armed = false;
          lastShot = t;
        } else if (pose === "v" && repeats === 2) {
          burst(x, y, "cake");
          armed = false;
          lastShot = t;
        } else if (
          !armed &&
          prior &&
          t - prior.t < 180 &&
          Math.abs(x - prior.x) > 0.085 &&
          t - lastShot > 500
        ) {
          burst(x, y, "meteor", Math.sign(x - prior.x));
          lastShot = t;
        }
        prior = { x, t };
        badge.textContent =
          !armed && t - released < 850
            ? "已发射 ✦"
            : armed
              ? "张掌释放 · " +
                Math.min(100, Math.round((t - since) / 14)) +
                "%"
              : "食指仙女棒 · 握拳蓄力 · V 蛋糕 · 挥手流星 · 双手星河 · 点此关闭";
      } catch (err) {
        if (++errors >= 5) fail(err);
        else console.warn(err);
      }
    }
    badge.onclick = () => endHands();
    raf = requestAnimationFrame(scan);
  } catch (err) {
    if (active) fail(err);
  }
}


const handParts=new Map(),handListeners=new Set()
let loadingHands,handStatus=''
async function prepareGesture(report){
 if(report){handListeners.add(report);if(handStatus)report(handStatus)}
 try{
  loadingHands ||= fetchGesture().catch(e=>{loadingHands=null;throw e})
  const result=await loadingHands
  return {...result,files:{...result.files}}
 }finally{handListeners.delete(report)}
}
async function fetchGesture(){
 try { return await loadGestureAssets(false) }
 catch (e) {
   handParts.clear()
   if(!window.DecompressionStream || ["127.0.0.1","localhost"].includes(location.hostname)) throw e
   handListeners.forEach(fn=>fn("正在重试手势资源 · 轻触取消"))
   return loadGestureAssets(true)
 }
}
async function loadGestureAssets(raw){
 const {FilesetResolver,HandLandmarker}=await import('./art/vision.js')
 const files=await FilesetResolver.forVisionTasks('art/wasm')
 const kind=files.wasmBinaryPath.includes('nosimd')?'basic':'simd'
 const packed=!raw && !!window.DecompressionStream && !["127.0.0.1","localhost"].includes(location.hostname)
 const groups=packed?[[kind,kind==='basic'?2941141:2945420],['hand',5882509]]:[[files.wasmBinaryPath,0],['art/hand.task',0]]
 const queue=[],sizes=new Map(),total=groups[0][1]+groups[1][1]
 function progress(){
 const pct=total?Math.floor(100*[...sizes.values()].reduce((a,b)=>a+b,0)/total):0
 handStatus='准备手势 '+(total?pct+'%':'')+' · 轻触取消'
 handListeners.forEach(fn=>fn(handStatus))
 }
 const lists=groups.map(([key,size])=>{
 const list=[]
 for(let i=0;i===0||i*393216<size;i++){
 const url=packed?'gesture-v1/'+key+i+'.bin':key
 list.push(url)
 if(handParts.has(url))sizes.set(url,handParts.get(url).size)
 else queue.push([url,Math.min(393216,size-i*393216)])
 }
 return list
 })
 progress()
 async function worker(){
 while(queue.length){
 const [url,len]=queue.shift()
 for(let attempt=0;attempt<3;attempt++){
 let ctrl=new AbortController(),timer
 function reset(){clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),24000)}
 try{
 reset()
 const r=await fetch(url,{cache:attempt?'reload':'force-cache',signal:ctrl.signal,priority:handListeners.size?'high':'low'})
 if(!r.ok)throw Error('HTTP '+r.status)
 let parts=[],n=0
 if(r.body?.getReader){
 const reader=r.body.getReader()
 while(true){
 let {done,value}=await reader.read()
 if(done)break
 reset();parts.push(value);n+=value.length;sizes.set(url,n);progress()
 }
 }else parts.push(await r.blob())
 const b=new Blob(parts)
 if(!b.size||len&&b.size!==len)throw Error('分段不完整')
 handParts.set(url,b);sizes.set(url,b.size);progress();break
 }catch(e){if(attempt===2){queue.length=0;throw e}}finally{clearTimeout(timer)}
 }
 }
 }
 const states=await Promise.allSettled([worker(),worker(),worker()])
 for(const s of states)if(s.status==='rejected')throw s.reason
 const [binary,weights]=await Promise.all(lists.map(list=>{
 const b=new Blob(list.map(url=>handParts.get(url)))
 return packed?unzip(b):b
 }))
 handParts.clear()
 return {binary,weights,files,HandLandmarker}
}
