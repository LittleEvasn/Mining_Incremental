extends SceneTree
## Headless contract checks for the port's independently executable rule modules.
const Waves = preload("res://scripts/waves.gd")
const Tension = preload("res://scripts/tension.gd")

func _initialize() -> void:
    assert(Waves.RUN_LENGTH == 900.0)
    assert(Waves.STAGES.size()==8)
    assert(Waves.EVENTS.size()==15)
    assert(Waves.stage_index(0.0)==0)
    assert(Waves.stage_index(59.99)==0)
    assert(Waves.stage_index(60.0)==1)
    assert(Waves.stage_index(900.0)==7)
    assert(Waves.stage(800.0)["cap"]==300)
    assert(is_equal_approx(float(Waves.scaling(600.0)["hp"]),4.6))
    var r := RandomNumberGenerator.new()
    r.seed=12345
    var cast := Waves.roll_roster(r)
    assert(cast.size()==8)
    for entry in cast:
        assert(not entry["pool"].is_empty())
    var s := Tension.fresh()
    Tension.record_kill(s,Vector2(300,0),Vector2.ZERO,Vector2(640,360))
    assert(float(s["reach"])>0.5)
    Tension.update(s,100.0,1.0,1.0)
    assert(float(s["level"])>=0.0)
    var mod: Dictionary = Tension.modifiers(1.0)
    assert(is_equal_approx(float(mod["rate"]),1.25))
    assert(is_equal_approx(float(mod["cap"]),1.05))
    print("PASS: wave table, roster, scaling, tension rule contracts")
    quit()
