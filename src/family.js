import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { sections } from './content.js'

// ---------- genogram layout ----------
// Standard notation: squares = male, circles = female, doubled square = index person.
// Generations sit at increasing z — grandparents furthest back, you closest to camera.
const NODES = {
  story:      { pos: [-1.35,  0.85, -1.30], shape: 'square', size: 0.32 },  // grandfather
  academics:  { pos: [ 1.35,  0.85, -1.30], shape: 'circle', size: 0.32 },  // grandmother
  experience: { pos: [-1.35, -0.05, -0.45], shape: 'square', size: 0.32 },  // father
  thesis:     { pos: [ 1.35, -0.05, -0.45], shape: 'circle', size: 0.32 },  // mother
  research:   { pos: [-0.95, -0.95,  0.45], shape: 'index',  size: 0.36, labelDy: 0.56 },  // Huzaifah — index person
  skills:     { pos: [ 0.55, -0.95,  0.45], shape: 'square', size: 0.25, labelDy: 0.42 },  // sibling
  contact:    { pos: [ 2.45, -0.95,  0.45], shape: 'door',   size: 0.30 },  // the open door
}
const DEPTH = 0.09

// relationship edges. `touches` = every person a click on this node should light up for.
const EDGES = [
  { id: 'couple-1', touches: ['story', 'academics'],
    points: [[-1.35, 0.85, -1.30], [1.35, 0.85, -1.30]] },
  { id: 'descent-experience', touches: ['story', 'academics', 'experience'],
    points: [[0, 0.85, -1.30], [-0.55, 0.35, -0.90], [-1.35, -0.05, -0.45]] },
  { id: 'couple-2', touches: ['experience', 'thesis'],
    points: [[-1.35, -0.05, -0.45], [1.35, -0.05, -0.45]] },
  { id: 'descent-research', touches: ['experience', 'thesis', 'research'],
    points: [[0, -0.05, -0.45], [-0.6, -0.5, -0.05], [-0.95, -0.95, 0.45]] },
  { id: 'descent-skills', touches: ['experience', 'thesis', 'skills'],
    points: [[0, -0.05, -0.45], [0.3, -0.5, -0.05], [0.55, -0.95, 0.45]] },
  { id: 'reach-contact', touches: ['research', 'contact'], dashed: true,
    points: [[-0.95, -0.95, 0.45], [0.75, -1.25, 0.7], [2.45, -0.95, 0.45]] },
]

const ANCHORS = {}
for (const [id, n] of Object.entries(NODES)) {
  const [x, y, z] = n.pos
  ANCHORS[id] = { cam: [x * 0.35, y + 0.3, z + 2.0], target: [x, y, z] }
}
const CAM_HOME = new THREE.Vector3(0, 0.1, 4.8)
const TARGET_HOME = new THREE.Vector3(0, -0.2, -0.4)

// ---------- scene ----------
const container = document.getElementById('scene')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0xece0c8)
scene.fog = new THREE.Fog(0xece0c8, 3.5, 8)

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 30)
camera.position.copy(CAM_HOME)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
container.appendChild(renderer.domElement)

const labelRenderer = new CSS2DRenderer()
labelRenderer.setSize(innerWidth, innerHeight)
labelRenderer.domElement.style.position = 'fixed'
labelRenderer.domElement.style.top = '0'
labelRenderer.domElement.style.pointerEvents = 'none'
labelRenderer.domElement.style.zIndex = '10'
document.body.appendChild(labelRenderer.domElement)

// warm "archive case" lighting
scene.add(new THREE.HemisphereLight(0xfff1d9, 0x2b2118, 0.55))
scene.add(new THREE.AmbientLight(0xffffff, 0.18))
const key = new THREE.DirectionalLight(0xffe3b0, 1.5)
key.position.set(2.2, 3.2, 2.6)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.camera.left = -3; key.shadow.camera.right = 3
key.shadow.camera.top = 3; key.shadow.camera.bottom = -3
key.shadow.camera.near = 0.5; key.shadow.camera.far = 8
scene.add(key)
const fill = new THREE.DirectionalLight(0xfff8ec, 0.45)
fill.position.set(-3, 1, -1.5)
scene.add(fill)

