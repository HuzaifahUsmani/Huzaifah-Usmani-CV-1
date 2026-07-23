import { sections } from './content.js'

// ---------- genogram layout (viewBox 1200x800) ----------
// Standard notation: squares = male, circles = female, doubled square = index person.
// Couple lines join spouses; descent lines drop to children.
const NODES = {
  story:      { x: 440, y: 150, shape: 'square', size: 46 },   // grandfather
  academics:  { x: 760, y: 150, shape: 'circle', size: 46 },   // grandmother
  experience: { x: 440, y: 390, shape: 'square', size: 46 },   // father
  thesis:     { x: 760, y: 390, shape: 'circle', size: 46 },   // mother
  research:   { x: 520, y: 630, shape: 'index',  size: 52 },   // Huzaifah — index person
  skills:     { x: 720, y: 630, shape: 'square', size: 40 },   // sibling
  contact:    { x: 1010, y: 630, shape: 'door',  size: 46 },   // the open door
}

// couple + descent lines, drawn in order with stagger
const LINES = [
  { d: 'M 486 150 L 714 150', delay: 0.2 },                        // gen-1 couple
  { d: 'M 600 150 L 600 260 L 440 260 L 440 344', delay: 0.55 },   // descent to father
  { d: 'M 486 390 L 714 390', delay: 0.9 },                        // gen-2 couple
  { d: 'M 600 390 L 600 500 L 520 500 L 520 578', delay: 1.25 },   // descent to index
  { d: 'M 600 500 L 720 500 L 720 590', delay: 1.45 },             // descent to sibling
]
const DASHED = [
  { d: 'M 572 630 L 958 630', delay: 2.2 },                        // index → open door
]

const ANNOTS = [
  { x: 340, y: 92,  text: 'where the education ethos began', delay: 2.4 },
  { x: 878, y: 356, text: 'my thesis — 303 mothers', delay: 2.6 },
  { x: 452, y: 726, text: 'me — and where this line is heading', delay: 2.8 },
  { x: 1010, y: 712, text: 'your lab could be next on this map', delay: 3.1 },
]

const svg = document.getElementById('genogram')
const NS = 'http://www.w3.org/2000/svg'
const HOME_VB = [0, 0, 1200, 800]

function el(tag, attrs = {}, parent = svg) {
  const n = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v)
  parent.appendChild(n)
  return n
}

// ---------- draw lines ----------
for (const l of LINES) {
  const p = el('path', { d: l.d, class: 'geno-line' })
  const len = p.getTotalLength()
  p.style.setProperty('--len', len)
  p.style.setProperty('--d', `${l.delay}s`)
}
for (const l of DASHED) {
  const p = el('path', { d: l.d, class: 'geno-line geno-line--dashed' })
  p.style.animationDelay = `${l.delay}s`
}

// ---------- silhouettes (abstract head + shoulders) ----------
function silhouette(cx, cy, s) {
  // head circle + shoulder arc, scaled to node size s
  return `M ${cx} ${cy - s * 0.18}
          a ${s * 0.16} ${s * 0.16} 0 1 1 0.01 0 Z
          M ${cx - s * 0.30} ${cy + s * 0.34}
          C ${cx - s * 0.24} ${cy + s * 0.02}, ${cx + s * 0.24} ${cy + s * 0.02}, ${cx + s * 0.30} ${cy + s * 0.34} Z`
}

// door glyph for contact
function doorPath(cx, cy, s) {
  const w = s * 0.62, h = s * 0.92
  return `M ${cx - w / 2} ${cy + h / 2} L ${cx - w / 2} ${cy - h / 2}
          L ${cx + w / 2} ${cy - h / 2} L ${cx + w / 2} ${cy + h / 2} Z
          M ${cx + w / 6} ${cy} a ${s * 0.045} ${s * 0.045} 0 1 1 0.01 0`
}

