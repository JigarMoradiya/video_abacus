# Toy Train Valley (E13).  blender -b -P tools/blender/train_real.py -- <out.png> <any> <wide|tall> <base|train|front(wide)|pineL|pineR> <samples>
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "kit.py")).read())
sky(["#FDF0DA", "#D8EAF4", "#A2CDF2", "#66A8EA", "#2A70C6"], "#FFFFFF", (1.0, 0.93, 0.8), 4.4, 48, -38)

grass = noisy("grass", "#4A7C22", "#86B43A", 0.6, 0.85, 0.8)
rock = noisy("rock", "#5A5450", "#918880", 0.05, 0.95, 1.0); snow = noisy("snow", "#D8E2EE", "#FFFFFF", 0.1, 0.6, 0.4)
hazeg = noisy("hazeg", "#5C8C62", "#7EA870", 0.08, 1.0, 0.3)
stone = noisy("stone", "#8A7A64", "#C2B094", 1.6, 0.9, 1.0); stone2 = noisy("stone2", "#76664F", "#A8967A", 1.6, 0.9, 1.0)
wood = grain("wood", "#4A2C16", "#8A5A30", "#B4804A", (0.55, 13, 13), 0.5, 0.55)
iron = mk("iron", "#2E2E32", 0.4, 0.85); brass = mk("brass", "#E2B34A", 0.22, 1.0)
red = mk("red", "#C22A1E", 0.3, coat=0.7); blue = mk("blue", "#1E4FA8", 0.3, coat=0.7); green = mk("green", "#1E7A44", 0.3, coat=0.7)
cream = noisy("cream", "#EADBB8", "#FBF1D6", 8, 0.6, 0.1); white = mk("white", "#F6F1E6", 0.5); black = mk("black", "#14100E", 0.35)
window = glow("window", "#FFD98A", 0.6)

box((6000, 6000, 0.1), (0, 3000, -0.08), grass, 0)
# ---------- mountains with snow caps, then forested hills
def mountain(px, d, rx, h, seed):
    def f(bm):
        n = 90; g = []
        for j in range(n + 1):
            row = []
            for i in range(n + 1):
                u = i / n * 2 - 1; v = j / n * 2 - 1; rr = math.sqrt(u * u + v * v)
                z = max(0, 1 - rr) ** 1.25 * h * (0.95 + 0.45 * noise.fractal(Vector((u * 3 + seed, v * 3, 0.4)), 1, 2, 5))
                row.append(bm.verts.new((u * rx, v * rx * 0.6, z - 0.3)))
            g.append(row)
        for j in range(n):
            for i in range(n):
                fc = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
                mz = sum(v.co.z for v in fc.verts) / 4
                fc.material_index = 1 if mz > h * (0.52 + 0.1 * noise.fractal(fc.verts[0].co * 0.03, 1, 2, 3)) else 0
    me = bmm(f); me.materials.append(rock); me.materials.append(snow); obj(me, None, (X(SX(px), d), d, 0))
mountain(230, 800, 190, 100, 1); mountain(760, 950, 210, 78, 5); mountain(1220, 850, 180, 92, 9); mountain(1760, 780, 200, 112, 13)
def hill(px, d, rx, ry, h, m): ico(1.0, (X(SX(px), d), d, -h * 0.12), m, 6, (rx, ry, h), 0.12)
hill(150, 300, 55, 30, 15, hazeg); hill(800, 340, 70, 30, 10, hazeg); hill(1650, 290, 60, 30, 16, hazeg)

# ---------- pines: stacked needle cones
needle = [leaf_mesh(noisy("needle%d" % i, a, b, 4.0, 0.6, 0.2)) for i, (a, b) in enumerate([("#1C4A22", "#3C7A34"), ("#245A28", "#549040")])]
trunk = noisy("trunk", "#3A2614", "#6E4E2E", 6)
def pine(x, y, h, n=520, z0=0.0):
    tube(Vector((x, y, z0)), Vector((x, y, z0 + h * 0.9)), h * 0.035, h * 0.01, trunk, 8)
    for i in range(n):
        t = random.random() ** 0.8; rad = (1 - t) * h * 0.27 * random.uniform(0.55, 1.05) + 0.02
        a = random.uniform(0, math.tau); z = z0 + h * (0.14 + 0.86 * t)
        instance(needle[random.randrange(2)], (x + rad * math.cos(a), y + rad * math.sin(a), z), (random.uniform(-0.5, 0.2), random.uniform(-0.4, 0.4), a - math.pi / 2), (h * 0.07, h * 0.12, h * 0.07))
