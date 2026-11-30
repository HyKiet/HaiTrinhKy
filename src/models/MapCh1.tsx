// Tự sinh bởi scripts/import-models.mjs từ art/models/MapCh1.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Dao_Bac_Cat: THREE.Mesh
    Dao_Bac_Cay1_La: THREE.Mesh
    Dao_Bac_Cay1_Than: THREE.Mesh
    Dao_Cay_Cat: THREE.Mesh
    Dao_Cay_Cay1_La: THREE.Mesh
    Dao_Cay_Cay1_Than: THREE.Mesh
    Dao_Cay_Cay2_La: THREE.Mesh
    Dao_Cay_Cay2_Than: THREE.Mesh
    Dao_Cay_Co: THREE.Mesh
    Dao_DuyMong_Cat: THREE.Mesh
    Dao_DuyMong_Cay1_La: THREE.Mesh
    Dao_DuyMong_Cay1_Than: THREE.Mesh
    Dao_DuyMong_Co: THREE.Mesh
    Dao_HoangSa_Cat: THREE.Mesh
    Dao_HoangSa_Cay1_La: THREE.Mesh
    Dao_HoangSa_Cay1_Than: THREE.Mesh
    Dao_HoangSa_Cay2_La: THREE.Mesh
    Dao_HoangSa_Cay2_Than: THREE.Mesh
    Dao_HoangSa_Cay3_La: THREE.Mesh
    Dao_HoangSa_Cay3_Than: THREE.Mesh
    Dao_HoangSa_Cay4_La: THREE.Mesh
    Dao_HoangSa_Cay4_Than: THREE.Mesh
    Dao_HoangSa_Co: THREE.Mesh
    Dao_HuuNhat_Cat: THREE.Mesh
    Dao_HuuNhat_Cay1_La: THREE.Mesh
    Dao_HuuNhat_Cay1_Than: THREE.Mesh
    Dao_HuuNhat_Cay2_La: THREE.Mesh
    Dao_HuuNhat_Cay2_Than: THREE.Mesh
    Dao_HuuNhat_Co: THREE.Mesh
    Dao_LinhCon_Cat: THREE.Mesh
    Dao_LinhCon_Cay1_La: THREE.Mesh
    Dao_LinhCon_Cay1_Than: THREE.Mesh
    Dao_LinhCon_Cay2_La: THREE.Mesh
    Dao_LinhCon_Cay2_Than: THREE.Mesh
    Dao_LinhCon_Co: THREE.Mesh
    Dao_LySon_Cat: THREE.Mesh
    Dao_LySon_Cay1_La: THREE.Mesh
    Dao_LySon_Cay1_Than: THREE.Mesh
    Dao_LySon_Cay2_La: THREE.Mesh
    Dao_LySon_Cay2_Than: THREE.Mesh
    Dao_LySon_Cay3_La: THREE.Mesh
    Dao_LySon_Cay3_Than: THREE.Mesh
    Dao_LySon_Cay4_La: THREE.Mesh
    Dao_LySon_Cay4_Than: THREE.Mesh
    Dao_LySon_Co: THREE.Mesh
    Dao_LySon_Doi: THREE.Mesh
    Dao_Nam_Cat: THREE.Mesh
    Dao_Nam_Cay1_La: THREE.Mesh
    Dao_Nam_Cay1_Than: THREE.Mesh
    Dao_PhuLam_Cat: THREE.Mesh
    Dao_PhuLam_Cay1_La: THREE.Mesh
    Dao_PhuLam_Cay1_Than: THREE.Mesh
    Dao_PhuLam_Cay2_La: THREE.Mesh
    Dao_PhuLam_Cay2_Than: THREE.Mesh
    Dao_PhuLam_Cay3_La: THREE.Mesh
    Dao_PhuLam_Cay3_Than: THREE.Mesh
    Dao_PhuLam_Cay4_La: THREE.Mesh
    Dao_PhuLam_Cay4_Than: THREE.Mesh
    Dao_PhuLam_Cay5_La: THREE.Mesh
    Dao_PhuLam_Cay5_Than: THREE.Mesh
    Dao_PhuLam_Cay6_La: THREE.Mesh
    Dao_PhuLam_Cay6_Than: THREE.Mesh
    Dao_PhuLam_Co: THREE.Mesh
    Dao_QuangAnh_Cat: THREE.Mesh
    Dao_QuangAnh_Cay1_La: THREE.Mesh
    Dao_QuangAnh_Cay1_Than: THREE.Mesh
    Dao_QuangAnh_Cay2_La: THREE.Mesh
    Dao_QuangAnh_Cay2_Than: THREE.Mesh
    Dao_QuangAnh_Co: THREE.Mesh
    Dao_QuangHoa_Cat: THREE.Mesh
    Dao_QuangHoa_Cay1_La: THREE.Mesh
    Dao_QuangHoa_Cay1_Than: THREE.Mesh
    Dao_QuangHoa_Cay2_La: THREE.Mesh
    Dao_QuangHoa_Cay2_Than: THREE.Mesh
    Dao_QuangHoa_Cay3_La: THREE.Mesh
    Dao_QuangHoa_Cay3_Than: THREE.Mesh
    Dao_QuangHoa_Co: THREE.Mesh
    Dao_TriTon_Cat: THREE.Mesh
    Dao_Trung_Cat: THREE.Mesh
    Dao_Trung_Cay1_La: THREE.Mesh
    Dao_Trung_Cay1_Than: THREE.Mesh
    Dao_TruongSaLon_Cat: THREE.Mesh
    Dao_TruongSaLon_Cay1_La: THREE.Mesh
    Dao_TruongSaLon_Cay1_Than: THREE.Mesh
    Dao_TruongSaLon_Cay2_La: THREE.Mesh
    Dao_TruongSaLon_Cay2_Than: THREE.Mesh
    Dao_TruongSaLon_Co: THREE.Mesh
    DatLien_Cat: THREE.Mesh
    DatLien_Cay1_La: THREE.Mesh
    DatLien_Cay1_Than: THREE.Mesh
    DatLien_Cay2_La: THREE.Mesh
    DatLien_Cay2_Than: THREE.Mesh
    DatLien_Cay3_La: THREE.Mesh
    DatLien_Cay3_Than: THREE.Mesh
    DatLien_Cay4_La: THREE.Mesh
    DatLien_Cay4_Than: THREE.Mesh
    DatLien_Cay5_La: THREE.Mesh
    DatLien_Cay5_Than: THREE.Mesh
    DatLien_Cay6_La: THREE.Mesh
    DatLien_Cay6_Than: THREE.Mesh
    DatLien_Cay7_La: THREE.Mesh
    DatLien_Cay7_Than: THREE.Mesh
    DatLien_Cay8_La: THREE.Mesh
    DatLien_Cay8_Than: THREE.Mesh
    DatLien_Cay9_La: THREE.Mesh
    DatLien_Cay9_Than: THREE.Mesh
    DatLien_Cay10_La: THREE.Mesh
    DatLien_Cay10_Than: THREE.Mesh
    DatLien_Co: THREE.Mesh
    DatLien_Nui1: THREE.Mesh
    DatLien_Nui2: THREE.Mesh
    DatLien_Nui3: THREE.Mesh
    DatLien_Nui4: THREE.Mesh
    KhungTruongSa_Doc: THREE.Mesh
    KhungTruongSa_Ngang: THREE.Mesh
    Ran_AnVinh_Ran: THREE.Mesh
    Ran_LuoiLiem_Ran: THREE.Mesh
    Ran_TruongSa_Ran: THREE.Mesh
    Ran_TruongSaNho_Ran: THREE.Mesh
  }
  materials: {
    Mat_Cat: THREE.MeshStandardMaterial
    Mat_LaCay: THREE.MeshStandardMaterial
    Mat_ThanCay: THREE.MeshStandardMaterial
    Mat_Co: THREE.MeshStandardMaterial
    Mat_CoDam: THREE.MeshStandardMaterial
    Mat_GoKhung: THREE.MeshStandardMaterial
    Mat_RanSanHo: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function MapCh1(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/MapCh1.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Dao_Bac_Cat" castShadow receiveShadow geometry={nodes.Dao_Bac_Cat.geometry} material={materials.Mat_Cat} position={[2.4, 0, -3]} userData={{ name: 'Dao_Bac_Cat' }} />
      <mesh name="Dao_Bac_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_Bac_Cay1_La.geometry} material={materials.Mat_LaCay} position={[2.381, 0.355, -3.027]} rotation={[0, 1.216, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_Bac_Cay1_La' }} />
      <mesh name="Dao_Bac_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_Bac_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[2.381, 0.265, -3.027]} userData={{ name: 'Dao_Bac_Cay1_Than' }} />
      <mesh name="Dao_Cay_Cat" castShadow receiveShadow geometry={nodes.Dao_Cay_Cat.geometry} material={materials.Mat_Cat} position={[1.8, 0, -2.7]} userData={{ name: 'Dao_Cay_Cat' }} />
      <mesh name="Dao_Cay_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_Cay_Cay1_La.geometry} material={materials.Mat_LaCay} position={[1.82, 0.38, -2.741]} rotation={[-Math.PI, 0.673, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_Cay_Cay1_La' }} />
      <mesh name="Dao_Cay_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_Cay_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[1.82, 0.276, -2.741]} userData={{ name: 'Dao_Cay_Cay1_Than' }} />
      <mesh name="Dao_Cay_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_Cay_Cay2_La.geometry} material={materials.Mat_LaCay} position={[1.849, 0.367, -2.675]} rotation={[-Math.PI, 0.753, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_Cay_Cay2_La' }} />
      <mesh name="Dao_Cay_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_Cay_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[1.849, 0.27, -2.675]} userData={{ name: 'Dao_Cay_Cay2_Than' }} />
      <mesh name="Dao_Cay_Co" castShadow receiveShadow geometry={nodes.Dao_Cay_Co.geometry} material={materials.Mat_Co} position={[1.8, 0, -2.7]} userData={{ name: 'Dao_Cay_Co' }} />
      <mesh name="Dao_DuyMong_Cat" castShadow receiveShadow geometry={nodes.Dao_DuyMong_Cat.geometry} material={materials.Mat_Cat} position={[1.821, 0, -0.132]} userData={{ name: 'Dao_DuyMong_Cat' }} />
      <mesh name="Dao_DuyMong_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_DuyMong_Cay1_La.geometry} material={materials.Mat_LaCay} position={[1.861, 0.39, -0.114]} rotation={[0, 0.917, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_DuyMong_Cay1_La' }} />
      <mesh name="Dao_DuyMong_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_DuyMong_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[1.861, 0.274, -0.114]} userData={{ name: 'Dao_DuyMong_Cay1_Than' }} />
      <mesh name="Dao_DuyMong_Co" castShadow receiveShadow geometry={nodes.Dao_DuyMong_Co.geometry} material={materials.Mat_Co} position={[1.821, 0, -0.132]} userData={{ name: 'Dao_DuyMong_Co' }} />
      <mesh name="Dao_HoangSa_Cat" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cat.geometry} material={materials.Mat_Cat} position={[0.201, 0, -0.522]} userData={{ name: 'Dao_HoangSa_Cat' }} />
      <mesh name="Dao_HoangSa_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay1_La.geometry} material={materials.Mat_LaCay} position={[0.13, 0.391, -0.491]} rotation={[-Math.PI, 0.329, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_HoangSa_Cay1_La' }} />
      <mesh name="Dao_HoangSa_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[0.13, 0.274, -0.491]} userData={{ name: 'Dao_HoangSa_Cay1_Than' }} />
      <mesh name="Dao_HoangSa_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay2_La.geometry} material={materials.Mat_LaCay} position={[0.247, 0.365, -0.561]} rotation={[-Math.PI, 0.536, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_HoangSa_Cay2_La' }} />
      <mesh name="Dao_HoangSa_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[0.247, 0.264, -0.561]} userData={{ name: 'Dao_HoangSa_Cay2_Than' }} />
      <mesh name="Dao_HoangSa_Cay3_La" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay3_La.geometry} material={materials.Mat_LaCay} position={[0.227, 0.348, -0.497]} rotation={[0, 0.764, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_HoangSa_Cay3_La' }} />
      <mesh name="Dao_HoangSa_Cay3_Than" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay3_Than.geometry} material={materials.Mat_ThanCay} position={[0.227, 0.257, -0.497]} userData={{ name: 'Dao_HoangSa_Cay3_Than' }} />
      <mesh name="Dao_HoangSa_Cay4_La" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay4_La.geometry} material={materials.Mat_LaCay} position={[0.167, 0.373, -0.602]} rotation={[-Math.PI, 0.786, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_HoangSa_Cay4_La' }} />
      <mesh name="Dao_HoangSa_Cay4_Than" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Cay4_Than.geometry} material={materials.Mat_ThanCay} position={[0.167, 0.267, -0.602]} userData={{ name: 'Dao_HoangSa_Cay4_Than' }} />
      <mesh name="Dao_HoangSa_Co" castShadow receiveShadow geometry={nodes.Dao_HoangSa_Co.geometry} material={materials.Mat_Co} position={[0.201, 0, -0.522]} userData={{ name: 'Dao_HoangSa_Co' }} />
      <mesh name="Dao_HuuNhat_Cat" castShadow receiveShadow geometry={nodes.Dao_HuuNhat_Cat.geometry} material={materials.Mat_Cat} position={[0.179, 0, -0.132]} userData={{ name: 'Dao_HuuNhat_Cat' }} />
      <mesh name="Dao_HuuNhat_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_HuuNhat_Cay1_La.geometry} material={materials.Mat_LaCay} position={[0.184, 0.386, -0.153]} rotation={[-Math.PI, 1.422, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_HuuNhat_Cay1_La' }} />
      <mesh name="Dao_HuuNhat_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_HuuNhat_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[0.184, 0.273, -0.153]} userData={{ name: 'Dao_HuuNhat_Cay1_Than' }} />
      <mesh name="Dao_HuuNhat_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_HuuNhat_Cay2_La.geometry} material={materials.Mat_LaCay} position={[0.24, 0.369, -0.113]} rotation={[0, 0.64, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_HuuNhat_Cay2_La' }} />
      <mesh name="Dao_HuuNhat_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_HuuNhat_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[0.24, 0.265, -0.113]} userData={{ name: 'Dao_HuuNhat_Cay2_Than' }} />
      <mesh name="Dao_HuuNhat_Co" castShadow receiveShadow geometry={nodes.Dao_HuuNhat_Co.geometry} material={materials.Mat_Co} position={[0.179, 0, -0.132]} userData={{ name: 'Dao_HuuNhat_Co' }} />
      <mesh name="Dao_LinhCon_Cat" castShadow receiveShadow geometry={nodes.Dao_LinhCon_Cat.geometry} material={materials.Mat_Cat} position={[3.3, 0, -1.2]} userData={{ name: 'Dao_LinhCon_Cat' }} />
      <mesh name="Dao_LinhCon_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_LinhCon_Cay1_La.geometry} material={materials.Mat_LaCay} position={[3.254, 0.39, -1.158]} rotation={[0, 0.561, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_LinhCon_Cay1_La' }} />
      <mesh name="Dao_LinhCon_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_LinhCon_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[3.254, 0.274, -1.158]} userData={{ name: 'Dao_LinhCon_Cay1_Than' }} />
      <mesh name="Dao_LinhCon_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_LinhCon_Cay2_La.geometry} material={materials.Mat_LaCay} position={[3.294, 0.373, -1.174]} rotation={[0, 0.41, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_LinhCon_Cay2_La' }} />
      <mesh name="Dao_LinhCon_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_LinhCon_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[3.294, 0.267, -1.174]} userData={{ name: 'Dao_LinhCon_Cay2_Than' }} />
      <mesh name="Dao_LinhCon_Co" castShadow receiveShadow geometry={nodes.Dao_LinhCon_Co.geometry} material={materials.Mat_Co} position={[3.3, 0, -1.2]} userData={{ name: 'Dao_LinhCon_Co' }} />
      <mesh name="Dao_LySon_Cat" castShadow receiveShadow geometry={nodes.Dao_LySon_Cat.geometry} material={materials.Mat_Cat} position={[-2.3, 0, 0.6]} userData={{ name: 'Dao_LySon_Cat' }} />
      <mesh name="Dao_LySon_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay1_La.geometry} material={materials.Mat_LaCay} position={[-2.456, 0.411, 0.562]} rotation={[-Math.PI, 1.13, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_LySon_Cay1_La' }} />
      <mesh name="Dao_LySon_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[-2.456, 0.301, 0.562]} userData={{ name: 'Dao_LySon_Cay1_Than' }} />
      <mesh name="Dao_LySon_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay2_La.geometry} material={materials.Mat_LaCay} position={[-2.436, 0.407, 0.6]} rotation={[0, 0.874, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_LySon_Cay2_La' }} />
      <mesh name="Dao_LySon_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[-2.436, 0.299, 0.6]} userData={{ name: 'Dao_LySon_Cay2_Than' }} />
      <mesh name="Dao_LySon_Cay3_La" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay3_La.geometry} material={materials.Mat_LaCay} position={[-2.106, 0.436, 0.602]} rotation={[-Math.PI, 0.918, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_LySon_Cay3_La' }} />
      <mesh name="Dao_LySon_Cay3_Than" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay3_Than.geometry} material={materials.Mat_ThanCay} position={[-2.106, 0.311, 0.602]} userData={{ name: 'Dao_LySon_Cay3_Than' }} />
      <mesh name="Dao_LySon_Cay4_La" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay4_La.geometry} material={materials.Mat_LaCay} position={[-2.324, 0.394, 0.566]} rotation={[0, 0.221, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_LySon_Cay4_La' }} />
      <mesh name="Dao_LySon_Cay4_Than" castShadow receiveShadow geometry={nodes.Dao_LySon_Cay4_Than.geometry} material={materials.Mat_ThanCay} position={[-2.324, 0.293, 0.566]} userData={{ name: 'Dao_LySon_Cay4_Than' }} />
      <mesh name="Dao_LySon_Co" castShadow receiveShadow geometry={nodes.Dao_LySon_Co.geometry} material={materials.Mat_Co} position={[-2.3, 0, 0.6]} userData={{ name: 'Dao_LySon_Co' }} />
      <mesh name="Dao_LySon_Doi" castShadow receiveShadow geometry={nodes.Dao_LySon_Doi.geometry} material={materials.Mat_CoDam} position={[-2.3, 0.3, 0.6]} userData={{ name: 'Dao_LySon_Doi' }} />
      <mesh name="Dao_Nam_Cat" castShadow receiveShadow geometry={nodes.Dao_Nam_Cat.geometry} material={materials.Mat_Cat} position={[3.05, 0, -2.45]} userData={{ name: 'Dao_Nam_Cat' }} />
      <mesh name="Dao_Nam_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_Nam_Cay1_La.geometry} material={materials.Mat_LaCay} position={[3.049, 0.427, -2.443]} rotation={[-Math.PI, 1.417, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_Nam_Cay1_La' }} />
      <mesh name="Dao_Nam_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_Nam_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[3.049, 0.296, -2.443]} userData={{ name: 'Dao_Nam_Cay1_Than' }} />
      <mesh name="Dao_PhuLam_Cat" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cat.geometry} material={materials.Mat_Cat} position={[2.3, 0, -2.1]} userData={{ name: 'Dao_PhuLam_Cat' }} />
      <mesh name="Dao_PhuLam_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay1_La.geometry} material={materials.Mat_LaCay} position={[2.261, 0.372, -2.118]} rotation={[-Math.PI, 0.22, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_PhuLam_Cay1_La' }} />
      <mesh name="Dao_PhuLam_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[2.261, 0.273, -2.118]} userData={{ name: 'Dao_PhuLam_Cay1_Than' }} />
      <mesh name="Dao_PhuLam_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay2_La.geometry} material={materials.Mat_LaCay} position={[2.292, 0.421, -2.074]} rotation={[0, 0.852, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_PhuLam_Cay2_La' }} />
      <mesh name="Dao_PhuLam_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[2.292, 0.293, -2.074]} userData={{ name: 'Dao_PhuLam_Cay2_Than' }} />
      <mesh name="Dao_PhuLam_Cay3_La" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay3_La.geometry} material={materials.Mat_LaCay} position={[2.275, 0.372, -2.033]} rotation={[0, 0.657, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_PhuLam_Cay3_La' }} />
      <mesh name="Dao_PhuLam_Cay3_Than" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay3_Than.geometry} material={materials.Mat_ThanCay} position={[2.275, 0.273, -2.033]} userData={{ name: 'Dao_PhuLam_Cay3_Than' }} />
      <mesh name="Dao_PhuLam_Cay4_La" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay4_La.geometry} material={materials.Mat_LaCay} position={[2.242, 0.399, -2.069]} rotation={[-Math.PI, 0.955, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_PhuLam_Cay4_La' }} />
      <mesh name="Dao_PhuLam_Cay4_Than" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay4_Than.geometry} material={materials.Mat_ThanCay} position={[2.242, 0.284, -2.069]} userData={{ name: 'Dao_PhuLam_Cay4_Than' }} />
      <mesh name="Dao_PhuLam_Cay5_La" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay5_La.geometry} material={materials.Mat_LaCay} position={[2.351, 0.4, -1.99]} rotation={[-Math.PI, 0.106, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_PhuLam_Cay5_La' }} />
      <mesh name="Dao_PhuLam_Cay5_Than" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay5_Than.geometry} material={materials.Mat_ThanCay} position={[2.351, 0.284, -1.99]} userData={{ name: 'Dao_PhuLam_Cay5_Than' }} />
      <mesh name="Dao_PhuLam_Cay6_La" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay6_La.geometry} material={materials.Mat_LaCay} position={[2.174, 0.414, -2.103]} rotation={[-Math.PI, 0.573, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_PhuLam_Cay6_La' }} />
      <mesh name="Dao_PhuLam_Cay6_Than" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Cay6_Than.geometry} material={materials.Mat_ThanCay} position={[2.174, 0.29, -2.103]} userData={{ name: 'Dao_PhuLam_Cay6_Than' }} />
      <mesh name="Dao_PhuLam_Co" castShadow receiveShadow geometry={nodes.Dao_PhuLam_Co.geometry} material={materials.Mat_Co} position={[2.3, 0, -2.1]} userData={{ name: 'Dao_PhuLam_Co' }} />
      <mesh name="Dao_QuangAnh_Cat" castShadow receiveShadow geometry={nodes.Dao_QuangAnh_Cat.geometry} material={materials.Mat_Cat} position={[0.512, 0, 0.232]} userData={{ name: 'Dao_QuangAnh_Cat' }} />
      <mesh name="Dao_QuangAnh_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_QuangAnh_Cay1_La.geometry} material={materials.Mat_LaCay} position={[0.528, 0.354, 0.235]} rotation={[0, 0.063, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_QuangAnh_Cay1_La' }} />
      <mesh name="Dao_QuangAnh_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_QuangAnh_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[0.528, 0.259, 0.235]} userData={{ name: 'Dao_QuangAnh_Cay1_Than' }} />
      <mesh name="Dao_QuangAnh_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_QuangAnh_Cay2_La.geometry} material={materials.Mat_LaCay} position={[0.523, 0.369, 0.229]} rotation={[0, 0.513, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_QuangAnh_Cay2_La' }} />
      <mesh name="Dao_QuangAnh_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_QuangAnh_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[0.523, 0.265, 0.229]} userData={{ name: 'Dao_QuangAnh_Cay2_Than' }} />
      <mesh name="Dao_QuangAnh_Co" castShadow receiveShadow geometry={nodes.Dao_QuangAnh_Co.geometry} material={materials.Mat_Co} position={[0.512, 0, 0.232]} userData={{ name: 'Dao_QuangAnh_Co' }} />
      <mesh name="Dao_QuangHoa_Cat" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cat.geometry} material={materials.Mat_Cat} position={[1.291, 0, 0.311]} userData={{ name: 'Dao_QuangHoa_Cat' }} />
      <mesh name="Dao_QuangHoa_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cay1_La.geometry} material={materials.Mat_LaCay} position={[1.339, 0.394, 0.334]} rotation={[0, 0.368, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_QuangHoa_Cay1_La' }} />
      <mesh name="Dao_QuangHoa_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[1.339, 0.276, 0.334]} userData={{ name: 'Dao_QuangHoa_Cay1_Than' }} />
      <mesh name="Dao_QuangHoa_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cay2_La.geometry} material={materials.Mat_LaCay} position={[1.374, 0.364, 0.28]} rotation={[0, 0.67, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_QuangHoa_Cay2_La' }} />
      <mesh name="Dao_QuangHoa_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[1.374, 0.263, 0.28]} userData={{ name: 'Dao_QuangHoa_Cay2_Than' }} />
      <mesh name="Dao_QuangHoa_Cay3_La" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cay3_La.geometry} material={materials.Mat_LaCay} position={[1.346, 0.351, 0.353]} rotation={[0, 1.011, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_QuangHoa_Cay3_La' }} />
      <mesh name="Dao_QuangHoa_Cay3_Than" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Cay3_Than.geometry} material={materials.Mat_ThanCay} position={[1.346, 0.258, 0.353]} userData={{ name: 'Dao_QuangHoa_Cay3_Than' }} />
      <mesh name="Dao_QuangHoa_Co" castShadow receiveShadow geometry={nodes.Dao_QuangHoa_Co.geometry} material={materials.Mat_Co} position={[1.291, 0, 0.311]} userData={{ name: 'Dao_QuangHoa_Co' }} />
      <mesh name="Dao_TriTon_Cat" castShadow receiveShadow geometry={nodes.Dao_TriTon_Cat.geometry} material={materials.Mat_Cat} position={[0.25, 0, 1.35]} userData={{ name: 'Dao_TriTon_Cat' }} />
      <mesh name="Dao_Trung_Cat" castShadow receiveShadow geometry={nodes.Dao_Trung_Cat.geometry} material={materials.Mat_Cat} position={[2.8, 0, -2.8]} userData={{ name: 'Dao_Trung_Cat' }} />
      <mesh name="Dao_Trung_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_Trung_Cay1_La.geometry} material={materials.Mat_LaCay} position={[2.839, 0.372, -2.799]} rotation={[-Math.PI, 0.809, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_Trung_Cay1_La' }} />
      <mesh name="Dao_Trung_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_Trung_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[2.839, 0.272, -2.799]} userData={{ name: 'Dao_Trung_Cay1_Than' }} />
      <mesh name="Dao_TruongSaLon_Cat" castShadow receiveShadow geometry={nodes.Dao_TruongSaLon_Cat.geometry} material={materials.Mat_Cat} position={[3.12, 0, 2.62]} userData={{ name: 'Dao_TruongSaLon_Cat' }} />
      <mesh name="Dao_TruongSaLon_Cay1_La" castShadow receiveShadow geometry={nodes.Dao_TruongSaLon_Cay1_La.geometry} material={materials.Mat_LaCay} position={[3.101, 0.358, 2.609]} rotation={[0, 0.693, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_TruongSaLon_Cay1_La' }} />
      <mesh name="Dao_TruongSaLon_Cay1_Than" castShadow receiveShadow geometry={nodes.Dao_TruongSaLon_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[3.101, 0.255, 2.609]} userData={{ name: 'Dao_TruongSaLon_Cay1_Than' }} />
      <mesh name="Dao_TruongSaLon_Cay2_La" castShadow receiveShadow geometry={nodes.Dao_TruongSaLon_Cay2_La.geometry} material={materials.Mat_LaCay} position={[3.146, 0.359, 2.655]} rotation={[0, 1.563, 0]} scale={[1, 0.8, 1]} userData={{ name: 'Dao_TruongSaLon_Cay2_La' }} />
      <mesh name="Dao_TruongSaLon_Cay2_Than" castShadow receiveShadow geometry={nodes.Dao_TruongSaLon_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[3.146, 0.255, 2.655]} userData={{ name: 'Dao_TruongSaLon_Cay2_Than' }} />
      <mesh name="Dao_TruongSaLon_Co" castShadow receiveShadow geometry={nodes.Dao_TruongSaLon_Co.geometry} material={materials.Mat_Co} position={[3.12, 0, 2.62]} userData={{ name: 'Dao_TruongSaLon_Co' }} />
      <mesh name="DatLien_Cat" castShadow receiveShadow geometry={nodes.DatLien_Cat.geometry} material={materials.Mat_Cat} userData={{ name: 'DatLien_Cat' }} />
      <mesh name="DatLien_Cay1_La" castShadow receiveShadow geometry={nodes.DatLien_Cay1_La.geometry} material={materials.Mat_LaCay} position={[-3.38, 0.474, -3.051]} rotation={[0, 0.08, 0]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay1_La' }} />
      <mesh name="DatLien_Cay1_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay1_Than.geometry} material={materials.Mat_ThanCay} position={[-3.38, 0.373, -3.051]} userData={{ name: 'DatLien_Cay1_Than' }} />
      <mesh name="DatLien_Cay2_La" castShadow receiveShadow geometry={nodes.DatLien_Cay2_La.geometry} material={materials.Mat_LaCay} position={[-3.602, 0.507, -3.338]} rotation={[0, 0.68, 0]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay2_La' }} />
      <mesh name="DatLien_Cay2_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay2_Than.geometry} material={materials.Mat_ThanCay} position={[-3.602, 0.387, -3.338]} userData={{ name: 'DatLien_Cay2_Than' }} />
      <mesh name="DatLien_Cay3_La" castShadow receiveShadow geometry={nodes.DatLien_Cay3_La.geometry} material={materials.Mat_LaCay} position={[-3.668, 0.492, 3.579]} rotation={[0, 1.376, 0]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay3_La' }} />
      <mesh name="DatLien_Cay3_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay3_Than.geometry} material={materials.Mat_ThanCay} position={[-3.668, 0.381, 3.579]} userData={{ name: 'DatLien_Cay3_Than' }} />
      <mesh name="DatLien_Cay4_La" castShadow receiveShadow geometry={nodes.DatLien_Cay4_La.geometry} material={materials.Mat_LaCay} position={[-3.627, 0.493, 2.029]} rotation={[0, 0.687, 0]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay4_La' }} />
      <mesh name="DatLien_Cay4_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay4_Than.geometry} material={materials.Mat_ThanCay} position={[-3.627, 0.381, 2.029]} userData={{ name: 'DatLien_Cay4_Than' }} />
      <mesh name="DatLien_Cay5_La" castShadow receiveShadow geometry={nodes.DatLien_Cay5_La.geometry} material={materials.Mat_LaCay} position={[-3.647, 0.473, 1.598]} rotation={[-Math.PI, 0.51, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay5_La' }} />
      <mesh name="DatLien_Cay5_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay5_Than.geometry} material={materials.Mat_ThanCay} position={[-3.647, 0.373, 1.598]} userData={{ name: 'DatLien_Cay5_Than' }} />
      <mesh name="DatLien_Cay6_La" castShadow receiveShadow geometry={nodes.DatLien_Cay6_La.geometry} material={materials.Mat_LaCay} position={[-3.594, 0.489, -1.081]} rotation={[-Math.PI, 0.023, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay6_La' }} />
      <mesh name="DatLien_Cay6_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay6_Than.geometry} material={materials.Mat_ThanCay} position={[-3.594, 0.379, -1.081]} userData={{ name: 'DatLien_Cay6_Than' }} />
      <mesh name="DatLien_Cay7_La" castShadow receiveShadow geometry={nodes.DatLien_Cay7_La.geometry} material={materials.Mat_LaCay} position={[-3.427, 0.503, 2.881]} rotation={[-Math.PI, 0.875, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay7_La' }} />
      <mesh name="DatLien_Cay7_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay7_Than.geometry} material={materials.Mat_ThanCay} position={[-3.427, 0.385, 2.881]} userData={{ name: 'DatLien_Cay7_Than' }} />
      <mesh name="DatLien_Cay8_La" castShadow receiveShadow geometry={nodes.DatLien_Cay8_La.geometry} material={materials.Mat_LaCay} position={[-3.509, 0.511, -3.317]} rotation={[-Math.PI, 0.534, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay8_La' }} />
      <mesh name="DatLien_Cay8_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay8_Than.geometry} material={materials.Mat_ThanCay} position={[-3.509, 0.389, -3.317]} userData={{ name: 'DatLien_Cay8_Than' }} />
      <mesh name="DatLien_Cay9_La" castShadow receiveShadow geometry={nodes.DatLien_Cay9_La.geometry} material={materials.Mat_LaCay} position={[-3.531, 0.527, 1.494]} rotation={[-Math.PI, 0.369, -Math.PI]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay9_La' }} />
      <mesh name="DatLien_Cay9_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay9_Than.geometry} material={materials.Mat_ThanCay} position={[-3.531, 0.396, 1.494]} userData={{ name: 'DatLien_Cay9_Than' }} />
      <mesh name="DatLien_Cay10_La" castShadow receiveShadow geometry={nodes.DatLien_Cay10_La.geometry} material={materials.Mat_LaCay} position={[-3.435, 0.527, -0.04]} rotation={[0, 0.108, 0]} scale={[1, 0.8, 1]} userData={{ name: 'DatLien_Cay10_La' }} />
      <mesh name="DatLien_Cay10_Than" castShadow receiveShadow geometry={nodes.DatLien_Cay10_Than.geometry} material={materials.Mat_ThanCay} position={[-3.435, 0.396, -0.04]} userData={{ name: 'DatLien_Cay10_Than' }} />
      <mesh name="DatLien_Co" castShadow receiveShadow geometry={nodes.DatLien_Co.geometry} material={materials.Mat_Co} userData={{ name: 'DatLien_Co' }} />
      <mesh name="DatLien_Nui1" castShadow receiveShadow geometry={nodes.DatLien_Nui1.geometry} material={materials.Mat_CoDam} position={[-3.7, 0.475, -2.6]} userData={{ name: 'DatLien_Nui1' }} />
      <mesh name="DatLien_Nui2" castShadow receiveShadow geometry={nodes.DatLien_Nui2.geometry} material={materials.Mat_CoDam} position={[-3.65, 0.425, -1.4]} userData={{ name: 'DatLien_Nui2' }} />
      <mesh name="DatLien_Nui3" castShadow receiveShadow geometry={nodes.DatLien_Nui3.geometry} material={materials.Mat_CoDam} position={[-3.7, 0.5, 2.4]} userData={{ name: 'DatLien_Nui3' }} />
      <mesh name="DatLien_Nui4" castShadow receiveShadow geometry={nodes.DatLien_Nui4.geometry} material={materials.Mat_CoDam} position={[-3.6, 0.41, 3.4]} userData={{ name: 'DatLien_Nui4' }} />
      <mesh name="KhungTruongSa_Doc" castShadow receiveShadow geometry={nodes.KhungTruongSa_Doc.geometry} material={materials.Mat_GoKhung} userData={{ name: 'KhungTruongSa_Doc' }} />
      <mesh name="KhungTruongSa_Ngang" castShadow receiveShadow geometry={nodes.KhungTruongSa_Ngang.geometry} material={materials.Mat_GoKhung} userData={{ name: 'KhungTruongSa_Ngang' }} />
      <mesh name="Ran_AnVinh_Ran" castShadow receiveShadow geometry={nodes.Ran_AnVinh_Ran.geometry} material={materials.Mat_RanSanHo} position={[2.45, 0, -2.55]} userData={{ name: 'Ran_AnVinh_Ran' }} />
      <mesh name="Ran_LuoiLiem_Ran" castShadow receiveShadow geometry={nodes.Ran_LuoiLiem_Ran.geometry} material={materials.Mat_RanSanHo} position={[1, 0, -0.3]} userData={{ name: 'Ran_LuoiLiem_Ran' }} />
      <mesh name="Ran_TruongSa_Ran" castShadow receiveShadow geometry={nodes.Ran_TruongSa_Ran.geometry} material={materials.Mat_RanSanHo} position={[2.8, 0, 2.85]} userData={{ name: 'Ran_TruongSa_Ran' }} />
      <mesh name="Ran_TruongSaNho_Ran" castShadow receiveShadow geometry={nodes.Ran_TruongSaNho_Ran.geometry} material={materials.Mat_RanSanHo} position={[2.1, 0, 3.55]} userData={{ name: 'Ran_TruongSaNho_Ran' }} />
    </group>
  )
}

useGLTF.preload('/models/MapCh1.glb')
