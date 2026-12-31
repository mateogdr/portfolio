"""The glass and metal block of the hero, path-traced with Blender (free, GPL).

    uv venv --python 3.11 .venv && uv pip install --python .venv/bin/python bpy==4.5.18
    .venv/bin/python scripts/block/scene.py w=900 h=1200 s=32 n=72 skip=1 out=/tmp/block anchors=/tmp/anchors.json

Frames go to public/block as WebP (wide: all, 900x1200; narrow: every other one, 750x1000).
The anchors (right-hand corner of each layer, per frame) go to lib/blockAnchors.json.
"""
import bpy, math, json, sys, os, re
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
arg=dict(a.split('=') for a in sys.argv[1:] if '=' in a)
W,H=int(arg.get('w',540)),int(arg.get('h',720)); SAMPLES=int(arg.get('s',48)); N=int(arg.get('n',1))
FR=[int(x) for x in arg['f'].split(',')] if 'f' in arg else None
OUT=arg.get('out','out'); os.makedirs(OUT,exist_ok=True); THREADS=int(arg.get('t',4))
src=open(os.path.join(os.path.dirname(__file__),'../../lib/bicimad.ts')).read()
fc=[int(x) for x in re.findall(r'\d+',re.search(r'bicimadForecast: number\[\] = \[(.*?)\]',src,re.S).group(1))]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
ACC=(0.07,0.24,1.0)

