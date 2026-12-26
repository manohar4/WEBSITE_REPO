import bpy, math, os
from mathutils import Vector
b=bpy
b.ops.object.select_all(action='SELECT')
b.ops.object.delete(use_global=False)
out=os.path.abspath(os.path.join(os.path.dirname(__file__),'../src/assets/cat3d'))
os.makedirs(out,exist_ok=True)
def mat(name,c):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);return m
orange=mat('Ginger',(0.95,.26,.035))
cream=mat('Cream',(1,.73,.37))
stripe=mat('Tabby',(.43,.095,.018))
pink=mat('Pink',(.95,.32,.29))
dark=mat('Eyes',(.035,.022,.012))
def ball(name,loc,scale,m):
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=loc)
 o=b.context.object;o.name=name;o.scale=scale;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def cone(name,loc,r,depth,m,rot=(0,0,0)):
 b.ops.mesh.primitive_cone_add(vertices=24,radius1=r,radius2=0,depth=depth,location=loc,rotation=rot)
 o=b.context.object;o.name=name;o.data.materials.append(m);return o
ball('Body',(0,0,.63),(.65,.29,.34),orange)
ball('Chest',(.43,0,.64),(.30,.27,.34),cream)
ball('Head',(.69,0,.89),(.36,.31,.34),orange)
ball('Muzzle',(.93,-.02,.81),(.22,.24,.17),cream)
ball('Nose',(1.10,-.08,.89),(.075,.09,.06),pink)
for y in [-.22,.22]:
 cone('Ear',(.68,y,1.19),.17,.34,orange)
 cone('Inner ear',(.71,y-.025,1.23),.095,.22,pink)
 ball('Eye',(.88,y*1.18,.99),(.075,.065,.10),dark)
for x in [-.4,-.13,.14]:
 o=ball('Stripe',(x,-.245,.77),(.07,.065,.19),stripe)
 o.rotation_euler[1]=-.4
# Curved tail with colored rings
tail=[]
for i in range(13):
 t=i/12
 tail.append(ball('Tail',(-.56-.48*t,0,.65+.48*math.sin(t*1.9)),(.115-.04*t,)*3,cream if i>10 else stripe if i%4==0 else orange))
legs=[]
for x,y,phase in [(-.4,-.19,0),(.38,-.19,math.pi),(-.4,.19,math.pi),(.38,.19,0)]:
 root=b.data.objects.new('Leg pivot',None);b.context.collection.objects.link(root);root.location=(x,y,.53)
 leg=ball('Leg',(x,y,.33),(.105,.105,.25),orange)
 paw=ball('Paw',(x+.06,y,.12),(.15,.11,.095),cream)
 for obj in [leg,paw]:
  obj.parent=root;obj.matrix_parent_inverse=root.matrix_world.inverted()
 legs.append((root,phase))
for frame in range(1,8):
 for root,phase in legs:
  root.rotation_euler[1]=.95*math.sin((frame-1)*2*math.pi/7+phase)
  root.keyframe_insert(data_path='rotation_euler',frame=frame)
scene=b.context.scene
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(3,-9,4))
cam=b.context.object;aim(cam,(0,0,.70));cam.data.type='ORTHO';cam.data.ortho_scale=2.65;scene.camera=cam
for loc,power,size in [((1,-4,6),650,5),((-3,2,4),450,4),((4,2,3),300,3)]:
 b.ops.object.light_add(type='AREA',location=loc)
 o=b.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,.6))
scene.render.engine='CYCLES';scene.cycles.samples=16
scene.cycles.use_denoising=True
scene.render.resolution_x=320;scene.render.resolution_y=256;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard'
b.ops.wm.save_as_mainfile(filepath=os.path.join(out,'GingerRun.blend'))
for f in range(1,8):
 scene.frame_set(f)
 scene.render.filepath=os.path.join(out,f'run{f}.png')
 b.ops.render.render(write_still=True)
