extends Node2D
## WORK IN PROGRESS: Source-algorithm testbed; NOT a completed game port.
## Attacks, bosses, most enemy AI, artwork and upgrade cards remain mocks.
const Waves = preload("res://scripts/waves.gd")
const Tension = preload("res://scripts/port/tension.gd")
const PortWaves = preload("res://scripts/port/waves.gd")
const PortRNG = preload("res://scripts/port/rng.gd")
const PortRoster = preload("res://scripts/port/roster.gd")
const PortHorde = preload("res://scripts/port/horde.gd")
const PortSeparation = preload("res://scripts/port/separation.gd")
const PortRenewal = preload("res://scripts/port/renewal.gd")
const PortGeometry = preload("res://scripts/port/spawner_geometry.gd")
const PortLeveling = preload("res://scripts/port/leveling_core.gd")
const PortSpitters = preload("res://scripts/port/spitters.gd")
const Bridge = preload("res://scripts/port/placeholder_bridge.gd")

const VIEW := Vector2(640.0, 360.0)
const GRID_CELL := 40.0
const PLAYER_SPEED := 68.0
const MAX_HP := 100.0
const PLAYER_RADIUS := 10.0
const MAX_SHOTS := 450
const UPGRADE_MAX := {"power":8,"haste":8,"multi":5,"pierce":4,"nova":5,"aura":5,"speed":4,"magnet":5,"recover":4,"reach":4}
const UPGRADE_NAMES := {"power":"Stronger Bolt","haste":"Rapid Casting","multi":"Multi Shot","pierce":"Piercing Bolt","nova":"Arcane Nova","aura":"Orbiting Ward","speed":"Swift Feet","magnet":"Magnetic Soul","recover":"Max Health + Heal","reach":"Long Shot"}
const UPGRADE_INFO := {"power":"+20% damage","haste":"+12% casting rate","multi":"+1 projectile per attack","pierce":"+1 enemy per bolt","nova":"Periodic radial blast","aura":"Frequent close-range hits","speed":"+10% movement speed","magnet":"Larger pickup range","recover":"+12 max HP, heal 24","reach":"+8% projectile range"}

var rng := PortRNG.new()
var roster: Dictionary = {}
var catalog: Dictionary = {}
var enemies: Array = []
var next_enemy_id := 1
var bolts: Array = []
var hostile: Array = []
var gems: Array = []
var flashes: Array = []
var cells: Dictionary = {}
var player_pos := Vector2.ZERO
var player_velocity := Vector2.ZERO
var player_hp := MAX_HP
var player_max_hp := MAX_HP
var invincible := 0.0
var time := 0.0
var state := "playing"
var speed_multiplier := 1
var xp := 0.0
var xp_needed := 8.0
var level := 1
var kills := 0
var pending_levels := 0
var skills: Dictionary = {}
var tension: Dictionary = {}
var spawn_budget := 0.0
var event_index := 0
var bolt_clock := 0.0
var nova_clock := 0.0
var aura_clock := 0.0
var hud_clock := 0.0
var boss_name := ""
var boss_hp := 0.0
var boss_max_hp := 0.0
var boss_spawned_at := -9999.0
var active_boss := 0
var last_notice := ""
var notice_clock := 0.0
var camera: Camera2D
var hud_layer: CanvasLayer
var hud: Control
var label_top: Label
var label_stats: Label
var label_boss: Label
var label_notice: Label
var overlay: ColorRect
var card_panel: PanelContainer
var choice_box: VBoxContainer
var overlay_header: Label

func _ready() -> void:
    rng.randomize()
    _install_keys()
    camera = Camera2D.new()
    add_child(camera)
    camera.make_current()
    _build_hud()
    restart()

func _install_keys() -> void:
    var binds = {
        "move_left":[KEY_A,KEY_LEFT],
        "move_right":[KEY_D,KEY_RIGHT],
        "move_up":[KEY_W,KEY_UP],
        "move_down":[KEY_S,KEY_DOWN]
    }
    for id in binds:
        if not InputMap.has_action(id):
            InputMap.add_action(id)
        for key in binds[id]:
            var press := InputEventKey.new()
            press.physical_keycode = key
            InputMap.action_add_event(id,press)

