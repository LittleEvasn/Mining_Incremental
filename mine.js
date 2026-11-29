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
  ],
  "relay": {
    "distance": 24,
    "spacing": 18,
    "maxLink": 64,
    "capacity": [
      200,
      500,
      1200,
      3000
    ],
    "rate": [
      12,
      24,
      48,
      96
    ]
  },
  "jobUnlock": [
    null,
    [
      0,
      3
    ],
    [
      0,
      5
    ],
    [
      0,
      5
    ],
    [
      2,
      3
    ],
    [
      3,
      3
    ]
  ],
  "specialWorkers": [
    1,
    3,
    5
  ],
  "logistics": [
    [
      "자동 물류",
      [
        1,
        2,
        3
      ],
      [
        150,
        700,
        3500
      ]
    ]
  ],
  "relics": [
    [
      "고대 곡괭이",
      "전체 직원 채굴 피해 +20%",
      15,
      0
    ],
    [
      "압축 배낭",
      "전체 직원 운반량 +30%",
      27,
      2.1
    ],
    [
      "폭발 코어",
      "폭발 직업 범위 +30%",
      43,
      4.3
    ],
    [
      "자력 수정",
      "마우스 수거 반경 +2칸",
      58,
      1.1
    ],
    [
      "기술 설계도",
      "전체 직원 작업속도 +15%",
      77,
      3.1
    ],
    [
      "질풍 결정",
      "전체 직원 이동속도 +20%",
      96,
      5.1
    ]
  ],
  "synergies": [
    [
      "채굴 분업",
      [
        [
          0,
          5
        ],
        [
          1,
          3
        ]
      ],
      "광부 작업속도 +25%"
    ],
    [
      "정밀 곡괭이",
      [
        [
          0,
          10
        ],
        [
          5,
          2
        ]
      ],
      "광부 20% 확률 추가 타격"
    ],
    [
      "합동 폭격",
      [
        [
          2,
          5
        ],
        [
          4,
          3
        ]
      ],
      "폭발 직업 추가 소형 폭발"
    ],
    [
      "관통 설계",
      [
        [
          3,
          5
        ],
        [
          5,
          2
        ]
      ],
      "드릴공 추가 굴착 1칸"
    ],
    [
      "고속 운송",
      [
        [
          1,
          10
        ],
        [
          5,
          3
        ]
      ],
      "짐꾼 이동속도 +50%"
    ],
    [
      "완성된 팀",
      [
        [
          0,
          5
        ],
        [
          1,
          5
        ],
        [
          2,
          5
        ],
        [
          3,
          5
        ],
        [
          4,
          5
        ],
        [
          5,
          5
        ]
      ],
      "전체 작업속도 +30%"
    ]
  ],
  "round": {
    "duration": 60,
    "sweepDuration": 2.5,
    "earlyBonus": 0.25,
    "startingMiners": 3,
    "sectorSpread": 0.7853981633974483,
    "launchLimit": 160,
    "sweepBuckets": 24
  }
};
class Mine {
 constructor(seed=20261128){
  this.W=CFG.W;this.H=CFG.H;this.N=this.W*this.H;this.seed=seed>>>0;this.hp=new Float32Array(this.N);this.ore=new Uint8Array(this.N);this.front=new Set;this.drops=new Map;this.claim=new Map;this.pickClaim=new Map;this.workers=[];this.relays=[];this.transit=[];this.fx=[];this.logistics=[0];this.jobCounts=Array(6).fill(0);this.relicAt=new Map();this.relics=Array(6).fill(false);this.synergies=Array(6).fill(false);this.visual=[];this.cash=0;this.spent=0;this.earned=0;this.mined=0;this.received=0;this.time=0;this.nextId=1;this.common=[0,0,0,0];this.special=[0,0,0,0,0,0];this.mouse=[0,0,0,0];this.version=0;this.dirty=new Set;this.mapDirty=true;this.base=this.idx(200,125);this.stamp=new Uint32Array(this.N);this.prev=new Int32Array(this.N);this.dist=new Int32Array(this.N);this.queue=new Int32Array(this.N);this.searchId=0;this.mouseClock=0;this.routeClock=0;this.logClock=0;this.total=100000;this.done=false;this.phase='upgrade';this.round=0;this.remaining=CFG.round.duration;this.sweepLeft=0;this.roundHistory=[];this.roundStartMined=0;this.roundStartEarned=0;this.roundEarly=0;this.roundEarlyValue=0;this.roundBonus=0;
  const positions=[];for(let i=0;i<this.N;i++){let x=i%this.W,y=Math.floor(i/this.W);if(x>=190&&x<210&&y>=115&&y<135)continue;let r=Math.hypot((x-200)/200,(y-125)/125);let noise=.17*Math.sin(x*.16+y*.09)+.13*Math.cos(y*.2-x*.09)+.09*Math.sin(x*.47-y*.31)+this.rand()*.12;positions.push([i,r+noise]);}
  positions.sort((a,b)=>a[1]-b[1]);const order=[0,1,2,3,5,6];let p=0;const bombs=positions.map((a,i)=>[i,this.rand()+.08*Math.sin(a[0]*.11)]).sort((a,b)=>a[1]-b[1]).slice(0,CFG.ores[4][3]);const bombSet=new Set(bombs.map(a=>a[0]));for(let k=0;k<positions.length;k++){let t=4;if(!bombSet.has(k)){while(p>=CFG.ores[order[0]][3]){p=0;order.shift();}t=order[0];p++;}let i=positions[k][0];this.ore[i]=t;this.hp[i]=CFG.ores[t][1];}
  // Deterministic buried relics: ordinary ore tiles, never additional ore.
  CFG.relics.forEach((r,id)=>{const tx=200+Math.cos(r[3])*r[2],ty=125+Math.sin(r[3])*r[2];let best=-1,dist=Infinity;for(let y=Math.max(0,Math.floor(ty)-4);y<=Math.min(this.H-1,Math.ceil(ty)+4);y++)for(let x=Math.max(0,Math.floor(tx)-4);x<=Math.min(this.W-1,Math.ceil(tx)+4);x++){const i=this.idx(x,y),d=Math.hypot(x-tx,y-ty);if(this.hp[i]&&this.ore[i]!==4&&!this.relicAt.has(i)&&d<dist){best=i;dist=d;}}if(best<0)throw Error("relic position");this.relicAt.set(best,id);});
  for(let y=114;y<=135;y++)for(let x=189;x<=210;x++)this.refresh(this.idx(x,y));
  this.baseDepot={id:0,cell:this.base,kind:-1,level:1,stock:new Array(7).fill(0),parent:null,path:[],budget:0};for(let i=0;i<CFG.round.startingMiners;i++)this.spawn(0);
 }
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 idx(x,y){return y*this.W+x;}
 xy(i){return [i%this.W,Math.floor(i/this.W)];}
 valid(x,y){return x>=0&&y>=0&&x<this.W&&y<this.H;}
 neighbors(i){const x=i%this.W,y=(i/this.W)|0;const a=[];if(x>0)a.push(i-1);if(x<this.W-1)a.push(i+1);if(y>0)a.push(i-this.W);if(y<this.H-1)a.push(i+this.W);return a;}
 distance(a,b){return Math.hypot(a%this.W-b%this.W,Math.floor(a/this.W)-Math.floor(b/this.W));}
 refresh(i){if(this.hp[i]>0&&this.neighbors(i).some(n=>!this.hp[n]))this.front.add(i);else this.front.delete(i);this.dirty.add(i);}
 sum(a){return a.reduce((x,y)=>x+y,0);}
 counts(){return this.jobCounts.slice();}
 hireCost(j){return Math.ceil(CFG.jobs[j][7]*1.16**this.counts()[j]);}
 pay(c){if(this.cash<c)return false;this.cash-=c;this.spent+=c;return true;}
 hireReason(j){if(this.jobCounts[j]>=20)return "직업 최대 인원";const req=CFG.jobUnlock[j];if(req&&this.jobCounts[req[0]]<req[1])return CFG.jobs[req[0]][0]+" "+req[1]+"명 고용 ("+this.jobCounts[req[0]]+"/"+req[1]+")";return "";}
 updateSynergies(){CFG.synergies.forEach((s,i)=>{const active=s[1].every(([j,n])=>this.jobCounts[j]>=n);if(active&&!this.synergies[i])this.emit("synergy",this.base,{name:s[0],desc:s[2]});this.synergies[i]=active;});}
 hire(j){if(this.phase!=='upgrade'||this.done||this.hireReason(j)||!this.pay(this.hireCost(j)))return false;this.spawn(j);return true;}
 spawn(j){this.jobCounts[j]++;this.updateSynergies();const [x,y]=this.xy(this.base);this.workers.push({id:this.nextId++,job:j,cell:this.base,x:x+.5,y:y+.5,cargo:new Array(7).fill(0),state:"idle",path:[],target:-1,cool:0,wait:0,buff:0,mined:0,carried:0,attacks:0,name:"",boost:0});}
 upgradeReason(group,i){const l=this[group][i];if(group==="special"){const n=CFG.specialWorkers[l];if(n&&this.jobCounts[i]<n)return CFG.jobs[i][0]+" "+n+"명 고용 ("+this.jobCounts[i]+"/"+n+")";}if(group==="mouse"&&i===0&&l>=1){if(this.common[0]<l)return "공통 채굴력 "+l+"단계 필요";if(l>=2&&this.mouse[1]<l-1)return "충격 범위 "+(l-1)+"단계 필요";}return "";}
 upgrade(group,i){if(this.phase!=="upgrade"||this.done)return false;const arr=this[group],table=group==="special"?CFG.special:CFG[group];const l=arr[i],cost=group==="special"?table[i][l]?.[1]:table[i][2][l];if(cost===undefined||this.upgradeReason(group,i)||!this.pay(cost))return false;arr[i]++;if(group==="logistics")for(const b of this.relays)b.level=1+this.logistics[0];return true;}
 magnetRadius(){return [3,5,8,12][this.mouse[2]]+(this.relics[3]?2:0);}
 discover(i){const id=this.relicAt.get(i);if(id===undefined||this.relics[id])return;this.relics[id]=true;this.emit("relic",i,{name:CFG.relics[id][0],desc:CFG.relics[id][1]});}

