const X='acorn.x1';
export const load=()=>{try{return JSON.parse(localStorage.getItem(X))||{}}catch{return{}}};
export const save=s=>{try{localStorage.setItem(X,JSON.stringify(s))}catch{}};
export const push=(k,v)=>{const s=load();(s[k]=s[k]||[]).push(v);save(s)};
export const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const get=async u=>(await fetch(u)).json();
export const mdi=t=>String(t).split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((s,i)=>i%2?esc(s):esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/`(.+?)`/g,'<code>$1</code>')).join('');
export const math=el=>{try{window.renderMathInElement&&window.renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false})}catch{}};
export const profile=()=>{let v={};try{v=(JSON.parse(localStorage.getItem('acorn.v1'))||{}).profile||{}}catch{}return{...v,...(load().profile||{})}};

export function mastery(att){const by={};for(const a of att)if(a.ch)(by[a.ch]=by[a.ch]||[]).push(a.correct?1:0);const out={};
 for(const [id,l] of Object.entries(by)){const r=l.slice(-10),n=r.length;let sw=0,s=0;r.forEach((c,i)=>{sw+=i+1;s+=(i+1)*c});out[id]={pct:Math.round(100*(s/sw)*Math.min(1,n/5)),n}}return out}
export const mistakeInfo=v=>typeof v==='number'?{at:v,c:0}:{at:(v&&v.at)||0,c:(v&&v.c)||0};
export function recentChapters(x,n=3){const m={};for(const r of x.recent||[])m[r.id]=Math.max(m[r.id]||0,r.at);for(const a of x.attempts||[])if(a.ch)m[a.ch]=Math.max(m[a.ch]||0,a.at);return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,n).map(e=>e[0])}
