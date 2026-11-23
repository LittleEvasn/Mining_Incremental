extends RefCounted
## Direct algorithm port of src/game/horde.ts (MIT).
const Waves = preload("res://scripts/port/waves.gd")
const DM = preload("res://scripts/port/dmath.gd")
const HORDE_GRIT := {"normal":2.5,"hard":3.0,"nightmare":3.5}
const GRIT_FROM := 300.0

static func elite_spawn(regular: int, elites: int, cap: float) -> bool:
    return float(regular) >= cap*float(Waves.ELITE["fill"]) and float(elites) < cap*float(Waves.ELITE["share"])

static func make_elite(enemy: Dictionary) -> void:
    enemy["elite"] = true
    var hp := float(DM.js_round(float(enemy["max_hp"])*float(Waves.ELITE["hp"])))
    enemy["hp"] = hp
    enemy["max_hp"] = hp
    enemy["xp"] = float(enemy["xp"])*float(Waves.ELITE["xp"])
    enemy["damage"] = float(enemy["damage"])*float(Waves.ELITE["damage"])
    enemy["radius"] = float(enemy["radius"])*float(Waves.ELITE["size"])

static func horde_weight(want: float) -> float:
    return maxf(1.0,want/float(Waves.ENDLESS_HORDE["ceiling"]))

static func weigh_spawn(enemy: Dictionary, weight: float) -> void:
    if weight <= 1.0: return
    enemy["weight"] = weight
    var hp := float(DM.js_round(float(enemy["max_hp"])*weight))
    enemy["hp"] = hp
    enemy["max_hp"] = hp
    enemy["damage"] = float(enemy["damage"])*DM.d_pow(weight,float(Waves.ENDLESS_HORDE["damage"]))

static func make_runner(enemy: Dictionary) -> void:
    enemy["runner"] = true
    enemy["speed"] = minf(float(enemy["speed"])*float(Waves.RUNNER["speed"]),float(Waves.RUNNER["max_speed"]))
    var hp := maxf(1.0,float(DM.js_round(float(enemy["max_hp"])*float(Waves.RUNNER["hp"]))))
    enemy["hp"] = hp
    enemy["max_hp"] = hp

static func lead_time(distance: float, speed: float) -> float:
    return minf(float(Waves.RUNNER["lead"]),distance/speed) if speed > 0.0 else 0.0

static func horde_grit(time: float, difficulty: String) -> float:
    var target: float = HORDE_GRIT[difficulty]
    return 1.0 + (target-1.0)*clampf((time-GRIT_FROM)/(Waves.RUN_LENGTH-GRIT_FROM),0.0,1.0)
