import * as THREE from 'three'

/* The Balloon4 payload, modelled from the photos: foam box, yellow tape, wiring in the
   open side, orange and red parachute. Units are metres. Stitch is a passenger. */

const ORANGE = new THREE.Color('#ff9a1a')
const RED = new THREE.Color('#c81f2b')

function foamTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  context.fillStyle = '#808080'
  context.fillRect(0, 0, size, size)
  for (let i = 0; i < 2600; i += 1) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 2 + Math.random() * 3
    const shade = 108 + Math.random() * 60
    context.fillStyle = `rgb(${shade},${shade},${shade})`
    context.beginPath()
    context.arc(x, y, r, 0, 7)
    context.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

function box() {
  const group = new THREE.Group()
  const foam = new THREE.MeshStandardMaterial({ color: '#f1efe9', roughness: 0.92, bumpMap: foamTexture(), bumpScale: 1.1 })
  const inside = new THREE.MeshStandardMaterial({ color: '#2a2d33', roughness: 1 })
  const tape = new THREE.MeshStandardMaterial({ color: '#c9971c', roughness: 0.42 })
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  // Frame around an open front, like the real one
  add(0.62, 0.15, 0.56, 0, 0.325, 0, foam)
  add(0.62, 0.15, 0.56, 0, -0.325, 0, foam)
  add(0.14, 0.5, 0.56, -0.24, 0, 0, foam)
  add(0.14, 0.5, 0.56, 0.24, 0, 0, foam)
  add(0.34, 0.5, 0.1, 0, 0, -0.23, foam)
  add(0.34, 0.5, 0.01, 0, 0, -0.17, inside)
  for (const x of [-0.235, 0.235]) for (const y of [-0.265, 0.265]) {
    add(0.17, 0.05, 0.012, x, y, 0.283, tape)
    add(0.012, 0.05, 0.4, Math.sign(x) * 0.314, y, 0.08, tape)
  }
  // Flight computer and its wiring
  add(0.24, 0.3, 0.02, 0, -0.02, -0.1, new THREE.MeshStandardMaterial({ color: '#14513a', roughness: 0.6 }))
  const led = add(0.016, 0.016, 0.01, 0.08, 0.09, -0.085, new THREE.MeshBasicMaterial({ color: '#7dff9a' }))
  led.castShadow = false
  const wires = ['#101114', '#101114', '#1b1c20', '#1f5fd0', '#c62a2a', '#101114', '#e0a21a', '#101114']
  wires.forEach((color, i) => {
    const s = i * 1.7
    const points = Array.from({ length: 7 }, (_, k) => new THREE.Vector3(
      Math.sin(s * 2.3 + k * 0.9) * (0.05 + 0.08 * Math.abs(Math.sin(s + k))), 0.24 - k * 0.078 + Math.sin(s * 3 + k * 2) * 0.03, 0.06 + Math.cos(s * 1.3 + k * 0.8) * 0.09))
    const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, 0.0085, 6), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }))
    wire.castShadow = true
    group.add(wire)
  })
  return { group, led }
}

const LINE_TOP = 1.05

function lines(from: THREE.Vector3[], to: THREE.Vector3, color = '#e8ecf2') {
  const points: THREE.Vector3[] = []
  for (const p of from) points.push(p, to)
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 }))
}

const GORES = 12

// Light comes through the cloth in the cloth's own colour, so the red stays red
const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.62, emissive: '#ffffff' })
cloth.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;')
}

