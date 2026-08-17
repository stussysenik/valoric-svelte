// render.ts — Three.js renderer bridge.
//
// Converts the target-agnostic SceneGraph into Three.js objects.
// Three.js is imported lazily so the geometry kernel and emit target
// stay dependency-free and testable in Node.js.

import { type SceneGraph } from './scene.js'
import type { MeshNode, LightNode, CameraNode, MaterialSpec } from './scene.js'

/** Three.js renderer handle. */
export interface ThreeRenderer {
  render(scene: SceneGraph): void
  dispose(): void
}

// Dynamic import for Three.js (avoids bundling it for tests)
let THREE: typeof import('three') | null = null

async function getThree() {
  if (!THREE) {
    THREE = await import('three')
  }
  return THREE
}

/**
 * Initialize a Three.js scene in the given container.
 * Returns a renderer that can render SceneGraphs.
 */
export function initThreeScene(container: HTMLElement): ThreeRenderer {
  let scene: import('three').Scene | null = null
  let camera: import('three').PerspectiveCamera | null = null
  let renderer: import('three').WebGLRenderer | null = null

  // Async init (Three.js needs to load)
  getThree().then((THREE) => {
    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000)
    camera.position.set(0, 2, 5)
    camera.lookAt(0, 0, 0)

    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x1a1a1a)
    container.appendChild(renderer.domElement)
  })

  return {
    async render(graph: SceneGraph) {
      const THREE = await getThree()
      if (!scene) return

      // Clear existing meshes
      const toRemove: import('three').Object3D[] = []
      scene.traverse((obj) => {
        if ((obj as import('three').Mesh).isMesh) toRemove.push(obj)
      })
      for (const obj of toRemove) scene.remove(obj)

      // Add lights
      for (const light of graph.lights) {
        if (light.type === 'ambient') {
          scene.add(new THREE.AmbientLight(light.color, light.intensity))
        } else if (light.type === 'directional') {
          const dl = new THREE.DirectionalLight(light.color, light.intensity)
          dl.position.set(light.transform[12]!, light.transform[13]!, light.transform[14]!)
          scene.add(dl)
        }
      }

      // Add meshes
      for (const mesh of graph.meshes) {
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(mesh.geometry.positions, 3))
        geometry.setIndex(Array.from(mesh.geometry.indices))
        if (mesh.geometry.normals.length > 0) {
          geometry.setAttribute('normal', new THREE.Float32BufferAttribute(mesh.geometry.normals, 3))
        }

        const mat = graph.materials[mesh.material] ?? graph.materials[0]
        const material = new THREE.MeshStandardMaterial({
          color: mat?.color ?? 0x808080,
          metalness: mat?.metalness ?? 0,
          roughness: mat?.roughness ?? 0.5,
          side: THREE.DoubleSide,
        })

        const threeMesh = new THREE.Mesh(geometry, material)
        scene.add(threeMesh)
      }

      if (camera && renderer) {
        renderer.render(scene, camera)
      }
    },
    dispose() {
      renderer?.dispose()
    },
  }
}
