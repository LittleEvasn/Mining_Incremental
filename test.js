const {Mine,CFG}=require("./mine.js");
function test(Mine,CFG){
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 const g=new Mine(42);let counts=Array(7).fill(0);for(let i=0;i<g.N;i++)if(g.hp[i])counts[g.ore[i]]++;ok(counts.every((n,i)=>n===CFG.ores[i][3]),"exact distribution");ok(g.relicAt.size===6&&!g.hireReason(0)&&!!g.hireReason(1)&&!!g.hireReason(2),"initial gates");
 let unlocks=[];for(let t=0;t<4800;t++){if(t%10===0){if(g.counts()[0]<5)g.hire(0);if(g.counts()[1]<3)g.hire(1);if(g.counts()[2]<3)g.hire(2);if(g.counts()[3]<3)g.hire(3);if(g.counts()[4]<1)g.hire(4);if(g.counts()[5]<1)g.hire(5);if(g.common[0]<2)g.upgrade("common",0);if(g.mouse[0]<3)g.upgrade("mouse",0);if(g.mouse[1]<1)g.upgrade("mouse",1);if(g.logistics[0]<1)g.upgrade("logistics",0);}
 const cell=[...g.front].find(i=>g.distance(i,g.base)<50);g.step(.05,cell??-1,true);g.drainVisual();ok(g.invariant(),"natural conservation");}
 ok(g.counts().every(n=>n>0),"all jobs without era");ok(g.synergies[0]&&g.mouse[0]>=2,"synergy and tools");
 const r=new Mine(11);for(let y=115;y<135;y++)for(let x=210;x<295;x++)r.blast(r.idx(x,y),100);for(const [cell] of [...r.drops]){const bag=Array(7).fill(0);r.take(cell,bag,1e9);r.deposit(r.baseDepot,bag);}
 ok(!r.hire(1),"job predecessor despite money");ok(r.hire(0)&&r.hire(0)&&r.hire(1),"porter unlock");ok(!r.upgrade("special",2),"special requires hire");ok(r.upgrade("mouse",0)&&!r.upgrade("mouse",0),"tool prerequisite");ok(r.upgrade("common",0)&&r.upgrade("mouse",0),"tool unlock");
 const d1=r.relays.find(b=>b.cell===r.idx(225,125))||r.autoRelay(r.idx(225,125)),d2=r.autoRelay(r.idx(250,125)),d3=r.autoRelay(r.idx(275,125));ok(d1&&d2&&d3&&d2.parent===d1.id&&d3.parent===d2.id,"auto relay");ok(r.upgrade("logistics",0)&&r.relays.every(b=>b.level===2),"relay upgrades");
 const found=[...r.relicAt].find(([i,id])=>r.relics[id]);ok(found,"buried relic discovered");const old=r.relics.filter(Boolean).length;r.blast(found[0],100);ok(r.relics.filter(Boolean).length===old,"no duplicate relic");
 for(let j=0;j<6;j++)for(let i=0;i<10;i++)r.spawn(j);ok(r.synergies.every(Boolean),"all synergies");for(let k=0;k<400;k++){r.step(.1);r.drainVisual();ok(r.invariant(),"multiworker conservation");}
 return {early:{jobs:g.counts(),received:g.received,tool:g.tool().name,synergies:g.synergies.filter(Boolean).length,relics:g.relics.filter(Boolean).length},multi:{workers:r.workers.length,relays:r.relays.length,relics:r.relics.filter(Boolean).length},checks:"passed"};
}
console.log(test(Mine,CFG));
