const {Mine,CFG}=require("./mine.js");
function test(Mine,CFG){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const g=new Mine(42),counts=Array(7).fill(0);for(let i=0;i<g.N;i++)if(g.hp[i])counts[g.ore[i]]++;assert(counts.every((n,i)=>n===CFG.ores[i][3]),"exact ore distribution");
 assert(!g.hire(1)&&!g.advance(),"initial tier gates");
 let milestones=[],forge=false,tool=false;for(let t=0;t<4800;t++){if(t%10===0){if(g.era===0&&g.received>=20&&!g.mouse[0])g.upgrade("mouse",0);if(g.counts()[0]<4)g.hire(0);if(g.advance())milestones.push([g.era,Math.round(g.time),g.received]);if(g.era>=1){if(!forge&&g.build(2,g.idx(204,125)))forge=true;if(g.counts()[1]<3)g.hire(1);if(g.mouse[0]===1&&g.upgrade("mouse",0))tool=true;}}
 const cell=[...g.front].find(i=>g.distance(i,g.base)<45);g.step(.05,cell??-1,true);assert(g.invariant(),"early conservation "+t);g.drainVisual();}
 assert(g.era>=2&&forge&&tool,"natural early progression");
 const m=new Mine(11);
 // Test fixture: deliberately open a corridor; deposit generated ore, not free currency.
 for(let y=115;y<135;y++)for(let x=210;x<290;x++)m.blast(m.idx(x,y),100);
 for(const [cell] of [...m.drops]){const bag=Array(7).fill(0);m.take(cell,bag,1e9);m.deposit(m.baseDepot,bag);}
 assert(m.advance(),"era 1");assert(!m.advance(),"forge required");assert(m.build(2,m.idx(204,125)),"forge");assert(m.advance(),"era 2");assert(!m.hire(2),"armory required");assert(m.build(4,m.idx(207,125)),"armory");assert(m.hire(2),"bazooka unlock");assert(m.build(8,m.idx(213,125)),"engineering");assert(m.hire(3),"drill unlock");
 assert(m.build(7,m.idx(203,130)),"housing");assert(m.populationCap()===22,"housing cap");
 const a=m.idx(220,125),b=m.idx(240,125),c=m.idx(275,125);
 assert(m.build(0,a)&&m.build(0,b)&&m.build(0,c),"depots");
 const da=m.buildings.find(v=>v.cell===a),db=m.buildings.find(v=>v.cell===b);assert(da.parent===0&&db.parent!==null,"automatic routes");assert(db.path.every(i=>!m.hp[i]),"rail walkable");
 const target=m.idx(290,125);m.blast(target,100);const bag=Array(7).fill(0);m.take(target,bag,1e9);m.deposit(db,bag);const before=m.received;for(let k=0;k<150;k++){m.step(.1);m.drainVisual();}assert(m.received>before,"shipment");assert(m.invariant(),"logistics conservation");
 for(let j=0;j<6;j++)for(let i=0;i<10;i++)m.spawn(j);for(let k=0;k<250;k++){m.step(.1);assert(m.invariant(),"multi-job conservation "+k);m.drainVisual();}
 m.demolish(da.id);for(let k=0;k<100;k++){m.step(.1);assert(m.invariant(),"demolition conservation");m.drainVisual();}
 return {oreCounts:counts,milestones,early:{seconds:Math.round(g.time),workers:g.workers.length,mined:g.mined,received:g.received,era:g.era,tool:g.tool().name},multi:{workers:m.workers.length,mined:m.mined,received:m.received},checks:"passed"};
}
console.log(test(Mine,CFG));
