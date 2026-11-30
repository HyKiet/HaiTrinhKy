"""Hải Trình Ký: xuất model từ Blender sang game.

Cách dùng trong Blender (add-on):
  Edit > Preferences > Add-ons > (mũi tên góc phải) Install from Disk... > chọn file này.
  Mở 3D View, bấm N, chọn tab "Hải Trình Ký".

Cách dùng bằng dòng lệnh (không mở giao diện):
  blender file.blend --background --python tools/blender/hai_trinh_ky_export.py -- --out art/models

Quy ước: mỗi collection con nằm trong collection tên "EXPORT" sẽ thành một file
<TenCollection>.glb. Đặt tên collection không dấu, viết liền, ví dụ LaBanKy, HaiDang48860.
"""

bl_info = {
    "name": "Hải Trình Ký Export",
    "author": "Nhóm KLTN Hải Trình Ký",
    "version": (1, 0, 0),
    "blender": (4, 2, 0),
    "location": "3D View > Sidebar (N) > Hải Trình Ký",
    "description": "Xuất từng collection thành .glb vào thư mục art/models của dự án",
    "category": "Import-Export",
}

import os
import re
import sys

import bpy

EXPORT_ROOT = "EXPORT"
SAFE_NAME = re.compile(r"^[A-Za-z][A-Za-z0-9_]*$")


def find_layer_collection(layer_coll, name):
    if layer_coll.collection.name == name:
        return layer_coll
    for child in layer_coll.children:
        found = find_layer_collection(child, name)
        if found:
            return found
    return None


def export_collection(context, collection, out_dir):
    """Xuất một collection thành <out_dir>/<collection.name>.glb. Trả về đường dẫn file."""
    if not SAFE_NAME.match(collection.name):
        raise ValueError(
            f"Tên collection '{collection.name}' không hợp lệ: chỉ dùng chữ không dấu, số và _, bắt đầu bằng chữ."
        )
    view_layer = context.view_layer
    layer_coll = find_layer_collection(view_layer.layer_collection, collection.name)
    if layer_coll is None:
        raise ValueError(f"Không tìm thấy collection '{collection.name}' trong view layer.")
    previous = view_layer.active_layer_collection
    view_layer.active_layer_collection = layer_coll
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, collection.name + ".glb")
    try:
        bpy.ops.export_scene.gltf(
            filepath=path,
            export_format="GLB",
            use_active_collection=True,
            use_active_collection_with_nested=True,
            export_apply=True,  # áp dụng modifier
            export_yup=True,  # trục Y hướng lên như three.js
            export_extras=True,  # giữ custom properties (dùng làm tag trong game)
            export_cameras=False,
            export_lights=False,
            export_animations=True,
            export_draco_mesh_compression_enable=False,  # nén ở bước npm run models
        )
    finally:
        view_layer.active_layer_collection = previous
    return path


def export_all(context, out_dir):
    root = bpy.data.collections.get(EXPORT_ROOT)
    if root is None:
        raise ValueError(f"Cần một collection tên '{EXPORT_ROOT}' chứa các collection muốn xuất.")
    return [export_collection(context, c, out_dir) for c in root.children]


def default_out_dir():
    blend_dir = bpy.path.abspath("//")
    return os.path.join(blend_dir, "models") if blend_dir else ""


class HTK_Props(bpy.types.PropertyGroup):
    out_dir: bpy.props.StringProperty(
        name="Thư mục xuất",
        description="Thư mục art/models trong dự án game",
        subtype="DIR_PATH",
        default="",
    )


class HTK_OT_export_all(bpy.types.Operator):
    bl_idname = "htk.export_all"
    bl_label = "Xuất tất cả (EXPORT)"
    bl_description = "Xuất mỗi collection con của EXPORT thành một file .glb"

    def execute(self, context):
        out_dir = bpy.path.abspath(context.scene.htk.out_dir) or default_out_dir()
        try:
            paths = export_all(context, out_dir)
        except ValueError as e:
            self.report({"ERROR"}, str(e))
            return {"CANCELLED"}
        self.report({"INFO"}, f"Đã xuất {len(paths)} file vào {out_dir}")
        return {"FINISHED"}


class HTK_OT_export_active(bpy.types.Operator):
    bl_idname = "htk.export_active"
    bl_label = "Xuất collection đang chọn"
    bl_description = "Xuất collection đang active thành một file .glb"

    def execute(self, context):
        out_dir = bpy.path.abspath(context.scene.htk.out_dir) or default_out_dir()
        collection = context.view_layer.active_layer_collection.collection
        try:
            path = export_collection(context, collection, out_dir)
        except ValueError as e:
            self.report({"ERROR"}, str(e))
            return {"CANCELLED"}
        self.report({"INFO"}, f"Đã xuất {path}")
        return {"FINISHED"}


class HTK_PT_panel(bpy.types.Panel):
    bl_label = "Hải Trình Ký"
    bl_space_type = "VIEW_3D"
    bl_region_type = "UI"
    bl_category = "Hải Trình Ký"

    def draw(self, context):
        layout = self.layout
        layout.prop(context.scene.htk, "out_dir")
        layout.operator(HTK_OT_export_active.bl_idname, icon="EXPORT")
        layout.operator(HTK_OT_export_all.bl_idname, icon="FILE_FOLDER")
        layout.label(text="Tên collection = tên file .glb")


CLASSES = (HTK_Props, HTK_OT_export_all, HTK_OT_export_active, HTK_PT_panel)


def register():
    for cls in CLASSES:
        bpy.utils.register_class(cls)
    bpy.types.Scene.htk = bpy.props.PointerProperty(type=HTK_Props)


def unregister():
    del bpy.types.Scene.htk
    for cls in reversed(CLASSES):
        bpy.utils.unregister_class(cls)


def main_cli():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    out_dir = argv[argv.index("--out") + 1] if "--out" in argv else default_out_dir()
    paths = export_all(bpy.context, os.path.abspath(out_dir))
    for p in paths:
        print("exported", p)


if __name__ == "__main__":
    if bpy.app.background:
        main_cli()
    else:
        register()
