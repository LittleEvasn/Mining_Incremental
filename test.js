const {Mine,CFG}=require("./mine.js");
function test(Mine,CFG){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const g=new Mine(42);let counts=Array(7).fill(0);for(let i=0;i<g.N;i++)if(g.hp[i])counts[g.ore[i]]++;assert(counts.every((n,i)=>n===CFG.ores[i][3]),"ore counts");assert(!g.hire(1)&&!g.advance(),"era lock");
 let milestones=[];for(let t=0;t<4800;t++){if(t%10===0){if(g.counts()[0]<5)g.hire(0);if(g.advance())milestones.push([g.era,Math.round(g.time)]);if(g.era>=1&&g.counts()[1]<3)g.hire(1);if(g.era>=2&&g.counts()[2]<2)g.hire(2);if(g.mouse[0]<g.era+1)g.upgrade("mouse",0);}const cell=[...g.front].find(i=>g.distance(i,g.base)<50);g.step(.05,cell??-1,true);assert(g.invariant(),"early conservation");g.drainVisual();}
 assert(g.era>=2&&g.counts()[2]>0,"no facility progression");
 const r=new Mine(11);for(let y=115;y<135;y++)for(let x=210;x<295;x++)r.blast(r.idx(x,y),100);for(const [cell] of [...r.drops]){let bag=Array(7).fill(0);r.take(cell,bag,1e9);r.deposit(r.baseDepot,bag);}assert(r.advance()&&r.advance(),"advance without construction");
 const cash=r.cash;const d1=r.autoRelay(r.idx(225,125)),d2=r.autoRelay(r.idx(250,125)),d3=r.autoRelay(r.idx(275,125));assert(d1&&d2&&d3&&d1.parent===0&&d2.parent===d1.id&&d3.parent===d2.id,"relay chain");assert(r.cash===cash&&!r.autoRelay(r.idx(251,125)),"free and spaced");assert(d3.path.every(i=>!r.hp[i]),"walkable");
 const tile=r.idx(295,125);r.blast(tile,100);let bag=Array(7).fill(0);r.take(tile,bag,1e9);r.deposit(d3,bag);const before=r.received;for(let k=0;k<200;k++){r.step(.1);r.drainVisual();assert(r.invariant(),"relay conservation");}assert(r.received>before,"automatic relay");
 for(let j=0;j<6;j++)for(let i=0;i<10;i++)r.spawn(j);for(let k=0;k<250;k++){r.step(.1);r.drainVisual();assert(r.invariant(),"multi worker conservation");}
 return {counts,milestones,early:{era:g.era,received:g.received,workers:g.workers.length,relays:g.relays.length},relay:{workers:r.workers.length,relays:r.relays.length,received:r.received},checks:"passed"};
}
console.log(test(Mine,CFG));
