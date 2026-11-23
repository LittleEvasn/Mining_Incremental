extends RefCounted
## Source: src/data/waves.ts (MIT, Pedro Barretto, 2026).
## This file ports timing and formulas; licensed character IDs are replaced by
## opaque IDs. The boss species/stats/patterns themselves are NOT ported yet.
const DM = preload("res://scripts/port/dmath.gd")
const RUN_LENGTH := 900.0
const STAGES := [
    {"until":60.0,"rate":1.4,"max":40,"cast":[1,1,1],"fresh":3},
    {"until":120.0,"rate":2.2,"max":70,"cast":[1,1,1,2],"fresh":2},
    {"until":180.0,"rate":3.0,"max":100,"cast":[1,2,2,2],"fresh":2},
    {"until":300.0,"rate":3.6,"max":130,"cast":[1,2,2,2,3],"fresh":2},
    {"until":420.0,"rate":4.2,"max":160,"cast":[2,3,3,3,3],"fresh":3},
    {"until":600.0,"rate":5.0,"max":200,"cast":[3,3,4,4],"fresh":2},
    {"until":780.0,"rate":7.0,"max":250,"cast":[3,4,4,4,5],"fresh":2},
    {"until":INF,"rate":9.0,"max":300,"cast":[4,4,5,5],"fresh":2}
]
const TRIOS := {
    "trio_a":["trio_a_0","trio_a_1","trio_a_2"],
    "trio_b":["trio_b_0","trio_b_1","trio_b_2"],
    "trio_c":["trio_c_0","trio_c_1","trio_c_2"]
}
const TRIO_IDS := ["trio_a","trio_b","trio_c"]
const MYTHICALS := ["guest_a","guest_b","guest_c"]
const MYTHICAL_PITY := {"free":5,"step":0.06,"sure":20}
## Original src/data/waves.ts has sixteen records: a 10% rare guest and
## a mandatory finale happen at the SAME 15:00 timestamp.
const EVENTS := [
    {"at":75.0,"kind":"swarm","tier":1,"count":16},
    {"at":150.0,"kind":"boss","enemy":"boss_a"},
    {"at":165.0,"kind":"swarm","tier":1,"count":24},
    {"at":240.0,"kind":"ring","tier":2,"count":28},
    {"at":270.0,"kind":"ring","enemy":"fixed_ring_species","count":10},
    {"at":300.0,"kind":"boss","enemy":"boss_b"},
    {"at":390.0,"kind":"swarm","tier":1,"count":36},
    {"at":420.0,"kind":"boss","trio":0},
    {"at":480.0,"kind":"ring","tier":3,"count":30},
    {"at":540.0,"kind":"swarm","tier":1,"count":40},
    {"at":570.0,"kind":"boss","trio":1},
    {"at":660.0,"kind":"ring","tier":3,"count":40},
    {"at":720.0,"kind":"boss","trio":2},
    {"at":810.0,"kind":"swarm","tier":1,"count":60},
    {"at":RUN_LENGTH,"kind":"boss","mythical":true,"chance":0.1},
    {"at":RUN_LENGTH,"kind":"boss","enemy":"final_boss","finale":true}
]
const FINALE := {"rate":0.2,"max":0.25,"push":1100.0}
const BOSS_FIGHT := {"rate":0.3,"max":1.0,"duration":60.0}
const ELITE := {"fill":0.9,"share":0.3,"hp":1.6,"xp":1.6,"damage":1.25,"size":1.15}
const ENDLESS_HORDE := {"ceiling":1200.0,"damage":0.25,"min_event":12}
const RUNNER := {"from":1,"weight":2.0,"speed":1.6,"max_speed":62.0,"hp":0.7,"lead":1.0}
const LATE_PRESSURE := {"from":30.0,"growth":1.08,"max":10000.0}

static func stage_index_at(time: float) -> int:
    for i in STAGES.size():
        if time < float(STAGES[i]["until"]):
            return i
    return STAGES.size()-1

static func stage_start(index: int) -> float:
    return float(STAGES[index-1]["until"]) if index>0 else 0.0

static func stage_at(time: float) -> Dictionary:
    return STAGES[stage_index_at(time)]

static func late_pressure(minutes: float) -> float:
    if minutes <= float(LATE_PRESSURE["from"]):
        return 1.0
    return minf(float(LATE_PRESSURE["max"]),DM.d_pow(float(LATE_PRESSURE["growth"]),minutes-float(LATE_PRESSURE["from"])))

static func scaling(time: float, ramp: float = 1.0) -> Dictionary:
    var minutes := time/60.0
    var late := maxf(0.0,minutes-8.0)
    var pressure := late_pressure(minutes)
    return {"hp":(1.0+(minutes*0.24+late*0.6)*ramp)*pressure,"damage":(1.0+(minutes*0.07+late*0.12)*ramp)*pressure}

static func boss_of(event: Dictionary, trio: String, mythical: String) -> String:
    if event.has("enemy"): return str(event["enemy"])
    if event.has("trio"): return str(TRIOS[trio][int(event["trio"])])
    return mythical

static func boss_wave_at(enemy_id: String) -> float:
    for event in EVENTS:
        if event["kind"]!="boss": continue
        if event.has("enemy") and event["enemy"]==enemy_id: return float(event["at"])
        if event.has("trio"):
            for group in TRIO_IDS:
                if TRIOS[group][int(event["trio"])]==enemy_id: return float(event["at"])
        if event.has("mythical") and MYTHICALS.has(enemy_id): return float(event["at"])
    return -1.0

static func flees_from(enemy_id: String, at: float) -> bool:
    var own := boss_wave_at(enemy_id)
    return own >= 0.0 and own < at
