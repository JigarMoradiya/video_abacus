# Realistic (Cycles) Pirate Island for E11.  blender -b -P tools/blender/pirate_real.py -- <out.png> <mood A-D> <wide|tall> <base|palmL|palmR|ship> <samples>
# base = the whole scene without the three moving layers (they still cast shadows); the others are transparent layers that Remotion moves.
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise
argv=sys.argv[sys.argv.index("--")+1:]
OUT,MOOD,ASPECT,LAYER,SAMPLES=argv[0],argv[1],argv[2],argv[3],int(argv[4])
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
TALL=ASPECT=="tall"
W,H=(1080,1350) if TALL else (1920,1080)
FPX=1700.0 if TALL else 2100.0
HORIZON=600 if TALL else 395
EDGE_ROW=905 if TALL else 655
CAM_H=3.2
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


cam=bpy.data.cameras.new("c"); cam.sensor_fit="VERTICAL" if TALL else "HORIZONTAL"; cam.sensor_width=36; cam.sensor_height=36
cam.lens=FPX*36/max(W,H); cam.shift_y=(HORIZON-H/2)/max(W,H)
cam.dof.use_dof=True; cam.dof.focus_distance=16; cam.dof.aperture_fstop=0.55
co=link(bpy.data.objects.new("c",cam)); co.location=(0,0,CAM_H); co.rotation_euler=(math.pi/2,0,0); sc.camera=co
def X(px,d): return (px-W/2)*d/FPX
def Z(py,d): return CAM_H+(HORIZON-py)*d/FPX
def SX(px): return px*W/1920            # a column given on the 16:9 layout
MOODS={
 "A":dict(stops=["#FBE7C4","#EAE9E2","#AFD2EF","#74AEE6","#3577C8"],cloud="#FFF6E8",sun=(1.0,0.87,0.68),se=4.2,rx=56,rz=-42,bg=0.95),
 "B":dict(stops=["#E8F2F4","#CFE6F4","#92C6EF","#57A0E6","#1F66BE"],cloud="#FFFFFF",sun=(1.0,0.95,0.86),se=4.6,rx=40,rz=30,bg=1.0),
 "C":dict(stops=["#FFD08A","#FFC9A0","#DDB4C0","#9AA6D0","#4E6DB0"],cloud="#FFE0C4",sun=(1.0,0.66,0.38),se=4.6,rx=70,rz=-55,bg=0.95),
 "D":dict(stops=["#FF9A62","#E07C86","#9A68A0","#5C4A92","#27265E"],cloud="#F3A7A0",sun=(1.0,0.50,0.30),se=3.4,rx=78,rz=-60,bg=0.9),
}
M=MOODS[MOOD]
wd=bpy.data.worlds.new("w"); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; nt.nodes.clear()
tc=node(nt,"ShaderNodeTexCoord"); sep=node(nt,"ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Generated"],sep.inputs[0])
r=node(nt,"ShaderNodeValToRGB"); e=r.color_ramp.elements; top=HORIZON/FPX
e[0].position=0.0; e[0].color=lin(M["stops"][0]); e[1].position=top*1.05; e[1].color=lin(M["stops"][4])
for f,c in zip((0.13,0.36,0.62),M["stops"][1:4]): e.new(top*f).color=lin(c)
nt.links.new(sep.outputs["Z"],r.inputs[0])
def clouds(prev,scale,zs,lo,hi,col,offset):
    mp=node(nt,"ShaderNodeMapping"); mp.inputs["Scale"].default_value=(1.6,1.6,zs); mp.inputs["Location"].default_value=(offset,0,offset); nt.links.new(tc.outputs["Generated"],mp.inputs[0])
    n=node(nt,"ShaderNodeTexNoise"); n.inputs["Scale"].default_value=scale; n.inputs["Detail"].default_value=15; n.inputs["Roughness"].default_value=0.62; n.inputs["Distortion"].default_value=0.3
    nt.links.new(mp.outputs[0],n.inputs["Vector"])
    m=node(nt,"ShaderNodeMapRange"); m.interpolation_type="SMOOTHSTEP"; m.inputs["From Min"].default_value=lo; m.inputs["From Max"].default_value=hi
    nt.links.new(n.outputs["Fac"],m.inputs[0])
    x=node(nt,"ShaderNodeMix",data_type="RGBA"); nt.links.new(m.outputs[0],x.inputs["Factor"]); nt.links.new(prev,x.inputs["A"]); x.inputs["B"].default_value=lin(col)
    return x.outputs["Result"]
