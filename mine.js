/* Independent implementation inspired by KeeperFX worker task patterns; no upstream code copied. */
const CFG = {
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
        "기지 증폭",
        900
      ],
      [
        "이중 기지",
        4500
      ],
      [
        "전술 네트워크",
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
  "jobUnlock": [
    null,
    [
      0,
      5
    ],
    [
      0,
      5
    ],
    [
      1,
      3
    ],
    [
      2,
      3
    ]
  ],
  "specialWorkers": [
    1,
    3,
    5
  ],
  "relics": [
    [
      "고대 곡괭이",
      "전체 직원 채굴 피해 +20%",
      15,
      0
    ],
    [
      "강철 곡괭이",
      "직원 작업속도 +15%",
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
      "직접 채굴 피해 +25%",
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
      "정밀 곡괭이",
      [
        [
          0,
          10
        ],
        [
          4,
          2
        ]
      ],
      "광부 20% 확률 추가 타격"
    ],
    [
      "합동 폭격",
      [
        [
          1,
          5
        ],
        [
          3,
          3
        ]
      ],
      "폭발 직업 추가 소형 폭발"
    ],
    [
      "관통 설계",
      [
        [
          2,
          5
        ],
        [
          4,
          2
        ]
      ],
      "드릴공 추가 굴착 1칸"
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
        ]
      ],
      "전체 작업속도 +30%"
    ]
  ],
  "round": {
    "duration": 60,
    "sweepDuration": 2.5,
    "startingMiners": 3,
    "sectorSpread": 0.7853981633974483,
    "launchLimit": 160,
    "sweepBuckets": 24,
    "mine": {
      "initialSide": 25,
      "clearing": 9,
      "goal": 100000
    },
    "clearBonus": 0.2
  },
  "support": {
    "types": [
      [
        "대장간",
        "#e2aa70",
        "damage",
        0.35
      ],
      [
        "발전기",
        "#7fd7a1",
        "period",
        0.35
      ],
      [
        "가속 기지",
        "#77bfe8",
        "speed",
        0.35
      ],
      [
        "탄약 기지",
        "#d3a0ee",
        "rad",
        0.3
      ]
    ],
    "radius": [
      6,
      8,
      8,
      10
    ],
    "strength": [
      1,
      1.4,
      1.4,
      1.8
    ],
    "slots": [
      1,
      1,
      2,
      2
    ],
    "buildTime": 1.2,
    "review": 2.5,
    "spacing": 5,
    "relocateRatio": 1.4
  },
  "expansion": [
    [
      "광산 확장",
      [
        33,
        43,
        55,
        71,
        91,
        115,
        145,
        181
      ],
      [
        300,
        900,
        2200,
        5000,
        11000,
        22000,
        45000,
        90000
      ]
    ]
  ],
  "art": [
    [
      "꽃",
      0,
      [
        "...Y...",
        "..YPY..",
        ".YPPPY.",
        "..YPY..",
        "...G...",
        "..GGG..",
        "...G..."
      ]
    ],
    [
      "버섯",
      0,
      [
        "..RRR..",
        ".RRWRR.",
        "RRRRRWR",
        "RRRRRRR",
        "..WWW..",
        "..WBW..",
        ".WWWWW."
      ]
    ],
    [
      "동전",
      0,
      [
        "..YYY..",
        ".YOOOY.",
        "YOYYYOY",
        "YOYOOOY",
        "YOOYYOY",
        ".YOOOY.",
        "..YYY.."
      ]
    ],
    [
      "고양이",
      0,
      [
        "B.....B",
        "BB...BB",
        "BBBBBBB",
        "BWBWBWB",
        "BWKWBWB",
        "BBRKRBB",
        ".BBBBB."
      ]
    ],
    [
      "슬라임",
      1,
      [
        "...G...",
        "..GGG..",
        ".GGGGG.",
        "GGWGGGG",
        "GGKGGKG",
        "GGGPGGG",
        ".GGGGG."
      ]
    ],
    [
      "해골",
      1,
      [
        ".WWWWW.",
        "WWWWWWW",
        "WKKWKKW",
        "WKKWKKW",
        "WWKWKWW",
        ".WWWWW.",
        "..W.W.."
      ]
    ],
    [
      "보물상자",
      2,
      [
        ".OOOOO.",
        "OYYYYYO",
        "OBBBBOO",
        "YYYYYYY",
        "OBBYBBO",
        "OBBOBBO",
        ".OOOOO."
      ]
    ],
    [
      "왕관",
      2,
      [
        "Y..Y..Y",
        "YY.Y.YY",
        "YRYRYRY",
        "YYYYYYY",
        ".YBBBY.",
        ".YYYYY.",
        ".OOOOO."
      ]
    ],
    [
      "화석",
      3,
      [
        "..WWW..",
        ".WKKWW.",
        "WW..WW.",
        "..W.W..",
        ".WWWW..",
        "W.W.WW.",
        "WW...WW"
      ]
    ],
    [
      "고대 기계",
      4,
      [
        "..CCC..",
        ".CBKBC.",
        "CCWKWCC",
        "CBKYKBC",
        "CCKKKCC",
        ".CBKBC.",
        "..CCC.."
      ]
    ],
    [
      "마법진",
      5,
      [
        "..PPP..",
        ".P.C.P.",
        "P.CCC.P",
        "PCYCYCP",
        "P.CCC.P",
        ".P.C.P.",
        "..PPP.."
      ]
    ],
    [
      "고대 용",
      6,
      [
        "P...P..",
        "PP.PPP.",
        "PPPPKPP",
        "PPPGPPP",
        ".PPPP..",
        "..P.PP.",
        "PPP...."
      ]
    ]
  ],
  "artPalette": {
    "Y": "#ebc65c",
    "P": "#a77ecb",
    "G": "#65a76f",
    "R": "#d76e67",
    "W": "#e8ddbe",
    "B": "#856044",
    "K": "#3a323c",
    "O": "#b47c3f",
    "C": "#69b7c4"
  }
};
class Mine {
 constructor(seed=20261128){
 this.seed=seed>>>0;this.workers=[];this.jobCounts=Array(CFG.jobs.length).fill(0);this.relics=Array(6).fill(false);this.synergies=Array(CFG.synergies.length).fill(false);this.visual=[];this.cash=0;this.spent=0;this.earned=0;this.mined=0;this.received=0;this.time=0;this.nextId=1;this.expansion=[0];this.common=CFG.common.map(()=>0);this.special=CFG.jobs.map(()=>0);this.mouse=CFG.mouse.map(()=>0);this.version=0;this.total=CFG.round.mine.goal;this.done=false;this.phase="upgrade";this.round=0;this.remaining=CFG.round.duration;this.sweepLeft=0;this.roundHistory=[];this.roundStartMined=0;this.roundStartEarned=0;this.roundCleared=false;this.gallery=CFG.art.map(()=>false);
 this.generateMine(1);for(let i=0;i<CFG.round.startingMiners;i++)this.spawn(0);
 }
 minePlan(round=this.round+1,level=this.expansion[0]){const c=CFG.round.mine,s=CFG.expansion[0][1][level-1]||c.initialSide,a=s===CFG.expansion[0][1].at(-1)?s:s+2,w=round%2?a:s,h=round%2?s:a;return {w,h,total:w*h-c.clearing*c.clearing};}
 generateMine(round){const plan=this.minePlan(round);this.W=plan.w;this.H=plan.h;this.N=this.W*this.H;this.roundTotal=plan.total;this.hp=new Float32Array(this.N);this.ore=new Uint8Array(this.N);this.front=new Set;this.drops=new Map;this.claim=new Map;this.supportBases=[];this.supportClaims=new Map;this.transit=[];this.fx=[];this.relicAt=new Map;this.dirty=new Set;this.mapDirty=true;this.stamp=new Uint32Array(this.N);this.prev=new Int32Array(this.N);this.dist=new Int32Array(this.N);this.queue=new Int32Array(this.N);this.searchId=0;this.mouseClock=0;
 const bx=(this.W-1)/2,by=(this.H-1)/2,half=(CFG.round.mine.clearing-1)/2;this.base=this.idx(bx,by);this.baseDepot={id:0,cell:this.base};const phase=this.rand()*6.283,phase2=this.rand()*6.283,rich=Math.min(.72,this.expansion[0]*.07);
 for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){if(Math.abs(x-bx)<=half&&Math.abs(y-by)<=half)continue;const i=this.idx(x,y),depth=Math.min(1,Math.hypot((x-bx)/bx,(y-by)/by)),vein=(Math.sin(x*.29+y*.18+phase)+Math.cos(y*.24-x*.13+phase2))*.11;let score=this.rand()*.60+depth*.18+vein+rich*.38;let t=score>.96?6:score>.82?5:score>.67?3:score>.51?2:score>.34?1:0;if(this.rand()<.025+Math.min(.035,round*.002))t=4;this.ore[i]=t;this.hp[i]=CFG.ores[t][1];}
 const id=this.relics.findIndex(v=>!v);if(id>=0){const angle=phase+round*2.39996,dist=Math.min(bx-2,by-2,7+id*2),tx=bx+Math.cos(angle)*dist,ty=by+Math.sin(angle)*dist;let best=-1,d=Infinity;for(let i=0;i<this.N;i++){if(!this.hp[i]||this.ore[i]===4)continue;const [x,y]=this.xy(i),v=Math.hypot(x-tx,y-ty);if(v<d){best=i;d=v;}}if(best>=0)this.relicAt.set(best,id);}
 for(let i=0;i<this.N;i++)if(this.hp[i]&&this.neighbors(i).some(n=>!this.hp[n]))this.front.add(i);this.version++;this.placeArt(round);
 }

 placeArt(round){this.artPixels=new Map();const eligible=CFG.art.map((v,i)=>i).filter(i=>CFG.art[i][1]<=this.expansion[0]),unseen=eligible.filter(i=>!this.gallery[i]),pool=unseen.length?unseen:eligible;const id=pool[Math.floor(this.rand()*pool.length)],rows=CFG.art[id][2],size=rows.length,scale=Math.min(4,1+Math.floor(this.expansion[0]/2)),side=size*scale;let best=null;const [bx,by]=this.xy(this.base),half=(CFG.round.mine.clearing-1)/2,angle=this.rand()*Math.PI*2;
 for(let y=0;y<=this.H-side;y++)for(let x=0;x<=this.W-side;x++){if(x<=bx+half&&x+side-1>=bx-half&&y<=by+half&&y+side-1>=by-half)continue;const cx=x+(side-1)/2,cy=y+(side-1)/2,score=Math.hypot(cx-bx,cy-by)+3*(1-Math.cos(Math.atan2(cy-by,cx-bx)-angle));if(!best||score<best.score)best={x,y,score};}
 if(!best){this.art=null;return;}let left=0;rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(p===".")return;for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){const i=this.idx(best.x+x*scale+dx,best.y+y*scale+dy);this.artPixels.set(i,p);left++;}}));this.art={id,x:best.x,y:best.y,scale,left,total:left,complete:false};}
 revealArt(i){if(!this.art||this.art.complete||!this.artPixels.has(i))return;this.art.left--;if(this.art.left>0)return;this.art.complete=true;const id=this.art.id,fresh=!this.gallery[id];this.gallery[id]=true;this.emit("art",i,{name:CFG.art[id][0],fresh});}
 snapshot(){const skip=new Set(["stamp","prev","dist","queue","searchId","front","dirty","visual","fx","blastQueue","mapDirty"]);const state={};for(const [k,v] of Object.entries(this)){if(skip.has(k))continue;state[k]=v instanceof Map?{map:[...v]}:ArrayBuffer.isView(v)?Array.from(v):v;}return {schema:1,state};}
 static restore(data){if(data?.schema!==1||!data.state)throw Error("save version");const s=data.state,g=Object.create(Mine.prototype),integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;for(const k of ["W","H"])if(!integer(s[k],9,181))throw Error("size");const n=s.W*s.H;if(s.N!==n||!Array.isArray(s.hp)||s.hp.length!==n||!Array.isArray(s.ore)||s.ore.length!==n||s.hp.some(v=>!Number.isFinite(v)||v<0||v>20)||s.ore.some(v=>!integer(v,0,6)))throw Error("terrain");if(!["mining","sweep","upgrade"].includes(s.phase)||!Array.isArray(s.workers)||s.workers.length>100||!Array.isArray(s.roundHistory)||!Array.isArray(s.gallery)||s.gallery.length!==CFG.art.length)throw Error("state");for(const k of ["cash","earned","spent","mined","received","round","roundTotal","roundStartMined","roundStartEarned","seed","nextId"])if(!integer(s[k],0,Number.MAX_SAFE_INTEGER))throw Error("counter");for(const [k,max] of [["remaining",CFG.round.duration],["sweepLeft",CFG.round.sweepDuration],["time",1e12]])if(!Number.isFinite(s[k])||s[k]<0||s[k]>max)throw Error("timer");for(const [k,limits] of [["expansion",[CFG.expansion[0][2].length]],["common",CFG.common.map(x=>x[2].length)],["special",CFG.special.map(x=>x.length)],["mouse",CFG.mouse.map(x=>x[2].length)],["jobCounts",CFG.jobs.map(()=>20)]])if(!Array.isArray(s[k])||s[k].length!==limits.length||s[k].some((v,i)=>!integer(v,0,limits[i])))throw Error("levels");const maps=["drops","claim","supportClaims","relicAt","artPixels"];for(const k of maps)if(!Array.isArray(s[k]?.map))throw Error("map");for(const k of Object.keys(s)){if(k==="__proto__"||k==="constructor"||k==="prototype")continue;g[k]=maps.includes(k)?new Map(s[k].map):s[k];}g.hp=Float32Array.from(s.hp);g.ore=Uint8Array.from(s.ore);g.front=new Set();g.dirty=new Set();g.stamp=new Uint32Array(n);g.prev=new Int32Array(n);g.dist=new Int32Array(n);g.queue=new Int32Array(n);g.searchId=0;g.visual=[];g.fx=[];g.mapDirty=true;for(let i=0;i<n;i++)if(g.hp[i]&&g.neighbors(i).some(j=>!g.hp[j]))g.front.add(i);if(!Array.isArray(g.transit)||!Array.isArray(g.supportBases)||!g.invariant()||g.workers.some(w=>!integer(w.job,0,CFG.jobs.length-1)||!integer(w.cell,0,n-1)||!Array.isArray(w.path)||w.path.some(i=>!integer(i,0,n-1))))throw Error("invalid progress");return g;}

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
 spawn(j){this.jobCounts[j]++;this.updateSynergies();const [x,y]=this.xy(this.base);this.workers.push({id:this.nextId++,job:j,cell:this.base,x:x+.5,y:y+.5,state:"idle",path:[],target:-1,cool:0,wait:0,mined:0,attacks:0,name:"",boost:0});}
 upgradeReason(group,i){const l=this[group][i];if(group==="special"){const n=CFG.specialWorkers[l];if(n&&this.jobCounts[i]<n)return CFG.jobs[i][0]+" "+n+"명 고용 ("+this.jobCounts[i]+"/"+n+")";}if(group==="mouse"&&i===0&&l>=1){if(this.common[0]<l)return "공통 채굴력 "+l+"단계 필요";if(l>=2&&this.mouse[1]<l-1)return "충격 범위 "+(l-1)+"단계 필요";}return "";}
 upgrade(group,i){if(this.phase!=="upgrade"||this.done)return false;const arr=this[group],table=group==="special"?CFG.special:CFG[group];const l=arr[i],cost=group==="special"?table[i][l]?.[1]:table[i][2][l];if(cost===undefined||this.upgradeReason(group,i)||!this.pay(cost))return false;arr[i]++;return true;}

 discover(i){const id=this.relicAt.get(i);if(id===undefined||this.relics[id])return;this.relics[id]=true;this.emit("relic",i,{name:CFG.relics[id][0],desc:CFG.relics[id][1]});}

 emit(type,cell,extra={}){if(this.visual.length<400)this.visual.push({type,cell,...extra});}
 drainVisual(){const a=this.visual;this.visual=[];return a;}
 bonus(i){return CFG.common[i][1][this.common[i]-1]||0;}
 
 supportConfig(){const l=this.special[4];return {radius:CFG.support.radius[l],strength:CFG.support.strength[l],slots:CFG.support.slots[l]};}
 aura(cell){const out={damage:0,period:0,speed:0,rad:0},s=this.supportConfig();for(const b of this.supportBases){if(this.distance(cell,b.cell)>s.radius)continue;const t=CFG.support.types[b.type];out[t[2]]=Math.max(out[t[2]],t[3]*s.strength);}return out;}
 stats(w){const a=CFG.jobs[w.job],l=this.special[w.job],u=this.aura(w.cell);let damage=a[1],period=a[2],speed=a[3],rad=a[5],jD=0;if(w.job===0&&l>=1)jD=.25;if(w.job===1){if(l>=1)rad=2;if(l>=2)period=3;}if(w.job===2){if(l>=1)damage=1.5;if(l>=2)period=.2;}if(w.job===3){if(l>=1)rad=3;if(l===3){rad=4;damage=4;}}
 return {damage:damage*(1+this.bonus(0)+jD+(this.relics[0]?.2:0)+u.damage),period:period/(1+this.bonus(1)+(this.relics[1]?.15:0)+(this.relics[4]?.15:0)+(this.synergies[3]?.3:0)+u.period),speed:speed*(1+this.bonus(2)+(this.relics[5]?.2:0)+u.speed),rad:rad*(1+((w.job===1||w.job===3)&&this.relics[2]?.3:0)+u.rad)};}
 // Engineers evaluate candidate positions near active mining crews; strongest uncovered demand wins.
 supportScore(cell,type,ignore=null){const s=this.supportConfig();let score=0;for(const w of this.workers){if(w.job===4||this.distance(w.cell,cell)>s.radius||type===3&&w.job!==1&&w.job!==3)continue;if(this.supportBases.some(b=>b!==ignore&&b.type===type&&this.distance(w.cell,b.cell)<=s.radius)||this.workers.some(e=>e.job===4&&e.state==="build"&&e.buildType===type&&this.distance(w.cell,e.target)<=s.radius))continue;score+=w.state==="mine"?1.5:1;}return score;}
 assignEngineer(w){const s=this.supportConfig(),owned=this.supportBases.filter(b=>b.owner===w.id),candidates=new Set();for(const u of this.workers){if(u.job===4)continue;for(const cell of [u.cell,...this.neighbors(u.cell)])if(!this.hp[cell]&&this.distance(cell,this.base)>=2)candidates.add(cell);}
 let best=null;const old=owned.length>=s.slots?owned.reduce((a,b)=>this.supportScore(a.cell,a.type,a)<=this.supportScore(b.cell,b.type,b)?a:b):null;
 for(const cell of candidates){if([...this.supportClaims.keys()].some(c=>this.distance(c,cell)<CFG.support.spacing)||this.supportBases.some(b=>b!==old&&this.distance(b.cell,cell)<CFG.support.spacing))continue;for(let type=0;type<CFG.support.types.length;type++){const score=this.supportScore(cell,type,old);if(score<=0||old&&score<=Math.max(.5,this.supportScore(old.cell,old.type,old)*CFG.support.relocateRatio))continue;const rank=score*(type===3?1.15:type===1?1.02:1)-.025*this.distance(cell,w.cell);if(!best||rank>best.rank)best={cell,type,rank};}}
 if(best){const r=this.path(w.cell,best.cell);if(r){w.state="build";w.target=best.cell;w.path=r.path;w.buildType=best.type;w.replaceBase=old?.id??null;w.buildLeft=CFG.support.buildTime;this.supportClaims.set(best.cell,w.id);return;}}
 w.wait=CFG.support.review;}
 updateEngineer(w,dt,s){if(w.state==="idle"){this.assignEngineer(w);return;}if(w.state!=="build"){this.release(w);return;}if(w.path.length){this.move(w,dt,s.speed);return;}w.buildLeft-=dt;if(w.buildLeft>0)return;const cell=w.target,type=w.buildType;if(!this.hp[cell]){if(w.replaceBase!==null)this.supportBases=this.supportBases.filter(b=>b.id!==w.replaceBase);this.supportBases.push({id:this.nextId++,cell,type,owner:w.id});this.emit("support",cell,{color:CFG.support.types[type][1],rad:this.supportConfig().radius});}this.release(w);w.wait=CFG.support.review;}

 // Search on walkable cells only. Goal can return a job payload. Reusable BFS buffers.
 search(start,goal,limit=Infinity){if(this.hp[start])return null;const id=++this.searchId;let h=0,t=0;this.queue[t++]=start;this.stamp[start]=id;this.prev[start]=-1;this.dist[start]=0;while(h<t){const i=this.queue[h++],d=this.dist[i];const hit=goal(i,d);if(hit!==undefined&&hit!==null&&hit!==false){const path=[];let k=i;while(k!==start){path.push(k);k=this.prev[k];}path.reverse();return {cell:i,path,hit,d};}if(d>=limit)continue;for(const n of this.neighbors(i)){if(this.hp[n]||this.stamp[n]===id)continue;this.stamp[n]=id;this.prev[n]=i;this.dist[n]=d+1;this.queue[t++]=n;}}return null;}
 path(a,b,limit=Infinity){return this.search(a,i=>i===b?true:null,limit);}
 release(w){if(this.claim.get(w.target)===w.id)this.claim.delete(w.target);if(this.supportClaims.get(w.target)===w.id)this.supportClaims.delete(w.target);w.target=-1;w.path=[];w.state="idle";}
 drop(i,t,n=1){let a=this.drops.get(i);if(!a){a=new Array(7).fill(0);this.drops.set(i,a);}a[t]+=n;}
 hit(i,damage){if(!this.hp[i]||this.mined>=this.total)return;this.hp[i]=Math.max(.001,this.hp[i]-damage);this.dirty.add(i);if(this.front.has(i))this.emit('hit',i,{color:CFG.ores[this.ore[i]][4],damage});if(this.hp[i]>.00101)return;if(!this.neighbors(i).some(n=>!this.hp[n]))return;this.hp[i]=0;this.discover(i);this.revealArt(i);this.emit('break',i,{color:CFG.ores[this.ore[i]][4]});this.mined++;this.version++;this.drop(i,this.ore[i]);this.refresh(i);for(const n of this.neighbors(i))this.refresh(n);this.fx.push({cell:i,t:.35,color:CFG.ores[this.ore[i]][4],rad:.5});if(this.ore[i]===4)this.blastQueue.push([i,3,2]);}
 blast(i,d,r=0){this.blastQueue=[];this.area(i,d,r);while(this.blastQueue.length){const [a,b,c]=this.blastQueue.pop();this.area(a,b,c);} }
 area(i,d,r){let [x,y]=this.xy(i);const a=[];for(let dy=-Math.ceil(r);dy<=Math.ceil(r);dy++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){if(dx*dx+dy*dy<=r*r&&this.valid(x+dx,y+dy))a.push([this.idx(x+dx,y+dy),dx*dx+dy*dy]);}a.sort((a,b)=>a[1]-b[1]);for(const [n] of a)this.hit(n,d);if(r>0){this.fx.push({cell:i,t:.42,color:"#f4ad63",rad:r});this.emit("blast",i,{rad:r,color:"#f4ad63"});}}
 deposit(cargo){let n=0;for(let t=0;t<7;t++){const q=cargo[t];if(!q)continue;cargo[t]=0;n+=q;const v=q*CFG.ores[t][2];this.cash+=v;this.earned+=v;this.received+=q;this.emit("cash",this.base,{value:v});}return n;}
 assign(w){const mine=i=>{for(const n of this.neighbors(i))if(this.front.has(n)&&!this.claim.has(n))return {target:n};return null;};let r=null;if(w.launchAngle!==undefined){const angle=w.launchAngle;delete w.launchAngle;r=this.search(w.cell,i=>{for(const n of this.neighbors(i)){if(!this.front.has(n)||this.claim.has(n))continue;const [x,y]=this.xy(n),[bx,by]=this.xy(this.base);if(Math.cos(Math.atan2(y-by,x-bx)-angle)>=Math.cos(CFG.round.sectorSpread))return {target:n};}return null;},CFG.round.launchLimit);}
 if(!r&&this.front.size)r=this.search(w.cell,mine);if(!r){w.wait=.25;return;}w.state="mine";w.target=r.hit.target;w.path=r.path;this.claim.set(w.target,w.id);if(w.job===1){const route=[w.cell,...w.path];for(let k=0;k<route.length;k++)if(this.distance(route[k],w.target)<=12&&this.lineClear(route[k],w.target)){w.path=route.slice(1,k+1);break;}}}

 lineClear(a,b){let [x,y]=this.xy(a),[tx,ty]=this.xy(b);let dx=Math.abs(tx-x),dy=Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1,err=dx-dy;while(x!==tx||y!==ty){let e=2*err;if(e>-dy){err-=dy;x+=sx;}if(e<dx){err+=dx;y+=sy;}if(x===tx&&y===ty)return true;if(this.hp[this.idx(x,y)])return false;}return true;}
 move(w,dt,speed){let budget=dt*speed;while(w.path.length&&budget>0){const cell=w.path[0], [x,y]=this.xy(cell),dx=x+.5-w.x,dy=y+.5-w.y,d=Math.hypot(dx,dy);if(d<=budget){w.x=x+.5;w.y=y+.5;w.cell=cell;w.path.shift();budget-=d;}else{w.x+=dx/d*budget;w.y+=dy/d*budget;budget=0;}}}
 updateWorker(w,dt){w.cool=Math.max(0,w.cool-dt);if(w.wait>0){w.wait-=dt;return;}const s=this.stats(w);if(w.job===4){this.updateEngineer(w,dt,s);return;}
 if(w.state==="mine"&&(!this.hp[w.target]||!this.front.has(w.target))){if(w.path.length){this.move(w,dt,s.speed);if(w.path.length)return;}this.release(w);}
 if(w.state==="idle"){this.assign(w);return;}if(w.path.length){this.move(w,dt,s.speed);return;}
  if(w.state==="mine"&&w.cool<=0){const i=w.target,l=this.special[w.job],old=this.mined;w.attacks++;w.swingAt=this.time;w.swingTarget=i;this.blast(i,s.damage,s.rad);if(w.job===0&&((l>=2&&w.attacks%3===0)||(this.synergies[0]&&this.rand()<.2)))this.blast(i,s.damage);if(w.job===0&&l===3)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5);if(w.job===1&&l===3)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5,s.rad);if(w.job===2&&(l===3||this.synergies[2])){const [x,y]=this.xy(i),[a,b]=this.xy(w.cell),dx=Math.sign(x-a),dy=Math.sign(y-b);for(let k=1;k<=(l===3?1:0)+(this.synergies[2]?1:0);k++){const xx=x+dx*k,yy=y+dy*k;if(this.valid(xx,yy))this.blast(this.idx(xx,yy),s.damage*.5);}}if((w.job===1||w.job===3)&&this.synergies[1]){const n=this.neighbors(i).find(n=>this.front.has(n));if(n!==undefined)this.blast(n,s.damage*.5,1);}if(w.job===3&&l>=2)for(const n of this.neighbors(i).filter(n=>this.front.has(n)).slice(0,2))this.blast(n,s.damage*.5,1.5);
   w.mined+=this.mined-old;w.cool=s.period;if(w.job===1)this.fx.push({cell:i,from:w.cell,t:.25,color:"#ffd191",rad:0});if(!this.hp[i])this.release(w);
  }
 }
 tool(){return {name:CFG.toolNames[this.mouse[0]],damage:(CFG.mouse[0][1][this.mouse[0]-1]||1)*(this.relics[3]?1.25:1),rate:CFG.toolRates[this.mouse[0]],radius:CFG.toolRadius[this.mouse[0]]+this.mouse[1]*.65};}
 click(i,seek=false){if(this.phase!=='mining'||i<0||i>=this.N||this.mouseClock>0)return false;const t=this.tool();if(!this.front.has(i)){if(!seek||!t.radius)return false;let [x,y]=this.xy(i),best=-1,d=Infinity,r=Math.ceil(t.radius);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(!this.valid(x+dx,y+dy))continue;const n=this.idx(x+dx,y+dy),dist=dx*dx+dy*dy;if(dist<d&&dist<=t.radius*t.radius&&this.front.has(n)){best=n;d=dist;}}if(best<0)return false;i=best;}
 this.mouseClock=1/t.rate;this.emit('cursor',i,{rad:t.radius,color:'#fbe6a2'});if(t.radius)this.blast(i,t.damage,t.radius);else this.blast(i,t.damage);return true;}
 startRound(){if(this.phase!=="upgrade"||this.done)return false;this.round++;this.generateMine(this.round);this.phase="mining";this.remaining=CFG.round.duration;this.roundStartMined=this.mined;this.roundStartEarned=this.earned;this.roundCleared=false;this.mouseClock=0;const [x,y]=this.xy(this.base);this.claim.clear();this.supportClaims.clear();this.workers.forEach((w,i)=>{this.release(w);w.cell=this.base;w.x=x+.5;w.y=y+.5;w.cool=w.wait=0;w.swingAt=-100;w.launchAngle=2*Math.PI*i/this.workers.length;});this.emit("roundStart",this.base);return true;}
 startSweep(){if(this.phase!=="mining")return;this.roundCleared=this.mined-this.roundStartMined===this.roundTotal;this.phase="sweep";this.remainingAtSweep=this.remaining;this.remaining=0;this.sweepLeft=CFG.round.sweepDuration;this.claim.clear();this.supportClaims.clear();const buckets=new Map(),size=CFG.round.sweepBuckets;
 const add=(cell,cargo)=>{const n=this.sum(cargo);if(!n)return;const [x,y]=this.xy(cell),key=Math.floor(x/size)+":"+Math.floor(y/size);let b=buckets.get(key);if(!b){b={cargo:Array(7).fill(0),from:cell,weight:0};buckets.set(key,b);}for(let j=0;j<7;j++){b.cargo[j]+=cargo[j];cargo[j]=0;}if(n>b.weight){b.weight=n;b.from=cell;}};
 for(const [cell,cargo] of this.drops)add(cell,cargo);this.drops.clear();
 for(const w of this.workers)this.release(w);
 for(const t of this.transit){const route=[t.from,...t.path],at=Math.min(route.length-1,Math.floor((route.length-1)*Math.min(1,t.time/t.duration)));add(route[at],t.cargo);}
 this.transit=[];for(const b of buckets.values()){const dur=Math.min(CFG.round.sweepDuration-.05,1.05+this.distance(b.from,this.base)/150);this.transit.push({cargo:b.cargo,from:b.from,to:0,path:[],duration:dur,time:0,sweep:true});}this.emit("roundSweep",this.base);}
 stepSweep(dt){this.sweepLeft=Math.max(0,this.sweepLeft-dt);for(const t of this.transit){t.time+=dt;if(t.time>=t.duration)this.deposit(t.cargo);}this.transit=this.transit.filter(t=>t.time<t.duration);for(const f of this.fx)f.t-=dt;this.fx=this.fx.filter(f=>f.t>0);if(this.sweepLeft>1e-7)return;for(const t of this.transit)this.deposit(t.cargo);this.transit=[];const [x,y]=this.xy(this.base);for(const w of this.workers){w.cell=this.base;w.x=x+.5;w.y=y+.5;w.swingAt=-100;}const baseIncome=this.earned-this.roundStartEarned,bonus=this.roundCleared?Math.floor(baseIncome*CFG.round.clearBonus+1e-9):0;if(bonus){this.cash+=bonus;this.earned+=bonus;this.emit("cash",this.base,{value:bonus});}this.roundHistory.push({round:this.round,level:this.expansion[0],mapTotal:this.roundTotal,w:this.W,h:this.H,seconds:CFG.round.duration-this.remainingAtSweep,mined:this.mined-this.roundStartMined,baseIncome,bonus,cleared:this.roundCleared,income:baseIncome+bonus});this.supportBases=[];this.phase="upgrade";this.done=this.received>=this.total;this.emit("roundEnd",this.base);}
 step(dt,pointer=-1,held=false){if(this.done||this.phase==="upgrade")return;if(this.phase==="sweep"){this.stepSweep(dt);return;}dt=Math.min(dt,this.remaining);this.remaining=Math.max(0,this.remaining-dt);this.time+=dt;this.mouseClock=Math.max(0,this.mouseClock-dt);if(held&&(this.mouse[2]||this.mouse[0]>=1))this.click(pointer,true);
  for(const w of this.workers)this.updateWorker(w,dt);
  for(const t of this.transit){t.time+=dt;if(t.time>=t.duration)this.deposit(t.cargo);}
  this.transit=this.transit.filter(t=>t.time<t.duration);
  for(const f of this.fx)f.t-=dt;this.fx=this.fx.filter(f=>f.t>0);if(this.remaining<=1e-7||this.mined>=this.total||this.mined-this.roundStartMined>=this.roundTotal)this.startSweep();
 }
 invariant(){let counts=0;for(const a of this.drops.values())counts+=this.sum(a);for(const t of this.transit)counts+=this.sum(t.cargo);return this.mined===this.received+counts&&this.cash===this.earned-this.spent;}
}
if (typeof module !== 'undefined') module.exports={Mine,CFG};
