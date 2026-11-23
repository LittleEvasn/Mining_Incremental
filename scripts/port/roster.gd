extends RefCounted
## Algorithmic port of src/game/roster.ts (MIT, Pedro Barretto).
## A real species catalog must provide tier, types, speed, rarity and trait
## for each source species; NO guessed "Pokemon-like" species are generated here.
const Waves = preload("res://scripts/port/waves.gd")
const Rng = preload("res://scripts/port/rng.gd")
const FRESH := 4.0
const CARRIED := 3.0
const TRAIT_CAP := 1
const TRAIT_FROM := 1
const TRAIT_ALIVE := 6
const TRAIT_SPAWN := 1.0
const TRAIT_ODDS := 6.0
const FLAVOR_ODDS := 3.0
const AFFINITY_ODDS := 3.0
const SPIT_FROM := 120.0

static func has_trait(catalog: Dictionary, id: String) -> bool:
    return str(catalog[id].get("trait","")) != ""

static func has_flavor(def: Dictionary) -> bool:
    var types: Array = def.get("types",[])
    if types.is_empty(): return false
    return ["fire","water","poison","electric","grass","bug"].has(str(types[0]))

static func is_flyer(def: Dictionary) -> bool:
    var types: Array = def.get("types",[])
    return types.has("flying")

static func first_nonempty(candidates: Array) -> Array:
    for pool in candidates:
        if not pool.is_empty():
            return pool
    return []

static func _tiered(catalog: Dictionary) -> Array:
    var values: Array = []
    for id in catalog:
        var d: Dictionary = catalog[id]
        if d.has("tier"):
            values.append(str(id))
    return values

static func _of_tier(catalog: Dictionary, tiered: Array, tier: int, allow_traits: bool, used: Dictionary) -> Array:
    var all: Array = []
    for id in tiered:
        var d: Dictionary = catalog[id]
        if int(d["tier"])==tier and (allow_traits or not has_trait(catalog,id)):
            all.append(id)
    var fresh: Array = []
    for id in all:
        if not used.has(id):
            fresh.append(id)
    if not fresh.is_empty(): return fresh
    if not all.is_empty(): return all
    var fallback: Array = []
    for id in tiered:
        if not used.has(id) and (allow_traits or not has_trait(catalog,id)):
            fallback.append(id)
    return fallback

static func _draw_one(rng: Rng, catalog: Dictionary, ids: Array, stage_index: int) -> String:
    # drawOne(...) = weightedPick(max(0,weight)).
    # Optional stage weight is a catalog-supplied value; default 1.
    assert(not ids.is_empty(), "The source roster cannot draw from an empty pool.")
    var weights: Array = []
    var total := 0.0
    for id in ids:
        var d: Dictionary = catalog[id]
        var factors: Dictionary = d.get("stage_weights",{})
        var stage_weight := float(factors.get(stage_index,1.0))
        var value := maxf(0.0,stage_weight*(TRAIT_ODDS if has_trait(catalog,id) else 1.0)*float(d.get("rarity",1.0)))
        weights.append(value)
        total += value
    var roll := rng.next_float()*(total if total>0.0 else float(ids.size()))
    for i in ids.size():
        roll -= float(weights[i]) if total>0.0 else 1.0
        if roll <= 0.0:
            return str(ids[i])
    return str(ids.back())

static func _pick(rng: Rng, pool: Array) -> String:
    assert(not pool.is_empty(), "Cannot draw from an empty original roster selection.")
    return str(pool[rng.pick_index(pool.size())])

static func _met_by(catalog: Dictionary, tiered: Array, casts: Array, stage_index: int, tier: int) -> Array:
    var met := {}
    for j in range(stage_index+1):
        for id in casts[j]["carried"]:
            met[id]=true
        for id in casts[j]["fresh"]:
            met[id]=true
    var result: Array = []
    for id in tiered:
        if met.has(id) and int(catalog[id]["tier"])==tier and not has_trait(catalog,id):
            result.append(id)
    return result