// ---------- draw nodes ----------
let delayBase = 0.4
for (const sec of sections) {
  const n = NODES[sec.id]
  if (!n) continue
  const g = el('g', { class: 'geno-node', 'data-id': sec.id, tabindex: 0, role: 'button' })
  g.style.setProperty('--d', `${delayBase}s`)
  delayBase += 0.28

  const { x, y, size: s } = n
  if (n.shape === 'square') {
    el('rect', { x: x - s, y: y - s, width: s * 2, height: s * 2, class: 'shape' }, g)
  } else if (n.shape === 'circle') {
    el('circle', { cx: x, cy: y, r: s, class: 'shape' }, g)
  } else if (n.shape === 'index') {
    el('rect', { x: x - s, y: y - s, width: s * 2, height: s * 2, class: 'shape' }, g)
    el('rect', { x: x - s + 7, y: y - s + 7, width: s * 2 - 14, height: s * 2 - 14, class: 'shape' }, g)
  } else if (n.shape === 'door') {
    el('path', { d: doorPath(x, y, s * 1.6), class: 'shape', 'stroke-linejoin': 'round' }, g)
  }
  if (n.shape !== 'door') {
    el('path', { d: silhouette(x, y - 2, s * 1.5), class: 'silhouette' }, g)
  }

  const kin = el('text', { x, y: y - n.size - 16, class: 'kin' }, g)
  kin.textContent = sec.familyLabel
  const name = el('text', { x, y: y + n.size + 24, class: 'name' }, g)
  name.textContent = sec.title

  g.addEventListener('click', () => openSection(sec.id))
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSection(sec.id) } })
}

// hand annotations
for (const a of ANNOTS) {
  const t = el('text', { x: a.x, y: a.y, class: 'geno-annot', 'text-anchor': 'middle' })
  t.style.animationDelay = `${a.delay}s`
  t.textContent = a.text
}

// ---------- viewBox camera (tiny tween) ----------
// ponytail: rAF viewBox tween instead of a camera lib — fine at this scale
let tween = null
function flyTo(vb, dur = 1.1) {
  const from = svg.getAttribute('viewBox').split(' ').map(Number)
  tween = { t: 0, dur, from, to: vb, start: performance.now() }
  requestAnimationFrame(stepTween)
}
function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
function stepTween(now) {
  if (!tween) return
  const k = easeInOut(Math.min((now - tween.start) / (tween.dur * 1000), 1))
  const vb = tween.from.map((f, i) => f + (tween.to[i] - f) * k)
  svg.setAttribute('viewBox', vb.join(' '))
  if (k < 1) requestAnimationFrame(stepTween)
  else tween = null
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
  const n = NODES[id]
  // zoom: window ~560 wide centered on node, shifted left so panel doesn't cover it
  const w = 560, h = w * 800 / 1200
  flyTo([n.x - w * 0.38, n.y - h / 2, w, h])
  document.getElementById('p-eyebrow').textContent = sec.familyLabel
  document.getElementById('p-title').textContent = sec.title
  document.getElementById('p-role').textContent = sec.familyRole
  document.getElementById('p-body').innerHTML = sec.body
  panel.classList.add('open')
  hint.style.opacity = '0'
  svg.classList.add('dim')
  svg.querySelectorAll('.geno-node').forEach((g) =>
    g.classList.toggle('active', g.dataset.id === id))
  history.replaceState(null, '', `#${id}`)
  document.getElementById('prev').disabled = idx === 0
  document.getElementById('next').disabled = idx === sections.length - 1
}

function closePanel() {
  panel.classList.remove('open')
  svg.classList.remove('dim')
  svg.querySelectorAll('.geno-node').forEach((g) => g.classList.remove('active'))
  flyTo(HOME_VB, 1.0)
  hint.style.opacity = ''
  history.replaceState(null, '', location.pathname)
  current = -1
}
document.getElementById('close').addEventListener('click', closePanel)
document.getElementById('prev').addEventListener('click', () => current > 0 && openSection(sections[current - 1].id))
document.getElementById('next').addEventListener('click', () => current < sections.length - 1 && openSection(sections[current + 1].id))
addEventListener('keydown', (e) => { if (e.key === 'Escape' && current !== -1) closePanel() })

// ---------- intro ----------
document.getElementById('enter').addEventListener('click', () => {
  document.getElementById('intro').classList.add('hidden')
  const id = location.hash.slice(1)
  if (NODES[id]) setTimeout(() => openSection(id), 1200)
})
