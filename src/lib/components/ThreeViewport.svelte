<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import * as THREE from 'three'
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
  import type { Mesh } from '$lib/geometry/types.js'
  import { meshToBufferGeometry, createScene, frameCamera } from '$lib/geometry/three-bridge.js'

  let { mesh, color = '#5C7CFF' } = $props<{
    mesh: Mesh | null
    color?: string
  }>()

  let container: HTMLDivElement
  let renderer: THREE.WebGLRenderer
  let scene: THREE.Scene
  let camera: THREE.PerspectiveCamera
  let controls: OrbitControls
  let animationId: number
  let currentMeshObject: THREE.Mesh | null = null

  onMount(() => {
    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(container.clientWidth, container.clientHeight)
    container.appendChild(renderer.domElement)

    // Scene
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0xF5F5F5)

    // Camera
    camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    )
    camera.position.set(5, 5, 5)

    // Lighting
    const ambient = new THREE.AmbientLight(0xFFFFFF, 0.6)
    scene.add(ambient)

    const directional = new THREE.DirectionalLight(0xFFFFFF, 0.8)
    directional.position.set(5, 10, 7)
    scene.add(directional)

    const fill = new THREE.DirectionalLight(0xFFFFFF, 0.3)
    fill.position.set(-5, 5, -5)
    scene.add(fill)

    // Grid helper for spatial reference
    const grid = new THREE.GridHelper(10, 10, 0xE0E0E0, 0xE0E0E0)
    scene.add(grid)

    // Controls
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.1
    controls.minDistance = 1
    controls.maxDistance = 50

    // Render loop
    const animate = () => {
      animationId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // Resize handler
    const handleResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener('resize', handleResize)
  })

  onDestroy(() => {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', () => {})
    renderer?.dispose()
    controls?.dispose()
  })

  // React to mesh prop changes
  $effect(() => {
    if (!mesh || !scene) return

    // Remove previous mesh
    if (currentMeshObject) {
      scene.remove(currentMeshObject)
      currentMeshObject.geometry.dispose()
      ;(currentMeshObject.material as THREE.Material).dispose()
    }

    // Create new mesh
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      metalness: 0.1,
      roughness: 0.5,
      side: THREE.DoubleSide,
    })
    const geometry = meshToBufferGeometry(mesh)
    currentMeshObject = new THREE.Mesh(geometry, material)
    scene.add(currentMeshObject)

    // Frame camera
    frameCamera(camera, currentMeshObject)
  })
</script>

<div class="three-viewport" bind:this={container}></div>

<style>
  .three-viewport {
    width: 100%;
    height: 100%;
    min-height: 400px;
    border-radius: 8px;
    overflow: hidden;
    background: #F5F5F5;
  }
</style>