func _build_hud() -> void:
    hud_layer = CanvasLayer.new()
    hud_layer.layer = 5
    add_child(hud_layer)
    hud = Control.new()
    hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
    hud_layer.add_child(hud)
    label_top = _make_label(Vector2(10,6),14)
    label_stats = _make_label(Vector2(10,25),12)
    label_boss = _make_label(Vector2(10,45),12)
    label_notice = _make_label(Vector2(10,322),12)
    overlay = ColorRect.new()
    overlay.color = Color(0.025,0.027,0.065,0.86)
    overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    overlay.mouse_filter = Control.MOUSE_FILTER_STOP
    hud.add_child(overlay)
    card_panel = PanelContainer.new()
    card_panel.position = Vector2(130,56)
    card_panel.custom_minimum_size = Vector2(380,246)
    overlay.add_child(card_panel)
    choice_box = VBoxContainer.new()
    choice_box.add_theme_constant_override("separation",10)
    card_panel.add_child(choice_box)
    overlay_header = Label.new()
    overlay_header.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    overlay_header.add_theme_font_size_override("font_size",19)
    choice_box.add_child(overlay_header)
    overlay.hide()

func _make_label(at: Vector2, font_size: int) -> Label:
    var label := Label.new()
    label.position = at
    label.add_theme_font_size_override("font_size",font_size)
    label.add_theme_color_override("font_color",Color("#f4f2dc"))
    label.add_theme_color_override("font_shadow_color",Color(0.02,0.03,0.09,0.85))
    label.add_theme_constant_override("shadow_offset_x",1)
    label.add_theme_constant_override("shadow_offset_y",1)
    hud.add_child(label)
    return label

func restart() -> void:
    rng.seed = randi()
    catalog = Bridge.placeholder_catalog()
    roster = PortRoster.draw_roster(rng,catalog)
    enemies.clear()
    next_enemy_id = 1
    bolts.clear()
    hostile.clear()
    gems.clear()
    flashes.clear()
    cells.clear()
    player_pos = Vector2.ZERO
    player_velocity = Vector2.ZERO
    player_hp = MAX_HP
    player_max_hp = MAX_HP
    invincible = 0.0
    time = 0.0
    state = "playing"
    speed_multiplier = 1
    xp = 0.0
    xp_needed = float(PortLeveling.xp_for(1))
    level = 1
    kills = 0
    pending_levels = 0
    skills = {}
    for key in UPGRADE_MAX:
        skills[key] = 0
    tension = Tension.create_tension()
    spawn_budget = 0.0
    event_index = 0
    bolt_clock = 0.1
    nova_clock = 2.0
    aura_clock = 0.4
    boss_name = ""
    boss_hp = 0.0
    boss_max_hp = 0.0
    boss_spawned_at = -9999.0
    active_boss = 0
    last_notice = "SOURCE PORT IN PROGRESS: 15m timing. Enemies, attacks and cards still mock."
    notice_clock = 8.0
    overlay.hide()
    camera.position = player_pos
    _refresh_hud()
    queue_redraw()

func _input(event: InputEvent) -> void:
    if not (event is InputEventKey):
        return
    var key := event as InputEventKey
    if not key.pressed or key.echo:
        return
    if key.keycode == KEY_R and state in ["dead","won"]:
        restart()
    elif key.keycode == KEY_TAB and state == "playing":
        speed_multiplier = 4 if speed_multiplier == 1 else 1
        _announce("Simulation: x%d" % speed_multiplier)
    elif key.keycode == KEY_ESCAPE:
        if state == "playing":
            state = "paused"
            _end_overlay("PAUSED",["Press ESC to resume."])
        elif state == "paused":
            state = "playing"
            overlay.hide()

func _physics_process(delta: float) -> void:
    if state != "playing":
        return
    for i in speed_multiplier:
        if state != "playing":
            break
        _step(minf(delta,0.034))
    queue_redraw()

func _step(dt: float) -> void:
    time += dt
    invincible = maxf(0.0,invincible-dt)
    notice_clock = maxf(0.0,notice_clock-dt)
    var move_axis := Input.get_vector("move_left","move_right","move_up","move_down")
    var move_speed := PLAYER_SPEED*(1.0+float(skills["speed"])*0.10)
    player_velocity = move_axis*move_speed
    player_pos += player_velocity*dt
    camera.position = player_pos
    var finale := active_boss == 6 and boss_hp > 0.0
    if not finale:
        Tension.update_tension(tension,time,player_hp/player_max_hp,dt)
    _spawn_cycle(dt,finale)
    _move_enemies(dt)
    _build_grid()
    _separate_enemies()
    _build_grid()
    _fire_weapons(dt)
    _move_bolts(dt)
    _move_hostile(dt)
    _collect_gems(dt)
    _remove_dead()
    for j in range(flashes.size()-1,-1,-1):
        flashes[j]["ttl"] = float(flashes[j]["ttl"])-dt
        if float(flashes[j]["ttl"])<=0.0:
            flashes.remove_at(j)
    hud_clock += dt
    if hud_clock >= 0.12:
        hud_clock = 0.0
        _refresh_hud()

func _announce(message: String) -> void:
    last_notice = message
    notice_clock = 4.0

