const assert=require('node:assert/strict');
const {createTrial}=require('./reload.cjs');
const ids=[5,8,13,15,18,83,84,85,89,90,100];
let count=0;
for(let number of ids){
 const choices=new Set(),patterns=new Set();
 for(let k=0;k<1024;k++){
  let c=createTrial(number-1,k*730129+456,.842);
  for(let s of c.steps){
   if(s.kind!=='tap')continue;
   count++;
   assert.equal(s.nodes.length,4,number);
   const l=s.nodes.map(n=>n.l);
   for(let i of s.order)assert(i>=0&&i<4);
   if(number===8||number===100){
    assert.equal(new Set(l).size,4);
    assert.deepEqual(s.ribbon,s.order.map(i=>l[i]));
    assert.equal(s.order.length,number===8?4:3)
   }
   if(s.pairs){
    assert.equal(new Set(l).size,2);
    for(let v of l)assert.equal(l.filter(a=>a===v).length,2)
   }
   if(number===15){
    const q=s.nodes.slice().sort((a,b)=>a.x-b.x);
    for(let i=1;i<q.length;i++)assert(q[i].x-q[i-1].x-q[i].move.w-q[i-1].move.w>=s.r*2+34)
   }
   if(number===85)assert.equal(l.filter(a=>a===l[s.order[0]]).length,1);
   if(number===5)assert.deepEqual(s.order,l.map((v,i)=>v===s.wanted?i:-1).filter(i=>i!==-1));
   choices.add(l.slice().sort().join(''));patterns.add(JSON.stringify(s.nodes))
  }
 }
 assert(patterns.size>1000);if([5,8,84,85,90,100].includes(number))assert(choices.size>10)
}
assert.equal(createTrial(85,42).steps[0].nodes.length,6);
assert.equal(createTrial(87,42).steps[0].nodes.length,6);
console.log('Four selectable shapes verified in',count,'fields, including both code challenges and face-down matching. Number tasks remain independent.')