def mat(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def brushed(name,base,rough,scale=(1.2,60,1),bump=.05):
    m,b=mat(name,Base_Color=(*base,1),Metallic=1.0,Roughness=rough,Anisotropic=.55)
    t=m.node_tree; tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale
    n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=6
    r=t.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough-.07; r.inputs['To Max'].default_value=rough+.1
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.01
    t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs['Vector'])
    t.links.new(n.outputs['Fac'],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Roughness'])
    t.links.new(n.outputs['Fac'],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
METAL=brushed('metal',(.17,.18,.20),.30)
METAL2=brushed('metal2',(.045,.048,.055),.36)
STEEL=brushed('steel',(.62,.64,.68),.24,bump=.01)
GLASS,_=mat('glass',Base_Color=(.86,.93,1,1),Roughness=.015,IOR=1.48,Transmission_Weight=1.0)
FROST,_=mat('frost',Base_Color=(.80,.89,1,1),Roughness=.16,IOR=1.46,Transmission_Weight=1.0)
LIGHT,b=mat('light',Base_Color=(0,0,0,1)); b.inputs['Emission Color'].default_value=(*ACC,1); b.inputs['Emission Strength'].default_value=2.4

def rbox(name,sx,sy,sz,rad,bev,m,loc=(0,0,0),parent=None,seg=10):
    """Box with rounded vertical corners (rad) and a machined edge chamfer (bev); origin at its bottom."""
    pts=[]
    for cx,cy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(seg+1):
            a=math.radians(a0+90*i/seg); pts.append((cx*(sx-rad)+rad*math.cos(a),cy*(sy-rad)+rad*math.sin(a)))
    n=len(pts); v=[(x,y,0) for x,y in pts]+[(x,y,sz) for x,y in pts]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update()
    o=bpy.data.objects.new(name,me); col.objects.link(o); o.location=loc; o.parent=parent; me.materials.append(m)
    if bev:
        d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=3; d.limit_method='ANGLE'; d.angle_limit=math.radians(50); d.harden_normals=True
    for p in me.polygons: p.use_smooth=True
    return o
def cut(o,boxes):
    for i,c in enumerate(boxes):
        c.hide_render=True; c.display_type='WIRE'
    j=bpy.data.collections.new('c_'+o.name); 
    for c in boxes: j.objects.link(c)
    d=o.modifiers.new('cut','BOOLEAN'); d.operand_type='COLLECTION'; d.collection=j; d.solver='EXACT'
    # cut first, then bevel, so every slot gets a machined edge
    bpy.context.view_layer.objects.active=o; o.modifiers.move(len(o.modifiers)-1,0)
def cyl(r,h,m,loc,parent):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=32,location=loc); o=bpy.context.object
    o.parent=parent; o.data.materials.append(m)
    d=o.modifiers.new('b','BEVEL'); d.width=.012; d.segments=2
    for p in o.data.polygons: p.use_smooth=len(p.vertices)<5
    return o

T,G=.20,.30          # tray and glass thickness
PITCH=T+G+.035       # a shadow gap between layers when closed
root=bpy.data.objects.new('root',None); col.objects.link(root)
L=[]
for i in range(4):
    e=bpy.data.objects.new(f'L{i}',None); col.objects.link(e); e.parent=root; L.append(e)

def tray(i,m=METAL,t=T):
    o=rbox(f'tray{i}',1.5,1.5,t,.34,.016,m,parent=L[i]); return o
def seam(i,z0,z1):
    rbox(f'seam{i}',.026,.006,z1-z0,.005,0,LIGHT,(.0,-1.5,z0),L[i],2)
def pins(i):
    for x in(-1,1):
        for y in(-1,1): cyl(.036,.62,STEEL,(x*1.30,y*1.30,-.28),L[i])

# 1 Ingestion: input slots on both faces, channels milled across the plate
t=tray(0,t=T+.10); bs=[]
for k in range(11):
    u=-1.05+k*.21
    if abs(u)>.02: bs.append(rbox('s',.062,.16,.085,.03,0,METAL2,(u,-1.5,.105),L[0],5))
    bs.append(rbox('s',.16,.062,.085,.03,0,METAL2,(1.5,u,.105),L[0],5))
for k in range(9): bs.append(rbox('g',1.12-.0*k,.05,.12,.045,0,METAL2,(0,-1.0+k*.25,T+.10-.06),L[0],5))
cut(t,bs)
rbox('g0',1.34,1.34,.12,.29,.018,GLASS,(0,0,T+.115),L[0])
# 2 Storage: a grid of glass cells
tray(1); pins(1)
for a in range(5):
    for b_ in range(5):
        rbox('cell',.236,.236,G-.03,.05,.02,GLASS if (a+b_)%2 else FROST,(-1.08+a*.54,-1.08+b_*.54,T+.004),L[1],5)
# 3 Model: metal columns inside a glass slab; heights are 144 real forecast values
tray(2); pins(2); lo,hi=min(fc),max(fc)
for a in range(12):
    for b_ in range(12):
        v=(fc[a*12+b_]-lo)/(hi-lo); rbox('col',.066,.066,.03+.21*v,.014,.007,STEEL,(-1.1+a*.2,-1.1+b_*.2,T),L[2],3)
rbox('lid',1.36,1.36,.045,.3,.012,GLASS,(0,0,T+G-.05),L[2])
# 4 Product: one clean, clear slab
tray(3,t=.12); pins(3)
rbox('slab',1.40,1.40,G+.04,.31,.03,GLASS,(0,0,.125),L[3])
for i,(z0,z1) in enumerate(((0.0,T+.10),(0,T),(0,T),(0,.12))): seam(i,z0+.02,z1-.02)

# light: large soft boxes in a black studio
def area(loc,target,sx,sy,power,color=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=power; l.color=color
    o=bpy.data.objects.new('a',l); col.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
    return o
area((-1.5,5.5,6.5),(0,0,0),7,2.2,520,(.86,.92,1))        # top/back strip: glints on glass
area((-7,-2.5,2.6),(0,0,-.2),1.6,8,520,(.92,.95,1))       # left strip: left faces
area((7.5,-2.5,1.6),(0,0,-.3),1.2,8,420,(.80,.88,1))          # right rim
area((.6,-8,3.4),(0,0,-.5),6,1.0,230,(.9,.94,1))        # front strip: slots, cells and columns
area((-1.5,-7,-2.2),(0,0,-1.2),7,1.2,120,(.88,.93,1))   # low front: base plate
area((0,-1,8),(0,0,0),2.2,2.2,150,(.9,.94,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0,.0,.0,1)

cam=bpy.data.cameras.new('c'); cam.lens=100; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
el=math.radians(27); dist=20.5
co.location=(0,-dist*math.cos(el),dist*math.sin(el)); co.rotation_euler=(Vector((0,0,0))-co.location).to_track_quat('-Z','Y').to_euler()

r=sc.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; r.resolution_percentage=100
c=sc.cycles; c.device='CPU'; c.samples=SAMPLES; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
c.max_bounces=14; c.transmission_bounces=14; c.glossy_bounces=5; c.diffuse_bounces=2; c.transparent_max_bounces=8; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6; c.seed=3
r.threads_mode='FIXED'; r.threads=THREADS; r.use_persistent_data=True
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast' if 'AgX - High Contrast' in [i.name for i in type(sc.view_settings).bl_rna.properties['look'].enum_items] else 'None'
r.image_settings.file_format='PNG'

def pose(p):
    """p: 0 closed, 1 separated. Top layers leave first, each on its own smooth ramp."""
    s=lambda x:(lambda t:t*t*t*(t*(6*t-15)+10))(max(0,min(1,x)))
    gaps=[s((p-.16)/.84),s((p-.08)/.84),s(p/.84)]      # gap above layer 0,1,2
    z=[0]; h=[T+.10+.15,PITCH,PITCH]
    for i in range(3): z.append(z[-1]+h[i]+gaps[i]*1.02)
    mid=(z[3]+.46)/2
    for i in range(4): L[i].location=(0,0,z[i]-mid)
    root.rotation_euler=(0,0,math.radians(38+14*s(p)))
def anchors():
    bpy.context.view_layer.update(); out=[]
    for i in range(4):
        # rightmost corner of each tray on screen
        best=max((world_to_camera_view(sc,co,L[i].matrix_world@Vector((x*1.4,y*1.4,.1))) for x in(-1,1) for y in(-1,1)),key=lambda v:v.x)
        best2=min((world_to_camera_view(sc,co,L[i].matrix_world@Vector((x*1.4,y*1.4,.1))) for x in(-1,1) for y in(-1,1)),key=lambda v:v.x)
        out.append([round(best.x,4),round(1-best.y,4),round(best2.x,4),round(1-best2.y,4)])
    return out
if __name__=='__main__':
    A=[]
    for f in range(N):
        pose(f/(N-1) if N>1 else float(arg.get('p',0))); A.append(anchors())
        if (FR is None or f in FR) and arg.get('render','1')=='1':
            p=f'{OUT}/{f:03d}.png'
            if os.path.exists(p) and arg.get('skip'): continue
            r.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True)
    if arg.get('anchors'): json.dump(A,open(arg['anchors'],'w'))
