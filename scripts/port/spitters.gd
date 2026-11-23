extends RefCounted
## Source: src/game/spitters.ts (MIT). Every value is from upstream.
const SPIT_FLAVORS := {
    "fire":{"visual":"fireball","speed":85.0,"charge":0.45,"count":1,"spread":0.2,"radius":4.0,"damage":1.15},
    "water":{"visual":"bubble","speed":72.0,"charge":0.45,"count":1,"spread":0.2,"radius":5.0,"damage":1.0},
    "poison":{"visual":"sludge","speed":70.0,"charge":0.5,"count":1,"spread":0.2,"radius":4.0,"damage":0.8,"puddle":{"radius":11.0,"ttl":2.6,"damage":0.5}},
    "electric":{"visual":"spark","speed":120.0,"charge":0.75,"count":1,"spread":0.16,"radius":3.0,"damage":1.0},
    "grass":{"visual":"seed","speed":80.0,"charge":0.45,"count":3,"spread":0.32,"radius":3.0,"damage":0.7},
    "orb":{"visual":"orb","speed":80.0,"charge":0.45,"count":1,"spread":0.2,"radius":4.0,"damage":1.0}
}
const SPITTERS := {
    "normal":{"from":180.0,"share":0.06,"alive":4,"every":5.0,"damage":0.8,"volley":[1,1]},
    "hard":{"from":150.0,"share":0.09,"alive":7,"every":3.8,"damage":1.15,"volley":[1,2]},
    "nightmare":{"from":120.0,"share":0.13,"alive":10,"every":2.6,"damage":1.15,"volley":[2,3]}
}
const SPIT_FROM := 120.0

static func flavor_for(types: Array) -> Dictionary:
    var first := str(types[0]) if not types.is_empty() else "normal"
    if first == "bug": first = "grass"
    return SPIT_FLAVORS.get(first,SPIT_FLAVORS["orb"])

static func has_flavor(types: Array) -> bool:
    var first := str(types[0]) if not types.is_empty() else "normal"
    return ["fire","water","poison","electric","grass","bug"].has(first)

## The original min-band depends on TRAITS.spitter.min (not ported here).
static func spit_band(view: Vector2, min_band: float, max_band: float) -> Dictionary:
    return {"min":minf(min_band,minf(view.x,view.y)*0.4),"max":max_band}

static func spitter_stride(distance: float, in_sight: bool, band: Dictionary, back_multiplier: float) -> float:
    return 1.0 if not in_sight or distance>float(band["max"]) else (-back_multiplier if distance<float(band["min"]) else 0.0)

static func volley_size(flavor: Dictionary, volley: Array, roll: float) -> int:
    return maxi(int(flavor["count"]),int(volley[0])+int(floor(roll*float(int(volley[1])-int(volley[0])+1))))

static func fan_offset(index: int, count: int, spread: float) -> float:
    return (float(index)-float(count-1)/2.0)*spread
