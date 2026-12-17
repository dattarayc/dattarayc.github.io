// Hand-drawn SVG art pieces floating behind the invitation. Each piece is a constant string
// (never event or guest data) using only presentation attributes, so it is CSP-safe under
// style-src 'self'. The SVG namespace is added at parse time, keeping the strings link-free.
import {getTheme} from './themes.js';

// Shared pastel rainbow (outer to inner).
const RB=['#f7a8c8','#fbc9a0','#fde7a0','#b5ecd0','#a8d8f7','#c9a6f0'];

// Cloud shape drawn twice: a slightly larger outline pass, then the fill on top, so the
// overlapping circles read as one puffy silhouette.
const puff=(parts,fill,stroke,sw)=>
  `<g fill="${stroke}" stroke="${stroke}" stroke-width="${sw}">${parts}</g><g fill="${fill}">${parts}</g>`;
const cloudParts=(cx,cy,s)=>{const f=n=>(+n).toFixed(1);
  return `<circle cx="${f(cx-22*s)}" cy="${f(cy+4*s)}" r="${f(14*s)}"/><circle cx="${f(cx)}" cy="${f(cy-8*s)}" r="${f(20*s)}"/>`+
    `<circle cx="${f(cx+22*s)}" cy="${f(cy+3*s)}" r="${f(15*s)}"/><ellipse cx="${f(cx)}" cy="${f(cy+10*s)}" rx="${f(34*s)}" ry="${f(11*s)}"/>`;};

const SPARKLE_D='M50 6 C53 36 64 47 94 50 C64 53 53 64 50 94 C47 64 36 53 6 50 C36 47 47 36 50 6 Z';

// Unicorn head-and-neck portrait facing right (viewBox 100x100):
// back mane lobes -> neck/head/snout/ear outline pass -> same shapes filled -> front mane
// lobes down the back of the neck -> inner ear -> golden horn -> eye, blush, nostril, smile.
const UNI_BODY='<path d="M33 98 C33 76 39 60 50 50 L67 57 C62 70 62 84 67 98 Z"/>'+
  '<circle cx="58" cy="40" r="17"/>'+
  '<ellipse cx="74" cy="50" rx="13" ry="10" transform="rotate(18 74 50)"/>'+
  '<path d="M47 28 C45 19 48 12 52 8 C56 13 58 20 57 27 Z"/>';

const f1=n=>+n.toFixed(1);
// 5-point star path centred on (x,y) with outer radius R.
const star5=(x,y,R)=>'M'+Array.from({length:10},(_,i)=>{const a=Math.PI*i/5-Math.PI/2,r=i%2?R*.45:R;
  return f1(x+r*Math.cos(a))+' '+f1(y+r*Math.sin(a));}).join(' L')+' Z';
// 4-point twinkle centred on (x,y) with radius r.
const spk=(x,y,r)=>`M${x} ${y-r} Q${x} ${y} ${x+r} ${y} Q${x} ${y} ${x} ${y+r} Q${x} ${y} ${x-r} ${y} Q${x} ${y} ${x} ${y-r} Z`;

// Toy brick, n studs wide and m deep, in a slight 3/4 view: front face, top face, right side,
// then the studs back row first. Drawn in brick units and scaled to fill the 100x100 box.
const brick=(n,m,[main,light,dark,line])=>{
  const p=16,dx=7,dy=-9,h=24,D=-dy*m+5,W=p*n+dx*m,H=D+h,s=Math.min(90/W,90/H);
  const pt=(x,y)=>f1(x)+' '+f1(y),top=D+dy*m;
  const rows=Array.from({length:m},(_,k)=>{const j=m-1-k;return Array.from({length:n},(_,i)=>[(i+.5)*p+dx*(j+.5),D+dy*(j+.5)]);});
  return '<svg viewBox="0 0 100 100">'+
    `<g transform="translate(${f1((100-W*s)/2)} ${f1((100-H*s)/2)}) scale(${f1(s*100)/100})" stroke="${line}" stroke-width="1.6" stroke-linejoin="round">`+
      `<path d="M0 ${D} L${pt(p*n,D)} L${pt(p*n,D+h)} L0 ${D+h} Z" fill="${main}"/>`+
      `<path d="M0 ${D} L${pt(p*n,D)} L${pt(W,top)} L${pt(dx*m,top)} Z" fill="${light}"/>`+
      `<path d="M${pt(p*n,D)} L${pt(W,top)} L${pt(W,top+h)} L${pt(p*n,D+h)} Z" fill="${dark}"/>`+
      rows.map(r=>`<g fill="${main}">`+r.map(([x,y])=>`<path d="M${pt(x-5,y)} v-4 a5 2.6 0 0 1 10 0 v4 a5 2.6 0 0 1 -10 0 Z"/>`).join('')+
        `</g><g fill="${light}">`+r.map(([x,y])=>`<ellipse cx="${f1(x)}" cy="${f1(y-4)}" rx="5" ry="2.6"/>`).join('')+'</g>').join('')+
      `<path d="M3 ${D+4} L${p*n-6} ${D+4}" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>`+
    '</g></svg>';
};

