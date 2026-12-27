# Starlight Funfair at night (E14).  blender -b -P tools/blender/fair_real.py -- <out.png> <any> <wide|tall> <base|wheel|balloonL|balloonR> <samples>
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "kit.py")).read())
sky(["#B4628C", "#6A4A90", "#35357A", "#1A2058", "#0A1038"], "#5A4A88", (0.62, 0.72, 1.0), 1.1, 42, 28, 0.9)

# ---------- cobbled ground
ground = noisy("ground", "#3A2C40", "#5E4A5E", 0.9, 0.8, 1.0)
box((6000, 6000, 0.1), (0, 3000, -0.08), ground, 0)
cobbles = [noisy("cob%d" % i, a, b, 5.0, 0.55, 0.6) for i, (a, b) in enumerate([("#4A3A4E", "#6E586C"), ("#56425A", "#7E667A"), ("#3E3044", "#5E4A62")])]
cob = []
for m in cobbles:
    o = ico(0.3, (0, -20, -5), m, 3, (1, 1, 0.4), 0.15); cob.append(o.data)
y = 7.0; row = 0
while y < EDGE_D:
    x = -0.62 * y - (row % 2) * 0.28
    while x < 0.62 * y:
        instance(random.choice(cob), (x, y, -0.06), (0, 0, random.uniform(0, 6)), (random.uniform(0.85, 1.05),) * 3); x += 0.55
    y += 0.5; row += 1

steel = mk("steel", "#C8CCE0", 0.35, 0.9); white = mk("white", "#F2EEF6", 0.45); gold = mk("gold", "#F0BE46", 0.22, 1.0)
red = noisy("red", "#B81E3C", "#DA3454", 8, 0.55, 0.15); cream = noisy("cream", "#E8DCC8", "#FBF2DE", 8, 0.7, 0.1)
purple = noisy("purple", "#4E2A8E", "#6E3EB8", 8, 0.55, 0.15); teal = noisy("teal", "#12788A", "#1EA0B0", 8, 0.55, 0.15)
wood = grain("wood", "#3A1E10", "#6E4024", "#96603A", (0.8, 11, 11), 0.5, 0.5)
BULB = [glow("b%d" % i, c, 7.0) for i, c in enumerate(["#FFD76A", "#FF5FA8", "#5FE0FF", "#9CFF6A"])]
def bulb(p, i, rad=0.11): ico(rad, p, BULB[i % 4], 2)

# ---------- moon and stars
ico(14, (X(SX(1010 if not TALL else 620), 900), 900, Z(70 if not TALL else 120, 900)), glow("moon", "#FFF3D0", 1.8), 5)
star = glow("star", "#FFF8E0", 5.0)
for i in range(260):
    px = random.uniform(0, W); py = random.uniform(0, HORIZON * 0.8); d = 1200
    ico(random.uniform(0.35, 1.0), (X(px, d), d, Z(py, d)), star, 1)

