import * as THREE from 'three'
import { atmosphere } from './atmosphere.glsl'

/* Three nested maps centred on English Bay: 48, 300 and 1400 km across. */
export const MAP_HALF = [24, 150, 700] as const

const maps = /* glsl */ `
uniform sampler2D uColor0, uColor1, uColor2, uHeight0, uHeight1, uHeight2, uClouds;
vec2 mapUv(vec2 p, float halfSize) { return vec2(p.x, p.y) / (2.0 * halfSize) + 0.5; }
vec2 mapWeights(vec2 p) {
  float d = max(abs(p.x), abs(p.y));
  return vec2(1.0 - smoothstep(17.0, 23.0, d), 1.0 - smoothstep(105.0, 146.0, d));
}
`

/* A fan of triangles in front of the camera. Ring spacing grows with distance,
   so detail stays even on screen from 50 metres to 900 km. */
export function fanGeometry(rings: number, spokes: number) {
  const geometry = new THREE.BufferGeometry()
  const grid = new Float32Array(rings * spokes * 3)
  for (let i = 0; i < rings; i += 1) for (let j = 0; j < spokes; j += 1) {
    const k = (i * spokes + j) * 3
    grid[k] = i / (rings - 1)
    grid[k + 1] = (j / (spokes - 1)) * 2 - 1
  }
  const index = new Uint32Array((rings - 1) * (spokes - 1) * 6)
  let n = 0
  for (let i = 0; i < rings - 1; i += 1) for (let j = 0; j < spokes - 1; j += 1) {
    const a = i * spokes + j
    index.set([a, a + spokes, a + 1, a + 1, a + spokes, a + spokes + 1], n)
    n += 6
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(grid, 3))
  geometry.setIndex(new THREE.BufferAttribute(index, 1))
  return geometry
}

const fan = /* glsl */ `
uniform vec2 uCentre;
uniform float uHeading, uSpread, uNearRing, uFarRing;
vec2 fanPoint(vec3 grid, out float distanceKm) {
  distanceKm = uNearRing * pow(uFarRing / uNearRing, grid.x);
  float a = uHeading + grid.y * uSpread;
  return vec2(sin(a), cos(a)) * distanceKm;
}
vec3 onSphere(vec2 offset, float d, float h) {
  float a = d / R_EARTH;
  vec2 dir = offset / max(d, 1e-6);
  return vec3(dir.x * sin(a) * (R_EARTH + h), cos(a) * (R_EARTH + h) - R_EARTH, -dir.y * sin(a) * (R_EARTH + h));
}
`

export type Uniforms = Record<string, THREE.IUniform>

