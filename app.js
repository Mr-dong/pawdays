'use strict';
const $=s=>document.querySelector(s), main=$('#main'), dlg=$('#modal'), E=Paw, STORE='pawdays-v1';
const paths={
heart:'M20.8 5.4C18.6 3 14.8 3 12 6.3C9.2 3 5.4 3 3.2 5.4C-.7 10 4.6 15.6 12 21C19.4 15.6 24.7 10 20.8 5.4Z',
sun:'M16.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12l2 2M4 20l2-2M18 6l2-2',
pin:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0Z',
star:'M10 3Q9 11 2 12Q9 13 10 21Q11 13 18 12Q11 11 10 3ZM19 2v6m-3-3h6m-3 11v5m-2.5-2.5h5',
close:'M6 6l12 12M18 6L6 18',info:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0ZM12 11v6M12 7v.5',
check:'M4 12l5 5L20 6',shield:'M12 2l8 3v7q0 6-8 10q-8-4-8-10V5ZM8 12l3 3 5-6',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
leaf:'M4 17C-1 5 14 5 21 2C21 15 15 22 6 18M2 22l12-12',
refresh:'M21 4v6h-6M3 20v-6h6M21 10a9 9 0 0 0-16-4m-2 8a9 9 0 0 0 16 4',
receipt:'M5 22V2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2ZM9 10h6M9 14h4'
};
const ico=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const fmt=v=>'RM '+v, pct=x=>(x*100).toFixed(1)+'%', days=n=>n+' day'+(n===1?'':'s');
const age=x=>x===0?'Under 1 month':x%12===0?x/12+' year'+(x===12?'':'s'):x+' month'+(x===1?'':'s');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state=E.start(), active=0, count=3, filter='All pets', custom=false, pending=null, messageTimer, saving=false, memory=false;
function notify(t){const n=$('#notice');n.textContent=t;n.className='pop';clearTimeout(messageTimer);messageTimer=setTimeout(()=>n.className='',4400)}
function read(){
 if(memory)return state;
 try{
  const s=JSON.parse(localStorage.getItem(STORE)||'null');
  if(s===null)return E.start();
  if(!Array.isArray(s.log)||!Number.isSafeInteger(s.rev))throw Error();
  if(s.edit){const e=s.edit;E.intake(E.start(),e.id,e.x,e.name)}
  let replay={...s,log:[]};
  for(const g of s.log){
    if(!Number.isSafeInteger(g.when)||!Number.isInteger(g.id)||typeof g.reversed!=='boolean'||typeof g.key!=='string'||!/^[A-Za-z0-9-]{5,80}$/.test(g.key))throw Error();
    if(!Number.isInteger(g.days)||g.days<1||g.days>30||g.paid!==g.days*10||!Number.isInteger(g.extra)||g.extra<0||g.extra>Math.min(2,g.days)||g.gross!==(g.days+g.extra)*10||!E.pets[g.id])throw Error();
  }
  replay.log=s.log;
  if(E.campaigns(replay).some(p=>p.left<0||p.bonus>(p.slot?2:0)))throw Error();
  return s;
 }catch{memory=true;notify('Storage unavailable or invalid. Using a temporary sandbox.');return E.start()}
}
state=read();
async function change(fn){
 const run=()=>{
    const next=fn(read());
    try{if(!memory)localStorage.setItem(STORE,JSON.stringify(next))}
    catch{memory=true;notify('Saved for this tab only. Local storage is unavailable.')}
    state=next;
 };
 if(navigator.locks)await navigator.locks.request(STORE,run);else run();
}
const route=()=>['desk','guide','impact'].includes(location.hash.slice(1))?location.hash.slice(1):'give';
function render(){
 let page=route();
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#impactNav').innerHTML=ico('heart',19)+' My impact'+(state.log.length?' <span>'+state.log.filter(g=>!g.reversed).length+'</span>':'');
 $('#impactNav').className=page==='impact'?'active':'';
 if(page==='give')give();
 if(page==='desk')desk();
 if(page==='impact')impact();
 if(page==='guide')guide();
}
function resetCount(){custom=false;count=Math.min(3,E.campaigns(state)[active].left)}
function matchLabel(p){return p.avail?`<span class="match">${ico('star',18)} Sponsor match</span>`:p.left?'':'<span class="match">Fully funded</span>'}
function showPet(id){active=id;resetCount();if(route()!=='give')location.hash='give';else {give();window.scrollTo(0,0);main.focus({preventScroll:true})}}
function give(){
 const p=E.campaigns(state)[active];
 if(!custom&&(count>p.left||!count))resetCount();
 main.innerHTML=`<section class="hero">
 <div class="poster" role="img" aria-label="Illustration of ${p.name}, a rescue ${p.x[0]===1?'dog':'cat'}">
 ${portrait(p.id,p.x[0])}
 ${matchLabel(p)}
 <div class="stamp">${ico('pin',17)} ${p.city}</div>
 </div>
 <div class="choose">
 <div class="kicker"><span class="line"></span> ${p.x[0]===1?'Dog':'Cat'} <i></i> ${age(p.x[1])} <i></i> ${p.x[3]===1?'Male':'Female'}</div>
 <h1>Give <em>${p.name}</em> a day of care.</h1>
 <p class="story">${p.story}</p>
 <div class="space progress-label"><strong>${p.funded} of 30 days funded</strong><span>${fmt(p.funded*10)} / 300</span></div>
 <div role="progressbar" aria-label="Days funded" aria-valuemin="0" aria-valuenow="${p.funded}" aria-valuemax="30" class="meter">${Array.from({length:30},(_,i)=>`<i class="${i<p.funded?'solid':''}"></i>`).join('')}</div>
 ${p.left?`<div class="space amount-label"><b>Choose your gift</b><span>RM 10 per day</span></div>
 <div class="amounts" role="group" aria-label="Number of days to sponsor">${[1,3,7].map(n=>`<button data-action="days" data-n="${n}" aria-pressed="${!custom&&count===n}" ${n>p.left?'disabled':''}>${days(n)}</button>`).join('')}<button data-action="custom" aria-pressed="${custom}">Custom</button></div>
 <label id="customBox" ${custom?'':'hidden'}>Days to give (1–${p.left})<input type="number" step="1" min="1" max="${p.left}" id="num" value="${count||''}" inputmode="numeric"></label>
 <div class="calc" id="calc" aria-live="polite"></div>
 <button class="primary large" id="review" data-action="review"></button>`:`
 <p class="callout">All 30 days are covered. Thank you for helping ${p.name}!</p><button data-action="next" class="primary large">Meet another pet</button>`}
 <div class="fine">${ico('shield',16)} Sandbox checkout · No real charges</div>
 </div></section>
 <section class="more" aria-labelledby="moreTitle"><div class="space subhead"><h2 id="moreTitle">Meet the crew</h2><div class="chips">${['All pets','Dogs','Cats','Matched'].map(t=>`<button aria-pressed="${filter===t}" data-action="filter" data-val="${t}">${t}</button>`).join('')}</div></div><div class="cards" id="cards"></div></section>`;
 cards();if(p.left)calc();
}
function calc(){
 const p=E.campaigns(state)[active], btn=$('#review');
 document.querySelectorAll('.amounts button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n?String(!custom&&count==+b.dataset.n):String(custom)));
 $('#customBox').hidden=!custom;
 try{
  const q=E.quote(p,count);
  $('#calc').innerHTML=`<button data-action="why">${ico(q.extra?'star':'info',19)} <span>${q.extra?`Sponsor adds <b>${days(q.extra)}</b> · ${days(q.extra+q.days)} in total`:p.slot&&p.left-count===0&&p.avail?'Your gift fills the goal. No match needed.':p.slot?'No further match available':'Direct gift · All days go to '+p.name}</span> ${ico('info',15)}</button>`;
  btn.disabled=false;btn.innerHTML=ico('heart',21)+' Sponsor '+p.name+' · '+fmt(q.paid);
 }catch(e){$('#calc').textContent=e.message;btn.disabled=true;btn.textContent='Enter valid days'}
}
function cards(){
 const picks=E.campaigns(state).filter(p=>filter==='All pets'||(filter==='Dogs'&&p.x[0]===1)||(filter==='Cats'&&p.x[0]===2)||(filter==='Matched'&&p.avail));
 $('#cards').innerHTML=picks.map(p=>`<button class="petCard" data-action="pet" data-id="${p.id}" aria-pressed="${p.id===active}"><div class="picture">${portrait(p.id,p.x[0],true)}${p.avail?`<span>${ico('star',16)} Match</span>`:''}</div><div class="space"><strong>${p.name}</strong><span>${p.left?p.left+' days left':'Funded'}</span></div><div class="thin"><div style="width:${p.funded/30*100}%"></div></div></button>`).join('')||'<p>No match days left. All pets can still receive direct gifts.</p>';
}
function popup(html){
 dlg.innerHTML=`<button class="close" aria-label="Close" data-action="close">${ico('close',24)}</button>`+html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function why(){
 const p=E.campaigns(state)[active];
 popup(`<div class="kicker">${ico('star')} Matching policy</div><h2 id="modalTitle">Why ${p.name}?</h2>
 <p>We estimate how often similar listings were still waiting after 100 days. ${p.name} ranks <b>${p.rank} of 4</b> among the ${p.x[0]===1?'dogs':'cats'} in this round.</p>
 <p>One dog and one cat get a matching slot. Our fictional sponsor, Sunbeam Fund, reserves up to RM 20 per slot. Each RM 10 gift unit unlocks another RM 10 until the slot or goal is full.</p>
 <div class="callout">${p.name} has <b>${days(p.avail)} of matching</b> available. Each day is a gross RM 10 fundraising unit. Actual care costs vary.</div><a class="textlink" href="#desk" data-action="go">Inspect the model in Shelter desk</a>`);
}
function review(){
 const p=E.campaigns(state)[active],q=E.quote(p,count);
 pending={...q,rev:state.rev,key:crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.floor(Math.random()*1e7)};
 popup(`<div class="kicker">${ico('shield')} Payment sandbox</div><h2 id="modalTitle">Review your gift</h2>
 <div class="mini">${portrait(p.id,p.x[0],true)}<div><h3>${p.name}</h3>${p.shelter} · ${p.city}</div></div>
 <div class="bill"><div>Your gift · ${days(q.days)} <b>${fmt(q.paid)}</b></div><div>Sunbeam Fund · ${days(q.extra)} <b>+ ${fmt(10*q.extra)}</b></div><div>Gross care fund · ${days(q.days+q.extra)} <b>${fmt(q.gross)}</b></div></div>
 <p class="muted">This is a simulation. No payment details, fees or transfers. A care day is an illustrative RM 10 unit.</p>
 <button class="primary large" data-action="pay">Confirm demo gift · ${fmt(q.paid)}</button>
 <button class="linkbtn" data-action="decline">Test a declined payment</button>`);
}
function receipt(g){
 const p=E.campaigns(state)[g.id];
 popup(`<div class="receipt"><div class="medal">${ico('check',30)}</div><div class="kicker">Demo gift recorded</div>
 <h2 id="modalTitle">${days(g.days+g.extra)} for ${p.name}!</h2>
 <p>You gave ${fmt(g.paid)}${g.extra?' and Sunbeam Fund added '+fmt(g.extra*10):''}. That brings ${p.name} to ${p.funded} of 30 days.</p>
 <div class="giftCard">${portrait(p.id,p.x[0],true)}<div><h3>${p.name}’s care club</h3><span>${fmt(g.gross)} gross · ${p.shelter}</span><small>Sandbox · ${g.key.slice(0,8).toUpperCase()}</small></div></div>
 <button class="primary large" data-action="save" data-key="${g.key}">${ico('download')} Save my postcard</button>
 <a class="linkbtn" href="#impact" data-action="go">View my impact</a></div>`);
}
function download(filename,body,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function postcard(g){
 const p=E.campaigns(state)[g.id],pic=portrait(g.id,p.x[0],true).replace('<svg ','<svg width="600" height="560" ');
 download('PawDays-'+p.name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="790" viewBox="0 0 600 790"><path fill="#fffaf1" d="M0 0H600V790H0Z"/>${pic}<g text-anchor="middle" fill="#143d36"><text x="300" y="609" font-family="Arial" font-size="19" letter-spacing="4">PAWDAYS  /  CARE CLUB</text><text x="300" y="674" font-family="Georgia" font-weight="bold" font-size="${p.name.length>10?32:43}">${days(g.days+g.extra)} for ${esc(p.name)}</text><text x="300" y="723" font-family="Arial" font-size="21">${days(g.days)} from me · ${days(g.extra)} matched</text><text x="300" y="764" font-family="Arial" font-size="15">Fictional sandbox gift · No money moved</text></g></svg>`,'image/svg+xml');
}
const fields=[
 ['Species','Dog','Cat'],['Age in months'],['Listing category','Other breed','Mixed / domestic'],['Sex','Male','Female'],['Adult size','Small','Medium','Large','Extra large'],['Coat length','Short','Medium','Long'],['Sterilized','Yes','No','Unspecified'],['Vaccinated','Yes','No','Unspecified'],['Dewormed','Yes','No','Unspecified'],['Health','Healthy','Minor injury','Serious injury']
];
const intro=(tag,title,text)=>`<div class="intro"><div class="kicker"><span class="line"></span> ${tag}</div><h1>${title}</h1><p>${text}</p></div>`;
function desk(){
 const locked=state.log.length>0;
 main.innerHTML=intro('Shelter desk','Plan the <em>match.</em>', 'Test a new intake against three peers of the same species. The highest score in each group gets a two-day match.')+`
 <div class="columns"><section class="panel"><div class="space"><h2>Test an intake</h2><button class="small" data-action="restore">Restore</button></div>
 <form id="form"><label>Replace a sandbox slot<select id="slot">${E.roster(state).map(p=>`<option value="${p.id}" ${p.id===active?'selected':''}>${p.name} · ${p.x[0]===1?'Dog':'Cat'}</option>`).join('')}</select></label>
 <div class="formgrid" id="fields"></div>
 <p class="muted" id="fieldHelp">Use a fictional name. Mixed covers breed 307 for dogs and domestic coat categories 264–266 for cats. The preview reuses the slot’s illustration.</p>
 <button type="submit" class="primary large" ${locked?'disabled':''}>Apply to sandbox</button>
 <p class="muted">${locked?'Gifts locked this round. Preview freely or <button type="button" class="textlink" data-action="reset">reset the demo</button> to apply.':'Replaces one slot at a time and starts its progress at zero. Other slots use the original eight-pet roster.'}</p>
 </form></section>
 <div><section class="panel ranking" id="ranking" aria-live="polite"></section>
 <section class="panel evidence"><div class="kicker">${ico('leaf')} Evidence · held-out rescuers</div><h3>Who got the offer?</h3>
 <p>Share still waiting after 100 days among one winner per four pets. Mean over 100 shuffles.</p>${Object.entries(PAW_MODEL.metrics.batch).map(([name,m])=>`<div class="stat"><span>${name}</span><div><i style="width:${m*100}%"></i></div><b>${pct(m)}</b></div>`).join('')}
 <a href="#guide" class="textlink">Validation & limitations</a></section></div></div>`;
 $('#form').addEventListener('submit',async e=>{
   e.preventDefault();if(locked)return;
   try{let {id,x,name}=candidate();await change(s=>E.intake(s,id,x,name));filter='All pets';showPet(id);notify('Intake applied. Review the new gift options.')}
   catch(err){notify(err.message)}
 });
 $('#slot').onchange=fill;
 fill();
}
function fill(){
 const p=E.roster(state)[+$('#slot').value];
 $('#fields').innerHTML=`<label>Pet name<input id="nick" maxlength="16" required autocomplete="off" value="${esc(p.name)}"></label>`+fields.slice(1).map(([title,...opts],j)=>{
  const i=j+1;
  return `<label>${title}${i===1?`<input type="number" id="x1" min="0" max="180" step="1" value="${p.x[i]}" required>`:`<select id="x${i}">${opts.map((o,k)=>{const v=i===2?k:k+1;return '<option value="'+v+'" '+(p.x[i]===v?'selected':'')+'>'+o+'</option>'}).join('')}</select>`}</label>`;
 }).join('');
 $('#fields').oninput=preview;
 preview();
}
function candidate(){
 const id=+$('#slot').value;
 return {id,x:[E.pets[id].x[0],...Array.from({length:9},(_,i)=>$('#x'+(i+1)).value===''?NaN:+$('#x'+(i+1)).value)],name:$('#nick').value.trim()};
}
function preview(){
 const rank=$('#ranking');
 try{
 const {id,x,name}=candidate(),trial=E.intake(E.start(),id,x,name);
 const list=E.ranked(trial).filter(p=>p.x[0]===x[0]).sort((a,b)=>a.rank-b.rank),p=list.find(z=>z.id===id);
 rank.innerHTML=`<div class="kicker">${ico('star')} Live model preview</div><div class="space score"><strong>${pct(p.score)}</strong><b>${p.slot?'Match eligible':'Direct gifts'} · #${p.rank} of 4</b></div>
 <p>Estimated chance of no recorded adoption after 100 days for a profile like ${p.name}’s. This estimate does not measure medical need.</p>
 <div class="rankList">${list.map(a=>`<div class="rankRow ${a.id===id?'selected':''}">${portrait(a.id,a.x[0],true)}<b>${a.name}</b>${a.slot?'<span>'+ico('star',15)+' RM 20</span>':''}<strong>${pct(a.score)}</strong></div>`).join('')}</div>
 <div class="muted">One reserved slot per four ${x[0]===1?'dogs':'cats'}. Ties go to the earlier intake slot. Preview only until applied.</div>`;
 }catch(e){rank.innerHTML='<h3>Check your intake</h3><p>'+esc(e.message)+'</p>'}
}
function impact(){
 const valid=state.log.filter(g=>!g.reversed), ds=E.sum(valid,'days'), ex=E.sum(valid,'extra'), pets=E.campaigns(state);
 main.innerHTML=intro('My impact','Your <em>care days.</em>', 'Only gifts made in this browser appear here. Seeded progress is excluded. All amounts are simulated and shown before fees.')+`
 <div class="totals">${[['Your gifts',fmt(ds*10)],['Sponsor added',fmt(ex*10)],['Combined support',days(ds+ex)],['Match pool left',fmt((4-ex)*10)]].map(([l,v])=>`<div><span>${l}</span><h2>${v}</h2></div>`).join('')}</div>
 <section class="panel history"><div class="space"><h2>Gift history</h2>${state.log.length?'<button class="small" data-action="csv">'+ico('download',16)+' Export CSV</button>':''}</div>
 ${state.log.length?[...state.log].reverse().map(g=>`<div class="giftRow"><div class="mini">${portrait(g.id,pets[g.id].x[0],true)}<div><h3>${pets[g.id].name} · ${days(g.days+g.extra)}</h3>${pets[g.id].shelter} · ${g.key.slice(0,8).toUpperCase()}</div></div>
 <div>${fmt(g.paid)} from you<br>+ ${fmt(g.extra*10)} matched</div>
 <strong>${g.reversed?'Reversed':fmt(g.gross)+' gross'}</strong>
 <div class="actions">${g.reversed?'':`<button class="small" data-action="save" data-key="${g.key}">Postcard</button><button class="textlink" data-action="undo" data-key="${g.key}">Refund</button>`}</div></div>`).join(''):`<div class="empty">${ico('heart',36)}<h3>No gifts in this sandbox yet.</h3><a class="primary" href="#give">Sponsor a pet</a></div>`}
 </section>
 <div class="splitnote"><p><b>Where it goes</b><br>Each gift is assigned to the named rescue. Refunds reverse both gift and match. No real funds are collected or transferred.</p><p><b>Sandbox limits</b><br>Five confirmed gifts a minute per browser, up to 30 care days per pet. Resetting the demo clears this browser’s history.</p></div>`;
}
function guide(){
 const m=PAW_MODEL.metrics;
 main.innerHTML=intro('How it works','One gift, <em>two sources.</em>','Pick a pet. Choose how many days to sponsor. Review the total before you confirm. Everything here is simulated.')+`
 <div class="columns guide">
 <section class="panel"><div class="kicker">${ico('sun')} Care days</div><h2>What’s a day worth?</h2><p>RM 10 is a suggested gross contribution toward food and routine care, not a guarantee that every day costs RM 10. Each fictional shelter sets a 30-day goal per pet. Opening balances are examples.</p>
 <h3>How matching works</h3><p>Sunbeam Fund is a fictional sponsor with RM 40 per round. It reserves RM 20 each for one dog and one cat. Every paid day unlocks one extra day until the reservation or campaign runs out. Unused funds stay with the sponsor.</p>
 <div class="callout">For example, three paid days plus two matched days put RM 50 toward one pet. A refund restores the sponsor’s share.</div>
 <h3>Where the money would go</h3><p>In a pilot, a verified rescue would receive the gift through its hosted checkout, less payment fees. A sponsor would settle eligible matches against a reconciled report. Neither payment nor settlement is live here.</p>
 <a href="#impact" class="textlink">See my gift history</a></section>
 <section class="panel"><div class="kicker">${ico('leaf')} Match allocation</div><h2>Why a model?</h2>
 <p>A longer wait can mean more days to cover. A small tree model ranks each group of four by estimated chance of no adoption after 100 days. Only bonus eligibility changes. Anyone can give to any open campaign.</p>
 <h3>How we checked</h3><p>We evaluated ${m.rows.toLocaleString('en-US')} single-pet listings from PetFinder.my Adoption Prediction in five folds, keeping all listings from each rescuer together. In groups of four like this demo, the share of winners still waiting averaged <b>${pct(m.batch['Boosted trees'])}</b> over 100 random groupings, compared with ${pct(m.batch.Random)} under uniform allocation.</p><p>With larger pools, taking a quarter of each species per fold, ${m.hits.toLocaleString('en-US')} of ${m.slots.toLocaleString('en-US')} offers reached a long-wait listing (${pct(m.hits/m.slots)} vs ${pct(m.scores.Random['Precision@25%'])} random).</p>
 <p>The model missed ${(m.events-m.hits).toLocaleString('en-US')} long waits. Very young pets were selected less often. Scores are uncertain, historical and unrelated to an individual pet’s worth. A real program needs staff review and an appeal path. No donation uplift was measured.</p>
 <h3>Privacy</h3><p>Scoring runs in your browser. Use made-up names. No live listing data, analytics or payment details are requested. Your demo stays on this device until reset or browser data is cleared.</p>
 <a href="#desk" class="textlink">Try a new profile</a></section></div>
 <section class="panel planner"><div class="kicker">${ico('receipt')} Planning exercise · 1,000 monthly active users</div>
 <h2>What reaches the rescues?</h2>
 <p>Adjust a hypothetical month of five eight-pet rounds. One domestic card gift per donor. A match uses a distinct eligible slot, capped at two days. No real revenue or sponsor commitment.</p>
 <div class="planInputs"><label>Paying donors (0–100)<input id="donors" type="number" value="40" min="0" max="100" step="1"></label>
 <label>Days per gift (1–7)<input id="giftDays" type="number" value="3" min="1" max="7" step="1"></label>
 <label>Matched gifts (0–10)<input id="matches" type="number" value="5" min="0" max="10" step="1"></label></div>
 <div id="estimate" aria-live="polite"></div>
 <p class="muted">RM 10 per day. Processing assumes <a class="textlink" href="https://stripe.com/en-my/pricing" target="_blank" rel="noopener">3% + RM 1</a> per gift. Assumed monthly hosting budget of RM 25 (<a class="textlink" href="https://developers.cloudflare.com/workers/platform/pricing/" target="_blank" rel="noopener">USD 5</a> at a planning rate of 5). Browser inference costs RM 0 in API fees. Excludes labor, taxes, refunds and sponsor settlement costs.</p></section>`;
 document.querySelector('.planInputs').oninput=estimate;estimate();
}
document.addEventListener('input',e=>{if(e.target.id==='num'){count=e.target.valueAsNumber;calc()}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');
 if(!b||saving)return;
 const {action,id,key,n,val}=b.dataset;
 const gift=state.log.find(g=>g.key===key&&!g.reversed);
 try{
 switch(action){
 case 'days':custom=false;count=+n;calc();break;
 case 'custom':custom=true;calc();$('#num').focus();$('#num').select();break;
 case 'filter':filter=val;document.querySelectorAll('.chips button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.val===val?'true':'false'));cards();break;
 case 'pet':showPet(+id);break;
 case 'next':{const p=E.campaigns(state).find(a=>a.left);if(p)showPet(p.id);else location.hash='impact';break}
 case 'close':case 'go':dlg.close();break;
 case 'why':why();break;
 case 'review':review();break;
 case 'decline':pending=null;popup(`<h2 id="modalTitle">Payment declined</h2><p>This simulated decline left the gift ledger and sponsor pool untouched.</p><button class="primary large" data-action="review">Try again</button>`);break;
 case 'pay':{
   const request=pending;if(!request)break;
   saving=true;b.disabled=true;
   await change(s=>E.pay(s,request,Date.now()));pending=null;
   resetCount();render();receipt(state.log.find(g=>g.key===request.key));break;
 }
 case 'save':if(gift)postcard(gift);break;
 case 'undo':if(gift)popup(`<h2 id="modalTitle">Reverse this gift?</h2><p>This removes ${days(gift.days+gift.extra)} from ${E.roster(state)[gift.id].name} and returns ${fmt(gift.extra*10)} to the simulated sponsor pool.</p><button class="primary large" data-action="reverse" data-key="${key}">Confirm demo refund</button>`);break;
 case 'reverse':await change(s=>E.reverse(s,key));dlg.close();resetCount();render();notify('Gift reversed. Match balance updated.');break;
 case 'csv':download('PawDays-demo.csv',['reference,utc,pet,rescue,donor_myr,sponsor_myr,gross_myr,active_gross_myr,status',...state.log.map(g=>[g.key,new Date(g.when).toISOString(),E.roster(state)[g.id].name,E.roster(state)[g.id].shelter,g.paid,g.extra*10,g.gross,g.reversed?0:g.gross,g.reversed?'reversed':'simulated'].join(','))].join('\r\n'),'text/csv');break;
 case 'restore':fill();break;
 case 'reset':popup('<h2 id="modalTitle">Reset this demo?</h2><p>Clear simulated gifts and custom intake on this browser and restore the original eight pets.</p><button class="primary large" data-action="clear">Reset sandbox</button>');break;
 case 'clear':await change(s=>({...E.start(),rev:s.rev+1}));dlg.close();active=0;filter='All pets';resetCount();render();notify('Original sandbox restored.');break;
 }
 }catch(err){dlg.close();state=read();resetCount();render();notify(err.message)}
 finally{saving=false}
});
window.addEventListener('storage',ev=>{if(ev.key===STORE||!ev.key){state=read();if(dlg.open)dlg.close();resetCount();render();notify('Another tab updated the demo. Please review the new balance.')}});
window.addEventListener('hashchange',()=>{dlg.close();render();window.scrollTo(0,0);main.focus({preventScroll:true})});
resetCount();render();

function estimate(){
 const fields=['#donors','#giftDays','#matches'].map($);
 const [n,g,h]=fields.map(t=>t.valueAsNumber);
 if(!fields.every(t=>Number.isInteger(t.valueAsNumber)&&t.checkValidity())||h>n){
   $('#estimate').textContent='Use whole numbers within the ranges. Matched gifts cannot exceed donors.';return;
 }
 const gift=n*g*10,sponsor=h*Math.min(2,g)*10,fee=n+gift*.03;
 $('#estimate').innerHTML='<div class="totals">'+[['Donors',gift],['Sponsor',sponsor],['Fees + hosting',fee+25],['Net after costs',gift+sponsor-fee-25]].map(([label,v])=>`<div><span>${label}</span><h2>${fmt(Number(v.toFixed(2)))}</h2></div>`).join('')+'</div>';
}
