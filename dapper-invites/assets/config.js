const PRODUCTION_API='https://dapper-invites.dattatreya-rayc.workers.dev'; // Paste deployed Worker URL here (no trailing slash) at deploy time.
export const API=['localhost','127.0.0.1'].includes(location.hostname)?'http://localhost:8787':PRODUCTION_API;
export const BASE = '/dapper-invites/';
export const demoEvent={title:'Five-ulous!',subtitle:'A magical fifth birthday',date:'2027-01-10T12:00:00-08:00',location:'Pleasanton, California · exact venue to be confirmed',announcement:'A royal animal adventure awaits! Horse rides or a covered petting zoo, depending on the weather.',story:'Five little years. A thousand big adventures. From the first tiny steps to fearless discoveries, every chapter has been a little more magical. Come celebrate the next one with us.',theme:'fairytale',deadline:'',timezone:'America/Los_Angeles',duration_minutes:180};
export async function api(path,key,method='GET',data,signal){
  const err=(m,status)=>Object.assign(Error(m),{status});
  if(!API)throw err('Backend not configured. See README.',0);
  let r;
  try{r=await fetch(API+path,{method,...(signal?{signal}:{}),headers:{Authorization:'Bearer '+key,...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})})}
  catch{throw err('Could not reach the server. Please check your connection and try again.',0)}
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw err(j.error||'Request failed',r.status);
  return j;
}
export const $=s=>document.querySelector(s);
export function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