func _spawn_cycle(dt: float, finale: bool) -> void:
    # Source spawner.ts: stage, pressure, tension, renewal and scheduled events.
    # NOTE: original game's shiny, traits, biome and multiplayer content is
    # NOT ported; this testbed uses an explicit placeholder species catalog.
    var stage: Dictionary = PortWaves.stage_at(time)
    var stage_id := PortWaves.stage_index_at(time)
    var mods: Dictionary = Tension.tension_mods(float(tension["level"]),"normal",false)
    var boss_near := active_boss > 0 and not finale and time-boss_spawned_at < float(PortWaves.BOSS_FIGHT["duration"]) and boss_hp>0.0
    var boss_pressure: Dictionary = PortWaves.FINALE if finale else (PortWaves.BOSS_FIGHT if boss_near else {"rate":1.0,"max":1.0})
    var cap := float(stage["max"])*float(boss_pressure["max"])*float(mods["cap"])
    var regular := 0
    var elite_count := 0
    var spitter_count := 0
    var traits_alive := 0
    for enemy in enemies:
        if enemy["dead"] or enemy["boss"]:
            continue
        if enemy["mode"]=="chase":
            regular+=1
        if enemy["elite"]:
            elite_count+=1
        if enemy["spitter"]:
            spitter_count+=1
        if str(catalog[enemy["kind"]].get("trait",""))!="":
            traits_alive+=1
    var stage_pool: Array = roster["stages"][stage_id]
    if not boss_near and not finale:
        tension["surge"]=float(tension["surge"])+float(tension["level"])*dt
        if float(tension["surge"])>=float(Tension.TENSION_PEAK["normal"]["surge_every"]):
            tension["surge"]=float(tension["surge"])-float(Tension.TENSION_PEAK["normal"]["surge_every"])
            var event_kind := "ring" if int(tension["surges"])%2==0 else "swarm"
            _spawn_event_group(event_kind,Tension.surge_size(float(tension["level"])),stage_id)
            tension["surges"]=int(tension["surges"])+1
    tension["share"]=1.0/float(mods["rate"])
    spawn_budget += float(stage["rate"])*float(boss_pressure["rate"])*float(mods["rate"])*dt
    var spit_def: Dictionary = PortSpitters.SPITTERS["normal"]
    var spitting := not finale and time>=float(spit_def["from"]) and str(roster["spitters"][stage_id])!=""
    while spawn_budget>=1.0:
        spawn_budget-=1.0
        if float(regular)>=cap:
            if not _retire_offscreen():
                continue
            regular-=1
        var spit := spitting and spitter_count<int(spit_def["alive"]) and rng.chance(float(spit_def["share"]))
        var key := str(roster["spitters"][stage_id]) if spit else PortRoster.pick_spawn(rng,stage_pool,catalog,traits_alive)
        if key=="":
            continue
        var pos := _offscreen_point(float(mods["near"]))
        var enemy := _create_enemy(key,pos,false,false,spit)
        enemy["speed"]=float(enemy["speed"])*float(mods["speed"])
        var tense := float(mods["elite"])>0.0 and float(elite_count)<cap*float(PortWaves.ELITE["share"]) and rng.chance(float(mods["elite"]))
        if not finale and (PortHorde.elite_spawn(regular,elite_count,cap) or tense):
            PortHorde.make_elite(enemy)
            elite_count+=1
        if key==str(roster["runners"][stage_id]):
            PortHorde.make_runner(enemy)
        if spit:
            spitter_count+=1
        if str(catalog[key].get("trait",""))!="":
            traits_alive+=1
        regular+=1
    var oldest := PortRenewal.oldest_renewable(enemies,[player_pos-VIEW*0.5],VIEW,time)
    if oldest>=0 and time-float(enemies[oldest]["wave_born"])>=PortRenewal.MAX_AGE:
        enemies[oldest]["dead"]=true
    while event_index<PortWaves.EVENTS.size() and float(PortWaves.EVENTS[event_index]["at"])<=time:
        var event: Dictionary = PortWaves.EVENTS[event_index]
        var event_species := str(roster["events"][event_index])
        event_index+=1
        if str(event["kind"])=="boss":
            if event.has("mythical"):
                if rng.chance(float(event["chance"])):
                    _spawn_guest_boss()
                continue
            if event.has("finale"):
                _spawn_boss(6)
            elif event.has("trio"):
                _spawn_boss(3+int(event["trio"]))
            elif str(event.get("enemy",""))=="boss_a":
                _spawn_boss(1)
            elif str(event.get("enemy",""))=="boss_b":
                _spawn_boss(2)
        else:
            _spawn_event_group(str(event["kind"]),int(event["count"]),PortWaves.stage_index_at(float(event["at"])),event_species)
