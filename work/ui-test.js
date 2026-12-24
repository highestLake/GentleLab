// Tests the generated HTML's application logic with a minimal DOM stub. No browser required.
const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const footer=html.split('<footer>')[1].split('</footer>')[0];
assert.ok(footer.includes('href="https://arxiv.org/abs/2612.38787"'));
assert.ok(footer.includes('>arXiv:2612.38787</a>'));
const license=fs.readFileSync(__dirname+'/../LICENSE','utf8');
assert.ok(license.startsWith('MIT License'));
assert.ok(footer.includes(license));
assert.ok(!html.includes('<!--LICENSE-->'));
const els=new Map();
function get(id){
 if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',style:{},classList:{toggle(){}},dataset:{},setAttribute(k,v){this[k]=v},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false},select(){},focus(){},getScreenCTM(){return {inverse(){return null}}},setPointerCapture(){}});
 return els.get(id);
}
const groups={};
for(const [tag] of html.split('<script>')[0].matchAll(/<[\w-]+\b[^>]*\bdata-(?:language|en|zh-label|zh-title)="[^"]+"[^>]*>/g)){
 const el=get(tag.match(/\bid="([^"]+)"/)?.[1]||tag);
 for(const [,k,v] of tag.matchAll(/data-([\w-]+)="([^"]+)"/g)){
  el.dataset[k.replace(/-(.)/g,(_,c)=>c.toUpperCase())]=v;
  (groups['[data-'+k+']']??=[]).push(el);
 }
}
const document={documentElement:{},getElementById:get,querySelectorAll(s){return groups[s]||[]},addEventListener(){}};
class DOMPoint{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(a=>a[1]).join('\n');
const suite=String.raw`
assert.equal(calc.arf,1);
assert.equal(locale,'en');
assert.match($('results').innerHTML,/Invariants/);
const [en,zh]=document.querySelectorAll('[data-language]');
const title=document.querySelectorAll('[data-en]').find(el=>el.dataset.en==='Graded locally gentle quiver');
zh.onclick();
assert.equal(title.textContent,'分次局部温和箭图');
assert.equal(document.documentElement.lang,'zh-CN');
assert.equal(zh['aria-pressed'],'true');
en.onclick();
assert.equal(title.textContent,'Graded locally gentle quiver');
assert.equal(document.documentElement.lang,'en');
for(const id of ['editQ','editM','help','save']){
 $(id).onclick();
 assert.doesNotMatch($('fields').innerHTML+$('title').textContent,/[\u4e00-\u9fff]/);
 $('cancel').onclick();
 zh.onclick();
 $(id).onclick();
 assert.match($('fields').innerHTML,/[\u4e00-\u9fff]/);
 $('cancel').onclick();en.onclick();
}

for(let i=0;i<examples.length;i++){
  example(i);
  assert.ok(linked&&calc);
  const svg=$('mapBoard').innerHTML;
  assert.ok(!/NaN|undefined/.test(svg+$('canvas').innerHTML+$('results').innerHTML));
  assert.equal(svg.match(/data-d="/g).length,linked.M.D.length);
  assert.equal(svg.match(/data-link="/g).length,data.q.v.length);
  if(write){
    fs.writeFileSync('work/m'+i+'.svg',svg);
    fs.writeFileSync('work/q'+i+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+$('canvas').viewBox+'">'+$('canvas').innerHTML+'</svg>');
  }
  const snapshot=structuredClone(data),result=structuredClone(calc),undoCount=historyStack.length;
  const ag=agText(calc);
  changeLanguage('zh');
  assert.match($('results').innerHTML,/不变量/);
  assert.equal(agText(calc),ag);
  assert.deepEqual(calc,result);
  changeLanguage('en');
  assert.equal(historyStack.length,undoCount);
  assert.deepEqual(data,snapshot);
  for(const id of ['examples','canvas','results','relations','mapBoard','notation']){
    assert.doesNotMatch($(id).innerHTML,/[\u4e00-\u9fff]/);
  }
  $('dual').onclick();assert.equal(ag,agText(calc));undo();
}
function click(x,y,v,a){$('canvas').onpointerdown({button:0,clientX:x,clientY:y,target:{closest:k=>k==='[data-e]'&&a?{dataset:{e:a}}:k==='[data-v]'&&v?{dataset:{v}}:null}})}
$('new').onclick();click(100,160);assert.equal(calc.gd,0);
click(300,100);click(500,160);assert.equal(linked,null);
zh.onclick();assert.match(err,/尚未连通/);en.onclick();assert.match(err,/disconnected/);
setMode('arrow');
for(let x of ['1','2','2','3'])click(0,0,x);
assert.equal(calc.dim,6n);assert.equal(calc.gd,1);
setMode('relation');for(let x of ['a1','a2'])click(0,0,null,x);
assert.equal(calc.dim,5n);assert.equal(calc.gd,2);
setMode('move');click(100,160,'1');$('canvas').onpointermove({clientX:120,clientY:150});$('canvas').onpointerup();
assert.equal(data.pos.get('1')[0],120);
click(0,0,null,'a1');$('degree').value='-5';$('aid').value='alpha';const submit=()=>$('form').onsubmit({preventDefault(){}});
submit();assert.equal(data.q.r[0][0],'alpha');assert.ok([...linked.M.h.values()].includes(-5n));
$('editM').onclick();$('zeta').value='(^1 2 3 4)';$('alpha').value='(1 3)(2 4)';$('eta').value='4:1';submit();assert.match($('error').textContent,/Terminal dart/);$('eta').value='1:7 3:-3';submit();assert.equal(calc.extra,2n);
$('editQ').onclick();$('vs').value='x';$('es').value='a x x -1';$('rs').value='a a';submit();assert.equal(calc.gd,Infinity);assert.equal(calc.dim,2n);assert.equal(data.q.e[0].h,'-1');
setMode('relation');click(0,0,null,'a');click(0,0,null,'a');assert.equal(calc.dim,Infinity);assert.equal(calc.gd,1);
undo();assert.equal(calc.dim,2n);
console.log('OK: 9 examples, duality, input, invalid grades, drawing, movement, relation, undo, degree and loop');
`;
new Function('document','DOMPoint','assert','fs','write','setTimeout',code+'\n'+suite)(document,DOMPoint,assert,fs,process.argv.includes('--svg'),()=>0);
