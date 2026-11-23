extends RefCounted
## Port of the pure tension model from
## pedrobarretto/pokemon-survivors/src/game/tension.ts (MIT).
const REACH_WEIGHT := 0.02
const CALM := 0.5
const CROWDED := 0.3
const DOMINANT := 0.75
const RISE := 90.0
const FROM := 90.0
const FULL := 600.0
const FALL := 30.0
const HARM_TAU := 6.0
const HURTING := 0.01
const LOW_HP := 0.5
const SURGE_BASE := 10
const SURGE_EXTRA := 14
const MARGIN := 36.0
const NORMAL := {"rate":1.25,"cap":1.05,"near":0.5,"speed":1.05,"elite":0.05,"surge_every":60.0}

static func fresh() -> Dictionary:
    return {"level":0.0,"reach":CALM,"harm":0.0,"surge":0.0,"surges":0,"share":1.0}

static func record_kill(s: Dictionary, enemy_pos: Vector2, player_pos: Vector2, viewport_size: Vector2) -> void:
    var diff := enemy_pos-player_pos
    var length := diff.length()
    var ux := diff.x/maxf(length,0.000001)
    var uy := diff.y/maxf(length,0.000001)
    var ex := viewport_size.x/(2.0*absf(ux)) if absf(ux)>0.000001 else INF
    var ey := viewport_size.y/(2.0*absf(uy)) if absf(uy)>0.000001 else INF
    var ratio := length/maxf(1.0,minf(ex,ey))
    s["reach"] = float(s["reach"])+(minf(1.5,ratio)-float(s["reach"]))*REACH_WEIGHT

static func record_harm(s: Dictionary, damage: float, max_hp: float) -> void:
    s["harm"] = float(s["harm"])+damage/maxf(max_hp,1.0)/HARM_TAU

static func update(s: Dictionary, time: float, hp_share: float, dt: float) -> void:
    s["harm"] = float(s["harm"])*exp(-dt/HARM_TAU)
    if time < FROM:
        return
    var level := float(s["level"])
    if float(s["harm"])>HURTING or hp_share<LOW_HP:
        level=maxf(0.0,level-dt/FALL)
    elif float(s["reach"])<CROWDED:
        level=maxf(0.0,level-dt/RISE)
    else:
        var dominance := clampf((float(s["reach"])-CALM)/(DOMINANT-CALM),0.0,1.0)
        level=minf(1.0,level+(0.5+dominance*0.5)*dt/RISE)
    var ceiling := clampf((time-FROM)/(FULL-FROM),0.0,1.0)
    s["level"]=minf(ceiling,level)

static func modifiers(level: float) -> Dictionary:
    return {
        "rate":1.0+(float(NORMAL["rate"])-1.0)*level,
        "cap":1.0+(float(NORMAL["cap"])-1.0)*level,
        "near":float(NORMAL["near"])*level,
        "speed":1.0+(float(NORMAL["speed"])-1.0)*level,
        "elite":float(NORMAL["elite"])*level
    }

static func surge_size(level: float) -> int:
    return SURGE_BASE+roundi(SURGE_EXTRA*level)
