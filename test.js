const {Mine,CFG}=require("./mine.js");
function test(Mine,CFG){
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 const g=new Mine(42);let prev=0;const results=[];
 for(let r=1;r<=10;r++){const oldMined=g.mined;while(g.jobCounts[0]<10&&g.hire(0));while(g.jobCounts[1]<5&&g.hire(1));while(g.jobCounts[2]<4&&g.hire(2));while(g.jobCounts[3]<4&&g.hire(3));g.hire(4);g.hire(5);g.upgrade("common",0);g.upgrade("common",1);g.upgrade("mouse",0);g.upgrade("mouse",1);g.upgrade("logistics",0);
 const saved={cash:g.cash,workers:g.workers.length,common:g.common.slice(),relics:g.relics.slice(),earned:g.earned};const hp=g.hp;ok(g.startRound(),"round start");ok(g.hp!==hp&&g.mined===oldMined&&g.cash===saved.cash&&g.workers.length===saved.workers&&g.earned===saved.earned&&g.common.every((v,i)=>v===saved.common[i])&&g.relics.every((v,i)=>v===saved.relics[i]),"persistent/reset");ok(g.roundTotal>prev&&g.hp.filter(v=>v>0).length===g.roundTotal,"growing map");prev=g.roundTotal;ok(g.workers.every(w=>w.cell===g.base&&!g.sum(w.cargo)),"base");
 for(let k=0;k<1300&&g.phase!=="upgrade";k++){const cell=[...g.front].find(i=>g.distance(i,g.base)<60);g.step(.05,cell??-1,true);if(k%8===0)g.click(cell??-1);g.drainVisual();ok(g.invariant(),"conservation "+r+" "+k);}
 ok(g.phase==="upgrade"&&g.mined===g.received&&g.drops.size===0&&g.transit.length===0,"settled");const h=g.roundHistory.at(-1);ok(h.mined<=h.mapTotal&&h.seconds<=60.00001&&h.bonus===Math.floor(g.roundEarlyValue*.25),"round totals");results.push({...h,workers:g.workers.length,relics:g.relics.filter(Boolean).length});
 if(g.done)break;}
 const s=new Mine(99);s.startRound();s.total=7;for(let k=0;k<2000&&!s.done;k++){const i=[...s.front][0];s.click(i??-1);s.step(.05,i??-1,true);s.drainVisual();ok(s.invariant(),"win invariant");}ok(s.done&&s.received===7,"exact goal");return {results,total:g.received,win:s.received};
}
console.log(test(Mine,CFG));
