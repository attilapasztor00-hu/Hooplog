const KEY='hooplog-workouts-v3';
const $=id=>document.getElementById(id);
const modal=$('modal'), form=$('workoutForm');
let workouts=JSON.parse(localStorage.getItem(KEY)||'[]');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
$('date').value=today();
function open(){modal.classList.add('open');modal.setAttribute('aria-hidden','false');setTimeout(()=>$('duration').focus(),200)}
function close(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
$('openForm').addEventListener('click',open);$('navAdd').addEventListener('click',open);$('closeForm').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const huDate=s=>new Date(s+'T12:00:00').toLocaleDateString('hu-HU',{year:'numeric',month:'long',day:'numeric',weekday:'long'});
function render(){const total=workouts.reduce((n,w)=>n+Number(w.duration),0);const now=new Date();const start=new Date(now);start.setDate(now.getDate()-((now.getDay()+6)%7));start.setHours(0,0,0,0);const week=workouts.filter(w=>new Date(w.date+'T12:00:00')>=start).length;
$('totalWorkouts').textContent=workouts.length;$('totalMinutes').textContent=total;$('weekWorkouts').textContent=week;$('entryCount').textContent=`${workouts.length} BEJEGYZÉS`;
const root=$('entries');if(!workouts.length){root.innerHTML='<div class="empty"><div class="empty-mark">30</div><strong>Még üres a füzet.</strong><p>Az első edzésed után itt lesz a nyoma.</p></div>';return}
root.innerHTML=workouts.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created).map(w=>`<article class="entry"><div class="entry-top"><span class="entry-date">${huDate(w.date)}</span><span class="entry-duration">${w.duration} PERC <button class="delete" data-delete="${w.id}" aria-label="Edzés törlése">×</button></span></div><h3 class="entry-title">${escapeHtml(w.type)}</h3><div class="entry-meta"><span class="pill">${escapeHtml(w.intensity)} intenzitás</span>${w.focus?`<span class="pill">${escapeHtml(w.focus)}</span>`:''}</div>${w.notes?`<p class="entry-note">${escapeHtml(w.notes)}</p>`:''}</article>`).join('');
root.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>{if(confirm('Biztosan törlöd ezt az edzést?')){workouts=workouts.filter(x=>x.id!==b.dataset.delete);save()}}));}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){localStorage.setItem(KEY,JSON.stringify(workouts));render()}
form.addEventListener('submit',e=>{e.preventDefault();workouts.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),date:$('date').value,type:$('type').value,duration:Number($('duration').value),intensity:$('intensity').value,focus:$('focus').value.trim(),notes:$('notes').value.trim(),created:Date.now()});save();form.reset();$('date').value=today();close()});
render();if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
