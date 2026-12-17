import {api,$,el,BASE,demoEvent} from './config.js';import {toCsv} from './csv.js';import {THEMES,getTheme} from './themes.js';import {icon} from './icons.js';import {renderRich,stripRich,COLORS} from './rich.js';import {waLink,smsLink,inviteText,previewInviteText,updateText,reminderText,notifyKind,canMessage,waNumber,COUNTRY_NOTE} from './share.js';
let key='',events=[],guests=[],slug='';const fields=['title','subtitle','date','location','deadline','story','announcement','share_message','timezone','duration_minutes'];const msg=t=>{$('#status').textContent=t;};let pending=null;
const shareMsg=()=>($('#share_message')?.value??'');
function syncShare(){const v=shareMsg();$('#smCount').textContent=v.length+' / 600';$('#smPreview').textContent=previewInviteText(($('#title').value.trim()||'the party'),v,$('#slug').value.trim()||undefined)}
const title=()=>(events.find(e=>e.slug===slug)||{}).title||'the party';
function buildThemeCards(){const root=$('#themeCards');for(const t of THEMES){const d=el('div',null,'theme-card'),i=el('input'),l=el('label'),chips=el('span',null,'chips');i.type='radio';i.name='theme';i.id='theme-'+t.id;i.value=t.id;l.htmlFor=i.id;for(const c of t.swatch){const ch=el('span',null,'chip');ch.style.background=c;chips.append(ch)}l.append(chips,el('span',t.label));d.append(i,l);root.append(d)}}
buildThemeCards();
function richTools(id){const ta=$('#'+id),max=ta.maxLength,bar=el('div',null,'rtools'),meta=el('div',null,'rmeta'),count=el('span',null,'rcount'),prev=el('div',null,'rich preview');prev.setAttribute('aria-live','polite');bar.setAttribute('role','group');bar.setAttribute('aria-label',(id==='story'?'Story':'Announcement')+' formatting');
const sync=()=>{count.textContent=ta.value.length+' / '+max;renderRich(prev,ta.value)};
const apply=(text,s,e,a,b)=>{if(ta.value.length-(e-s)+text.length>max){count.textContent='Over the '+max+' character limit: shorten the text first';return}ta.focus();ta.setRangeText(text,s,e,'preserve');ta.setSelectionRange(a,b);ta.dispatchEvent(new Event('input',{bubbles:true}))};
const wrap=(o,c)=>()=>{const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e);apply(o+sel+c,s,e,s+o.length,s+o.length+sel.length)};
const btn=(label,title,cls,fn,content)=>{const b=el('button',content||null,cls);b.type='button';b.title=title;b.setAttribute('aria-label',label);b.onmousedown=ev=>ev.preventDefault();b.onclick=fn;bar.append(b);return b};
btn('Bold','Bold (**text**)','tb tb-b',wrap('**','**'),'B');
btn('Italic','Italic (*text*)','tb tb-i',wrap('*','*'),'I');
for(const c of COLORS){const b=btn(c[0].toUpperCase()+c.slice(1)+' text color','Color: '+c,'',wrap('{'+c+'}','{/'+c+'}'));b.append(el('span',null,'sw sw-'+c))}
btn('Clear formatting','Clear formatting (selection, or the whole field if nothing is selected)','clear',()=>{let s=ta.selectionStart,e=ta.selectionEnd;if(s===e){s=0;e=ta.value.length}const t=stripRich(ta.value.slice(s,e));apply(t,s,e,s,s+t.length)},'Clear');
const hint=el('p','Enter = new line, blank line = new paragraph, **bold**, *italic*, colors via the dots','hint');meta.append(hint,count);
ta.after(bar,meta,prev);ta.addEventListener('input',sync);sync()}
for(const id of ['story','announcement'])richTools(id);
const syncRich=()=>{for(const id of ['story','announcement'])$('#'+id).dispatchEvent(new Event('input'))};
const setTheme=id=>{$('#theme-'+getTheme(id).id).checked=true};const getChosenTheme=()=>(document.querySelector('input[name=theme]:checked')||{}).value||THEMES[0].id;
function openUrl(u,tab){const a=el('a');a.href=u;if(tab){a.target='_blank';a.rel='noopener noreferrer'}document.body.append(a);a.click();a.remove()}
let toastTimer=0;
function toast(text,actionLabel,onAction){let t=$('#toast');if(!t){t=el('div',null,'toast');t.id='toast';t.hidden=true;t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.append(t)}
clearTimeout(toastTimer);const span=el('span',text),kids=[span];if(actionLabel){const b=el('button',actionLabel,'small');b.type='button';b.onclick=async()=>{b.disabled=true;try{await onAction(span)}finally{b.disabled=false}};kids.push(b)}
t.replaceChildren(...kids);t.hidden=false;toastTimer=setTimeout(()=>{t.hidden=true;t.replaceChildren()},6000)}
// Starts the clipboard write synchronously (inside the click gesture, needed by Safari/iOS); the text may still be a pending promise. Resolves true/false.
function copyLater(textPromise){try{
if(window.ClipboardItem&&navigator.clipboard?.write)return navigator.clipboard.write([new ClipboardItem({'text/plain':textPromise.then(t=>new Blob([t],{type:'text/plain'}))})]).then(()=>true,()=>false);
return textPromise.then(t=>navigator.clipboard.writeText(t)).then(()=>true,()=>false)}catch{return Promise.resolve(false)}}
const run=fn=>async e=>{e?.preventDefault();try{await fn(e)}catch(x){msg(x.message);alert(x.message)}};
async function loadEvents(selected){events=await api('/admin/events',key);const select=$('#events');select.replaceChildren();for(const e of events){const o=el('option',e.title);o.value=e.slug;select.append(o)}if(events.length){select.value=selected||events[0].slug;await choose(select.value)}else newEvent();}
function newEvent(){queueMicrotask(syncShare);slug='';$('#slug').readOnly=false;$('#slug').value='';for(const f of fields)$('#'+f).value=['date','location'].includes(f)?'':demoEvent[f]||'';setTheme(demoEvent.theme);syncRich();$('#music').checked=true;$('#manage').hidden=true;$('#gallery').hidden=true;$('#linkBox').hidden=true;}
async function choose(s){queueMicrotask(syncShare);const e=events.find(x=>x.slug===s);if(!e)return;slug=s;$('#slug').value=s;$('#slug').readOnly=true;for(const f of fields)$('#'+f).value=e[f]||'';setTheme(e.theme);syncRich();$('#music').checked=e.music!==false;$('#manage').hidden=false;$('#gallery').hidden=false;$('#linkBox').hidden=true;await refresh();await photos();}
$('#login').onsubmit=run(async()=>{key=$('#key').value.trim();await loadEvents();$('#key').value='';$('#studio').hidden=false;msg('Host studio unlocked. Key stays in memory for this tab.');});
$('#events').onchange=run(()=>choose($('#events').value));$('#new').onclick=newEvent;
$('#eventForm').onsubmit=run(async()=>{const s=$('#slug').value.trim(),b=Object.fromEntries(fields.map(f=>[f,$('#'+f).value]));b.duration_minutes=Number(b.duration_minutes);b.theme=getChosenTheme();b.music=$('#music').checked;if(!$('#slug').readOnly&&events.some(e=>e.slug===s))throw Error('An event with this slug already exists. Choose it from the list to edit.');if(b.date&&!/(Z|[+-]\d{2}:\d{2})$/.test(b.date))throw Error('Date needs an offset, e.g. 2027-01-10T12:00:00-08:00');await api('/admin/events/'+s+($('#slug').readOnly?'':'?create=1'),key,'PUT',b);await loadEvents(s);msg('Event saved.');});
$('#logout').onclick=()=>{key='';location.reload()};
function showLink(token,phone){pending={link:location.origin+BASE+slug+'/#'+token,phone:phone||''};$('#link').value=pending.link;for(const id of ['#wa','#sms']){const b=$(id),bad=id==='#wa'&&pending.phone&&!waNumber(pending.phone);b.disabled=!pending.phone||bad;b.title=!pending.phone?'No phone number for this guest':bad?COUNTRY_NOTE:''}$('#linkBox').hidden=false;}
$('#addGuest').onsubmit=run(async()=>{const phone=$('#phone').value.trim(),name=$('#name').value.trim(),first=$('#first_name').value.trim(),pref=document.querySelector('input[name=pref]:checked').value,consent=$('#consent').checked;
if(phone.replace(/\D/g,'').length<7)throw Error('Enter a phone number with at least 7 digits.');
if(pref!=='none'&&!consent)throw Error('Tick the box to confirm they agreed to be messaged, or choose None.');
const body={max_guests:Number($('#max').value),contact_pref:pref};body.phone=phone;if(name)body.name=name;if(first)body.first_name=first;if(pref!=='none')body.consent=true;
let x;try{x=await api('/admin/guests/'+slug,key,'POST',body)}catch(e){if(e.status===409)throw Error('That phone number is already invited for this event. Use "New link" on the existing row instead.');throw e}
showLink(x.token,phone);$('#addGuest').reset();await refresh();});
$('#copy').onclick=run(async()=>{if(!pending)return;await navigator.clipboard.writeText(inviteText(title(),pending.link,shareMsg()));msg('Invite text copied (message and private link).');});
$('#copyLink').onclick=run(async()=>{await navigator.clipboard.writeText($('#link').value);msg('Private link copied.');});
for(const id of ['#share_message','#title','#slug'])$(id).addEventListener('input',syncShare);
$('#wa').onclick=()=>{if(pending?.phone&&waNumber(pending.phone))openUrl(waLink(pending.phone,inviteText(title(),pending.link,shareMsg())),true)};
$('#sms').onclick=()=>{if(pending?.phone)openUrl(smsLink(pending.phone,inviteText(title(),pending.link,shareMsg())),false)};
async function refresh(){guests=await api('/admin/guests/'+slug,key);const mb=guests.filter(g=>g.status==='maybe'),tent=mb.reduce((n,g)=>n+g.adults+g.kids,0),yes=guests.filter(g=>g.status==='yes'),a=yes.reduce((n,g)=>n+g.adults,0),k=yes.reduce((n,g)=>n+g.kids,0);$('#metrics').replaceChildren(...[['Families',guests.length],['Accepted',yes.length],['Pending',guests.filter(g=>g.status==='pending').length],['Maybe',guests.filter(g=>g.status==='maybe').length],['Declined',guests.filter(g=>g.status==='no').length],['Adults',a],['Children',k],['Confirmed total',a+k],['Tentative guests',tent]].map(([l,v])=>{const d=el('div',null,'metric');d.append(el('strong',v),el('span',l));return d}));const root=$('#guestRows');root.replaceChildren();for(const g of guests)root.append(guestCard(g))}
const chip=(t,c)=>el('span',t,'badge'+(c?' '+c:''));
const STATUS={yes:'Yes',no:'No',maybe:'Maybe',pending:'Pending'};
function iconBtn(name,label,cls){const b=el('button',null,'icon-btn'+(cls?' '+cls:''));b.type='button';b.title=label;b.setAttribute('aria-label',label);b.append(icon(name));return b}
function guestCard(g){const li=el('li',null,'guest'),who=g.name||g.first_name||g.phone||'this guest';
const id=el('div',null,'g-id'),fam=g.name?el('strong',g.name,'g-family'):el('strong','— not entered yet —','g-family empty');id.append(fam);if(g.first_name)id.append(el('span',g.first_name,'g-first'));if(g.phone)id.append(el('span',g.phone,'g-phone'));
const info=el('div',null,'g-info'),chips=el('div',null,'chips-row');chips.append(chip(STATUS[g.status]||g.status,'st-'+g.status),chip('Adults '+g.adults+' · Kids '+g.kids),chip(g.viewed?'Viewed':'Not opened',g.viewed?'viewed':'unseen'),chip(({whatsapp:'WhatsApp',sms:'Text'})[g.contact_pref]||'None'));info.append(chips);
const note=[g.wish&&'Wish: '+g.wish,g.dietary&&'Dietary: '+g.dietary].filter(Boolean).join(' · ');if(note)info.append(el('p',note,'g-note'));
const box=el('div',null,'g-actions'),notify=iconBtn('bell','Notify'),rotate=iconBtn('link','New link for '+who),del=iconBtn('trash','Remove '+who,'danger');
rotate.onclick=run(async()=>{if(!confirm('Revoke previous link and create a new one?'))return;
const tt=title(),tpl=shareMsg(),mk=r=>inviteText(tt,location.origin+BASE+slug+'/#'+r.token,tpl),call=api('/admin/rotate/'+slug+'/'+g.id,key,'POST',{}),copied=copyLater(call.then(mk));
let r;try{r=await call}catch(e){await copied;throw e}
showLink(r.token,g.phone);const text=mk(r);
toast((await copied)?'Copied invite text for '+who:'Could not copy automatically — tap Copy again','Copy again',async span=>{try{await navigator.clipboard.writeText(text);span.textContent='Copied invite text for '+who}catch{span.textContent='Could not copy automatically — tap Copy again'}})});
del.onclick=run(async()=>{if(confirm('Delete family and RSVP?')){await api('/admin/guests/'+slug+'/'+g.id,key,'DELETE');await refresh()}});
const kind=notifyKind(g.status),rem=kind==='reminder',ok=canMessage(g),why=ok?(rem?'Send RSVP reminder to ':'Send update to ')+who:g.contact_pref==='whatsapp'&&g.consent_at&&g.phone&&!waNumber(g.phone)?COUNTRY_NOTE.replace(/\.$/,''):who+' has not agreed to be messaged';notify.title=why;notify.setAttribute('aria-label',ok?(rem?'Send RSVP reminder to ':'Send update to ')+who:'Notify unavailable: '+why);if(!ok)notify.setAttribute('aria-disabled','true');const wa=g.contact_pref==='whatsapp';notify.onclick=run(async()=>{if(!ok){msg(why+'.');return}
if(!rem){const t=updateText(title());openUrl(wa?waLink(g.phone,t):smsLink(g.phone,t),wa);return}
const w=wa?window.open('about:blank','_blank'):null;   // opened synchronously so popup blockers allow it; navigated after the fetch
try{let link='';if(g.has_link){const r=await api('/admin/link/'+slug+'/'+g.id,key);if(r.token)link=location.origin+BASE+slug+'/#'+r.token}
const t=reminderText(title(),link),u=wa?waLink(g.phone,t):smsLink(g.phone,t);
if(!link){const h='No stored link for this family — click the link icon once to create one, then Notify again to include it.';msg(h);toast(h)}
if(w){w.opener=null;w.location.href=u}else openUrl(u,wa)}catch(x){w?.close();throw x}});
box.append(notify,rotate,del);li.append(id,info,box);return li}
$('#refresh').onclick=run(refresh);$('#export').onclick=()=>{const csv=toCsv(['first_name','name','phone','contact_pref','consent_at','status','adults','kids','wish','dietary','viewed','updated'],guests);const a=el('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=slug+'-rsvps.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
async function photos(){const list=await api('/admin/photos/'+slug,key);const root=$('#photoRows');root.replaceChildren();for(const p of list){const d=el('div',null,'row'),b=el('button','Delete','secondary');b.onclick=run(async()=>{if(confirm('Delete this memory?')){await api('/admin/photos/'+slug+'/'+p.id,key,'DELETE');await photos()}});d.append(el('p',p.year+' · '+p.caption),b);root.append(d)}}
async function compress(file){if(file.size>25e6)throw Error('Photo is too large (max 25 MB).');const im=await createImageBitmap(file);const c=document.createElement('canvas');let scale=Math.min(1,1200/Math.max(im.width,im.height));for(let i=0;i<10;i++){c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.76);if(d.length<490000){im.close();return d}scale*=.78}im.close();throw Error('Unable to compress photo');}
$('#upload').onsubmit=run(async()=>{const f=$('#file').files[0];if(!f)throw Error('Select a photo');const data=await compress(f);await api('/admin/photos/'+slug,key,'POST',{year:$('#year').value,caption:$('#caption').value,data});$('#file').value='';await photos();msg('Memory uploaded.');});
