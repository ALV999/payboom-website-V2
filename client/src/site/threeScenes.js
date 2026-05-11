import * as THREE from 'three'

export function buildCardScene() {
  const canvas = document.getElementById('cardCanvas')
  if (!canvas) return
  if (canvas.dataset.pbInit === '1') return
  canvas.dataset.pbInit = '1'

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.set(0, 0, 7)

  scene.add(new THREE.AmbientLight(0xffffff, 0.55))
  const key = new THREE.DirectionalLight(0xff7a45, 1.6)
  key.position.set(5, 6, 4)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x06c4c7, 1.2)
  rim.position.set(-5, -3, 3)
  scene.add(rim)

  const group = new THREE.Group()
  scene.add(group)

  const geom = new THREE.BoxGeometry(3.4, 2.15, 0.08, 8, 8, 2)
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0a0a1f'),
    metalness: 0.65,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  })
  const mesh = new THREE.Mesh(geom, mat)
  group.add(mesh)

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect()
    mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 1.2
    mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 1.2
  })
  canvas.addEventListener('pointerleave', () => { mouse.tx = 0; mouse.ty = 0 })

  group.rotation.x = -0.18
  group.rotation.y = 0.42

  let t = 0
  const animate = () => {
    t += 0.01
    mouse.x += (mouse.tx - mouse.x) * 0.06
    mouse.y += (mouse.ty - mouse.y) * 0.06

    group.rotation.x = -0.18 + Math.sin(t * 0.6) * 0.08 - mouse.y * 0.4
    group.rotation.y = 0.42 + Math.sin(t * 0.4) * 0.18 + mouse.x * 0.6
    group.position.y = Math.sin(t * 0.7) * 0.12

    renderer.render(scene, camera)
    requestAnimationFrame(animate)
  }
  animate()
}

export function buildGlobeScene() {
  const canvas = document.getElementById('globeCanvas')
  if (!canvas) return
  if (canvas.dataset.pbInit === '1') return
  canvas.dataset.pbInit = '1'

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
  camera.position.set(0, 0, 7.5)

  scene.add(new THREE.AmbientLight(0xffffff, 0.4))
  const dir1 = new THREE.DirectionalLight(0xf05215, 1.2)
  dir1.position.set(4, 3, 5)
  scene.add(dir1)
  const dir2 = new THREE.DirectionalLight(0x049ea0, 1.0)
  dir2.position.set(-5, -2, 3)
  scene.add(dir2)

  const globe = new THREE.Group()
  scene.add(globe)

  const radius = 2
  globe.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.985, 48, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0x06262a,
        transmission: 0.35,
        roughness: 0.45,
        metalness: 0.1,
        transparent: true,
        opacity: 0.92,
        clearcoat: 0.6,
      })
    )
  )
  globe.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.001, 28, 22),
      new THREE.MeshBasicMaterial({ color: 0x049ea0, wireframe: true, transparent: true, opacity: 0.22 })
    )
  )

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    mouse.tx = ((e.clientX - cx) / Math.max(window.innerWidth, 600)) * 1.1
    mouse.ty = ((e.clientY - cy) / Math.max(window.innerHeight, 400)) * 0.9
  }
  window.addEventListener('pointermove', onMove)

  let t = 0
  const animate = () => {
    t += 0.01
    mouse.x += (mouse.tx - mouse.x) * 0.07
    mouse.y += (mouse.ty - mouse.y) * 0.07

    globe.rotation.y += 0.0024 + mouse.x * 0.02
    globe.rotation.x = -0.18 + mouse.y * 0.4
    globe.rotation.z = mouse.x * 0.12

    renderer.render(scene, camera)
    requestAnimationFrame(animate)
  }
  animate()
}