// tabletop the family sits on — grounds the scene, catches soft shadows
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(9, 9),
  new THREE.MeshStandardMaterial({ color: 0xe4d5b8, roughness: 0.95 }),
)
ground.rotation.x = -Math.PI / 2
ground.position.set(0, -1.35, -0.5)
ground.receiveShadow = true
scene.add(ground)

// drifting dust motes — same ambient-particle trick as the brain page
{
  const n = 220
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * 7
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.PointsMaterial({
    color: 0xfff1d9, size: 0.012, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })
  const pts = new THREE.Points(geo, mat)
  pts.name = 'motes'
  scene.add(pts)
}

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.06
controls.enablePan = false
controls.minDistance = 1.5
controls.maxDistance = 6.5
controls.autoRotate = true
controls.autoRotateSpeed = 0.5
controls.target.copy(TARGET_HOME)

// ---------- materials ----------
const plaqueMat = new THREE.MeshPhysicalMaterial({ color: 0x8a5a34, roughness: 0.55, metalness: 0.4, clearcoat: 0.06 })
const innerMat = new THREE.MeshPhysicalMaterial({ color: 0xd7a53a, roughness: 0.4, metalness: 0.55, clearcoat: 0.1 })
const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.55, metalness: 0.08 })
const doorKnobMat = new THREE.MeshStandardMaterial({ color: 0xd7a53a, roughness: 0.25, metalness: 0.85 })
const silhouetteMat = new THREE.MeshStandardMaterial({ color: 0x2b2118, roughness: 0.6, metalness: 0.1 })
const selfMat = new THREE.MeshStandardMaterial({ color: 0xb5842e, roughness: 0.5, metalness: 0.35 }) // gold accent — marks "this is also you"
const tubeMatBase = () => new THREE.MeshStandardMaterial({ color: 0x9c8062, roughness: 0.5, metalness: 0.35, emissive: 0x000000 })
const tubeMatActiveColor = new THREE.Color(0xa63a2b)
const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffd479 })

function headShape(r) {
  const s = new THREE.Shape()
  s.absarc(0, 0, r, 0, Math.PI * 2, false)
  return s
}
function shoulderShape(s) {
  const w = s * 0.62
  const sh = new THREE.Shape()
  sh.moveTo(-w / 2, 0)
  sh.bezierCurveTo(-w * 0.4, s * 0.5, w * 0.4, s * 0.5, w / 2, 0)
  sh.lineTo(-w / 2, 0)
  return sh
}
function addSilhouette(parent, size, faceZ, mat = silhouetteMat) {
  const head = new THREE.Mesh(new THREE.ShapeGeometry(headShape(size * 0.17)), mat)
  head.position.set(0, size * 0.2, faceZ)
  const shoulders = new THREE.Mesh(new THREE.ShapeGeometry(shoulderShape(size * 0.62)), mat)
  shoulders.position.set(0, -size * 0.32, faceZ)
  parent.add(head, shoulders)
}

// mortarboard: flattened diamond board + band + button + tassel — reads as "academic" at a glance
function boardShape(s) {
  const sh = new THREE.Shape()
  sh.moveTo(0, s * 0.5)
  sh.lineTo(s * 0.62, s * 0.06)
  sh.lineTo(0, -s * 0.18)
  sh.lineTo(-s * 0.62, s * 0.06)
  sh.closePath()
  return sh
}
function bandShape(s) {
  const w = s * 0.46, h = s * 0.3
  const sh = new THREE.Shape()
  sh.moveTo(-w / 2, -s * 0.18)
  sh.lineTo(w / 2, -s * 0.18)
  sh.lineTo(w * 0.34, -s * 0.18 - h)
  sh.lineTo(-w * 0.34, -s * 0.18 - h)
  sh.closePath()
  return sh
}
function addGradCap(parent, size, faceZ, mat = silhouetteMat) {
  const board = new THREE.Mesh(new THREE.ShapeGeometry(boardShape(size * 0.66)), mat)
  board.position.set(0, size * 0.28, faceZ)
  const band = new THREE.Mesh(new THREE.ShapeGeometry(bandShape(size * 0.66)), mat)
  band.position.set(0, size * 0.28, faceZ)
  const button = new THREE.Mesh(new THREE.CircleGeometry(size * 0.045, 16), mat)
  button.position.set(0, size * 0.38, faceZ + 0.001)
  const tassel = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.05, size * 0.4), mat)
  tassel.position.set(size * 0.28, size * 0.16, faceZ + 0.001)
  tassel.rotation.z = -0.35
  const knot = new THREE.Mesh(new THREE.CircleGeometry(size * 0.045, 12), mat)
  knot.position.set(size * 0.38, -0.02, faceZ + 0.001)
  parent.add(board, band, button, tassel, knot)
}

