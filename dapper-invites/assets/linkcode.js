// Invitation link helpers shared by the studio and the guest page.
// Link hash = <name slug>-<10-char secret code>; the slug is decoration, the code is the secret.
export const CODE_RE=/^[0-9a-hjkmnp-tv-z]{10}$/;
const LEGACY_RE=/^[a-f0-9]{64}$/;

export function nameSlug(name){
  const s=String(name??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30).replace(/-+$/,'');
  return s||'guest';
}

export const buildLinkHash=(name,code)=>nameSlug(name)+'-'+code;

export function parseLinkHash(hash){
  let h=String(hash??'').replace(/^#/,'');
  try{h=decodeURIComponent(h)}catch{return ''}
  h=h.toLowerCase().split(/[&?]/)[0].replace(/[^a-z0-9]+$/,'');
  if(h.startsWith('invite=')){const k=h.slice(7);return LEGACY_RE.test(k)?k:''}
  const code=h.slice(-10);
  if(!CODE_RE.test(code))return '';
  const rest=h.slice(0,-10);
  return rest===''||(rest.endsWith('-')&&/^[a-z0-9-]*$/.test(rest))?code:'';
}
