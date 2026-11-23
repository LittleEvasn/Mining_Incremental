extends RefCounted
## Pure positional rules ported from src/game/spawner.ts (MIT).
## No fixed +/-170px ring and NO horizontal-only "swarm".
const Waves = preload("res://scripts/port/waves.gd")
const DM = preload("res://scripts/port/dmath.gd")
const Tension = preload("res://scripts/port/tension.gd")
const RNG = preload("res://scripts/port/rng.gd")
const OFFSCREEN_TRIES := 6

static func ring_distance(view: Vector2) -> float:
    return DM.d_hypot(view.x,view.y)/2.0+12.0

## Source spawnRing: evenly spaced around player on far ring (no start-angle roll).
static func ring_positions(player: Vector2, view: Vector2, count: int) -> Array:
    var points: Array = []
    var d := ring_distance(view)-20.0
    for i in count:
        var angle := float(i)/float(count)*TAU
        points.append(player+Vector2(DM.d_cos(angle)*d,DM.d_sin(angle)*d))
    return points

## Source spawnSwarm: one random heading (0..TAU), random spread (-70..70)
## and random back (0..60) per member, with speed = species.speed*1.7.
static func swarm_formation(rng: RNG, player: Vector2, view: Vector2, species_speed: float, count: int) -> Dictionary:
    var heading := rng.range_float(0.0,TAU)
    var d := ring_distance(view)
    var speed := species_speed*1.7
    var vx := DM.d_cos(heading)*speed
    var vy := DM.d_sin(heading)*speed
    var points: Array = []
    for i in count:
        var spread := rng.range_float(-70.0,70.0)
        var back := rng.range_float(0.0,60.0)
        points.append(player+Vector2(-DM.d_cos(heading)*(d+back)-DM.d_sin(heading)*spread,-DM.d_sin(heading)*(d+back)+DM.d_cos(heading)*spread))
    return {"points":points,"velocity":Vector2(vx,vy),"ttl":(d*2.0+120.0)/speed}

## Source offscreen for SOLO; multiplayer retries require other viewers.
static func offscreen(rng: RNG, player: Vector2, view: Vector2, near: float = 0.0) -> Vector2:
    return Tension.spawn_point(player,view,rng.range_float(0.0,TAU),ring_distance(view),near)

## Multiplayer equivalent: redraw up to OFFSCREEN_TRIES if point is
## on any viewer's screen. Viewers are per-player screen top-left corners.
static func offscreen_team(rng: RNG, player: Vector2, view: Vector2, near: float, viewers: Array) -> Vector2:
    var result := offscreen(rng,player,view,near)
    for i in OFFSCREEN_TRIES:
        if not _on_any_screen(result,view,viewers):
            break
        result=offscreen(rng,player,view,near)
    return result

static func _on_any_screen(at: Vector2, view: Vector2, viewers: Array) -> bool:
    for top_left in viewers:
        var pos: Vector2 = top_left
        if at.x>=pos.x and at.x<=pos.x+view.x and at.y>=pos.y and at.y<=pos.y+view.y:
            return true
    return false
