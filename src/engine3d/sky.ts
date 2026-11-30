import * as THREE from 'three'

/** Hướng mặt trời buổi sáng (phía đông, cao khoảng 35°). Dùng chung cho bầu trời, đèn và lấp lánh trên biển. */
export const SUN_DIR = new THREE.Vector3(0.75, 0.62, -0.25).normalize()

/** Màu sương chân trời, khớp với màu trời gần mặt biển. */
export const FOG_COLOR = '#cfe5ec'
