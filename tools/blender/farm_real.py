# Realistic (Cycles) Sunny Farm Market for E12.  blender -b -P tools/blender/farm_real.py -- <out.png> <mood A-D> <wide|tall> <base|treeL|treeR|blades> <samples>
# base = the whole scene without the moving layers (they still cast shadows); the others are transparent layers that Remotion moves.
import os
# helpers, camera, sky and sun are the pirate scene's (everything before its ocean), so every world is lit and framed alike
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pirate_real.py")).read()
exec(_src.split("# ---------- ocean")[0])

def noisy(name, c1, c2, scale, rough=0.9, bump=0.6):
    m = mk(name, c1, rough); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    g = node(nt, "ShaderNodeNewGeometry"); n = node(nt, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 10
    nt.links.new(g.outputs["Position"], n.inputs["Vector"])
    r = node(nt, "ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position = 0.38; e[0].color = lin(c1); e[1].position = 0.64; e[1].color = lin(c2)
    nt.links.new(n.outputs["Fac"], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"])
    bp = node(nt, "ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m

grass = noisy("grass", "#4E7F1E", "#8DBA34", 0.7, 0.85, 0.8)
dirt = noisy("dirt", "#84603A", "#B8905C", 1.4, 0.95, 1.0)
field = [noisy("field%d" % i, a, b, 0.4) for i, (a, b) in enumerate([("#5E8E22", "#86B234"), ("#B99522", "#E2C04A"), ("#7AA52A", "#A9C94A")])]
barnred = grain("barnred", "#7E1A12", "#A82A1C", "#C4402A", (9, 9, 0.8), 0.6, 0.35)
white = noisy("white", "#E8E2D6", "#FBF7EE", 9, 0.6, 0.15)
roof = grain("roof", "#3A3432", "#57504C", "#746A64", (1, 12, 12), 0.55, 0.5)
wood = grain("wood", "#4A2C16", "#8A5A30", "#B4804A", (0.7, 11, 11), 0.55, 0.55)
straw = grain("straw", "#A8801E", "#D6AE3A", "#F0D468", (1.2, 30, 30), 0.85, 0.9)
bark = noisy("bark", "#3E2A18", "#7A5A3A", 6.0)
leafm = [noisy("leaf%d" % i, a, b, 3.0, 0.5, 0.2) for i, (a, b) in enumerate([("#2C6418", "#64A028"), ("#458018", "#94BC34"), ("#1F5016", "#4C861F")])]
hazeg = mk("hazeg", "#7FA6A0", 1.0); hazeb = mk("hazeb", "#8FB0C8", 1.0)
dark = mk("dark", "#241008", 0.9)

def ico(r, loc, m, sub=3, sq=(1, 1, 1), bumpy=0.0, smooth=True):
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        for v in bm.verts:
            k = 1 + bumpy * noise.fractal(v.co * (1.6 / r), 1, 2, 3)
            v.co = Vector((v.co.x * sq[0] * k, v.co.y * sq[1] * k, v.co.z * sq[2] * k))
    return obj(bmm(f), m, loc, smooth)

def mesh(verts, faces, m, loc=(0, 0, 0)):
    me = bpy.data.meshes.new("m"); me.from_pydata(verts, [], faces); me.update()
    return obj(me, m, loc)

# ---------- ground, far hills, patchwork fields
box((6000, 6000, 0.1), (0, 3000, -0.08), grass, 0)
def hill(cx, cy, rx, ry, h, m):
    ico(1.0, (cx, cy, -h * 0.12), m, 6, (rx, ry, h), 0.10)
hill(X(SX(150), 620), 620, 130, 60, 46, hazeb); hill(X(SX(1750), 640), 640, 150, 60, 54, hazeb); hill(X(SX(960), 720), 720, 190, 60, 30, hazeb)
hill(X(SX(420), 260), 260, 48, 30, 9, hazeg); hill(X(SX(1500), 250), 250, 55, 30, 11, hazeg)
hill(X(SX(1000), 170), 170, 30, 20, 3.4, field[0]); hill(X(SX(120), 150), 150, 24, 18, 4.0, field[2]); hill(X(SX(1860), 160), 160, 26, 20, 4.6, field[1])
# ploughed crop rows beyond the fence
crop = [noisy("crop%d" % i, a_, b_, 5.0, 0.9, 1.0) for i, (a_, b_) in enumerate([("#3F7A18", "#6FA828"), ("#8A6A34", "#B28C4C")])]
y = 30.0
while y < 58:
    box((26, 0.55, 0.09), (X(SX(960), y), y, 0.0), crop[0], 0.04); box((26, 0.55, 0.03), (X(SX(960), y), y + 0.7, 0.0), crop[1], 0.0)
    for i in range(150): ico(random.uniform(0.12, 0.24), (X(SX(960), y) + random.uniform(-13, 13), y, 0.08), leafm[random.randrange(3)], 2, (1, 1, 0.8), 0.3, False)
    y += 1.5

# ---------- leafy crowns: thousands of real leaf cards, shared meshes
def leaf_mesh(m):
    me = bpy.data.meshes.new("lf"); me.from_pydata([(0, -0.5, 0), (0.28, 0, 0.07), (0, 0.55, 0), (-0.28, 0, 0.07)], [], [(0, 1, 2, 3)]); me.materials.append(m); return me
LEAVES = [leaf_mesh(m) for m in leafm]
def crown(c, r, n, size):
    c = Vector(c)
    for i in range(n):
        u = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized() * r * random.uniform(0.55, 1.0) ** 0.5
        o = link(bpy.data.objects.new("l", LEAVES[random.randrange(3)])); o.location = c + u
        o.rotation_euler = (random.uniform(-0.9, 0.9), random.uniform(-0.9, 0.9), random.uniform(0, math.tau)); o.scale = (size, size, size)
apple = mk("apple", "#C8201A", 0.25, coat=0.6)
def tree(px, d, h, r, fruit=True, n=1500):
    x = X(px, d)
    tube(Vector((x, d, 0)), Vector((x, d, h)), r * 0.16, r * 0.09, bark, 14)
    for dx, dz, s in [(0, 0.35, 1.0), (-0.65, 0.0, 0.7), (0.65, 0.05, 0.7), (0.1, 0.85, 0.65)]:
        crown((x + dx * r, d, h + dz * r), r * s, int(n * s * s), r * 0.17)
    if fruit:
        for i in range(34):
            a = random.uniform(math.pi * 1.05, math.pi * 1.95); z = random.uniform(-0.5, 0.9) * r
            ico(r * 0.065, (x + math.cos(a) * r * 0.95, d + math.sin(a) * r * 0.85, h + 0.35 * r + z * 0.8), apple, 2)
for px, d, s in [(40, 95, 2.6), (520, 110, 2.2), (600, 130, 2.4), (1330, 120, 2.6), (1420, 135, 2.2), (880, 160, 2.0), (1050, 165, 2.3)]:
    tree(SX(px), d, s * 1.1, s, False, 500)

# ---------- barn (gable end to camera), silo, windmill
def barn(px, d, s):
    x = X(px, d); w, h, dep = 7.0 * s, 4.2 * s, 6.0 * s
    box((w, dep, h), (x, d, h / 2), barnred, 0.04)
    prof = [(-w / 2 - 0.3 * s, h - 0.05), (-w * 0.36, h + 1.9 * s), (0, h + 2.9 * s), (w * 0.36, h + 1.9 * s), (w / 2 + 0.3 * s, h - 0.05)]
    y0, y1 = d - dep / 2 - 0.12, d + dep / 2
    mesh([(x + px_, y0, z) for px_, z in prof], [tuple(range(5))], barnred)
    for (ax, az), (bx, bz) in zip(prof, prof[1:]):
        mesh([(x + ax, y0 - 0.35 * s, az), (x + bx, y0 - 0.35 * s, bz), (x + bx, y1, bz), (x + ax, y1, az)], [(0, 1, 2, 3)], roof)
        tube(Vector((x + ax, y0 - 0.36 * s, az)), Vector((x + bx, y0 - 0.36 * s, bz)), 0.13 * s, 0.13 * s, white, 8)
    fy = d - dep / 2 - 0.15
    def frame_(cx, cz, fw, fh, fill, cross=True):
        box((fw, 0.1, fh), (x + cx, fy, cz), fill, 0.01)
        for zz in (cz - fh / 2, cz + fh / 2): box((fw + 0.16 * s, 0.14, 0.16 * s), (x + cx, fy - 0.05, zz), white, 0.02)
        for xx in (cx - fw / 2, cx + fw / 2): box((0.16 * s, 0.14, fh), (x + xx, fy - 0.05, cz), white, 0.02)
        if cross:
            a = math.atan2(fh, fw)
            for sg in (1, -1): box((math.hypot(fw, fh), 0.1, 0.13 * s), (x + cx, fy - 0.06, cz), white, 0.01, (0, sg * a, 0))
    for dx in (-0.82, 0.82): frame_(dx * s, 1.45 * s, 1.55 * s, 2.9 * s, barnred)
    frame_(0, h + 0.75 * s, 1.25 * s, 1.2 * s, dark, False)
    for dx in (-2.55, 2.55): frame_(dx * s, 2.2 * s, 0.85 * s, 0.95 * s, dark, False)
    for xx in (-w / 2, w / 2): box((0.22 * s, 0.22 * s, h), (x + xx, d - dep / 2, h / 2), white, 0.03)
def silo(px, d, s):
    x = X(px, d); m = noisy("silo", "#B9B4AC", "#DAD5CC", 2.0, 0.45, 0.2)
    lathe([(1.35 * s, 0), (1.35 * s, 7.6 * s)], m, (x, d, 0), 48)
    lathe([(1.45 * s, 7.6 * s), (1.2 * s, 8.3 * s), (0.6 * s, 8.8 * s), (0.02, 8.95 * s)], barnred, (x, d, 0), 48)
    for k in range(9): lathe([(1.37 * s, 0), (1.39 * s, 0.05), (1.37 * s, 0.1)], roof, (x, d, (k + 0.6) * 0.82 * s), 48)
barn(SX(330) if not TALL else 210, 62, 1.0 if not TALL else 0.85); silo(SX(96) if not TALL else 30, 68, 0.95)
tree(SX(560), 52, 2.3, 2.0, True, 900)
# windmill: tower in the base, sails in their own layer (Remotion turns them about the hub)
WD = 70
WPX = SX(1555) if not TALL else 850
HUB = Vector((X(WPX, WD), WD - 2.3, 9.4))
tower = noisy("tower", "#D9CDB4", "#F2E9D6", 3.0, 0.8, 0.4)
lathe([(2.3, 0), (1.45, 8.6)], tower, (HUB.x, WD, 0), 10, False)
lathe([(1.75, 8.6), (1.7, 9.2), (1.2, 10.4), (0.05, 11.2)], barnred, (HUB.x, WD, 0), 24)
box((0.9, 0.12, 1.8), (HUB.x, WD - 2.25, 0.9), wood, 0.03); box((0.7, 0.12, 0.8), (HUB.x, WD - 1.9, 4.6), dark, 0.03)
before = set(sc.collection.objects)
for k in range(4):
    a = k * math.pi / 2 + math.radians(28)
    u = Vector((math.cos(a), 0, math.sin(a))); v = Vector((-math.sin(a), 0, math.cos(a)))
    tube(HUB, HUB + u * 5.8, 0.11, 0.07, wood, 10)
    p = [HUB + u * 1.3 + v * 0.12, HUB + u * 5.7 + v * 0.12, HUB + u * 5.7 + v * 1.35, HUB + u * 1.3 + v * 1.35]
    mesh([tuple(q) for q in p], [(0, 1, 2, 3)], noisy("sailc%d" % k, "#E6DCC4", "#FBF5E6", 3, 0.9, 0.1))
    for i in range(8):
        t = 1.3 + i * 0.63
        tube(HUB + u * t + v * 0.05 + Vector((0, -0.03, 0)), HUB + u * t + v * 1.4 + Vector((0, -0.03, 0)), 0.035, 0.035, wood, 6)
    tube(p[3] + Vector((0, -0.03, 0)), p[2] + Vector((0, -0.03, 0)), 0.05, 0.05, wood, 6)
ico(0.34, (HUB.x, HUB.y - 0.15, HUB.z), dark, 3)
GROUPS = {"blades": set(sc.collection.objects) - before}

# ---------- market yard: packed-earth ground for the lesson, grass edges, fence
EDGE_D = FPX * CAM_H / (EDGE_ROW - HORIZON)
mesh([(-30, 2, 0), (30, 2, 0), (30, EDGE_D - 0.6, 0), (-30, EDGE_D - 0.6, 0)], [(0, 1, 2, 3)], dirt, (0, 0, 0.0))
pebble = noisy("pebble", "#8E7454", "#D4BC94", 12)
for i in range(900):
    d = random.uniform(8.5, EDGE_D - 1); ico(random.uniform(0.015, 0.05), (random.uniform(-0.6, 0.6) * d, d, 0.005), pebble, 1, (1, 1, 0.5), 0, False)
def tuft(x, y, s, n=14):
    for i in range(n):
        a = random.uniform(0, math.tau); r = random.uniform(0, 0.22) * s; h = random.uniform(0.18, 0.42) * s; lx = random.uniform(-0.12, 0.12) * s
        bx, by = x + r * math.cos(a), y + r * math.sin(a)
        mesh([(bx - 0.018 * s, by, 0), (bx + 0.018 * s, by, 0), (bx + lx, by, h)], [(0, 1, 2)], leafm[i % 2])
flowerc = [mk("fl%d" % i, c, 0.6) for i, c in enumerate(["#FFFFFF", "#FFD21E", "#FF6FA0", "#B47BFF"])]
for i in range(420):
    d = random.uniform(EDGE_D - 1.6, EDGE_D + 7); x = random.uniform(-0.6, 0.6) * d
    tuft(x, d, random.uniform(0.7, 1.3))
    if i % 3 == 0: ico(0.07, (x, d - 0.1, random.uniform(0.2, 0.4)), flowerc[random.randrange(4)], 2, (1, 1, 0.6))
FD = EDGE_D + 0.6
x = -16.0
while x < 16:
    if not (TALL is False and 5.4 < x < 9.6):  # the stall stands here
        box((0.22, 0.09, 1.05), (x, FD, 0.52), white, 0.02)
        mesh([(x - 0.11, FD - 0.045, 1.04), (x + 0.11, FD - 0.045, 1.04), (x, FD - 0.045, 1.22)], [(0, 1, 2)], white)
    x += 0.42
for z in (0.35, 0.8): box((32, 0.07, 0.11), (0, FD + 0.08, z), white, 0.015)

# ---------- produce, crates, stall, hay, sunflowers
def shade(name, c): return noisy(name, c[0], c[1], 14, 0.35, 0.15)
orange = shade("orange", ("#E06A08", "#FFA020")); green = shade("green", ("#6FA81E", "#B4D83A")); plum = shade("plum", ("#5A1E6A", "#8A3A9A"))
pumpkin = shade("pumpkin", ("#D85A06", "#F98A18")); carrot = shade("carrot", ("#E35D0A", "#FF8A22"))
def pile(cx, cy, cz, m, r, w, dep, n):
    for i in range(n):
        u = random.uniform(-1, 1); v = random.uniform(-1, 1)
        ico(r, (cx + u * w / 2, cy + v * dep / 2, cz + (1 - u * u) * r * 1.2 * random.random()), m, 3, (1, 1, 0.92))
def crate(x, y, z, m, r=0.14, w=1.3, dep=0.8, h=0.5):
    for k in (0.12, 0.34):
        for yy in (-dep / 2, dep / 2): box((w, 0.06, 0.18), (x, y + yy, z + k * h / 0.5), wood, 0.012)
        for xx in (-w / 2, w / 2): box((0.06, dep, 0.18), (x + xx, y, z + k * h / 0.5), wood, 0.012)
    for xx in (-w / 2, w / 2):
        for yy in (-dep / 2, dep / 2): box((0.1, 0.1, h), (x + xx, y + yy, z + h / 2), wood, 0.012)
    pile(x, y, z + h - 0.06, m, r, w - 0.2, dep - 0.2, int(46 * w * dep * (0.14 / r) ** 2))
def pumpkins(px, d, s):
    x = X(px, d)
    for k in range(10):
        a = k / 10 * math.tau
        ico(0.3 * s, (x + math.cos(a) * 0.17 * s, d + math.sin(a) * 0.17 * s, 0.29 * s), pumpkin, 3, (0.85, 0.85, 1.0))
    tube(Vector((x, d, 0.5 * s)), Vector((x + 0.08 * s, d, 0.74 * s)), 0.07 * s, 0.035 * s, leafm[2], 8)
def hay(px, d, s, yaw):
    x = X(px, d)
    box((1.7 * s, 0.9 * s, 0.8 * s), (x, d, 0.4 * s), straw, 0.12 * s, (0, 0, yaw))
    for k in (-0.45, 0.45): box((0.07 * s, 0.93 * s, 0.83 * s), (x + k * s * math.cos(yaw), d + k * s * math.sin(yaw), 0.4 * s), wood, 0.03, (0, 0, yaw))
    for i in range(260):
        u = random.uniform(-0.85, 0.85) * s; v = random.uniform(-0.5, 0.5) * s; z = random.uniform(0.05, 0.85) * s
        p = Vector((x + u, d + v - 0.02, z)); q = p + Vector((random.uniform(-0.22, 0.22), random.uniform(-0.12, 0.05), random.uniform(-0.05, 0.18))) * s
        tube(p, q, 0.006 * s, 0.003 * s, straw, 4)
petal = mk("petal", "#FFC414", 0.5); heart = noisy("heart", "#2E1606", "#6A3A10", 30, 0.9, 1.0)
def sunflower(px, d, h):
    x = X(px, d); top = Vector((x, d - 0.08, h))
    tube(Vector((x, d, 0)), top, 0.045, 0.03, leafm[2], 8)
    for k in range(20):
        a = k / 20 * math.tau; u = Vector((math.cos(a), 0, math.sin(a))); v = Vector((-math.sin(a), 0, math.cos(a)))
        mesh([tuple(top + u * 0.14 - v * 0.06), tuple(top + u * 0.45 + Vector((0, -0.03, 0))), tuple(top + u * 0.14 + v * 0.06)], [(0, 1, 2)], petal)
    ico(0.18, (x, d - 0.1, h), heart, 3, (1, 0.45, 1))
    for i in range(4):
        z = h * (0.2 + 0.17 * i); sd = 1 if i % 2 else -1
        mesh([(x, d, z), (x + sd * 0.22, d - 0.1, z + 0.02), (x + sd * 0.46, d, z + 0.14), (x + sd * 0.2, d + 0.05, z + 0.17)], [(0, 1, 2, 3)], leafm[0])

near = lambda row: FPX * CAM_H / (row - HORIZON)
def stall(px, d, s):
    x = X(px, d); cream = noisy("cream", "#F1E4C4", "#FFF6DF", 6, 0.8, 0.1); red = noisy("awred", "#B41F18", "#D8362A", 6, 0.8, 0.1)
    for xx in (-1.55, 1.55):
        for yy in (-0.55, 0.55): box((0.13 * s, 0.13 * s, 2.9 * s), (x + xx * s, d + yy * s, 1.45 * s), wood, 0.02)
    box((3.4 * s, 1.3 * s, 0.14 * s), (x, d, 0.95 * s), wood, 0.03)
    box((3.3 * s, 0.08 * s, 0.75 * s), (x, d - 0.6 * s, 0.52 * s), wood, 0.02)
    for i in range(10):
        a, b = -1.85 + i * 0.37, -1.85 + (i + 1) * 0.37; m = red if i % 2 == 0 else cream
        mesh([(x + a * s, d - 1.0 * s, 2.65 * s), (x + b * s, d - 1.0 * s, 2.65 * s), (x + b * s, d + 0.7 * s, 3.3 * s), (x + a * s, d + 0.7 * s, 3.3 * s)], [(0, 1, 2, 3)], m)
        pts = [(x + a * s, d - 1.0 * s, 2.65 * s), (x + b * s, d - 1.0 * s, 2.65 * s)]
        cx = (a + b) / 2 * s + x
        arc = [(cx + math.cos(t) * 0.185 * s, d - 1.0 * s, 2.42 * s - math.sin(t) * 0.14 * s) for t in [j / 8 * math.pi for j in range(9)]]
        mesh(pts + arc, [tuple([0, 1] + list(range(2, 11)))], m)
    for k, m in enumerate([apple, orange, green]):
        crate(x + (k - 1) * 1.05 * s, d - 0.05, 1.02 * s, m, 0.14 * s, 0.95 * s, 0.85 * s, 0.34 * s)

if not TALL:
    stall(1762, EDGE_D - 0.4, 1.05)
    hay(170, near(850), 1.15, math.radians(14)); hay(330, near(800), 0.8, math.radians(-8))
    crate(X(215, near(960)), near(960), 0, apple, 0.13, 1.25, 0.8, 0.48); crate(X(60, near(985)), near(985), 0, orange, 0.13, 0.95, 0.75, 0.42)
    pumpkins(1730, near(905), 1.15); pumpkins(1845, near(960), 0.8); pumpkins(1645, near(975), 0.6)
    crate(X(1850, near(845)), near(845), 0, green, 0.13, 1.1, 0.8, 0.45)
    for px, h in [(455, 1.7), (505, 1.35), (1465, 1.55), (1515, 2.0)]: sunflower(px, EDGE_D - 0.35, h)
else:
    hay(80, near(1250), 0.7, math.radians(16)); pumpkins(1000, near(1230), 0.7)
    crate(X(975, near(1150)), near(1150), 0, apple, 0.11, 0.9, 0.7, 0.4)
    for px, h in [(30, 1.8), (90, 1.4), (1045, 1.9)]: sunflower(px, EDGE_D - 0.35, h)

def framing(px, row, key, side):
    before = set(sc.collection.objects); d = EDGE_D + 3
    x = X(px, d); z = Z(row, d); r = 1.55 if not TALL else 1.15
    tube(Vector((x, d, 0)), Vector((x, d, z)), 0.3, 0.16, bark, 16)
    for dx, dz, s in [(0, 0, 1.0), (side * 0.75, -0.25, 0.72), (side * 0.3, 0.7, 0.7), (-side * 0.5, -0.6, 0.7)]:
        crown((x + dx * r, d, z + dz * r), r * s, int(2200 * s * s), r * 0.14)
    for i in range(46):
        a = random.uniform(math.pi * 1.05, math.pi * 1.95)
        ico(0.085, (x + math.cos(a) * r * 1.0 + side * 0.25, d + math.sin(a) * r * 0.9, z + random.uniform(-0.75, 0.6) * r), apple, 3)
    GROUPS[key] = set(sc.collection.objects) - before
framing(-10 if not TALL else -40, 235 if not TALL else 370, "treeL", 1)
framing(W + 25 if not TALL else W + 40, 200 if not TALL else 340, "treeR", -1)

# ---------- render
moving = set().union(*GROUPS.values())
if LAYER == "base":
    for o in moving: o.visible_camera = False
elif LAYER == "blades":  # it turns, so nothing may be cut out of it
    for o in sc.collection.objects:
        if o.type == "MESH" and o not in GROUPS[LAYER]: o.visible_camera = False
    sc.render.film_transparent = True
else:
    for o in sc.collection.objects:
        if o.type == "MESH" and o not in GROUPS[LAYER]: o.is_holdout = True
    sc.render.film_transparent = True
sc.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "METAL"; pr.get_devices()
for dv in pr.devices: dv.use = True
sc.cycles.device = "GPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0.3
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA" if LAYER != "base" else "RGB"
sc.render.filepath = OUT
if LAYER == "blades":
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    p = world_to_camera_view(sc, co, HUB)
    print("HUB", round(p.x * W, 1), round((1 - p.y) * H, 1))
bpy.ops.render.render(write_still=True)
