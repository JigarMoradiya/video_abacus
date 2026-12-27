# Desert Canyon (E16).  blender -b -P tools/blender/canyon_real.py -- <out.png> <any> <wide|tall> <base|tumble> <samples>
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "kit.py")).read())
sky(["#FFDCA0", "#FFD2A6", "#E8C4C0", "#9CB8E0", "#4A7CC4"], "#FFEAD2", (1.0, 0.82, 0.58), 4.4, 62, -48)

sand = noisy("sand", "#C07C42", "#E2A866", 0.9, 0.95, 0.8)
box((6000, 6000, 0.1), (0, 3000, -0.08), sand, 0)

def strata(name, cols, scale):
    """horizontal rock bands: the colour follows height, broken up by noise"""
    m = mk(name, cols[0], 0.92); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    g = node(nt, "ShaderNodeNewGeometry"); sp = node(nt, "ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], sp.inputs[0])
    n = node(nt, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale * 0.6; n.inputs["Detail"].default_value = 8; nt.links.new(g.outputs["Position"], n.inputs["Vector"])
    a = node(nt, "ShaderNodeMath", operation="MULTIPLY_ADD"); a.inputs[1].default_value = scale; nt.links.new(sp.outputs["Z"], a.inputs[0]); nt.links.new(n.outputs["Fac"], a.inputs[2])
    fr = node(nt, "ShaderNodeMath", operation="FRACT"); nt.links.new(a.outputs[0], fr.inputs[0])
    rp = node(nt, "ShaderNodeValToRGB"); e = rp.color_ramp.elements
    e[0].position = 0.0; e[0].color = lin(cols[0]); e[1].position = 1.0; e[1].color = lin(cols[0])
    for i, c in enumerate(cols[1:]): e.new((i + 1) / len(cols)).color = lin(c)
    nt.links.new(fr.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], b.inputs["Base Color"])
    bp = node(nt, "ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.8; bp.inputs["Distance"].default_value = 1.2; nt.links.new(fr.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m
redrock = strata("redrock", ["#9C3E22", "#C8603A", "#E08A52", "#B04A2A", "#D4764A"], 0.11)
midrock = strata("midrock", ["#A85A48", "#C87C62", "#D89A7C", "#B46A54"], 0.06)
farrock = strata("farrock", ["#B08494", "#C49CA4", "#B89098"], 0.02)
def mesa(px, d, rx, h, m, seed, taper=0.82):
    """a flat-topped butte: stacked ledges with ragged edges"""
    x = X(SX(px), d) if not TALL else X(px * W / 1920, d)
    def f(bm):
        seg = 72; rings = []
        levels = [(0.0, 1.55), (0.12, 1.2), (0.22, 1.05), (0.5, 1.0), (0.54, 0.9), (0.8, taper), (0.84, taper * 0.9), (1.0, taper * 0.86)]
        fine = []
        for (z0, r0), (z1, r1) in zip(levels, levels[1:]):
            for k in range(4): t = k / 4; fine.append((z0 + (z1 - z0) * t, r0 + (r1 - r0) * t))
        fine.append(levels[-1])
        for z, rr in fine:
            ring = []
            for i in range(seg):
                a = i / seg * math.tau
                k = 1 + 0.22 * noise.fractal(Vector((math.cos(a) * 2.2 + seed, math.sin(a) * 2.2, z * 2.5)), 1, 2, 5)
                ring.append(bm.verts.new((math.cos(a) * rx * rr * k, math.sin(a) * rx * 0.6 * rr * k, z * h)))
            rings.append(ring)
        for a, b in zip(rings, rings[1:]):
            for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
        bm.faces.new(rings[-1])
    obj(bmm(f), m, (x, d, -0.5))
mesa(130, 190, 17, 34, redrock, 1); mesa(470, 330, 16, 33, midrock, 4); mesa(1500, 300, 22, 40, midrock, 7); mesa(1850, 180, 16, 36, redrock, 11)
mesa(760, 800, 46, 52, farrock, 15); mesa(1180, 900, 36, 70, farrock, 19, 0.6); mesa(1700, 850, 60, 60, farrock, 23); mesa(150, 850, 70, 66, farrock, 27)

# ---------- cacti
cactus = noisy("cactus", "#2E6A34", "#56964A", 8, 0.6, 0.4); bloom = mk("bloom", "#FF5F8A", 0.5); spine = mk("spine", "#F2E8C0", 0.6)
def column(pts, rad):
    seg = 28
    def f(bm):
        rings = []
        for n, p in enumerate(pts):
            d_ = (pts[min(n + 1, len(pts) - 1)] - pts[max(n - 1, 0)]).normalized()
            u = d_.orthogonal().normalized(); v = d_.cross(u)
            rings.append([bm.verts.new(p + (u * math.cos(i / seg * math.tau) + v * math.sin(i / seg * math.tau)) * rad * (1 + 0.09 * (1 if i % 2 else -1))) for i in range(seg)])
        for a, b in zip(rings, rings[1:]):
            for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    obj(bmm(f), cactus, (0, 0, 0))
    ico(rad * 1.02, pts[-1], cactus, 3)
def saguaro(px, d, h, flower=True):
    x = X(px, d); base = Vector((x, d, 0)); rad = h * 0.075
    column([base + Vector((0, 0, h * t / 10)) for t in range(11)], rad)
    for sd, z0, up in [(-1, 0.45, 0.30), (1, 0.58, 0.26)]:
        out = h * 0.2
        arm = [base + Vector((sd * out * math.sin(a), 0, z0 * h + out * (1 - math.cos(a)) * 0.7)) for a in [j / 6 * math.pi / 2 for j in range(7)]]
        arm += [arm[-1] + Vector((0, 0, up * h * j / 5)) for j in range(1, 6)]
        column(arm, rad * 0.68)
        if flower: ico(rad * 0.35, arm[-1] + Vector((0, 0, rad * 0.7)), bloom, 2, (1, 1, 0.6))
def barrelc(px, d, rad):
    x = X(px, d)
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=5, radius=rad)
        for v in bm.verts:
            a = math.atan2(v.co.y, v.co.x); v.co *= 1 + 0.07 * math.cos(a * 16); v.co.z *= 1.05
    obj(bmm(f), cactus, (x, d, rad * 0.85), True)
    for i in range(5): ico(rad * 0.16, (x + math.cos(i * 1.26) * rad * 0.3, d + math.sin(i * 1.26) * rad * 0.3, rad * 1.93), bloom, 2)
rockm = noisy("rock", "#8E4426", "#C47448", 2.0, 0.95, 1.0)
def boulder(px, d, rad): ico(rad, (X(px, d), d, rad * 0.3), rockm, 4, (1.2, 1, 0.75), 0.45, False)
for i in range(130):
    d = random.uniform(EDGE_D + 4, EDGE_D + 90); px = random.uniform(-200, W + 200)
    if i % 9 == 0 and (px < W * 0.3 or px > W * 0.7): saguaro(px, d, random.uniform(2.0, 4.2))
    elif i % 3 == 0: boulder(px, d, random.uniform(0.15, 0.6))
    else:
        for k in range(14):
            a = random.uniform(0, math.tau); bx = X(px, d) + math.cos(a) * 0.3; by = d + math.sin(a) * 0.3
            mesh([(bx - 0.03, by, 0), (bx + 0.03, by, 0), (bx + random.uniform(-0.25, 0.25), by, random.uniform(0.2, 0.55))], [(0, 1, 2)], noisy("dry%d_%d" % (i, k), "#9A7A38", "#C4A452", 4) if k == 0 and i == 1 else bpy.data.materials.get("drym") or mk("drym", "#B08E42", 0.9))
pebble = noisy("pebble", "#8E5A34", "#D09A66", 10)
for i in range(1100):
    d = random.uniform(8, EDGE_D + 6); ico(random.uniform(0.015, 0.06), (random.uniform(-0.62, 0.62) * d, d, 0.0), pebble, 1, (1, 1, 0.5), 0, False)

# ---------- ranch fence, wagon wheel, barrel
wood = grain("wood", "#3E2410", "#7A4E2A", "#A8764A", (6, 6, 0.8), 0.6, 0.6); rail = grain("rail", "#3E2410", "#7A4E2A", "#A8764A", (0.7, 9, 9), 0.6, 0.6)
iron = mk("iron", "#3B3A39", 0.45, 0.85)
x = -16.0
while x < 16:
    lathe([(0.11, 0), (0.1, 0.95), (0.0001, 1.02)], wood, (x, EDGE_D + 0.5, 0), 12); x += 2.3
for z in (0.38, 0.75): box((32, 0.08, 0.14), (0, EDGE_D + 0.5, z), rail, 0.02, (0, 0.001, 0))
def wagonwheel(px, d, s, yaw):
    x = X(px, d); c = Vector((x, d, 0.95 * s)); u = Vector((math.cos(yaw), math.sin(yaw), 0)); v = Vector((0, 0, 1))
    for i in range(32):
        a0 = i / 32 * math.tau; a1 = (i + 1) / 32 * math.tau
        for rad, th, m in [(0.9, 0.09, rail), (0.99, 0.035, iron)]:
            tube(c + (u * math.cos(a0) + v * math.sin(a0)) * rad * s, c + (u * math.cos(a1) + v * math.sin(a1)) * rad * s, th * s, th * s, m, 8)
    for i in range(10):
        a = i / 10 * math.tau; tube(c, c + (u * math.cos(a) + v * math.sin(a)) * 0.88 * s, 0.05 * s, 0.04 * s, wood, 8)
    lathe([(0.19 * s, -0.14), (0.19 * s, 0.14)], iron, tuple(c), 24, True, (math.pi / 2, 0, yaw))
def barrel(px, d, s):
    x = X(px, d); P = lambda z: 0.46 + 0.16 * math.sin(math.pi * z / 1.25)
    for k in range(18):
        def f(bm, k=k):
            a0 = k / 18 * math.tau + 0.012; a1 = (k + 1) / 18 * math.tau - 0.012
            rows = [[bm.verts.new((P(z) * s * math.cos(a), P(z) * s * math.sin(a), z * s)) for a in (a0, (a0 + a1) / 2, a1)] for z in [i / 10 * 1.25 for i in range(11)]]
            for p, q in zip(rows, rows[1:]):
                for j in range(2): bm.faces.new((p[j], p[j + 1], q[j + 1], q[j]))
        obj(bmm(f), wood, (x, d, 0), True)
    for z in (0.14, 0.34, 0.91, 1.11): lathe([(P(z) * s + 0.012, z * s - 0.035), (P(z) * s + 0.022, z * s), (P(z) * s + 0.012, z * s + 0.035)], iron, (x, d, 0), 48)
    lathe([(P(1.2) * s * 0.96, 1.19 * s), (P(1.2) * s * 0.96, 1.21 * s)], rail, (x, d, 0), 48)
if not TALL:
    saguaro(55, EDGE_D + 1.5, 5.2); saguaro(1875, EDGE_D + 1.8, 4.6); saguaro(520, EDGE_D + 7, 3.0, False); saguaro(1390, EDGE_D + 9, 3.2, False)
    wagonwheel(190, near(880), 1.0, 0.25); barrel(345, near(850), 0.95); boulder(80, near(975), 0.55); barrelc(330, near(965), 0.36); barrelc(450, near(945), 0.22)
    barrel(1800, near(845), 1.05); boulder(1870, near(975), 0.6); barrelc(1720, near(955), 0.42); barrelc(1610, near(1000), 0.24); boulder(1650, near(930), 0.25)
else:
    saguaro(30, EDGE_D + 1.5, 4.4); saguaro(1055, EDGE_D + 1.8, 3.9)
    barrelc(75, near(1240), 0.3); boulder(210, near(1300), 0.2); barrel(1030, near(1180), 0.7); barrelc(960, near(1280), 0.24)

# ---------- tumbleweed (rolls in its own layer)
before = set(sc.collection.objects)
twig = noisy("twig", "#7A5426", "#B4864A", 9, 0.9, 0.3)
TD = near(1045 if not TALL else 1335); TR = 0.42 if not TALL else 0.3
TC = Vector((X(W * 0.62, TD), TD, TR))
for i in range(150):
    a = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
    b = a.orthogonal().normalized(); c = a.cross(b); rr = TR * random.uniform(0.55, 1.0); a0 = random.uniform(0, 6)
    path([TC + (b * math.cos(a0 + t * 0.35) + c * math.sin(a0 + t * 0.35)) * rr + a * random.uniform(-0.02, 0.02) for t in range(8)], 0.008, 0.004, twig, 4)
GROUPS = {"tumble": set(sc.collection.objects) - before}
print("HUB", pixel(TC))
finish(GROUPS, free=("tumble",))