export const PIECES={
  unicorn:'<svg viewBox="0 0 100 100">'+
    '<defs>'+
      '<linearGradient id="uni-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffafd"/><stop offset="1" stop-color="#f1def5"/></linearGradient>'+
      '<linearGradient id="uni-horn" x1="0" y1="1" x2="0.4" y2="0"><stop offset="0" stop-color="#d9ac5c"/><stop offset="1" stop-color="#fbe9b0"/></linearGradient>'+
    '</defs>'+
    // back row of mane (peeks out behind the neck)
    '<g stroke="#fff" stroke-width="1">'+
      `<circle cx="29" cy="50" r="7" fill="${RB[0]}"/><circle cx="26" cy="64" r="7" fill="${RB[5]}"/>`+
      `<circle cx="24" cy="78" r="7" fill="${RB[4]}"/><circle cx="23" cy="91" r="7" fill="${RB[3]}"/>`+
    '</g>'+
    `<g fill="#cfa9d6" stroke="#cfa9d6" stroke-width="4" stroke-linejoin="round">${UNI_BODY}</g>`+
    `<g fill="url(#uni-coat)">${UNI_BODY}</g>`+
    // front mane: overlapping lobes from forelock down the back of the neck
    '<g stroke="#fff" stroke-width="1">'+
      `<ellipse cx="52" cy="24" rx="10" ry="6" transform="rotate(-20 52 24)" fill="${RB[0]}"/>`+
      `<ellipse cx="44" cy="31" rx="10" ry="7" transform="rotate(35 44 31)" fill="${RB[5]}"/>`+
      `<ellipse cx="39" cy="43" rx="11" ry="7.5" transform="rotate(55 39 43)" fill="${RB[4]}"/>`+
      `<ellipse cx="37" cy="56" rx="11" ry="8" transform="rotate(60 37 56)" fill="${RB[3]}"/>`+
      `<ellipse cx="36" cy="69" rx="11" ry="8" transform="rotate(65 36 69)" fill="${RB[2]}"/>`+
      `<ellipse cx="35" cy="82" rx="11" ry="8" transform="rotate(70 35 82)" fill="${RB[1]}"/>`+
      `<ellipse cx="34" cy="94" rx="10" ry="7" transform="rotate(70 34 94)" fill="${RB[0]}"/>`+
    '</g>'+
    '<g fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8">'+
      '<path d="M40 41 Q38 45 39 48"/><path d="M33 67 Q32 70 33 73"/><path d="M41 29 Q39 32 40 35"/>'+
    '</g>'+
    '<path d="M50.5 24 C49.5 18 50.5 14 52 12 C54 15 55 19 54.5 24 Z" fill="#f7b6cf"/>'+
    // horn: base on the forehead edge, tip up and to the right, two spiral grooves
    '<path d="M56.5 24.5 L72 3 L66.5 26 Z" fill="url(#uni-horn)" stroke="#c6a065" stroke-width="1" stroke-linejoin="round"/>'+
    '<path d="M61.6 17 L67.4 19.4 M65.6 10.6 L69.4 12.2" stroke="#c6a065" stroke-width="1" stroke-linecap="round"/>'+
    // sparkly eye
    '<ellipse cx="64" cy="42" rx="3.3" ry="4.3" fill="#493651"/>'+
    '<circle cx="65.3" cy="40.4" r="1.4" fill="#fff"/><circle cx="62.9" cy="43.9" r=".7" fill="#fff"/>'+
    '<path d="M66.6 38.6 L68.8 36.6 M65 37.8 L66 35.2" stroke="#493651" stroke-width="1" stroke-linecap="round"/>'+
    '<ellipse cx="68" cy="50" rx="4" ry="2.4" fill="#f7a8c8" opacity=".75"/>'+
    '<ellipse cx="82" cy="53" rx="1.3" ry=".9" fill="#b58cbc"/>'+
    '<path d="M75 58 Q79 61 83 58" fill="none" stroke="#b58cbc" stroke-width="1.2" stroke-linecap="round"/>'+
    // tiny sparkle by the horn tip
    '<path d="M84 6 C84.6 10 86 11.4 90 12 C86 12.6 84.6 14 84 18 C83.4 14 82 12.6 78 12 C82 11.4 83.4 10 84 6 Z" fill="#e8c06a"/>'+
  '</svg>',

  rainbow:'<svg viewBox="0 0 100 100">'+
    '<g fill="none" stroke-width="6.2">'+
      RB.map((c,i)=>{const r=40-6*i;return `<path d="M${50-r} 70 A${r} ${r} 0 0 1 ${50+r} 70" stroke="${c}"/>`;}).join('')+
    '</g>'+
    puff('<circle cx="12" cy="74" r="8"/><circle cx="24" cy="67" r="11"/><circle cx="36" cy="73" r="9"/><ellipse cx="24" cy="77" rx="19" ry="7"/>'+
      '<circle cx="88" cy="74" r="8"/><circle cx="76" cy="67" r="11"/><circle cx="64" cy="73" r="9"/><ellipse cx="76" cy="77" rx="19" ry="7"/>',
      '#fff','#e4cfe4',3)+
  '</svg>',

  cloud:'<svg viewBox="0 0 100 100">'+
    '<defs><linearGradient id="cloud-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1e6f6"/></linearGradient></defs>'+
    puff(cloudParts(52,54,1),'url(#cloud-fill)','#e2d2ea',3)+
  '</svg>',

  sparkle:'<svg viewBox="0 0 100 100">'+
    '<defs><radialGradient id="sparkle-fill"><stop offset="0" stop-color="#fff6d6"/><stop offset="1" stop-color="#e8c06a"/></radialGradient></defs>'+
    `<path d="${SPARKLE_D}" fill="url(#sparkle-fill)"/>`+
  '</svg>',

  star:'<svg viewBox="0 0 100 100">'+
    '<path d="M50 9 L61.2 37.6 L91.8 39.4 L68.1 58.9 L75.9 88.6 L50 72 L24.1 88.6 L31.9 58.9 L8.2 39.4 L38.8 37.6 Z" fill="#fde7a0" stroke="#efc46a" stroke-width="5" stroke-linejoin="round"/>'+
    '<path d="M40 40 L46 26" stroke="#fffbe8" stroke-width="3" stroke-linecap="round" opacity=".9"/>'+
  '</svg>',

  heart:'<svg viewBox="0 0 100 100">'+
    '<path d="M50 86 C20 66 8 48 8 34 C8 20 19 12 30 12 C40 12 46 18 50 26 C54 18 60 12 70 12 C81 12 92 20 92 34 C92 48 80 66 50 86 Z" fill="#f7a8c8" stroke="#ee8fb5" stroke-width="2.5" stroke-linejoin="round"/>'+
    '<ellipse cx="28" cy="30" rx="8" ry="5" transform="rotate(-35 28 30)" fill="#fff" opacity=".6"/>'+
  '</svg>',

  // crescent: outer circle c(50,50) r38 minus circle c(66,40) r32; arcs meet at the two intersections
  moon:'<svg viewBox="0 0 100 100">'+
    '<path d="M50.5 12 A38 38 0 1 0 84.4 66.2 A32 32 0 1 1 50.5 12 Z" fill="#fbe7a6" stroke="#e3c172" stroke-width="2" stroke-linejoin="round"/>'+
    '<circle cx="30" cy="58" r="3.5" fill="#efd08a"/><circle cx="40" cy="76" r="2.5" fill="#efd08a"/>'+
  '</svg>',

  // ---- Petting zoo ----
  // pony: the unicorn portrait without the horn, caramel coat and a chocolate mane
  horse:'<svg viewBox="0 0 100 100">'+
    `<g fill="#b98457" stroke="#b98457" stroke-width="4" stroke-linejoin="round">${UNI_BODY}</g>`+
    `<g fill="#f2c99a">${UNI_BODY}</g>`+
    '<g fill="#9a6440" stroke="#fff" stroke-width="1">'+
      '<ellipse cx="52" cy="24" rx="10" ry="6" transform="rotate(-20 52 24)"/>'+
      '<ellipse cx="44" cy="32" rx="10" ry="7" transform="rotate(35 44 32)"/>'+
      '<ellipse cx="39" cy="45" rx="11" ry="7.5" transform="rotate(55 39 45)"/>'+
      '<ellipse cx="37" cy="59" rx="11" ry="8" transform="rotate(62 37 59)"/>'+
      '<ellipse cx="36" cy="73" rx="11" ry="8" transform="rotate(68 36 73)"/>'+
      '<ellipse cx="35" cy="87" rx="11" ry="8" transform="rotate(70 35 87)"/>'+
    '</g>'+
    '<path d="M50.5 24 C49.5 18 50.5 14 52 12 C54 15 55 19 54.5 24 Z" fill="#e7a58a"/>'+
    '<ellipse cx="78" cy="53" rx="9" ry="6.5" transform="rotate(18 78 53)" fill="#f7dcc0"/>'+
    '<ellipse cx="64" cy="42" rx="3.3" ry="4.3" fill="#4a3422"/>'+
    '<circle cx="65.3" cy="40.4" r="1.4" fill="#fff"/>'+
    '<ellipse cx="67" cy="50" rx="3.6" ry="2.2" fill="#f19a8a" opacity=".6"/>'+
    '<ellipse cx="82" cy="52" rx="1.4" ry="1" fill="#8a5a3c"/>'+
    '<path d="M75 58 Q79 61 83 58" fill="none" stroke="#8a5a3c" stroke-width="1.2" stroke-linecap="round"/>'+
  '</svg>',

  // lamb: puffy fleece (cloud trick) with a soft face, ears and little legs
  lamb:'<svg viewBox="0 0 100 100">'+
    '<g fill="#8f7b74"><rect x="30" y="66" width="7" height="18" rx="3.5"/><rect x="58" y="66" width="7" height="18" rx="3.5"/></g>'+
    puff('<circle cx="28" cy="52" r="13"/><circle cx="42" cy="42" r="14"/><circle cx="58" cy="44" r="13"/><circle cx="66" cy="58" r="12"/>'+
      '<circle cx="46" cy="64" r="13"/><circle cx="30" cy="64" r="11"/>','#fffdf8','#ddcbb8',3.5)+
    '<ellipse cx="66" cy="40" rx="8" ry="4.5" transform="rotate(25 66 40)" fill="#e8c9b6" stroke="#c9a891" stroke-width="2"/>'+
    '<ellipse cx="78" cy="44" rx="11" ry="12" fill="#f3dccb" stroke="#c9a891" stroke-width="2.5"/>'+
    '<g fill="#fffdf8" stroke="#ddcbb8" stroke-width="1.5"><circle cx="72" cy="34" r="4.5"/><circle cx="78" cy="31" r="5"/><circle cx="84" cy="34" r="4.5"/></g>'+
    '<circle cx="80" cy="43" r="2.2" fill="#4a3422"/><circle cx="80.8" cy="42.2" r=".8" fill="#fff"/>'+
    '<ellipse cx="77" cy="49" rx="2.8" ry="1.8" fill="#f19a8a" opacity=".6"/>'+
    '<path d="M81 50.5 Q83 52.5 85 50.5" fill="none" stroke="#8f6f60" stroke-width="1.2" stroke-linecap="round"/>'+
  '</svg>',

  // bunny: sitting, facing us; long ears with pink insides
  bunny:'<svg viewBox="0 0 100 100">'+
    '<g fill="#fbf4f1" stroke="#cdb7c0" stroke-width="3">'+
      '<ellipse cx="38" cy="24" rx="7.5" ry="19" transform="rotate(-10 38 24)"/>'+
      '<ellipse cx="62" cy="24" rx="7.5" ry="19" transform="rotate(10 62 24)"/>'+
      '<ellipse cx="50" cy="74" rx="24" ry="20"/>'+
      '<circle cx="50" cy="48" r="19"/>'+
    '</g>'+
    '<g fill="#f7bfd2"><ellipse cx="38" cy="25" rx="3.5" ry="13" transform="rotate(-10 38 25)"/><ellipse cx="62" cy="25" rx="3.5" ry="13" transform="rotate(10 62 25)"/></g>'+
    '<g fill="#fbf4f1" stroke="#cdb7c0" stroke-width="2.5"><ellipse cx="40" cy="91" rx="8" ry="5"/><ellipse cx="60" cy="91" rx="8" ry="5"/></g>'+
    '<g fill="#493651"><circle cx="42" cy="46" r="2.8"/><circle cx="58" cy="46" r="2.8"/></g>'+
    '<g fill="#fff"><circle cx="43" cy="45" r="1"/><circle cx="59" cy="45" r="1"/></g>'+
    '<g fill="#f7a8c8" opacity=".7"><ellipse cx="37" cy="54" rx="4" ry="2.4"/><ellipse cx="63" cy="54" rx="4" ry="2.4"/></g>'+
    '<path d="M47.5 51.5 L52.5 51.5 L50 54.5 Z" fill="#ee8fb5" stroke="#ee8fb5" stroke-linejoin="round"/>'+
    '<path d="M46 57 Q48 59 50 57 Q52 59 54 57" fill="none" stroke="#b58cbc" stroke-width="1.2" stroke-linecap="round"/>'+
  '</svg>',

  // chick: round fluffy ball with a wing, beak, feet and a head tuft
  chick:'<svg viewBox="0 0 100 100">'+
    '<g stroke="#f0a64a" stroke-width="3" stroke-linecap="round" fill="none"><path d="M42 82 L40 92 M40 92 L35 94 M40 92 L44 95"/><path d="M58 82 L60 92 M60 92 L55 95 M60 92 L65 94"/></g>'+
    '<path d="M48 20 C46 12 50 8 52 6 M50 20 C52 13 57 11 60 11" fill="none" stroke="#e8b73e" stroke-width="3" stroke-linecap="round"/>'+
    '<circle cx="50" cy="53" r="32" fill="#fde58a" stroke="#e8b73e" stroke-width="3.5"/>'+
    '<path d="M24 58 C30 50 40 52 42 60 C40 68 30 70 24 58 Z" fill="#fbd35e" stroke="#e8b73e" stroke-width="2.5" stroke-linejoin="round"/>'+
    '<g fill="#4a3422"><circle cx="50" cy="44" r="3.2"/><circle cx="68" cy="44" r="3.2"/></g>'+
    '<g fill="#fff"><circle cx="51.2" cy="42.8" r="1.1"/><circle cx="69.2" cy="42.8" r="1.1"/></g>'+
    '<path d="M54 50 L64 50 L59 57 Z" fill="#f6a24a" stroke="#e08a3a" stroke-width="1.5" stroke-linejoin="round"/>'+
    '<g fill="#f7a8a0" opacity=".7"><ellipse cx="46" cy="53" rx="4" ry="2.4"/><ellipse cx="73" cy="53" rx="4" ry="2.4"/></g>'+
  '</svg>',

  // barn: gable front, hayloft window, white X-braced doors
  barn:'<svg viewBox="0 0 100 100">'+
    '<path d="M14 46 L50 16 L86 46 L86 90 L14 90 Z" fill="#ef9a8a" stroke="#c8695c" stroke-width="3.5" stroke-linejoin="round"/>'+
    '<path d="M8 50 L50 13 L92 50" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path d="M8 50 L50 13 L92 50" fill="none" stroke="#a8786a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>'+
    '<rect x="42" y="30" width="16" height="13" rx="2" fill="#fde7a0" stroke="#fffaf0" stroke-width="3"/>'+
    '<path d="M44 38 L56 35 M44 41 L55 40" stroke="#e8b73e" stroke-width="1.5" stroke-linecap="round"/>'+
    '<rect x="32" y="56" width="36" height="34" fill="#d97a6c" stroke="#fffaf0" stroke-width="3.5"/>'+
    '<path d="M32 56 L50 73 L68 56 M32 90 L50 73 L68 90 M50 56 L50 90" stroke="#fffaf0" stroke-width="3" fill="none"/>'+
    '<path d="M4 90 L96 90" stroke="#8fbf6e" stroke-width="5" stroke-linecap="round"/>'+
  '</svg>',

  // hay: a round bale; spiral-rolled end facing us, straw wisps poking out
  hay:'<svg viewBox="0 0 100 100">'+
    '<path d="M38 28 L76 28 C88 28 94 44 94 58 C94 72 88 88 76 88 L38 88 Z" fill="#e9c46a" stroke="#d29a40" stroke-width="3" stroke-linejoin="round"/>'+
    '<g stroke="#d6a64e" stroke-width="1.6" stroke-linecap="round"><path d="M46 38 L70 38 M50 50 L82 50 M46 64 L76 64 M52 77 L84 77"/></g>'+
    '<circle cx="38" cy="58" r="30" fill="#fbe39a" stroke="#d29a40" stroke-width="3"/>'+
    '<path d="M38 58 C38 54 44 54 44 59 C44 66 32 66 31 58 C30 48 47 46 50 57 C53 70 36 76 27 68 C17 58 24 38 40 37 C56 36 64 54 58 68" fill="none" stroke="#e0b45a" stroke-width="2.5" stroke-linecap="round"/>'+
    '<g stroke="#e8b73e" stroke-width="2" stroke-linecap="round"><path d="M14 40 L8 36 M12 70 L5 74 M30 88 L26 95 M60 26 L64 19 M84 86 L90 92 M50 27 L49 20"/></g>'+
  '</svg>',

  // ---- Enchanted garden ----
  butterfly:'<svg viewBox="0 0 100 100">'+
    '<g stroke="#b77fb0" stroke-width="3" stroke-linejoin="round">'+
      '<path d="M48 46 C38 18 12 14 10 30 C8 44 26 52 48 50 Z" fill="#f7b6cf"/>'+
      '<path d="M52 46 C62 18 88 14 90 30 C92 44 74 52 52 50 Z" fill="#f7b6cf"/>'+
      '<path d="M48 52 C30 54 18 66 24 78 C30 88 44 78 48 58 Z" fill="#c9a6f0"/>'+
      '<path d="M52 52 C70 54 82 66 76 78 C70 88 56 78 52 58 Z" fill="#c9a6f0"/>'+
    '</g>'+
    '<g fill="#fff" opacity=".8"><circle cx="26" cy="32" r="5"/><circle cx="74" cy="32" r="5"/><circle cx="33" cy="70" r="3.5"/><circle cx="67" cy="70" r="3.5"/></g>'+
    '<ellipse cx="50" cy="54" rx="4.5" ry="20" fill="#7a5a86"/>'+
    '<path d="M48 36 C46 26 40 20 36 18 M52 36 C54 26 60 20 64 18" fill="none" stroke="#7a5a86" stroke-width="2" stroke-linecap="round"/>'+
    '<g fill="#7a5a86"><circle cx="36" cy="18" r="2.5"/><circle cx="64" cy="18" r="2.5"/></g>'+
  '</svg>',

  // flower: five-petal blossom with a smiling centre, stem and leaf
  flower:'<svg viewBox="0 0 100 100">'+
    '<path d="M50 56 C50 70 48 82 50 96" fill="none" stroke="#6fa865" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M50 80 C58 70 70 70 76 74 C70 82 58 84 50 80 Z" fill="#a8d88f" stroke="#6fa865" stroke-width="2.5" stroke-linejoin="round"/>'+
    '<g fill="#f7b6cf" stroke="#e48aab" stroke-width="2.5">'+
      [0,72,144,216,288].map(a=>`<ellipse cx="50" cy="20" rx="12" ry="16" transform="rotate(${a} 50 38)"/>`).join('')+
    '</g>'+
    '<circle cx="50" cy="38" r="11" fill="#fde58a" stroke="#e8b73e" stroke-width="2.5"/>'+
    '<g fill="#4a3a44"><circle cx="46" cy="36" r="1.6"/><circle cx="54" cy="36" r="1.6"/></g>'+
    '<path d="M46 41 Q50 44 54 41" fill="none" stroke="#4a3a44" stroke-width="1.3" stroke-linecap="round"/>'+
  '</svg>',

  // ladybug: top view, soft coral shell with plum spots and a friendly face
  ladybug:'<svg viewBox="0 0 100 100">'+
    '<path d="M42 22 C38 14 34 11 30 10 M58 22 C62 14 66 11 70 10" fill="none" stroke="#4a3a44" stroke-width="2.5" stroke-linecap="round"/>'+
    '<g fill="#4a3a44"><circle cx="30" cy="10" r="3"/><circle cx="70" cy="10" r="3"/></g>'+
    '<g stroke="#4a3a44" stroke-width="3" stroke-linecap="round"><path d="M22 50 L12 46 M22 64 L12 66 M26 76 L18 82 M78 50 L88 46 M78 64 L88 66 M74 76 L82 82"/></g>'+
    '<circle cx="50" cy="31" r="14" fill="#5a4652"/>'+
    '<circle cx="50" cy="60" r="30" fill="#f4897e" stroke="#cf5f58" stroke-width="3.5"/>'+
    '<path d="M50 32 L50 90" stroke="#cf5f58" stroke-width="2.5"/>'+
    '<g fill="#5a4652"><circle cx="36" cy="50" r="5.5"/><circle cx="64" cy="50" r="5.5"/><circle cx="34" cy="70" r="4.5"/><circle cx="66" cy="70" r="4.5"/><circle cx="44" cy="82" r="3.5"/><circle cx="56" cy="82" r="3.5"/></g>'+
    '<ellipse cx="38" cy="40" rx="6" ry="3" transform="rotate(-30 38 40)" fill="#fff" opacity=".55"/>'+
    '<g fill="#fff"><circle cx="45" cy="27" r="2.6"/><circle cx="55" cy="27" r="2.6"/></g>'+
    '<g fill="#3a2a34"><circle cx="45.5" cy="27.5" r="1.4"/><circle cx="55.5" cy="27.5" r="1.4"/></g>'+
  '</svg>',

  // leaf: plump curved leaf with a midrib and veins
  leaf:'<svg viewBox="0 0 100 100">'+
    '<path d="M20 82 C14 46 40 16 86 14 C86 56 60 84 20 82 Z" fill="#b5dd9c" stroke="#6fa865" stroke-width="3.5" stroke-linejoin="round"/>'+
    '<path d="M12 90 L22 80 C40 62 58 42 76 24" fill="none" stroke="#6fa865" stroke-width="3" stroke-linecap="round"/>'+
    '<g fill="none" stroke="#7fb873" stroke-width="2" stroke-linecap="round"><path d="M36 66 L31 52 M36 66 L50 71 M48 54 L44 39 M48 54 L63 59 M60 42 L58 29 M60 42 L73 46"/></g>'+
    '<path d="M30 70 C28 56 34 44 42 36" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>'+
  '</svg>',

  // ---- Night themes ----
  // castle: storybook towers with cone roofs, pennants and warm lit windows
  castle:'<svg viewBox="0 0 100 100">'+
    '<g stroke="#7d74b8" stroke-width="3" stroke-linejoin="round">'+
      '<path d="M50 8 L50 2 L58 5 L50 8" fill="#f7a8c8" stroke-width="1.5"/>'+
      '<path d="M20 34 L20 28 L27 31 L20 34 M80 34 L80 28 L87 31 L80 34" fill="#f7a8c8" stroke-width="1.5"/>'+
      '<rect x="24" y="56" width="52" height="36" fill="#d6d0f2"/>'+
      '<rect x="38" y="34" width="24" height="58" fill="#e3def8"/>'+
      '<rect x="12" y="50" width="16" height="42" fill="#e3def8"/>'+
      '<rect x="72" y="50" width="16" height="42" fill="#e3def8"/>'+
      '<path d="M10 50 L20 34 L30 50 Z M70 50 L80 34 L90 50 Z M35 34 L50 8 L65 34 Z" fill="#a99be0"/>'+
      '<path d="M44 92 L44 80 A6 6 0 0 1 56 80 L56 92 Z" fill="#a99be0"/>'+
    '</g>'+
    '<g fill="#fde7a0"><rect x="46" y="44" width="8" height="10" rx="4"/><rect x="17" y="60" width="6" height="8" rx="3"/><rect x="77" y="60" width="6" height="8" rx="3"/><rect x="31" y="66" width="5" height="7" rx="2.5"/><rect x="64" y="66" width="5" height="7" rx="2.5"/></g>'+
  '</svg>',

  // comet: glowing star head with a soft tapering tail streaming down-left
  comet:'<svg viewBox="0 0 100 100">'+
    '<defs><linearGradient id="comet-tail" x1="1" y1="0" x2="0" y2="1">'+
      '<stop offset="0" stop-color="#bfe3ff"/><stop offset="1" stop-color="#7ec8ff" stop-opacity="0"/></linearGradient>'+
      '<radialGradient id="comet-glow"><stop offset="0" stop-color="#fff6d6" stop-opacity=".9"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient></defs>'+
    '<path d="M62 22 C46 34 22 58 6 94 C30 66 52 50 78 38 Z" fill="url(#comet-tail)"/>'+
    '<path d="M60 30 C44 44 30 60 20 80" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>'+
    '<circle cx="70" cy="30" r="26" fill="url(#comet-glow)"/>'+
    '<path d="M70 12 L75 24.5 L88.5 25.3 L78 33.8 L81.5 46.8 L70 39.5 L58.5 46.8 L62 33.8 L51.5 25.3 L65 24.5 Z" fill="#ffe89a" stroke="#f0c45a" stroke-width="3" stroke-linejoin="round"/>'+
    '<g fill="#fff"><circle cx="30" cy="60" r="1.6"/><circle cx="18" cy="74" r="1.2"/><circle cx="42" cy="56" r="1"/></g>'+
  '</svg>',

  // ---- Wizardry (dark background: pale outlines keep shapes readable) ----
  // hat: purple cone with a bent tip, gold band and stars
  hat:'<svg viewBox="0 0 100 100">'+
    '<defs><linearGradient id="hat-cone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b6ee6"/><stop offset="1" stop-color="#5b3a9e"/></linearGradient></defs>'+
    '<g stroke="#d9c2ff" stroke-width="2.5" stroke-linejoin="round">'+
      '<ellipse cx="50" cy="80" rx="42" ry="11" fill="#6a46b4"/>'+
      '<path d="M26 80 C34 58 42 36 50 18 C54 9 62 6 72 10 C64 10 59 14 57 21 C62 40 68 60 74 80 C60 85 40 85 26 80 Z" fill="url(#hat-cone)"/>'+
      '<path d="M29 71 C42 75 58 75 71 71 L73 78 C58 83 42 83 27 78 Z" fill="#e0b93f" stroke="#b8902a" stroke-width="1.5"/>'+
    '</g>'+
    `<g fill="#fde7a0"><path d="${star5(46,52,7)}"/><path d="${spk(56,34,5)}"/><path d="${spk(60,60,3.5)}"/></g>`+
    `<path d="${spk(84,22,6)}" fill="#fff6d6"/>`+
  '</svg>',

  // wand: wooden wand with a white tip, a star burst and a trail of twinkles
  wand:'<svg viewBox="0 0 100 100">'+
    '<path d="M16 86 L60 42" stroke="#f0e6ff" stroke-width="11" stroke-linecap="round"/>'+
    '<path d="M16 86 L60 42" stroke="#8a5a3c" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M16 86 L28 74" stroke="#5e3a24" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M50 52 L60 42" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'+
    `<path d="${star5(68,32,19)}" fill="#ffe89a" stroke="#e0b93f" stroke-width="3" stroke-linejoin="round"/>`+
    `<g fill="#fff6d6"><path d="${spk(34,30,6)}"/><path d="${spk(88,62,5)}"/><path d="${spk(48,14,3.5)}"/></g>`+
    '<g fill="#c9a0ff"><circle cx="22" cy="46" r="2"/><circle cx="78" cy="76" r="2"/><circle cx="90" cy="12" r="1.6"/></g>'+
  '</svg>',

  // potion: round flask with pink-to-violet bubbling brew, cork and shine
  potion:'<svg viewBox="0 0 100 100">'+
    '<defs><linearGradient id="potion-brew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7a8c8"/><stop offset="1" stop-color="#9b6ee6"/></linearGradient></defs>'+
    puff('<circle cx="50" cy="64" r="28"/><rect x="41" y="18" width="18" height="26"/>','#e8f4ff','#bfe3ff',5)+
    '<path d="M22.3 60 A28 28 0 1 0 77.7 60 Q70 55 63 60 T50 60 T36 60 T22.3 60 Z" fill="url(#potion-brew)"/>'+
    '<rect x="37" y="18" width="26" height="6" rx="3" fill="#d9c2ff"/>'+
    '<rect x="42" y="7" width="16" height="12" rx="3" fill="#c98b4b" stroke="#8a5a3c" stroke-width="2"/>'+
    '<g fill="#fff" opacity=".85"><circle cx="42" cy="72" r="3.5"/><circle cx="56" cy="80" r="2.5"/><circle cx="60" cy="68" r="2"/><circle cx="50" cy="50" r="2"/><circle cx="56" cy="40" r="1.5"/></g>'+
    '<path d="M32 54 C30 62 31 70 36 76" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>'+
    `<g fill="#fde7a0"><path d="${spk(80,26,6)}"/><path d="${spk(20,30,4)}"/></g>`+
  '</svg>',

  // spellbook: closed book with gold corners, moon-and-star crest and a ribbon
  spellbook:'<svg viewBox="0 0 100 100"><g transform="rotate(-8 50 50)" stroke-linejoin="round">'+
    '<path d="M60 84 L60 96 L64 92 L68 96 L68 84 Z" fill="#f7a8c8"/>'+
    '<rect x="24" y="16" width="58" height="70" rx="4" fill="#fff4dc" stroke="#d9b36c" stroke-width="2"/>'+
    '<path d="M78 24 L78 80" stroke="#e8d3a6" stroke-width="1.5"/>'+
    '<rect x="16" y="12" width="60" height="70" rx="5" fill="#7a4fc0" stroke="#d9c2ff" stroke-width="2.5"/>'+
    '<rect x="16" y="12" width="11" height="70" rx="5" fill="#5b3a9e"/>'+
    '<g fill="#e0b93f"><path d="M64 13.5 L74.5 13.5 L74.5 24 Z"/><path d="M64 80.5 L74.5 80.5 L74.5 70 Z"/></g>'+
    '<rect x="33" y="24" width="34" height="46" rx="3" fill="none" stroke="#e0b93f" stroke-width="1.5"/>'+
    '<path d="M54 34 A12 12 0 1 0 60 54 A9.5 9.5 0 1 1 54 34 Z" fill="#fde7a0"/>'+
    `<path d="${star5(56,45,5)}" fill="#fde7a0"/>`+
  '</g></svg>',

  // ---- Fairyland ----
  // fairy: smiling little fairy with gossamer wings, pink dress and a star wand
  fairy:'<svg viewBox="0 0 100 100">'+
    '<g fill="#dff6ff" stroke="#8fcde3" stroke-width="2">'+
      '<ellipse cx="32" cy="42" rx="18" ry="11" transform="rotate(34 32 42)"/><ellipse cx="68" cy="42" rx="18" ry="11" transform="rotate(-34 68 42)"/>'+
      '<ellipse cx="37" cy="62" rx="12" ry="7" transform="rotate(-28 37 62)"/><ellipse cx="63" cy="62" rx="12" ry="7" transform="rotate(28 63 62)"/>'+
    '</g>'+
    '<path d="M44 82 L43 92 M56 82 L57 92" stroke="#e8b89a" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path d="M64 60 L78 44" stroke="#c29a3f" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M50 48 C42 50 37 68 32 82 Q50 88 68 82 C63 68 58 50 50 48 Z" fill="#f7b6d8" stroke="#e48ab8" stroke-width="2.5" stroke-linejoin="round"/>'+
    '<path d="M46 56 L36 66 M54 56 L64 60" stroke="#fde3cf" stroke-width="3.5" stroke-linecap="round"/>'+
    `<path d="${star5(80,41,7)}" fill="#fde58a" stroke="#e8b73e" stroke-width="1.5" stroke-linejoin="round"/>`+
    '<circle cx="50" cy="34" r="13" fill="#fde3cf" stroke="#e0b49a" stroke-width="2"/>'+
    '<g fill="#f2c45a" stroke="#dca636" stroke-width="1.5"><circle cx="50" cy="17" r="6"/><path d="M36 38 C32 18 68 18 64 38 C61 29 55 27 50 30 C45 27 39 29 36 38 Z"/></g>'+
    '<g fill="#2c4a45"><circle cx="45" cy="36" r="1.8"/><circle cx="55" cy="36" r="1.8"/></g>'+
    '<g fill="#f7a8c8" opacity=".75"><ellipse cx="42" cy="41" rx="3" ry="1.8"/><ellipse cx="58" cy="41" rx="3" ry="1.8"/></g>'+
    '<path d="M47 41 Q50 44 53 41" fill="none" stroke="#c0606f" stroke-width="1.3" stroke-linecap="round"/>'+
    `<g fill="#f2c45a"><path d="${spk(16,22,4)}"/><path d="${spk(88,72,3.5)}"/></g>`+
  '</svg>',

  // mushroom: plump spotted toadstool with a shy smile and a grass tuft
  mushroom:'<svg viewBox="0 0 100 100">'+
    '<path d="M36 60 C33 74 33 84 37 90 L63 90 C67 84 67 74 64 60 Z" fill="#fff5e8" stroke="#d9c0a6" stroke-width="2.5" stroke-linejoin="round"/>'+
    '<path d="M10 58 C10 30 29 14 50 14 C71 14 90 30 90 58 C90 66 10 66 10 58 Z" fill="#f4897e" stroke="#cf5f58" stroke-width="3" stroke-linejoin="round"/>'+
    '<g fill="#fffaf2"><ellipse cx="50" cy="26" rx="8" ry="5"/><ellipse cx="28" cy="40" rx="6" ry="5"/><ellipse cx="70" cy="38" rx="7" ry="5.5"/><circle cx="46" cy="47" r="4"/><circle cx="82" cy="54" r="3"/><circle cx="18" cy="55" r="2.5"/></g>'+
    '<g fill="#2c4a45"><circle cx="44" cy="74" r="2.2"/><circle cx="56" cy="74" r="2.2"/></g>'+
    '<g fill="#f7a8a0" opacity=".7"><ellipse cx="40" cy="79" rx="3" ry="1.8"/><ellipse cx="60" cy="79" rx="3" ry="1.8"/></g>'+
    '<path d="M47 79 Q50 82 53 79" fill="none" stroke="#8f6f60" stroke-width="1.3" stroke-linecap="round"/>'+
    '<path d="M22 92 Q26 82 28 92 Q32 84 34 92 M66 92 Q68 84 72 92 Q74 82 78 92" fill="none" stroke="#5fb08f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path d="M18 92 L82 92" stroke="#5fb08f" stroke-width="3" stroke-linecap="round"/>'+
  '</svg>',

  // glow-dots: a little swarm of glowing fairy lights
  'glow-dots':'<svg viewBox="0 0 100 100">'+
    '<defs><radialGradient id="glow-y"><stop offset=".25" stop-color="#ffe066"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient>'+
      '<radialGradient id="glow-p"><stop offset=".25" stop-color="#f7a6d2"/><stop offset="1" stop-color="#f7a6d2" stop-opacity="0"/></radialGradient></defs>'+
    '<g fill="url(#glow-y)"><circle cx="32" cy="34" r="22"/><circle cx="70" cy="68" r="18"/><circle cx="78" cy="22" r="12"/></g>'+
    '<g fill="url(#glow-p)"><circle cx="62" cy="42" r="15"/><circle cx="26" cy="72" r="16"/></g>'+
    '<g fill="#fffbe0" stroke="#f0c440" stroke-width="2"><circle cx="32" cy="34" r="6.5"/><circle cx="70" cy="68" r="5.5"/><circle cx="78" cy="22" r="3.5"/></g>'+
    '<g fill="#fff0f8" stroke="#e48ab8" stroke-width="2"><circle cx="62" cy="42" r="4.5"/><circle cx="26" cy="72" r="5"/></g>'+
    `<g fill="#3fae8f"><path d="${spk(50,58,4)}"/><path d="${spk(14,14,3)}"/><path d="${spk(88,88,3.5)}"/><path d="${spk(48,90,2.5)}"/></g>`+
  '</svg>',

  // ---- Wonderland ----
  // teacup: tilted cup with hearts, saucer and curly steam
  teacup:'<svg viewBox="0 0 100 100">'+
    '<path d="M42 30 C34 22 46 16 40 6 M58 30 C50 22 62 16 56 8" fill="none" stroke="#c9b1d6" stroke-width="3" stroke-linecap="round"/>'+
    '<g transform="rotate(-6 50 60)" stroke="#2b6f8a" stroke-width="3" stroke-linejoin="round">'+
      '<ellipse cx="50" cy="84" rx="40" ry="9" fill="#fffaf0"/>'+
      '<ellipse cx="50" cy="82" rx="20" ry="4" fill="#d9ebf0" stroke-width="1.5"/>'+
      '<path d="M77 48 C93 46 94 68 74 70" fill="none" stroke-width="6"/>'+
      '<path d="M20 42 L80 42 C80 64 68 80 50 80 C32 80 20 64 20 42 Z" fill="#fffaf0"/>'+
      '<ellipse cx="50" cy="42" rx="30" ry="6" fill="#c98a5a"/>'+
      '<path d="M24 54 C40 58 60 58 76 54" fill="none" stroke="#e0b93f" stroke-width="2"/>'+
    '</g>'+
    '<g fill="#c8324f" transform="rotate(-6 50 60)">'+
      [36,50,64].map(x=>`<path d="M${x} 70 C${x-7} 65 ${x-5} 59 ${x} 62 C${x+5} 59 ${x+7} 65 ${x} 70 Z"/>`).join('')+
    '</g>'+
  '</svg>',

  // card-suits: heart, spade, diamond and club
  'card-suits':'<svg viewBox="0 0 100 100"><g stroke-linejoin="round" stroke-width="2.5">'+
    '<path d="M28 44 C16 36 11 29 11 23 C11 17 16 13 20 13 C24 13 27 16 28 19 C29 16 32 13 36 13 C40 13 45 17 45 23 C45 29 40 36 28 44 Z" fill="#c8324f" stroke="#9c1f3a"/>'+
    '<g fill="#3b2a33" stroke="#3b2a33"><path d="M72 10 C84 18 89 25 89 31 C89 37 84 40 80 40 C76 40 73 37 72 34 C71 37 68 40 64 40 C60 40 55 37 55 31 C55 25 60 18 72 10 Z"/><path d="M72 34 L67 46 L77 46 Z"/></g>'+
    '<path d="M28 54 L41 72 L28 90 L15 72 Z" fill="#c8324f" stroke="#9c1f3a"/>'+
    '<g fill="#3b2a33" stroke="#3b2a33"><circle cx="72" cy="62" r="7"/><circle cx="64" cy="74" r="7"/><circle cx="80" cy="74" r="7"/><path d="M72 70 L66 90 L78 90 Z"/></g>'+
    '<g fill="#fff" opacity=".5" stroke="none"><ellipse cx="19" cy="21" rx="3.5" ry="2.2" transform="rotate(-35 19 21)"/><ellipse cx="24" cy="64" rx="2" ry="4" transform="rotate(35 24 64)"/></g>'+
  '</g></svg>',

  // pocket-watch: gold watch on a dotted chain, hands at ten to two
  'pocket-watch':'<svg viewBox="0 0 100 100">'+
    '<path d="M50 8 C30 2 14 10 8 26" fill="none" stroke="#c9a052" stroke-width="3.5" stroke-dasharray="0 6" stroke-linecap="round"/>'+
    '<circle cx="50" cy="10" r="5.5" fill="none" stroke="#c9a052" stroke-width="3"/>'+
    '<rect x="44" y="15" width="12" height="9" rx="2.5" fill="#e8c06a" stroke="#a8842f" stroke-width="2"/>'+
    '<circle cx="50" cy="58" r="35" fill="#e8c06a" stroke="#a8842f" stroke-width="3"/>'+
    '<circle cx="50" cy="58" r="28" fill="#fffaf0" stroke="#c9a052" stroke-width="2"/>'+
    '<g stroke="#3b2a33" stroke-width="2" stroke-linecap="round">'+
      Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,l=i%3?3:6;return `<path d="M${f1(50+24*Math.sin(a))} ${f1(58-24*Math.cos(a))} L${f1(50+(24-l)*Math.sin(a))} ${f1(58-(24-l)*Math.cos(a))}"/>`;}).join('')+
    '</g>'+
    '<path d="M50 58 L39 52 M50 58 L62 42" stroke="#a82a45" stroke-width="3" stroke-linecap="round"/>'+
    '<circle cx="50" cy="58" r="3" fill="#a82a45"/>'+
    '<path d="M28 46 A24 24 0 0 1 40 36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>'+
  '</svg>',

  // swirl: the rabbit hole, a widening two-tone spiral
  swirl:'<svg viewBox="0 0 100 100">'+
    (d=>`<path d="${d}" fill="none" stroke="#2b6f8a" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f7a8c8" stroke-width="2.5" stroke-linecap="round"/>`)(
      'M50 50'+[5,10,15,20,25,30,35,40].map((r,i)=>` A${r} ${r} 0 0 1 ${i%2?50-r:55+r} 50`).join(''))+
    `<g fill="#e0b93f"><path d="${spk(86,14,6)}"/><path d="${spk(14,88,5)}"/></g>`+
  '</svg>',

  // key: gold key with a heart bow and a ruby heart inside
  key:'<svg viewBox="0 0 100 100"><g transform="rotate(-35 50 50) translate(2 0)" stroke="#a8842f" stroke-width="2.5" stroke-linejoin="round">'+
    '<path d="M40 46 L88 46 L88 54 L40 54 Z M76 54 L76 66 L82 66 L82 54 M86 54 L86 62 L90 62 L90 54" fill="#e8c06a"/>'+
    '<rect x="40" y="42" width="5" height="16" rx="1.5" fill="#d9ac5c"/>'+
    '<path d="M24 70 C10 60 4 50 4 42 C4 33 11 28 17 28 C22 28 25 31 24 35 C25 31 28 28 33 28 C39 28 44 33 44 42 C44 50 38 60 24 70 Z" transform="rotate(-90 24 49)" fill="#e8c06a"/>'+
    '<path d="M24 59 C17 54 14 50 14 46 C14 42 17 40 20 40 C22 40 23.5 41.5 24 43 C24.5 41.5 26 40 28 40 C31 40 34 42 34 46 C34 50 31 54 24 59 Z" transform="rotate(-90 24 49)" fill="#c8324f" stroke="#9c1f3a" stroke-width="1.5"/>'+
  '</g></svg>',

  // ---- Legos: chunky toy bricks in four colours and sizes ----
  'brick-red':brick(4,2,['#e3342f','#ff6b5e','#b01e1e','#7d1414']),
  'brick-blue':brick(2,2,['#1d6fd6','#4f95ef','#1453a6','#0e3d7a']),
  'brick-yellow':brick(3,2,['#ffcc1f','#ffe066','#e0a800','#9a7000']),
  'brick-green':brick(2,1,['#2fa84f','#5cc977','#1f7f3a','#155c29']),
};

