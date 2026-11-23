extends RefCounted
## Deterministic numerical rules from src/engine/dmath.ts (MIT).
## Source uses hand-written kernels for cross-platform replay determinism.
const M_PI := PI
const HALF_PI := M_PI / 2.0
const HALF_PI_HI := 1.5707963267341256
const HALF_PI_LO := 6.077100506506192e-11
const TAN_PI_12 := 0.2679491924311227
const SQRT3 := 1.7320508075688772
const LN2 := 0.6931471805599453

static func js_round(x: float) -> float:
    var f := floor(x)
    return f + 1.0 if x - f >= 0.5 else f

static func _sin_kernel(x: float) -> float:
    var z := x*x
    return x*(1.0+z*(-1.0/6.0+z*(1.0/120.0+z*(-1.0/5040.0+z*(1.0/362880.0+z*(-1.0/39916800.0+z*(1.0/6227020800.0+z*(-1.0/1307674368000.0))))))))

static func _cos_kernel(x: float) -> float:
    var z := x*x
    return 1.0+z*(-1.0/2.0+z*(1.0/24.0+z*(-1.0/720.0+z*(1.0/40320.0+z*(-1.0/3628800.0+z*(1.0/479001600.0+z*(-1.0/87178291200.0+z*(1.0/20922789888000.0))))))))

static func _reduce(x: float) -> Dictionary:
    var n := int(js_round(x / HALF_PI))
    var r := x - n * HALF_PI_HI - n * HALF_PI_LO
    return {"r":r, "quadrant": posmod(n, 4)}

static func d_sin(x: float) -> float:
    var data := _reduce(x)
    var r: float = data["r"]
    match int(data["quadrant"]):
        0: return _sin_kernel(r)
        1: return _cos_kernel(r)
        2: return -_sin_kernel(r)
        _: return -_cos_kernel(r)

static func d_cos(x: float) -> float:
    var data := _reduce(x)
    var r: float = data["r"]
    match int(data["quadrant"]):
        0: return _cos_kernel(r)
        1: return -_sin_kernel(r)
        2: return -_cos_kernel(r)
        _: return _sin_kernel(r)

static func _atan_kernel(x: float) -> float:
    var z := x*x
    var sum := 0.0
    for k in range(11, -1, -1):
        sum = sum*z+(1.0 if k % 2 == 0 else -1.0)/float(2*k+1)
    return x*sum

static func _atan_positive(x: float) -> float:
    if x > 1.0: return HALF_PI-_atan_positive(1.0/x)
    if x > TAN_PI_12: return M_PI/6.0 + _atan_kernel((x*SQRT3-1.0)/(x+SQRT3))
    return _atan_kernel(x)

static func d_atan(x: float) -> float:
    return -_atan_positive(-x) if x < 0.0 else _atan_positive(x)

static func d_atan2(y: float, x: float) -> float:
    if x == 0.0: return HALF_PI if y > 0.0 else (-HALF_PI if y < 0.0 else 0.0)
    var a := d_atan(y/x)
    if x > 0.0: return a
    return a+M_PI if y >= 0.0 else a-M_PI

static func d_hypot(x: float, y: float) -> float:
    return sqrt(x*x+y*y)

static func d_pow_int(base: float, exponent: int) -> float:
    var result := 1.0
    var b := 1.0/base if exponent < 0 else base
    for i in absi(exponent):
        result *= b
    return result

static func d_exp(x: float) -> float:
    if x > 700.0: return INF
    if x < -700.0: return 0.0
    var k := int(js_round(x/LN2))
    var r := x-float(k)*LN2
    var sum := 1.0
    for n in range(14,0,-1):
        sum = 1.0 + sum*r/float(n)
    return sum*d_pow_int(2.0,k)

static func d_log(x: float) -> float:
    if not x > 0.0: return -INF if x == 0.0 else NAN
    var m := x
    var k := 0
    while m >= sqrt(2.0):
        m /= 2.0
        k += 1
    while m < sqrt(0.5):
        m *= 2.0
        k -= 1
    var z := (m-1.0)/(m+1.0)
    var z2 := z*z
    var sum := 0.0
    for n in range(12,-1,-1):
        sum = sum*z2 + 1.0/float(2*n+1)
    return float(k)*LN2+2.0*z*sum

static func d_pow(base: float, exponent: float) -> float:
    return d_exp(exponent*d_log(base))

static func sq(x: float) -> float:
    return x*x
