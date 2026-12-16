import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
const root=resolve('public'), pages=['index.html','technology.html','interface.html','project.html'];
let checked=0;
for(const page of pages){
 const source=await readFile(resolve(root,page),'utf8');
 assert.match(source,/<h1[\s>]/);assert.match(source,/<meta name="viewport"/);assert.match(source,/<title>[^<]+<\/title>/);
 for(const match of source.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
  const href=match[1];if(/^(https?:|mailto:|tel:)/.test(href))continue;
  const [file,hash]=href.split('#');const target=file?resolve(dirname(resolve(root,page)),file):resolve(root,page);
  try{const info=await stat(target);assert(info.isFile(),'not file '+target);}catch{throw Error('Missing link or asset in '+page+': '+href);}
  if(hash){const content=await readFile(target,'utf8');assert(content.includes('id="'+hash+'"'),'Invalid fragment '+href);}
  checked++;
 }
}
for(const theme of ['dark','light'])for(const screen of ['home','drive','sensing','navigation','assistant','history','settings']){
 assert((await stat(resolve(root,'assets/images/'+screen+'-'+theme+'.webp'))).size>1000);
}
const server=spawn(process.execPath,['scripts/serve.mjs','dist'],{env:{...process.env,PORT:'5184'},stdio:['ignore','pipe','pipe']});
try{
 await new Promise((res,rej)=>{const timeout=setTimeout(()=>rej(new Error('Server did not start')),5000);server.stdout.on('data',d=>{if(d.toString().includes('5184')){clearTimeout(timeout);res()}});server.on('error',rej);server.on('exit',c=>rej(new Error('Server exited '+c)))});
 for(const page of pages){const response=await fetch('http://127.0.0.1:5184/'+page);assert.equal(response.status,200);assert((await response.text()).includes('WALL-EYE'));}
 const img=await fetch('http://127.0.0.1:5184/assets/images/hero.webp');assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/webp');
 const video=await fetch('http://127.0.0.1:5184/assets/images/rover-turntable.mp4',{headers:{range:'bytes=0-99'}});assert.equal(video.status,206);assert.equal((await video.arrayBuffer()).byteLength,100);
 assert.equal((await fetch('http://127.0.0.1:5184/missing')).status,404);
 console.log('PASS: four pages served from production build; '+checked+' internal references, 14 gallery images, local video byte range, missing-page response.');
}finally{server.kill()}

// Exercise the client-side state logic without requiring a browser binary.
import vm from 'node:vm';
function el(dataset={}){
 const attrs={},listeners={},classes=new Set();
 return {dataset,style:{},textContent:'',src:'',alt:'',open:false,children:[],
  classList:{toggle(name,on){on?classes.add(name):classes.delete(name)},remove(name){classes.delete(name)},contains(name){return classes.has(name)}},
  setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]??null},
  addEventListener(n,cb){listeners[n]=cb},click(){listeners.click?.({target:this})},querySelectorAll(){return[]},focus(){},
  replaceChildren(...els){this.children=els},append(x){this.children.push(x)},showModal(){this.open=true},close(){this.open=false}
 };
}
const ids={};for(const id of ['nav','screen-image','screen-name','screen-description','gallery-label','screen-count','prev-screen','next-screen','image-dialog','expand-screen','dialog-img','result-heading','result-copy'])ids[id]=el();
const themes=['dark','light'].map(theme=>el({theme})),screens=['home','drive','sensing','navigation','assistant','history','settings'].map(screen=>el({screen})),results=['detected','none','uncertain'].map(result=>el({result})),menu=el();
const doc={querySelector(q){return q==='.menu-toggle'?menu:ids.nav},getElementById(id){return ids[id]??null},querySelectorAll(q){return q==='[data-theme]'?themes:q==='[data-screen]'?screens:q==='[data-result]'?results:[]},addEventListener(){},createTextNode(x){return x},createElement(){return el()}};
vm.runInNewContext(await readFile(resolve(root,'assets/site.js'),'utf8'),{document:doc});
themes[1].click();screens[2].click();
assert.equal(ids['screen-image'].src,'assets/images/sensing-light.webp');
ids['next-screen'].click();assert.equal(ids['screen-image'].src,'assets/images/navigation-light.webp');
ids['prev-screen'].click();assert.equal(ids['screen-count'].textContent,'03 / 07');
ids['expand-screen'].click();assert.equal(ids['image-dialog'].open,true);
assert.equal(ids['dialog-img'].src,ids['screen-image'].src);
results[2].click();assert.equal(ids['result-heading'].textContent,'Inconclusive');assert.equal(results[2].getAttribute('aria-pressed'),'true');
menu.click();assert.equal(menu.getAttribute('aria-expanded'),'true');assert(ids.nav.classList.contains('open'));
menu.click();assert.equal(menu.getAttribute('aria-expanded'),'false');
console.log('PASS: gallery theme/section switching, previous/next, expanded preview, sensing examples and menu state logic.');