for i in range(80):
    d = random.uniform(95, 190); px = random.uniform(-100, 2020)
    pine(X(SX(px), d), d, random.uniform(3.0, 6.0), 130)

# ---------- stone arch viaduct with rails, and the steam train on it (its own layer)
VD = 58.0; DECK = 4.3
span = 5.2
x = -38.0
while x < 38:
    box((1.1, 2.0, DECK), (x, VD, DECK / 2 - 0.3), stone, 0.06)
    cx = x + span / 2; rad = (span - 1.1) / 2; spring = DECK - 0.75 - rad
    for i in range(15):
        a0 = i / 15 * math.pi; a1 = (i + 1) / 15 * math.pi; am = (a0 + a1) / 2
        px_ = cx - rad * math.cos(am); pz = spring + rad * math.sin(am)
        top = DECK - 0.3
        box((rad * math.pi / 15 * 1.25, 1.9, max(0.2, top - pz)), (px_, VD, (top + pz) / 2), stone if i % 2 else stone2, 0.04)
        box((0.45, 2.05, 0.42), (cx - (rad + 0.05) * math.cos(am), VD, spring + (rad + 0.05) * math.sin(am)), stone2, 0.05, (0, am - math.pi / 2, 0))
    x += span
box((80, 2.3, 0.3), (0, VD, DECK - 0.15), stone2, 0.04)
for yy in (-0.45, 0.45): box((80, 0.08, 0.1), (0, VD + yy, DECK + 0.06), iron, 0)
before = set(sc.collection.objects)
def wheel(x, z, rad, y=VD - 0.62):
    lathe([(rad, -0.06), (rad, 0.06)], black, (x, y, z), 28, False, (math.pi / 2, 0, 0))
    lathe([(rad * 0.35, -0.09), (rad * 0.3, 0.09)], brass, (x, y, z), 20, False, (math.pi / 2, 0, 0))
base_z = DECK + 0.12
def car(cx, body, w):
    box((w, 1.3, 0.22), (cx, VD, base_z + 0.55), black, 0.04)
    box((w - 0.2, 1.25, 1.15), (cx, VD, base_z + 1.23), body, 0.12)
    box((w - 0.05, 1.45, 0.18), (cx, VD, base_z + 1.9), cream, 0.08)
    for k in range(3): box((w * 0.17, 0.06, 0.5), (cx + (k - 1) * w * 0.25, VD - 0.65, base_z + 1.38), window, 0.03)
    for k in (-0.32, 0.32): wheel(cx + k * w, base_z + 0.36, 0.33)
# engine facing left (it travels left)
ex = X(SX(1330), VD)
box((3.6, 1.3, 0.22), (ex + 0.2, VD, base_z + 0.55), black, 0.04)
lathe([(0.62, -1.3), (0.62, 1.3)], red, (ex - 0.45, VD, base_z + 1.22), 40, True, (0, math.pi / 2, 0))
for k in (-1.2, -0.3, 0.6): lathe([(0.65, -0.06), (0.65, 0.06)], brass, (ex + k, VD, base_z + 1.22), 40, False, (0, math.pi / 2, 0))
lathe([(0.5, 0), (0.04, 0.45)], black, (ex - 1.75, VD, base_z + 1.22), 40, False, (0, -math.pi / 2, 0))
lathe([(0.2, 0), (0.18, 0.55), (0.34, 0.95), (0.36, 1.05)], black, (ex - 1.3, VD, base_z + 1.75), 32)
lathe([(0.22, 0), (0.22, 0.2), (0.001, 0.38)], brass, (ex - 0.35, VD, base_z + 1.75), 32)
box((1.4, 1.35, 1.75), (ex + 1.5, VD, base_z + 1.5), red, 0.1); box((1.7, 1.6, 0.2), (ex + 1.5, VD, base_z + 2.45), black, 0.08)
box((0.8, 0.06, 0.65), (ex + 1.5, VD - 0.69, base_z + 1.8), window, 0.03)
for k, rad in [(-1.2, 0.3), (-0.45, 0.3), (0.55, 0.5), (1.6, 0.5)]: wheel(ex + k, base_z + rad + 0.02, rad)
for a, b in [((-1.9, 0.5), (-2.35, 0.08)), ((-2.35, 0.08), (-1.7, 0.08))]:
    tube(Vector((ex + a[0], VD - 0.3, base_z + a[1])), Vector((ex + b[0], VD - 0.3, base_z + b[1])), 0.07, 0.07, brass, 8)
