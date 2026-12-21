'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../model.js');require('../engine.js');
const E=global.Paw;
const base=E.start(),list=E.campaigns(base);
assert.equal(list.length,8);
assert.deepEqual(list.filter(p=>p.slot).map(p=>p.name),['Kaya','Milo']);
assert.ok(Math.abs(list[0].score-.6170457086794551)<1e-9);
let x=[1,2,1,2,2,1,2,1,1,1];
let trial=E.intake(base,0,x,'Sunny');
assert.equal(E.ranked(trial)[0].rank,4);
x[1]=14;
assert.equal(E.ranked(trial)[0].rank,4);
trial=E.intake(base,0,x,'Sunny');
assert.equal(E.ranked(trial)[0].rank,1);
assert.equal(E.campaigns(trial)[0].funded,0);
assert.throws(()=>E.intake(base,0,x,'<b>'));
assert.throws(()=>E.intake(base,0,x,'Kopi'));
assert.throws(()=>E.intake(base,1,x,'Sunny'));
for(const v of [181,-1,1.8,undefined,NaN,'2']){
 let y=x.slice();y[1]=v;assert.throws(()=>E.score(y));
}
for(const p of list){
 for(const v of [0,-1,NaN,1.5,p.left+1,Infinity])assert.throws(()=>E.quote(p,v));
 for(let n=1;n<=p.left;n++){
    const q=E.quote(p,n);
    assert.ok(q.extra<=Math.min(p.avail,n));
    assert.ok(q.gross+p.funded*10<=300);
    assert.equal(q.paid,10*n);
 }
}
function req(s,id=0,n=1){return {...E.quote(E.campaigns(s)[id],n),rev:s.rev,key:'issue-'+s.rev}}
let r=req(base,0,3);
assert.throws(()=>E.pay(base,{...r,paid:0},100));
assert.throws(()=>E.pay(base,{...r,extra:20},100));
let current=E.pay(base,r,100);
assert.strictEqual(E.pay(current,r,101),current);
assert.throws(()=>E.pay(current,{...r,key:'stale-1'},102));
assert.throws(()=>E.intake(current,0,x,'Sunny'));
assert.equal(E.campaigns(current)[0].funded,19);
assert.equal(E.campaigns(current)[0].avail,0);
current=E.reverse(current,r.key);
assert.strictEqual(E.reverse(current,r.key),current);
assert.deepEqual(E.campaigns(current),list);
let s=base;
for(let i=0;i<5;i++)s=E.pay(s,req(s,i%2),i);
assert.equal(E.sum(s.log,'extra'),4);
assert.throws(()=>E.pay(s,req(s),1000),/minute/);
s=E.pay(s,req(s),60001);
for(let i=0;i<8;i++){
 const p=E.campaigns(s)[i];
 if(p.left) s=E.pay(s,req(s,i,p.left),100000*(i+1));
}
assert.ok(E.campaigns(s).every(p=>p.left===0));
assert.ok(E.sum(s.log,'extra')<=E.pool);
console.log('PASS: scoring, rank changes, invalid inputs, all gift sizes, replay, stale quote, refund, throttle, pool and goal bounds');
