extends RefCounted
## Pure functions from src/game/leveling.ts (MIT).
## offerPool/rollOffers require complete move, evolution and item data.
## We do NOT manufacture substitute offers here.
const MAX_MOVES := 6
const MAX_ITEMS := 6
const UPGRADE_WEIGHT := 1.3
const OFFER_RARITY := {"rare":0.1,"shiny":1.0/64.0}
const DM = preload("res://scripts/port/dmath.gd")

static func xp_for(level: int) -> int:
    return int(floor(5.0+float(level-1)*9.0+maxf(0.0,float(level-20))*6.0+maxf(0.0,float(level-40))*10.0))

static func gain_xp(player: Dictionary, amount: float, growth: float = 1.0) -> void:
    player["xp"] = float(player["xp"])+amount*growth
    while float(player["xp"])>=float(player["xp_next"]):
        player["xp"] = float(player["xp"])-float(player["xp_next"])
        player["level"]=int(player["level"])+1
        player["xp_next"]=xp_for(int(player["level"]))
        player["pending_levelups"]=int(player["pending_levelups"])+1

static func shiny_offer_odds(shiny_charm: int) -> float:
    return float(OFFER_RARITY["shiny"])*(2.0 if shiny_charm>0 else 1.0)

## Port of source withRarity (rareLevel requires full move/item catalog).
## This function only decides the rarity roll; if a rare level cannot be
## resolved, source's rareLevel must be provided by the content port.
static func rarity_roll(offer_kind: String, roll: float, shiny_odds: float, extra_rare: float = 0.0) -> String:
    if offer_kind!="move" and offer_kind!="item":
        return "common"
    if roll<shiny_odds:
        return "shiny"
    return "rare_candidate" if roll < shiny_odds+float(OFFER_RARITY["rare"])+extra_rare else "common"
