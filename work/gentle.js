"use strict";
// Hu, Wang, Ye — Marked combinatorial maps and locally gentle algebras.
// Darts and labels are strings. All degrees and winding numbers use BigInt.
// UI language resets on each page load. Project data stays language independent.
let locale = 'en';
const L = (en,zh) => locale === 'en' ? en : zh;
const Gentle = (() => {
const check=(ok,message)=>{if(!ok)throw Error(message)};
const sum=a=>a.reduce((s,x)=>s+x,0n);
const next=(a,i)=>a[(i+1)%a.length];
const uniq=a=>[...new Set(a)];
const key=(x,y)=>x+' '+y;
const gcd=(x,y)=>{x=x<0n?-x:x;y=y<0n?-y:y;while(y)[x,y]=[y,x%y];return x};
function integer(x){
  check(/^[+-]?\d+$/.test(String(x)),L("Expected an integer degree, received “","次数必须是整数，收到「")+x + L("”.","」。"));
  return BigInt(x);
}
function cycles(src,paired,compact=false){
  src=src.replace(/\\hat\s*\{(\d+)\}/g,'^$1');
  if(compact)src=src.replace(/(\d)\u0302/g,'^$1').replace(/(\d)(?=\d|\^|\*|ˆ)/g,'$1 ');
  src=src.trim().replace(/[（]/g,'(').replace(/[）]/g,')').replace(/[,，;；]/g,' ').replace(/(\d+)\u0302/g,'^$1').replace(/\*|ˆ/g,'^');
  check(src && !src.replace(/\([^()]*\)/g,'').trim(),L("Use parentheses for the ","请用圆括号写出 ")+(paired?L("transpositions of α","α 的对换"):L("cycles of ζ","ζ 的轮换")) + L(".","。"));
  return [...src.matchAll(/\(([^()]*)\)/g)].map(([,body])=>{
    let ds=body.trim().split(/\s+/);
    check(ds.every(x=>/^\^?\d+$/.test(x)),L("Number darts with nonnegative integers. Put ^ before each initial dart.","dart 请用非负整数标号，初始 dart 前加 ^。"));
    let k=ds.findIndex(x=>x.startsWith('^'));
    check(ds.filter(x=>x.startsWith('^')).length<=1,L("A ζ-cycle can have at most one initial dart.","一个 ζ 轮换至多标记一个初始 dart。"));
    if(paired){check(k<0&&ds.length===2,L("Write each α pair as (x y). Separate the numbers with spaces or commas.","α 的每一项须为 (x y)，数字间请加空格或逗号。"));return ds}
    if(k>=0){ds[k]=ds[k].slice(1);ds=ds.slice(k).concat(ds.slice(0,k))}
    return {d:ds,m:k>=0};
  });
}
function parse(zeta,alpha,eta='',compact=false){
  const z=cycles(zeta,false,compact),a=cycles(alpha,true,compact),D=z.flatMap(v=>v.d).sort((x,y)=>BigInt(x)<BigInt(y)?-1:1);
  check(D.every(x=>String(BigInt(x))===x),L("Dart numbers cannot have leading zeros.","dart 编号不能有前导 0。"));
  const h=new Map(D.map(x=>[x,0n]));
  eta=eta.trim().replace(/[，,;；]/g,' ').replace(/−/g,'-').replace(/\s*[:=：]\s*/g,':');
  if(eta&&eta!=='0'){
    let items=eta.split(/\s+/);
    if(eta.includes(':')){
      const seen=new Set();
      for(const item of items){
        let [x,n,...other]=item.split(':');
        check(h.has(x)&&n!==undefined&&!other.length,L("Invalid grading entry “","η 的指定项「")+item+L("”. Use entries such as 1:2 3:-1.","」无效，请按 1:2 3:-1 填写。"));
        check(!seen.has(x),'η('+x+L(") is specified more than once.",") 重复指定。"));seen.add(x);h.set(x,integer(n));
      }
    }else{
      check(items.length===D.length,L("Enter ","按编号升序需要 ")+D.length+L(" degrees in increasing dart order, including zero for terminal darts, or use entries such as 1:2 3:-1."," 个次数（含终止 dart 的 0），也可用 1:2 3:-1。"));
      D.forEach((x,i)=>h.set(x,integer(items[i])));
    }
  }
  return index({z,a,h});
}
function index({z,a,h}){
  const D=z.flatMap(v=>v.d), A=new Map(), Z=new Map(), I=new Set(), V=new Map(), P=new Map(), H=new Map();
  check(D.length&&a.length,L("D cannot be empty.","D 不能为空。"));
  check(uniq(D).length===D.length,L("Every dart must occur only once in ζ.","ζ 中的 dart 不能重复。"));
  check(a.flat().length===D.length&&uniq(a.flat()).length===D.length,L("Each dart must occur exactly once in the pairs of α.","α 必须恰好配对所有 dart，每个只出现一次。"));
  for(let [x,y] of a){A.set(x,y);A.set(y,x)}
  z.forEach(({d,m},v)=>{
    if(m)I.add(d[0]);
    let total=0n;
    d.forEach((x,i)=>{
      check(A.has(x),L("Missing dart in α: ","α 缺少 dart ")+x + L(".","。"));
      Z.set(x,next(d,i));V.set(x,v);P.set(x,total);
      total+=h.get(x);
    });
    H.set(v,total);
    check(!m||h.get(d.at(-1))===0n,L("Terminal dart ","终止 dart ")+d.at(-1)+L(" must have degree 0 (Definition 3.33)."," 的次数必须为 0（定义 3.33）。"));
  });
  const reach=new Set([D[0]]);
  for(let x of reach){reach.add(A.get(x));reach.add(Z.get(x))}
  check(reach.size===D.length,L("The action of ζ and α on D is not transitive. Check that the map is connected.","ζ 和 α 在 D 上不传递，请检查连通性。"));
  return {z,a,h,D,A,Z,I,V,P,H};
}
function mapping(M,labels={}){
  const {a,D,A,Z,I,h}=M, nodes=new Map(), arrows=new Map();
  const v=a.map(([x,y],i)=>{
    let id=labels.nodes?.get(x)??String(i+1);
    nodes.set(x,id);nodes.set(y,id);return id;
  });
  let e=[],r=[];
  for(let x of D)if(!I.has(Z.get(x))){
    const id=labels.arrows?.get(x)??'a'+x;
    arrows.set(x,id);e.push({id,s:nodes.get(x),t:nodes.get(Z.get(x)),h:String(h.get(x))});
  }
  for(let [x,id] of arrows){
    const b=arrows.get(A.get(Z.get(x)));
    if(b!==undefined)r.push([id,b]);
  }
  return {q:{v,e,r},nodes,arrows};
}
function validate(q){
  const {v,e,r}=q;
  const valid=x=>typeof x==='string'&&/^[\p{L}\p{N}_'′-]+$/u.test(x);
  check(v.length,L("Add a vertex to the canvas or enter a graded marked map.","请在画布上添加顶点，或输入一个 marked map。"));
  check(v.every(valid)&&e.every(x=>valid(x.id)),L("Names can contain letters, numbers, underscores, apostrophes and hyphens.","名称可由文字、数字、下划线、撇号和短横线组成。"));
  check(uniq(v).length===v.length,L("Duplicate vertex name.","顶点名称重复。"));
  const E=new Map(e.map(x=>[x.id,x]));
  check(E.size===e.length,L("Duplicate arrow name.","箭头名称重复。"));
  const incoming=new Map(v.map(x=>[x,[]])),outgoing=new Map(v.map(x=>[x,[]]));
  for(const a of e){
    check(outgoing.has(a.s)&&incoming.has(a.t),L("Arrow ","箭头 ")+a.id+L(" has an endpoint outside the vertex list."," 的端点不在顶点表中。"));
    integer(a.h);outgoing.get(a.s).push(a);incoming.get(a.t).push(a);
  }
  for(let x of v)check(incoming.get(x).length<=2&&outgoing.get(x).length<=2,L("Vertex ","顶点 ")+x+L(" has more than two incoming or outgoing arrows."," 的入度或出度超过 2。"));
  const R=new Set();
  for(const [x,y] of r){
    check(E.has(x)&&E.has(y)&&E.get(x).t===E.get(y).s,L("Relation ","关系 ")+x+'·'+y+L(" contains an unknown arrow or cannot be composed from left to right."," 未定义或无法从左到右复合。"));
    check(!R.has(key(x,y)),L("Relation ","关系 ")+x+'·'+y+L(" occurs more than once."," 重复。"));R.add(key(x,y));
  }
  const succ=new Map(),pred=new Map();
  for(const a of e){
    for(const zero of [false,true]){
      const f=outgoing.get(a.t).filter(b=>R.has(key(a.id,b.id))===zero);
      const b=incoming.get(a.s).filter(b=>R.has(key(b.id,a.id))===zero);
      check(f.length<=1&&b.length<=1,L("Arrow ","箭头 ")+a.id+L(" has two "," 有两个")+(zero?L("forbidden ","零关系"):L("permitted ","非零"))+(f.length>1?L("successors","后继"):L("predecessors","前驱"))+L(". Check the relations I (Definition 2.29).","，请检查关系 I（定义 2.29）。"));
      if(!zero&&f.length)succ.set(a,f[0]);
      if(!zero&&b.length)pred.set(a,b[0]);
    }
  }
  let seen=new Set([v[0]]);
  for(let x of seen){for(let a of outgoing.get(x))seen.add(a.t);for(let a of incoming.get(x))seen.add(a.s)}
  check(seen.size===v.length,L("The quiver is disconnected. Add arrows or remove extra vertices.","箭图尚未连通。请继续连线，或删去多余的顶点。"));
  return {succ,pred};
}
// Each occurrence in a permitted path is a different dart, even at a repeated vertex.
function inverse(q){
  const {succ,pred}=validate(q), nodes=new Map(),arrows=new Map(),h=new Map(),z=[],used=new Set();
  const pair=new Map(q.v.map(x=>[x,[]]));
  function add(x,a){
    const d=String(h.size+1);
    nodes.set(d,x);pair.get(x).push(d);
    if(a)arrows.set(d,a.id);
    h.set(d,a?integer(a.h):0n);return d;
  }
  for(let m of [true,false])for(let first of q.e){
    if(used.has(first)||m===pred.has(first))continue;
    let d=[],a=first;
    while(a&&!used.has(a)){
      used.add(a);d.push(add(a.s,a));
      if(!succ.has(a))d.push(add(a.t));
      a=succ.get(a);
    }
    z.push({d,m});
  }
  for(let [x,p] of pair){
    check(p.length<=2,L("Vertex ","顶点 ")+x+L(" corresponds to more than two darts."," 对应超过两个 dart。"));
    while(p.length<2)z.push({d:[add(x)],m:true});
  }
  const M=index({z,a:[...pair.values()],h});
  const result=mapping(M,{nodes,arrows});
  check(signature(result.q)===signature(q),L("The reconstructed quiver does not match the input.","反向构造未通过箭图复核。"));
  return {M,nodes,arrows,q};
}
function signature(q){
  return JSON.stringify([[...q.v].sort(),q.e.map(({id,s,t,h})=>[id,s,t,String(integer(h))].join(' ')).sort(),q.r.map(x=>x.join(' ')).sort()]);
}
function boundaries(M){
  const {D,A,Z,I,V,H,z,h}=M,seen=new Set(),B=[];
  for(let start of D)if(!seen.has(start)){
    const d=[];let x=start;
    do{seen.add(x);d.push(x);x=Z.get(A.get(x))}while(x!==start);
    const marks=d.filter(y=>I.has(y)),n=marks.length;
    const u=sum(d.map(y=>h.get(A.get(y)))),v=sum(marks.map(y=>H.get(V.get(y))));
    const w=u-v+BigInt(2*n-d.length);
    let seg=[];
    if(n){
      let k=d.indexOf(marks[0]);
      for(let i=0;i<d.length;i++){let y=d[(k+i)%d.length];if(I.has(y))seg.push([]);seg.at(-1).push(y)}
    }else seg.push(d);
    B.push({d,n,u,v,w,seg,inner:false});
  }
  z.forEach(({d,m},i)=>{if(!m)B.push({d,n:0,w:-H.get(i),u:0n,v:H.get(i),inner:true})});
  return B;
}
// Direct complementary grading (Def. 6.16).
function dual(M){
  let z=[],h=new Map();
  for(const b of boundaries(M))if(!b.inner)for(const s of b.seg)z.push({d:[...s].reverse(),m:b.n>0});
  for(let [x,y] of M.Z)h.set(y,M.I.has(y)?0n:1n-M.h.get(x));
  return index({z,a:M.a,h});
}
function winding(M,loop){
  let {A,V,P,H,z}=M;
  return sum(loop.map((d,i)=>{
    const x=A.get(d),y=next(loop,i),k=V.get(x),v=z[k];
    check(x!==y&&k===V.get(y),L("The fundamental cycle does not close correctly.","基本回路衔接错误。"));
    const delta=P.get(y)-P.get(x);
    if(v.d.indexOf(x)<v.d.indexOf(y))return delta-1n;
    return v.m?delta+1n:delta+H.get(k)-1n;
  }));
}
// Fundamental cycles, contracted cyclic order and intersection form over F2.
function basis(M,g){
  if(!g)return {loops:[],pairs:[],tree:[],order:[]};
  const {z,a,A,V,Z}=M,tree=new Set(),seen=new Set([0]),par=new Map(),height=new Map([[0,0]]);
  for(let v of seen)for(let x of z[v].d){
    let y=A.get(x),u=V.get(y);
    if(!seen.has(u)){
      tree.add(x);tree.add(y);par.set(u,y);height.set(u,height.get(v)+1);seen.add(u);
    }
  }
  const loops=[];
  for(let [x,y] of a)if(!tree.has(x)){
    let u=V.get(y),v=V.get(x),L=[x],R=[];
    while(u!==v){
      if(height.get(u)>=height.get(v)){let d=par.get(u);L.push(d);u=V.get(A.get(d))}
      else{let d=par.get(v);R.push(A.get(d));v=V.get(A.get(d))}
    }
    const path=L.concat(R.reverse());
    loops.push({x,y,path,w:winding(M,path)});
  }
  let order=[],pos=new Map(),d=loops[0].x;
  do{
    if(tree.has(d))d=A.get(d);
    else{pos.set(d,order.length);order.push(d)}
    d=Z.get(d);
  }while(d!==loops[0].x);
  check(order.length===2*loops.length,L("Spanning tree contraction failed.","生成树收缩错误。"));
  const bit=i=>1n<<BigInt(i);
  let rows=loops.map(({x,y},i)=>{
    const l=Math.min(pos.get(x),pos.get(y)),r=Math.max(pos.get(x),pos.get(y));
    const between=t=>l<pos.get(t)&&pos.get(t)<r;
    let mask=0n;
    loops.forEach(({x,y},j)=>{if(between(x)!==between(y))mask|=bit(j)});
    return {i,mask,vec:bit(i),q:Number((loops[i].w/2n+1n)&1n)};
  });
  let pairs=[];
  // mask records pairings against the residual basis. Orthogonal projection
  // c -> c + <c,b>a + <c,a>b; q changes by u*q(a)+v*q(b)+u*v.
  while(rows.length){
    const a=rows.shift(),j=rows.findIndex(b=>a.mask&bit(b.i));
    if(j<0)continue;
    const b=rows.splice(j,1)[0];
    pairs.push([a,b]);
    for(let c of rows){
      const u=!!(c.mask&bit(b.i)),v=!!(c.mask&bit(a.i));
      if(u){c.mask^=a.mask;c.vec^=a.vec;c.q^=a.q}
      if(v){c.mask^=b.mask;c.vec^=b.vec;c.q^=b.q}
      if(u&&v)c.q^=1;
    }
  }
  check(pairs.length===g,L("The rank of the intersection form does not match the genus.","交叉型的秩与亏格不一致。"));
  return {loops,pairs,tree:a.filter(([x])=>tree.has(x)),order};
}
function compute(M){
  const B=boundaries(M),outer=B.filter(b=>!b.inner);
  const g=(2-M.z.length+M.a.length-outer.length)/2;
  check(Number.isInteger(g)&&g>=0&&sum(B.map(b=>b.w+2n))===4n-4n*BigInt(g),L("The Euler characteristic check failed.","Euler 公式复核失败。"));
  const ag=B.map(b=>[b.n,BigInt(b.n)-b.w]).sort(([a,x],[b,y])=>a-b||(x<y?-1:x>y?1:0));
  const {loops,pairs,tree,order}=basis(M,g);
  const p=Number([...B,...loops].some(b=>b.w%2n!==0n));
  const defined=!p&&B.every(b=>(b.w-2n)%4n===0n);
  const arf=defined?pairs.reduce((s,[a,b])=>s^(a.q*b.q),0):null;
  const factors=g===1?[...B.map(b=>b.w+2n),...pairs[0].map(r=>loops[r.i].w)]:[];
  const extra=g===1?factors.reduce(gcd,0n):null;
  const gd=outer.some(b=>!b.n)?Infinity:outer.flatMap(b=>b.seg).reduce((m,s)=>Math.max(m,s.length-1),0);
  const dim=M.z.every(v=>v.m)?BigInt(M.a.length)+sum(M.z.map(({d})=>BigInt(d.length)*BigInt(d.length-1)/2n)):Infinity;
  return {B,g,ag,p,arf,extra,gd,dim,loops,pairs,tree,order,factors};
}
return {parse,index,mapping,inverse,validate,compute,dual,winding,signature};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Gentle;
