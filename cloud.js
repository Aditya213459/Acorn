// Optional accounts + cloud save for Acorn (email one-time code, Supabase).
(function(){
const C=window.ACORN_CONFIG,S=window.supabase,K='acorn.v1',M='acorn.cloudAt';
const start=()=>{if(window.__acornStarted)return;if(!localStorage.getItem('acorn.skinSet')&&window.AcornX&&window.AcornX.chooseSkin)return window.AcornX.chooseSkin(start);window.__acornStarted=1;const a=document.getElementById('acorn-app');if(!a){dispatchEvent(new Event('acorn:start'));return}const s=document.createElement('script');s.type='module';s.textContent=a.textContent;document.body.appendChild(s)};
if(!(C&&C.supabaseUrl&&C.supabaseAnonKey&&S)){window.AcornCloud=null;addEventListener('DOMContentLoaded',start);return}
const sb=window.__acornSb=window.__acornSb||S.createClient(C.supabaseUrl,C.supabaseAnonKey,{realtime:{params:{eventsPerSecond:5}}});
const raw=Storage.prototype.setItem;let user=null,timer=null,note='';
const local=()=>localStorage.getItem(K);
const hasData=s=>{try{return !!JSON.parse(s).profile}catch{return false}};
async function push(){if(!user||(!local()&&!localStorage.getItem('acorn.x1')))return;try{const at=new Date().toISOString();const{error}=await sb.from('app_state').upsert({user_id:user.id,state:{...JSON.parse(local()||'{}'),__x1:JSON.parse(localStorage.getItem('acorn.x1')||'null')},updated_at:at});if(error)throw error;raw.call(localStorage,M,at);note='Saved online '+new Date().toLocaleTimeString()}catch(e){note='Could not save online: '+(e.message||e)}}
Storage.prototype.setItem=function(k,v){raw.apply(this,arguments);if(this===localStorage&&(k===K||k==='acorn.x1')&&user){clearTimeout(timer);timer=setTimeout(push,3000)}};
async function pull(ask){const{data,error}=await sb.from('app_state').select('state,updated_at').maybeSingle();if(error)throw error;
 if(!data){await push();return false}
 const cur=local(),x1=data.state.__x1,v1={...data.state};delete v1.__x1;const rem=JSON.stringify(v1);if(cur===rem&&(!x1||JSON.stringify(x1)===localStorage.getItem('acorn.x1')))return false;
 const seen=localStorage.getItem(M)||'';
 if(ask&&hasData(cur)&&!confirm('This account already has saved progress online.\n\nOK = use the online copy (replaces what is on this device).\nCancel = keep this device and overwrite the online copy.')){await push();return false}
 if(!ask&&hasData(cur)&&data.updated_at<=seen){await push();return false}
 raw.call(localStorage,K,rem);if(x1)raw.call(localStorage,'acorn.x1',JSON.stringify(x1));raw.call(localStorage,M,data.updated_at);return true}
(async()=>{try{await Promise.race([(async()=>{const{data}=await sb.auth.getSession();user=data.session?.user||null;if(user)await pull(false)})(),new Promise(r=>setTimeout(r,4000))])}catch(e){console.warn('[acorn] cloud',e)}gate()})();
function gate(){if(user||localStorage.getItem('acorn.guest'))return start();
 document.getElementById('splash')?.remove();const g=document.createElement('div');g.id='welcome';
 g.innerHTML='<svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true"><rect x="30" y="3" width="4" height="10" rx="2" style="fill:var(--green-2)"/><path d="M11 29c0-11 9-18 21-18s21 7 21 18z" style="fill:var(--green-2)"/><path d="M15 31h34c0 14-7 25-17 28-10-3-17-14-17-28z" style="fill:var(--green)"/></svg><h1>Welcome to Acorn</h1><p>Plan your study, practise questions and track your progress. Sign in to keep it safe across devices.</p><button class="b main" id="wl-in" type="button">Sign in with email</button><button class="b" id="wl-guest" type="button">Continue without an account</button>';
 document.body.appendChild(g);
 g.querySelector('#wl-in').onclick=()=>window.AcornCloud.open();
 g.querySelector('#wl-guest').onclick=()=>{localStorage.setItem('acorn.guest','1');g.remove();start()};
 sb.auth.onAuthStateChange((ev,ss)=>{if(ev==='SIGNED_IN'&&g.isConnected){user=ss.user;g.remove();if(d.open)d.close();start()}})}
// --- dialog ---
const css='padding:20px;border:1px solid var(--border,#888);border-radius:12px;background:var(--surface,#fff);color:var(--text,inherit);max-width:min(92vw,380px);width:100%';
const d=document.createElement('dialog');d.style.cssText=css;
const inp='width:100%;box-sizing:border-box;padding:10px;margin:8px 0;font:inherit;border:1px solid var(--border,#888);border-radius:8px;background:transparent;color:inherit';
const btn='padding:10px 14px;margin:4px 6px 0 0;font:inherit;border:1px solid var(--border,#888);border-radius:8px;background:transparent;color:inherit;cursor:pointer';
function view(html){d.innerHTML=html;d.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act[b.dataset.a](b))}
const msg=t=>{const m=d.querySelector('#am');if(m)m.textContent=t};
const act={
 close:()=>d.close(),
 send:async()=>{const e=d.querySelector('#em').value.trim();if(!e)return msg('Enter your email.');msg('Sending…');const{error}=await sb.auth.signInWithOtp({email:e,options:{shouldCreateUser:true}});if(error)return msg(error.message);render('code',e)},
 verify:async()=>{const e=d.dataset.email,t=d.querySelector('#cd').value.trim();msg('Checking…');const{data,error}=await sb.auth.verifyOtp({email:e,token:t,type:'email'});if(error)return msg(error.message);user=data.user;try{if(await pull(true)){location.reload();return}}catch(x){return msg(String(x.message||x))}render('in')},
 sync:async()=>{msg('Saving…');await push();render('in')},
 out:async()=>{await sb.auth.signOut();user=null;render('out')},
 wipe:async()=>{if(!confirm('Delete your online copy? Progress on this device stays.'))return;await sb.from('app_state').delete().eq('user_id',user.id);note='Online copy deleted';render('in')}};
function render(m,e){const h=(t)=>`<h2 style="margin:0 0 8px;font-size:1.15rem">${t}</h2>`,x='<p id="am" style="min-height:1.2em;font-size:.9rem;opacity:.8"></p>';
 if(m==='out')view(h('Save online')+'<p style="font-size:.9rem;opacity:.8">Sign in with your email to keep your progress across devices. You get a 6-digit code by email. No password.</p><input id="em" type="email" autocomplete="email" placeholder="you@example.com" style="'+inp+'">'+x+'<button data-a="send" style="'+btn+'">Email me a code</button><button data-a="close" style="'+btn+'">Not now</button>');
 if(m==='code'){d.dataset.email=e;view(h('Enter your code')+'<p style="font-size:.9rem;opacity:.8">We sent a code to '+e.replace(/</g,'&lt;')+'.</p><input id="cd" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" style="'+inp+'">'+x+'<button data-a="verify" style="'+btn+'">Sign in</button><button data-a="close" style="'+btn+'">Cancel</button>')}
 if(m==='in')view(h('Signed in')+'<p style="font-size:.9rem;opacity:.8">'+(user?.email||'').replace(/</g,'&lt;')+'<br>'+(note||'Your progress saves online automatically.')+'</p>'+x+'<button data-a="sync" style="'+btn+'">Save now</button><button data-a="out" style="'+btn+'">Sign out</button><button data-a="wipe" style="'+btn+'">Delete online copy</button><button data-a="close" style="'+btn+'">Close</button>')}
window.AcornCloud={async explain(b){const r=await sb.functions.invoke('explain',{body:b});if(r.error)throw r.error;return r.data},open(){if(!d.isConnected)document.body.appendChild(d);render(user?'in':'out');d.showModal()}};
})();
