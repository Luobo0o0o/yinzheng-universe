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
  let timer,stopWorker,watchFrame;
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
  video.setAttribute("playsinline","");
  video.setAttribute("webkit-playsinline","");
  video.autoplay=true;
  video.style.cssText="position:fixed;left:0;top:0;width:1px;height:1px;opacity:.001;pointer-events:none";
  main.append(video);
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
    clearTimeout(watchFrame);stopWorker?.();stopWorker=null;
    overlay.remove();
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;video.remove();
    try{model?.close()}catch{}
    model = null;
  }
  endHands = () => {
    release();
    badge.remove();
  };
  function fail(err) {
    if(!active)return;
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
    badge.textContent="正在打开镜头 · 轻触取消";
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
    const assets=await prepareGesture(msg=>{if(active)badge.textContent=msg})
    if(!active)return
    const mobile=matchMedia("(pointer:coarse)").matches||/MicroMessenger|iPhone|iPad|Android/.test(navigator.userAgent);
    stage="启动手势识别";
    const {HandLandmarker,files,weights}=assets;
    const init=async delegate=>HandLandmarker.createFromOptions({...files},{
      baseOptions:{delegate,modelAssetBuffer:new Uint8Array(await weights.arrayBuffer())},
      runningMode:"VIDEO",numHands:2
    });
    let background=false;
    if(mobile&&!retried&&window.Worker&&window.OffscreenCanvas&&window.createImageBitmap){
      badge.textContent="正在启动手势识别 · 轻触取消";
      try{
        model=await gestureThread(assets,stop=>stopWorker=stop);
        background=true;
      }catch{
        if(!active)return;
        badge.textContent="正在切换手势兼容模式 · 轻触取消";
      }
    }
    if(!active)return release();
    if(!model){
      badge.textContent=mobile?"正在启动手势兼容模式 · 轻触取消":"正在启动手势识别 · 轻触取消";
      timer=setTimeout(()=>{if(active)fail(Error("启动超时，可先轻触夜空放烟花"))},14000);
      try{model=await init(mobile?"CPU":"GPU")}
      catch(err){
        if(!active)return;
        if(mobile)throw err;
        model=await init("CPU");
      }
      clearTimeout(timer);
    }
    if(!active)return release();
    stage="识别手势";
    badge.textContent="手势已就绪 · 请把手放入镜头";
    let busy=false;
    overlay.width=300;overlay.height=225;
    function monitor(){
      clearTimeout(watchFrame);
      watchFrame=setTimeout(()=>{if(active&&!document.hidden)fail(Error("视频流中断"))},6500);
    }
    monitor();
    async function scan(t) {
      if (!active) return;
      raf = requestAnimationFrame(scan);
      if (busy||t-last<(mobile?78:50)||video.readyState<2||document.hidden)return;
      last=t;
      busy=true;
      try{
        let hands=background?await model.read(video,t):model.detectForVideo(video,t).landmarks;
        if(!active)return;
        monitor();
        let p=hands[0];
        ctx.clearRect(0,0,300,225);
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
        if(active&&background){fail(Error("视频流中断"));return}
        if (active && ++errors >= 5) fail(err);
        else console.warn(err);
      }finally{busy=false}
    }
    badge.onclick = () => endHands();
    raf = requestAnimationFrame(scan);
  } catch (err) {
    if (active) fail(err);
  }
}


