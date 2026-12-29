function stationery(content) {
  show(
    '<div class="stationery"><small>12 / 30　 ·　 草 原 邮 局</small>' +
      content +
      "</div>",
  );
  return document.querySelector(".stationery");
}
const letterEndpoint = location.hostname==="luobo0o0o.github.io" ? "https://yinzheng-cinema-mail.cinema-mail.workers.dev/api/letters" : "/api/letters";
const cloudPost=letterEndpoint.startsWith("https:");
const mailRoutes=cloudPost?["https://yz-post-1230.pages.dev/api/letters",letterEndpoint]:[letterEndpoint];
let preferredPost=mailRoutes[0],mailDraft=null;
try{mailDraft=JSON.parse(sessionStorage.getItem("letter-draft-v1"))}catch{}
function keepDraft(value){
  mailDraft=value;
  try{
    if(value)sessionStorage.setItem("letter-draft-v1",JSON.stringify(value));
    else sessionStorage.removeItem("letter-draft-v1");
  }catch{try{sessionStorage.removeItem("letter-draft-v1")}catch{}}
}
function newReceipt(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
}
async function mailRequest(url,options,ms){
  const controller=new AbortController();
  let timer;
  const deadline=new Promise((_,reject)=>{
    timer=setTimeout(()=>{reject(Error("timeout"));controller.abort()},ms);
  });
  async function send(){
    const res=await fetch(url,{...options,cache:"no-store",signal:controller.signal});
    if(res.status===429)throw Error("limit");
    if(res.status===413)throw Error("large");
    if(!res.ok)throw Error("network");
    const result=await res.json();
    if(options.method==="POST"&&!url.endsWith("/random")&&(res.status!==201||result!==true))throw Error("network");
    return result;
  }
  try{return await Promise.race([deadline,send()])}
  finally{clearTimeout(timer)}
}
function warmMailbox(){
  if(!cloudPost||!Promise.any)return;
  Promise.any(mailRoutes.map(async base=>{
    const ok=await mailRequest(base+"/ping",{},3500);
    if(!ok?.ready)throw Error();
    return base;
  })).then(base=>preferredPost=base).catch(()=>{});
}
async function deliver(letter,progress){
  const routes=[preferredPost,...mailRoutes.filter(u=>u!==preferredPost)];
  for(let i=0;i<routes.length;i++){
    try{
      if(i)progress();
      const result=await mailRequest(routes[i]+(letter?"":"/random"),letter?{
        method:"POST",headers:{"Content-Type":cloudPost?"text/plain;charset=UTF-8":"application/json"},
        body:JSON.stringify(letter)
      }:unreadRequest(),letter?.photo?14000:letter?5500:7500);
      preferredPost=routes[i];
      return result;
    }catch(e){
      if(i===routes.length-1||["limit","large"].includes(e.message))throw e;
    }
  }
}
function writePost() {
  warmMailbox();
  const paper = stationery(`<form><h2>给尹正的一封信</h2>
 <textarea maxlength="3000" placeholder="在这里写下想说的话，或附上一张手写信照片…" aria-label="正文"></textarea>
 <div class="attach"><label>＋ 添加手写信<input type="file" accept="image/jpeg,image/png,image/webp" hidden></label><button type="button" hidden>移除照片</button>
 <input name="signed" placeholder="你的署名" maxlength="32" required aria-label="署名"></div>
 <img hidden alt="手写信预览">
 <label class="share"><input type="checkbox"> 公开这封信，允许其他访客随机抽到</label>
 <p class="notice">未发送的草稿暂存在当前标签页。默认仅存档，网站管理者可查看。公开时，署名、正文和照片都会展示，请留意照片中的个人信息。</p>
 <p role="status"></p><button class="primary">封存这封信</button></form>`);
  const form = paper.querySelector("form"),
    file = form.querySelector("[type=file]"),
    preview = form.querySelector("img"),
    remove = form.querySelector("button"),
    share = form.querySelector("[type=checkbox]"),
    send = form.querySelector(".primary"),
    status = form.querySelector("[role=status]");
  const message=form.querySelector("textarea");
  let requestId=mailDraft?.requestId||newReceipt();
  if(mailDraft){
    message.value=mailDraft.body;
    form.elements.signed.value=mailDraft.signed;
    share.checked=mailDraft.shared;
    if(mailDraft.photo){
      preview.src="data:image/jpeg;base64,"+mailDraft.photo;
      preview.hidden=remove.hidden=false;
    }
    send.textContent=share.checked?"投递至公开信箱":"封存这封信";
    status.textContent="已恢复本页草稿，请确认是否公开。";
  }
  function remember(){
    keepDraft({body:message.value,signed:form.elements.signed.value,shared:share.checked,photo:preview.hidden?null:preview.src.split(",")[1],requestId});
  }
  form.oninput=e=>{
    if(e.target===file)return;
    requestId=newReceipt();remember();
  };
  share.onchange = () =>
    (send.textContent = share.checked ? "投递至公开信箱" : "封存这封信");
  remove.onclick = () => {
    preview.hidden = remove.hidden = true;
    preview.removeAttribute("src");
    file.value = "";requestId=newReceipt();remember();
  };
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    send.disabled = file.disabled = true;
    status.textContent = "正在整理照片…";
    try {
      if (f.size > 25000000) throw Error();
      const bitmap = await createImageBitmap(f),
        scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
      let canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      let ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      preview.src = canvas.toDataURL("image/jpeg", 0.89);
      preview.hidden = remove.hidden = false;requestId=newReceipt();remember();
      status.textContent = "";
    } catch {
      remove.onclick();
      status.textContent = "请换一张 25 MB 以内的 JPG、PNG 或 WebP 照片。";
    } finally {
      send.disabled = file.disabled = false;
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    let signed = form.elements.signed.value.trim(),
      body = form.querySelector("textarea").value.trim(),
      photo = preview.hidden ? null : preview.src.split(",")[1],
      shared = share.checked;
    if (!signed || (!body && !photo)) {
      status.textContent = "请写下署名，并填写正文或添加照片。";
      return;
    }
    if(send.disabled)return;
    remember();
    const controls = [...form.elements];
    controls.forEach((el) => (el.disabled = true));
    status.textContent = "正在投递，等待信箱回执…";
    send.textContent="投递中…";
    paper.scrollTop=paper.scrollHeight;
    try {
      await deliver({signed,body,photo,shared,requestId},()=>{
        status.textContent="正在换一条线路投递，已保留草稿…";
        send.textContent="正在重连…";
      });
      if(mailDraft?.requestId===requestId)keepDraft(null);
      if (paper.isConnected)
        stationery(
          "<h2>信已投递</h2><p>" +
            (shared
              ? "这封信已放入公开信箱。"
              : "已私密存档，其他访客无法抽到这封信。") +
            "</p>" +
            btn("回到花园", "closeBox()"),
        );
    } catch (error) {
      status.textContent = error.message==="limit"?"投递较频繁，请稍等一分钟再试。":error.message==="large"?"照片过大，请换一张较小的照片。":"未收到回执，草稿还在。请切换 Wi-Fi 或流量再试，原信重试不会重复入库。";
      send.textContent="重新投递";
      paper.scrollTop=paper.scrollHeight;
      controls.forEach((el) => (el.disabled = false));
    }
  };
}
async function returnLetter(next){
  const motion=mailboxMotion;
  if(!motion?.reading)return;
  clean();
  if(!await motion.putAway())return;
  resumeEnd();
  if(next)next()
}
const readLetters=new Set();
const readKey="prairie-mail-read-v1";
function seenLetters(){
  try{
    const ids=JSON.parse(localStorage.getItem(readKey));
    if(Array.isArray(ids))for(const id of ids)if(Number.isSafeInteger(id))readLetters.add(id);
  }catch{}
  return [...readLetters];
}
function recordLetter(id){
  readLetters.add(id);
  try{localStorage.setItem(readKey,JSON.stringify(seenLetters()))}catch{}
}
function unreadRequest(){
  return {method:"POST",headers:{"Content-Type":location.hostname==="luobo0o0o.github.io"?"text/plain;charset=UTF-8":"application/json"},
    body:JSON.stringify({seen:seenLetters()})};
}
async function drawPost() {
  if(mailboxMotion?.moving)return;

  const paper = stationery("<h2>正在抽信…</h2>");
  try {
    const letter=await deliver(null,()=>{paper.querySelector("h2").textContent="正在换一条线路抽信…"});
    if (!paper.isConnected) return;
    if(letter?.exhausted){
      stationery("<h2>公开信已全部读完</h2><p>等有新信了，再来看看吧。</p>"+btn("我也写一封","writePost()"));
      return;
    }
    if(letter&&!Number.isSafeInteger(letter.id))throw Error("invalid letter");
    if (!letter) {
      stationery(
        "<h2>信箱里还没有公开信</h2>" + btn("写第一封信", "writePost()"),
      );
      return;
    }
    if(mailboxMotion){
      clean();
      if(!await mailboxMotion.open())return
    }
    const page = stationery(
      '<h2>致　尹正</h2><div class="words"></div><img hidden alt="手写信，轻触放大"><p class="signature"></p>' +
        btn("再抽一封", "mailboxMotion?returnLetter(drawPost):drawPost()") +
        btn("我也写一封", "mailboxMotion?returnLetter(writePost):writePost()"),
    );
    page.querySelector(".words").textContent = letter.body;
    page.querySelector(".signature").textContent = letter.signed;
    if (letter.photo) {
      const img = page.querySelector("img");
      img.src = "data:image/jpeg;base64," + letter.photo;
      img.hidden = false;
      img.onclick = () => img.classList.toggle("large");
    }
    if(page.isConnected)recordLetter(letter.id);
  } catch {
    if (paper.isConnected)
      stationery("<h2>暂时无法打开信箱</h2>" + btn("重试", "drawPost()"));
  }
}