// ---------- build nodes ----------
const familyGroup = new THREE.Group()
scene.add(familyGroup)
const hotspots = []

for (const sec of sections) {
  const n = NODES[sec.id]
  if (!n) continue
  const [x, y, z] = n.pos
  const g = new THREE.Group()
  g.position.set(x, y, z)

  if (n.shape === 'square') {
    const m = new THREE.Mesh(new RoundedBoxGeometry(n.size * 2, n.size * 2, DEPTH, 4, n.size * 0.08), plaqueMat)
    m.castShadow = true; m.receiveShadow = true
    g.add(m)
    addSilhouette(g, n.size, DEPTH / 2 + 0.002, sec.id === 'story' ? selfMat : silhouetteMat)
  } else if (n.shape === 'circle') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(n.size, n.size, DEPTH, 48), plaqueMat)
    m.rotation.x = Math.PI / 2
    m.castShadow = true; m.receiveShadow = true
    g.add(m)
    if (sec.id === 'academics') addGradCap(g, n.size, DEPTH / 2 + 0.002)
    else addSilhouette(g, n.size, DEPTH / 2 + 0.002)
  } else if (n.shape === 'index') {
    const outer = new THREE.Mesh(new RoundedBoxGeometry(n.size * 2, n.size * 2, DEPTH, 4, n.size * 0.08), plaqueMat)
    outer.castShadow = true; outer.receiveShadow = true
    const innerSize = n.size * 0.66
    const innerDepth = 0.07
    const innerZ = DEPTH / 2 + innerDepth / 2 + 0.03
    const inner = new THREE.Mesh(new RoundedBoxGeometry(innerSize * 2, innerSize * 2, innerDepth, 4, innerSize * 0.09), innerMat)
    inner.position.set(0, 0, innerZ)
    inner.castShadow = true; inner.receiveShadow = true
    g.add(outer, inner)
    addSilhouette(g, innerSize, innerZ + innerDepth / 2 + 0.002)
  } else if (n.shape === 'door') {
    const w = n.size * 1.15, h = n.size * 1.7, d = DEPTH * 1.5
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), doorWoodMat)
    slab.castShadow = true; slab.receiveShadow = true
    const knob = new THREE.Mesh(new THREE.SphereGeometry(n.size * 0.06, 16, 16), doorKnobMat)
    knob.position.set(w * 0.28, 0, d / 2 + 0.03)
    knob.castShadow = true
    g.add(slab, knob)
  }

  familyGroup.add(g)

  // click target — slightly larger than the node, invisible
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(n.size * 1.3, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false }),
  )
  hit.position.set(x, y, z)
  hit.userData.id = sec.id
  familyGroup.add(hit)
  hotspots.push(hit)

  // label
  const el = document.createElement('div')
  el.className = 'region-label'
  el.dataset.id = sec.id
  el.tabIndex = 0
  el.setAttribute('role', 'button')
  el.innerHTML = `${sec.familyLabel}<small>${sec.title}</small>`
  el.addEventListener('click', () => openSection(sec.id))
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSection(sec.id) } })
  const label = new CSS2DObject(el)
  label.position.set(x, y + (n.labelDy ?? n.size + 0.22), z)
  familyGroup.add(label)
}

