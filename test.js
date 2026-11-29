const {Mine,CFG}=require("./mine.js");
function test(Mine,CFG){
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 const g=new Mine(42),count=Array(7).fill(0);for(let i=0;i<g.N;i++)if(g.hp[i])count[g.ore[i]]++;ok(count.every((n,i)=>n===CFG.ores[i][3]),"ore distribution");ok(g.phase==="upgrade"&&g.workers.length===3,"initial");const cell=[...g.front][0];ok(!g.click(cell),"no mining in planning");ok(g.startRound(),"start");ok(!g.hire(0)&&!g.upgrade("common",0),"no purchases in mining");
 for(let k=0;k<1200;k++){const cell=[...g.front].find(i=>g.distance(i,g.base)<50);g.step(.05,cell??-1,true);if(k%8===0)g.click(cell);g.drainVisual();ok(g.invariant(),"mining conservation");}ok(g.phase==="sweep"&&g.round===1,"60 sec");
 ok(!g.startRound()&&!g.click(cell),"sweep lock");for(let k=0;k<50;k++){g.step(.05);ok(g.invariant(),"sweep conservation");g.drainVisual();}ok(g.phase==="upgrade"&&g.received===g.mined&&g.roundHistory.length===1,"all ore recovered");
 ok(g.roundHistory[0].income===g.earned&&g.roundHistory[0].bonus===Math.floor(g.roundEarlyValue*.25),"bonus accounting");ok(g.workers.every(w=>w.cell===g.base),"recall");const results=[g.roundHistory[0]];
 for(let r=0;r<5;r++){while(g.counts()[0]<5&&g.hire(0));while(g.counts()[1]<3&&g.hire(1));while(g.counts()[2]<3&&g.hire(2));while(g.counts()[3]<3&&g.hire(3));g.hire(4);g.hire(5);g.upgrade("common",0);g.upgrade("mouse",0);g.upgrade("mouse",1);g.upgrade("logistics",0);ok(g.startRound(),"next start");for(let k=0;k<1250;k++){const cell=[...g.front].find(i=>g.distance(i,g.base)<60);g.step(.05,cell??-1,true);g.drainVisual();ok(g.invariant(),"round conservation");}ok(g.phase==="upgrade"&&g.received===g.mined,"complete next");results.push(g.roundHistory.at(-1));}
 ok(g.counts().every(n=>n>0),"all jobs");ok(g.relays.every(b=>b.level===1+g.logistics[0]),"relay level");
 const s=new Mine(9);for(let j=0;j<6;j++)for(let k=0;k<10;k++)s.spawn(j);s.startRound();for(let k=0;k<625;k++){s.step(.1);s.drainVisual();ok(s.invariant(),"63 workers");}ok(s.phase==="upgrade"&&s.received===s.mined&&s.synergies.every(Boolean),"stress settlement");return {results,jobs:g.counts(),workers:s.workers.length,stress:s.roundHistory[0]};
}
console.log(test(Mine,CFG));