car(ex + 4.2, blue, 3.2); car(ex + 7.7, green, 3.2); car(ex + 11.2, blue, 3.2)
TRAIN = set(sc.collection.objects) - before
print("FUNNEL", pixel(Vector((ex - 1.3, VD, base_z + 2.9))))

# ---------- station: plank platform, little house, signal, luggage, bench
planks = [grain("pl%d" % i, *c, scale=(0.55, 13, 13), rough=0.5, bump=0.55) for i, c in enumerate([("#5A3A20", "#9A6C40", "#C29060"), ("#6A4626", "#AA7A48", "#D0A06A"), ("#4E321C", "#8A603A", "#B4885A")])]
y = 3.0
while y < EDGE_D:
    wd_ = min(1.05, EDGE_D - y); x = -22 - random.uniform(0, 5)
    while x < 22:
        L = random.uniform(5, 9)
        box((L - 0.035, wd_ - 0.045, 0.3), (x + L / 2, y + wd_ / 2, -0.15), random.choice(planks), 0.025)
        x += L
    y += wd_
box((50, 0.3, 0.14), (0, EDGE_D + 0.05, 0.04), cream, 0.04)
def station(px, d, s):
    x = X(px, d); yaw = 0
    box((5.6 * s, 3.0 * s, 3.2 * s), (x, d, 1.6 * s), cream, 0.05)
    for k in (-1, 1): box((3.5 * s, 3.6 * s, 0.2 * s), (x + k * 1.55 * s, d, 3.85 * s), red, 0.05, (0, k * math.radians(25), 0))
    mesh([(x - 2.85 * s, d - 1.52 * s, 3.2 * s), (x + 2.85 * s, d - 1.52 * s, 3.2 * s), (x, d - 1.52 * s, 4.5 * s)], [(0, 1, 2)], cream)
    box((1.1 * s, 0.1, 2.0 * s), (x, d - 1.52 * s, 1.0 * s), green, 0.04)
    for k in (-1.8, 1.8):
        box((1.1 * s, 0.08, 1.1 * s), (x + k * s, d - 1.52 * s, 1.9 * s), window, 0.02)
        for zz in (1.35, 1.9, 2.45): box((1.3 * s, 0.12, 0.09 * s), (x + k * s, d - 1.55 * s, zz * s), white, 0.01)
        for xx in (-0.6, 0.0, 0.6): box((0.09 * s, 0.12, 1.2 * s), (x + (k + xx) * s, d - 1.55 * s, 1.9 * s), white, 0.01)
    lathe([(0.45 * s, -0.08), (0.45 * s, 0.08)], white, (x, d - 1.56 * s, 3.55 * s), 32, False, (math.pi / 2, 0, 0))
    tube(Vector((x, d - 1.66 * s, 3.55 * s)), Vector((x, d - 1.66 * s, 3.9 * s)), 0.035, 0.035, black, 6)
    tube(Vector((x, d - 1.66 * s, 3.55 * s)), Vector((x + 0.25 * s, d - 1.66 * s, 3.55 * s)), 0.035, 0.035, black, 6)
