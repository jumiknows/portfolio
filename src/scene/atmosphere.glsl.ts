/* Single-scattering atmosphere. Distances in km, Earth's centre at (0, -R, 0).
   Rayleigh, Mie and ozone, with Chapman's approximation for the light path to the sun. */
export const atmosphere = /* glsl */ `
#define R_EARTH 6371.0
const vec3 BETA_R = vec3(5.8e-3, 13.5e-3, 33.1e-3);
const vec3 BETA_O = vec3(0.65e-3, 1.88e-3, 0.085e-3);
const float BETA_M = 3.2e-3;
const float H_R = 8.0;
const float H_M = 1.2;
uniform vec3 uSun;
uniform float uExposure;

float altitudeOf(vec3 p) { return length(p + vec3(0.0, R_EARTH, 0.0)) - R_EARTH; }

float chapman(float x, float c) {
  float q = sqrt(1.5707963 * x);
  float m = max(c, 0.0);
  return q / ((q - 1.0) * m + 1.0) * exp(min(0.0, c) * -18.0);
}

vec3 densityAt(float h) {
  return vec3(exp(-h / H_R), exp(-h / H_M), max(0.0, 1.0 - abs(h - 25.0) / 15.0));
}

vec3 sunlightAt(vec3 p) {
  vec3 up = normalize(p + vec3(0.0, R_EARTH, 0.0));
  float h = max(0.0, altitudeOf(p));
  float c = dot(up, uSun);
  float dr = H_R * exp(-h / H_R) * min(chapman((R_EARTH + h) / H_R, c), 400.0);
  float dm = H_M * exp(-h / H_M) * min(chapman((R_EARTH + h) / H_M, c), 400.0);
  float d0 = 15.0 * clamp((40.0 - h) / 30.0, 0.0, 1.0) / max(c, 0.12);
  return exp(-(BETA_R * dr + BETA_M * 1.1 * dm + BETA_O * d0));
}

void scatter(vec3 ro, vec3 rd, float tMax, int steps, out vec3 rayleigh, out vec3 mie, out vec3 transmittance) {
  rayleigh = vec3(0.0);
  mie = vec3(0.0);
  vec3 depth = vec3(0.0);
  float previous = 0.0;
  for (int i = 0; i < steps; i++) {
    float f = (float(i) + 1.0) / float(steps);
    float t = tMax * f * f;
    float dt = t - previous;
    vec3 p = ro + rd * (previous + dt * 0.5);
    previous = t;
    vec3 d = densityAt(max(0.0, altitudeOf(p))) * dt;
    vec3 T = exp(-(BETA_R * (depth.x + d.x * 0.5) + BETA_M * 1.1 * (depth.y + d.y * 0.5) + BETA_O * (depth.z + d.z * 0.5)));
    depth += d;
    vec3 light = T * (sunlightAt(p) + vec3(0.035, 0.05, 0.075));
    rayleigh += light * d.x;
    mie += light * d.y;
  }
  rayleigh *= BETA_R;
  mie *= BETA_M;
  transmittance = exp(-(BETA_R * depth.x + BETA_M * 1.1 * depth.y + BETA_O * depth.z));
}

vec3 phased(vec3 rayleigh, vec3 mie, float mu) {
  float pr = 0.0596831 * (1.0 + mu * mu);
  float g = 0.76;
  float pm = 0.1193662 * ((1.0 - g * g) * (1.0 + mu * mu)) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
  return 9.0 * (rayleigh * (pr + 0.012) + mie * (min(pm, 2.5) + 0.02));
}

vec3 toScreen(vec3 c) {
  c *= uExposure;
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`