// A worker keeps model compilation and per-frame CPU inference off the scene thread.
function gestureThread({moduleURL,files,weights},onStop){
  function run(){
    let detector;
    self.onmessage=async({data})=>{
      try{
        if(data.files){
          const {HandLandmarker}=await import(data.moduleURL);
          detector=await HandLandmarker.createFromOptions(data.files,{
            baseOptions:{delegate:"CPU",modelAssetBuffer:new Uint8Array(await data.weights.arrayBuffer())},
            runningMode:"VIDEO",numHands:2
          });
          self.postMessage({ready:true});
        }else{
          self.postMessage({hands:detector.detectForVideo(data.frame,data.t).landmarks});
        }
      }catch(err){self.postMessage({error:String(err)})}
      finally{data.frame?.close()}
    }
  }
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(new Blob(["("+run.toString()+")()"],{type:"text/javascript"}));
    const thread=new Worker(url);
    let pending,closed=false;
    const timeout=setTimeout(stop,8000);
    function stop(){
      if(closed)return;
      closed=true;clearTimeout(timeout);thread.terminate();URL.revokeObjectURL(url);
      const err=Error("手势线程已停止");pending?.reject(err);reject(err);
    }
    onStop(stop);
    thread.onerror=e=>{e.preventDefault();stop()};
    thread.onmessage=({data})=>{
      if(data.ready){
        clearTimeout(timeout);
        resolve({close:stop,async read(video,t){
          const frame=await createImageBitmap(video);
          if(closed){frame.close();throw Error("视频流中断")}
          return new Promise((resolve,reject)=>{
            pending={resolve,reject};thread.postMessage({frame,t},[frame]);
          });
        }});
      }else if(data.error)stop();
      else {pending?.resolve(data.hands);pending=null}
    };
    thread.postMessage({moduleURL,files,weights});
  })
}
const handListeners=new Set();
let loadingHands,handStatus="";
async function prepareGesture(report){
  if(report){handListeners.add(report);if(handStatus)report(handStatus)}
  try{
    loadingHands ||= fetchGesture().catch(e=>{loadingHands=null;handStatus="";throw e});
    return await loadingHands;
  }finally{handListeners.delete(report)}
}
async function fetchGesture(){
  const remote=location.hostname==="luobo0o0o.github.io";
  const cdn="https://yz-post-1230.pages.dev/vision-v1/";
  const sizes=new Map();
  function report(text){
    handStatus=text+" · 轻触取消";
    handListeners.forEach(fn=>fn(handStatus));
  }
  async function download(path,onBytes,ms){
    const ctrl=new AbortController();
    let timer,idle,rearm;
    const deadline=new Promise((_,reject)=>{
      const abort=()=>{reject(Error("资源超时"));ctrl.abort()};
      rearm=()=>{clearTimeout(idle);idle=setTimeout(abort,10000)};
      timer=setTimeout(abort,ms);
      rearm();
    });
    async function load(){
      const r=await fetch(path,{signal:ctrl.signal,cache:"force-cache"});
      if(!r.ok)throw Error("HTTP "+r.status);
      if(!r.body?.getReader)return r.blob();
      let reader=r.body.getReader(),parts=[],size=0;
      for(;;){
        const {value,done}=await reader.read();
        if(done)break;
        rearm();parts.push(value);size+=value.length;onBytes?.(size);
      }
      return new Blob(parts);
    }
    try{return await Promise.race([load(),deadline])}finally{clearTimeout(timer);clearTimeout(idle)}
  }
  async function resource(name,local,compressedSize=0){
    const show=n=>{
      if(!compressedSize)return;
      sizes.set(name,Math.min(n,compressedSize));
      const pct=Math.min(99,Math.floor([...sizes.values()].reduce((a,b)=>a+b,0)/8827929*100));
      report("准备手势 "+pct+"%");
    };
    if(remote&&(!compressedSize||window.DecompressionStream)){
      try{
        const data=await download(cdn+name,show,compressedSize?55000:15000);
        if(compressedSize&&data.size!==compressedSize)throw Error("资源不完整");
        return compressedSize?await unzip(data):data;
      }catch{report("正在切换资源线路")}
    }
    const raw=await download(local,null,compressedSize?55000:15000);
    show(compressedSize);return raw;
  }
  report("加载识别脚本");
  const moduleBlob=await resource("vision.js","art/vision.js");
  const moduleURL=URL.createObjectURL(moduleBlob.slice(0,moduleBlob.size,"text/javascript"));
  try{
    const {FilesetResolver,HandLandmarker}=await import(moduleURL);
    const files=await FilesetResolver.forVisionTasks("art/wasm");
    const basic=files.wasmBinaryPath.includes("nosimd");
    const [binary,weights,loader]=await Promise.all([
      resource(basic?"basic.bin":"simd.bin",files.wasmBinaryPath,basic?2941141:2945420),
      resource("hand.bin","art/hand.task",5882509),
      resource(files.wasmLoaderPath.split("/").pop(),files.wasmLoaderPath)
    ]);
    files.wasmBinaryPath=URL.createObjectURL(binary.slice(0,binary.size,"application/wasm"));
    files.wasmLoaderPath=URL.createObjectURL(loader.slice(0,loader.size,"text/javascript"));
    handStatus="";
    return {HandLandmarker,files,weights,moduleURL};
  }catch(e){URL.revokeObjectURL(moduleURL);throw e}
}