// Deterministic slots: [left %, top %, size vmin, drift class]. Kept toward the edges so the
// paper cards in the middle stay clean; card backgrounds are opaque anyway.
const SLOTS=[[3,6,14,1],[82,4,12,2],[12,30,8,3],[88,26,10,1],[2,52,11,2],[90,50,9,3],
  [8,76,13,3],[80,74,14,1],[44,2,7,2],[30,88,8,1],[62,90,9,2],[94,90,7,3],[22,16,6,2]];

const NS='http://www.w3.org/2000/svg';
export function renderArt(container,themeId){
  if(!container)return;
  container.replaceChildren();
  const names=getTheme(themeId).art.filter(n=>PIECES[n]);
  if(!names.length)return;
  const parser=new DOMParser();
  SLOTS.forEach(([x,y,s,f],i)=>{
    const svg=parser.parseFromString(PIECES[names[i%names.length]].replace('<svg ',`<svg xmlns="${NS}" `),'image/svg+xml').documentElement;
    if(svg.namespaceURI!==NS)return;
    const piece=document.createElement('div');
    piece.className='piece float f'+f;
    piece.style.left=x+'%';piece.style.top=y+'%';piece.style.width=s+'vmin';
    piece.style.animationDelay=(-i*1.7).toFixed(1)+'s';
    piece.append(document.importNode(svg,true));
    container.append(piece);
  });
}