 emit(type,cell,extra={}){if(this.visual.length<400)this.visual.push({type,cell,...extra});}
 drainVisual(){const a=this.visual;this.visual=[];return a;}
 bonus(i){return CFG.common[i][1][this.common[i]-1]||0;}
 
 stats(w){const a=CFG.jobs[w.job],l=this.special[w.job];let damage=a[1],period=a[2],speed=a[3],cap=a[4],rad=a[5],jD=0,jV=0;if(w.job===0&&l>=1)jD=.25;if(w.job===1){cap=[22,32,45,65][l];if(l===3)jV=.2;}if(w.job===2){if(l>=1)rad=2;if(l>=2)period=3;}if(w.job===3){if(l>=1)damage=1.5;if(l>=2)period=.2;}if(w.job===4){if(l>=1)rad=3;if(l===3){rad=4;damage=4;}}
 return {damage:damage*(1+this.bonus(0)+jD+(this.relics[0]?.2:0)+(w.boost>this.time&&w.job===0?1:0)),period:period/(1+this.bonus(1)+(this.relics[4]?.15:0)+(this.synergies[5]?.3:0)+(w.job===0&&this.synergies[0]?.25:0)+(w.buff>this.time?[.2,.3,.3,.4][this.special[5]]:0)+(w.boost>this.time?1:0)),speed:speed*(1+this.bonus(2)+jV+(this.relics[5]?.2:0)+(w.job===1&&this.synergies[4]?.5:0)+(w.boost>this.time&&w.job===1?.5:0)),cap:Math.floor(cap*(1+this.bonus(3)+(this.relics[1]?.3:0)+(w.boost>this.time&&w.job===1?1:0))),rad:rad*(1+((w.job===2||w.job===4)&&this.relics[2]?.3:0)+(w.boost>this.time&&w.job===4?.5:0))};}
 // Search on walkable cells only. Goal can return a job payload. Reusable BFS buffers.
 search(start,goal,limit=Infinity){if(this.hp[start])return null;const id=++this.searchId;let h=0,t=0;this.queue[t++]=start;this.stamp[start]=id;this.prev[start]=-1;this.dist[start]=0;while(h<t){const i=this.queue[h++],d=this.dist[i];const hit=goal(i,d);if(hit!==undefined&&hit!==null&&hit!==false){const path=[];let k=i;while(k!==start){path.push(k);k=this.prev[k];}path.reverse();return {cell:i,path,hit,d};}if(d>=limit)continue;for(const n of this.neighbors(i)){if(this.hp[n]||this.stamp[n]===id)continue;this.stamp[n]=id;this.prev[n]=i;this.dist[n]=d+1;this.queue[t++]=n;}}return null;}
 path(a,b,limit=Infinity){return this.search(a,i=>i===b?true:null,limit);}
 release(w){if(this.claim.get(w.target)===w.id)this.claim.delete(w.target);if(this.pickClaim.get(w.target)===w.id)this.pickClaim.delete(w.target);w.target=-1;w.path=[];w.state="idle";}
 drop(i,t,n=1){let a=this.drops.get(i);if(!a){a=new Array(7).fill(0);this.drops.set(i,a);}a[t]+=n;}
 hit(i,damage){if(!this.hp[i])return;this.hp[i]=Math.max(.001,this.hp[i]-damage);this.dirty.add(i);if(this.front.has(i))this.emit('hit',i,{color:CFG.ores[this.ore[i]][4],damage});if(this.hp[i]>.00101)return;if(!this.neighbors(i).some(n=>!this.hp[n]))return;this.hp[i]=0;this.discover(i);this.emit('break',i,{color:CFG.ores[this.ore[i]][4]});this.mined++;this.version++;this.drop(i,this.ore[i]);this.refresh(i);for(const n of this.neighbors(i))this.refresh(n);this.fx.push({cell:i,t:.35,color:CFG.ores[this.ore[i]][4],rad:.5});if(this.ore[i]===4)this.blastQueue.push([i,3,2]);}
 blast(i,d,r=0){this.blastQueue=[];this.area(i,d,r);while(this.blastQueue.length){const [a,b,c]=this.blastQueue.pop();this.area(a,b,c);} }
 area(i,d,r){let [x,y]=this.xy(i);const a=[];for(let dy=-Math.ceil(r);dy<=Math.ceil(r);dy++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){if(dx*dx+dy*dy<=r*r&&this.valid(x+dx,y+dy))a.push([this.idx(x+dx,y+dy),dx*dx+dy*dy]);}a.sort((a,b)=>a[1]-b[1]);for(const [n] of a)this.hit(n,d);if(r>0){this.fx.push({cell:i,t:.42,color:"#f4ad63",rad:r});this.emit("blast",i,{rad:r,color:"#f4ad63"});}}
 take(i,cargo,max){const a=this.drops.get(i);if(!a)return 0;let n=0;for(let t=0;t<7;t++){const q=Math.min(a[t],max-n);a[t]-=q;cargo[t]+=q;n+=q;if(n>=max)break;}if(!this.sum(a))this.drops.delete(i);return n;}
 depots(){return [this.baseDepot,...this.relays];}
 capacity(b){return b.id===0?Infinity:CFG.relay.capacity[b.level-1];}
 space(b){return this.capacity(b)-this.sum(b.stock);}
 available(b){return Math.max(0,this.space(b)-this.transit.reduce((n,t)=>n+(t.to===b.id?this.sum(t.cargo):0),0));}
 nearestDepot(cell){const targets=new Map(this.depots().filter(b=>this.available(b)>0).map(b=>[b.cell,b]));return this.search(cell,i=>targets.get(i));}
 deposit(b,cargo){let n=0;for(let t=0;t<7;t++){const q=Math.min(cargo[t],this.space(b));if(!q)continue;cargo[t]-=q;n+=q;if(b.id===0){const v=q*CFG.ores[t][2];let bonus=0;if(this.phase==="mining"){this.roundEarly+=q;this.roundEarlyValue+=v;const total=Math.floor(this.roundEarlyValue*CFG.round.earlyBonus);bonus=total-this.roundBonus;this.roundBonus=total;}this.cash+=v+bonus;this.earned+=v+bonus;this.received+=q;this.emit('cash',b.cell,{value:v+bonus});}else b.stock[t]+=q;}return n;}
 returnHome(w){this.release(w);this.autoRelay(w.cell);const r=this.nearestDepot(w.cell);if(!r){w.wait=.5;return;}w.state="return";w.path=r.path;w.target=r.hit.id;}
 // Prefer free jobs close by; reserve work target before movement.
 assign(w){const s=this.stats(w);if(this.sum(w.cargo)>=s.cap){this.returnHome(w);return;}
  if(w.job===5&&this.workers.length>1){const targets=this.workers.filter(v=>v.id!==w.id&&v.job!==5&&v.buff<=this.time&&this.distance(v.cell,w.cell)<20);if(targets.length){const near=new Map(targets.map(v=>[v.cell,v]));const r=this.search(w.cell,i=>near.get(i),26);if(r){w.state="support";w.target=r.hit.id;w.path=r.path;return;}}}
  const pick=(i)=>{if(this.drops.has(i)&&!this.pickClaim.has(i))return {type:"pickup",target:i};return null;};
  const mine=(i)=>{for(const n of this.neighbors(i))if(this.front.has(n)&&!this.claim.has(n))return {type:"mine",target:n};return null;};
  let r=null;if(w.launchAngle!==undefined){const angle=w.launchAngle;delete w.launchAngle;const sector=i=>{for(const n of this.neighbors(i)){if(!this.front.has(n)||this.claim.has(n))continue;const [x,y]=this.xy(n),[bx,by]=this.xy(this.base);const delta=Math.atan2(y-by,x-bx)-angle;if(Math.cos(delta)>=Math.cos(CFG.round.sectorSpread))return {type:"mine",target:n};}return null;};if(w.job!==1)r=this.search(w.cell,sector,CFG.round.launchLimit);}
  if(!r&&w.job===1&&this.drops.size)r=this.search(w.cell,pick,45);else if(!r&&this.drops.size)r=this.search(w.cell,pick,w.job===0?2:1);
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
  if(w.state==="mine"&&w.cool<=0){const i=w.target,l=this.special[w.job],old=this.mined;w.attacks++;w.swingAt=this.time;w.swingTarget=i;this.blast(i,s.damage,s.rad);if(w.job===0&&((l>=2&&w.attacks%3===0)||(this.synergies[1]&&this.rand()<.2)))this.blast(i,s.damage);if(w.job===0&&l===3)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5);if(w.job===2&&l===3)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5,s.rad);if(w.job===3&&(l===3||this.synergies[3])){const [x,y]=this.xy(i),[a,b]=this.xy(w.cell),dx=Math.sign(x-a),dy=Math.sign(y-b);for(let k=1;k<=(l===3?1:0)+(this.synergies[3]?1:0);k++){const xx=x+dx*k,yy=y+dy*k;if(this.valid(xx,yy))this.blast(this.idx(xx,yy),s.damage*.5);}}if((w.job===2||w.job===4)&&this.synergies[2]){const n=this.neighbors(i).find(n=>this.front.has(n));if(n!==undefined)this.blast(n,s.damage*.5,1);}if(w.job===4&&l>=2)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5,1.5);
   w.mined+=this.mined-old;w.cool=s.period;if(w.job===2)this.fx.push({cell:i,from:w.cell,t:.25,color:"#ffd191",rad:0});if(!this.hp[i]){const n=this.take(i,w.cargo,Math.max(0,s.cap-this.sum(w.cargo)));if(n)this.emit('pickup',i,{to:w.cell});this.release(w);if(this.sum(w.cargo)>=s.cap)this.returnHome(w);}
  }
 }
 // Automatic relay only: no purchases, placement mode, or facility prerequisites.
 autoRelay(cell){if(this.hp[cell])return null;const nodes=this.depots();if(nodes.some(b=>this.distance(cell,b.cell)<CFG.relay.spacing))return null;const map=new Map(nodes.map(b=>[b.cell,b]));const r=this.search(cell,i=>map.get(i),CFG.relay.maxLink);if(!r||r.d<CFG.relay.distance)return null;const b={id:this.nextId++,cell,level:1+this.logistics[0],stock:new Array(7).fill(0),parent:r.hit.id,path:r.path,depth:(r.hit.depth||0)+r.d,budget:0};this.relays.push(b);this.emit("relay",cell);return b;}

 transferFrom(i,cargo){this.autoRelay(i);const r=this.nearestDepot(i);if(!r)return false;this.transit.push({cargo,from:i,to:r.hit.id,cell:i,path:r.path,duration:Math.max(.12,r.d/22),time:0});return true;}
 collect(i,radius,count){if(i<0||i>=this.N)return;const cells=[...this.drops.keys()].filter(n=>this.distance(i,n)<=radius).sort((a,b)=>this.distance(i,a)-this.distance(i,b));let left=count;for(const n of cells){if(left<=0)break;const cargo=new Array(7).fill(0);const q=this.take(n,cargo,left);if(q&&this.transferFrom(n,cargo)){left-=q;this.emit('pickup',n,{to:i});}else for(let t=0;t<7;t++)if(cargo[t])this.drop(n,t,cargo[t]);}}
 tool(){return {name:CFG.toolNames[this.mouse[0]],damage:CFG.mouse[0][1][this.mouse[0]-1]||1,rate:CFG.toolRates[this.mouse[0]],radius:CFG.toolRadius[this.mouse[0]]+this.mouse[1]*.65};}
 click(i,seek=false){if(this.phase!=='mining'||i<0||i>=this.N||this.mouseClock>0)return false;const t=this.tool();if(!this.front.has(i)){if(!seek||!t.radius)return false;let [x,y]=this.xy(i),best=-1,d=Infinity,r=Math.ceil(t.radius);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(!this.valid(x+dx,y+dy))continue;const n=this.idx(x+dx,y+dy),dist=dx*dx+dy*dy;if(dist<d&&dist<=t.radius*t.radius&&this.front.has(n)){best=n;d=dist;}}if(best<0)return false;i=best;}
 this.mouseClock=1/t.rate;this.emit('cursor',i,{rad:t.radius,color:'#fbe6a2'});if(t.radius)this.blast(i,t.damage,t.radius);else this.blast(i,t.damage);return true;}
 startRound(){if(this.phase!=="upgrade"||this.done)return false;this.phase="mining";this.round++;this.remaining=CFG.round.duration;this.roundStartMined=this.mined;this.roundStartEarned=this.earned;this.roundEarly=this.roundEarlyValue=this.roundBonus=0;this.mouseClock=this.logClock=this.magBudget=0;const [x,y]=this.xy(this.base);this.claim.clear();this.pickClaim.clear();this.workers.forEach((w,i)=>{this.release(w);w.cell=this.base;w.x=x+.5;w.y=y+.5;w.cool=w.wait=w.buff=0;w.swingAt=-100;w.launchAngle=2*Math.PI*i/this.workers.length;});this.emit("roundStart",this.base);return true;}
 startSweep(){if(this.phase!=="mining")return;this.phase="sweep";this.remaining=0;this.sweepLeft=CFG.round.sweepDuration;this.claim.clear();this.pickClaim.clear();const buckets=new Map(),size=CFG.round.sweepBuckets;
 const add=(cell,cargo)=>{const n=this.sum(cargo);if(!n)return;const [x,y]=this.xy(cell),key=Math.floor(x/size)+":"+Math.floor(y/size);let b=buckets.get(key);if(!b){b={cargo:Array(7).fill(0),from:cell,weight:0};buckets.set(key,b);}for(let j=0;j<7;j++){b.cargo[j]+=cargo[j];cargo[j]=0;}if(n>b.weight){b.weight=n;b.from=cell;}};
 for(const [cell,cargo] of this.drops)add(cell,cargo);this.drops.clear();
 for(const w of this.workers){add(w.cell,w.cargo);this.release(w);}
 for(const b of this.relays){add(b.cell,b.stock);b.budget=0;}
 for(const t of this.transit){const route=[t.from,...t.path],at=Math.min(route.length-1,Math.floor((route.length-1)*Math.min(1,t.time/t.duration)));add(route[at],t.cargo);}
 this.transit=[];for(const b of buckets.values()){const dur=Math.min(CFG.round.sweepDuration-.05,1.05+this.distance(b.from,this.base)/150);this.transit.push({cargo:b.cargo,from:b.from,to:0,path:[],duration:dur,time:0,sweep:true});}this.emit("roundSweep",this.base);}
 stepSweep(dt){this.sweepLeft=Math.max(0,this.sweepLeft-dt);for(const t of this.transit){t.time+=dt;if(t.time>=t.duration)this.deposit(this.baseDepot,t.cargo);}this.transit=this.transit.filter(t=>t.time<t.duration);for(const f of this.fx)f.t-=dt;this.fx=this.fx.filter(f=>f.t>0);if(this.sweepLeft>1e-7)return;for(const t of this.transit)this.deposit(this.baseDepot,t.cargo);this.transit=[];const [x,y]=this.xy(this.base);for(const w of this.workers){w.cell=this.base;w.x=x+.5;w.y=y+.5;w.swingAt=-100;}this.roundHistory.push({round:this.round,mined:this.mined-this.roundStartMined,income:this.earned-this.roundStartEarned,early:this.roundEarly,bonus:this.roundBonus});this.phase="upgrade";this.done=this.received===this.total;this.emit("roundEnd",this.base);}
 step(dt,pointer=-1,held=false){if(this.done||this.phase==="upgrade")return;if(this.phase==="sweep"){this.stepSweep(dt);return;}dt=Math.min(dt,this.remaining);this.remaining=Math.max(0,this.remaining-dt);this.time+=dt;this.mouseClock=Math.max(0,this.mouseClock-dt);if(held&&(this.mouse[3]||this.mouse[0]>=1))this.click(pointer,true);this.logClock+=dt;this.routeClock+=dt;
  for(const w of this.workers)this.updateWorker(w,dt);
  for(const t of this.transit){t.time+=dt;if(t.time>=t.duration){const b=this.depots().find(b=>b.id===t.to);if(b)this.deposit(b,t.cargo);for(let j=0;j<7;j++)if(t.cargo[j])this.drop(b?b.cell:t.from,j,t.cargo[j]);}}
  this.transit=this.transit.filter(t=>t.time<t.duration);
  if(this.logClock>=.25){const tick=this.logClock;this.logClock=0;if(pointer>=0){this.magBudget=(this.magBudget||0)+CFG.magnetRates[this.mouse[2]]*tick;const q=Math.floor(this.magBudget);if(q){this.magBudget-=q;this.collect(pointer,this.magnetRadius(),q);}}
   const nodes=this.depots();for(const b of nodes.filter(b=>b.id).sort((a,b)=>a.depth-b.depth)){const p=nodes.find(v=>v.id===b.parent);if(!p)continue;b.budget+=CFG.relay.rate[b.level-1]*tick;let q=Math.min(Math.floor(b.budget),this.sum(b.stock),this.available(p));b.budget-=Math.floor(b.budget);if(q){let cargo=new Array(7).fill(0);for(let j=0;j<7;j++){const n=Math.min(q,b.stock[j]);b.stock[j]-=n;cargo[j]+=n;q-=n;}this.transit.push({cargo,from:b.cell,to:p.id,path:b.path,duration:Math.max(.1,b.path.length/18),time:0});}}
  }
  for(const f of this.fx)f.t-=dt;this.fx=this.fx.filter(f=>f.t>0);if(this.remaining<=1e-7||this.mined===this.total)this.startSweep();
 }
 invariant(){let counts=0;for(const a of this.drops.values())counts+=this.sum(a);for(const w of this.workers)counts+=this.sum(w.cargo);for(const b of this.relays)counts+=this.sum(b.stock);for(const t of this.transit)counts+=this.sum(t.cargo);return this.mined===this.received+counts&&this.cash===this.earned-this.spent;}
}
if (typeof module !== 'undefined') module.exports={Mine,CFG};
