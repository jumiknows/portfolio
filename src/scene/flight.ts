import * as THREE from 'three'
import { cloudMaterial, fanGeometry, skyMaterial, terrainMaterial, towers, type Uniforms } from './terrain'
import type { Look } from '../lib/ride'
import { createPicture } from './picture'
import { createRig } from './rig'

/* Real-time view from a parachute over Vancouver. The page sets an altitude, this draws it. */

// Late afternoon sun in the west-north-west, matching the light baked into the maps
export const SUN = new THREE.Vector3(-0.8, 0.4, -0.28).normalize()
const R = 6371

interface Key { km: number; heading: number; pitch: number; x: number; y: number }
const PATH: Key[] = [
  { km: 30, heading: -27, pitch: -3, x: -9, y: -4 },
  { km: 22, heading: -12, pitch: -17, x: -9, y: -5 },
  { km: 14, heading: 14, pitch: -20, x: -9, y: -6 },
  { km: 8, heading: 30, pitch: -19, x: -8, y: -5 },
  { km: 4, heading: 44, pitch: -15, x: -6, y: -3.4 },
  { km: 1.4, heading: 56, pitch: -9, x: -3, y: -1.2 },
  { km: 0.05, heading: 60, pitch: 3, x: -0.6, y: -0.3 },
]

function along(km: number): Key {
  const h = THREE.MathUtils.clamp(km, 0.05, 30)
  let i = 0
  while (i < PATH.length - 2 && h < PATH[i + 1].km) i += 1
  const a = PATH[i]
  const b = PATH[i + 1]
  const raw = (Math.log(a.km + 1) - Math.log(h + 1)) / (Math.log(a.km + 1) - Math.log(b.km + 1))
  const t = raw * raw * (3 - 2 * raw) * 0.5 + raw * 0.5
  const mix = (p: number, q: number) => p + (q - p) * t
  return { km: h, heading: mix(a.heading, b.heading), pitch: mix(a.pitch, b.pitch), x: mix(a.x, b.x), y: mix(a.y, b.y) }
}

export interface Flight {
  frame(dt: number, draw?: boolean): void
  resize(): void
  scale(factor: number): void
  /* Leave out the part of the picture behind a sheet of text, in pixels from the left */
  crop(left: number): void
  /* How long one finished frame takes, in milliseconds */
  cost(): number
  dispose(): void
  set(target: { km?: number; focus?: number; lift?: number; size?: number; tilt?: number }): void
  jump(): void
  pop(): void
  reset(): void
  push(force: number): void
  look(x: number, y: number): void
  hit(clientX: number, clientY: number): 'stitch' | 'balloon' | null
  stitchAwake(on: boolean): void
  steer(x: number): void
  /* The camera on the box. Angles in degrees, null to go back to the page's view. */
  ride(look: Look | null): void
  readonly popped: boolean
  readonly info: { calls: number; triangles: number }
}

export type Quality = 'high' | 'low'

async function load(base: string, quality: Quality) {
  const loader = new THREE.TextureLoader()
  // Sharpening slanted pictures was more than half the cost of a frame on a laptop. The clouds don't need it.
  const get = async (name: string, { srgb = false, sharp = 1 } = {}) => {
    const texture = await loader.loadAsync(`${base}${name}.webp`)
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
    texture.anisotropy = sharp
    return texture
  }
  const map = { sharp: 4 }
  const cat = { srgb: true, sharp: 4 }
  const s = quality === 'low' ? '-s' : ''
  const [c0, c1, c2, d0, d1, d2, clouds, awake, asleep] = await Promise.all([
    get(`near${s}`, map), get(`mid${s}`, map), get(`far${s}`, map), get('near-height'), get('mid-height'), get('far-height'),
    get('clouds'), get('stitch-sit', cat), get('stitch-asleep', cat),
  ])
  clouds.wrapS = clouds.wrapT = THREE.RepeatWrapping
  // The sea is drawn with the same noise, but you look along it, so it has to stay sharp
  const waves = clouds.clone()
  waves.anisotropy = 4
  return { c0, c1, c2, d0, d1, d2, clouds, waves, awake, asleep }
}