func _choose_from_stage(stage_id: int) -> String:
    return PortRoster.pick_spawn(rng,roster["stages"][stage_id],catalog,0)
func _offscreen_point(near: float) -> Vector2:
    return PortGeometry.offscreen(rng,player_pos,VIEW,near)
func _create_enemy(kind: String, at: Vector2, elite := false, runner := false, spitter := false, mode := "chase", motion := Vector2.ZERO) -> Dictionary:
    var source: Dictionary = catalog[kind]
    var scaling: Dictionary = PortWaves.scaling(time)
    var base_hp: float = float(source["hp"])*float(scaling["hp"])
    var enemy := {
        "id":next_enemy_id,"kind":kind,"p":at,
        "hp":base_hp,"max_hp":base_hp,
        "speed":float(source["speed"]),
        "damage":float(source["damage"])*float(scaling["damage"]),
        "xp":float(source["xp"]),"radius":float(source["radius"]),
        "mass":float(source.get("mass",1.0)),"color":source["color"],
        "elite":false,"runner":false,"spitter":spitter,"boss":false,
        "boss_number":0,"mode":mode,"motion":motion,"ttl":0.0,
        "age":0.0,"dead":false,"cooldown":rng.range_float(1.2,3.6),"wave_born":time
    }
    enemies.append(enemy)
    next_enemy_id+=1
    if elite: PortHorde.make_elite(enemy)
    if runner: PortHorde.make_runner(enemy)
    return enemy
func _spawn_event_group(kind: String, count: int, stage_id: int, species: String = "") -> void:
    if species=="":
        # Tension surges: source weighted selection excluding trait species.
        var plain: Array = []
        for entry in roster["stages"][stage_id]:
            if not PortRoster.has_trait(catalog,str(entry["id"])):
                plain.append(entry)
        if plain.is_empty(): return
        species=PortRoster.pick_spawn(rng,plain,catalog,0)
    if not catalog.has(species): return
    if kind=="ring":
        for pos in PortGeometry.ring_positions(player_pos,VIEW,count):
            _create_enemy(species,pos)
    else:
        var formation: Dictionary = PortGeometry.swarm_formation(rng,player_pos,VIEW,float(catalog[species]["speed"]),count)
        for pos in formation["points"]:
            var enemy := _create_enemy(species,pos,false,false,false,"swarm",formation["velocity"])
            enemy["ttl"]=float(formation["ttl"])
    _announce("%s event: %d enemies" % [kind.to_upper(),count])
func _spawn_boss(number: int) -> void:
    for enemy in enemies:
        if enemy["boss"] and float(enemy.get("wave_born",-9999.0))<time-0.01:
            enemy["dead"]=true
    var def: Dictionary = Waves.BOSSES[number]
    boss_name = str(def["title"])
    boss_hp = float(def["hp"])
    boss_max_hp = boss_hp
    boss_spawned_at = time
    active_boss = number
    var pos := _offscreen_point(0.8)
    enemies.append({
        "id":next_enemy_id,"kind":"boss_%d" % number,
        "p":pos,"hp":boss_hp,"max_hp":boss_hp,
        "speed":float(def["speed"]),"damage":float(def["damage"]),"mass":float(def.get("mass",30.0)),
        "xp":float(def["xp"]),"radius":float(def["radius"]),
        "color":def["color"],"elite":false,"runner":false,"spitter":false,
        "boss":true,"boss_number":number,"mode":"chase","motion":Vector2.ZERO,
        "age":0.0,"dead":false,"cooldown":3.0,"wave_born":time
    })
    next_enemy_id += 1
    if number==6:
        for enemy in enemies:
            if enemy["boss"] or enemy["mode"]=="swarm":
                continue
            var away: Vector2 = (enemy["p"]-player_pos).normalized()
            enemy["p"] += away*150.0
    _announce("BOSS ARRIVES: "+boss_name)

func _spawn_guest_boss() -> void:
    # Anonymous stand-in for the 10% simultaneous mythical guest slot.
    # Guest-specific AI is not ported.
    var at := _offscreen_point(0.0)
    enemies.append({
        "id":next_enemy_id,"kind":"guest","p":at,
        "hp":9000.0,"max_hp":9000.0,"speed":70.0,"damage":30.0,
        "xp":300.0,"radius":38.0,"mass":40.0,"color":Color("#d1a7ed"),
        "elite":false,"runner":false,"spitter":false,"boss":true,
        "boss_number":0,"mode":"chase","motion":Vector2.ZERO,
        "age":0.0,"dead":false,"cooldown":3.0,"wave_born":time
    })
    next_enemy_id+=1
    _announce("Rare finale guest arrived (AI not yet ported)")

func _retire_offscreen() -> bool:
    var oldest := PortRenewal.oldest_renewable(enemies,[player_pos-VIEW*0.5],VIEW,time)
    if oldest<0: return false
    enemies[oldest]["dead"]=true
    return true
