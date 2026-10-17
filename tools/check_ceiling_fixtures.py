"""Probe the real exported fittings, exposed opal faces and adjacent ceilings.

Run in Blender after export; add -- --runtime to inspect the browser GLB.
"""
import bpy,json,math,pathlib,sys
from mathutils import Vector

root=pathlib.Path(__file__).resolve().parents[1]
decor=json.loads((root/'src/scene/wall-decor.json').read_text(encoding='utf-8-sig'))
runtime='--runtime' in sys.argv
if runtime:
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(root/'public/assets/runtime/atelier.glb'))
else:bpy.ops.wm.open_mainfile(filepath=str(root/'tools/generated/connected-atelier.blend'))
bpy.context.view_layer.update();scene=bpy.context.scene;deps=bpy.context.evaluated_depsgraph_get()
shape=decor['roundCeiling'];gaps=[];rays=0;results=[]
for fitting in decor['ceilingFixtures']:
    x,y,z=fitting['position'];tilt=fitting['tilt'];anchor=Vector((x,-z,y))
    normal=Vector((0,-math.sin(tilt),math.cos(tilt)));u=Vector((1,0,0));v=normal.cross(u)
    expected_opal='Ceiling_Opal' if fitting['name']=='Library' else 'Studio_Ceiling_Opal' if fitting['name']=='Studio' else 'Ground_Ceiling_Opal'
    probes=[('opal',anchor,expected_opal,shape['opalOffset']+shape['opalDepth']/2)]
    for i in range(8):
        angle=i*math.pi/4;probes.append(('rim',anchor+shape['ringRadius']*(math.cos(angle)*u+math.sin(angle)*v),'Bronze',shape['ringOffset']+shape['ringTube']))
    for side in [-1,1]:probes.append(('ceiling',anchor+side*(shape['radius']+.04)*u,'White_Satin_Ceiling',0))
    for kind,center,material,drop in probes:
        rays+=1;hit,point,_,index,obj,_=scene.ray_cast(deps,center-normal*.30,normal,distance=.5)
        name=obj.data.materials[obj.data.polygons[index].material_index].name.split('.')[0] if hit else None
        actual=(center-point).dot(normal) if hit else None
        if not hit or name!=material or abs(actual-drop)>.004:gaps.append({'name':fitting['name'],'probe':kind,'material':name,'drop':actual,'expected':drop})
    results.append({'name':fitting['name'],'mount':fitting['position'],'tilt':tilt,'opalDrop':shape['opalOffset']+shape['opalDepth']/2})
print('CEILING_FIXTURE_PROBES',json.dumps({'asset':'runtime' if runtime else 'native','rays':rays,'fittings':results,'gaps':gaps}),flush=True)
assert not gaps,'A ceiling fixture is detached, hidden or misaligned'
print('CEILING_FIXTURES_ALIGNED',len(results),flush=True)