sky=clouds(r.outputs[0],4.2,9.0,0.52,0.75,M["cloud"],3.1)
sky=clouds(sky,2.4,5.0,0.50,0.66,M["cloud"],0.0)
bg=node(nt,"ShaderNodeBackground"); out=node(nt,"ShaderNodeOutputWorld")
nt.links.new(sky,bg.inputs[0]); nt.links.new(bg.outputs[0],out.inputs[0]); bg.inputs[1].default_value=M["bg"]
sun=bpy.data.lights.new("s","SUN"); sun.energy=M["se"]; sun.color=M["sun"]; sun.angle=math.radians(1.5)
so=link(bpy.data.objects.new("s",sun)); so.rotation_euler=(math.radians(M["rx"]),0,math.radians(M["rz"]))
# ---------- ocean (real wave spectrum)
water=mk("water","#04465A",0.06); 
water.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value=1.33
nt=water.node_tree; b=nt.nodes["Principled BSDF"]
tc=node(nt,"ShaderNodeNewGeometry"); rn=node(nt,"ShaderNodeTexNoise"); rn.inputs["Scale"].default_value=1.3; rn.inputs["Detail"].default_value=6
nt.links.new(tc.outputs["Position"],rn.inputs["Vector"])
bp=node(nt,"ShaderNodeBump"); bp.inputs["Strength"].default_value=0.35; bp.inputs["Distance"].default_value=0.25
nt.links.new(rn.outputs["Fac"],bp.inputs["Height"]); nt.links.new(bp.outputs[0],b.inputs["Normal"])
om=bpy.data.meshes.new("sea"); om.from_pydata([(0,0,0),(1,0,0),(0,1,0)],[],[(0,1,2)])
sea=obj(om,water,(-200,8,-1.1))
md=sea.modifiers.new("o","OCEAN"); md.geometry_mode="GENERATE"; md.repeat_x=8; md.repeat_y=12
md.resolution=18; md.viewport_resolution=18; md.spatial_size=50; md.size=1.0; md.wave_scale=0.9; md.choppiness=0.9; md.wind_velocity=9; md.time=2.0
box((6000,6000,0.1),(0,3200,-1.7),water,0)

# ---------- terrain islands
def terrain(cx,cy,rx,ry,h,m_sand,m_green):
    def f(bm):
        n=150; g=[]
        for j in range(n+1):
            row=[]
            for i in range(n+1):
                u=i/n*2-1; v=j/n*2-1; rr=math.sqrt(u*u+v*v)
                z=max(0,1-rr**2)**1.3*h*(0.75+0.55*noise.fractal(Vector((u*2.6+cx,v*2.6,0.3)),1,2,5))
                z=z-0.05 if rr<1 else -0.6
                row.append(bm.verts.new((u*rx,v*ry,z)))
            g.append(row)
        for j in range(n):
            for i in range(n):
                fc=bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i])); fc.smooth=True
                fc.material_index=1 if sum(v.co.z for v in fc.verts)/4>h*0.34 else 0
    me=bmm(f); me.materials.append(m_sand); me.materials.append(m_green)
    obj(me,None,(cx,cy,-1.05))
