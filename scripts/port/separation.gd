extends RefCounted
## Function-level port of src/game/separation.ts (MIT, Pedro Barretto).
## Uses the same 32px grid, max 65536 cells, stable cell order,
## 0.8 * summed-radius overlap, stiffness 0.7 and mass-weighted push.
## Bodies: dictionaries {p:Vector2,radius:float,mass:float,...}.
const STIFFNESS := 0.7
const CELL := 32
const MAX_CELLS := 65536
const SKIP := 0
const PUSH := 1
const WALL := 2

static func separate(bodies: Array, pushes: Callable, solid: Callable, touch: Callable = Callable()) -> void:
    var count := bodies.size()
    if count == 0:
        return
    var kinds := PackedByteArray()
    kinds.resize(count)
    var xs := PackedFloat64Array()
    var ys := PackedFloat64Array()
    var rs := PackedFloat64Array()
    var cell_of := PackedInt32Array()
    var order := PackedInt32Array()
    xs.resize(count)
    ys.resize(count)
    rs.resize(count)
    cell_of.resize(count)
    order.resize(count)
    var x0 := INF
    var y0 := INF
    var x1 := -INF
    var y1 := -INF
    for i in count:
        var b: Dictionary = bodies[i]
        var pos: Vector2 = b["p"]
        var kind := SKIP
        if absf(pos.x)<1000000000.0 and absf(pos.y)<1000000000.0:
            if pushes.call(b):
                kind=PUSH
            elif solid.call(b):
                kind=WALL
        kinds[i]=kind
        if kind == SKIP:
            continue
        xs[i]=pos.x
        ys[i]=pos.y
        rs[i]=float(b["radius"])
        x0=minf(x0,pos.x)
        y0=minf(y0,pos.y)
        x1=maxf(x1,pos.x)
        y1=maxf(y1,pos.y)
    if x0>x1:
        return
    var cell := float(CELL)
    var cx0 := floori(x0/cell)
    var cy0 := floori(y0/cell)
    var w := floori(x1/cell)-cx0+1
    var h := floori(y1/cell)-cy0+1
    while w*h>MAX_CELLS:
        cell *= 2.0
        cx0=floori(x0/cell)
        cy0=floori(y0/cell)
        w=floori(x1/cell)-cx0+1
        h=floori(y1/cell)-cy0+1
    var starts := PackedInt32Array()
    starts.resize(w*h+1)
    starts.fill(0)
    for i in count:
        if kinds[i]==SKIP:
            continue
        var c := (floori(ys[i]/cell)-cy0)*w+floori(xs[i]/cell)-cx0
        cell_of[i]=c
        starts[c+1]+=1
    for c in w*h:
        starts[c+1]+=starts[c]
    for i in count:
        if kinds[i] != SKIP:
            var c: int = cell_of[i]
            order[starts[c]]=i
            starts[c]+=1
    for c in range(w*h,0,-1):
        starts[c]=starts[c-1]
    starts[0]=0
    for i in count:
        if kinds[i]!=PUSH:
            continue
        var e: Dictionary = bodies[i]
        if not pushes.call(e):
            continue
        var radius := rs[i]
        var ex := xs[i]
        var ey := ys[i]
        var reach := radius*2.0
        var ca := maxi(0,floori((ex-reach)/cell)-cx0)
        var cb := mini(w-1,floori((ex+reach)/cell)-cx0)
        var ra := maxi(0,floori((ey-reach)/cell)-cy0)
        var rb := mini(h-1,floori((ey+reach)/cell)-cy0)
        for row in range(ra,rb+1):
            var last: int = starts[row*w+cb+1]
            for n in range(starts[row*w+ca],last):
                var j: int = order[n]
                var other: int = kinds[j]
                if other==SKIP or j==i or (other==PUSH and j<i and radius<=rs[j]*1.5):
                    continue
                var dx := ex-xs[j]
                var dy := ey-ys[j]
                var minimum := (radius+rs[j])*0.8
                var d2 := dx*dx+dy*dy
                if d2>=minimum*minimum:
                    continue
                var o: Dictionary = bodies[j]
                if other==WALL:
                    if not solid.call(o):
                        continue
                elif not pushes.call(o):
                    continue
                var both := other==PUSH
                if touch.is_valid():
                    touch.call(e,o)
                    if both:
                        touch.call(o,e)
                if d2==0.0:
                    continue
                var d := sqrt(d2)
                var share := ((minimum-d)/d/(float(e["mass"])+float(o["mass"])))*STIFFNESS
                var pe := share*float(o["mass"])
                ex+=dx*pe
                ey+=dy*pe
                e["p"]=Vector2(ex,ey)
                if not both:
                    continue
                var po := share*float(e["mass"])
                var p: Vector2 = o["p"]
                p.x-=dx*po
                p.y-=dy*po
                o["p"]=p
                xs[j]=p.x
                ys[j]=p.y
        xs[i]=ex
        ys[i]=ey
