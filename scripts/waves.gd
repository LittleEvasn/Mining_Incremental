extends RefCounted
## Port of the 15-minute wave schedule and horde rules in
## pedrobarretto/pokemon-survivors/src/data/waves.ts (MIT).
## Species names and artwork are ORIGINAL NEUTRAL PLACEHOLDERS.

const RUN_LENGTH := 900.0
const STAGES := [
    {"until":60.0, "rate":1.4, "cap":40, "cast":[1,1,1], "fresh":3},
    {"until":120.0, "rate":2.2, "cap":70, "cast":[1,1,1,2], "fresh":2},
    {"until":180.0, "rate":3.0, "cap":100, "cast":[1,2,2,2], "fresh":2},
    {"until":300.0, "rate":3.6, "cap":130, "cast":[1,2,2,2,3], "fresh":2},
    {"until":420.0, "rate":4.2, "cap":160, "cast":[2,3,3,3,3], "fresh":3},
    {"until":600.0, "rate":5.0, "cap":200, "cast":[3,3,4,4], "fresh":2},
    {"until":780.0, "rate":7.0, "cap":250, "cast":[3,4,4,4,5], "fresh":2},
    {"until":INF, "rate":9.0, "cap":300, "cast":[4,4,5,5], "fresh":2}
]
const EVENTS := [
    {"at":75.0, "kind":"swarm", "tier":1, "count":16},
    {"at":150.0, "kind":"boss", "boss":1},
    {"at":165.0, "kind":"swarm", "tier":1, "count":24},
    {"at":240.0, "kind":"ring", "tier":2, "count":28},
    {"at":270.0, "kind":"ring", "tier":2, "count":10},
    {"at":300.0, "kind":"boss", "boss":2},
    {"at":390.0, "kind":"swarm", "tier":1, "count":36},
    {"at":420.0, "kind":"boss", "boss":3},
    {"at":480.0, "kind":"ring", "tier":3, "count":30},
    {"at":540.0, "kind":"swarm", "tier":1, "count":40},
    {"at":570.0, "kind":"boss", "boss":4},
    {"at":660.0, "kind":"ring", "tier":3, "count":40},
    {"at":720.0, "kind":"boss", "boss":5},
    {"at":810.0, "kind":"swarm", "tier":1, "count":60},
    {"at":900.0, "kind":"boss", "boss":6}
]
const ELITE := {"fill":0.9, "share":0.3, "hp":1.6, "xp":1.6, "damage":1.25, "size":1.15}
const RUNNER := {"from":1, "weight":2, "speed":1.6, "max_speed":62.0, "hp":0.7, "lead":1.0}
const BOSS_FIGHT := {"rate":0.3, "max":1.0, "duration":60.0}
const FINALE := {"rate":0.2, "max":0.25, "push":1100.0}