def noisy(name,c1,c2,scale,rough=0.9,bump=0.6):
    m=mk(name,c1,rough); nt=m.node_tree; b=nt.nodes["Principled BSDF"]
    g=node(nt,"ShaderNodeNewGeometry"); n=node(nt,"ShaderNodeTexNoise"); n.inputs["Scale"].default_value=scale; n.inputs["Detail"].default_value=10
    nt.links.new(g.outputs["Position"],n.inputs["Vector"])
    r=node(nt,"ShaderNodeValToRGB"); e=r.color_ramp.elements; e[0].position=0.38; e[0].color=lin(c1); e[1].position=0.64; e[1].color=lin(c2)
    nt.links.new(n.outputs["Fac"],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs["Base Color"])
    bp=node(nt,"ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; nt.links.new(n.outputs["Fac"],bp.inputs["Height"]); nt.links.new(bp.outputs[0],b.inputs["Normal"])
    return m
sand=noisy("sand","#C9A066","#EBCF9A",3.0); jungle=noisy("jungle","#1F4A17","#5C8A2A",1.6,0.8,1.0); rockm=noisy("rock","#3E3A36","#8A8076",1.2)

# ---------- palms with individual leaflets
leafm=[noisy("leaf%d"%i,a,b,2.0,0.45,0.2) for i,(a,b) in enumerate([("#25561A","#5E9428"),("#356A1E","#86AC36"),("#6E7A24","#B59A3E")])]
bark=noisy("bark","#4A3320","#8C6A46",5.0)
def frond(origin,az,el,L,m):
    def f(bm):
        dirv=Vector((math.cos(az),math.sin(az),0)); side=Vector((-math.sin(az),math.cos(az),0))
        spine=[]
        for i in range(61):
            t=i/60
            spine.append(origin+dirv*(L*t*math.cos(el*(1-t*0.4)))+Vector((0,0,L*(math.sin(el)*t-0.75*t*t))))
        for i in range(3,60):
            t=i/60; p=spine[i]; tan=(spine[i+1]-spine[i-1]).normalized()
            ll=L*0.30*math.sin(math.pi*min(0.97,t*0.85+0.1))
            for s in (-1,1):
                tip=p+side*s*ll*0.8+tan*ll*0.55+Vector((0,0,-ll*random.uniform(0.25,0.65)))
                mid=p.lerp(tip,0.5)+Vector((0,0,ll*0.12))
                w=tan*L*0.012
                a=bm.verts.new(p-w); b=bm.verts.new(p+w); c=bm.verts.new(mid+w*1.3); d=bm.verts.new(mid-w*1.3); e_=bm.verts.new(tip)
                bm.faces.new((a,b,c,d)); bm.faces.new((d,c,e_))
    obj(bmm(f),m)
def palm(base,h,lean,L):
    pts=[Vector((base[0]+lean*(i/22)**2,base[1],base[2]+h*i/22)) for i in range(23)]
    for i in range(22):
        r=L*0.075*(1-0.4*i/22)
        tube(pts[i],pts[i+1]+(pts[i+1]-pts[i])*0.12,r*1.2,r*0.88,bark,18)
    top=pts[-1]
    for k in range(13):
        frond(top,k*math.tau/13+random.uniform(-0.2,0.2),random.uniform(-0.1,0.95),L*random.uniform(0.85,1.1),leafm[2 if k%6==5 else k%2])
    coco=noisy("coco","#3A2812","#6E5024",8)
    for k in range(5):
        a=k*math.tau/5
        lathe([(0.0001,-L*0.07),(L*0.045,-L*0.055),(L*0.062,0),(L*0.045,L*0.055),(0.0001,L*0.07)],coco,top+Vector((math.cos(a)*L*0.08,math.sin(a)*L*0.08-0.05,-L*0.08)),24)

def bush(cx,cy,cz,s):
    for k in range(int(7)):
        frond(Vector((cx+random.uniform(-0.3,0.3)*s,cy,cz)),random.uniform(0,math.tau),random.uniform(0.5,1.2),s*random.uniform(0.8,1.3),leafm[random.randrange(2)])
d=75; terrain(X(SX(250),d),d,10,7,3.0,sand,jungle)
for i in range(40):
    u=random.uniform(-0.55,0.55); v=random.uniform(-0.5,0.5); bush(X(SX(250),d)+u*10,d+v*5-1,-1.05+max(0,1-u*u-v*v)*2.3,1.3)
for px,hh,ln in [(150,6.5,-1.8),(280,7.8,0.9),(370,5.2,2.0)]: palm((X(SX(px),d),d-1,0.6),hh,ln,3.6)
d=210; terrain(X(SX(1330),d),d,13,9,3.6,sand,jungle); palm((X(SX(1310),d),d,1.4),7,1.5,3.5); palm((X(SX(1360),d),d,1.2),5.5,-1.2,3.0)
for px,d,s in [(640,52,1.1),(700,55,0.6),(1780,40,1.3)]:
    def f(bm):
        bmesh.ops.create_icosphere(bm,subdivisions=5,radius=s)
        for v in bm.verts: v.co*=1+0.45*noise.fractal(v.co*1.4,1,2,4)
    obj(bmm(f),rockm,(X(SX(px),d),d,-1.0))
haze=mk("haze","#5D7F9E",1.0)
for cx,cy,rx,ry,h in [(X(SX(60),900),900,190,80,75),(X(SX(1900),900),900,230,80,90),(X(SX(430),1100),1100,160,80,45)]:
    terrain(cx,cy,rx,ry,h,haze,haze)

# ---------- ship with billowed sails and rigging
hullw=grain("hull","#2A140A","#4E2812","#7A4420",(1.5,6,6),0.5,0.4)
sailm=noisy("sail","#D9C9A4","#F4EAD0",1.8,0.9,0.15); ropem=mk("rigging","#3A2C1C",0.9)
def ship(px,d,s,yaw):
    root=link(bpy.data.objects.new("ship",None)); root.location=(X(px,d),d,-0.9); root.scale=(s,s,s); root.rotation_euler=(0,0,yaw)
    before=set(sc.collection.objects)
    def hull(bm):
        rings=[]
        for i in range(31):
            t=i/30; x=-3.6+7.2*t; w=1.25*max(0.06,math.sin(math.pi*(0.16+0.84*t)))**0.7; top=1.0+1.0*(2*t-1)**4
            rings.append([bm.verts.new((x,w*math.sin(a),top-(top+0.3)*math.cos(a)**2 if abs(a)<math.pi/2 else top)) for a in [(-1+2*k/16)*math.pi/2 for k in range(17)]])
        for a,b in zip(rings,rings[1:]):
            for k in range(16): bm.faces.new((a[k],b[k],b[k+1],a[k+1]))
            bm.faces.new((a[16],b[16],b[0],a[0]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    obj(bmm(hull),hullw)
    for x,h in [(-2.0,4.6),(0.2,5.9),(2.2,4.2)]:
        tube(Vector((x,0,0.9)),Vector((x,0,0.9+h)),0.09,0.05,hullw,12)
        for zf,wf,hf in [(0.42,1.25,0.34),(0.74,0.95,0.25),(0.93,0.6,0.12)]:
            def sail(bm,wf=wf,hh=hf*h):
                g=[[bm.verts.new((0.6*math.cos(u*math.pi)*math.cos(v*math.pi*0.8)*wf,u*wf*2.0*(1-0.12*(v+0.5)),v*hh)) for v in [j/10-0.5 for j in range(11)]] for u in [i/14-0.5 for i in range(15)]]
                for a,b in zip(g,g[1:]):
                    for j in range(10): bm.faces.new((a[j],b[j],b[j+1],a[j+1])).smooth=True
            o=obj(bmm(sail),sailm,(x+0.12,0,0.9+h*zf)); o.rotation_euler=(0,0,math.radians(-20))
            tube(Vector((x,-wf,0.9+h*(zf+hf/2))),Vector((x,wf,0.9+h*(zf+hf/2))),0.04,0.04,hullw,8)
        for ex in (-1.4,1.4): tube(Vector((x,0,0.9+h)),Vector((x+ex,0,1.0)),0.014,0.014,ropem,6)
    tube(Vector((3.4,0,1.6)),Vector((5.0,0,2.5)),0.07,0.04,hullw,8)
    box((1.0,0.02,0.55),(0.72,0,6.6),mk("flag","#8E0F1C",0.8),0)
    for o in set(sc.collection.objects)-before:
        if o!=root and o.parent is None: o.parent=root

ship_before=set(sc.collection.objects)
ship(SX(1640),90,1.7 if not TALL else 1.35,math.radians(-22))
gold=mk("gold_s","#E2A52A",0.22,1.0)
root=[o for o in set(sc.collection.objects)-ship_before if o.name.startswith("ship")][0]
for k in range(5):
    for o in [box((0.3,0.1,0.26),(-2.2+k*1.05,-1.18,0.42),mk("port%d"%k,"#140C06",0.8),0.03)]: o.parent=root
for x0,z0 in [(-3.6,2.0),(2.6,1.75)]:
    o=box((1.1,1.5,0.16),(x0+0.4,0,z0-0.25),gold,0.04); o.parent=root
GROUPS={"ship":set(sc.collection.objects)-ship_before}
# ---------- the deck
DECK_EDGE_D=FPX*CAM_H/(EDGE_ROW-HORIZON)
planks=[grain("pl%d"%i,*c,scale=(0.55,13,13),rough=0.5,bump=0.55) for i,c in enumerate([("#4A2C16","#8A5A30","#B4804A"),("#57351B","#9A6938","#C69258"),("#3F2614","#7A4E2A","#A47444")])]
nail=mk("nail","#2E2A28",0.35,0.9)
y=3.0
while y<DECK_EDGE_D:
    w=min(1.05,DECK_EDGE_D-y); x=-22-random.uniform(0,5)
    while x<22:
        L=random.uniform(5,9)
        o=box((L-0.035,w-0.045,0.3),(x+L/2,y+w/2,-0.15+random.uniform(-0.008,0.008)),random.choice(planks),0.025)
        for ex in (0.2,L-0.25):
            for ey in (0.28,0.75):
                lathe([(0.032,-0.01),(0.028,0.012),(0.008,0.018)],nail,(x+ex,y+ey*w,0.0),12)
        x+=L
    y+=w
box((50,0.4,0.45),(0,DECK_EDGE_D+0.15,-0.26),planks[2],0.07)
box((50,DECK_EDGE_D,0.1),(0,DECK_EDGE_D/2+0.1,-0.45),mk("under","#140A04",1),0)

# posts + rope (sides only)
postm=grain("post","#3A2210","#6E4524","#9A6A3C",(9,9,1.2),0.55,0.6)
ropec=noisy("ropec","#8A6E44","#C9AA74",40,0.95,1.0)
def rope(a,b,sag):
    prev=None
    for k in range(25):
        t=k/24; p=a.lerp(b,t)+Vector((0,0,-sag*4*t*(1-t)))
        if prev: tube(prev,p+(p-prev)*0.1,0.065,0.065,ropec,10)
        prev=p
for side in (1,-1):
    tops=[]
    for px in ((30,240,450) if not TALL else (25,200)):
        px=px if side==1 else W-px; d=DECK_EDGE_D-0.3
        lathe([(0.2,0),(0.19,1.15),(0.22,1.17),(0.22,1.25),(0.17,1.33),(0.0001,1.36)],postm,(X(px,d),d,0),32)
        tops.append(Vector((X(px,d),d,0.98)))
    for a,b in zip(tops,tops[1:]): rope(a,b,0.32)

iron=mk("iron","#3B3A39",0.42,0.85); gold=mk("gold","#E2A52A",0.22,1.0)
def barrel(px,d,s):
    x=X(px,d); P=lambda z:0.46+0.16*math.sin(math.pi*z/1.25)
    for k in range(18):
        def f(bm,k=k):
            a0=k/18*math.tau+0.012; a1=(k+1)/18*math.tau-0.012
            rows=[[bm.verts.new((P(z)*s*math.cos(a),P(z)*s*math.sin(a),z*s)) for a in (a0,(a0+a1)/2,a1)] for z in [i/10*1.25 for i in range(11)]]
            for p,q in zip(rows,rows[1:]):
                for j in range(2): bm.faces.new((p[j],p[j+1],q[j+1],q[j]))
        obj(bmm(f),postm,(x,d,0),True)
    for z in (0.14,0.34,0.91,1.11):
        lathe([(P(z)*s+0.012,z*s-0.035),(P(z)*s+0.022,z*s),(P(z)*s+0.012,z*s+0.035)],iron,(x,d,0),48)
    lathe([(P(1.2)*s*0.96,1.19*s),(P(1.2)*s*0.96,1.21*s)],planks[0],(x,d,0),48)
def chest(px,d,s,yaw):
    root=link(bpy.data.objects.new("chest",None)); root.location=(X(px,d),d,0); root.scale=(s,s,s); root.rotation_euler=(0,0,yaw)
    before=set(sc.collection.objects)
    cw=grain("cw","#2C1608","#5E3014","#8A4E22",(1.6,9,9),0.4,0.5,0.3)
    for k in range(4): box((1.6,1.0,0.19),(0,0,0.1+k*0.2),cw,0.025)
    for x in (-0.6,0.6): box((0.14,1.05,0.84),(x,0,0.41),iron,0.015)
    lid=link(bpy.data.objects.new("lid",None)); lid.location=(0,0.5,0.83); lid.rotation_euler=(math.radians(-72),0,0)
    for x,wdt,m,r in [(0,1.6,cw,0.5),(-0.6,0.14,iron,0.52),(0.6,0.14,iron,0.52)]:
        def f(bm,wdt=wdt,r=r):
            rows=[[bm.verts.new((sx*wdt/2,-0.5+r*math.cos(a),r*0.62*math.sin(a))) for sx in (-1,1)] for a in [i/20*math.pi for i in range(21)]]
            for p,q in zip(rows,rows[1:]): bm.faces.new((p[0],p[1],q[1],q[0]))
            for k in (0,1): bm.faces.new([rw[k] for rw in rows])
        o=obj(bmm(f),m); o.parent=lid
    box((0.3,0.06,0.34),(0,-0.53,0.62),gold,0.02)
    velvet=noisy("velvet","#5A0A14","#8E1622",30,0.95,0.3)
    for sz_,loc_,m_ in [((1.46,0.9,0.02),(0,-0.5,-0.012),velvet),((1.62,0.09,0.06),(0,-0.985,-0.01),gold),((1.62,0.09,0.06),(0,-0.015,-0.01),gold),((0.09,1.02,0.06),(-0.77,-0.5,-0.01),gold),((0.09,1.02,0.06),(0.77,-0.5,-0.01),gold)]:
        o=box(sz_,loc_,m_,0.012); o.parent=lid
    coin=lathe([(0.11,-0.015),(0.125,0),(0.11,0.015)],gold,(0,0,-5),32)
    def put(loc,rot):
        o=link(bpy.data.objects.new("coin",coin.data)); o.location=loc; o.rotation_euler=rot
    for i in range(420):
        u=random.uniform(-0.7,0.7); v=random.uniform(-0.4,0.4)
        put((u,v,0.78+(1-(u/0.75)**2)*(1-(v/0.5)**2)*0.28*random.random()),(random.uniform(-0.5,0.5),random.uniform(-0.5,0.5),0))
    for i in range(26): put((random.uniform(-1.3,1.4),random.uniform(-1.2,-0.6),0.02),(random.uniform(-0.06,0.06),0,0))
    for o in set(sc.collection.objects)-before:
        if o!=root and o.parent is None and o!=coin: o.parent=root

near=lambda row: FPX*CAM_H/(row-HORIZON)
if not TALL:
    barrel(1835,DECK_EDGE_D-2.5,1.15); barrel(1715,DECK_EDGE_D-0.9,0.95)
    chest(205,near(915),0.95,math.radians(16))
else:
    barrel(1035,DECK_EDGE_D-1.5,0.9)
    chest(95,near(1240),0.62,math.radians(18))
def coil(px,d,s):
    prev=None
    for k in range(150):
        a=k/22*math.tau; rr=(0.55-0.0022*k)*s
        p=Vector((X(px,d)+rr*math.cos(a),d+rr*math.sin(a),0.06*s+k*0.0009*s))
        if prev: tube(prev,p+(p-prev)*0.15,0.055*s,0.055*s,ropec,8)
        prev=p
def starfish(px,d,s,a0):
    def f(bm):
        c=bm.verts.new((0,0,0.09*s)); ring=[]
        for i in range(30):
            a=i/30*math.tau+a0; rr=s*(0.13+0.30*max(0,math.cos((i%6)/6*math.tau))**3)
            ring.append(bm.verts.new((rr*math.cos(a),rr*math.sin(a),0.02)))
        for i in range(30): bm.faces.new((c,ring[i],ring[(i+1)%30]))
    obj(bmm(f),noisy("star","#B4431C","#E8793A",25,0.7,1.0),(X(px,d),d,0.01))
def lantern(px,d,s):
    x=X(px,d); glow=mk("glow","#FFB54A",0.4); b=glow.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value=lin("#FFAA33"); b.inputs["Emission Strength"].default_value=3.5
    lathe([(0.32*s,0),(0.30*s,0.12*s),(0.20*s,0.16*s)],iron,(x,d,0))
    lathe([(0.20*s,0.16*s),(0.27*s,0.42*s),(0.20*s,0.68*s)],glow,(x,d,0))
    lathe([(0.24*s,0.68*s),(0.20*s,0.76*s),(0.06*s,0.90*s),(0.03*s,0.96*s)],iron,(x,d,0))
    for k in range(4):
        a=k/4*math.tau+0.6
        tube(Vector((x+0.28*s*math.cos(a),d+0.28*s*math.sin(a),0.1*s)),Vector((x+0.24*s*math.cos(a),d+0.24*s*math.sin(a),0.72*s)),0.018*s,0.018*s,gold,8)
if not TALL:
    coil(1760,near(955),0.85); starfish(1620,near(1010),0.55,0.3); lantern(430,near(830),0.8)
    starfish(360,near(1035),0.38,1.1)
else:
    coil(1010,near(1235),0.6); starfish(215,near(1300),0.34,0.4)
def framing(px,row,lean,L,key):
    before=set(sc.collection.objects); d=DECK_EDGE_D+3
    palm((X(px,d),d,-1.0),Z(row,d)+1.0,lean,L)
    GROUPS[key]=set(sc.collection.objects)-before
framing(-40 if not TALL else -30,235 if not TALL else 360,1.0,3.5 if not TALL else 2.6,"palmL")
framing(W+45 if not TALL else W+30,190 if not TALL else 300,-0.9,3.2 if not TALL else 2.4,"palmR")

moving=set().union(*GROUPS.values())
if LAYER=="base":
    for o in moving: o.visible_camera=False
else:
    for o in sc.collection.objects:
        if o.type=="MESH" and o not in GROUPS[LAYER]: o.is_holdout=True
    sc.render.film_transparent=True
sc.render.engine="CYCLES"
pr=bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type="METAL"; pr.get_devices()
for dv in pr.devices: dv.use=True
sc.cycles.device="GPU"; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
sc.render.resolution_x,sc.render.resolution_y=W,H
sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"; sc.view_settings.exposure=0.3 if MOOD!="D" else 0.45
sc.render.image_settings.file_format="PNG"; sc.render.image_settings.color_mode="RGBA" if LAYER!="base" else "RGB"
sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
