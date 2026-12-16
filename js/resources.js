import {load,save,esc} from './store.js';
const link=t=>esc(t).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
export function mountResources(el){
 const draw=()=>{const L=load().mynotes||[];el.querySelector('#ml').innerHTML=L.length?L.map(n=>`<div class="mn"><div><b>${esc(n.t)}</b><p>${link(n.b||'')}</p></div><button class="x" data-x="${n.id}" aria-label="Delete note" type="button">×</button></div>`).join(''):'<p class="lead">No notes yet. Save useful links or short reminders here.</p>';
  el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const s=load();s.mynotes=(s.mynotes||[]).filter(x=>x.id!==b.dataset.x);save(s);draw()})};
 el.innerHTML='<h1>Resources</h1><p class="lead">Trusted free sources and your own notes in one place.</p><div id="lib"></div><section class="card"><h2>My notes and links</h2><form id="mf" class="mform"><input id="mt" aria-label="Title" placeholder="Title" maxlength="80" required><textarea id="mb" aria-label="Note or link" placeholder="Write a note or paste a link" rows="3" maxlength="1500"></textarea><button class="btn main" type="submit">Save</button></form><div id="ml"></div></section>';
 window.AcornX?.library(el.querySelector('#lib'));
 el.querySelector('#mf').onsubmit=e=>{e.preventDefault();const t=el.querySelector('#mt').value.trim(),b=el.querySelector('#mb').value.trim();if(!t)return;const s=load();(s.mynotes=s.mynotes||[]).unshift({id:Math.random().toString(36).slice(2,8),t,b,at:Date.now()});save(s);e.target.reset();draw()};draw()}
