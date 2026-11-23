extends RefCounted
## Direct rule port of src/game/renewal.ts (MIT).
const MIN_AGE := 12.0
const MAX_AGE := 60.0
const MARGIN := 32.0

## Expects enemy fields p, dead, boss, shiny, mode, airborne, wave_born.
## Screen top left positions correspond to original viewers[].screen.
static func is_renewable(enemy: Dictionary, screens: Array, view: Vector2, time: float) -> bool:
    if enemy.get("dead",false) or enemy.get("boss",false) or enemy.get("shiny",false):
        return false
    if str(enemy.get("mode","chase")) != "chase" or enemy.get("airborne",false):
        return false
    if time-float(enemy["wave_born"])<MIN_AGE:
        return false
    var p: Vector2 = enemy["p"]
    for screen_pos in screens:
        var q: Vector2 = screen_pos
        if p.x>=q.x-MARGIN and p.x<=q.x+view.x+MARGIN and p.y>=q.y-MARGIN and p.y<=q.y+view.y+MARGIN:
            return false
    return true

static func oldest_renewable(enemies: Array, screens: Array, view: Vector2, time: float) -> int:
    var oldest := -1
    for i in enemies.size():
        var enemy: Dictionary = enemies[i]
        if not is_renewable(enemy,screens,view,time):
            continue
        if oldest<0 or float(enemy["wave_born"])<float(enemies[oldest]["wave_born"]):
            oldest=i
    return oldest
