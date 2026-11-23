extends SceneTree
## Contracts derived from the original TypeScript source:
## waves.test.ts, tension.test.ts, engine/rng.ts, separation.test.ts,
## game/leveling.ts, spawner.ts. NOT run in this environment.
const Rng = preload("res://scripts/port/rng.gd")
const Waves = preload("res://scripts/port/waves.gd")
const Tension = preload("res://scripts/port/tension.gd")
const Horde = preload("res://scripts/port/horde.gd")
const Geometry = preload("res://scripts/port/spawner_geometry.gd")
const Separation = preload("res://scripts/port/separation.gd")
const Leveling = preload("res://scripts/port/leveling_core.gd")
const Bridge = preload("res://scripts/port/placeholder_bridge.gd")
const Roster = preload("res://scripts/port/roster.gd")

func _initialize() -> void:
    assert(Waves.RUN_LENGTH==900.0)
    assert(Waves.STAGES.size()==8)
    assert(Waves.EVENTS.size()==16)
    assert(Waves.EVENTS[14]["mythical"]==true)
    assert(float(Waves.EVENTS[14]["chance"])==0.1)
    assert(Waves.EVENTS[14]["at"]==Waves.EVENTS[15]["at"])
    assert(Waves.stage_index_at(59.0)==0 and Waves.stage_index_at(60.0)==1)
    assert(Waves.stage_index_at(800.0)==7)
    assert(Waves.stage_at(800.0)["max"]==300)
    assert(is_equal_approx(float(Waves.scaling(600.0)["hp"]),4.6))
    assert(is_equal_approx(float(Waves.scaling(600.0)["damage"]),1.94))
    assert(Waves.flees_from("boss_a",300.0))
    assert(not Waves.flees_from("final_boss",900.0))
    assert(Leveling.xp_for(1)==5)
    assert(Leveling.xp_for(20)==176)
    assert(Leveling.xp_for(21)==191)
    assert(Leveling.xp_for(41)==501)
    var rng := Rng.new(1)
    var sequence: Array = [0.6270739405881613,0.002735721180215478,0.5274470399599522,0.9810509674716741,0.9683778982143849]
    for expected in sequence:
        assert(absf(rng.next_float()-float(expected))<0.000000000000001)
    var tension := Tension.create_tension()
    assert(Tension.tension_ceiling(90.0)==0.0)
    assert(is_equal_approx(Tension.tension_ceiling(345.0),0.5))
    assert(Tension.tension_ceiling(660.0)==1.0)
    assert(Tension.tension_mods(0.0,"normal",false)["cap"]==1.0)
    assert(Tension.tension_mods(1.0,"nightmare",false)["rate"]==2.5)
    assert(Tension.tension_mods(1.0,"nightmare",true)["cap"]==1.0)
    assert(Horde.elite_spawn(90,0,100.0))
    assert(not Horde.elite_spawn(89,0,100.0))
    assert(is_equal_approx(Horde.horde_weight(2400.0),2.0))
    var a := {"p":Vector2.ZERO,"radius":10.0,"mass":1.0}
    var b := {"p":Vector2(5,0),"radius":10.0,"mass":1.0}
    Separation.separate([a,b],Callable(self,"_always"),Callable(self,"_always"))
    assert(is_equal_approx(float(a["p"].x),-3.85))
    assert(is_equal_approx(float(b["p"].x),8.85))
    var ring := Geometry.ring_positions(Vector2.ZERO,Vector2(640,360),4)
    assert(ring.size()==4)
    var formation := Geometry.swarm_formation(Rng.new(42),Vector2.ZERO,Vector2(640,360),50.0,16)
    assert(formation["points"].size()==16)
    assert(is_equal_approx((formation["velocity"] as Vector2).length(),85.0))
    var roster := Roster.draw_roster(Rng.new(7),Bridge.placeholder_catalog())
    assert(roster["stages"].size()==8 and roster["events"].size()==16)
    print("Source-derived pure rule contracts: PASS (if this message appears).")
    quit()

func _always(_enemy: Dictionary) -> bool:
    return true