func _move_enemies(dt: float) -> void:
    for enemy in enemies:
        if enemy["dead"]:
            continue
        enemy["age"] = float(enemy["age"])+dt
        var dir: Vector2 = player_pos-enemy["p"]
        var distance := dir.length()
        if enemy["mode"]=="swarm":
            enemy["p"] += enemy["motion"]*dt
            if float(enemy["age"])>float(enemy.get("ttl",11.0)):
                enemy["dead"]=true
            continue
        if distance>0.001:
            var aim: Vector2 = player_pos
            if enemy["runner"]:
                var lead := minf(float(Waves.RUNNER["lead"]),distance/maxf(1.0,float(enemy["speed"])))
                aim += player_velocity*lead
            if enemy["spitter"] and distance<150.0:
                aim = enemy["p"]-(player_pos-enemy["p"])
            enemy["p"] += (aim-enemy["p"]).normalized()*float(enemy["speed"])*dt
        if distance < PLAYER_RADIUS+float(enemy["radius"]):
            _hurt_player(float(enemy["damage"]))
        enemy["cooldown"] = float(enemy["cooldown"])-dt
        if enemy["boss"]:
            if float(enemy["cooldown"])<=0.0:
                _boss_barrage(enemy)
                enemy["cooldown"]=maxf(1.3,3.6-0.32*float(enemy["boss_number"]))
        elif enemy["spitter"] and float(enemy["cooldown"])<=0.0:
            _shoot_hostile(enemy["p"],(player_pos-enemy["p"]).normalized()*105.0,9.0)
            enemy["cooldown"]=3.0

func _boss_barrage(enemy: Dictionary) -> void:
    var number := int(enemy["boss_number"])
    var count := 10+number*2
    var phase := time*0.5
    for i in count:
        var angle := TAU*float(i)/float(count)+phase
        _shoot_hostile(enemy["p"],Vector2.from_angle(angle)*(85.0+number*8.0),8.0+number*2.0)
    var boss_position: Vector2 = enemy["p"]
    var ahead: Vector2 = (player_pos - boss_position).normalized()
    for j in 5:
        var fan := (float(j)-2.0)*0.16
        _shoot_hostile(enemy["p"],ahead.rotated(fan)*150.0,7.0+number*2.0)
    flashes.append({"p":enemy["p"],"ttl":0.27,"radius":float(enemy["radius"])*2.4,"color":Color("#f9dfb9")})

func _shoot_hostile(at: Vector2, velocity: Vector2, damage: float) -> void:
    if hostile.size()<240:
        hostile.append({"p":at,"v":velocity,"radius":4.0,"life":5.0,"damage":damage})

func _build_grid() -> void:
    cells.clear()
    for i in enemies.size():
        if enemies[i]["dead"]:
            continue
        var p: Vector2 = enemies[i]["p"]
        var key := Vector2i(floori(p.x/GRID_CELL),floori(p.y/GRID_CELL))
        if not cells.has(key):
            cells[key]=[]
        cells[key].append(i)

func _near(pos: Vector2) -> Array:
    var cell := Vector2i(floori(pos.x/GRID_CELL),floori(pos.y/GRID_CELL))
    var result := []
    for dy in range(-1,2):
        for dx in range(-1,2):
            var key := cell+Vector2i(dx,dy)
            if cells.has(key):
                result.append_array(cells[key])
    return result

func _separate_enemies() -> void:
    PortSeparation.separate(enemies,Callable(self,"_sep_pushes"),Callable(self,"_sep_solid"))

func _sep_pushes(enemy: Dictionary) -> bool:
    return not bool(enemy["dead"]) and not bool(enemy.get("airborne",false)) and str(enemy["mode"])!="avatar"

func _sep_solid(enemy: Dictionary) -> bool:
    return not bool(enemy["dead"]) and not bool(enemy.get("airborne",false))
func _closest_enemy(max_distance: float) -> Dictionary:
    var found := {}
    var best := max_distance*max_distance
    for enemy in enemies:
        if enemy["dead"]:
            continue
        var ds: float = player_pos.distance_squared_to(enemy["p"])
        if ds<best:
            best=ds
            found=enemy
    return found

