# Shared kit for the 3D episode worlds.  A scene script does:  exec(open(<this file>).read())
# It brings the pirate scene's helpers, camera, sky and sun (so every world is framed alike), plus the shapes the
# other worlds share, and finish(), which renders either the base plate or one moving layer.
import os
_dir = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_dir, "pirate_real.py")).read().split("# ---------- ocean")[0])

def sky(stops, cloud, sun_col, energy, rx, rz, strength=1.0):
    for el, c in zip(r.color_ramp.elements, stops): el.color = lin(c)
    for n in [n for n in sc.world.node_tree.nodes if n.type == "MIX"]: n.inputs["B"].default_value = lin(cloud)
    sc.world.node_tree.nodes["Background"].inputs[1].default_value = strength
    sun.color = sun_col; sun.energy = energy; so.rotation_euler = (math.radians(rx), 0, math.radians(rz))

def noisy(name, c1, c2, scale, rough=0.9, bump=0.6):
    m = mk(name, c1, rough); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    g = node(nt, "ShaderNodeNewGeometry"); n = node(nt, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 10
    nt.links.new(g.outputs["Position"], n.inputs["Vector"])
    rp = node(nt, "ShaderNodeValToRGB"); e = rp.color_ramp.elements; e[0].position = 0.38; e[0].color = lin(c1); e[1].position = 0.64; e[1].color = lin(c2)
    nt.links.new(n.outputs["Fac"], rp.inputs[0]); nt.links.new(rp.outputs[0], b.inputs["Base Color"])
    bp = node(nt, "ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m

def glow(name, color, strength):
    m = mk(name, color, 0.4); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = lin(color); b.inputs["Emission Strength"].default_value = strength
    return m

def ico(rad, loc, m, sub=3, sq=(1, 1, 1), bumpy=0.0, smooth=True):
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=rad)
        for v in bm.verts:
            k = 1 + bumpy * noise.fractal(v.co * (1.6 / rad), 1, 2, 3)
            v.co = Vector((v.co.x * sq[0] * k, v.co.y * sq[1] * k, v.co.z * sq[2] * k))
    return obj(bmm(f), m, loc, smooth)

def mesh(verts, faces, m, loc=(0, 0, 0)):
    me = bpy.data.meshes.new("m"); me.from_pydata(verts, [], faces); me.update()
    return obj(me, m, loc)

def leaf_mesh(m):
    me = bpy.data.meshes.new("lf"); me.from_pydata([(0, -0.5, 0), (0.28, 0, 0.07), (0, 0.55, 0), (-0.28, 0, 0.07)], [], [(0, 1, 2, 3)]); me.materials.append(m); return me

def instance(me, loc, rot=(0, 0, 0), scale=(1, 1, 1)):
    o = link(bpy.data.objects.new("i", me)); o.location = loc; o.rotation_euler = rot; o.scale = scale; return o

def path(points, r1, r2, m, seg=10):
    n = len(points) - 1
    for i, (p, q) in enumerate(zip(points, points[1:])):
        a = r1 + (r2 - r1) * i / n; b = r1 + (r2 - r1) * (i + 1) / n
        tube(p, q + (q - p) * 0.1, a, b, m, seg)

def lamp(loc, color, energy, size=0.3):
    L = bpy.data.lights.new("p", "POINT"); L.energy = energy; L.color = color; L.shadow_soft_size = size
    o = link(bpy.data.objects.new("p", L)); o.location = loc; return o

near = lambda row: FPX * CAM_H / (row - HORIZON)
EDGE_D = FPX * CAM_H / (EDGE_ROW - HORIZON)

def finish(groups, free=(), exposure=0.3, look="AgX - Medium High Contrast"):
    """groups: layer name -> objects. base hides them from the camera (they still cast shadows). A layer in `free`
    turns or travels, so nothing may be cut out of it; the others keep what stands in front of them as holes."""
    moving = set().union(*groups.values()) if groups else set()
    if os.environ.get("PREVIEW"): pass
    elif LAYER == "base":
        for o in moving: o.visible_camera = False
    else:
        for o in sc.collection.objects:
            if o.type == "MESH" and o not in groups[LAYER]:
                if LAYER in free: o.visible_camera = False
                else: o.is_holdout = True
        sc.render.film_transparent = True
    sc.render.engine = "CYCLES"
    pr = bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type = "METAL"; pr.get_devices()
    for dv in pr.devices: dv.use = True
    sc.cycles.device = "GPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = look; sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if (LAYER != "base" and not os.environ.get("PREVIEW")) else "RGB"
    sc.render.filepath = OUT
    bpy.ops.render.render(write_still=True)

def pixel(p):
    """where a world point lands in the frame, for a CSS transform-origin"""
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    q = world_to_camera_view(sc, co, p)
    return (round(q.x * 100, 2), round((1 - q.y) * 100, 2))