function canopy() {
  const group = new THREE.Group()
  const across = GORES * 10
  const down = 26
  const positions: number[] = []
  const colors: number[] = []
  const index: number[] = []
  const color = new THREE.Color()
  for (let i = 0; i <= down; i += 1) for (let j = 0; j <= across; j += 1) {
    const v = i / down
    const a = (j / across) * Math.PI * 2
    const gore = Math.abs(Math.sin((a * GORES) / 2))
    const polar = 0.05 + v * 1.42
    const puff = 1 + 0.07 * gore * Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.75)
    const r = Math.sin(polar) * 1.42 * puff
    const scallop = v > 0.92 ? (1 - gore) * (v - 0.92) * 1.3 : 0
    positions.push(Math.cos(a) * r, Math.cos(polar) * 1.02 * puff - scallop, Math.sin(a) * r)
    color.copy(v > 0.66 ? RED : ORANGE)
    const seam = 1 - 0.22 * Math.pow(1 - gore, 8)
    colors.push(color.r * seam, color.g * seam, color.b * seam)
  }
  for (let i = 0; i < down; i += 1) for (let j = 0; j < across; j += 1) {
    const a = i * (across + 1) + j
    index.push(a, a + across + 1, a + 1, a + 1, a + across + 1, a + across + 2)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  group.add(new THREE.Mesh(geometry, cloth))
  const hem = Array.from({ length: GORES }, (_, k) => {
    const a = (k / GORES) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a) * 1.4, 0.02, Math.sin(a) * 1.4)
  })
  group.add(lines(hem, new THREE.Vector3(0, -2.15, 0)))
  return group
}

function packedChute() {
  const geometry = new THREE.CylinderGeometry(0.05, 0.2, 0.95, 48, 24, true)
  const position = geometry.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < position.count; i += 1) {
    const y = position.getY(i)
    const a = Math.atan2(position.getZ(i), position.getX(i))
    const t = 0.5 - y / 0.95
    const fold = 1 + 0.32 * Math.sin(a * 6 + t * 3) * t + 0.1 * Math.sin(a * 13 - t * 5) * t
    const belly = Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62)
    position.setX(i, position.getX(i) * fold * (0.35 + belly))
    position.setZ(i, position.getZ(i) * fold * (0.35 + belly))
    const c = t > 0.74 ? RED : ORANGE
    colors.push(c.r, c.g, c.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.65, emissive: '#ff7a10', emissiveIntensity: 0.08 }))
}

