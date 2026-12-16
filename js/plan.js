import {load,save,get,esc,profile} from './store.js';
const kd=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const href=t=>t.type==='learn'?`#/learn/${t.ch}`:t.type==='practice'?`#/practice?type=work&ch=${t.ch}&n=3`:t.type==='revise'?'#/revise':t.type==='focus'?'#/focus':'';
export function autoPlan(notes,plan,days,rest,done,srs){const subs=['Physics','Chemistry','Mathematics','Biology'],order=[];
 for(let i=0;i<22;i++)for(const sj of subs){const n=notes.filter(x=>x.subj===sj)[i];if(n)order.push(n)}
 const todo=order.filter(n=>!done[n.id]&&!srs[n.id]);let p=0;const rid=()=>Math.random().toString(36).slice(2,8);
 days.forEach((d,i)=>{const key=kd(d);plan[key]=(plan[key]||[]).filter(t=>!t.auto||t.done);if(d.getDay()===rest)return;const n=todo[p++],add=t=>plan[key].push({id:rid(),auto:true,done:false,...t});
  if(n){add({type:'learn',ch:n.id,t:`Learn: ${n.title}`});add({type:'practice',ch:n.id,t:`Practise: ${n.title} (worked problems)`})}
  add({type:'revise',t:'Revise your due notes'});if(i===6)add({type:'focus',t:'Weekly review: one 25 minute focus session'})});return plan}
export async function mountPlan(el){const notes=await get('data/notes.json');let sel=kd(Date.now());
 const p=profile();
 const week=()=>[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d});
 const draw=()=>{const s=load(),plan=s.plan||{},days=week(),tasks=plan[sel]||[],all=days.flatMap(d=>plan[kd(d)]||[]),dn=all.filter(t=>t.done).length,left=p.examDate?Math.ceil((new Date(p.examDate)-Date.now())/864e5):null;
  el.innerHTML=`<h1>Plan</h1><p class="lead">${all.length?`${dn} of ${all.length} tasks done this week.`:'Plan your week in one tap, then tick tasks off as you go.'}${left>0&&left<400?` ${left} days to your exam.`:''}</p><div class="week" role="group" aria-label="Choose a day">${days.map(d=>{const t=plan[kd(d)]||[],c=t.filter(x=>x.done).length;return `<button type="button" data-d="${kd(d)}" aria-pressed="${kd(d)===sel}"><small>${DN[d.getDay()]}</small><b>${d.getDate()}</b><i>${t.length?c+'/'+t.length:'·'}</i></button>`}).join('')}</div><section class="card" style="margin-top:14px"><h2>${kd(sel)===kd(Date.now())?'Today':new Date(sel+'T00:00').toDateString()}</h2>${tasks.length?`<ul class="tasks">${tasks.map(t=>`<li class="${t.done?'done':''}"><button class="chk" data-t="${t.id}" aria-pressed="${t.done}" aria-label="Mark done: ${esc(t.t)}" type="button">${t.done?'✓':''}</button><span>${esc(t.t)}</span>${href(t)?`<a class="lk" href="${href(t)}">Open</a>`:''}<button class="x" data-x="${t.id}" aria-label="Delete task" type="button">×</button></li>`).join('')}</ul>`:'<p class="lead">No tasks for this day yet.</p>'}<form id="af" class="addf"><input id="ai" aria-label="New task" placeholder="Add a task" maxlength="80"><button class="btn" type="submit">Add</button></form></section><div class="row"><button class="btn main" id="au" type="button">Auto-plan my week</button><a class="btn" href="#/revise">Revision due</a></div>`;
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{sel=b.dataset.d;draw()});
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const s=load(),t=(s.plan[sel]||[]).find(x=>x.id===b.dataset.t);if(t){t.done=!t.done;save(s)}draw()});
  el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const s=load();s.plan[sel]=(s.plan[sel]||[]).filter(x=>x.id!==b.dataset.x);save(s);draw()});
  el.querySelector('#af').onsubmit=e=>{e.preventDefault();const v=el.querySelector('#ai').value.trim();if(!v)return;const s=load();s.plan=s.plan||{};(s.plan[sel]=s.plan[sel]||[]).push({id:Math.random().toString(36).slice(2,8),t:v,type:'custom',done:false});save(s);draw()};
  el.querySelector('#au').onclick=()=>{const s=load();s.plan=autoPlan(notes,s.plan||{},week(),p.restDay,s.revised||{},s.srs||{});save(s);draw()}};draw()}