export async function createFlight(canvas: HTMLCanvasElement, base: string, quality: Quality): Promise<Flight> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false })
  renderer.autoClear = false
  renderer.setClearColor('#5d8cc0')
  renderer.info.autoReset = false
  const textures = await load(base, quality)

  const camera = new THREE.PerspectiveCamera(50, 1, 0.005, 2000)
  const uniforms: Uniforms = {
    uSun: { value: SUN }, uEye: { value: 30 }, uTime: { value: 0 }, uExposure: { value: 1.5 }, uCentre: { value: new THREE.Vector2() },
    uHeading: { value: 0 }, uSpread: { value: 1.2 }, uNearRing: { value: 1 }, uFarRing: { value: 900 },
    uColor0: { value: textures.c0 }, uColor1: { value: textures.c1 }, uColor2: { value: textures.c2 },
    uHeight0: { value: textures.d0 }, uHeight1: { value: textures.d1 }, uHeight2: { value: textures.d2 }, uClouds: { value: textures.clouds }, uWaves: { value: textures.waves },
  }

  const world = new THREE.Scene()
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, order: number) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    world.add(mesh)
    return mesh
  }
  const fine = quality === 'high'
  // Phone chips smooth edges almost for free, so they draw straight to the screen
  const picture = window.matchMedia('(pointer: coarse)').matches ? null : createPicture()
  const ground = terrainMaterial(uniforms, picture !== null)
  ground.side = THREE.DoubleSide
  const sky = skyMaterial(uniforms)
  sky.side = THREE.DoubleSide
  add(fanGeometry(96, 64), sky, 0)
  add(fanGeometry(fine ? 340 : 240, fine ? 340 : 220), ground, 1)
  const city = towers(uniforms)
  city.renderOrder = 2
  world.add(city)
  const cloudFan = fanGeometry(fine ? 120 : 70, fine ? 64 : 40)
  const layers = [
    { km: 1.7, floor: 0.57, scale: 34, opacity: 0.85 },
    { km: 1.95, floor: 0.6, scale: 34, opacity: 0.8 },
    { km: 2.25, floor: 0.645, scale: 34, opacity: 0.8 },
    { km: 8.8, floor: 0.56, scale: 95, opacity: 0.22 },
  ].map((c) => ({ ...c, mesh: add(cloudFan, cloudMaterial(uniforms, c.km, c.floor, c.scale, c.opacity), 3) }))

  // The rig is drawn in its own pass, in metres, so nothing fights for depth precision
  const close = new THREE.Scene()
  const rig = createRig(SUN, { awake: textures.awake, asleep: textures.asleep })
  close.add(rig.root)
  const sunLight = new THREE.DirectionalLight('#fff1dc', 3.4)
  sunLight.position.copy(SUN).multiplyScalar(6)
  if (fine) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    sunLight.castShadow = true
    sunLight.shadow.mapSize.set(1024, 1024)
    Object.assign(sunLight.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 1, far: 12 })
    sunLight.shadow.bias = -0.002
  }
  const bounce = new THREE.HemisphereLight('#8aa4d4', '#b9bcc0', 1.35)
  const fill = new THREE.DirectionalLight('#fff3e4', 1.25)
  close.add(sunLight, sunLight.target, bounce, fill)
  const closeCamera = new THREE.PerspectiveCamera(50, 1, 0.1, 80)

  // Ice crystals drifting up past the camera sell the fall
  const flakes = new THREE.BufferGeometry()
  const flakeCount = fine ? 260 : 120
  const flake = new Float32Array(flakeCount * 3)
  for (let i = 0; i < flakeCount; i += 1) flake.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, -2 - Math.random() * 14], i * 3)
  flakes.setAttribute('position', new THREE.BufferAttribute(flake, 3))
  const flakePoints = new THREE.Points(flakes, new THREE.PointsMaterial({ color: '#ffffff', size: 0.02, transparent: true, opacity: 0.5, depthWrite: false }))
  flakePoints.frustumCulled = false
  closeCamera.add(flakePoints)
  close.add(closeCamera)

  const state = { km: 30, focus: 0.5, lift: 0, size: 1, tilt: 0, lookX: 0, lookY: 0, steer: 0, ride: 0, turn: 0, pitch: -30 }
  const now = { ...state }
  let time = 0
  let width = 1
  let height = 1
  let previousKm = 30
  let factor = 1
  let hidden = 0

  const place = (dt: number) => {
    const k = along(now.km)
    const { lerp, degToRad } = THREE.MathUtils
    const turn = now.turn * now.ride
    const heading = degToRad(k.heading + now.lookX * 4 + now.steer * 3 + turn)
    const pitch = degToRad(lerp(k.pitch + now.tilt + now.lookY * 2, now.pitch, now.ride))
    uniforms.uEye.value = k.km
    uniforms.uTime.value = time
    uniforms.uHeading.value = heading
    uniforms.uCentre.value.set(k.x, k.y)
    const horizon = Math.sqrt(2 * R * k.km)
    uniforms.uNearRing.value = Math.max(0.03 * (1 - now.ride) + 0.0002, k.km * lerp(0.32, 0.0005, now.ride))
    uniforms.uFarRing.value = horizon + 240
    const aspect = width / height
    const fov = lerp(50, aspect < 1 ? 74 : 62, now.ride)
    const half = Math.atan(Math.tan(degToRad(fov / 2)) * aspect)
    // Looking straight down needs ground in every direction
    uniforms.uSpread.value = lerp(Math.min(1.5, half + 0.34 + Math.abs(now.focus - 0.5) * half * 2), Math.PI, now.ride)

    for (const view of [camera, closeCamera]) {
      view.aspect = aspect
      view.fov = fov
      view.rotation.set(pitch, -heading, 0, 'YXZ')
      view.setViewOffset(width, height, (0.5 - now.focus) * width, 0, width, height)
      view.updateProjectionMatrix()
    }
    camera.position.set(0, k.km, 0)
    camera.near = Math.max(0.01, k.km * 0.02)
    camera.far = horizon + 400
    camera.updateProjectionMatrix()
    closeCamera.position.set(0, 0, 0)

    city.visible = k.km < 9
    for (const c of layers) c.mesh.renderOrder = k.km > c.km ? 3 + c.km * 0.01 : 4 - c.km * 0.01

    // Hold the rig at a fixed place on screen, upright in the world
    const distance = (rig.popped ? 7.4 : 5.6) / now.size
    const forward = new THREE.Vector3(0, 0, -distance).applyEuler(closeCamera.rotation)
    const up = new THREE.Vector3(0, 1, 0).applyEuler(closeCamera.rotation)
    rig.root.position.copy(forward).addScaledVector(up, now.lift * distance * 0.466)
    if (now.ride > 0.001) {
      // An arm's length from Stitch. Looking up slides the camera under his chin so the canopy fits.
      const arm = (aspect < 1 ? 2.15 : 1.75) - 0.35 * THREE.MathUtils.smoothstep(now.pitch, 0, 40)
      const drop = lerp(aspect < 1 ? 0.08 : -0.1, aspect < 1 ? -0.28 : -0.42, THREE.MathUtils.smoothstep(now.pitch, 0, 40)) * arm
      const seat = new THREE.Vector3(0, drop, -arm).applyEuler(closeCamera.rotation)
      seat.y -= 0.62
      rig.root.position.lerp(seat, now.ride)
    }
    rig.root.rotation.y = -heading + degToRad(turn)
    rig.face(-degToRad(turn), now.ride * pitch)
    sunLight.target.position.copy(rig.root.position)
    sunLight.position.copy(rig.root.position).addScaledVector(SUN, 6)
    fill.position.copy(new THREE.Vector3(0.4, 0.3, 1).applyEuler(closeCamera.rotation))
    const rate = dt > 0 ? Math.min(6, Math.abs(previousKm - now.km) / dt) : 0
    previousKm = now.km
    rig.update(Math.min(dt, 0.05), time, Math.min(rate, 2) * 0.5)

    const move = (rig.popped ? 1.6 : 0.12) + rate * 2.2
    for (let i = 0; i < flakeCount; i += 1) {
      flake[i * 3 + 1] += move * dt
      if (flake[i * 3 + 1] > 6) flake[i * 3 + 1] -= 12
    }
    flakes.attributes.position.needsUpdate = true
    ;(flakePoints.material as THREE.PointsMaterial).opacity = k.km < 0.6 || !rig.popped ? 0 : 0.4
  }

  const fit = () => {
    renderer.setScissor(hidden, 0, Math.max(1, width - hidden), height)
    picture?.fit(canvas.width, canvas.height, Math.round((hidden / width) * canvas.width))
  }

  const ray = new THREE.Raycaster()
  const flight: Flight = {
    get popped() { return rig.popped },
    get info() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles } },
    set(target) { Object.assign(state, target) },
    jump() { Object.assign(now, state); previousKm = now.km },
    look(x, y) { state.lookX = x; state.lookY = y },
    steer(x) { state.steer = x },
    ride(look) {
      state.ride = look ? 1 : 0
      if (look) Object.assign(state, look)
    },
    push: (force) => rig.push(force),
    pop: () => rig.pop(),
    reset: () => rig.reset(),
    stitchAwake: (on) => rig.stitchAwake(on),
    hit(clientX, clientY) {
      const bounds = canvas.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(((clientX - bounds.left) / bounds.width) * 2 - 1, 1 - ((clientY - bounds.top) / bounds.height) * 2), closeCamera)
      if (ray.intersectObject(rig.stitch).length) return 'stitch'
      if (!rig.popped && ray.intersectObject(rig.balloon, true).length) return 'balloon'
      return null
    },
    resize() {
      width = canvas.clientWidth || 1
      height = canvas.clientHeight || 1
      const cap = quality === 'high' ? 1.75 : 1.25
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap) * factor)
      renderer.setSize(width, height, false)
      fit()
    },
    // Resizing wipes the canvas, so draw again before the browser can show it empty
    scale(value) { factor = value; flight.resize(); flight.frame(0) },
    crop(left) {
      if (left === hidden) return
      hidden = left
      fit()
    },
    frame(dt, draw = true) {
      time += dt
      const ease = (rate: number) => 1 - Math.exp(-dt * rate)
      now.km += (state.km - now.km) * ease(5)
      now.focus += (state.focus - now.focus) * ease(3.5)
      now.lift += (state.lift - now.lift) * ease(3.5)
      now.size += (state.size - now.size) * ease(3.5)
      now.tilt += (state.tilt - now.tilt) * ease(3.5)
      now.lookX += (state.lookX - now.lookX) * ease(2.5)
      now.lookY += (state.lookY - now.lookY) * ease(2.5)
      now.steer += (state.steer - now.steer) * ease(3)
      now.ride += (state.ride - now.ride) * ease(2.6)
      now.turn += (state.turn - now.turn) * ease(5)
      now.pitch += (state.pitch - now.pitch) * ease(4)
      place(dt)
      if (!draw) return
      renderer.info.reset()
      // The part nobody sees still gets a sky colour, in case a quick scroll shows it for a moment
      renderer.setScissorTest(false)
      renderer.clear()
      renderer.setScissorTest(hidden > 0)
      const paint = () => renderer.render(world, camera)
      if (picture) picture.draw(renderer, paint)
      else paint()
      renderer.clearDepth()
      renderer.render(close, closeCamera)
    },
    cost() {
      const gl = renderer.getContext()
      const draw = () => { flight.frame(0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)) }
      draw() // The first frame also builds the shaders, so only the second one counts
      const start = performance.now()
      draw()
      return performance.now() - start
    },
    dispose() { picture?.dispose(); renderer.dispose() },
  }
  flight.resize()

  // Shaders and pictures take about a second to get ready on a laptop. In pieces, the page keeps working meanwhile.
  for (const texture of Object.values(textures)) {
    renderer.initTexture(texture)
    await new Promise((done) => { setTimeout(done) })
  }
  await (picture ? picture.compile(renderer, world, camera) : renderer.compileAsync(world, camera))
  await renderer.compileAsync(close, closeCamera)
  return flight
}
