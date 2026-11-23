extends RefCounted
## Source: src/engine/rng.ts (MIT, Pedro Barretto 2026).
## The run's RNG is mulberry32, NOT Godot's RandomNumberGenerator.
## State is an unsigned 32-bit word and can be snapshotted.
const MASK32 := 0xffffffff
var state_a: int = 0

func _init(seed_value: int = 0) -> void:
    state_a = seed_value & MASK32

func seed_from_int(seed_value: int) -> void:
    state_a = seed_value & MASK32

func snapshot() -> Dictionary:
    return {"a": state_a}

func restore(data: Dictionary) -> void:
    state_a = int(data["a"]) & MASK32

func _imul32(a: int, b: int) -> int:
    # Low 32 bits of JS Math.imul; split operands into 16-bit halves
    # so intermediate products fit in signed 64-bit GDScript int.
    var low: int = (a & 0xffff) * (b & 0xffff)
    var cross: int = ((a >> 16) & 0xffff) * (b & 0xffff) + (a & 0xffff) * ((b >> 16) & 0xffff)
    return (low + ((cross & 0xffff) << 16)) & MASK32

func next_float() -> float:
    # Bit-for-bit integer transition of src/engine/rng.ts rngFrom().
    state_a = (state_a + 0x6d2b79f5) & MASK32
    var t: int = state_a
    t = _imul32(t ^ (t >> 15), t | 1)
    t = (t ^ ((t + _imul32(t ^ (t >> 7), t | 61)) & MASK32)) & MASK32
    return float((t ^ (t >> 14)) & MASK32) / 4294967296.0

func range_float(min_value: float, max_value: float) -> float:
    return min_value + next_float() * (max_value - min_value)

func chance(p: float) -> bool:
    return next_float() < p

func pick_index(count: int) -> int:
    assert(count > 0)
    return int(floor(next_float() * float(count)))

func weighted_index(entries: Array) -> int:
    # entries are dictionaries with numeric "weight" field
    var total := 0.0
    for entry in entries:
        total += float(entry["weight"])
    var roll := next_float() * total
    for i in entries.size():
        roll -= float(entries[i]["weight"])
        if roll <= 0.0:
            return i
    return entries.size() - 1

static func seed_from_string(value: String) -> int:
    # FNV-1a, equivalent to seedFrom for JavaScript UTF-16 code units.
    var h: int = 0x811c9dc5
    for i in value.length():
        h = _multiply32(h ^ value.unicode_at(i), 0x01000193)
    return h

static func _multiply32(a: int, b: int) -> int:
    var lo: int = (a & 0xffff) * (b & 0xffff)
    var cross: int = ((a >> 16) & 0xffff) * (b & 0xffff) + (a & 0xffff) * ((b >> 16) & 0xffff)
    return (lo + ((cross & 0xffff) << 16)) & MASK32

## Compatibility with Godot's RandomNumberGenerator API, backed by
## the SOURCE mulberry32 stream (these methods consume the same next_float).
var seed: int:
    get: return state_a
    set(value): state_a = value & MASK32

func randomize() -> void:
    state_a = int(Time.get_ticks_usec()) & MASK32

func randf() -> float:
    return next_float()

func randf_range(minimum: float, maximum: float) -> float:
    return range_float(minimum,maximum)

func randi_range(minimum: int, maximum: int) -> int:
    assert(maximum>=minimum)
    return minimum+int(floor(next_float()*float(maximum-minimum+1)))
