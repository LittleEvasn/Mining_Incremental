extends RefCounted
## COMPATIBILITY ONLY. These are the old prototype's 19 fictional species.
## They are NOT the original game's species definitions. The original data
## must replace this bridge before claiming combat/roster parity.
const Mock = preload("res://scripts/waves.gd")

static func placeholder_catalog() -> Dictionary:
    var output := {}
    for id in Mock.SPECIES:
        var def: Dictionary = Mock.SPECIES[id].duplicate()
        def["types"]=[]
        def["trait"]=""
        def["rarity"]=1.0
        def["mass"]=1.0
        output[id]=def
    # The original 4:30 ring uses a single kamikaze species (20 HP/50 speed/9 dmg).
    # Temporary anonymous ID preserves its EVENT identity; its trait AI
    # remains unported and must never be called fully implemented.
    output["fixed_ring_species"]={
        "tier":2,"hp":20.0,"speed":50.0,"damage":9.0,
        "xp":2.0,"mass":0.9,"radius":10.0,"rarity":1.0,
        "trait":"kamikaze","types":["electric"],"color":Color("#ecc35f")
    }
    return output
