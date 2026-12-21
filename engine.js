/* All amounts are integer MYR. This module deliberately has no network or DOM access. */
(function(root){
'use strict';
const model=root.PAW_MODEL, price=10, goal=30, limit=2, pool=4;
const pets=[
 ['Kaya','Bukit Friends','Selangor',14,'Kaya brings her red scarf to the gate every morning. She’s always first in line for a walk.',[1,18,1,2,2,1,1,1,1,1]],
 ['Milo','Window Seat Rescue','Kuala Lumpur',9,'Milo is an expert sunbeam tracker. He likes a quiet breakfast and a warm lap afterwards.',[2,16,1,1,2,1,1,1,1,1]],
 ['Kopi','Bukit Friends','Selangor',21,'Kopi is learning to sit. He often gets halfway there before his tail takes over.',[1,3,1,1,2,1,2,2,2,1]],
 ['Lulu','Window Seat Rescue','Kuala Lumpur',6,'Lulu pounces on every stray shoelace. Then she curls up with the nearest volunteer.',[2,2,1,2,1,1,2,2,1,1]],
 ['Pip','Window Seat Rescue','Kuala Lumpur',18,'Pip supervises the morning rounds from the top of the laundry basket.',[2,5,0,1,2,1,2,1,1,1]],
 ['Teddy','Bukit Friends','Selangor',25,'Teddy has a soft spot for empty benches. Leave a little room and he’ll sit beside you.',[1,60,0,1,1,2,1,1,1,1]],
 ['Nori','Window Seat Rescue','Kuala Lumpur',11,'Nori chirps at birds through the window and saves her loudest purr for supper.',[2,10,0,2,2,1,1,1,1,1]],
 ['Bean','Bukit Friends','Selangor',4,'Bean loves a puddle. Her foster family always has a towel by the door.',[1,5,1,2,2,2,2,1,1,1]]
].map(([name,shelter,city,seed,story,x],id)=>({id,name,shelter,city,seed,story,x}));
const mins=[1,0,0,1,1,1,1,1,1,1],maxs=[2,180,1,2,4,3,3,3,3,3];
function score(x){
 if(!Array.isArray(x)||x.length!==10||!x.every((v,i)=>Number.isInteger(v)&&v>=mins[i]&&v<=maxs[i])) throw Error('Check all intake fields. Age must be 0–180 whole months.');
 let s=model.bias;
 for(let n of model.trees){
   while(Array.isArray(n)) n=n[x[n[0]]<=n[1]?2:3];
   s+=n;
 }
 return 1/(1+Math.exp(-s));
}
const start=()=>({rev:0,edit:null,log:[]});
function roster(state){
 return pets.map(p=>state.edit?.id===p.id?{...p,x:state.edit.x,name:state.edit.name,seed:0,story:'A new arrival in our foster network. Your gift can help with everyday food and care while we look for a home.'}:p);
}
function ranked(state){
 const list=roster(state).map(p=>({...p,score:score(p.x)}));
 for(const t of [1,2]){
  const cohort=list.filter(p=>p.x[0]===t).sort((a,b)=>b.score-a.score||a.id-b.id);
  cohort.forEach((p,i)=>{p.rank=i+1;p.slot=i<Math.ceil(cohort.length/4)});
 }
 return list;
}
function intake(state,id,x,name){
 if(state.log.length)throw Error('Matching is locked after checkout. Reset the sandbox to change the intake.');
 score(x);
 if(pets[id]?.x[0]!==x[0])throw Error('Choose a slot of the same species.');
 if(!/^[\p{L}][\p{L} '-]{0,15}$/u.test(name)||pets.some(p=>p.id!==id&&p.name.toLowerCase()===name.toLowerCase()))throw Error('Use a unique pet name, 1–16 letters. Spaces, apostrophes and hyphens are OK.');
 return {rev:state.rev+1,edit:{id,x:[...x],name},log:[]};
}
const sum=(list,key)=>list.reduce((s,a)=>s+a[key],0);
function campaigns(state){
 const live=state.log.filter(g=>!g.reversed);
 return ranked(state).map(p=>{
  const gifts=live.filter(g=>g.id===p.id),direct=sum(gifts,'days'),bonus=sum(gifts,'extra');
  const funded=p.seed+direct+bonus, left=goal-funded;
  const avail=p.slot?Math.max(0,Math.min(limit-bonus,pool-sum(live,'extra'),left-1)):0;
  return {...p,direct,bonus,funded,left,avail};
 });
}
function quote(p,days){
 if(!Number.isInteger(days)||days<1||days>p.left)throw Error('Choose 1 to '+p.left+' whole days.');
 const extra=Math.min(days,p.avail,p.left-days);
 return {id:p.id,days,extra,gross:price*(days+extra),paid:price*days};
}
function pay(state,request,now){
 if(state.log.some(g=>g.key===request.key))return state;
 if(state.rev!==request.rev)throw Error('The campaign changed. Reopen checkout to review your gift.');
 if(!/^[A-Za-z0-9-]{5,80}$/.test(request.key))throw Error('Invalid checkout reference.');
 if(state.log.filter(g=>now-g.when<60000).length>=5)throw Error('Five checkouts per minute in this sandbox. Try again shortly.');
 const q=quote(campaigns(state)[request.id],request.days);
 if(q.extra!==request.extra||q.paid!==request.paid||q.gross!==request.gross)throw Error('Amount changed. Review the updated gift.');
 return {...state,rev:state.rev+1,log:[...state.log,{...q,key:request.key,when:now,reversed:false}]};
}
function reverse(state,key){
 if(!state.log.some(g=>g.key===key&&!g.reversed))return state;
 return {...state,rev:state.rev+1,log:state.log.map(g=>g.key===key?{...g,reversed:true}:g)};
}
root.Paw={pets,start,score,intake,roster,ranked,campaigns,quote,pay,reverse,price,goal,limit,pool,sum};
})(window);