function latex(sun: THREE.Vector3) {
  const geometry = new THREE.SphereGeometry(1, 96, 72)
  const position = geometry.getAttribute('position')
  for (let i = 0; i < position.count; i += 1) {
    const y = position.getY(i)
    if (y < 0) {
      const pinch = 1 - 0.16 * Math.pow(-y, 1.5)
      position.setXYZ(i, position.getX(i) * pinch, y * 1.22, position.getZ(i) * pinch)
    }
  }
  geometry.computeVertexNormals()
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSun: { value: sun } },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW, vView; varying float vY;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal); vView = normalize(w.xyz - cameraPosition); vY = position.y;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; varying vec3 vNormalW, vView; varying float vY;
      void main() {
        vec3 n = normalize(vNormalW);
        float rim = 1.0 - abs(dot(n, vView));
        float lit = max(0.0, dot(n, uSun));
        float back = pow(max(0.0, dot(vView, uSun)), 3.0);
        vec3 c = mix(vec3(0.74, 0.80, 0.88), vec3(1.0, 0.985, 0.955), smoothstep(-0.35, 0.75, dot(n, uSun)));
        c += vec3(0.10, 0.085, 0.06) * back;
        c = mix(c, vec3(0.56, 0.72, 0.94), 0.34 * (1.0 - lit) * smoothstep(0.0, -0.95, n.y));
        c *= 1.0 - 0.10 * pow(1.0 - rim, 3.0);
        float spec = pow(max(0.0, dot(reflect(vView, n), uSun)), 90.0) + 0.25 * pow(max(0.0, dot(reflect(vView, n), uSun)), 14.0);
        float alpha = 0.60 + 0.36 * pow(rim, 1.6) + 0.12 * lit;
        alpha = mix(alpha, 0.97, smoothstep(-0.85, -1.2, vY));
        gl_FragColor = vec4(pow(c + spec * 0.6, vec3(0.95)), min(alpha + spec, 1.0));
      }`,
  })
  const group = new THREE.Group()
  group.add(new THREE.Mesh(geometry, material))
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 24), new THREE.MeshStandardMaterial({ color: '#dfe6ef', roughness: 0.6 }))
  neck.position.y = -1.27
  group.add(neck)
  return group
}

export interface Rig {
  root: THREE.Group
  update(dt: number, time: number, fall: number): void
  pop(): void
  reset(): void
  /* Skips to the end of whatever is still swinging or opening */
  settle(): void
  push(force: number): void
  popped: boolean
  stitchAwake(on: boolean): void
  /* Stitch is a flat photo, so he turns to whoever is looking. Radians. */
  face(turn: number, tilt: number): void
  /* How wide the balloon is, compared with its width at 30 km */
  swell(width: number): void
  /* Lifts the folded parachute out of the way when the camera looks down past it. Metres. */
  aside(up: number): void
  /* 0 in daylight, 1 at sunset. Low sun shines through the cloth. */
  glow(dusk: number): void
  stitch: THREE.Mesh
  balloon: THREE.Object3D
}

export function createRig(sun: THREE.Vector3, textures: { awake: THREE.Texture; asleep: THREE.Texture }): Rig {
  const root = new THREE.Group()
  const swing = new THREE.Group()
  root.add(swing)
  const { group: payload, led } = box()
  payload.rotation.y = -0.42
  swing.add(payload)

  const corners = [[-0.28, -0.25], [0.28, -0.25], [0.28, 0.25], [-0.28, 0.25]].map(([x, z]) => new THREE.Vector3(x, 0.4, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.42))
  const ring = new THREE.Vector3(0, LINE_TOP + 0.35, 0)
  swing.add(lines(corners, ring))

  const makeStitch = (map: THREE.Texture, height: number) => {
    const image = map.image as { width: number; height: number }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry((height * image.width) / image.height, height), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, depthWrite: false, depthTest: false }))
    mesh.renderOrder = 5
    return mesh
  }
  const awake = makeStitch(textures.awake, 0.62)
  awake.position.set(0.04, 0.67, 0.2)
  const asleep = makeStitch(textures.asleep, 0.46)
  asleep.position.set(0, 0.585, 0.22)
  asleep.visible = false

  const stowed = packedChute()
  stowed.position.y = 1.98
  const open = canopy()
  open.position.y = LINE_TOP + 0.35 + 2.15
  open.visible = false
  swing.add(stowed, open)

  // The neck stays put while the balloon above it grows
  const neck = 2.37
  let size = 1.5
  const balloon = latex(sun)
  swing.add(balloon)
  const tether = lines([new THREE.Vector3(0, ring.y, 0)], new THREE.Vector3(0, neck, 0))
  swing.add(tether)

  // Latex shreds
  const shreds = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.26), new THREE.MeshStandardMaterial({ color: '#e9eef6', side: THREE.DoubleSide, roughness: 0.5 }), 54)
  shreds.frustumCulled = false
  shreds.visible = false
  swing.add(shreds)
  const pieces = Array.from({ length: 54 }, () => {
    const d = new THREE.Vector3().randomDirection()
    return { from: d.clone(), speed: d.multiplyScalar(1.5 + Math.random() * 4.5), spin: new THREE.Vector3().randomDirection().multiplyScalar(7), scale: 0.5 + Math.random() * 1.7 }
  })
  const dummy = new THREE.Object3D()

  // The cat's own spot, so he can turn without leaving the middle of the box
  const seat = new THREE.Group()
  swing.add(seat)
  seat.add(awake, asleep)

  let angle = 0.05
  let speed = 0
  let sinceOpen = 99
  let force = 0

  const rig: Rig = {
    root, popped: false, stitch: awake, balloon,
    stitchAwake(on) { awake.visible = on; asleep.visible = !on },
    face(turn, tilt) {
      seat.rotation.y = turn
      awake.rotation.x = asleep.rotation.x = tilt * 0.55
      // From above he moves back a little, away from the camera, so he stays on the box
      const back = Math.max(0, -tilt - 0.5) * 0.3
      seat.position.set(-back * Math.sin(turn), 0, -back * Math.cos(turn))
    },
    glow(dusk) {
      cloth.emissiveIntensity = 0.12 + 0.55 * dusk
      for (const cat of [awake, asleep]) (cat.material as THREE.MeshBasicMaterial).color.setRGB(1, 1 - 0.14 * dusk, 1 - 0.32 * dusk)
    },
    swell(width) { if (!rig.popped) size = 1.5 * width },
    aside(up) { stowed.position.y = 1.98 + up },
    push(value) { force += value },
    settle() {
      if (rig.popped) sinceOpen = 99
      angle = 0.05
      speed = force = 0
    },
    pop() {
      if (rig.popped) return
      rig.popped = true
      sinceOpen = 0
    },
    reset() {
      if (!rig.popped) return
      rig.popped = false
      sinceOpen = 99
      open.visible = false
      shreds.visible = false
      stowed.visible = balloon.visible = tether.visible = true
      swing.position.y = 0
    },
    update(dt, time, fall) {
      const wind = Math.sin(time * 0.43) * 0.32 + Math.sin(time * 0.91 + 1) * 0.18
      speed += (-5.2 * Math.sin(angle) - 0.55 * speed + wind * 0.35 + force + fall * Math.sin(time * 7) * 0.5) * dt
      force *= Math.pow(0.02, dt)
      angle = THREE.MathUtils.clamp(angle + speed * dt, -0.7, 0.7)
      swing.rotation.z = angle * 0.55
      payload.rotation.y = -0.42 + Math.sin(time * 0.31) * 0.16 + angle * 0.3
      led.visible = time % 1.2 < 0.6
      const breathe = 1 + Math.sin(time * 1.9) * 0.008
      awake.scale.set(1, breathe, 1)
      awake.rotation.z = -angle * 0.35
      asleep.scale.set(1, breathe, 1)

      balloon.position.y = neck + 1.3 * size
      if (!rig.popped) {
        balloon.scale.setScalar(size * (1 + Math.sin(time * 0.7) * 0.008))
        balloon.rotation.z = -angle * 0.3
        return
      }
      sinceOpen += dt
      const t = sinceOpen
      balloon.visible = t < 0.07
      balloon.scale.setScalar(size + t * 4)
      tether.visible = t < 0.07
      shreds.visible = t > 0.05 && t < 2.6
      if (shreds.visible) {
        pieces.forEach((piece, i) => {
          const s = t - 0.05
          const drag = (1 - Math.exp(-s * 2.2)) / 2.2
          dummy.position.copy(piece.from).multiplyScalar(size).addScaledVector(piece.speed, drag)
          dummy.position.y += balloon.position.y + s * 2.4
          dummy.rotation.set(piece.spin.x * s, piece.spin.y * s, piece.spin.z * s)
          dummy.scale.setScalar(piece.scale * Math.max(0, 1 - s / 2.5))
          dummy.updateMatrix()
          shreds.setMatrixAt(i, dummy.matrix)
        })
        shreds.instanceMatrix.needsUpdate = true
      }
      stowed.visible = t < 0.55
      stowed.scale.set(1, 1 + Math.min(t, 0.5) * 0.7, 1)
      open.visible = t >= 0.5
      if (open.visible) {
        const s = t - 0.5
        const spread = 1 - Math.exp(-s * 5.5) * Math.cos(s * 9)
        const breath = 1 + Math.sin(time * 2.1) * 0.012
        open.scale.set(Math.max(0.12, spread) * breath, Math.min(1.25, 1.35 - 0.35 * spread), Math.max(0.12, spread) * breath)
        open.position.y = LINE_TOP + 0.35 + 2.15 * open.scale.y
        open.rotation.y = time * 0.05
      }
      // Dropped, then caught
      const drop = t < 0.5 ? -t * t * 3.2 : -0.8 * Math.exp(-(t - 0.5) * 3) * Math.cos((t - 0.5) * 7)
      swing.position.y = t < 5 ? drop : 0
    },
  }
  return rig
}