static func draw_roster(rng: Rng, catalog: Dictionary, stages: Array = [], events: Array = []) -> Dictionary:
    if stages.is_empty(): stages = Waves.STAGES
    if events.is_empty(): events = Waves.EVENTS
    var used := {}
    var tiered := _tiered(catalog)
    var previous: Array = []
    var casts: Array = []
    for stage_index in stages.size():
        var stage: Dictionary = stages[stage_index]
        var open: Array = stage["cast"].duplicate()
        var carried: Array = []
        for j in range(previous.size()-1,-1,-1):
            if carried.size()>=int(stage["cast"].size())-int(stage["fresh"]):
                break
            var id: String = previous[j]
            var tier := int(catalog[id].get("tier",1))
            if not open.has(tier):
                continue
            open.erase(tier)
            carried.push_front(id)
        var trait_room := TRAIT_CAP if stage_index>=TRAIT_FROM else 0
        for id in carried:
            if has_trait(catalog,id):
                trait_room-=1
        var fresh: Array = []
        for tier_value in open:
            var candidates := _of_tier(catalog,tiered,int(tier_value),trait_room>0,used)
            var id := _draw_one(rng,catalog,candidates,stage_index)
            used[id]=true
            fresh.append(id)
            if has_trait(catalog,id):
                trait_room-=1
        previous = carried+fresh
        casts.append({"carried":carried,"fresh":fresh})
    var event_species: Array = []
    for event in events:
        if event["kind"]=="boss":
            event_species.append("")
            continue
        if event.has("enemy"):
            event_species.append(str(event["enemy"]))
            continue
        var stage_index := Waves.stage_index_at(float(event["at"]))
        var tier := int(event["tier"])
        var met := _met_by(catalog,tiered,casts,stage_index,tier)
        if event["kind"]=="ring":
            if not met.is_empty():
                event_species.append(_pick(rng,met))
            else:
                var ring_species := _draw_one(rng,catalog,_of_tier(catalog,tiered,tier,false,used),stage_index)
                used[ring_species]=true
                event_species.append(ring_species)
            continue
        var flyers: Array = []
        for id in met:
            if is_flyer(catalog[id]):
                flyers.append(id)
        if not flyers.is_empty():
            event_species.append(_pick(rng,flyers))
            continue
        var wild_flyers: Array = []
        for id in _of_tier(catalog,tiered,tier,false,used):
            if is_flyer(catalog[id]):
                wild_flyers.append(id)
        if not wild_flyers.is_empty():
            var pick_id := _draw_one(rng,catalog,wild_flyers,stage_index)
            used[pick_id]=true
            event_species.append(pick_id)
            continue
        if not met.is_empty():
            var fastest: String = met[0]
            for id in met:
                if float(catalog[id]["speed"])>float(catalog[fastest]["speed"]):
                    fastest=id
            event_species.append(fastest)
            continue
        var drawn := _draw_one(rng,catalog,_of_tier(catalog,tiered,tier,false,used),stage_index)
        used[drawn]=true
        event_species.append(drawn)
    var runners: Array = []
    for i in casts.size():
        var plain: Array = []
        for id in casts[i]["fresh"]:
            if not has_trait(catalog,id):
                plain.append(id)
        runners.append(_pick(rng,plain) if i>=int(Waves.RUNNER["from"]) and not plain.is_empty() else "")
    var trio := _pick(rng,Waves.TRIO_IDS)
    var mythical := _pick(rng,Waves.MYTHICALS)
    var spitters: Array = []
    var first_spitter := Waves.stage_index_at(SPIT_FROM)
    for i in casts.size():
        if i<first_spitter:
            spitters.append("")
            continue
        var stage: Dictionary = stages[i]
        var reserved := {}
        for id in casts[i]["carried"]+casts[i]["fresh"]:
            reserved[id]=true
        var lowest_tier := 999
        for tier_value in stage["cast"]:
            lowest_tier = mini(lowest_tier,int(tier_value))
        var alternatives: Array = []
        for id in _of_tier(catalog,tiered,lowest_tier,false,used):
            if not reserved.has(id):
                alternatives.append(id)
        if alternatives.is_empty():
            spitters.append("")
            continue
        var weights: Array = []
        var total := 0.0
        for id in alternatives:
            var def: Dictionary = catalog[id]
            var value := float(def.get("rarity",1.0))*(FLAVOR_ODDS if has_flavor(def) else 1.0)
            var factors: Dictionary = def.get("stage_weights",{})
            value *= float(factors.get(i,1.0))
            weights.append(value)
            total += value
        var roll := rng.next_float()*total
        var choice := str(alternatives.back())
        for index in alternatives.size():
            roll -= float(weights[index])
            if roll<=0.0:
                choice=str(alternatives[index])
                break
        spitters.append(choice)
        used[choice]=true
    var output_stages: Array = []
    for i in casts.size():
        var pool: Array = []
        for id in casts[i]["carried"]:
            pool.append({"id":id,"weight":TRAIT_SPAWN if has_trait(catalog,id) else CARRIED})
        for id in casts[i]["fresh"]:
            var weight := TRAIT_SPAWN if has_trait(catalog,id) else (float(Waves.RUNNER["weight"]) if id==runners[i] else FRESH)
            pool.append({"id":id,"weight":weight})
        output_stages.append(pool)
    var event_result: Array = []
    for i in events.size():
        var event: Dictionary = events[i]
        event_result.append(Waves.boss_of(event,trio,mythical) if event["kind"]=="boss" else event_species[i])
    return {"stages":output_stages,"events":event_result,"runners":runners,"spitters":spitters,"trio":trio,"mythical":mythical}

static func pick_spawn(rng: Rng, pool: Array, catalog: Dictionary, traits_alive: int, affinity_types: Array = []) -> String:
    var total := 0.0
    for entry in pool:
        var id: String = str(entry["id"])
        var weight := float(entry["weight"])
        if traits_alive>=TRAIT_ALIVE and has_trait(catalog,id):
            continue
        var home := false
        var types: Array = catalog[id].get("types",[])
        for t in affinity_types:
            if types.has(t):
                home=true
                break
        total += weight*(AFFINITY_ODDS if home else 1.0)
    if total<=0.0:
        return ""
    var roll := rng.next_float()*total
    var last := ""
    for entry in pool:
        var id: String = str(entry["id"])
        var weight := float(entry["weight"])
        if traits_alive>=TRAIT_ALIVE and has_trait(catalog,id):
            continue
        var home := false
        var types: Array = catalog[id].get("types",[])
        for t in affinity_types:
            if types.has(t):
                home=true
                break
        last=id
        roll-=weight*(AFFINITY_ODDS if home else 1.0)
        if roll<=0.0:
            return id
    return last