// ---------- build edges ----------
const edgeMeshes = {} // id -> { curve, base: Mesh|Group, mat }
for (const e of EDGES) {
  const pts = e.points.map((p) => new THREE.Vector3(...p))
  const curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts) : new THREE.LineCurve3(pts[0], pts[1])
  if (e.dashed) {
    const group = new THREE.Group()
    const mat = tubeMatBase()
    const total = curve.getLength()
    const dash = 0.05, gap = 0.045
    let d = 0
    while (d < total) {
      const t0 = d / total, t1 = Math.min(d + dash, total) / total
      const seg = new THREE.LineCurve3(curve.getPointAt(t0), curve.getPointAt(t1))
      const geo = new THREE.TubeGeometry(seg, 1, 0.009, 8, false)
      group.add(new THREE.Mesh(geo, mat))
      d += dash + gap
    }
    familyGroup.add(group)
    edgeMeshes[e.id] = { curve, base: group, mat }
  } else {
    const mat = tubeMatBase()
    const geo = new THREE.TubeGeometry(curve, 48, 0.014, 8, false)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.castShadow = true
    familyGroup.add(mesh)
    edgeMeshes[e.id] = { curve, base: mesh, mat }
  }
}

// ---------- relationship pulses ----------
let activePulses = []
function clearPulses() {
  activePulses.forEach((p) => familyGroup.remove(p.mesh))
  activePulses = []
  for (const e of EDGES) {
    const { mat } = edgeMeshes[e.id]
    mat.color.set(0x9c8062)
    mat.emissive.set(0x000000)
  }
}
function spawnPulses(id) {
  clearPulses()
  const edges = EDGES.filter((e) => e.touches.includes(id))
  for (const e of edges) {
    const { curve, mat } = edgeMeshes[e.id]
    mat.color.copy(tubeMatActiveColor)
    mat.emissive.copy(tubeMatActiveColor)
    mat.emissiveIntensity = 0.35
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), pulseMat)
      mesh.userData = { curve, t: i * 0.5, speed: 0.22 }
      familyGroup.add(mesh)
      activePulses.push({ mesh, ...mesh.userData })
    }
  }
}

// ---------- intro ----------
const intro = document.getElementById('intro')
document.getElementById('enter').addEventListener('click', () => {
  intro.classList.add('hidden')
  const id = location.hash.slice(1)
  if (ANCHORS[id]) setTimeout(() => openSection(id), 900)
})

// ---------- camera tween (same tiny tween as the brain page) ----------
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
  flyTo(new THREE.Vector3(...a.cam), new THREE.Vector3(...a.target))
  document.getElementById('p-eyebrow').textContent = sec.familyLabel
  document.getElementById('p-title').textContent = sec.title
  document.getElementById('p-role').textContent = sec.familyRole
  document.getElementById('p-body').innerHTML = sec.body
  panel.classList.add('open')
  hint.style.opacity = '0'
  document.body.classList.add('labels-dim')
  document.querySelectorAll('.region-label').forEach((el) =>
    el.classList.toggle('active', el.dataset.id === id))
  spawnPulses(id)
  history.replaceState(null, '', `#${id}`)
  document.getElementById('prev').disabled = idx === 0
  document.getElementById('next').disabled = idx === sections.length - 1
}

function closePanel() {
  panel.classList.remove('open')
  document.body.classList.remove('labels-dim')
  document.querySelectorAll('.region-label').forEach((el) => el.classList.remove('active'))
  clearPulses()
  flyTo(CAM_HOME, TARGET_HOME, 1.4)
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
window.__dbg = { scene, camera, renderer, familyGroup }
const clock = new THREE.Clock()
function animate() {
  requestAnimationFrame(animate)
  const dt = clock.getDelta()
  stepTween(dt)
  controls.update()
  const motes = scene.getObjectByName('motes')
  if (motes) motes.rotation.y += dt * 0.015
  for (const p of activePulses) {
    p.t = (p.t + dt * p.speed) % 1
    p.mesh.position.copy(p.curve.getPointAt(p.t))
  }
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
