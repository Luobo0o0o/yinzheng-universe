import * as T from "./art/three.module.js";

// Mix the local CC0 scans into the existing finish after first paint.
// A missing file leaves the procedural material in place.
function scan(id,apply){
  const img=new Image();
  img.decoding="async";
  img.fetchPriority="low";
  img.onload=()=>apply(img);
  img.src="fast/"+id+".jpg";
}
export function woodFinish(mat,weathered=false){
  const tex=mat.map;
  scan(weathered?"Wood011":"Wood001",img=>{
    const c=tex.image,g=c.getContext("2d");
    g.save();
    g.translate(c.width,0);g.rotate(Math.PI/2);
    g.globalCompositeOperation="soft-light";g.globalAlpha=.94;
    g.drawImage(img,0,0,c.height,c.width);
    g.globalCompositeOperation="source-over";g.globalAlpha=weathered?.32:.14;
    g.drawImage(img,0,0,c.height,c.width);
    g.restore();tex.needsUpdate=true
  })
}
export function metalFinish(materials,chipped=false){
  const c=document.createElement("canvas");c.width=c.height=384;
  const g=c.getContext("2d");g.fillStyle="#dcdcdc";g.fillRect(0,0,384,384);
  const map=new T.CanvasTexture(c);
  for(const mat of materials){
    mat.roughnessMap=map;
    mat.roughness=Math.min(1,mat.roughness*1.16);
    if(!mat.map)mat.map=map
  }
  scan(chipped?"PaintedMetal010":"PaintedMetal001",img=>{
    g.globalAlpha=chipped?.37:.27;
    g.drawImage(img,0,0,384,384);map.needsUpdate=true
  });
  return map
}
