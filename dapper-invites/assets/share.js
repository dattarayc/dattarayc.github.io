// Pure helpers for sharing a private invitation link by WhatsApp / SMS.
// Only a title and a link are ever accepted, so a venue/address cannot leak into a message.
export const digits=p=>String(p??'').replace(/\D+/g,'');
// Numbers saved without a "+" are assumed to be US/Canada (country code 1) when they have 10 digits.
export const DEFAULT_COUNTRY_CODE='1';
export const COUNTRY_NOTE='Add the country code (+...) to message this number.';
// International digits for wa.me: "+..." as given; 10 digits => default country; 11 digits starting with it; else '' (no link).
export function waNumber(phone){
  const p=String(phone??'').trim(),d=digits(p);
  if(p.startsWith('+'))return d.length>=7&&d.length<=15?d:'';
  if(d.length===10)return DEFAULT_COUNTRY_CODE+d;
  if(d.length===11&&d.startsWith(DEFAULT_COUNTRY_CODE))return d;
  return '';
}
export const waLink=(phone,text)=>{const n=waNumber(phone);return n?'https://wa.me/'+n+'?text='+encodeURIComponent(text):''};
export function smsLink(phone,text){
  const p=String(phone??'').trim(),plus=p.startsWith('+')?'+':'';
  return 'sms:'+plus+digits(p)+'?&body='+encodeURIComponent(text);
}
export const inviteText=(title,link,template='')=>{
  const t=typeof template==='string'?template.trim():'';
  if(!t)return `You're invited to ${title}! Here is your private invitation link: ${link}`;
  const has=t.includes('{link}');
  const out=t.replace(/\{(link|title)\}/g,(_,k)=>k==='link'?link:String(title));   // function replacer: no $-pattern expansion
  return has?out:out+'\n'+link;
};
export const previewInviteText=(title,template,slug='your-event')=>inviteText(title,'https://dattarayc.github.io/dapper-invites/'+slug+'/#abc123xyz9',template);
export const updateText=title=>`There is an update to the ${title} invitation. Please open your invitation link to see the latest details.`;
// Friendly RSVP nudge for families who have not answered (or said maybe). Without a link (legacy invites) it points to the link already sent.
export const reminderText=(title,link)=>link
  ?`Hi! Just a friendly reminder to RSVP for ${title}. Here is your private invitation link: ${link}`
  :`Hi! Just a friendly reminder to RSVP for ${title}. Please open the invitation link we sent you.`;
export const notifyKind=status=>status==='pending'||status==='maybe'?'reminder':'update';
export const canMessage=row=>!!(row&&String(row.phone??'').trim()&&['whatsapp','sms'].includes(row.contact_pref)&&row.consent_at&&(row.contact_pref!=='whatsapp'||waNumber(row.phone)));
