// Deterrent only: raises the effort of saving photos and makes leaks traceable to a family link.
// A value that looks like a phone number is never watermarked.
const PHONEISH=/\d[\d\s().+-]{5,}\d/;
export function watermarkText(family){
  const raw=String(family??'');
  const c=PHONEISH.test(raw)?'':raw.replace(/[\n\r\t\u2028\u2029]/g,' ').replace(/[\u0000-\u001f\u007f-\u009f]/g,'').replace(/\s+/g,' ').trim().slice(0,40).trim();
  return c?'dapper-invites · '+c:'dapper-invites';
}
export function tilePositions(width,height,stepX,stepY){
  const out=[];if(!(stepX>0)||!(stepY>0))return out;
  for(let r=0,y=0;y<=height;r++,y=r*stepY){
    const off=r%2?-stepX/2:0;
    for(let x=off;x<=width+(r%2?stepX/2:0);x+=stepX)out.push({x,y});
  }
  return out;
}
export function updateWatermark(text,host=typeof document==='undefined'?null:document.getElementById('watermark')){
  if(!host)return 0;let n=0;
  for(const t of host.querySelectorAll('text')){t.textContent=text;n++}
  return n;
}
const SVGNS='http://www.w3.org/2000/svg';
export function installProtection(text){
  const host=document.getElementById('watermark');
  if(host&&!host.firstChild){
    const sx=300,sy=110,w=Math.max(screen.width||0,innerWidth,1200),h=Math.max(screen.height||0,innerHeight,900);
    const svg=document.createElementNS(SVGNS,'svg');
    svg.setAttribute('width','100%');svg.setAttribute('height','100%');svg.setAttribute('aria-hidden','true');
    const g=document.createElementNS(SVGNS,'g');
    g.setAttribute('transform',`rotate(-25 ${w/2} ${h/2})`);g.setAttribute('opacity','0.14');g.setAttribute('fill','#555');g.setAttribute('font-size','16');g.setAttribute('font-family','sans-serif');
    for(const p of tilePositions(w*1.6,h*1.6,sx,sy)){
      const t=document.createElementNS(SVGNS,'text');
      t.setAttribute('x',String(p.x-w*0.3));t.setAttribute('y',String(p.y-h*0.3));t.textContent=text;g.append(t);
    }
    svg.append(g);host.append(svg);
  }
  const block=e=>{if(e.target instanceof Element&&e.target.closest('.protected'))e.preventDefault()};
  for(const ev of ['contextmenu','dragstart','selectstart','copy'])document.addEventListener(ev,block);
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('blurred',document.hidden));
}
export function canvasSize(nw,nh,maxEdge=1200){
  nw=nw||1;nh=nh||1;
  const k=Math.min(1,maxEdge/Math.max(nw,nh));
  return {w:Math.max(1,Math.round(nw*k)),h:Math.max(1,Math.round(nh*k))};
}
export function drawProtected(canvas,source,text,maxEdge=1200){
  const {w,h}=canvasSize(source.naturalWidth||source.width,source.naturalHeight||source.height,maxEdge);
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0,w,h);
  const fs=Math.max(14,Math.round(Math.min(w,h)/18));
  ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-25*Math.PI/180);
  ctx.font=`bold ${fs}px sans-serif`;ctx.textBaseline='middle';ctx.globalAlpha=0.2;
  ctx.lineWidth=Math.max(1,fs/10);ctx.strokeStyle='#fff';ctx.fillStyle='#808080';
  const d=Math.hypot(w,h),sx=Math.max(fs*10,ctx.measureText(text).width+fs*2),sy=fs*4;
  for(const p of tilePositions(d,d,sx,sy)){const x=p.x-d/2,y=p.y-d/2;ctx.strokeText(text,x,y);ctx.fillText(text,x,y)}
  ctx.restore();
}