/* With `markWater`, alpha is low on water. Only the picture that copies the world to the screen reads it. */
export function terrainMaterial(uniforms: Uniforms, markWater: boolean) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      ${atmosphere}${maps}${fan}
      uniform float uEye;
      varying vec2 vMap;
      varying vec3 vPos, vRay, vMie, vTrans;
      float heightAt(vec2 p) {
        vec2 w = mapWeights(p);
        float h = texture2D(uHeight2, mapUv(p, 700.0)).r;
        h = mix(h, texture2D(uHeight1, mapUv(p, 150.0)).r, w.y);
        h = mix(h, texture2D(uHeight0, mapUv(p, 24.0)).r, w.x);
        h = max(0.0, h - 0.035);
        return 6.2 * h * h;
      }
      void main() {
        float d;
        vec2 offset = fanPoint(position, d);
        vMap = offset + uCentre;
        vPos = onSphere(offset, d, heightAt(vMap));
        vec3 eye = vec3(0.0, uEye, 0.0);
        vec3 ray = vPos - eye;
        float len = length(ray);
        scatter(eye, ray / len, len, 9, vRay, vMie, vTrans);
        gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${atmosphere}${maps}
      uniform float uEye, uTime, uDusk;
      uniform sampler2D uWaves;
      varying vec2 vMap;
      varying vec3 vPos, vRay, vMie, vTrans;
      float cloudShadow(vec2 p) {
        vec2 q = p - uSun.xz * vec2(1.0, -1.0) / uSun.y * -2.0;
        float big = texture2D(uClouds, q / 170.0).r;
        float c = texture2D(uClouds, q / 34.0 + 0.3).r;
        return smoothstep(0.50, 0.66, c * 0.62 + big * 0.42);
      }
      void main() {
        vec2 w = mapWeights(vMap);
        vec4 s = mix(mix(texture2D(uColor2, mapUv(vMap, 700.0)), texture2D(uColor1, mapUv(vMap, 150.0)), w.y), texture2D(uColor0, mapUv(vMap, 24.0)), w.x);
        vec3 colour = pow(s.rgb, vec3(2.2));
        // Alpha carries the coastline: 1 on land, 0.5 on water
        float water = 1.0 - smoothstep(0.68, 0.82, s.a);
        vec3 view = normalize(vPos - vec3(0.0, uEye, 0.0));
        vec3 up = normalize(vPos + vec3(0.0, R_EARTH, 0.0));
        float dist = length(vPos - vec3(0.0, uEye, 0.0));

        // Sea surface: wind waves up close, a wide glitter path from altitude
        float near = exp(-dist / 3.5);
        float swell = 0.5;
        vec2 slope = vec2(0.0);
        // From 8 km up the waves are smaller than a pixel, so don't work them out
        if (uEye < 8.0) {
          swell = texture2D(uWaves, vMap * 2.3 + uTime * 0.004).r;
          float e = 0.004;
          vec2 q1 = vMap * 9.0 + vec2(uTime * 0.016, uTime * 0.009);
          vec2 q2 = vMap.yx * 31.0 - vec2(uTime * 0.03, uTime * 0.021);
          float a0 = texture2D(uWaves, q1).r, b0 = texture2D(uWaves, q2).r;
          slope = vec2(texture2D(uWaves, q1 + vec2(e, 0.0)).r - a0, texture2D(uWaves, q1 + vec2(0.0, e)).r - a0) * 2.4
                + vec2(texture2D(uWaves, q2 + vec2(e, 0.0)).r - b0, texture2D(uWaves, q2 + vec2(0.0, e)).r - b0) * 1.5;
        }
        vec3 n = normalize(up + vec3(slope.x, 0.0, slope.y) * 0.85 * near + vec3(swell - 0.5, 0.0, 0.0) * 0.02);
        float chop = near;
        float fresnel = 0.02 + 0.98 * pow(1.0 - max(0.0, dot(n, -view)), 5.0);
        vec3 mirrored = reflect(view, n);
        float ruffle = texture2D(uClouds, vMap / 21.0 + 0.6).r * 0.7 + texture2D(uClouds, vMap / 4.7).r * 0.5;
        float glint = pow(max(0.0, dot(normalize(uSun - view), n)), mix(150.0, 260.0, chop)) * mix(smoothstep(0.25, 0.95, ruffle) * 1.2, 1.0, chop);
        vec3 sunLight = sunlightAt(vPos);
        float facing = pow(max(0.0, dot(normalize(mirrored.xz), normalize(uSun.xz))), 9.0);
        vec3 low = mix(vec3(0.46, 0.56, 0.66), mix(vec3(0.52, 0.42, 0.56), vec3(1.30, 0.70, 0.34), facing), uDusk);
        vec3 high = mix(vec3(0.10, 0.22, 0.46), vec3(0.16, 0.17, 0.44), uDusk);
        vec3 sky = mix(low, high, clamp(mirrored.y * 1.7, 0.0, 1.0)) * 0.62;
        colour = mix(colour, colour * 0.62 + sky * min(fresnel, 0.72) + sunLight * vec3(1.0, 0.86, 0.66) * glint * 1.1, water);

        colour *= 1.0 - 0.45 * cloudShadow(vMap) * smoothstep(0.0, 1.5, uEye);
        colour *= mix(vec3(1.0), sunLight * 1.25, 0.55);
        // At dusk, land in front of the sun shows its dark side. With the sun behind you it turns gold.
        float toSun = smoothstep(-0.4, 0.7, dot(normalize(view.xz), normalize(uSun.xz)));
        colour *= mix(vec3(1.0), mix(vec3(1.10, 0.84, 0.74), vec3(0.50, 0.40, 0.44), toSun), uDusk * (1.0 - water));
        float mu = dot(view, uSun);
        // Slightly clearer than real air, so the ground keeps its colour from 30 km up
        colour = mix(colour, colour * vec3(1.22, 1.0, 0.74), 1.0 - water);
        gl_FragColor = vec4(toScreen(colour * mix(vTrans, vec3(1.0), 0.18) + phased(vRay, vMie, mu) * vec3(0.66, 0.62, 0.58)), ${markWater ? '1.0 - water' : '1.0'});
      }`,
  })
}

export function skyMaterial(uniforms: Uniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
      ${atmosphere}
      uniform float uEye, uHeading, uSpread;
      varying vec3 vDir, vRay, vMie;
      void main() {
        // position.x runs from just below the horizon to the zenith, densest at the horizon
        float dip = acos(R_EARTH / (R_EARTH + max(uEye, 0.02)));
        float e = -dip - 0.05 + pow(position.x, 2.2) * 1.75;
        float a = uHeading + position.y * 1.9;
        vDir = vec3(sin(a) * cos(e), sin(e), -cos(a) * cos(e));
        vec3 eye = vec3(0.0, uEye, 0.0);
        float b = dot(eye + vec3(0.0, R_EARTH, 0.0), vDir);
        float c = dot(eye + vec3(0.0, R_EARTH, 0.0), eye + vec3(0.0, R_EARTH, 0.0)) - (R_EARTH + 90.0) * (R_EARTH + 90.0);
        vec3 t;
        scatter(eye, vDir, -b + sqrt(max(0.0, b * b - c)), 30, vRay, vMie, t);
        gl_Position = projectionMatrix * viewMatrix * vec4(eye + vDir * 60.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      uniform float uEye, uDusk;
      varying vec3 vDir, vRay, vMie;
      void main() {
        vec3 dir = normalize(vDir);
        float mu = dot(dir, uSun);
        // Glare around the sun comes from air and dust, so there is almost none at 30 km
        float haze = exp(-uEye / 7.0);
        vec3 c = phased(vRay, vMie, mu);
        c += vec3(1.0, 0.94, 0.84) * (smoothstep(0.99985, 0.99993, mu) * 12.0 + pow(max(mu, 0.0), 900.0) * 0.9 * haze + pow(max(mu, 0.0), 60.0) * 0.05 * haze);
        // Light that bounces more than once isn't worked out here. At dusk that leaves the horizon green, so correct it.
        c *= mix(vec3(1.0), mix(vec3(1.16, 0.88, 0.98), vec3(1.12, 0.80, 0.98), smoothstep(0.2, -0.8, mu)), uDusk * exp(-uEye / 4.0));
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(toScreen(c) + grain / 255.0, 1.0);
      }`,
  })
}

