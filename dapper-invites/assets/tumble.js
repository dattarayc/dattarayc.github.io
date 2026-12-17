import {drawProtected} from './protect.js';
const rng=seed=>{let a=(seed>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
const gridCols=(n,W,H)=>Math.min(Math.max(1,n),Math.max(1,Math.ceil(Math.sqrt(n*W/H))));
// Plan the card grid: {w,cols}. w is one uniform card width (px) so that n cards of the given aspects (w/h) fill the stage.
//   cols candidates: 1..n; the candidate giving the widest card wins
//   (ties -> closest to sqrt(n*stageW/stageH)). rows=ceil(n/cols); cell=(stageW/cols)x(stageH/rows)
//   budget per cell = cell minus `pad` on each side; the card frame adds 2*8 padding and captionH of text, so
//   for each photo i:  w <= cellW-2*pad   and   w/aspects[i] + captionH + 16 <= cellH-2*pad
//   w = min over photos, clamped to [minW,maxW] and <= 0.92*stageW (the 0.92 cap wins over minW).
//   n=1: w <= 0.78*stageW and frame height <= 0.8*stageH.
//   Controlled overlap (printed photos scattered on a table): ov=0.22 for n<=6, tapering linearly to 0 at n>=12.
//   Vertically the cell budget becomes cellH*(1+0.65*ov)-2*pad (the upper card gets the higher z, see tumbleLayout, so
//   captions stay on top). Horizontally edge cards cannot grow outward past the stage, so the budget is
//   cellW-2*pad+(cols-1)/cols*0.5*ov*cellW (= stageW-2*pad plus the allowed overlaps, shared by the columns).
// Callers may pass a larger stageH when the stage will be grown for many photos.
export const overlapFor=n=>n<=6?0.22:n>=12?0:0.22*(12-n)/6;
export function fitPlan({n,stageW,stageH,aspects,captionH=64,pad=14,maxW=560,minW=110}){
  const asp=i=>aspects?.[i]>0?aspects[i]:4/3,cnt=Math.max(1,n);
  const clampW=w=>Math.min(maxW,Math.max(w,minW),0.92*stageW);
  if(cnt===1)return {cols:1,w:clampW(Math.min(0.78*stageW,(0.8*stageH-captionH-16)*asp(0)))};
  const ideal=Math.sqrt(cnt*stageW/stageH),best={cols:1,w:-1,d:Infinity};
  for(let c=1;c<=cnt;c++){
    const cols=c,d=Math.abs(c-ideal),rows=Math.ceil(cnt/cols),cw=stageW/cols,ch=stageH/rows;
    const ov=overlapFor(cnt);
    let w=cw-2*pad+(cols-1)/cols*0.5*ov*cw;
    for(let i=0;i<cnt;i++)w=Math.min(w,(ch*(rows>1?1+0.65*ov:1)-2*pad-captionH-16)*asp(i));
    w=clampW(w);
    if(w>best.w+1e-9||(Math.abs(w-best.w)<=1e-9&&d<best.d)){best.w=w;best.cols=cols;best.d=d}
  }
  return {cols:best.cols,w:best.w};
}
export const fitCardWidth=o=>fitPlan(o).w;
// Jittered grid over the stage, filled in reading order (row-major, short last row centred); every card's rotated bounding box is clamped inside it.
// x,y are card CENTERS in percent of the stage (cards use translate(-50%,-50%)).
const ROT=0.1;
export function tumbleLayout(n,seed=1,opts={}){
  const {stageW=800,stageH=600,cardW=200,cardH=240}=opts;
  // opts.cards=[{w,h}] gives per-card px sizes; otherwise every card is cardW x cardH.
  const sizeOf=i=>opts.cards?.[i]||{w:cardW,h:cardH};
  const r=rng(seed);
  if(n<=0)return [];
  let maxRot=opts.maxRot??14;
  const cols=Math.min(n,Math.max(1,opts.cols||gridCols(n,stageW,stageH))),rows=Math.max(1,Math.ceil(n/cols));
  const cw=stageW/cols,ch=stageH/rows;
  // reading order: card i fills cell (row i/cols, col i%cols); a short last row is centred horizontally
  const lastCount=n-(rows-1)*cols;
  // jitter shrinks when cards are larger than their cell so overlaps stay controlled
  const mw=Math.max(...Array.from({length:n},(_,i)=>sizeOf(i).w)),mh=Math.max(...Array.from({length:n},(_,i)=>sizeOf(i).h));
  const jit=(m,c)=>Math.max(0.02,Math.min(0.25,(0.08*m+c-m)/(2*c))),jx=jit(mw,cw),jy=jit(mh,ch);
  // big per-card sizes: limit tilt so the rotated box does not widen by more than ~ROT*cell (edge clamping would
  // otherwise squeeze neighbours together)
  if(opts.cards)maxRot=Math.min(maxRot,Math.max(3,Math.asin(Math.min(1,ROT*Math.min(cw,ch)/mh))*180/Math.PI));
  const out=[];
  for(let i=0;i<n;i++){
    const rot=(r()*2-1)*maxRot,rad=rot*Math.PI/180,co=Math.abs(Math.cos(rad)),si=Math.abs(Math.sin(rad));
    const sz=sizeOf(i),hw=(sz.w*co+sz.h*si)/2,hh=(sz.w*si+sz.h*co)/2;
    const row=Math.floor(i/cols),shift=row===rows-1?(cols-lastCount)/2:0;
    let cx=(i%cols+shift+0.5+(r()*2-1)*jx)*cw,cy=(row+0.5+(r()*2-1)*jy)*ch;
    cx=hw*2>=stageW?stageW/2:Math.min(stageW-hw,Math.max(hw,cx));
    cy=hh*2>=stageH?stageH/2:Math.min(stageH-hh,Math.max(hh,cy));
    out.push({x:+(cx/stageW*100).toFixed(3),y:+(cy/stageH*100).toFixed(3),rot:+rot.toFixed(2),delay:i*0.55,z:i+1});
  }
  // z rule (tried: later-in-reading-order on top; it violates the caption-coverage test because the lower card
  // would cover the caption of the one above, so the y rule is kept). With per-card sizes cards may overlap: the card nearer the top of the stage gets the higher z so its
  // caption (bottom strip) is never covered by the card below it.
  if(opts.cards){const o=out.map((_,i)=>i).sort((a,b)=>out[b].y-out[a].y);o.forEach((i,k)=>{out[i].z=k+1})}
  return out;
}
// Chapter order: stable sort of a copy by `year` (numeric-aware, case-insensitive); ties keep the original order.
export function sortByYear(photos){
  return photos.map((p,i)=>[p,i]).sort((a,b)=>String(a[0].year??'').localeCompare(String(b[0].year??''),undefined,{numeric:true,sensitivity:'base'})||a[1]-b[1]).map(x=>x[0]);
}
export function pickForTumble(photos,max=12){
  const n=photos.length;
  if(n<=max)return photos.slice();
  return Array.from({length:max},(_,i)=>photos[Math.floor(i*n/max)]);
}
// Runs fn(signal); rejects (and aborts signal) if it takes longer than ms.
// Optional outer signal: aborting it aborts the inner signal and rejects immediately.
export function withTimeout(fn,ms,outer){
  const ac=new AbortController();let t,onAbort;
  const timer=new Promise((_,rej)=>{
    t=setTimeout(()=>{ac.abort();rej(Error('Timeout after '+ms+'ms'))},ms);
    if(outer){
      onAbort=()=>{ac.abort();rej(Error('Aborted'))};
      if(outer.aborted)onAbort();else outer.addEventListener('abort',onAbort,{once:true});
    }
  });
  return Promise.race([Promise.resolve().then(()=>fn(ac.signal)),timer]).finally(()=>{clearTimeout(t);outer?.removeEventListener('abort',onAbort)});
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function placeholder(canvas,glyph){
  canvas.width=400;canvas.height=300;
  const c=canvas.getContext('2d');c.fillStyle='#ead9f0';c.fillRect(0,0,400,300);
  c.fillStyle='#805589';c.font='72px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(glyph,200,150);
}
// photos: [{year,caption,...}]; loadPhoto(p) -> drawable source, or null for a placeholder card (demo).
// Flow: build hidden cards -> preload/draw photos (capped at PRELOAD_MS) -> read real aspects -> one uniform
// card width + measured heights -> stage height + layout -> drop sequence.
const PRELOAD_MS=6000;
export async function runTumble({stage,photos,loadPhoto,reduced,text='',signal}){
  const list=pickForTumble(photos);
  stage.classList.toggle('reduced',!!reduced);
  const cards=list.map((p,i)=>{
    const f=document.createElement('figure'),cv=document.createElement('canvas'),y=document.createElement('small'),cap=document.createElement('figcaption');
    f.className='tumble-card';cv.className='photo';cv.setAttribute('role','img');cv.setAttribute('aria-label',p.caption||'Birthday memory');
    y.textContent=p.year==null?'':p.year;cap.textContent=p.caption||'';
    placeholder(cv,'✧');f.append(cv,y,cap);
    stage.append(f);return f;
  });
  let status=null;
  if(!reduced&&cards.length){
    status=document.createElement('p');status.className='tumble-status';status.setAttribute('aria-live','polite');
    status.textContent='Gathering memories ✧';stage.append(status);
  }
  const settle=async(p,f)=>{
    const cv=f.firstChild;
    try{const src=await withTimeout(sg=>loadPhoto(p,sg),10000,signal);if(src)drawProtected(cv,src,text,640);else placeholder(cv,'✧')}
    catch{placeholder(cv,'?');cv.setAttribute('aria-label','Photo unavailable')}
  };
  let next=0;
  const worker=async()=>{while(next<list.length&&!signal?.aborted){const i=next++;await settle(list[i],cards[i])}};
  const pool=Promise.all([worker(),worker(),worker()]);
  if(!reduced){
    // wait for every photo, but never longer than PRELOAD_MS (late ones still draw into their canvases)
    let capTimer;
    await Promise.race([pool,new Promise(r=>{capTimer=setTimeout(r,PRELOAD_MS)})]);
    clearTimeout(capTimer);
    status?.remove();
    if(signal?.aborted)return;
  }
  // Size every card from its real aspect, measure real heights (captions included), grow the stage to fit,
  // then scatter so every card stays fully inside.
  let layout=tumbleLayout(cards.length);
  const place=()=>{
    if(!cards.length)return;
    const stageW=stage.clientWidth,vh=window.innerHeight||600,n=cards.length;
    const aspects=cards.map(c=>c.firstChild.width/c.firstChild.height||4/3);
    let base=Math.max(0.9*vh,420),maxH=Math.max(2.2*vh,base);
    let plan=fitPlan({n,stageW,stageH:base,aspects});
    if(n<=6){ // few photos: a taller stage (up to 1.15vh) if it makes the cards >=15% wider
      const tall=Math.max(1.15*vh,base),p2=fitPlan({n,stageW,stageH:tall,aspects});
      if(p2.w>=1.15*plan.w){plan=p2;base=maxH=tall}
    }
    const w=Math.round(plan.w);
    cards.forEach(c=>{c.style.width=w+'px';c.style.setProperty('--cw',w+'px')});
    const sizes=cards.map(c=>({w:c.offsetWidth,h:c.offsetHeight}));
    const cardH=Math.max(...sizes.map(s=>s.h));
    let stageH;
    // rows of measured card heights with ~12% slack (less the allowed overlap) (columns stay as planned)
    stageH=Math.min(maxH,Math.max(base,Math.ceil((plan.cols<n?Math.ceil(n/plan.cols)*cardH/(1+0.65*overlapFor(n)):cardH)*1.12)));
    stage.style.height=stageH+'px';
    layout=tumbleLayout(n,1,{stageW,stageH,cards:sizes,cols:plan.cols});
    cards.forEach((f,i)=>{const l=layout[i];f.style.left=l.x+'%';f.style.top=l.y+'%';f.style.zIndex=l.z;f.style.setProperty('--rot',l.rot+'deg')});
  };
  let onResize=null,timer=0;
  if(!reduced){
    place();
    onResize=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!stage.clientWidth||stage.classList.contains('reduced'))return;place()},150)};
    window.addEventListener('resize',onResize);
    signal?.addEventListener('abort',()=>{clearTimeout(timer);window.removeEventListener('resize',onResize)},{once:true});
  }
  const t0=Date.now();
  for(let i=0;i<list.length;i++){
    if(signal?.aborted)break;
    if(!reduced)await sleep(Math.max(0,t0+layout[i].delay*1000-Date.now()));
    if(signal?.aborted)break;
    cards[i].classList.add('drop');
  }
  await pool;
  if(!reduced&&!signal?.aborted)await sleep(900);
}