func _fire_weapons(dt: float) -> void:
    bolt_clock -= dt
    nova_clock -= dt
    aura_clock -= dt
    if bolt_clock<=0.0:
        var found := _closest_enemy(330.0*(1.0+0.08*float(skills["reach"])))
        if not found.is_empty():
            var aim: Vector2 = (found["p"]-player_pos).normalized()
            var count := 1+int(skills["multi"])
            for i in count:
                var deviation := (float(i)-float(count-1)*0.5)*0.14
                _shoot_bolt(aim.rotated(deviation))
            bolt_clock += maxf(0.12,0.82/(1.0+0.12*float(skills["haste"])))
        else:
            bolt_clock = 0.15
    if int(skills["nova"])>0 and nova_clock<=0.0:
        var radius := 67.0+12.0*float(skills["nova"])
        for enemy in enemies:
            if not enemy["dead"] and enemy["p"].distance_to(player_pos)<radius+float(enemy["radius"]):
                _hit_enemy(enemy,16.0*float(skills["nova"])+22.0)
        flashes.append({"p":player_pos,"ttl":0.23,"radius":radius,"color":Color("#a7e5fc")})
        nova_clock = maxf(1.8,5.4-float(skills["nova"])*0.5)
    if int(skills["aura"])>0 and aura_clock<=0.0:
        for enemy in enemies:
            if not enemy["dead"] and enemy["p"].distance_to(player_pos)<65.0+float(enemy["radius"]):
                _hit_enemy(enemy,5.0+4.0*float(skills["aura"]))
        aura_clock = 0.34

func _shoot_bolt(dir: Vector2) -> void:
    if bolts.size()>=MAX_SHOTS:
        return
    var damage := 31.0*(1.0+0.2*float(skills["power"]))
    var life := 1.03*(1.0+0.08*float(skills["reach"]))
    bolts.append({
        "p":player_pos+dir*16.0,"v":dir*330.0,"life":life,"radius":4.0,
        "damage":damage,"pierce":int(skills["pierce"]),"hit":{}
    })

func _move_bolts(dt: float) -> void:
    for i in range(bolts.size()-1,-1,-1):
        var shot: Dictionary = bolts[i]
        shot["life"] = float(shot["life"])-dt
        if float(shot["life"])<=0.0:
            bolts.remove_at(i)
            continue
        var start: Vector2 = shot["p"]
        shot["p"] += shot["v"]*dt
        var done := false
        var candidates := _near(shot["p"])
        for j in candidates:
            var enemy: Dictionary = enemies[j]
            if enemy["dead"] or shot["hit"].has(enemy["id"]):
                continue
            var radius: float = float(enemy["radius"])+float(shot["radius"])
            var close := (enemy["p"] as Vector2).distance_squared_to(shot["p"]) <= radius*radius
            if not close:
                close = Geometry2D.get_closest_point_to_segment(enemy["p"],start,shot["p"]).distance_squared_to(enemy["p"])<=radius*radius
            if close:
                shot["hit"][enemy["id"]]=true
                _hit_enemy(enemy,float(shot["damage"]))
                flashes.append({"p":enemy["p"],"ttl":0.11,"radius":9.0,"color":Color("#fce4a8")})
                if int(shot["pierce"])<=0:
                    done=true
                    break
                shot["pierce"]=int(shot["pierce"])-1
        if done:
            bolts.remove_at(i)

func _hit_enemy(enemy: Dictionary, damage: float) -> void:
    if enemy["dead"]:
        return
    enemy["hp"] = float(enemy["hp"])-damage
    if enemy["boss"] and int(enemy["boss_number"])==active_boss:
        boss_hp = maxf(0.0,float(enemy["hp"]))
    if float(enemy["hp"])>0.0:
        return
    enemy["dead"]=true
    kills+=1
    if not enemy["boss"] and enemy["mode"]!="swarm":
        Tension.note_kill(tension,enemy["p"],player_pos,VIEW)
    _drop_xp(enemy["p"],float(enemy["xp"])*float(tension["share"]))
    if enemy["boss"]:
        _announce("BOSS DEFEATED: "+boss_name)
        if int(enemy["boss_number"])==6:
            _end_run(true)

func _drop_xp(at: Vector2, value: float) -> void:
    # Source dropXp: 260 pickup cap; fold oldest un-attracted Candy into new.
    var count := 0
    var oldest := -1
    for i in gems.size():
        count+=1
        if oldest<0 and not bool(gems[i].get("attracted",false)):
            oldest=i
    var total := value
    if count>=260 and oldest>=0:
        total+=float(gems[oldest]["value"])
        gems.remove_at(oldest)
    gems.append({
        "p":at,"v":Vector2(rng.range_float(-20.0,20.0),rng.range_float(-30.0,-10.0)),
        "age":0.0,"attracted":false,"value":total
    })
