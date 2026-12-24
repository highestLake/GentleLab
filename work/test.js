"use strict";
const G=require('./gentle.js'), assert=require('node:assert/strict');
const {parse,compute,mapping,inverse,dual}=G;
const z='(^1 2 3)(^4 5 6 7 8 9)(^10 11 12)',a='(1 4)(3 9)(2 10)(5 7)(6 12)(8 11)';
function summary(M){let {ag,g,p,arf,extra,dim,gd}=compute(M);return {ag,g,p,arf,extra,dim,gd}}
function test(M){
  const x=summary(M),q=mapping(M).q;
  assert.deepEqual(summary(inverse(q).M),x);
  const {dim,gd,...s}=x,{dim:dualdim,gd:dualgd,...t}=summary(dual(M));
  assert.deepEqual(t,s);assert.deepEqual(summary(dual(dual(M))),x);
  assert.equal(dim===Infinity,dualgd===Infinity);assert.equal(dualdim===Infinity,gd===Infinity);
  q.e.reverse();q.v.reverse();
  assert.deepEqual(summary(inverse(q).M),x);
}
const big=parse(z,a,'5:1 8:1 11:2');
const project=require('../examples/genus-3.json');
const genusThree=parse(...project.map);
const labels={nodes:new Map(project.nodes),arrows:new Map(project.arrows)};
assert.equal(G.signature(mapping(genusThree,labels).q),G.signature(project.q));
assert.deepEqual(summary(genusThree),{ag:[[3,13n]],g:3,p:0,arf:1,extra:null,dim:43n,gd:8});
test(genusThree);
assert.equal(compute(big).arf,1);
assert.equal(compute(parse(z,a,'5:1 8:1')).arf,0);
assert.equal(compute(parse(z,a)).arf,null);
assert.deepEqual(compute(parse('(^1)(^2)','(1 2)')).ag,[[2,0n]]);
assert.equal(compute(parse('(^1 2 3 4)','(1 3)(2 4)','1:7 2:0 3:-3')).extra,2n);
assert.equal(compute(parse('(^1 2 3 4)','(1 3)(2 4)','1:1 2:0 3:1')).extra,0n);
assert.deepEqual(compute(parse('(1 2 3)(4 ^5)(^6)','(1 4)(2 5)(3 6)','1 2 3 0 5 0')).ag,[[0,-4n],[0,6n],[2,2n]]);
const e11=parse('(^1 2 3)(^5 6 4)(7 8)','(1 6)(3 4)(5 8)(2 7)','1 2 0 0 5 6 7 8');
assert.deepEqual(compute(e11).B.map(b=>b.w),[3n,10n,-2n,-15n]); 
for(let M of [big,e11,parse('(^1 2)','(1 2)'),parse('(1)(2)','(1 2)'),parse('(^1)(^2)','(1 2)'),parse('(^1)(2)','(1 2)','2:9999999999999999999999999999')])test(M);
assert.throws(()=>parse('(^1 2)','(1 2)','2:1'));
assert.throws(()=>parse('(^1 ^2)','(1 2)'));
assert.throws(()=>parse('(^1)(2)(3 4)','(1 2)(3 4)'));
assert.throws(()=>inverse({v:['v'],e:['a','b'].map(id=>({id,s:'v',t:'v',h:'0'})),r:[]}));
let seed=58334;
function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
let count=0,arfcount=0;
for(let k=0;k<2500;k++){
  const n=rand(16)+1,ds=Array.from({length:2*n},(_,i)=>String(i+1)),a=[];
  const pop=()=>ds.splice(rand(ds.length),1)[0];
  while(ds.length)a.push([pop(),pop()]);
  let z=[],h=new Map();
  for(let i=1;i<=n*2;i++){
    if(!z.length||rand(5)===0)z.push({m:rand(3)!==0,d:[]});
    z.at(-1).d.push(String(i));h.set(String(i),BigInt(rand(13)-6));
  }
  for(let v of z)if(v.m)h.set(v.d.at(-1),0n);
  let M;
  try{M=G.index({z,a,h})}catch(e){if(!e.message.includes('transitive'))throw e;continue}
  test(M);count++;let C=compute(M);
  if(C.g===2&&C.arf!==null)arfcount++;
  // Ex. 6.12 — comparison against the four explicit formulas in the paper.
  if(k<500){
    const t=Array.from({length:13},()=>rand(11)-5);t[3]=t[9]=t[12]=0;
    const [,u,v,,d,e,f,g,j,,r,s]=t;
    let w=[e+f-1,f+g+s-2,-u-v+d+e+f+g+j,u+r-d-e-f-g-1];
    let q=w.map(x=>(x/2+1)&1),p=Number(w.some(x=>x%2));
    let M=parse('(^1 2 3)(^4 5 6 7 8 9)(^10 11 12)','(1 4)(3 9)(2 10)(5 7)(6 12)(8 11)',t.slice(1).join(' '));
    const c=compute(M);
    assert.deepEqual(c.ag,[[3,9n]]);assert.equal(c.p,p);
    assert.equal(c.arf,p?null:(q[0]*q[1])^(q[2]*q[3]));
    test(M);
  }
}
console.log('OK',count,'random connected maps',arfcount);
