'use strict';
const $=id=>document.getElementById(id), G=Gentle;
const examples=[
 [()=>L("Example 6.12 · Arf = 1","例 6.12 · Arf = 1"),'(^1 2 3)(^4 5 6 7 8 9)(^10 11 12)','(1 4)(3 9)(2 10)(5 7)(6 12)(8 11)','5:1 8:1 11:2'],
 [()=>L("Example 6.12 · Arf = 0","例 6.12 · Arf = 0"),'(^1 2 3)(^4 5 6 7 8 9)(^10 11 12)','(1 4)(3 9)(2 10)(5 7)(6 12)(8 11)','5:1 8:1'],
 [()=>L("Example 6.12 · Zero grading","例 6.12 · 零分次"),'(^1 2 3)(^4 5 6 7 8 9)(^10 11 12)','(1 4)(3 9)(2 10)(5 7)(6 12)(8 11)',''],
 [()=>L("Example 6.11 · Interior point","例 6.11 · 含内点"),'(^1 2 3)(^5 6 4)(7 8)','(1 6)(3 4)(5 8)(2 7)','1 2 0 0 5 6 7 8'],
 [()=>L("Example 6.7 · Unmarked boundary","例 6.7 · 无标记边界"),'(1 2 3)(4 ^5)(^6)','(1 4)(2 5)(3 6)','1 2 3 0 5 0'],
 [()=>L("Genus 1 · Ã = 2","亏格 1 · Ã = 2"),'(^1 2 3 4)','(1 3)(2 4)','1:7 3:-3'],
 [()=>L("One loop · Square zero","单环 · 平方为零"),'(^1 2)','(1 2)','1:2'],
 [()=>L("One loop · No relations","单环 · 无关系"),'(^1)(2)','(1 2)','2:1'],
 [()=>L("A₃ · Zero composition","A₃ · 两箭头复合为零"),'(^1 2)(^3 4)(^5)(^6)','(1 5)(2 3)(4 6)','']
];
function renderExamples(){
 $('examples').innerHTML=L("<option value=\"-1\" disabled>Custom · Load example</option>","<option value=\"-1\" disabled>自定义 · 载入示例</option>")+examples.map(([t],i)=>`<option value="${i}">${t()}</option>`).join('');
}
renderExamples();
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cycle=d=>'('+d.join(' ')+')',fmt=a=>a.map(cycle).join(' '),pair=a=>'('+a.join(', ')+')',agText=c=>'{'+c.ag.map(pair).join(', ')+'}';
const short=(s,n=8)=>s.length>n?s.slice(0,n-1)+'…':s;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const emptyQ=()=>({v:[],e:[],r:[]});
let data={q:emptyQ(),pos:new Map(),ex:-1},historyStack=[],mode='move',pending=null,drag=null,zoom={q:1,m:1},timer;
let linked,calc,err;
function notation(M){
  return [M.z.map(v=>'('+(v.m?'^':'')+v.d.join(' ')+')').join(' '),fmt(M.a),M.D.filter(x=>M.h.get(x)!==0n).map(x=>x+':'+M.h.get(x)).join(' ')];
}
function say(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3600)}
function remember(){historyStack.push(structuredClone(data));if(historyStack.length>60)historyStack.shift();$('undo').disabled=false}
function undo(){if(historyStack.length){data=historyStack.pop();setMode('move');refresh()}}
$('undo').onclick=undo;
document.addEventListener('keydown',ev=>{
 if($('modal').open)return;
 if(ev.key==='Escape')setMode(mode);
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){ev.preventDefault();undo()}
});
function dimensions(n){let f=Math.max(1,Math.sqrt(n/7));return [600*f,366*f]}
function place(q,ex=-1){
 const n=q.v.length,[w,h]=dimensions(n),pos=new Map();
 if(n===3&&q.e.some(a=>a.s===q.v[0]&&a.t===q.v[2]||a.t===q.v[0]&&a.s===q.v[2])){
   q.v.forEach((v,i)=>pos.set(v,[[115,98],[485,98],[300,297]][i]));return pos;
 }
 if(n===4){
   q.v.forEach((v,i)=>pos.set(v,[[93,72],[505,72],[505,290],[93,290]][i]));return pos;
 }
 if(ex>=0&&ex<=2){
   [[75,56],[525,56],[300,56],[155,204],[300,320],[445,204]].forEach((p,i)=>pos.set(String(i+1),p));
   return pos;
 }
 q.v.forEach((v,i)=>{
   const t=2*Math.PI*i/n-Math.PI/2;
   pos.set(v,n<=3?[w/2+(i-(n-1)/2)*180,h/2]:[w/2+(w/2-86)*Math.cos(t),h/2+(h/2-69)*Math.sin(t)]);
 });
 if(n>4&&n<130){
   for(let k=0;k<120;k++){
     const forces=new Map(q.v.map(x=>[x,[0,0]]));
     function spring(x,y,edge){
       if(x===y)return;
       const [a,b]=pos.get(x),[c,d]=pos.get(y),l=Math.hypot(a-c,b-d)||1;
       const amp=edge?(l-132)*-.046:60000/(l*l);
       const dx=amp*(a-c)/l,dy=amp*(b-d)/l;
       forces.get(x)[0]+=dx;forces.get(x)[1]+=dy;forces.get(y)[0]-=dx;forces.get(y)[1]-=dy;
     }
     q.v.forEach((x,i)=>q.v.slice(i+1).forEach(y=>spring(x,y,false)));q.e.forEach(a=>spring(a.s,a.t,true));
     for(let [v,[x,y]] of pos){let [dx,dy]=forces.get(v);pos.set(v,[Math.max(69,Math.min(w-69,x+dx)),Math.max(75,Math.min(h-75,y+dy))])}
   }
 }
 return pos;
}
function install(M,ex=-1,labels,positions){
 const {q,nodes,arrows}=G.mapping(M,labels);
 G.validate(q);G.compute(M);
 if(data.q.v.length)remember();
 data={q,M,nodes,arrows,ex,pos:positions||place(q,ex)};
 zoom={q:1,m:1};setMode('move');refresh();
}
function example(i){install(G.parse(...examples[i].slice(1)),i)}
$('examples').onchange=e=>example(+e.target.value);
$('new').onclick=()=>{remember();data={q:emptyQ(),pos:new Map(),ex:-1};zoom={q:1,m:1};setMode('vertex');refresh()};
$('layout').onclick=()=>{remember();data.pos=place(data.q,data.ex);zoom.q=1;drawQ()};
function update(q,pos=data.pos){
 remember();data={q,pos,ex:-1};pending=null;refresh();
}
function setMode(m){
 mode=m;pending=null;
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));
 guide();drawQ();
}
function guide(){
 $('guide').textContent=({
 move:L("Drag a vertex to move it. Click an arrow to edit its name or degree. Brackets show degrees.","拖动顶点调整位置，点击箭头修改名称或次数。方括号内为次数。"),
 vertex:L("Click empty space to add vertices. Then select Arrow.","在空白处点击添加顶点，添加完成后选择「箭头」。"),
 arrow:pending?L("Source ","已选起点 ")+pending+L(" selected. Click the target, or click the source again to draw a loop.","，点击终点。再次点击同一点可画自环。"):L("Click the source, then the target. Loops and parallel arrows are allowed. New arrows have degree 0.","先点起点，再点终点。允许自环和平行箭头，默认次数为 0。"),
 relation:pending?L("Selected ","已选 ")+pending+L(". Click the next arrow in the path. Repeat to remove the relation.","，再点可接续的箭头，重复操作可取消关系。"):L("Click two arrows in order to toggle a zero relation. The path a·b follows a and then b.","按路径顺序点两支箭头，添加或取消零关系。先走 a 再走 b 写作 a·b。"),
 remove:L("Click a vertex or arrow to delete it along with any incident arrows and relations. You can undo this.","点击删除顶点或箭头。相关箭头及零关系会一同移除，可撤销。")
 })[mode];
}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
for(const b of document.querySelectorAll('[data-zoom]'))b.onclick=()=>{
 const [k,s]=b.dataset.zoom;zoom[k]=Math.max(1,Math.min(10,zoom[k]*(s==='+'?1.3:1/1.3)));
 scale(k)
};
function scale(k){
 const svg=$(k==='q'?'canvas':'diagram');if(!svg)return;
 svg.style.width=svg.style.height=zoom[k]*100+'%';
}
function drawQ(){
 const svg=$('canvas'),{q,pos}=data,[w,h]=dimensions(q.v.length);
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);scale('q');
 svg.style.cursor=mode==='vertex'?'crosshair':'default';
 let paths='',labels='',dots='';
 let defs='<defs><marker id="tip" refX="9" refY="4.5" markerWidth="11" markerHeight="9" orient="auto" markerUnits="userSpaceOnUse" viewBox="0 0 10 9"><path d="M0 0 10 4.5 0 9 2 4.5Z" fill="#315869"/></marker></defs>';
 for(const {id,s,t,h:deg} of q.e){
   const [x,y]=pos.get(s),[u,v]=pos.get(t),l=Math.hypot(u-x,v-y)||1,dx=(u-x)/l,dy=(v-y)/l;
   const par=q.e.filter(a=>a.s===s&&a.t===t||a.s===t&&a.t===s),idx=par.findIndex(a=>a.id===id);
   let d,mx,my;
   if(s===t){
     let sign=(y<80?1:-1)*(idx%2?-1:1),k=1+Math.floor(idx/2)*.32;
     d=`M${x-14} ${y+13*sign} C${x-75*k} ${y+83*k*sign} ${x+75*k} ${y+83*k*sign} ${x+14} ${y+13*sign}`;
     mx=x;my=y+sign*(63*k+3);
   }else{
     const bend=(idx-(par.length-1)/2)*84*(s<t?1:-1);
     const cx=(x+u)/2-dy*bend,cy=(y+v)/2+dx*bend;
     const end=(a,b,r)=>{let L=Math.hypot(cx-a,cy-b)||1;return [a+r*(cx-a)/L,b+r*(cy-b)/L]};
     const [sx,sy]=end(x,y,19),[tx,ty]=end(u,v,21);
     d=`M${sx} ${sy} Q${cx} ${cy} ${tx} ${ty}`;
     let frac=.5;
     if(!bend&&q.v.length===4&&Math.abs(u-x)>300&&Math.abs(v-y)>150)frac=.30;
     mx=(1-frac)**2*sx+2*(1-frac)*frac*cx+frac*frac*tx;my=(1-frac)**2*sy+2*(1-frac)*frac*cy+frac*frac*ty;
   }
   const label=short(id)+' ['+short(deg,6)+']',lw=label.length*8.2+12;
   const head=`<g data-e="${id}" class="${mode==='relation'&&pending===id?'marked':''}"><title>${id} : ${s} → ${t}　|${id}| = ${deg}</title>`;
   paths+=head+`<path d="${d}" stroke="transparent" stroke-width="17" fill="none"/><path class="path" d="${d}" stroke="#315869" fill="none" stroke-width="2.2" marker-end="url(#tip)"/></g>`;
   labels+=head+`<rect x="${mx-lw/2}" y="${my-12}" width="${lw}" height="24" rx="5" fill="#fff" stroke="#d3e2e5"/><text x="${mx}" y="${my+5}" text-anchor="middle" fill="#18384a" font-family="Consolas,monospace" font-size="14">${short(id)} <tspan fill="#00776d" font-weight="600">[${short(deg,6)}]</tspan></text></g>`;
 }
 for(let id of q.v){
   const [x,y]=pos.get(id),pick=mode==='arrow'&&pending===id;
   dots+=`<g data-v="${id}"><title>${L("Vertex","顶点")} ${id}</title><circle cx="${x}" cy="${y}" r="18" fill="${pick?'#fff0d8':'#e3f4f0'}" stroke="${pick?'#c66821':'#00756c'}" stroke-width="2.3"/><text x="${x}" y="${y+5.5}" text-anchor="middle" font-size="${id.length>2?12:16}" font-weight="600" fill="#06554f">${short(id,4)}</text></g>`;
 }
 svg.innerHTML=defs+paths+labels+dots+(!q.v.length?L("<text x=\"300\" y=\"182\" fill=\"#607880\" font-size=\"17\" text-anchor=\"middle\" pointer-events=\"none\">Click here to add your first vertex</text>","<text x=\"300\" y=\"182\" fill=\"#607880\" font-size=\"17\" text-anchor=\"middle\" pointer-events=\"none\">点击空白处添加第一个顶点</text>"):'');
}
function highlight(list){
 for(let el of $('canvas').querySelectorAll('[data-e]'))el.classList.toggle('marked',list.includes(el.dataset.e)||mode==='relation'&&pending===el.dataset.e);
}
function relations(){
 const {q}=data;
 $('relations').innerHTML='<span class="math">I</span> = '+(q.r.length?'〈 '+q.r.map(([x,y],i)=>`<button class="rel" data-i="${i}" title="${L("Hover to highlight this path. Click to remove the relation.","悬停查看路径，点击移除关系")}">${x}·${y}</button>`).join(' ')+' 〉':'0')+`<div class="mini">${q.v.length} ${L(q.v.length===1?'vertex':'vertices','个顶点')} · ${q.e.length} ${L(q.e.length===1?'arrow':'arrows','支箭头')} · ${q.r.length} ${L(q.r.length===1?'zero relation':'zero relations','个零关系')}　${q.r.length?L("Hover to highlight. Click to remove.","悬停高亮，点击移除。"):''}</div>`;
 for(let b of $('relations').querySelectorAll('button')){
   b.onmouseenter=()=>highlight(q.r[b.dataset.i]);b.onmouseleave=()=>highlight([]);
   b.onclick=()=>update({...q,r:q.r.filter((r,i)=>i!==+b.dataset.i)});
 }
}
function fresh(names,prefix=''){let i=1;while(names.includes(prefix+i))i++;return prefix+i}
function point(e){
 const svg=$('canvas'),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 const [w,h]=dimensions(data.q.v.length);
 return [Math.max(30,Math.min(w-30,p.x)),Math.max(30,Math.min(h-30,p.y))];
}
$('canvas').onpointerdown=e=>{
 if(e.button!==0)return;
 const v=e.target.closest('[data-v]')?.dataset.v,a=e.target.closest('[data-e]')?.dataset.e;
 const q=structuredClone(data.q);
 if(mode==='move'){
   if(v){drag={v,old:data.pos.get(v),start:point(e),moved:false};$('canvas').setPointerCapture(e.pointerId)}
   if(a)editArrow(a);
 }else if(mode==='vertex'&&!v&&!a){
   let id=fresh(q.v);q.v.push(id);let p=new Map(data.pos);p.set(id,point(e));update(q,p);
 }else if(mode==='arrow'&&v){
   if(!pending){pending=v;guide();drawQ();return}
   if(q.e.filter(x=>x.s===pending).length>=2||q.e.filter(x=>x.t===v).length>=2){say(L("This arrow would give a vertex more than two incoming or outgoing arrows.","这支箭头会使入度或出度超过 2。"));setMode(mode);return}
   q.e.push({id:fresh(q.e.map(x=>x.id),'a'),s:pending,t:v,h:'0'});update(q);
 }else if(mode==='relation'&&a){
   if(!pending){pending=a;guide();drawQ();return}
   if(q.e.find(x=>x.id===pending).t!==q.e.find(x=>x.id===a).s){say(pending+L(" and "," 和 ")+a+L(" cannot be composed from left to right."," 无法从左到右复合。"));setMode(mode);return}
   let i=q.r.findIndex(([x,y])=>x===pending&&y===a);
   if(i>=0)q.r.splice(i,1);else q.r.push([pending,a]);update(q);
 }else if(mode==='remove'&&(a||v)){
   q.v=q.v.filter(x=>x!==v);q.e=q.e.filter(x=>x.s!==v&&x.t!==v&&x.id!==a);
   q.r=q.r.filter(p=>p.every(id=>q.e.some(x=>x.id===id)));
   let pos=new Map(data.pos);if(v)pos.delete(v);
   let [w,h]=dimensions(q.v.length);
   for(let [k,[x,y]] of pos)pos.set(k,[Math.min(x,w-31),Math.min(y,h-31)]);
   update(q,pos);
 }else if(!a&&!v)setMode(mode);
};
$('canvas').onpointermove=e=>{
 if(!drag)return;
 let p=point(e);
 if(!drag.moved&&Math.hypot(p[0]-drag.start[0],p[1]-drag.start[1])<3)return;
 if(!drag.moved){remember();drag.moved=true}
 data.pos.set(drag.v,p);drawQ();
};
$('canvas').onpointerup=$('canvas').onpointercancel=$('canvas').onlostpointercapture=()=>drag=null;
function drawM(){
 const {M,nodes,arrows}=linked,{z,a,I,h,V}=M,n=z.length;
 let w=600,H=366,ports=new Map(),circles='',dots='',lines='';
 const special=notation(M).slice(0,2).every((t,i)=>t.replaceAll(') (',')(')===examples[0][i+1]);
 const space=Math.max(205,Math.ceil(Math.max(...z.map(v=>v.d.length))*14+120));
 let cols=Math.ceil(Math.sqrt(n*1.5));if(n<=3)cols=n;
 let rows=Math.ceil(n/cols);
 if(!special){w=Math.max(w,cols*space+60);H=Math.max(H,rows*space+70);if(n===1){H=Math.max(400,space+100);w=Math.max(w,H)}}
 const palette=['#247595','#8358a8','#299587','#b8792b','#6077c0','#a65872','#5d8651'];
 const color=new Map(a.flatMap(([x,y],i)=>[[x,palette[i%palette.length]],[y,palette[i%palette.length]]]));
 z.forEach(({d,m},i)=>{
   let x=30+(i%cols+.5)*(w-60)/cols,y=35+(Math.floor(i/cols)+.5)*(H-70)/rows,r=Math.max(40,Math.ceil(d.length*6.6)),angle=-90;
   if(special){[x,y,r,angle]=[[137,98,49,90],[300,237,67,180],[463,98,49,-150]][i]}
   else if(n===3&&space<220){x=[156,510,330][i];y=[105,105,257][i];angle=[-90,90,-40][i];r=46}
   else if(n===1){x=w/2;y=H/2;r=Math.max(r,87);angle=-45}
   else if(n===2){angle=i===0?0:180;r=Math.max(r,60)}
   else if(d.length===1&&i%cols===cols-1)angle=180;
   else if(d.length===1)angle=0;
   circles+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${m?'#e9f5f2':'#edf1fb'}" stroke="${m?'#8bbeb5':'#8595b4'}" stroke-width="2" ${m?'':'stroke-dasharray="5 4"'}/><text x="${x}" y="${y+5}" fill="#557581" text-anchor="middle" font-size="17" font-family="Georgia" font-style="italic">v${i+1}</text>`;
   d.forEach((t,k)=>{
     let theta=(angle-k*360/d.length)*Math.PI/180,dx=Math.cos(theta),dy=Math.sin(theta),u=x+r*dx,v=y+r*dy;
     ports.set(t,{u,v,dx,dy});
     dots+=`<g data-d="${t}"><title>dart ${t} · η = ${h.get(t)} · ${L("vertex","顶点")} ${nodes.get(t)} · ${arrows.get(t)||L("terminal dart","终止 dart")}</title><circle cx="${u}" cy="${v}" r="15" fill="${I.has(t)?'#00786d':'white'}" stroke="${I.has(t)?'#00786d':color.get(t)}" stroke-width="2.2"/><text x="${u}" y="${v+5}" fill="${I.has(t)?'white':'#1c3d50'}" text-anchor="middle" font-weight="600" font-size="${t.length<3?15:11}">${short(t,4)}</text></g>`;
   })
 });
 const bespoke={
 '1':'C137 225 160 237 233 237',
 '3':'C-12 6 1 243 117 198 S236 116 266.5 178.98',
 '2':'C221 17 379 17 420.56 73.5',
 '5':'C218 370 418 380 367 237',
 '6':'C396 411 598 344 505.44 73.5',
 '8':'C390 95 463 213 463 147'
 };
 a.forEach(([x,y],i)=>{
   let p=ports.get(x),q=ports.get(y),len=Math.hypot(p.u-q.u,p.v-q.v),local=V.get(x)===V.get(y);
   let k=Math.min(local?100:115,Math.max(65,len*.53));
   const ctrl=t=>[Math.max(12,Math.min(w-12,t.u+k*t.dx)),Math.max(12,Math.min(H-12,t.v+k*t.dy))];
   let path=`M${p.u} ${p.v} `;
   if(special)path+=bespoke[x];
   else if(local){
     let t=Math.atan2(p.dy,p.dx),diff=(Math.atan2(q.dy,q.dx)-t+Math.PI*3)%(Math.PI*2)-Math.PI;
     if(Math.abs(Math.abs(diff)-Math.PI)<.01)diff=i%2?Math.PI:-Math.PI;
     const centerAngle=t+diff/2,vertex=z[V.get(x)],radius=len/(2*Math.sin(Math.abs(diff/2)));
     let R=radius+45+Math.min(26,i*6);
     const ox=p.u-radius*p.dx,oy=p.v-radius*p.dy;
     const radial=(ang,f)=>[ox+Math.cos(ang)*f,oy+Math.sin(ang)*f];
     const anchor=radial(centerAngle,R);
     path+=`C${radial(t,R+24)} ${radial(t+diff*.28,R*1.13)} ${anchor} S${radial(t+diff,R+24)} ${q.u} ${q.v}`;
   }else path+=`C${ctrl(p)} ${ctrl(q)} ${q.u} ${q.v}`;
   lines+=`<g data-link="${nodes.get(x)}"><title>α = (${x} ${y}) ↔ ${L("Vertex","顶点")} ${nodes.get(x)}</title><path d="${path}" stroke="white" stroke-width="7" fill="none"/><path d="${path}" stroke="${color.get(x)}" stroke-width="2.6" fill="none"/></g>`;
 });
 $('mapBoard').innerHTML=`<svg id="diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${H}" aria-label="${L("Dart pairs and vertex cycles","半边配对与顶点轮换")}">${lines+circles+dots}</svg>`;
 scale('m');
 $('mapGuide').textContent=L("Read ζ counterclockwise. Lines show α. Hover to match vertices or click a dart to edit its degree.","逆时针读 ζ，连线表示 α。悬停查看对应顶点，点击 dart 修改次数。");
 const [zs,as,hs]=notation(M);
 $('notation').innerHTML=`<div class="notation"><span class="math">ζ</span><code>${zs}</code><span class="math">α</span><code>${as}</code><span class="math">η</span><code>${hs||'0'}　<small>${L("Others have degree 0","未列出为 0")}</small></code></div>`;
 for(let el of $('diagram').querySelectorAll('[data-d],[data-link]')){
   const t=el.dataset.d,v=t?nodes.get(t):el.dataset.link;
   el.onmouseenter=()=>{
     for(let b of $('canvas').querySelectorAll('[data-v]'))b.classList.toggle('lit',b.dataset.v===v);
     for(let b of $('diagram').querySelectorAll('[data-link],[data-d]'))b.style.opacity=(b.dataset.link||nodes.get(b.dataset.d))===v?'1':'.26';
     if(t&&arrows.has(t))highlight([arrows.get(t)]);
     const x=t||a.find(([x])=>nodes.get(x)===v)[0];
     $('mapGuide').textContent='α('+x+') = '+M.A.get(x)+L("  ↔  Quiver vertex ","　↔　箭图顶点 ")+v+'　　 η('+x+') = '+h.get(x)+'　'+(arrows.get(x)||L("terminal dart","终止 dart"));
   };
   el.onmouseleave=()=>{
     for(let b of $('canvas').querySelectorAll('[data-v]'))b.classList.remove('lit');
     for(let b of $('diagram').querySelectorAll('[data-link],[data-d]'))b.style.opacity='';
     highlight([]);$('mapGuide').textContent=L("Read ζ counterclockwise. Lines show α. Hover to match vertices or click a dart to edit its degree.","逆时针读 ζ，连线表示 α。悬停查看对应顶点，点击 dart 修改次数。");
   };
   if(t)el.onclick=()=>arrows.has(t)?editArrow(arrows.get(t)):say(L("Terminal dart ","终止 dart ")+t+L(" always has degree 0."," 的次数恒为 0。"));
 }
}
function table(head,rows){return '<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function detail(t,s,open=false){return `<details ${open?'open':''}><summary>${t}</summary><div class="inner">${s}</div></details>`}
function results(){
 const {M,nodes,arrows,q}=linked,{B,g,ag,p,arf,extra,gd,dim,loops,pairs,order,tree,factors}=calc;
 const smooth=gd!==Infinity;
 const gcdText='gcd('+factors.join(', ')+') = '+extra;
 const reason=arf===null?(p?L("At least one winding number is odd, so p(η) = 1.","存在奇绕数，p(η) = 1。"):L("Some boundary winding number is not congruent to 2 modulo 4.","有广义边界的绕数不等于 2 mod 4。")):L("All winding numbers are even and every boundary winding number is 2 modulo 4.","所有绕数均为偶数，且每条广义边界的绕数均为 2 mod 4。");
 const item=(n,v,cls='')=>`<div><small>${n}</small><strong class="${cls}">${v}</strong></div>`;
 let html=`<div class="line"><h2>${L("Invariants","不变量")}</h2><span class="status ${smooth?'':'warn'}">${smooth?L("Smooth","光滑"):L("Non-smooth","非光滑")}</span><span class="sub" style="font-style:normal">dim A = ${dim===Infinity?'∞':dim}　gldim A = ${smooth?gd:'∞'}</span><span class="spacer"></span><button id="dual">${L("Graded Koszul dual","分次 Koszul 对偶")}</button><button id="copy">${L("Copy results","复制结果")}</button></div>`;
 html+='<div class="metrics">'+item(L("AG multiset","AG 多重集"),agText(calc),'ag')+item(L("Genus g","亏格 g"),g)+item(L("Parity p(η)","奇偶性 p(η)"),p)+item('Arf(η)',arf??L("Undefined","未定义"),arf===null?'txt':'')+item('Additional Arf · Ã',extra??L("N/A","不适用"),extra===null?'txt':'')+'</div>';
 html+=`<div class="note">${g===0?L("In genus 0, compare only the AG multiset.","亏格 0 时只需比较 AG。"):g===1?L("In genus 1, also compare Ã = ","亏格 1 时还需比较 Ã，Ã = ")+gcdText + L(".","。"):L("For genus above 1, also compare p(η) and, when defined, Arf.","亏格大于 1 时还需比较 p(η)，并在有定义时比较 Arf。")} ${reason}${smooth?'':L(" The global dimension is infinite. Theorem 6.13 does not directly determine equivalence of perfect derived categories in this case."," 本例全局维数无限，不能直接用定理 6.13 判定 per(A) 等价。")}</div>`;
 let bt=table([L("ID","编号"),L("Type","类型"),L("Cycle","轮换"),'n(b)','wᶜη(b)',L("AG pair","AG 项")],B.map((b,i)=>['b'+(i+1),b.inner?L("Interior ζ","内点 ζ"):b.n?'ζα':L("ζα · Unmarked","ζα · 无标记"),cycle(b.d.map(x=>(M.I.has(x)?'^':'')+x)),b.n,b.w,pair([b.n,BigInt(b.n)-b.w])]));
 bt+=`<p>${L("Apply α first, then ζ. Each interior point adds one generalized boundary component. Total: ","ζα 先作用 α 再作用 ζ。每个内点另计一条广义边界。共 ")}${B.length}${L(". ∑"," 条，∑")}(wᶜη(b) + 2) = ${4-4*g} = 4 − 4g${L('.','。')}</p>`;
 html+=detail(L("Generalized boundary components and AG pairs · ","广义边界与 AG 项　·　")+B.length,bt,true);
 html+=detail(L("Winding numbers and global dimension","绕数计算与全局维数"),`<p>${L("Lemma 6.6. For each ζα-cycle, let U = ∑ η(α(x)). Let V be the sum of the vertex degrees over the vertices whose initial darts lie on the cycle. Then w = U − V − len(b) + 2n. For an interior point, w = −∑ η(x).","引理 6.6　对 ζα 轮换，U = ∑ η(α(x))，V 为该轮换上所有初始 dart 所在顶点的次数总和。w = U − V − len(b) + 2n。内点轮换直接取 w = −∑ η(x)。")}</p>`+table([L("Boundary","边界"),L("Boundary sequences","边界序列"),L("Winding number","绕数计算")],B.map((b,i)=>['b'+(i+1),b.inner?L("Interior point","内点"):fmt(b.seg),b.inner?'−('+b.v+') = '+b.w:`${b.u} − (${b.v}) − ${b.d.length} + 2×${b.n} = ${b.w}`]))+`<p>${L("Theorem 4.9. ","定理 4.9　")}${smooth?L("The longest maximal boundary sequence has length ","最长极大边界序列长度为 ")+(gd+1)+L(", so gldim A = ","，因此 gldim A = ")+gd + L(".","。"):L("A ζα-cycle has no initial dart, so gldim A = ∞.","有不含初始 dart 的 ζα 轮换，所以 gldim A = ∞。")}${L(" Both dimensions refer to the underlying ungraded algebra."," 此处维数和全局维数均指忘掉分次后的代数。")}</p>`);
 let bt2=`<p>${reason} ${g===0?L("The first homology of the closed surface has rank 0.","闭曲面的同调秩为 0。"):L("Contracting the spanning tree ","收缩生成树 ")+(fmt(tree)||'∅')+L(" gives the cyclic order "," 后，非树边的循环次序为 ")+cycle(order)+L(" on the remaining darts. Two chords intersect modulo 2 exactly when their endpoints alternate.","。端点交错的弦交叉数模 2 为 1。")}</p>`;
 if(g){
   bt2+=table([L("Fundamental cycle","基本回路"),L("Oriented edges","有向边"),'wᶜη','qη'],loops.map(({path,w},i)=>['C'+(i+1),path.map(x=>'('+x+':'+M.A.get(x)+')').join(' '),w,arf===null?'—':Number((w/2n+1n)&1n)]));
   const vec=t=>loops.map((_,i)=>t.vec&(1n<<BigInt(i))?'C'+(i+1):'').filter(Boolean).join(' + ');
   bt2+=L("<p>Each fundamental cycle follows a non-tree edge and returns along the unique path in the tree. At each interior point we use a single positive smoothing. Symplectic elimination modulo 2 removes the radical of the intersection form. The sums below are sums of homology classes.</p>","<p>基本回路沿一条非树边出发，再沿树中唯一路径返回。在内点取一次正平滑。对交叉型做模 2 辛消元，去掉根空间。下表中的加号是同调类之和。</p>");
   bt2+=table(['i','sᵢ','tᵢ','q(sᵢ)','q(tᵢ)',L("Product","乘积")],pairs.map(([a,b],i)=>[i+1,vec(a),vec(b),...(arf===null?['—','—','—']:[a.q,b.q,a.q*b.q])]));
   if(arf!==null)bt2+=L("<p>q(C) = wᶜη(C)/2 + 1 mod 2 and q(x + y) = q(x) + q(y) + ⟨x,y⟩. The sum of the products modulo 2 is ","<p>q(C) = wᶜη(C)/2 + 1 mod 2，q(x + y) = q(x) + q(y) + ⟨x,y⟩。各行乘积之和模 2 为 ")+arf + L(".</p>","。</p>");
   if(g===1)bt2+=L("<p>The chosen fundamental cycles have integral intersection number ±1. Ã = ","<p>所选两条基本回路的整交叉数为 ±1。Ã = ")+gcdText+L(". The first ","，其中前 ")+B.length+L(" terms are the boundary winding numbers plus 2. The last two are the winding numbers of the chosen cycles.</p>"," 项是各边界绕数加 2，末两项为这对回路的绕数。</p>");
 }
 html+=detail(L("Fundamental cycles, symplectic basis and Arf invariant","基本回路、辛基与 Arf"),bt2);
 html+=detail(L("Darts and arrows · Correspondence","双向对应表　·　dart 与箭头"),table(['dart x','ζ(x)','α(x)',L("Vertex πᵅ(x)","顶点 πᵅ(x)"),L("Arrow","箭头"),'η(x)'],M.D.map(x=>[(M.I.has(x)?'^':'')+x,M.Z.get(x),M.A.get(x),nodes.get(x),arrows.has(x)?arrows.get(x)+' : '+nodes.get(x)+' → '+nodes.get(M.Z.get(x)):L("terminal dart","终止 dart"),M.h.get(x)]))+L("<p>Each transposition of α gives one quiver vertex. Each nonterminal dart x gives an arrow aₓ, with aₓ·aᵧ ∈ I exactly when ζ(x) = α(y). The inverse construction orders darts along maximal permitted paths and primitive permitted cycles, pairing the two occurrences of each vertex.</p>","<p>每个 α 对换给出一个箭图顶点。每个非终止 dart x 给出箭头 aₓ，且 aₓ·aᵧ ∈ I 当且仅当 ζ(x) = α(y)。反向构造按极大允许路径与本原允许圈排列 dart，同一顶点的两次出现配成一对。</p>"));
 $('results').innerHTML=html;
 $('dual').onclick=()=>{install(G.dual(M));say(L("Showing the direct model A† (Definition 6.16). Undo to return to the original.","已切换到直接模型 A†（定义 6.16），可撤销返回原图。"))};
 $('copy').onclick=copyReport;
}
function refresh(){
 $('undo').disabled=!historyStack.length;$('examples').value=data.ex;
 guide();drawQ();relations();linked=null;calc=null;err='';
 try{
   linked=data.M?{...data}:G.inverse(data.q);calc=G.compute(linked.M);
 }catch(e){err=e.message;linked=null}
 if(linked){drawM();results()}
 else{
   $('mapBoard').innerHTML='<div class="empty">'+esc(err)+'</div>';$('mapGuide').textContent=L("You can also enter ζ, α and η directly.","也可直接输入 ζ、α 和 η。");$('notation').innerHTML='';
   $('results').innerHTML=L("<div class=\"line\"><h2>Invariants</h2><span class=\"status warn\">Waiting for valid input</span></div><div class=\"note\">","<div class=\"line\"><h2>不变量</h2><span class=\"status warn\">等待有效输入</span></div><div class=\"note\">")+esc(err)+'</div>';
 }
}
function form(title,fields,fn,action=L("Apply and compute","应用并计算")){
 $('title').textContent=title;$('fields').innerHTML=fields;$('error').textContent='';
 $('cancel').textContent=fn?L("Cancel","取消"):L("Close","关闭");$('apply').hidden=!fn;$('apply').textContent=action;
 $('form').onsubmit=e=>{e.preventDefault();try{if(fn){fn();$('modal').close()}}catch(e){$('error').textContent=e.message}};
 $('modal').showModal();
}
$('cancel').onclick=()=>$('modal').close();
const area=(name,id,v,rows=2)=>`<label>${name}<textarea spellcheck="false" id="${id}" rows="${rows}">${esc(v)}</textarea></label>`;
const field=(name,id,v)=>`<label>${name}<input id="${id}" value="${esc(v)}" autocomplete="off"></label>`;
function editArrow(id){
 const e=data.q.e.find(a=>a.id===id);
 form(L("Edit arrow · ","编辑箭头　")+e.s+' → '+e.t,field(L("Name","名称"),'aid',id)+field(L("Integer degree","整数次数"),'degree',e.h)+L("<p>Renaming an arrow also updates its zero relations.</p>","<p>修改名称时，关联的零关系会同步更新。</p>"),()=>{
   let name=$('aid').value.trim(),h=$('degree').value.trim().replace('−','-');
   if(!/^[\p{L}\p{N}_'′-]+$/u.test(name)||data.q.e.some(x=>x.id!==id&&x.id===name))throw Error(L("Choose a unique name without spaces or special characters.","请使用不重复的名称，不能含空格。"));
   if(!/^[+-]?\d+$/.test(h))throw Error(L("Enter an integer degree.","请输入整数次数。"));
   const q=structuredClone(data.q),a=q.e.find(x=>x.id===id);a.id=name;a.h=String(BigInt(h));
   q.r=q.r.map(r=>r.map(t=>t===id?name:t));
   if(linked){
     const {M,nodes,arrows}=structuredClone(linked);
     const x=[...arrows].find(([,n])=>n===id)[0];M.h.set(x,BigInt(h));arrows.set(x,name);
     install(G.index(M),-1,{nodes,arrows},data.pos);
   }else update(q);
 });
 $('degree').select();
}
$('editM').onclick=()=>{
 const [z,a,h]=linked?notation(linked.M):['','',''];
 form(L("Enter a graded marked map","输入分次标记地图"),`<p>${L("The cycles determine D. Separate integer dart labels with spaces or commas. Put ^ before the initial dart of each marked cycle. An unmarked cycle represents an interior point.","D 从轮换读出。dart 用整数标号，编号之间用空格或逗号分隔。每个轮换中，初始 dart 前加 ^。无标记的轮换表示内点。")}</p>`+
 area(L("ζ · Vertex cycles","ζ　顶点轮换"),'zeta',z)+L("<small>Example: (^1 2 3) (4 ^5 6)</small>","<small>例如 (^1 2 3) (4 ^5 6)</small>")+area(L("α · Dart pairs","α　半边配对"),'alpha',a)+L("<small>Example: (1 4) (2 5) (3 6)</small><label style=\"font-size:13px\"><input type=\"checkbox\" id=\"compact\" style=\"display:inline;width:auto;margin:0 8px 0 0\">Single-digit shorthand reads (^123) as (^1 2 3). Use only for labels 0–9.</label>","<small>例如 (1 4) (2 5) (3 6)</small><label style=\"font-size:13px\"><input type=\"checkbox\" id=\"compact\" style=\"display:inline;width:auto;margin:0 8px 0 0\">单数字简写，(^123) 表示 (^1 2 3)，不适用 10 及以上编号</label>")+area(L("η · Integer grading","η　整数分次"),'eta',h)+L("<p>Use entries such as 1:2 5:-1, with all other degrees zero, or list every degree in increasing order of dart labels. Leave blank for the zero grading. Terminal darts must have degree 0.</p><button type=\"button\" id=\"clearM\">Clear fields</button>","<p>可填 1:2 5:-1，未列出的取 0。也可按 dart 编号升序列出全部次数。留空表示零分次。终止 dart 的次数必须为 0。</p><button type=\"button\" id=\"clearM\">清空输入</button>"),()=>{
  const M=G.parse($('zeta').value,$('alpha').value,$('eta').value,$('compact').checked);
  if(linked&&same(notation(M).slice(0,2),[z,a]))install(M,-1,linked,data.pos);
  else install(M)
 });
 $('clearM').onclick=()=>{for(let k of ['zeta','alpha','eta'])$(k).value='';$('zeta').focus()};
};
function quiverText(q){
 return [q.v.join(' '),q.e.map(a=>[a.id,a.s,a.t,a.h].join(' ')).join('\n'),q.r.map(r=>r.join(' ')).join('\n')];
}
$('editQ').onclick=()=>{
 const [v,e,r]=quiverText(data.q);
 form(L("Enter a graded locally gentle quiver","输入分次局部温和箭图"),field(L("Vertices · Separate names with spaces","顶点 · 用空格分隔"),'vs',v)+area(L("Arrows · Name, source, target and degree on each line","箭头 · 每行依次填名称、起点、终点、次数"),'es',e,6)+L("<small>For example, a 1 2 -1 is an arrow from 1 to 2 of degree −1. A missing degree defaults to 0.</small>","<small>例如 a 1 2 -1 表示 a 从 1 到 2，次数为 −1。省略次数时取 0。</small>")+area(L("Zero relations · Two arrow names per line","零关系 · 每行填两支箭头的名称"),'rs',r,4)+L("<small>Write a b if the path a followed by b is zero. Leave blank for no relations.</small>","<small>a b 表示先走 a 再走 b，复合为零。无关系时留空。</small>"),()=>{
   let lines=id=>$(id).value.split(/[\n;；]/).map(t=>t.trim()).filter(Boolean).map(t=>t.split(/[\s,，·]+/));
   const q={v:lines('vs').flat(),e:lines('es').map(t=>{
     if(t.length<3||t.length>4)throw Error(L("Enter three or four fields on each arrow line.","箭头每行请填 3 或 4 项。"));
     return {id:t[0],s:t[1],t:t[2],h:(t[3]??'0').replace('−','-')};
   }),r:lines('rs')};
   if(q.r.some(t=>t.length!==2))throw Error(L("Enter exactly two arrow names per relation.","每条关系只填两个箭头名称。"));
   const inv=G.inverse(q);
   install(inv.M,-1,inv,same(data.q.v,q.v)?data.pos:undefined);
 });
};
function report(){
 const {q}=data,[v,e,r]=quiverText(q);
 let t=`Gentle Lab\nQ0 = ${v}\nQ1 ${L("(name, source, target, degree)","（名称、起点、终点、次数）")}\n${e||'∅'}\nI ${L("(left to right)","（从左到右）")}\n${r||'∅'}\n`;
 if(!linked)return t+err;
 const [z,a,h]=notation(linked.M);
 t+=`\nζ = ${z}\nα = ${a}\nη = ${h||'0'}\n`;
 const clone=$('results').cloneNode(true);
 clone.querySelectorAll('button').forEach(b=>b.remove());
 clone.querySelectorAll('td,th,small,h2,span').forEach(b=>b.append('  '));
 clone.querySelectorAll('tr,p,summary,.metrics>div,.note,.line').forEach(b=>b.append('\n'));
 return t+'\n'+clone.textContent;
}
async function copyReport(){
 try{await navigator.clipboard.writeText(report());say(L("Copied the quiver, marked map and calculation details.","已复制箭图、标记地图与计算明细。"))}
 catch{form(L("Copy results","复制结果"),area(L("Press Ctrl+C to copy","按 Ctrl+C 复制"),'report',report(),15));$('report').select()}
}
function download(name,content,type='text/plain'){
 const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function saveSvg(id){
 let svg=$(id).cloneNode(true);svg.removeAttribute('style');
 svg.querySelectorAll('.marked,.lit').forEach(e=>e.removeAttribute('class'));
 svg.querySelectorAll('[data-d],[data-link]').forEach(e=>e.removeAttribute('style'));
 const [,,w,h]=svg.getAttribute('viewBox').split(' ').map(Number);
 let lines=[];
 const add=text=>{
   let row='';
   for(let word of text.split(' ')){
     if(row.length+word.length>w/11-3&&row){lines.push(row);row=''}
     row+=(row?' ':'')+word;
   }
   lines.push(row);
 };
 if(id==='canvas'){
   add('I = '+(data.q.r.length?'⟨ '+data.q.r.map(p=>p.join('·')).join(', ')+' ⟩':'0'));
   add('deg : '+(data.q.e.map(e=>e.id+'='+e.h).join(', ')||'∅'));
 }else{
   const [z,a,h]=notation(linked.M);add('ζ = '+z);add('α = '+a);add('η : '+(h||'0')+L('  (others 0)','  （其余为 0）'));
 }
 let W=Math.max(w,...lines.map(x=>x.length*11+32)),H=h+lines.length*23+18;
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);
 lines.forEach((line,i)=>{
   let label=document.createElementNS('http://www.w3.org/2000/svg','text');
   label.setAttribute('x','16');label.setAttribute('y',h+18+i*23);label.setAttribute('font-family','Consolas,monospace');label.setAttribute('font-size','15');label.setAttribute('fill','#163746');label.textContent=line;svg.append(label);
 });
 download(id==='canvas'?'quiver.svg':'marked-map.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml');
}
$('save').onclick=()=>{
 form(L("Export / Import","导出与导入"),`<p>${L("Save before closing the page. A project stores both representations, degrees and vertex positions. Export individual diagrams as SVG or the full report as text.","项目文件保留两种表示、次数和顶点位置。关闭页面前请保存。导出的 SVG 为单独图形，完整关系和分次见计算明细。")}</p><div class="row"><button type="button" id="json">${L("Save project (JSON)","保存项目 JSON")}</button><button type="button" id="txt">${L("Report (TXT)","计算明细 TXT")}</button><button type="button" id="sq">${L("Quiver (SVG)","箭图 SVG")}</button><button type="button" id="sm" ${!linked?'disabled':''}>${L("Map (SVG)","地图 SVG")}</button></div><label>${L("Open a Gentle Lab project","打开本程序保存的项目")}<input type="file" accept=".json" id="file"></label>`);
 $('json').onclick=()=>download('gentle-project.json',JSON.stringify({version:1,q:data.q,pos:[...data.pos],map:linked?notation(linked.M):null,nodes:linked?[...linked.nodes]:null,arrows:linked?[...linked.arrows]:null},null,2),'application/json');
 $('txt').onclick=()=>download('gentle-results.txt','\ufeff'+report());
 $('sq').onclick=()=>saveSvg('canvas');$('sm').onclick=()=>saveSvg('diagram');
 $('file').onchange=async ev=>{
   try{
     const f=ev.target.files[0];if(!f)return;
     const {version,q,pos,map,nodes,arrows}=JSON.parse(await f.text());
     const fail=()=>{throw Error(L("The project data or the two representations are inconsistent.","项目结构或两种表示不一致。"))};
     if(version!==1||!Array.isArray(q.v)||!Array.isArray(q.e)||!Array.isArray(q.r))fail();
     let positions=new Map(pos),valid=s=>typeof s==='string'&&/^[\p{L}\p{N}_'′-]+$/u.test(s);
     if(!q.v.every(x=>valid(x)&&positions.has(x)&&Array.isArray(positions.get(x))&&positions.get(x).length===2&&positions.get(x).every(Number.isFinite))||!q.e.every(a=>valid(a.id)&&q.v.includes(a.s)&&q.v.includes(a.t)&&typeof a.h==='string'&&/^[+-]?\d+$/.test(a.h))||!q.r.every(r=>r.length===2&&r.every(x=>q.e.some(a=>a.id===x))))fail();
     if(map){
       G.validate(q);const M=G.parse(...map),labels={nodes:new Map(nodes),arrows:new Map(arrows)};
       if(G.signature(G.mapping(M,labels).q)!==G.signature(q))fail();
       install(M,-1,labels,positions);
     }else{setMode('move');update(q,positions)}
     $('modal').close();
   }catch(e){$('error').textContent=L("Import failed. ","导入失败。")+e.message}
 };
};
$('help').onclick=()=>form(L("Help","使用说明"),L(`<h3>Start with a graded marked map</h3><p>Choose “Enter ζ, α, η”. Try ζ = (^1 2 3 4), α = (1 3)(2 4) and η = 1:7 3:-3. Select “Apply and compute” to get Ã = 2. Read the ζ-cycles counterclockwise around the disks. Filled dots mark initial darts. Crossings do not create vertices. The pairs in α specify the edges.</p>
<h3>Start with a graded locally gentle quiver</h3><p>Choose “New” and click to add vertices. Select “Arrow” and click the source and target. Select “Zero relation” and click two arrows in path order. Click a twice to enter a² = 0. Unlisted compositions are nonzero. In “Move” mode, drag vertices or click an arrow to edit its name and degree. You can also use “Text input”.</p>
<p>While drawing, the program flags disconnected quivers and violations of the locally gentle conditions. Results update as soon as the input is valid. Reconstructing the map can renumber darts. See the correspondence table below the diagrams.</p>
<h3>Check the calculation</h3><p>Examples 6.7, 6.11 and 6.12 use the permutations from the paper with illustrative gradings. The AG multiset retains multiplicities. In genus 1 the program computes Ã. It computes Arf when p = 0 and all generalized boundary winding numbers are 2 modulo 4. Theorem 6.13 requires smoothness on both sides to test equivalence of perfect derived categories.</p>
<p>The algorithm contracts a spanning tree as in Appendix 8, then uses symplectic elimination modulo 2 on the chord intersection matrix. The basis can differ from one obtained by cutting the surface. See Definition 3.34 for local contributions to winding numbers. Calculations use arbitrary-precision integers. Zoom in or consult the correspondence table for large diagrams.</p>
<h3>Save and resume</h3><p>All calculations run locally. Choose “Export / Import” to save and reopen a project. Undo restores up to 60 steps, including the original labels after switching to the graded Koszul dual.</p>`,
`<h3>从分次标记地图开始</h3><p>点击「输入 ζ, α, η」。例如 ζ = (^1 2 3 4)，α = (1 3)(2 4)，η = 1:7 3:-3。点击应用后可看到 Ã = 2。地图中的圆盘表示 ζ 轮换，按逆时针方向读数，实心点表示初始 dart。画面交叉不产生顶点，配对以 α 为准。</p>
<h3>从分次局部温和箭图开始</h3><p>点击「新建」，逐点添加顶点。切换到「箭头」依次点起点和终点。切换到「零关系」按行走顺序点两支箭头。要输入 a² = 0，就连续选两次 a。遗漏的关系按非零处理。点击「移动」后可拖动顶点，点箭头可改名称和分次。也可用「文本输入」。</p>
<p>画图过程中，暂时不连通或不满足局部温和条件时会显示原因。补齐箭头和关系后自动重算。从箭图重建地图时 dart 可能重新编号，对应关系见下方表格。</p>
<h3>如何核对计算</h3><p>例 6.7、6.11 和 6.12 采用文中的 ζ、α，具体整数分次由程序示例选取。AG 保留重数。按第 6.2 节，亏格 1 计算 Ã。p = 0 且所有广义边界 w ≡ 2 mod 4 时计算 Arf。判定 per(A) 等价还要核实双方满足定理 6.13 的光滑性假设。</p>
<p>采用附录 8 的生成树收缩，并用弦交叉矩阵上的模 2 辛消元求二次型的 Arf。未按附录逐次切割，基的选择可能不同。回路 C 的局部贡献见定义 3.34。计算使用任意精度整数。大型箭图可缩放或查看对应表。</p>
<h3>保存</h3><p>所有操作在本地完成。选择「导出 / 导入」保存项目，下次打开后可继续编辑。撤销可恢复最近 60 步。切换到分次 Koszul 对偶后，用撤销回到原标号。</p>`));
function changeLanguage(next){
 if(locale===next)return;
 const open=[...document.querySelectorAll('#results details')].map(d=>d.open);
 const views=[...document.querySelectorAll('.board,.foot')].map(d=>[d,d.scrollLeft,d.scrollTop]);
 locale=next;
 document.documentElement.lang=L('en','zh-CN');
 for(const el of document.querySelectorAll('[data-en]'))el.textContent=L(el.dataset.en,el.dataset.zh);
 for(const el of document.querySelectorAll('[data-zh-label]'))el.setAttribute('aria-label',L(el.dataset.enLabel,el.dataset.zhLabel));
 for(const el of document.querySelectorAll('[data-zh-title]'))el.title=L(el.dataset.enTitle,el.dataset.zhTitle);
 for(const el of document.querySelectorAll('[data-language]'))el.setAttribute('aria-pressed',String(el.dataset.language===locale));
 $('toast').hidden=true;
 renderExamples();
 refresh();
 document.querySelectorAll('#results details').forEach((d,i)=>d.open=open[i]??d.open);
 for(const [view,x,y] of views){view.scrollLeft=x;view.scrollTop=y}
}
for(const b of document.querySelectorAll('[data-language]'))b.onclick=()=>changeLanguage(b.dataset.language);
example(0);

