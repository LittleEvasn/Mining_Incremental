/* Independent implementation inspired by KeeperFX worker task patterns; no upstream code copied. */
const CFG = {
  "W": 400,
  "H": 251,
  "start": 20,
  "ores": [
    [
      "암석",
      1,
      1,
      50000,
      "#85858a"
    ],
    [
      "구리",
      2,
      3,
      20000,
      "#c88b59"
    ],
    [
      "철",
      4,
      6,
      15000,
      "#a7b9cc"
    ],
    [
      "수정",
      6,
      12,
      8000,
      "#45b9df"
    ],
    [
      "화약석",
      3,
      2,
      4000,
      "#d75454"
    ],
    [
      "황금",
      8,
      30,
      2500,
      "#edc344"
    ],
    [
      "다이아몬드",
      20,
      100,
      500,
      "#b0f1e6"
    ]
  ],
  "jobs": [
    [
      "광부",
      1,
      0.65,
      6.25,
      10,
      0,
      0,
      10,
      "#e9b65c"
    ],
    [
      "짐꾼",
      1,
      1.8,
      10,
      22,
      0,
      0,
      25,
      "#76c998"
    ],
    [
      "바주카",
      2,
      4,
      4.375,
      5,
      1.5,
      0,
      80,
      "#df816b"
    ],
    [
      "드릴공",
      1,
      0.25,
      5,
      6,
      0,
      0,
      140,
      "#7fa9dd"
    ],
    [
      "폭파공",
      3,
      8,
      5.625,
      5,
      2.5,
      0,
      280,
      "#c19ae8"
    ],
    [
      "기술자",
      1,
      1.2,
      7.5,
      10,
      0,
      0,
      250,
      "#e3d394"
    ]
  ],
  "common": [
    [
      "채굴력",
      [
        0.1,
        0.2,
        0.35,
        0.5,
        0.7
      ],
      [
        45,
        180,
        800,
        3500,
        10000
      ]
    ],
    [
      "작업속도",
      [
        0.1,
        0.2,
        0.35,
        0.5,
        0.65
      ],
      [
        45,
        220,
        900,
        4000,
        11000
      ]
    ],
    [
      "이동속도",
      [
        0.1,
        0.2,
        0.3,
        0.45,
        0.6
      ],
      [
        35,
        160,
        700,
        2800,
        8500
      ]
    ],
    [
      "운반량",
      [
        0.15,
        0.3,
        0.5,
        0.75,
        1
      ],
      [
        35,
        150,
        600,
        2500,
        7000
      ]
    ]
  ],
  "special": [
    [
      [
        "강화 곡괭이",
        120
      ],
      [
        "이중 곡괭이",
        900
      ],
      [
        "충격 곡괭이",
        4500
      ]
    ],
    [
      [
        "대형 배낭",
        150
      ],
      [
        "손수레",
        1000
      ],
      [
        "운반 차량",
        5000
      ]
    ],
    [
      [
        "고폭 로켓",
        300
      ],
      [
        "신속 재장전",
        2000
      ],
      [
        "다연장 로켓",
        8000
      ]
    ],
    [
      [
        "강화 드릴",
        450
      ],
      [
        "고속 회전",
        2500
      ],
      [
        "관통 드릴",
        10000
      ]
    ],
    [
      [
        "대형 폭약",
        800
      ],
      [
        "연쇄 폭약",
        4000
      ],
      [
        "지하 폭파",
        15000
      ]
    ],
    [
      [
        "장비 개조",
        900
      ],
      [
        "동시 정비",
        4500
      ],
      [
        "과충전",
        16000
      ]
    ]
  ],
  "mouse": [
    [
      "채굴 도구 진화",
      [
        2,
        3,
        5,
        8
      ],
      [
        10,
        75,
        280,
        1200
      ]
    ],
    [
      "충격 범위",
      [
        1,
        2,
        3
      ],
      [
        55,
        300,
        1800
      ]
    ],
    [
      "자석 강화",
      [
        5,
        8,
        12
      ],
      [
        25,
        130,
        750
      ]
    ],
    [
      "연속 채굴",
      [
        1
      ],
      [
        20
      ]
    ]
  ],
  "builds": [
    [
      "보관함",
      85,
      0,
      "#c9a16a",
      [
        200,
        500,
        1200,
        3000
      ],
      [
        12,
        24,
        48,
        96
      ],
      [
        150,
        700,
        3500
      ]
    ],
    [
      "이동 가속기",
      65,
      0,
      "#7fc598",
      [
        0.5,
        0.8,
        1.2
      ],
      [],
      [
        180,
        900
      ]
    ],
    [
      "대장간",
      85,
      0,
      "#e0a55c",
      [
        0.5,
        0.8,
        1.2
      ],
      [],
      [
        240,
        1000
      ]
    ],
    [
      "휴게소",
      85,
      0,
      "#dfbb81",
      [
        0.45,
        0.7,
        1
      ],
      [],
      [
        240,
        1200
      ]
    ],
    [
      "무기고",
      150,
      0,
      "#db816e",
      [
        0.25,
        0.45,
        0.65
      ],
      [],
      [
        450,
        1800
      ]
    ],
    [
      "자석탑",
      250,
      0,
      "#85bddb",
      [
        12,
        24,
        48
      ],
      [],
      [
        600,
        2500
      ]
    ],
    [
      "물류센터",
      350,
      0,
      "#a0b9d6",
      [
        0.5,
        0.8,
        1.2
      ],
      [],
      [
        1000,
        4000
      ]
    ],
    [
      "숙소",
      65,
      0,
      "#c3a6da",
      [
        6,
        12,
        20
      ],
      [],
      [
        180,
        800
      ]
    ],
    [
      "공학 연구소",
      180,
      0,
      "#80b9cc",
      [
        0.3,
        0.55,
        0.8
      ],
      [],
      [
        500,
        2000
      ]
    ]
  ],
  "eras": [
    [
      "수작업 시대",
      0,
      0,
      4
    ],
    [
      "물류 시대",
      60,
      40,
      8
    ],
    [
      "기계·폭파 시대",
      350,
      160,
      16
    ],
    [
      "산업 자동화 시대",
      2200,
      800,
      32
    ],
    [
      "초대형 채굴 시대",
      11000,
      3500,
      60
    ]
  ],
  "jobEra": [
    0,
    1,
    2,
    2,
    3,
    3
  ],
  "buildEra": [
    1,
    1,
    1,
    1,
    2,
    3,
    3,
    1,
    2
  ],
  "toolNames": [
    "곡괭이",
    "채굴 망치",
    "전동 드릴",
    "충격 광선",
    "중력 채굴기"
  ],
  "toolRates": [
    3,
    4,
    6,
    8,
    10
  ],
  "toolRadius": [
    0,
    1,
    1.5,
    2,
    3
  ],
  "magnetRates": [
    8,
    16,
    28,
    48
  ]
};
class Mine {
 constructor(seed=20261128){
  this.W=CFG.W;this.H=CFG.H;this.N=this.W*this.H;this.seed=seed>>>0;this.hp=new Float32Array(this.N);this.ore=new Uint8Array(this.N);this.front=new Set;this.drops=new Map;this.claim=new Map;this.pickClaim=new Map;this.workers=[];this.buildings=[];this.transit=[];this.fx=[];this.era=0;this.visual=[];this.cash=0;this.spent=0;this.earned=0;this.mined=0;this.received=0;this.time=0;this.nextId=1;this.common=[0,0,0,0];this.special=[0,0,0,0,0,0];this.mouse=[0,0,0,0];this.version=0;this.dirty=new Set;this.mapDirty=true;this.base=this.idx(200,125);this.stamp=new Uint32Array(this.N);this.prev=new Int32Array(this.N);this.dist=new Int32Array(this.N);this.queue=new Int32Array(this.N);this.searchId=0;this.mouseClock=0;this.routeClock=0;this.logClock=0;this.total=100000;this.done=false;
  const positions=[];for(let i=0;i<this.N;i++){let x=i%this.W,y=Math.floor(i/this.W);if(x>=190&&x<210&&y>=115&&y<135)continue;let r=Math.hypot((x-200)/200,(y-125)/125);let noise=.17*Math.sin(x*.16+y*.09)+.13*Math.cos(y*.2-x*.09)+.09*Math.sin(x*.47-y*.31)+this.rand()*.12;positions.push([i,r+noise]);}
  positions.sort((a,b)=>a[1]-b[1]);const order=[0,1,2,3,5,6];let p=0;const bombs=positions.map((a,i)=>[i,this.rand()+.08*Math.sin(a[0]*.11)]).sort((a,b)=>a[1]-b[1]).slice(0,CFG.ores[4][3]);const bombSet=new Set(bombs.map(a=>a[0]));for(let k=0;k<positions.length;k++){let t=4;if(!bombSet.has(k)){while(p>=CFG.ores[order[0]][3]){p=0;order.shift();}t=order[0];p++;}let i=positions[k][0];this.ore[i]=t;this.hp[i]=CFG.ores[t][1];}
  for(let y=114;y<=135;y++)for(let x=189;x<=210;x++)this.refresh(this.idx(x,y));
  this.baseDepot={id:0,cell:this.base,kind:-1,level:1,stock:new Array(7).fill(0),parent:null,path:[],budget:0};this.spawn(0);
 }
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 idx(x,y){return y*this.W+x;}
 xy(i){return [i%this.W,Math.floor(i/this.W)];}
 valid(x,y){return x>=0&&y>=0&&x<this.W&&y<this.H;}
 neighbors(i){const x=i%this.W,y=(i/this.W)|0;const a=[];if(x>0)a.push(i-1);if(x<this.W-1)a.push(i+1);if(y>0)a.push(i-this.W);if(y<this.H-1)a.push(i+this.W);return a;}
 distance(a,b){return Math.hypot(a%this.W-b%this.W,Math.floor(a/this.W)-Math.floor(b/this.W));}
 refresh(i){if(this.hp[i]>0&&this.neighbors(i).some(n=>!this.hp[n]))this.front.add(i);else this.front.delete(i);this.dirty.add(i);}
 sum(a){return a.reduce((x,y)=>x+y,0);}
 counts(){const a=[0,0,0,0,0,0];for(const w of this.workers)a[w.job]++;return a;}
 hireCost(j){return Math.ceil(CFG.jobs[j][7]*1.16**this.counts()[j]);}
 pay(c){if(this.cash<c)return false;this.cash-=c;this.spent+=c;return true;}
 facilityLevel(k){return this.buildings.reduce((v,b)=>b.kind===k?Math.max(v,b.level):v,0);}
 populationCap(){return Math.min(120,CFG.eras[this.era][3]+this.buildings.filter(b=>b.kind===7).reduce((v,b)=>v+CFG.builds[7][4][b.level-1],0));}
 eraReason(){const next=CFG.eras[this.era+1];if(!next)return "최종 시대";if(this.received<next[1])return "본진 회수 "+next[1].toLocaleString()+"개";if(this.era===1&&!this.facilityLevel(2))return "대장간 건설";if(this.era===2&&!this.facilityLevel(4)&&!this.facilityLevel(8))return "무기고 또는 공학 연구소 건설";if(this.era===3&&this.facilityLevel(0)<2)return "보관함 Lv.2 건설";return "";}
 advance(){if(this.eraReason()||!this.pay(CFG.eras[this.era+1][2]))return false;this.era++;return true;}
 hireReason(j){if(this.era<CFG.jobEra[j])return CFG.eras[CFG.jobEra[j]][0]+" 해금";if((j===2||j===4)&&!this.facilityLevel(4))return "무기고 건설";if((j===3||j===5)&&!this.facilityLevel(8))return "공학 연구소 건설";if(this.counts()[j]>=20)return "직업 최대 인원";if(this.workers.length>=this.populationCap())return "숙소 건설 또는 시대 발전";return "";}
 hire(j){if(this.hireReason(j)||!this.pay(this.hireCost(j)))return false;this.spawn(j);return true;}
 spawn(j){const [x,y]=this.xy(this.base);this.workers.push({id:this.nextId++,job:j,cell:this.base,x:x+.5,y:y+.5,cargo:new Array(7).fill(0),state:"idle",path:[],target:-1,cool:0,wait:0,buff:0,mined:0,carried:0,attacks:0,name:"",boost:0});}
 upgradeReason(group,i){const l=this[group][i];let era=group==="special"?Math.max(CFG.jobEra[i],l+1):group==="mouse"?(i===3?0:l):l;if(this.era<era)return CFG.eras[era][0]+" 해금";if(group==="special"){if(!this.counts()[i])return "해당 직원 고용";const k=[2,1,4,8,4,8][i];if(this.facilityLevel(k)<l+1)return CFG.builds[k][0]+" Lv."+(l+1)+" 필요";}if(group==="common"&&l>=1){const k=[2,3,1,7][i];if(this.facilityLevel(k)<Math.min(3,l))return CFG.builds[k][0]+" Lv."+Math.min(3,l)+" 필요";}if(group==="mouse"&&i===0&&l>=1&&this.facilityLevel(2)<Math.min(3,l))return "대장간 Lv."+Math.min(3,l)+" 필요";return "";}
 upgrade(group,i){const arr=this[group],table=group==="special"?CFG.special:CFG[group];const l=arr[i],cost=group==="special"?table[i][l]?.[1]:table[i][2][l];if(cost===undefined||this.upgradeReason(group,i)||!this.pay(cost))return false;arr[i]++;return true;}
 emit(type,cell,extra={}){if(this.visual.length<400)this.visual.push({type,cell,...extra});}
 drainVisual(){const a=this.visual;this.visual=[];return a;}
 bonus(i){return CFG.common[i][1][this.common[i]-1]||0;}
 aura(cell,kind){let best=0;for(const b of this.buildings)if(b.kind===kind&&this.distance(cell,b.cell)<=[12,18,25][b.level-1])best=Math.max(best,CFG.builds[kind][4][b.level-1]);return best;}
 stats(w){const a=CFG.jobs[w.job],l=this.special[w.job];let damage=a[1],period=a[2],speed=a[3],cap=a[4],rad=a[5],jD=0,jV=0;if(w.job===0&&l>=1)jD=.25;if(w.job===1){cap=[22,32,45,65][l];if(l===3)jV=.2;}if(w.job===2){if(l>=1)rad=2;if(l>=2)period=3;}if(w.job===3){if(l>=1)damage=1.5;if(l>=2)period=.2;}if(w.job===4){if(l>=1)rad=3;if(l===3){rad=4;damage=4;}}
 return {damage:damage*(1+this.bonus(0)+jD+this.aura(w.cell,2)+(w.boost>this.time&&w.job===0?1:0)),period:period/(1+this.bonus(1)+this.aura(w.cell,3)+((w.job===3||w.job===5)?this.aura(w.cell,8):0)+(w.buff>this.time?[.2,.3,.3,.4][this.special[5]]:0)+(w.boost>this.time?1:0)),speed:speed*(1+this.bonus(2)+jV+this.aura(w.cell,1)+(w.boost>this.time&&w.job===1?.5:0)),cap:Math.floor(cap*(1+this.bonus(3)+(w.boost>this.time&&w.job===1?1:0))),rad:rad*(1+this.aura(w.cell,4)+(w.boost>this.time&&w.job===4?.5:0))};}
 // Search on walkable cells only. Goal can return a job payload. Reusable BFS buffers.
 search(start,goal,limit=Infinity){if(this.hp[start])return null;const id=++this.searchId;let h=0,t=0;this.queue[t++]=start;this.stamp[start]=id;this.prev[start]=-1;this.dist[start]=0;while(h<t){const i=this.queue[h++],d=this.dist[i];const hit=goal(i,d);if(hit!==undefined&&hit!==null&&hit!==false){const path=[];let k=i;while(k!==start){path.push(k);k=this.prev[k];}path.reverse();return {cell:i,path,hit,d};}if(d>=limit)continue;for(const n of this.neighbors(i)){if(this.hp[n]||this.stamp[n]===id)continue;this.stamp[n]=id;this.prev[n]=i;this.dist[n]=d+1;this.queue[t++]=n;}}return null;}
 path(a,b,limit=Infinity){return this.search(a,i=>i===b?true:null,limit);}
 release(w){if(this.claim.get(w.target)===w.id)this.claim.delete(w.target);if(this.pickClaim.get(w.target)===w.id)this.pickClaim.delete(w.target);w.target=-1;w.path=[];w.state="idle";}
 drop(i,t,n=1){let a=this.drops.get(i);if(!a){a=new Array(7).fill(0);this.drops.set(i,a);}a[t]+=n;}
 hit(i,damage){if(!this.hp[i])return;this.hp[i]=Math.max(.001,this.hp[i]-damage);this.dirty.add(i);if(this.front.has(i))this.emit('hit',i,{color:CFG.ores[this.ore[i]][4],damage});if(this.hp[i]>.00101)return;if(!this.neighbors(i).some(n=>!this.hp[n]))return;this.hp[i]=0;this.emit('break',i,{color:CFG.ores[this.ore[i]][4]});this.mined++;this.version++;this.drop(i,this.ore[i]);this.refresh(i);for(const n of this.neighbors(i))this.refresh(n);this.fx.push({cell:i,t:.35,color:CFG.ores[this.ore[i]][4],rad:.5});if(this.ore[i]===4)this.blastQueue.push([i,3,2]);}
 blast(i,d,r=0){this.blastQueue=[];this.area(i,d,r);while(this.blastQueue.length){const [a,b,c]=this.blastQueue.pop();this.area(a,b,c);} }
 area(i,d,r){let [x,y]=this.xy(i);const a=[];for(let dy=-Math.ceil(r);dy<=Math.ceil(r);dy++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){if(dx*dx+dy*dy<=r*r&&this.valid(x+dx,y+dy))a.push([this.idx(x+dx,y+dy),dx*dx+dy*dy]);}a.sort((a,b)=>a[1]-b[1]);for(const [n] of a)this.hit(n,d);if(r>0){this.fx.push({cell:i,t:.42,color:"#f4ad63",rad:r});this.emit("blast",i,{rad:r,color:"#f4ad63"});}}
 take(i,cargo,max){const a=this.drops.get(i);if(!a)return 0;let n=0;for(let t=0;t<7;t++){const q=Math.min(a[t],max-n);a[t]-=q;cargo[t]+=q;n+=q;if(n>=max)break;}if(!this.sum(a))this.drops.delete(i);return n;}
 depots(){return [this.baseDepot,...this.buildings.filter(b=>b.kind===0&&b.parent!==null)];}
 capacity(b){return b.id===0?Infinity:CFG.builds[0][4][b.level-1];}
 space(b){return this.capacity(b)-this.sum(b.stock);}
 available(b){return Math.max(0,this.space(b)-this.transit.reduce((n,t)=>n+(t.to===b.id?this.sum(t.cargo):0),0));}
 nearestDepot(cell){const targets=new Map(this.depots().filter(b=>this.available(b)>0).map(b=>[b.cell,b]));return this.search(cell,i=>targets.get(i));}
 deposit(b,cargo){let n=0;for(let t=0;t<7;t++){const q=Math.min(cargo[t],this.space(b));if(!q)continue;cargo[t]-=q;n+=q;if(b.id===0){const v=q*CFG.ores[t][2];this.cash+=v;this.earned+=v;this.received+=q;this.emit('cash',b.cell,{value:v});}else b.stock[t]+=q;}return n;}
 returnHome(w){this.release(w);const r=this.nearestDepot(w.cell);if(!r){w.wait=.5;return;}w.state="return";w.path=r.path;w.target=r.hit.id;}
 // Prefer free jobs close by; reserve work target before movement.
 assign(w){const s=this.stats(w);if(this.sum(w.cargo)>=s.cap){this.returnHome(w);return;}
  if(w.job===5&&this.workers.length>1){const targets=this.workers.filter(v=>v.id!==w.id&&v.job!==5&&v.buff<=this.time&&this.distance(v.cell,w.cell)<20);if(targets.length){const near=new Map(targets.map(v=>[v.cell,v]));const r=this.search(w.cell,i=>near.get(i),26);if(r){w.state="support";w.target=r.hit.id;w.path=r.path;return;}}}
  const pick=(i)=>{if(this.drops.has(i)&&!this.pickClaim.has(i))return {type:"pickup",target:i};return null;};
  const mine=(i)=>{for(const n of this.neighbors(i))if(this.front.has(n)&&!this.claim.has(n))return {type:"mine",target:n};return null;};
  let r=null;if(w.job===1&&this.drops.size)r=this.search(w.cell,pick,45);else if(this.drops.size)r=this.search(w.cell,pick,w.job===0?2:1);
  if(!r&&this.front.size)r=this.search(w.cell,mine);if(!r&&this.drops.size)r=this.search(w.cell,pick);
  if(!r){if(this.sum(w.cargo))this.returnHome(w);else w.wait=.4;return;}
  w.state=r.hit.type;w.target=r.hit.target;w.path=r.path;
  if(w.state==="mine"){this.claim.set(w.target,w.id);if(w.job===2){const route=[w.cell,...w.path];for(let k=0;k<route.length;k++)if(this.distance(route[k],w.target)<=12&&this.lineClear(route[k],w.target)){w.path=route.slice(1,k+1);break;}}}else this.pickClaim.set(w.target,w.id);
 }
 lineClear(a,b){let [x,y]=this.xy(a),[tx,ty]=this.xy(b);let dx=Math.abs(tx-x),dy=Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1,err=dx-dy;while(x!==tx||y!==ty){let e=2*err;if(e>-dy){err-=dy;x+=sx;}if(e<dx){err+=dx;y+=sy;}if(x===tx&&y===ty)return true;if(this.hp[this.idx(x,y)])return false;}return true;}
 move(w,dt,speed){let budget=dt*speed;while(w.path.length&&budget>0){const cell=w.path[0], [x,y]=this.xy(cell),dx=x+.5-w.x,dy=y+.5-w.y,d=Math.hypot(dx,dy);if(d<=budget){w.x=x+.5;w.y=y+.5;w.cell=cell;w.path.shift();budget-=d;}else{w.x+=dx/d*budget;w.y+=dy/d*budget;budget=0;}}}
 updateWorker(w,dt){w.cool=Math.max(0,w.cool-dt);if(w.wait>0){w.wait-=dt;return;}const s=this.stats(w);
  if(w.state==="mine"&&(!this.hp[w.target]||!this.front.has(w.target))||w.state==="pickup"&&!this.drops.has(w.target)){if(w.path.length){this.move(w,dt,s.speed);if(w.path.length)return;}this.release(w);}
  if(w.state==="idle"){this.assign(w);return;}
  if(w.path.length){this.move(w,dt,s.speed);return;}
  if(w.state==="return"){const b=this.depots().find(b=>b.id===w.target);if(b){w.carried+=this.deposit(b,w.cargo);}this.release(w);if(this.sum(w.cargo))this.returnHome(w);return;}
  if(w.state==="pickup"){const n=this.take(w.target,w.cargo,s.cap-this.sum(w.cargo));if(n)this.emit('pickup',w.target,{to:w.cell});this.release(w);if(this.sum(w.cargo)>=s.cap)this.returnHome(w);return;}
  if(w.state==="support"){let targets=this.workers.filter(v=>v.job!==5&&v.buff<=this.time&&this.distance(w.cell,v.cell)<=5).slice(0,[4,4,6,8][this.special[5]]);for(const v of targets)v.buff=this.time+12;this.release(w);w.wait=targets.length?1:.2;return;}
  if(w.state==="mine"&&w.cool<=0){const i=w.target,l=this.special[w.job],old=this.mined;w.attacks++;w.swingAt=this.time;w.swingTarget=i;this.blast(i,s.damage,s.rad);if(w.job===0&&l>=2&&w.attacks%3===0)this.blast(i,s.damage);if(w.job===0&&l===3)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5);if(w.job===2&&l===3)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5,s.rad);if(w.job===3&&l===3){const [x,y]=this.xy(i),[a,b]=this.xy(w.cell);const xx=x+Math.sign(x-a),yy=y+Math.sign(y-b);if(this.valid(xx,yy))this.blast(this.idx(xx,yy),s.damage*.5);}if(w.job===4&&l>=2)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5,1.5);
   w.mined+=this.mined-old;w.cool=s.period;if(w.job===2)this.fx.push({cell:i,from:w.cell,t:.25,color:"#ffd191",rad:0});if(!this.hp[i]){const n=this.take(i,w.cargo,Math.max(0,s.cap-this.sum(w.cargo)));if(n)this.emit('pickup',i,{to:w.cell});this.release(w);if(this.sum(w.cargo)>=s.cap)this.returnHome(w);}
  }
 }
 buildCost(k){return Math.ceil(CFG.builds[k][1]*(k===0?1.1:1.15)**this.buildings.filter(b=>b.kind===k).length);}
 buildCheck(k,cell){if(cell<0||cell>=this.N||this.hp[cell]||this.distance(cell,this.base)<3||this.buildings.some(b=>this.distance(cell,b.cell)<3))return "빈 공간에 설치";if(this.era<CFG.buildEra[k])return CFG.eras[CFG.buildEra[k]][0]+" 해금";if(this.cash<this.buildCost(k))return "재화 부족";if(k===0){if(this.depots().some(b=>this.distance(cell,b.cell)<(b.id===0?14:18)))return "본진 14칸 / 보관함 18칸 간격";const map=new Map(this.depots().map(b=>[b.cell,b]));if(!this.search(cell,i=>map.get(i),64))return "연결 거리 64칸 이내";}else if(!this.path(cell,this.base))return "본진과 연결된 공간 필요";return "";}
 build(k,cell){if(this.buildCheck(k,cell))return false;const cost=this.buildCost(k);this.pay(cost);this.buildings.push({id:this.nextId++,kind:k,cell,level:1,stock:new Array(7).fill(0),parent:null,path:[],budget:0,invested:cost});if(k===0)this.relink();return true;}
 relink(){const rest=this.buildings.filter(b=>b.kind===0);const connected=[this.baseDepot];for(const b of rest){b.parent=null;b.path=[];b.depth=Infinity;}this.baseDepot.depth=0;let left=rest.slice();while(left.length){let best=null;for(const b of left){const map=new Map(connected.map(d=>[d.cell,d]));const r=this.search(b.cell,i=>map.get(i),64);if(r&&(!best||r.d+r.hit.depth<best.score))best={b,r,score:r.d+r.hit.depth};}if(!best)break;best.b.parent=best.r.hit.id;best.b.path=best.r.path;best.b.depth=best.score;connected.push(best.b);left=left.filter(b=>b!==best.b);}for(const b of left)for(let t=0;t<7;t++){if(b.stock[t])this.drop(b.cell,t,b.stock[t]);b.stock[t]=0;}}
 buildingUpgradeReason(b){const e=b.level+(b.kind===0?0:CFG.buildEra[b.kind]-1);return this.era<e?CFG.eras[e][0]+" 해금":"";}
 improveBuilding(id){const b=this.buildings.find(b=>b.id===id);if(!b)return false;const c=CFG.builds[b.kind][6][b.level-1];if(c===undefined||this.buildingUpgradeReason(b)||!this.pay(c))return false;b.level++;b.invested+=c;return true;}
 demolish(id){const b=this.buildings.find(b=>b.id===id);if(!b)return false;for(let t=0;t<7;t++)if(b.stock[t])this.drop(b.cell,t,b.stock[t]);this.cash+=Math.floor(b.invested*.8);this.spent-=Math.floor(b.invested*.8);this.buildings=this.buildings.filter(v=>v.id!==id);this.relink();return true;}
 transferFrom(i,cargo){const r=this.nearestDepot(i);if(!r)return false;this.transit.push({cargo,from:i,to:r.hit.id,cell:i,path:r.path,duration:Math.max(.12,r.d/22),time:0});return true;}
 collect(i,radius,count){if(i<0||i>=this.N)return;const cells=[...this.drops.keys()].filter(n=>this.distance(i,n)<=radius).sort((a,b)=>this.distance(i,a)-this.distance(i,b));let left=count;for(const n of cells){if(left<=0)break;const cargo=new Array(7).fill(0);const q=this.take(n,cargo,left);if(q&&this.transferFrom(n,cargo)){left-=q;this.emit('pickup',n,{to:i});}else for(let t=0;t<7;t++)if(cargo[t])this.drop(n,t,cargo[t]);}}
 tool(){return {name:CFG.toolNames[this.mouse[0]],damage:CFG.mouse[0][1][this.mouse[0]-1]||1,rate:CFG.toolRates[this.mouse[0]],radius:CFG.toolRadius[this.mouse[0]]+this.mouse[1]*.65};}
 click(i,seek=false){if(i<0||i>=this.N||this.mouseClock>0)return false;const t=this.tool();if(!this.front.has(i)){if(!seek||!t.radius)return false;let [x,y]=this.xy(i),best=-1,d=Infinity,r=Math.ceil(t.radius);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(!this.valid(x+dx,y+dy))continue;const n=this.idx(x+dx,y+dy),dist=dx*dx+dy*dy;if(dist<d&&dist<=t.radius*t.radius&&this.front.has(n)){best=n;d=dist;}}if(best<0)return false;i=best;}
 this.mouseClock=1/t.rate;this.emit('cursor',i,{rad:t.radius,color:'#fbe6a2'});if(t.radius)this.blast(i,t.damage,t.radius);else this.blast(i,t.damage);return true;}
 step(dt,pointer=-1,held=false){if(this.done)return;this.time+=dt;this.mouseClock=Math.max(0,this.mouseClock-dt);if(held&&(this.mouse[3]||this.mouse[0]>=1))this.click(pointer,true);this.logClock+=dt;this.routeClock+=dt;
  for(const w of this.workers)this.updateWorker(w,dt);
  for(const t of this.transit){t.time+=dt;if(t.time>=t.duration){const b=this.depots().find(b=>b.id===t.to);if(b)this.deposit(b,t.cargo);for(let j=0;j<7;j++)if(t.cargo[j])this.drop(b?b.cell:t.from,j,t.cargo[j]);}}
  this.transit=this.transit.filter(t=>t.time<t.duration);
  if(this.logClock>=.25){const tick=this.logClock;this.logClock=0;if(pointer>=0){this.magBudget=(this.magBudget||0)+CFG.magnetRates[this.mouse[2]]*tick;const q=Math.floor(this.magBudget);if(q){this.magBudget-=q;this.collect(pointer,[3,5,8,12][this.mouse[2]],q);}}for(const b of this.buildings){if(b.kind===5){b.budget+=CFG.builds[5][4][b.level-1]*tick;let q=Math.floor(b.budget);b.budget-=q;if(q)this.collect(b.cell,[12,18,25][b.level-1],q);}}
   const nodes=this.depots();for(const b of nodes.filter(b=>b.id).sort((a,b)=>a.depth-b.depth)){const p=nodes.find(v=>v.id===b.parent);if(!p)continue;b.budget+=CFG.builds[0][5][b.level-1]*(1+this.aura(b.cell,6))*tick;let q=Math.min(Math.floor(b.budget),this.sum(b.stock),this.available(p));b.budget-=Math.floor(b.budget);if(q){let cargo=new Array(7).fill(0);for(let j=0;j<7;j++){const n=Math.min(q,b.stock[j]);b.stock[j]-=n;cargo[j]+=n;q-=n;}this.transit.push({cargo,from:b.cell,to:p.id,path:b.path,duration:Math.max(.1,b.path.length/18),time:0});}}
  }
  for(const f of this.fx)f.t-=dt;this.fx=this.fx.filter(f=>f.t>0);this.done=this.received===this.total;
 }
 invariant(){let counts=0;for(const a of this.drops.values())counts+=this.sum(a);for(const w of this.workers)counts+=this.sum(w.cargo);for(const b of this.buildings)counts+=this.sum(b.stock);for(const t of this.transit)counts+=this.sum(t.cargo);return this.mined===this.received+counts&&this.cash===this.earned-this.spent;}
}
if (typeof module !== 'undefined') module.exports={Mine,CFG};
