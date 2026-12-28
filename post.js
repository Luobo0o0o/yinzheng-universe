function stationery(content) {
  show(
    '<div class="stationery"><small>12 / 30　 ·　 草 原 邮 局</small>' +
      content +
      "</div>",
  );
  return document.querySelector(".stationery");
}
const letterEndpoint = location.hostname==="luobo0o0o.github.io" ? "https://yinzheng-cinema-mail.cinema-mail.workers.dev/api/letters" : "/api/letters";
function mailboxUnavailable(){
 if(letterEndpoint)return false;
 stationery("<h2>草原邮局尚未开放</h2><p>暂时无法投递或抽取信件。你可以继续欣赏花园和星空。</p>"+btn("回到花园","closeBox()"));
 return true;
}
function writePost() {
  if(mailboxUnavailable())return;
  const paper = stationery(`<form><h2>给尹正的一封信</h2>
 <textarea maxlength="3000" placeholder="在这里写下想说的话，或附上一张手写信照片…" aria-label="正文"></textarea>
 <div class="attach"><label>＋ 添加手写信<input type="file" accept="image/jpeg,image/png,image/webp" hidden></label><button type="button" hidden>移除照片</button>
 <input name="signed" placeholder="你的署名" maxlength="32" required aria-label="署名"></div>
 <img hidden alt="手写信预览">
 <label class="share"><input type="checkbox"> 公开这封信，允许其他访客随机抽到</label>
 <p class="notice">默认仅存档，网站管理者可查看。公开时，署名、正文和照片都会展示，请留意照片中的个人信息。</p>
 <p role="status"></p><button class="primary">封存这封信</button></form>`);
  const form = paper.querySelector("form"),
    file = form.querySelector("[type=file]"),
    preview = form.querySelector("img"),
    remove = form.querySelector("button"),
    share = form.querySelector("[type=checkbox]"),
    send = form.querySelector(".primary"),
    status = form.querySelector("[role=status]");
  share.onchange = () =>
    (send.textContent = share.checked ? "投递至公开信箱" : "封存这封信");
  remove.onclick = () => {
    preview.hidden = remove.hidden = true;
    preview.removeAttribute("src");
    file.value = "";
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
      preview.hidden = remove.hidden = false;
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
    const controls = [...form.elements];
    controls.forEach((el) => (el.disabled = true));
    status.textContent = "正在投递…";
    try {
      const res = await fetch(letterEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signed, body, photo, shared }),
      });
      if ([404,405,501].includes(res.status)) throw Error("offline");
      if (res.status===429) throw Error("limit");
      if (res.status===413) throw Error("large");
      if (res.status !== 201 || (await res.json()) !== true) throw Error();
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
      status.textContent = error.message==="limit"?"投递较频繁，请稍等一分钟再试。":error.message==="offline"?"当前站点未连接信箱服务，信件尚未投递。":error.message==="large"?"照片过大，请换一张较小的照片。":"未能确认投递，请检查连接后重试。";
      controls.forEach((el) => (el.disabled = false));
    }
  };
}
async function drawPost() {
  if(mailboxUnavailable())return;
  const paper = stationery("<h2>正在抽信…</h2>");
  try {
    const res = await fetch(letterEndpoint+"/random", { cache: "no-store" });
    if (!res.ok) throw Error();
    const letter = await res.json();
    if (!paper.isConnected) return;
    if (!letter) {
      stationery(
        "<h2>信箱里还没有公开信</h2>" + btn("写第一封信", "writePost()"),
      );
      return;
    }
    const page = stationery(
      '<h2>致　尹正</h2><div class="words"></div><img hidden alt="手写信，轻触放大"><p class="signature"></p>' +
        btn("再抽一封", "drawPost()") +
        btn("我也写一封", "writePost()"),
    );
    page.querySelector(".words").textContent = letter.body;
    page.querySelector(".signature").textContent = letter.signed;
    if (letter.photo) {
      const img = page.querySelector("img");
      img.src = "data:image/jpeg;base64," + letter.photo;
      img.hidden = false;
      img.onclick = () => img.classList.toggle("large");
    }
  } catch {
    if (paper.isConnected)
      stationery("<h2>暂时无法打开信箱</h2>" + btn("重试", "drawPost()"));
  }
}
