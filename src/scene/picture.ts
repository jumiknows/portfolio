import * as THREE from 'three'

/* The browser can smooth every edge on the canvas, but it does that for each of the sky, ground and
   cloud layers, and on a laptop that was a quarter of every frame. Only the payload and its strings need it.
   So on computers the world goes into this plain picture first. It's copied to the screen with the mountain
   ridges softened, and the payload is drawn on top with proper smoothing. */
export function createPicture() {
  const target = new THREE.WebGLRenderTarget(1, 1, { generateMipmaps: false })
  const camera = new THREE.Camera()
  const scene = new THREE.Scene()
  const copy = new THREE.ShaderMaterial({
    uniforms: { uPicture: { value: target.texture } },
    depthTest: false,
    depthWrite: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    // A short version of FXAA, by Timothy Lottes
    fragmentShader: /* glsl */ `
      uniform sampler2D uPicture;
      vec4 pixel(vec2 p) { return textureLod(uPicture, p / vec2(textureSize(uPicture, 0)), 0.0); }
      float bright(vec2 p) { return dot(pixel(p).rgb, vec3(0.299, 0.587, 0.114)); }
      void main() {
        vec2 p = gl_FragCoord.xy;
        vec4 here = pixel(p);
        gl_FragColor = vec4(here.rgb, 1.0);
        // The ground marks water with a low alpha, because softening would smear the waves
        if (here.a < 0.5) return;
        float a = bright(p + vec2(-1.0, 1.0)), b = bright(p + 1.0), c = bright(p - 1.0), d = bright(p + vec2(1.0, -1.0)), m = bright(p);
        float low = min(m, min(min(a, b), min(c, d))), high = max(m, max(max(a, b), max(c, d)));
        if (high - low < 0.08) return;
        // Average along the edge instead of across it
        vec2 along = vec2(c + d - a - b, a + c - b - d);
        along = clamp(along / (min(abs(along.x), abs(along.y)) + 0.01), -6.0, 6.0);
        vec3 near = 0.5 * (pixel(p - along / 6.0).rgb + pixel(p + along / 6.0).rgb);
        vec3 wide = 0.5 * near + 0.25 * (pixel(p - along * 0.5).rgb + pixel(p + along * 0.5).rgb);
        float level = dot(wide, vec3(0.299, 0.587, 0.114));
        gl_FragColor.rgb = level < low || level > high ? near : wide;
      }`,
  })
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), copy)
  screen.frustumCulled = false
  scene.add(screen)

  return {
    /* In real pixels. Nothing left of `from` is drawn. */
    fit(width: number, height: number, from: number) {
      target.setSize(width, height)
      target.scissorTest = from > 0
      target.scissor.set(from, 0, Math.max(1, width - from), height)
    },
    /* A shader built for the screen can't be used for this picture, so building them the usual way would do it twice */
    async compile(renderer: THREE.WebGLRenderer, world: THREE.Scene, view: THREE.Camera) {
      renderer.setRenderTarget(target)
      const ready = renderer.compileAsync(world, view)
      renderer.setRenderTarget(null)
      await Promise.all([ready, renderer.compileAsync(scene, camera)])
    },
    draw(renderer: THREE.WebGLRenderer, paint: () => void) {
      renderer.setRenderTarget(target)
      renderer.clear()
      paint()
      renderer.setRenderTarget(null)
      renderer.render(scene, camera)
    },
    dispose() { target.dispose() },
  }
}