export function cloudMaterial(uniforms: Uniforms, altitude: number, floor: number, scale: number, opacity: number) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uAltitude: { value: altitude }, uFloor: { value: floor }, uScale: { value: scale }, uOpacity: { value: opacity } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${atmosphere}${fan}
      uniform float uEye, uAltitude;
      varying vec2 vMap;
      varying vec3 vPos, vRay, vMie, vTrans;
      varying float vDist;
      void main() {
        float d;
        vec2 offset = fanPoint(position, d);
        vMap = offset + uCentre;
        vPos = onSphere(offset, d, uAltitude);
        vec3 eye = vec3(0.0, uEye, 0.0);
        vec3 ray = vPos - eye;
        vDist = length(ray);
        scatter(eye, ray / vDist, vDist, 8, vRay, vMie, vTrans);
        gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      uniform sampler2D uClouds;
      uniform float uEye, uAltitude, uFloor, uScale, uOpacity, uTime, uDusk;
      varying vec2 vMap;
      varying vec3 vPos, vRay, vMie, vTrans;
      varying float vDist;
      float field(vec2 p) {
        float big = texture2D(uClouds, p / 170.0).r;
        float mid = texture2D(uClouds, p / uScale + 0.3).r;
        float fine = texture2D(uClouds, p / (uScale * 0.19) + 0.7).r;
        return mid * 0.62 + big * 0.42 + (fine - 0.5) * 0.14 * exp(-vDist / 90.0);
      }
      void main() {
        vec2 p = vMap + vec2(uTime * 0.004, 0.0);
        float c = field(p);
        float body = smoothstep(uFloor, uFloor + 0.13, c);
        if (body < 0.004) discard; // Mostly clear sky, so stop here
        float toSun = field(p + vec2(uSun.x, -uSun.z) * uScale * 0.035);
        float lit = clamp(0.72 + (c - toSun) * 4.2, 0.18, 1.25);
        vec3 view = normalize(vPos - vec3(0.0, uEye, 0.0));
        // Pink clouds, and orange ones around the sun
        vec3 glow = mix(vec3(0.86, 0.46, 0.46), vec3(1.30, 0.68, 0.30), pow(max(0.0, dot(view, uSun)), 4.0));
        vec3 dark = mix(vec3(0.42, 0.50, 0.66), vec3(0.30, 0.27, 0.46), uDusk);
        vec3 colour = mix(dark, mix(vec3(1.35, 1.24, 1.10), glow, uDusk), lit) * 0.92;
        float nearFade = smoothstep(0.15, 1.6, vDist);
        float through = smoothstep(0.02, 0.22, abs(uEye - uAltitude));
        colour = colour * vTrans + phased(vRay, vMie, dot(view, uSun));
        gl_FragColor = vec4(toScreen(colour), body * uOpacity * nearFade * through * mix(1.0, exp(-vDist / 320.0), step(5.0, uAltitude)));
      }`,
  })
}

/* What you see from inside a cloud. It covers the whole view and thins out into wisps at the top and bottom. */
export function mistMaterial(uniforms: Uniforms, thick: number) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uThick: { value: thick } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uHeading, uPitch;
      varying vec2 vLook;
      void main() {
        // Fixed to the world and not the screen, so it stays put when you look around
        vLook = position.xy / vec2(projectionMatrix[0][0], projectionMatrix[1][1]) + vec2(uHeading, uPitch);
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uClouds;
      uniform float uMist, uEye, uTime, uThick;
      varying vec2 vLook;
      void main() {
        // Near cloud rushes up past you faster than far cloud
        float far = texture2D(uClouds, vLook * 0.42 + vec2(uTime * 0.004, uEye * 0.7)).r;
        float near = texture2D(uClouds, vLook * 0.19 + vec2(0.3 - uTime * 0.007, uEye * 1.1)).r;
        float body = far * 0.5 + near * 0.62;
        float edge = 1.05 - uMist * 1.15;
        vec3 colour = mix(vec3(0.70, 0.77, 0.86), vec3(0.98, 0.97, 0.95), clamp(0.35 + vLook.y * 0.45 + (body - 0.5) * 1.1, 0.0, 1.0));
        gl_FragColor = vec4(colour, smoothstep(edge, edge + 0.42, body) * uThick);
      }`,
  })
}

