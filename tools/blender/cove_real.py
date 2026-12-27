# Kelp Cove, under the sea (E15).  blender -b -P tools/blender/cove_real.py -- <out.png> <any> <wide|tall> <base|kelpL|kelpR> <samples>
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "kit.py")).read())
sky(["#0C4A72", "#0E6088", "#137CA0", "#24A0B8", "#5CCCD0"], "#48BCC8", (0.7, 0.92, 1.0), 2.8, 28, -20, 0.8)

def sand_mat():
    m = noisy("sand", "#8A7A52", "#B4A070", 1.2, 0.95, 0.6); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    g = node(nt, "ShaderNodeNewGeometry")
    # caustics: the bright net of light a rippled surface throws on the sea floor
    n = node(nt, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 0.35; n.inputs["Detail"].default_value = 2
    nt.links.new(g.outputs["Position"], n.inputs["Vector"])
    mix = node(nt, "ShaderNodeVectorMath", operation="ADD"); sc_ = node(nt, "ShaderNodeVectorMath", operation="SCALE"); sc_.inputs["Scale"].default_value = 2.5
    nt.links.new(n.outputs["Color"], sc_.inputs[0]); nt.links.new(g.outputs["Position"], mix.inputs[0]); nt.links.new(sc_.outputs[0], mix.inputs[1])
    v = node(nt, "ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); v.inputs["Scale"].default_value = 0.75
    nt.links.new(mix.outputs[0], v.inputs["Vector"])
    mr = node(nt, "ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); mr.inputs["From Min"].default_value = 0.0; mr.inputs["From Max"].default_value = 0.09
    mr.inputs["To Min"].default_value = 0.2; mr.inputs["To Max"].default_value = 0.0
    nt.links.new(v.outputs["Distance"], mr.inputs["Value"])
    b.inputs["Emission Color"].default_value = lin("#D8FFF0"); nt.links.new(mr.outputs["Result"], b.inputs["Emission Strength"])
    return m
sand = sand_mat()
def floor(bm):
    nx, ny = 240, 200; g = []
    for j in range(ny + 1):
        t = j / ny; y = 2 + (t ** 2) * 260; row = []
        for i in range(nx + 1):
            x = (i / nx - 0.5) * (30 + y * 1.3)
            z = 0.12 * noise.fractal(Vector((x * 0.25, y * 0.25, 0)), 1, 2, 4) + 0.025 * math.sin(y * 3.1 + 2 * noise.noise(Vector((x * 0.3, y * 0.1, 0))))
            if y < EDGE_D + 1: z *= 0.35
            row.append(bm.verts.new((x, y, z - 0.05)))
        g.append(row)
    for j in range(ny):
        for i in range(nx): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])).smooth = True
obj(bmm(floor), sand)

# ---------- far rock walls fading into the blue
def rockm(name, c1, c2): return noisy(name, c1, c2, 0.5, 0.9, 1.0)
far1 = mk("far1", "#0E4660", 1.0); far2 = mk("far2", "#135A76", 1.0); near_rock = rockm("nrock", "#3E5A52", "#6E8874"); moss = rockm("moss", "#4A6E3A", "#7E9A52")
def stack(px, d, rad, h, m):
    for i in range(7):
        t = i / 7
        ico(rad * (1 - t * 0.7), (X(SX(px), d) + random.uniform(-0.3, 0.3) * rad, d, h * t), m, 5, (1, 0.8, 1.1), 0.35)
stack(80, 230, 22, 40, far2); stack(520, 260, 14, 20, far2); stack(1420, 250, 16, 24, far2); stack(1880, 220, 22, 44, far2)
stack(-40, 90, 6, 12, far1); stack(1990, 90, 7, 14, far1)
def boulder(px, d, rad, m=near_rock): ico(rad, (X(px, d), d, rad * 0.25), m, 5, (1.15, 1, 0.75), 0.4)

# ---------- corals
def coral_mat(name, c):
    m = noisy(name, c[0], c[1], 9, 0.55, 0.5); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = lin(c[1]); b.inputs["Emission Strength"].default_value = 0.08
    return m
pink = coral_mat("pink", ("#D8386E", "#FF78A8")); orange = coral_mat("orange", ("#E4641A", "#FFA044")); violet = coral_mat("violet", ("#6E38B8", "#A876E8"))
yellow = coral_mat("yellow", ("#D8A414", "#FFD84A")); red = coral_mat("red", ("#B82424", "#EC4A3A"))
def branch(p, direction, length, rad, depth, m):
    q = p + direction * length
    tube(p, q, rad, rad * 0.75, m, 10); ico(rad * 0.78, q, m, 2)
    if depth <= 0: return
    for i in range(random.choice([2, 2, 3])):
        nd = (direction + Vector((random.uniform(-0.8, 0.8), random.uniform(-0.5, 0.5), random.uniform(0.0, 0.7)))).normalized()
        branch(q, nd, length * 0.78, rad * 0.72, depth - 1, m)
def staghorn(px, d, s, m):
    base = Vector((X(px, d), d, 0))
    for i in range(3): branch(base, Vector((random.uniform(-0.6, 0.6), random.uniform(-0.2, 0.2), 1)).normalized(), 0.45 * s, 0.09 * s, 3, m)
def brain(px, d, rad, m): ico(rad, (X(px, d), d, rad * 0.45), m, 6, (1.1, 1, 0.7), 0.14)
def tubes(px, d, s, m):
    for i in range(6):
        x = X(px, d) + random.uniform(-0.45, 0.45) * s; y = d + random.uniform(-0.3, 0.3) * s; h = random.uniform(0.5, 1.4) * s; rad = 0.13 * s
        lathe([(rad * 0.8, 0), (rad, h * 0.5), (rad * 1.15, h), (rad * 0.8, h), (rad * 0.6, h * 0.8)], m, (x, y, 0), 20)
