import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { sections } from './content.js'

// ---------- region anchor positions ----------
// Normalized to the brain's bounding half-extents after centering:
// x: -1 left … +1 right, y: -1 bottom … +1 top, z: -1 back … +1 front.
// Verified visually; tweak here if the model orientation ever changes.
const ANCHORS = {
  story:      { pos: [ 0.10, -0.15,  0.15], cam: [ 1.6,  0.1,  1.9] },  // limbic (deep center)
  academics:  { pos: [ 0.25,  0.35,  0.85], cam: [ 0.9,  0.7,  2.4] },  // prefrontal cortex
  thesis:     { pos: [ 0.30,  0.75, -0.25], cam: [ 1.1,  1.9,  -0.9] }, // parietal
  experience: { pos: [-0.35,  0.70,  0.30], cam: [-1.5,  1.8,  1.2] },  // motor cortex
  research:   { pos: [ 0.00,  0.55,  0.95], cam: [ 0.0,  1.0,  2.6] },  // frontal pole
  skills:     { pos: [ 0.20, -0.55, -0.75], cam: [ 1.2, -0.9, -2.2] },  // cerebellum
  contact:    { pos: [ 0.00, -0.80, -0.25], cam: [ 0.4, -2.0, -1.6] },  // brain stem
}
const CAM_HOME = new THREE.Vector3(0, 0.55, 3.4)

// ---------- scene ----------
const container = document.getElementById('scene')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x06080f)
scene.fog = new THREE.Fog(0x06080f, 6, 12)

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 60)
camera.position.copy(CAM_HOME)

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
container.appendChild(renderer.domElement)

const labelRenderer = new CSS2DRenderer()
labelRenderer.setSize(innerWidth, innerHeight)
labelRenderer.domElement.style.position = 'fixed'
labelRenderer.domElement.style.top = '0'
labelRenderer.domElement.style.pointerEvents = 'none'
labelRenderer.domElement.style.zIndex = '10'
document.body.appendChild(labelRenderer.domElement)

// specimen lighting: cool key, warm rim, soft fill
scene.add(new THREE.HemisphereLight(0x8fb8ff, 0x1a1026, 0.55))
const key = new THREE.DirectionalLight(0xcfe4ff, 2.2); key.position.set(3, 4, 5); scene.add(key)
const rim = new THREE.DirectionalLight(0xff9a5c, 1.1); rim.position.set(-4, 1.5, -4); scene.add(rim)
const under = new THREE.PointLight(0x58e0d6, 0.5, 12); under.position.set(0, -3, 1); scene.add(under)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.06
controls.enablePan = false
controls.minDistance = 1.6
controls.maxDistance = 6
controls.autoRotate = true
controls.autoRotateSpeed = 0.7
controls.target.set(0, 0.2, 0)

// drifting synapse particles
{
  const n = 320
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * 9
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.PointsMaterial({
    color: 0x58e0d6, size: 0.02, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })
  const pts = new THREE.Points(geo, mat)
  pts.name = 'synapses'
  scene.add(pts)
}

// ---------- load brain ----------
const brainGroup = new THREE.Group()
scene.add(brainGroup)
let halfExtents = new THREE.Vector3(1, 1, 1)
const hotspots = []

const loadbar = document.getElementById('loadbar')
new GLTFLoader().load(
  '/models/brain.glb',
  (gltf) => {
    const model = gltf.scene
    // recenter + normalize scale
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const s = 2.2 / Math.max(size.x, size.y, size.z)
    model.scale.setScalar(s)
    model.position.sub(center.multiplyScalar(s)) // translation isn't scaled by the object's own `scale`, so center must be pre-scaled to land at the origin
    halfExtents = size.multiplyScalar(s / 2)

    model.traverse((o) => {
      if (o.isMesh) {
        o.geometry = o.geometry.toNonIndexed ? o.geometry.toNonIndexed() : o.geometry
        o.geometry.computeVertexNormals() // model ships without normals — lights need them
        o.frustumCulled = false
        o.material = new THREE.MeshStandardMaterial({
          color: 0xc98d86,          // organic tissue tone
          roughness: 0.45,
          metalness: 0.05,
          side: THREE.DoubleSide,  // source mesh winding is inverted from three.js convention
        })
      }
    })
    brainGroup.add(model)
    buildHotspots()
    finishLoading()
  },
  (xhr) => { if (xhr.total) loadbar.style.width = `${(xhr.loaded / xhr.total) * 100}%` },
  (err) => { console.error(err); finishLoading() },
)