func _collect_gems(dt: float) -> void:
    # Source updatePickups: initial hop, 420 px/s pull, 7/s steer and
    # exp(-6dt) rest. Current mock upgrades affect magnet radius only.
    var magnet := 30.0+float(skills["magnet"])*19.0
    var steer := 1.0-exp(-7.0*dt)
    var rest := exp(-6.0*dt)
    for i in range(gems.size()-1,-1,-1):
        var gem: Dictionary = gems[i]
        gem["age"]=float(gem["age"])+dt
        var target := player_pos-Vector2(0.0,6.0)
        var pos: Vector2 = gem["p"]
        var velocity: Vector2 = gem["v"]
        if not bool(gem["attracted"]) and pos.distance_squared_to(target)<magnet*magnet:
            gem["attracted"]=true
            velocity=(pos-player_pos).normalized()*70.0
        if bool(gem["attracted"]):
            var heading: Vector2 = (target-pos).normalized()
            velocity+=(heading*420.0-velocity)*steer
        else:
            velocity*=rest
        pos+=velocity*dt
        gem["p"]=pos
        gem["v"]=velocity
        var reach:=PLAYER_RADIUS+5.0+velocity.length()*dt
        if bool(gem["attracted"]) and pos.distance_squared_to(target)<reach*reach:
            _gain_xp(float(gem["value"]))
            gems.remove_at(i)
func _gain_xp(value: float) -> void:
    xp += value
    while xp>=xp_needed:
        xp-=xp_needed
        level+=1
        xp_needed = float(PortLeveling.xp_for(level))
        pending_levels+=1
    if pending_levels>0 and state=="playing":
        _show_level_up()

func _show_level_up() -> void:
    state = "levelup"
    overlay_header.text = "LEVEL %d   -   Choose an upgrade" % level
    for node in choice_box.get_children():
        if node!=overlay_header:
            choice_box.remove_child(node)
            node.queue_free()
    var possible := []
    for key in UPGRADE_MAX:
        if int(skills[key])<int(UPGRADE_MAX[key]):
            possible.append(str(key))
    possible.shuffle()
    for i in mini(3,possible.size()):
        var id: String = possible[i]
        var button := Button.new()
        button.custom_minimum_size = Vector2(348,49)
        button.text = "%s  Lv.%d\n%s" % [UPGRADE_NAMES[id],int(skills[id])+1,UPGRADE_INFO[id]]
        button.pressed.connect(_choose_upgrade.bind(id))
        choice_box.add_child(button)
    overlay.show()

func _choose_upgrade(id: String) -> void:
    if state!="levelup":
        return
    skills[id]=int(skills[id])+1
    if id=="recover":
        player_max_hp+=12.0
        player_hp=minf(player_max_hp,player_hp+24.0)
    pending_levels-=1
    if pending_levels>0:
        _show_level_up()
    else:
        state="playing"
        overlay.hide()

func _move_hostile(dt: float) -> void:
    for i in range(hostile.size()-1,-1,-1):
        var shot: Dictionary = hostile[i]
        shot["p"] += shot["v"]*dt
        shot["life"] = float(shot["life"])-dt
        if float(shot["life"])<=0.0:
            hostile.remove_at(i)
            continue
        if (shot["p"] as Vector2).distance_squared_to(player_pos)<pow(float(shot["radius"])+PLAYER_RADIUS,2):
            _hurt_player(float(shot["damage"]))
            hostile.remove_at(i)

func _hurt_player(damage: float) -> void:
    if invincible>0.0 or state!="playing":
        return
    invincible=0.5
    player_hp=maxf(0.0,player_hp-damage)
    Tension.note_harm(tension,damage,player_max_hp)
    flashes.append({"p":player_pos,"ttl":0.3,"radius":18.0,"color":Color("#fa7c88")})
    if player_hp<=0.0:
        _end_run(false)

func _remove_dead() -> void:
    for i in range(enemies.size()-1,-1,-1):
        if enemies[i]["dead"]:
            enemies.remove_at(i)

func _refresh_hud() -> void:
    label_top.text = "SOURCE PORT TESTBED (NOT 1:1)   %02d:%02d / 15:00   x%d" % [int(time/60.0),int(time)%60,speed_multiplier]
    label_stats.text = "HP %d/%d   LV %d   XP %d/%d   Kills %d   Horde %d   Tension %d%%" % [ceili(player_hp),ceili(player_max_hp),level,int(xp),int(xp_needed),kills,enemies.size(),roundi(float(tension["level"])*100.0)]
    label_boss.text = "%s  %d / %d" % [boss_name,int(boss_hp),int(boss_max_hp)] if boss_hp>0.0 else "WASD move  |  TAB 4x test speed  |  ESC pause"
    label_notice.text = last_notice if notice_clock>0.0 else "Mock combat/content. Source wave, RNG, horde and geometry rules in progress."
    
func _end_overlay(title: String, messages: Array) -> void:
    overlay_header.text = title
    for child in choice_box.get_children():
        if child!=overlay_header:
            choice_box.remove_child(child)
            child.queue_free()
    for msg in messages:
        var label := Label.new()
        label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
        label.text = str(msg)
        choice_box.add_child(label)
    overlay.show()

