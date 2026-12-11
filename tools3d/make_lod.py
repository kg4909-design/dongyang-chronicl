"""멀리 있는 나무·바위용 저폴리 모델(LOD) 만들기. 실행: python3 tools3d/make_lod.py
public/models/<이름>.glb 를 불러와 면 수를 줄여 <이름>_lo.glb 로 저장(정점 색 유지)."""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from bl_common import export
M = os.path.join(os.path.dirname(__file__), '..', 'public', 'models')
for name, ratio in (('pine', 0.3), ('oak', 0.35), ('sakura', 0.35), ('maple', 0.35), ('rock', 0.35), ('giwa', 0.3), ('choga', 0.3), ('main', 0.3), ('gate', 0.3)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(M, name + '.glb'))
    tri0 = 0; tri1 = 0
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        bpy.context.view_layer.objects.active = o; tri0 += sum(len(p.vertices) - 2 for p in o.data.polygons)
        md = o.modifiers.new('d', 'DECIMATE'); md.ratio = ratio; md.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=md.name); tri1 += sum(len(p.vertices) - 2 for p in o.data.polygons)
    print(name, tri0, '->', tri1)
    export(os.path.join(M, name + '_lo.glb'), vcol=True)