## Stand-in sprites/stats. These ARE NOT original Pokemon species or stats.
const SPECIES := {
    "mote":{"tier":1,"hp":20.0,"speed":31.0,"damage":6.0,"xp":1.0,"radius":9.0,"color":Color("#a7d9a7")},
    "paper":{"tier":1,"hp":25.0,"speed":37.0,"damage":7.0,"xp":1.0,"radius":10.0,"color":Color("#ebd8ae")},
    "sprite":{"tier":1,"hp":17.0,"speed":43.0,"damage":5.0,"xp":1.0,"radius":8.0,"color":Color("#d7bded")},
    "quill":{"tier":1,"hp":18.0,"speed":48.0,"damage":5.0,"xp":1.0,"radius":8.0,"color":Color("#a3c7ed")},
    "scroll":{"tier":2,"hp":38.0,"speed":32.0,"damage":10.0,"xp":2.0,"radius":12.0,"color":Color("#c5d7e4")},
    "broom":{"tier":2,"hp":32.0,"speed":46.0,"damage":9.0,"xp":2.0,"radius":11.0,"color":Color("#cfb3a0")},
    "lantern":{"tier":2,"hp":30.0,"speed":29.0,"damage":10.0,"xp":2.0,"radius":11.0,"color":Color("#ffca79")},
    "shard":{"tier":2,"hp":33.0,"speed":40.0,"damage":9.0,"xp":2.0,"radius":10.0,"color":Color("#8dd3d8")},
    "armor":{"tier":3,"hp":65.0,"speed":26.0,"damage":14.0,"xp":3.0,"radius":16.0,"color":Color("#a7a4bc")},
    "candle":{"tier":3,"hp":47.0,"speed":42.0,"damage":11.0,"xp":3.0,"radius":11.0,"color":Color("#f3a68b")},
    "ink":{"tier":3,"hp":55.0,"speed":35.0,"damage":12.0,"xp":3.0,"radius":13.0,"color":Color("#9aa0cd")},
    "ward":{"tier":3,"hp":53.0,"speed":32.0,"damage":13.0,"xp":3.0,"radius":13.0,"color":Color("#b7d69c")},
    "golem":{"tier":4,"hp":115.0,"speed":24.0,"damage":20.0,"xp":4.0,"radius":19.0,"color":Color("#a2a4b0")},
    "mirror":{"tier":4,"hp":90.0,"speed":37.0,"damage":17.0,"xp":4.0,"radius":15.0,"color":Color("#a2cced")},
    "wisp":{"tier":4,"hp":78.0,"speed":50.0,"damage":16.0,"xp":4.0,"radius":12.0,"color":Color("#f0a5db")},
    "book":{"tier":4,"hp":105.0,"speed":33.0,"damage":18.0,"xp":4.0,"radius":17.0,"color":Color("#e0be8f")},
    "clock":{"tier":5,"hp":180.0,"speed":28.0,"damage":26.0,"xp":6.0,"radius":22.0,"color":Color("#b2bfd9")},
    "guardian":{"tier":5,"hp":160.0,"speed":39.0,"damage":25.0,"xp":6.0,"radius":20.0,"color":Color("#efaba9")},
    "colossus":{"tier":5,"hp":210.0,"speed":23.0,"damage":29.0,"xp":6.0,"radius":25.0,"color":Color("#b7a7e4")}
}
const BOSSES := {
    1:{"title":"The Stone Sentinel", "hp":1100.0, "speed":36.0,"damage":18.0,"radius":37.0,"xp":50.0,"mass":20.0,"color":Color("#f2c49d")},
    2:{"title":"The Sleeping Giant", "hp":2800.0, "speed":30.0,"damage":24.0,"radius":43.0,"xp":90.0,"mass":30.0,"color":Color("#c7b5ee")},
    3:{"title":"The Stormkeeper", "hp":5200.0, "speed":46.0,"damage":26.0,"radius":43.0,"xp":150.0,"mass":30.0,"color":Color("#afcdf2")},
    4:{"title":"The Wild Flame", "hp":8000.0, "speed":50.0,"damage":30.0,"radius":46.0,"xp":200.0,"mass":30.0,"color":Color("#f4b091")},
    5:{"title":"The Iron Oracle", "hp":11500.0, "speed":54.0,"damage":34.0,"radius":48.0,"xp":250.0,"mass":30.0,"color":Color("#d8c6ff")},
    6:{"title":"The Final Experiment", "hp":22000.0, "speed":62.0,"damage":45.0,"radius":55.0,"xp":0.0,"mass":50.0,"color":Color("#f2a9d8")}
}

static func stage_index(time: float) -> int:
    for i in STAGES.size():
        if time < float(STAGES[i]["until"]):
            return i
    return STAGES.size()-1

static func stage(time: float) -> Dictionary:
    return STAGES[stage_index(time)]

static func scaling(time: float) -> Dictionary:
    var minutes := time/60.0
    var late := maxf(0.0,minutes-8.0)
    return {"hp":1.0+minutes*0.24+late*0.6,"damage":1.0+minutes*0.07+late*0.12}

static func pick_for_tier(tier: int, rng: RandomNumberGenerator, used: Dictionary) -> String:
    var fresh: Array[String] = []
    var all: Array[String] = []
    for key in SPECIES:
        if int(SPECIES[key]["tier"]) != tier:
            continue
        all.append(str(key))
        if not used.has(key):
            fresh.append(str(key))
    var pool: Array[String] = fresh if not fresh.is_empty() else all
    if pool.is_empty():
        return "mote"
    var chosen := pool[rng.randi_range(0,pool.size()-1)]
    used[chosen] = true
    return chosen

## Port of the cast-carry / fresh-species concept (roster.ts).
static func roll_roster(rng: RandomNumberGenerator) -> Array:
    var used := {}
    var previous: Array = []
    var output: Array = []
    for stage_number in STAGES.size():
        var entry: Dictionary = STAGES[stage_number]
        var open: Array = entry["cast"].duplicate()
        var carried: Array = []
        var carry_limit: int = open.size()-int(entry["fresh"])
        for j in range(previous.size()-1,-1,-1):
            if carried.size() >= carry_limit:
                break
            var id: String = str(previous[j])
            var tier: int = int(SPECIES[id]["tier"])
            if not open.has(tier):
                continue
            open.erase(tier)
            carried.push_front(id)
        var newly: Array = []
        for tier_value in open:
            newly.append(pick_for_tier(int(tier_value),rng,used))
        var runner := ""
        if stage_number >= int(RUNNER["from"]) and not newly.is_empty():
            runner = str(newly[rng.randi_range(0,newly.size()-1)])
        previous = carried+newly
        var weights: Array = []
        for id in carried:
            weights.append({"id":str(id),"weight":3.0})
        for id in newly:
            weights.append({"id":str(id),"weight":2.0 if str(id)==runner else 4.0})
        output.append({"pool":weights,"runner":runner})
    return output