/* Downtown Vancouver, 3.7 km east of the splashdown point. Buildings are generic boxes. */
export function towers(uniforms: Uniforms) {
  const count = 300
  const box = new THREE.BoxGeometry(1, 1, 1)
  box.translate(0, 0.5, 0)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  geometry.setAttribute('position', box.getAttribute('position'))
  geometry.setAttribute('normal', box.getAttribute('normal'))
  const spot = new Float32Array(count * 4)
  let seed = 7
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < count; i += 1) {
    const u = (random() + random() - 1) * 1.15
    const v = (random() + random() - 1) * 0.55
    const turn = -0.78
    spot[i * 4] = 3.62 + u * Math.cos(turn) - v * Math.sin(turn)
    spot[i * 4 + 1] = -1.02 + u * Math.sin(turn) + v * Math.cos(turn)
    spot[i * 4 + 2] = 0.03 + Math.pow(random(), 1.8) * 0.17 * Math.exp(-(u * u) / 0.5)
    spot[i * 4 + 3] = 0.018 + random() * 0.022
  }
  geometry.setAttribute('spot', new THREE.InstancedBufferAttribute(spot, 4))
  geometry.instanceCount = count
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      ${atmosphere}
      attribute vec4 spot;
      uniform float uEye;
      uniform vec2 uCentre;
      varying vec3 vRay, vMie, vTrans, vNormalW, vView, vSunny;
      varying vec2 vWall;
      varying float vShade;
      void main() {
        float c = cos(0.78), s = sin(0.78);
        vec3 p = vec3(position.x * spot.w, position.y * spot.z, position.z * spot.w);
        p.xz = mat2(c, s, -s, c) * p.xz;
        vNormalW = normal; vNormalW.xz = mat2(c, s, -s, c) * normal.xz;
        p += vec3(spot.x - uCentre.x, 0.012, -(spot.y - uCentre.y));
        vWall = vec2((position.x + position.z) * spot.w, position.y * spot.z) * 1000.0;
        vShade = fract(spot.x * 91.7 + spot.y * 37.3);
        vec3 eye = vec3(0.0, uEye, 0.0);
        vec3 ray = p - eye; float len = length(ray); vView = ray / len;
        scatter(eye, vView, len, 6, vRay, vMie, vTrans);
        // White in the afternoon, then the same gold as the rest of the view
        vSunny = sunlightAt(p) / vec3(0.87, 0.73, 0.54);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      uniform float uDusk;
      varying vec3 vRay, vMie, vTrans, vNormalW, vView, vSunny;
      varying vec2 vWall;
      varying float vShade;
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 walls = mix(vec3(0.13, 0.19, 0.23), vec3(0.38, 0.35, 0.31), vShade); // From glass to concrete
        float floors = smoothstep(0.35, 0.5, abs(fract(vWall.y / 8.0) - 0.5));
        // At dusk the walls facing the sun get the same orange light as the box, and the others go violet
        vec3 sunny = mix(vSunny * 1.15, vec3(2.7, 0.88, 0.24), uDusk);
        vec3 shade = mix(vec3(0.30, 0.32, 0.35), vec3(0.22, 0.15, 0.23), uDusk);
        vec3 colour = walls * (shade + sunny * max(0.0, dot(n, uSun))) * (1.0 - 0.25 * floors);
        colour += vSunny * vec3(1.0, 0.86, 0.62) * pow(max(0.0, dot(reflect(vView, n), uSun)), 18.0) * 1.4;
        gl_FragColor = vec4(toScreen(colour * vTrans + phased(vRay, vMie, dot(vView, uSun))), 1.0);
      }`,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  return mesh
}