# ---------- the town and trees on the far side of the fairground, with lit windows
silh = mk("silh", "#1C1440", 1.0); warm = glow("warm", "#FFC86A", 3.0); leafd = mk("leafd", "#1A2440", 1.0)
for i in range(70):
    d = random.uniform(190, 330); px = i / 70 * (W + 300) - 150 + random.uniform(-20, 20)
    x = X(px, d)
    if i % 3 == 0:
        ico(random.uniform(3, 6), (x, d, 2.5), leafd, 3, (1, 1, 1.3), 0.3)
    else:
        w_ = random.uniform(4, 8); h_ = random.uniform(4, 11)
        box((w_, 3, h_), (x, d, h_ / 2), silh, 0.1)
        for sg in (-1, 1): box((w_ * 0.62, 3, 0.5), (x + sg * w_ * 0.24, d, h_ + w_ * 0.14), silh, 0.05, (0, sg * 0.55, 0))
        for k in range(int(w_ // 1.6)):
            for j in range(int(h_ // 2.2)):
                if random.random() < 0.55: box((0.55, 0.1, 0.8), (x - w_ / 2 + 1.0 + k * 1.6, d - 1.6, 1.4 + j * 2.2), warm, 0)

# ---------- Ferris wheel (turns in its own layer)
FD = 62.0
FPX_ = SX(1570) if not TALL else 900
HUB = Vector((X(FPX_, FD), FD, 8.0 if not TALL else 9.0))
R = 6.4 if not TALL else 5.0
for k in (-1, 1):
    for yy in (-0.9, 0.9):
        tube(Vector((HUB.x + k * R * 0.55, FD + yy, 0)), Vector((HUB.x, FD + yy, HUB.z)), 0.17, 0.12, steel, 12)
before = set(sc.collection.objects)
for yy in (-0.55, 0.55):
    for rad in (R, R * 0.72):
        for i in range(48):
            a0 = i / 48 * math.tau; a1 = (i + 1) / 48 * math.tau
            tube(HUB + Vector((math.cos(a0) * rad, yy, math.sin(a0) * rad)), HUB + Vector((math.cos(a1) * rad, yy, math.sin(a1) * rad)), 0.07, 0.07, steel, 6)
    for i in range(16):
        a = i / 16 * math.tau
        tube(HUB + Vector((0, yy, 0)), HUB + Vector((math.cos(a) * R, yy, math.sin(a) * R)), 0.045, 0.045, steel, 6)
for i in range(64):
    a = i / 64 * math.tau; bulb(HUB + Vector((math.cos(a) * R, -0.7, math.sin(a) * R)), i, 0.13)
for i in range(16):
    a = i / 16 * math.tau
    for t in (0.3, 0.55): bulb(HUB + Vector((math.cos(a) * R * t, -0.66, math.sin(a) * R * t)), i, 0.08)
cabs = [red, teal, purple, mk("cabg", "#D89A1E", 0.4)]
for i in range(10):
    a = i / 10 * math.tau; p = HUB + Vector((math.cos(a) * R, 0, math.sin(a) * R))
    box((1.05, 1.0, 0.75), (p.x, p.y, p.z - 0.2), cabs[i % 4], 0.3)
    lathe([(0.66, 0), (0.45, 0.22), (0.02, 0.34)], cream, (p.x, p.y, p.z + 0.2), 24)
    box((0.66, 0.05, 0.3), (p.x, p.y - 0.52, p.z - 0.05), glow("cabw%d" % i, "#FFD98A", 1.6), 0.03)
lathe([(0.55, -0.7), (0.55, 0.7)], gold, tuple(HUB), 32, False, (math.pi / 2, 0, 0))
WHEEL = set(sc.collection.objects) - before
print("HUB", pixel(HUB))

# ---------- striped circus tents, ticket booth
def tent(px, d, rad, h, m1, m2):
    x = X(px, d); seg = 20
    for i in range(seg):
        a0 = i / seg * math.tau; a1 = (i + 1) / seg * math.tau; m = m1 if i % 2 else m2
        c0, s0, c1, s1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1)
        mesh([(x + rad * c0, d + rad * s0, 0), (x + rad * c1, d + rad * s1, 0), (x + rad * c1, d + rad * s1, h), (x + rad * c0, d + rad * s0, h)], [(0, 1, 2, 3)], m)
        mesh([(x + rad * 1.14 * c0, d + rad * 1.14 * s0, h), (x + rad * 1.14 * c1, d + rad * 1.14 * s1, h), (x, d, h + rad * 0.95)], [(0, 1, 2)], m)
        mesh([(x + rad * 1.14 * c0, d + rad * 1.14 * s0, h), (x + rad * 1.14 * c1, d + rad * 1.14 * s1, h), (x + rad * 1.14 * (c0 + c1) / 2, d + rad * 1.14 * (s0 + s1) / 2, h - 0.45)], [(0, 1, 2)], m)
        bulb((x + rad * 1.16 * c0, d + rad * 1.16 * s0, h + 0.02), i, 0.09)
    tube(Vector((x, d, h + rad * 0.9)), Vector((x, d, h + rad * 0.95 + 1.0)), 0.05, 0.03, gold, 8)
    mesh([(x, d, h + rad * 0.95 + 1.0), (x + 0.9, d, h + rad * 0.95 + 0.75), (x, d, h + rad * 0.95 + 0.5)], [(0, 1, 2)], m1)
    box((rad * 0.55, 0.1, h * 0.85), (x, d - rad * 1.0, h * 0.42), glow("door%d" % int(px), "#FFB45A", 1.2), 0.2)
    lamp((x, d - rad - 0.8, h * 0.6), (1.0, 0.72, 0.4), 260, 0.5)
if not TALL:
    tent(SX(230), 48, 3.4, 2.9, red, cream); tent(SX(560), 90, 3.6, 2.8, purple, cream); tent(SX(1150), 100, 3.2, 2.6, teal, cream)
else:
    tent(160, 46, 2.8, 2.8, red, cream); tent(620, 100, 3.0, 2.6, purple, cream)

# ---------- string lights on posts
def strand(a, b, sag, n, off=0):
    pts = [a.lerp(b, t / 30) + Vector((0, 0, -sag * 4 * (t / 30) * (1 - t / 30))) for t in range(31)]
    path(pts, 0.015, 0.015, mk("wire", "#140C18", 0.8), 5)
    for i in range(n):
        t = (i + 0.5) / n; p = a.lerp(b, t) + Vector((0, 0, -sag * 4 * t * (1 - t) - 0.1))
        bulb(p, i + off, 0.085)
PD = EDGE_D + 1.0
posts = [30, 470, 1400, 1890] if not TALL else [30, 1050]
for px in posts:
    x = X(SX(px) if not TALL else px, PD)
    tube(Vector((x, PD, 0)), Vector((x, PD, Z(150 if not TALL else 140, PD))), 0.09, 0.07, wood, 12)
    ico(0.14, (x, PD, Z(150 if not TALL else 140, PD)), gold, 3)
tops = [Vector((X(SX(px) if not TALL else px, PD), PD, Z(165 if not TALL else 155, PD))) for px in posts]
for i, (a, b) in enumerate(zip(tops, tops[1:])): strand(a, b, 1.0 if i != 1 or TALL else 0.7, 14 if i != 1 else 20, i)
x = -16.0
while x < 16:
    box((0.14, 0.14, 0.8), (x, EDGE_D + 0.35, 0.4), white, 0.03); ico(0.11, (x, EDGE_D + 0.35, 0.88), gold, 2); x += 1.6
for z in (0.42, 0.68): box((32, 0.06, 0.08), (0, EDGE_D + 0.4, z), red, 0.015)

# ---------- prizes: gift boxes and a lantern or two
def gift(px, d, s, m, dz=0.0, yaw=0.0):
    x = X(px, d)
    box((s, s, s * 0.85), (x, d, s * 0.425 + dz), m, 0.06, (0, 0, yaw))
    box((s * 0.18, s * 1.03, s * 0.88), (x, d, s * 0.43 + dz), gold, 0.02, (0, 0, yaw)); box((s * 1.03, s * 0.18, s * 0.88), (x, d, s * 0.43 + dz), gold, 0.02, (0, 0, yaw))
    for k in (-1, 1): ico(s * 0.14, (x + k * s * 0.14, d, s * 0.93 + dz), gold, 2, (1.4, 0.7, 0.7))
if not TALL:
    d0 = near(935); gift(170, d0, 1.0, red, 0, 0.3); gift(172, d0, 0.62, teal, 0.86, -0.2); gift(345, near(990), 0.6, purple, 0, -0.4)
    gift(1760, near(920), 0.95, purple, 0, -0.25); gift(1860, near(985), 0.6, red, 0, 0.3); gift(1655, near(990), 0.45, teal, 0, 0.6)
else:
    gift(90, near(1250), 0.6, red, 0, 0.3); gift(995, near(1240), 0.55, purple, 0, -0.3)
lamp((-6, EDGE_D - 4, 4.5), (1.0, 0.75, 0.55), 420, 1.0); lamp((6, EDGE_D - 4, 4.5), (0.85, 0.6, 1.0), 420, 1.0); lamp((0, 9, 5.5), (1.0, 0.85, 0.7), 260, 1.5)

# ---------- balloon bunches (bob in their own layers)
GROUPS = {"wheel": WHEEL}
def balloons(px, row, key, s):
    before = set(sc.collection.objects); d = EDGE_D - 0.8; x = X(px, d); z = Z(row, d)
    cols = ["#FF3D6E", "#FFC21E", "#27C6E0", "#8E5AE8", "#4FD06A"]
    for i, (dx, dz) in enumerate([(0, 0), (-0.55, -0.35), (0.55, -0.3), (-0.25, 0.55), (0.35, 0.45)]):
        m = mk("bal%s%d" % (key, i), cols[i], 0.12, coat=1.0)
        p = Vector((x + dx * s, d + (i % 2) * 0.2, z + dz * s))
        ico(0.42 * s, p, m, 4, (0.9, 0.9, 1.12)); lathe([(0.07 * s, -0.04), (0.001, 0.05)], m, (p.x, p.y, p.z - 0.5 * s), 12)
        tube(Vector((p.x, p.y, p.z - 0.5 * s)), Vector((x, d, 0.05)), 0.008, 0.008, white, 4)
    GROUPS[key] = set(sc.collection.objects) - before
balloons(70 if not TALL else 50, 235 if not TALL else 390, "balloonL", 1.15 if not TALL else 0.85)
balloons(1855 if not TALL else 1030, 250 if not TALL else 410, "balloonR", 1.05 if not TALL else 0.8)
finish(GROUPS, free=("wheel",), exposure=0.35)
