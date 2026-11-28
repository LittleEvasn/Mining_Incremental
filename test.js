const {Mine,CFG}=require("./mine.js");
function test(Mine,CFG){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const g=new Mine(42),counts=Array(7).fill(0);for(let i=0;i<g.N;i++)if(g.hp[i])counts[g.ore[i]]++;assert(counts.every((n,i)=>n===CFG.ores[i][3]),"exact ore count");assert(g.front.size===80,"front size");
 for(let t=0;t<2000;t++){g.step(.1);if(t%10===0&&g.workers.length<5)g.hire(0);assert(g.invariant(),"early conservation "+t);}
 assert(g.received>100&&g.workers.length===5,"autonomous mining and delivery");
 const m=new Mine(11);
 // Controlled fixture: open a corridor and an ore patch while preserving generated resource totals.
 for(let y=115;y<135;y++)for(let x=210;x<250;x++)m.blast(m.idx(x,y),100);
 assert(m.mined>=800,"fixture corridor");
 for(const [cell,items] of [...m.drops]){const bag=Array(7).fill(0);m.take(cell,bag,1e9);m.deposit(m.baseDepot,bag);}
 assert(m.invariant(),"fixture conservation");
 const a=m.idx(220,125),b=m.idx(240,125);assert(m.build(0,a),"first depot");assert(m.build(0,b),"second depot");const da=m.buildings[0],db=m.buildings[1];assert(da.parent===0&&db.parent!==null,"automatic depot connection");assert(db.path.every(i=>!m.hp[i]),"rail uses open tiles");
 const target=m.idx(250,125);m.blast(target,100);const bag=Array(7).fill(0);m.take(target,bag,1e9);m.deposit(db,bag);const before=m.received;for(let k=0;k<150;k++)m.step(.1);assert(m.received>before,"automatic shipment");assert(m.invariant(),"logistics conservation");
 for(let j=0;j<6;j++)for(let i=0;i<10;i++)m.spawn(j);
 for(let k=0;k<250;k++){m.step(.1);assert(m.invariant(),"multi-job conservation "+k);}
 m.demolish(da.id);for(let k=0;k<100;k++)m.step(.1);assert(m.invariant(),"demolish conservation");
 return {oreCounts:counts,early:{seconds:g.time,workers:g.workers.length,mined:g.mined,received:g.received},multi:{workers:m.workers.length,mined:m.mined,received:m.received},checks:9};
}
console.log(test(Mine,CFG));
