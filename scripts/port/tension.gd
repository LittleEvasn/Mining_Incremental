extends RefCounted
## Pure rule port of src/game/tension.ts and src/game/tensionSystem.ts (MIT).
## Parent state s: {level,reach,harm,surge,surges,share}; support 3 difficulties.
const DM = preload("res://scripts/port/dmath.gd")
const TENSION := {
    "reach_weight":0.02,
    "calm":0.5,
    "crowded":0.3,
    "dominant":0.75,
    "rise":90.0,
    "from":90.0,
    "full":600.0,
    "fall":30.0,
    "harm_tau":6.0,
    "hurting":0.01,
    "low_hp":0.5,
    "surge_base":10,
    "surge_extra":14,
    "margin":36.0
}
const TENSION_PEAK := {
    "normal":{"rate":1.25,"cap":1.05,"near":0.5,"speed":1.05,"elite":0.05,"surge_every":60.0},
    "hard":{"rate":1.6,"cap":1.1,"near":0.75,"speed":1.12,"elite":0.12,"surge_every":30.0},
    "nightmare":{"rate":2.5,"cap":1.15,"near":1.0,"speed":1.2,"elite":0.2,"surge_every":20.0}
}
static func create_tension() -> Dictionary:
    return {"level":0.0,"reach":0.5,"harm":0.0,"surge":0.0,"surges":0,"share":1.0}

static func edge_distance(view: Vector2, ux: float, uy: float) -> float:
    var x := view.x/2.0/absf(ux) if absf(ux)>0.000001 else INF
    var y := view.y/2.0/absf(uy) if absf(uy)>0.000001 else INF
    return minf(x,y)

static func reach_after(reach: float, ratio: float) -> float:
    return reach+(minf(1.5,ratio)-reach)*0.02

static func harm_after(harm: float, lost_share: float, dt: float) -> float:
    return harm*DM.d_exp(-dt/6.0)+lost_share/6.0

static func tension_after(state: Dictionary, hp_share: float, dt: float) -> float:
    var level := float(state["level"])
    var reach := float(state["reach"])
    var harm := float(state["harm"])
    if harm > float(TENSION["hurting"]) or hp_share < float(TENSION["low_hp"]):
        return maxf(0.0,level-dt/float(TENSION["fall"]))
    if reach < float(TENSION["crowded"]):
        return maxf(0.0,level-dt/float(TENSION["rise"]))
    var dominance := clampf((reach-float(TENSION["calm"]))/(float(TENSION["dominant"])-float(TENSION["calm"])),0.0,1.0)
    return minf(1.0,level+((0.5+dominance*0.5)*dt)/float(TENSION["rise"]))

static func tension_ceiling(time: float) -> float:
    return clampf((time-float(TENSION["from"]))/(float(TENSION["full"])-float(TENSION["from"])),0.0,1.0)

static func tension_mods(level: float, difficulty: String = "normal", endless: bool = false) -> Dictionary:
    var peak: Dictionary = TENSION_PEAK[difficulty]
    return {
        "rate":1.0+(float(peak["rate"])-1.0)*level,
        "cap":1.0 if endless else 1.0+(float(peak["cap"])-1.0)*level,
        "near":float(peak["near"])*level,
        "speed":1.0+(float(peak["speed"])-1.0)*level,
        "elite":float(peak["elite"])*level
    }

static func surge_size(level: float) -> int:
    return 10+int(DM.js_round(14.0*level))

static func spawn_point(player_pos: Vector2, view: Vector2, angle: float, ring: float, near: float) -> Vector2:
    var ux := DM.d_cos(angle)
    var uy := DM.d_sin(angle)
    var edge := edge_distance(view,ux,uy)+float(TENSION["margin"])
    var d := ring+(edge-ring)*near
    return player_pos+Vector2(ux,uy)*d

static func note_kill(state: Dictionary, enemy_pos: Vector2, screen_center: Vector2, view: Vector2) -> void:
    var delta := enemy_pos-screen_center
    var dist := DM.d_hypot(delta.x,delta.y)
    var ratio := dist/edge_distance(view,delta.x/dist,delta.y/dist) if dist>0.0 else 0.0
    state["reach"] = reach_after(float(state["reach"]),ratio)

static func note_harm(state: Dictionary, hp_lost: float, max_hp: float) -> void:
    state["harm"] = float(state["harm"])+hp_lost/maxf(1.0,max_hp)/float(TENSION["harm_tau"])

static func update_tension(state: Dictionary, time: float, hp_share: float, dt: float) -> void:
    state["harm"] = harm_after(float(state["harm"]),0.0,dt)
    if time < float(TENSION["from"]):
        return
    state["level"] = minf(tension_ceiling(time),tension_after(state,hp_share,dt))
