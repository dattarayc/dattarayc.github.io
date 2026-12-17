// Safe lightweight text formatting. Pure parser (parseRich/stripRich) + thin DOM builder (renderRich).
// Syntax: blank line = paragraph, newline = <br>, **bold**, *italic*, {color}text{/color}, \* \{ escapes.
// Never interprets HTML; renderRich only uses createElement/createTextNode.
export const COLORS=['pink','purple','gold','blue','green','red','teal','gray'];
export const MAX_DEPTH=6,MAX_NODES=500;
const WS=/\s/;

// Inline parser for a single paragraph. Returns child nodes; unmatched markers become literal text.
function inline(s,lim,budget){
  const root={kind:'root',marker:'',c:[]},stack=[root];
  const top=()=>stack[stack.length-1];
  const take=()=>budget.n<lim.maxNodes&&(budget.n++,true);
  const text=v=>{const c=top().c,l=c[c.length-1];if(l&&l.t==='text'){l.v+=v;return true}if(!take())return false;c.push({t:'text',v});return true};
  const has=k=>stack.some(f=>f.kind===k);
  const canOpen=i=>i<s.length&&!WS.test(s[i])&&stack.length-1<lim.maxDepth;
  const close=()=>{const f=stack.pop(),n=f.kind==='strong'||f.kind==='em'?{t:f.kind,c:f.c}:{t:'span',color:f.kind.slice(2),c:f.c};top().c.push(n)};
  const open=(kind,marker)=>{if(!take())return false;stack.push({kind,marker,c:[]});return true};
  let i=0;
  while(i<s.length){
    const ch=s[i];
    if(budget.n>=lim.maxNodes)break;
    if(ch==='\\'&&(s[i+1]==='*'||s[i+1]==='{'||s[i+1]==='\\')){text(s[i+1]);i+=2;continue}
    if(ch==='\n'){if(take())top().c.push({t:'br'});i++;continue}
    if(ch==='*'){
      const dbl=s[i+1]==='*',prevOk=i>0&&!WS.test(s[i-1]);
      // "***" closing an em that sits inside a strong: close the em with the first star
      if(dbl&&s[i+2]==='*'&&top().kind==='em'&&prevOk&&stack.length>1&&stack[stack.length-2].kind==='strong'){close();i++;continue}
      const kind=dbl?'strong':'em',len=dbl?2:1,marker=dbl?'**':'*';
      if(top().kind===kind&&prevOk&&top().c.length){close();i+=len;continue}
      if(!has(kind)&&canOpen(i+len)){if(open(kind,marker)){i+=len;continue}}
      text(marker);i+=len;continue;
    }
    if(ch==='{'){
      const m=/^\{(\/?)([a-z]+)\}/.exec(s.slice(i,i+12));
      if(m&&COLORS.includes(m[2])){
        const kind='c-'+m[2];
        if(m[1]){if(top().kind===kind&&top().c.length){close();i+=m[0].length;continue}}
        else if(stack.length-1<lim.maxDepth&&open(kind,m[0])){i+=m[0].length;continue}
        text(m[0]);i+=m[0].length;continue;
      }
    }
    // plain run up to the next special character
    let j=i+1;while(j<s.length&&s[j]!=='*'&&s[j]!=='{'&&s[j]!=='\\'&&s[j]!=='\n')j++;
    text(s.slice(i,j));i=j;
  }
  // unwind unterminated frames: marker becomes literal text, children flow into the parent
  while(stack.length>1){
    const f=stack.pop(),p=top();
    const lead={t:'text',v:f.marker};
    const prev=p.c[p.c.length-1];
    if(prev&&prev.t==='text'){prev.v+=f.marker}else p.c.push(lead);
    for(const n of f.c){const l=p.c[p.c.length-1];if(n.t==='text'&&l&&l.t==='text')l.v+=n.v;else p.c.push(n)}
  }
  return root.c;
}

export function parseRich(input,opts){
  const lim={maxDepth:MAX_DEPTH,maxNodes:MAX_NODES,...opts};
  const src=typeof input==='string'?input:'';
  const budget={n:0},out=[];
  for(const raw of src.replace(/\r\n?/g,'\n').split(/\n(?:[ \t]*\n)+/)){
    const s=raw.trim();
    if(!s)continue;
    if(budget.n>=lim.maxNodes)break;
    budget.n++;
    out.push({t:'p',c:inline(s,lim,budget)});
  }
  return {t:'root',c:out};
}

const plain=n=>n.t==='text'?n.v:n.t==='br'?'\n':n.c.map(plain).join('');
export function stripRich(input){
  const tree=parseRich(input,{maxNodes:Infinity,maxDepth:50});
  return tree.c.map(plain).join('\n\n');
}

export function renderRich(container,input,doc=document){
  container.textContent='';
  const build=n=>{
    if(n.t==='text')return doc.createTextNode(n.v);
    const el=doc.createElement(n.t==='span'?'span':n.t);
    if(n.t==='span')el.className='c-'+n.color;
    for(const k of n.c||[])el.appendChild(build(k));
    return el;
  };
  for(const p of parseRich(input).c)container.appendChild(build(p));
}