def signal(px, d, s):
    x = X(px, d)
    tube(Vector((x, d, 0)), Vector((x, d, 3.6 * s)), 0.09 * s, 0.07 * s, iron, 12)
    box((0.5 * s, 0.3 * s, 1.05 * s), (x, d, 3.9 * s), black, 0.1)
    for k, m in enumerate([glow("sr", "#FF2A1A", 2.5), glow("sg", "#2AE06A", 2.5)]): ico(0.15 * s, (x, d - 0.18 * s, (4.17 - k * 0.52) * s), m, 3)
def case(px, d, s, m, dz=0.0, yaw=0.0):
    x = X(px, d)
    box((1.1 * s, 0.5 * s, 0.7 * s), (x, d, 0.36 * s + dz), m, 0.1 * s, (0, 0, yaw))
    for k in (-0.3, 0.3): box((0.1 * s, 0.53 * s, 0.73 * s), (x + k * s, d, 0.36 * s + dz), brass, 0.02, (0, 0, yaw))
    tube(Vector((x - 0.18 * s, d, 0.78 * s + dz)), Vector((x + 0.18 * s, d, 0.78 * s + dz)), 0.04 * s, 0.04 * s, black, 8)
leather = noisy("leather", "#6A3214", "#9A5024", 14, 0.5, 0.3); teal = noisy("teal", "#14655E", "#1F8A7E", 14, 0.45, 0.2)
x = -16.0
while x < 16:
    box((0.16, 0.12, 0.85), (x, EDGE_D + 0.9, 0.42), white, 0.02); x += 1.5
for z in (0.55, 0.8): box((32, 0.07, 0.09), (0, EDGE_D + 0.95, z), white, 0.015)
if not TALL:
    before = set(sc.collection.objects)
    station(SX(215), 34, 1.0); signal(1760, EDGE_D - 0.5, 0.62)
    FRONT = set(sc.collection.objects) - before
    d0 = near(930); case(210, d0, 1.15, leather, 0, 0.12); case(200, d0, 0.85, teal, 0.8, -0.1); case(340, near(985), 0.8, red, 0, -0.3)
    case(1800, near(915), 1.0, teal, 0, -0.25); case(1720, near(975), 0.75, leather, 0, 0.3)
else:
    signal(1020, EDGE_D - 0.5, 0.55); case(100, near(1240), 0.6, leather, 0, 0.2); case(985, near(1235), 0.55, teal, 0, -0.2)
# flowers and tufts beyond the platform
blade = [noisy("tuft%d" % i, a, b, 3.0, 0.6, 0.2) for i, (a, b) in enumerate([("#3C7A1C", "#6FAE30"), ("#548C22", "#96C23C")])]
fl = [mk("fl%d" % i, c, 0.6) for i, c in enumerate(["#FFFFFF", "#FFD21E", "#FF6FA0", "#B47BFF"])]
for i in range(700):
    d = random.uniform(EDGE_D + 1.0, EDGE_D + 22); x = random.uniform(-0.6, 0.6) * d
    if i % 2: ico(0.09, (x, d, 0.18), fl[random.randrange(4)], 1, (1, 1, 0.6))
    else:
        for k in range(7):
            bx = x + random.uniform(-0.2, 0.2); mesh([(bx - 0.02, d, 0), (bx + 0.02, d, 0), (bx + random.uniform(-0.1, 0.1), d, random.uniform(0.18, 0.4))], [(0, 1, 2)], blade[k % 2])

GROUPS = {"train": TRAIN}
# drawn again over the train, so it passes behind the house; only as its own layer, the base plate keeps them
if LAYER == "front": GROUPS["front"] = FRONT
def framing(px, row, key, h):
    before = set(sc.collection.objects); d = EDGE_D + 3; x = X(px, d)
    pine(x, d, h, 3200)
    GROUPS[key] = set(sc.collection.objects) - before
framing(30 if not TALL else 0, 0, "pineL", 8.2 if not TALL else 6.0)
framing(W - 20 if not TALL else W + 5, 0, "pineR", 7.6 if not TALL else 5.6)
finish(GROUPS, free=("train",))