func _end_run(won: bool) -> void:
    state = "won" if won else "dead"
    _end_overlay("RUN CLEARED" if won else "YOU FELL",[
        "%02d:%02d survived   |   %d enemies defeated" % [int(time/60.0),int(time)%60,kills],
        "Press R to restart."
    ])

func _draw() -> void:
    var min_x := floori((player_pos.x-VIEW.x*0.65)/40.0)
    var max_x := ceili((player_pos.x+VIEW.x*0.65)/40.0)
    var min_y := floori((player_pos.y-VIEW.y*0.65)/40.0)
    var max_y := ceili((player_pos.y+VIEW.y*0.65)/40.0)
    draw_rect(Rect2(Vector2(min_x*40.0,min_y*40.0),Vector2((max_x-min_x)*40.0,(max_y-min_y)*40.0)),Color("#242940"))
    for x in range(min_x,max_x+1):
        draw_line(Vector2(float(x)*40.0,float(min_y)*40.0),Vector2(float(x)*40.0,float(max_y)*40.0),Color("#2e3551"),1.0)
    for y in range(min_y,max_y+1):
        draw_line(Vector2(float(min_x)*40.0,float(y)*40.0),Vector2(float(max_x)*40.0,float(y)*40.0),Color("#2e3551"),1.0)
    for g in gems:
        if (g["p"] as Vector2).distance_squared_to(player_pos)>VIEW.length_squared():
            continue
        draw_colored_polygon(PackedVector2Array([g["p"]+Vector2(0,-4),g["p"]+Vector2(4,0),g["p"]+Vector2(0,4),g["p"]+Vector2(-4,0)]),Color("#83d9f5"))
    for enemy in enemies:
        if enemy["dead"]:
            continue
        var p: Vector2 = enemy["p"]
        var radius := float(enemy["radius"])
        if p.distance_squared_to(player_pos)>(VIEW.length()*0.70+radius)*(VIEW.length()*0.70+radius):
            continue
        var col: Color = enemy["color"]
        if enemy["boss"]:
            draw_circle(p,radius+6.0,Color("#362e4d"))
            draw_arc(p,radius+7.0,0.0,TAU,28,Color("#ffe2a0"),2.0)
        elif enemy["elite"]:
            draw_arc(p,radius+3.0,0.0,TAU,16,Color("#ff7e82"),2.0)
        draw_circle(p+Vector2(2.0,4.0),radius,Color(0.05,0.06,0.12,0.48))
        draw_circle(p,radius,col)
        draw_arc(p,radius,0.0,TAU,12,col.darkened(0.45),1.5)
        draw_circle(p+Vector2(-radius*0.22,-radius*0.20),maxf(2.0,radius*0.19),Color(1.0,1.0,1.0,0.70))
        if enemy["boss"] or enemy["elite"]:
            var hp_ratio := maxf(0.0,float(enemy["hp"])/float(enemy["max_hp"]))
            draw_rect(Rect2(p+Vector2(-radius,-radius-12.0),Vector2(radius*2.0,4.0)),Color("#241c2a"))
            draw_rect(Rect2(p+Vector2(-radius,-radius-12.0),Vector2(radius*2.0*hp_ratio,4.0)),Color("#df8375"))
    for shot in bolts:
        var p: Vector2 = shot["p"]
        var dir: Vector2 = (shot["v"] as Vector2).normalized()
        draw_line(p-dir*11.0,p,Color(0.64,0.92,1.0,0.38),3.0)
        draw_circle(p,4.4,Color("#dff9ff"))
    for shot in hostile:
        draw_circle(shot["p"],float(shot["radius"])+1.7,Color("#491e36"))
        draw_circle(shot["p"],float(shot["radius"]),Color("#ff6885"))
    for flash in flashes:
        draw_arc(flash["p"],float(flash["radius"])*(1.0-float(flash["ttl"])*0.5),0,TAU,20,flash["color"],2.0)
    var char_color := Color("#ffffff") if invincible<=0.0 or int(time*20.0)%2==0 else Color("#83a5cf")
    draw_circle(player_pos+Vector2(2.0,5.0),13.0,Color(0,0,0,0.45))
    draw_circle(player_pos,11.0,Color("#6d527e"))
    draw_circle(player_pos+Vector2(0,-2.0),9.0,char_color)
    draw_circle(player_pos+Vector2(-3.0,-4.0),2.0,Color("#2b345c"))
    draw_circle(player_pos+Vector2(3.0,-4.0),2.0,Color("#2b345c"))
    if int(skills["aura"])>0:
        draw_arc(player_pos,62.0,0,TAU,64,Color(0.52,0.89,1.0,0.45),2.0)