def fan(px, d, s, m):
    base = Vector((X(px, d), d, 0))
    for i in range(17):
        a = math.radians(30 + i * 7.5)
        pts = [base + Vector((math.cos(a) * s * t + 0.06 * math.sin(t * 9 + i), 0, math.sin(a) * s * t)) for t in [j / 8 for j in range(9)]]
        path(pts, 0.035 * s, 0.012 * s, m, 6)
    for rr in (0.45, 0.68, 0.9):
        path([base + Vector((math.cos(a) * s * rr, 0, math.sin(a) * s * rr)) for a in [math.radians(30 + j * 5) for j in range(25)]], 0.012 * s, 0.012 * s, m, 5)
def starfish(px, d, s, a0, m):
    def f(bm):
        c = bm.verts.new((0, 0, 0.11 * s)); ring = []
        for i in range(30):
            a = i / 30 * math.tau + a0; rr = s * (0.13 + 0.30 * max(0, math.cos((i % 6) / 6 * math.tau)) ** 3)
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), 0.03)))
        for i in range(30): bm.faces.new((c, ring[i], ring[(i + 1) % 30]))
    obj(bmm(f), m, (X(px, d), d, 0.04))
shell = noisy("shell", "#E8C8B0", "#FFF0E0", 14, 0.35, 0.5)
def clam(px, d, s):
    ico(0.3 * s, (X(px, d), d, 0.07 * s), shell, 4, (1.2, 1, 0.35), 0.1)
    ico(0.3 * s, (X(px, d), d + 0.1 * s, 0.25 * s), shell, 4, (1.2, 0.3, 0.8), 0.1)
    ico(0.1 * s, (X(px, d), d - 0.05 * s, 0.17 * s), mk("pearl", "#FFF6F0", 0.08, coat=1.0), 4)

for i in range(90):
    d = random.uniform(EDGE_D + 3, EDGE_D + 45); px = random.uniform(-100, W + 100)
    k = i % 5
    if k == 0: boulder(px, d, random.uniform(0.3, 1.1), near_rock if i % 2 else moss)
    elif k == 1: staghorn(px, d, random.uniform(0.9, 1.6), random.choice([pink, orange, red, violet]))
    elif k == 2: tubes(px, d, random.uniform(0.8, 1.4), random.choice([violet, yellow, orange]))
    elif k == 3: fan(px, d, random.uniform(0.9, 1.6), random.choice([pink, red, violet]))
    else: brain(px, d, random.uniform(0.3, 0.7), random.choice([yellow, pink, moss]))
if not TALL:
    boulder(40, near(800), 0.9, moss); staghorn(150, near(830), 1.5, pink); tubes(330, near(900), 1.0, violet); brain(130, near(975), 0.45, yellow); starfish(300, near(1000), 0.6, 0.4, orange); clam(420, near(930), 0.9)
    boulder(1890, near(800), 0.9, moss); fan(1780, near(815), 1.7, red); tubes(1840, near(925), 0.9, yellow); staghorn(1720, near(945), 0.9, orange); starfish(1600, near(1010), 0.5, 1.2, pink); brain(1880, near(1000), 0.4, violet)
else:
    staghorn(70, near(1150), 0.9, pink); brain(60, near(1270), 0.3, yellow); starfish(220, near(1300), 0.34, 0.4, orange)
    fan(1010, near(1150), 1.0, red); tubes(1000, near(1260), 0.6, violet)

# ---------- kelp (sways in its own layers)
kelpm = [leaf_mesh(noisy("kelp%d" % i, a, b, 3.0, 0.45, 0.2)) for i, (a, b) in enumerate([("#2E6A20", "#6AA830"), ("#4A7A18", "#9CBA38")])]
stem = noisy("stem", "#2E4E14", "#527A22", 5, 0.7, 0.2)
def kelp(x, y, h, lean, seed):
    pts = [Vector((x + lean * (t / 24) ** 1.5 + 0.22 * math.sin(t * 0.55 + seed), y, h * t / 24)) for t in range(25)]
    path(pts, 0.07, 0.025, stem, 8)
    for i in range(2, 70):
        t = i / 70 * 24; k = int(t); p = pts[k].lerp(pts[min(24, k + 1)], t - k); sd = 1 if i % 2 else -1
        instance(kelpm[i % 2], p + Vector((sd * 0.28, random.uniform(-0.1, 0.1), 0.12)), (random.uniform(1.0, 1.5), sd * random.uniform(0.5, 0.95), random.uniform(-0.4, 0.4)), (0.42, 0.85, 0.42))
for i in range(26):
    d = random.uniform(EDGE_D + 8, EDGE_D + 40); px = random.choice([random.uniform(-50, W * 0.22), random.uniform(W * 0.78, W + 50)])
    kelp(X(px, d), d, random.uniform(3, 7), random.uniform(-0.8, 0.8), i)
GROUPS = {}
def clump(key, pxs, sign):
    before = set(sc.collection.objects)
    for i, px in enumerate(pxs):
        d = EDGE_D + 1.0 + i * 0.6; kelp(X(px, d), d, Z(70 + i * 110 if not TALL else 200 + i * 100, d), sign * (0.5 - i * 0.2), i * 2 + (0 if sign > 0 else 3))
    GROUPS[key] = set(sc.collection.objects) - before
clump("kelpL", [20, 110] if not TALL else [0, 70], 1)
clump("kelpR", [W - 25, W - 120] if not TALL else [W, W - 70], -1)
finish(GROUPS, exposure=0.05, look="AgX - High Contrast")