function buildHotspots() {
  sections.forEach((sec) => {
    const a = ANCHORS[sec.id]
    if (!a) return
    const p = new THREE.Vector3(
      a.pos[0] * halfExtents.x,
      a.pos[1] * halfExtents.y,
      a.pos[2] * halfExtents.z,
    )
    // invisible click target
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    hit.position.copy(p)
    hit.userData.id = sec.id
    brainGroup.add(hit)
    hotspots.push(hit)
    // label
    const el = document.createElement('div')
    el.className = 'region-label'
    el.dataset.id = sec.id
    el.innerHTML = `${sec.brainLabel}<small>${sec.title}</small>`
    el.addEventListener('click', () => openSection(sec.id))
    const label = new CSS2DObject(el)
    label.position.copy(p).multiplyScalar(1.28)
    brainGroup.add(label)
  })
}

// ---------- intro ----------
const intro = document.getElementById('intro')
const enterBtn = document.getElementById('enter')
function finishLoading() {
  loadbar.parentElement.style.display = 'none'
  enterBtn.style.display = ''
}
enterBtn.addEventListener('click', () => {
  intro.classList.add('hidden')
  const id = location.hash.slice(1)
  if (ANCHORS[id]) setTimeout(() => openSection(id), 900)
})

// ---------- camera tween (tiny, no dep) ----------
// ponytail: 20-line tween instead of gsap — swap in gsap if choreography grows
let tween = null
function flyTo(camPos, targetPos, dur = 1.6) {
  tween = {
    t: 0, dur,
    c0: camera.position.clone(), c1: camPos.clone(),
    l0: controls.target.clone(), l1: targetPos.clone(),
  }
}
function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
function stepTween(dt) {
  if (!tween) return
  tween.t += dt / tween.dur
  const k = easeInOut(Math.min(tween.t, 1))
  camera.position.lerpVectors(tween.c0, tween.c1, k)
  controls.target.lerpVectors(tween.l0, tween.l1, k)
  if (tween.t >= 1) tween = null
}

// ---------- panel ----------
const panel = document.getElementById('panel')
const hint = document.getElementById('hint')
let current = -1

function openSection(id) {
  const idx = sections.findIndex((s) => s.id === id)
  if (idx === -1) return
  current = idx
  const sec = sections[idx]
  const a = ANCHORS[id]
  controls.autoRotate = false
  const target = new THREE.Vector3(
    a.pos[0] * halfExtents.x, a.pos[1] * halfExtents.y, a.pos[2] * halfExtents.z)
  flyTo(new THREE.Vector3(...a.cam), target)
  document.getElementById('p-eyebrow').textContent = sec.brainLabel
  document.getElementById('p-title').textContent = sec.title
  document.getElementById('p-role').textContent = sec.brainSub
  document.getElementById('p-body').innerHTML = sec.body
  panel.classList.add('open')
  hint.style.opacity = '0'
  history.replaceState(null, '', `#${id}`)
  document.body.classList.add('labels-dim')
  document.querySelectorAll('.region-label').forEach((el) =>
    el.classList.toggle('active', el.dataset.id === id))
  document.getElementById('prev').disabled = idx === 0
  document.getElementById('next').disabled = idx === sections.length - 1
}

function closePanel() {
  panel.classList.remove('open')
  document.body.classList.remove('labels-dim')
  document.querySelectorAll('.region-label').forEach((el) => el.classList.remove('active'))
  flyTo(CAM_HOME, new THREE.Vector3(0, 0.2, 0), 1.4)
  controls.autoRotate = true
  hint.style.opacity = ''
  history.replaceState(null, '', location.pathname)
  current = -1
}
document.getElementById('close').addEventListener('click', closePanel)
document.getElementById('prev').addEventListener('click', () => current > 0 && openSection(sections[current - 1].id))
document.getElementById('next').addEventListener('click', () => current < sections.length - 1 && openSection(sections[current + 1].id))
addEventListener('keydown', (e) => { if (e.key === 'Escape' && current !== -1) closePanel() })

// click hotspots via raycast
const ray = new THREE.Raycaster()
const mouse = new THREE.Vector2()
renderer.domElement.addEventListener('click', (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  ray.setFromCamera(mouse, camera)
  const hit = ray.intersectObjects(hotspots, false)[0]
  if (hit) openSection(hit.object.userData.id)
})

// ---------- loop ----------
window.__dbg = { scene, camera, brainGroup, renderer }
const clock = new THREE.Clock()
function animate() {
  requestAnimationFrame(animate)
  const dt = clock.getDelta()
  stepTween(dt)
  controls.update()
  const syn = scene.getObjectByName('synapses')
  if (syn) syn.rotation.y += dt * 0.02
  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
}
animate()

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
  labelRenderer.setSize(innerWidth, innerHeight)
})
