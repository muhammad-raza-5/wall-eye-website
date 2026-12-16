'use strict';
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'Open navigation':'Close navigation');nav.classList.toggle('open',!open)});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu?.setAttribute('aria-expanded','false');nav.classList.remove('open')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
const screens=[
 {key:'home',title:'COMMAND',accent:'CENTRE.',desc:'System status, manual driving and sensing at a glance.'},
 {key:'drive',title:'MANUAL',accent:'DRIVING.',desc:'WASD input, explicit drive activation, speed control and command feedback.'},
 {key:'sensing',title:'SENSING',accent:'DISPLAY.',desc:'Stationary scan controls and a clear view of example sensing outcomes.'},
 {key:'navigation',title:'ROUTE',accent:'NAVIGATION.',desc:'Review a recorded trajectory and the supervised return workflow.'},
 {key:'assistant',title:'AI',accent:'ASSISTANT.',desc:'A limited conversational interface for rover-related questions and validated requests.'},
 {key:'history',title:'SESSION',accent:'HISTORY.',desc:'Review previous experiment records and example session information.'},
 {key:'settings',title:'SYSTEM',accent:'SETTINGS.',desc:'Application appearance, reduced-motion preference and operator options.'}
];
let current=0,theme='dark';const screenImage=document.getElementById('screen-image');
function showScreen(){
 if(!screenImage)return;
 const s=screens[current];screenImage.src='assets/images/'+s.key+'-'+theme+'.webp';
 screenImage.alt='WALL-EYE '+s.key+' screen in '+theme+' mode';
 const heading=document.getElementById('screen-name');heading.replaceChildren(document.createTextNode(s.title+' '));const em=document.createElement('em');em.textContent=s.accent;heading.append(em);
 document.getElementById('screen-description').textContent=s.desc;
 document.getElementById('gallery-label').textContent='RV01 / '+s.key.toUpperCase();
 document.getElementById('screen-count').textContent=String(current+1).padStart(2,'0')+' / 07';
 document.querySelectorAll('[data-screen]').forEach(b=>{const on=b.dataset.screen===s.key;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
 document.querySelectorAll('[data-theme]').forEach(b=>{const on=b.dataset.theme===theme;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
}
document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>{current=screens.findIndex(s=>s.key===b.dataset.screen);showScreen()}));
document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{theme=b.dataset.theme;showScreen()}));
document.getElementById('prev-screen')?.addEventListener('click',()=>{current=(current+screens.length-1)%screens.length;showScreen()});
document.getElementById('next-screen')?.addEventListener('click',()=>{current=(current+1)%screens.length;showScreen()});
const dialog=document.getElementById('image-dialog');document.getElementById('expand-screen')?.addEventListener('click',()=>{const img=document.getElementById('dialog-img');img.src=screenImage.src;img.alt=screenImage.alt;dialog.showModal()});dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const outcomes={detected:['Movement detected','A valid measurement window suggests movement under the tested conditions. This does not identify or locate a person.'],none:['No movement detected','A valid window did not show sufficient movement evidence. This does not establish that the area is empty.'],uncertain:['Inconclusive','The evidence or measurement quality is insufficient to make a decision. Review the quality reason and test conditions.']};
document.querySelectorAll('[data-result]').forEach(b=>b.addEventListener('click',()=>{const [title,copy]=outcomes[b.dataset.result];document.getElementById('result-heading').textContent=title;document.getElementById('result-copy').textContent=copy;document.querySelectorAll('[data-result]').forEach(btn=>{const active=btn===b;btn.classList.toggle('selected',active);btn.setAttribute('aria-pressed',String(active))})}));
