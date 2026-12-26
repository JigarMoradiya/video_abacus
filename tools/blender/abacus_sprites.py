# 3D sprites for the soroban, on the exact viewBox geometry of src/components/Abacus.tsx.  blender -b -P tools/blender/abacus_sprites.py -- <out_dir>
import bpy, bmesh, math, random, sys
from mathutils import Vector
OUT=sys.argv[sys.argv.index("--")+1]
random.seed(3)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(((v+0.055)/1.055)**2.4 if v>0.04045 else v/12.92 for v in c)+(1,)

def mk(name, color="#888888", rough=0.5, metal=0.0, coat=0.0, trans=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=lin(color); b.inputs["Roughness"].default_value=rough
    b.inputs["Metallic"].default_value=metal; b.inputs["Coat Weight"].default_value=coat
    b.inputs["Transmission Weight"].default_value=trans
    return m

def node(nt,t,**kw):
    n=nt.nodes.new(t)
    for k,v in kw.items(): setattr(n,k,v)
    return n

def grain(name, c1, c2, c3, scale=(1.2,14,14), rough=0.45, bump=0.25, coat=0.0):
    """wood: noise stretched along the plank gives fibres, a second noise gives weathering"""
    m=mk(name,c1,rough,coat=coat); nt=m.node_tree; b=nt.nodes["Principled BSDF"]
    tc=node(nt,"ShaderNodeTexCoord"); oi=node(nt,"ShaderNodeObjectInfo")
    add=node(nt,"ShaderNodeVectorMath",operation="ADD")
    mul=node(nt,"ShaderNodeVectorMath",operation="SCALE"); mul.inputs["Scale"].default_value=37
    nt.links.new(oi.outputs["Random"],mul.inputs[0])
    nt.links.new(tc.outputs["Object"],add.inputs[0]); nt.links.new(mul.outputs[0],add.inputs[1])
    mp=node(nt,"ShaderNodeMapping"); mp.inputs["Scale"].default_value=scale
    nt.links.new(add.outputs[0],mp.inputs[0])
    n1=node(nt,"ShaderNodeTexNoise"); n1.inputs["Scale"].default_value=1.0; n1.inputs["Detail"].default_value=12; n1.inputs["Roughness"].default_value=0.68; n1.inputs["Distortion"].default_value=1.6
    nt.links.new(mp.outputs[0],n1.inputs["Vector"])
    r=node(nt,"ShaderNodeValToRGB"); e=r.color_ramp.elements
    e[0].position=0.36; e[0].color=lin(c1); e[1].position=0.68; e[1].color=lin(c3)
    x=e.new(0.50); x.color=lin(c2)
    nt.links.new(n1.outputs["Fac"],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs["Base Color"])
    bp=node(nt,"ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=0.05
    nt.links.new(n1.outputs["Fac"],bp.inputs["Height"]); nt.links.new(bp.outputs[0],b.inputs["Normal"])
    mr=node(nt,"ShaderNodeMapRange"); mr.inputs["To Min"].default_value=rough-0.15; mr.inputs["To Max"].default_value=rough+0.2
    nt.links.new(n1.outputs["Fac"],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs["Roughness"])
    return m


def setup():
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    wd=bpy.data.worlds.new("w"); sc.world=wd; wd.use_nodes=True
    bg=wd.node_tree.nodes["Background"]; bg.inputs[0].default_value=(0.80,0.76,0.72,1); bg.inputs[1].default_value=0.55
    for n,rx,rz,e,c in [("key",48,-35,2.0,(1,0.93,0.82)),("fill",70,50,0.45,(0.82,0.88,1)),("top",12,0,0.5,(1,1,1))]:
        L=bpy.data.lights.new(n,"SUN"); L.energy=e; L.color=c; L.angle=math.radians(20)
        o=sc.collection.objects.link(bpy.data.objects.new(n,L)) or sc.collection.objects[n]
        o.rotation_euler=(math.radians(rx),0,math.radians(rz))
def link(o): sc.collection.objects.link(o); return o
def obj(me,m=None,loc=(0,0,0),smooth=False):
    o=link(bpy.data.objects.new("o",me)); o.location=loc
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def bmm(fn):
    bm=bmesh.new(); fn(bm); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new("m"); bm.to_mesh(me); bm.free(); return me
def box(sz,loc,m,bev=0.04,rot=(0,0,0)):
    def f(bm):
        bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((v.co.x*sz[0],v.co.y*sz[1],v.co.z*sz[2]))
    o=obj(bmm(f),m,loc); o.rotation_euler=rot
    if bev:
        md=o.modifiers.new("b","BEVEL"); md.width=bev; md.segments=4
    return o
def lathe(profile,m,loc=(0,0,0),seg=64,smooth=True,rot=(0,0,0)):
    def f(bm):
        rings=[[bm.verts.new((r*math.cos(i/seg*math.tau),r*math.sin(i/seg*math.tau),z)) for i in range(seg)] for r,z in profile]
        for a,b in zip(rings,rings[1:]):
            for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    o=obj(bmm(f),m,loc,smooth); o.rotation_euler=rot; return o
def tube(p,q,r1,r2,m,seg=20):
    d=q-p; o=lathe([(r1,-d.length/2),(r2,d.length/2)],m,(p+q)/2,seg)
    o.rotation_euler=d.to_track_quat("Z","Y").to_euler(); return o


def shoot(name,x0,y0,w,h,k):
    """render viewBox rect (x0,y0,w,h) at k pixels per viewBox unit; SVG y grows downward"""
    cam=bpy.data.cameras.new("c"); cam.type="ORTHO"; cam.ortho_scale=max(w,h)/100
    co=link(bpy.data.objects.new("c",cam)); co.location=((x0+w/2)/100,-20,-(y0+h/2)/100); co.rotation_euler=(math.pi/2,0,0); sc.camera=co
    sc.render.engine="CYCLES"
    pr=bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type="METAL"; pr.get_devices()
    for dv in pr.devices: dv.use=True
    sc.cycles.device="GPU"; sc.cycles.samples=96; sc.cycles.use_denoising=True; sc.render.film_transparent=True
    sc.render.resolution_x,sc.render.resolution_y=round(w*k),round(h*k)
    sc.view_settings.view_transform="Standard"
    sc.render.image_settings.file_format="PNG"; sc.render.image_settings.color_mode="RGBA"
    sc.render.filepath=OUT+"/"+name+".png"; bpy.ops.render.render(write_still=True)
def slab(x0,y0,x1,y1,dep,yc,m,bev=0.07):
    return box(((x1-x0)/100,dep,(y1-y0)/100),((x0+x1)/200,yc,-(y0+y1)/200),m,bev)

N,PITCH,LW,IH=5,115,20,437
W_,H_=N*PITCH+2*LW,IH+2*LW
# ---- frame, panel and rods
setup()
frame=grain("frame","#2A1005","#5E2C0E","#9A5220",(0.9,8,8),0.28,0.25,0.7)
panel=grain("panel","#4A2E18","#64421F","#7C552C",(0.5,7,7),0.6,0.12)
brass=mk("brass","#D8B25A",0.22,1.0)
slab(10,2,W_-10,H_-2,0.1,0.34,panel,0)
T=LW; O=8
TY=9; OY=17          # top and bottom sit OUTSIDE the beads' travel, so a length of rod shows past the end beads
slab(-O,-OY,W_+O,TY,0.55,0.05,frame,0.05); slab(-O,H_-TY,W_+O,H_+OY,0.55,0.05,frame,0.05)
slab(-O,-2,T,H_+2,0.53,0.05,frame,0.05); slab(W_-T,-2,W_+O,H_+2,0.53,0.05,frame,0.05)
for i in range(N):
    cx=LW+i*PITCH+PITCH/2
    tube(Vector((cx/100,0.05,-(TY-4)/100)),Vector((cx/100,0.05,-(H_-TY+4)/100)),0.052,0.052,brass,32)
# brass corner fittings with rivets
for cx0,cy0,dx,dy in [(-O,-OY,1,1),(W_+O,-OY,-1,1),(-O,H_+OY,1,-1),(W_+O,H_+OY,-1,-1)]:
    for a,b in [((0,0),(58,TY+OY-2)),((0,0),(T+O-2,58))]:
        xs=sorted((cx0+dx*a[0],cx0+dx*b[0])); ys=sorted((cy0+dy*a[1],cy0+dy*b[1]))
        slab(xs[0],ys[0],xs[1],ys[1],0.05,-0.245,brass,0.02)
    for px,py in [(13,13),(44,13),(13,44)]:
        lathe([(0.055,0),(0.04,0.025),(0.0001,0.032)],brass,((cx0+dx*px)/100,-0.27,-(cy0+dy*py)/100),20,True,(math.pi/2,0,0))
shoot("back",-30,-30,W_+60,H_+60,2.4)
# ---- the reckoning bar (drawn over the beads), with a pearl dot per rod
setup()
frame=grain("frame","#2A1005","#5E2C0E","#9A5220",(0.9,8,8),0.28,0.25,0.7)
pearl=mk("pearl","#FFF4DC",0.15)
BY=LW+122
slab(10,BY,W_-10,BY+16,0.66,0.0,frame,0.05)
for i in range(N):
    lathe([(0.045,0),(0.036,0.02),(0.0001,0.028)],pearl,((LW+i*PITCH+PITCH/2)/100,-0.33,-(BY+8)/100),24,True,(math.pi/2,0,0))
shoot("beam",0,BY-12,W_,40,2.4)
# ---- the two beads
def bead(name,m):
    r=0.55; hh=0.305
    lathe([(0.07,-hh),(r*0.47,-hh*0.99),(r*0.54,-hh*0.93),(r*0.97,-hh*0.13),(r,-hh*0.04),(r,hh*0.04),(r*0.97,hh*0.13),(r*0.54,hh*0.93),(r*0.47,hh*0.99),(0.07,hh)],m,(0,0,0),96,False)
    o=sc.collection.objects[-1]
    for p in o.data.polygons: p.use_smooth=True
    md=o.modifiers.new("e","EDGE_SPLIT"); md.split_angle=math.radians(28)
    shoot(name,-60,-35,120,70,4)
setup(); bead("bead_on",grain("on","#E05E00","#FF8A00","#FFB21A",(0.8,6,6),0.16,0.08,1.0))
setup(); bead("bead_off",grain("off","#C9B795","#E2D3B2","#F4E9CE",(0.8,6,6),0.24,0.08,0.8))

# ---- UI boards: a wooden frame round aged parchment (9-slice in CSS), and two 3D number tiles
def noisy(name,c1,c2,scale):
    m=mk(name,c1,0.85); nt=m.node_tree; bs=nt.nodes["Principled BSDF"]
    g=node(nt,"ShaderNodeNewGeometry"); n=node(nt,"ShaderNodeTexNoise"); n.inputs["Scale"].default_value=scale; n.inputs["Detail"].default_value=10
    nt.links.new(g.outputs["Position"],n.inputs["Vector"])
    r=node(nt,"ShaderNodeValToRGB"); e=r.color_ramp.elements; e[0].position=0.35; e[0].color=lin(c1); e[1].position=0.68; e[1].color=lin(c2)
    nt.links.new(n.outputs["Fac"],r.inputs[0]); nt.links.new(r.outputs[0],bs.inputs["Base Color"])
    return m
setup()
frame=grain("frame","#3A1A08","#70380F","#A85E24",(0.9,6,6),0.3,0.3,0.7)
brass=mk("brass","#E0B85C",0.22,1.0)
paper=noisy("paper","#EBD3A0","#FBEBC4",1.1)
slab(16,16,384,384,0.1,0.2,paper,0)
for x0,y0,x1,y1 in [(0,0,400,30),(0,370,400,400),(0,18,30,382),(370,18,400,382)]:
    slab(x0,y0,x1,y1,0.4,0.0,frame,0.09)
for px,py in [(17,17),(383,17),(17,383),(383,383)]:
    lathe([(0.12,0),(0.09,0.06),(0.0001,0.08)],brass,(px/100,-0.21,-py/100),32,True,(math.pi/2,0,0))
shoot("board",0,0,400,400,1.0)
for name,cols in [("tile_red",("#8E0F2E","#B8143C","#D8274C")),("tile_wood",("#D9B77A","#EBCF98","#F7E2B2"))]:
    setup(); slab(2,2,118,112,0.3,0.0,grain(name,*cols,(0.6,5,5),0.22,0.06,1.0),0.14)
    shoot(name,0,0,120,120,2.0)
