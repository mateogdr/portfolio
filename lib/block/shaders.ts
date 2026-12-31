export const vertex = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 data;
uniform mat4 view;
uniform vec4 heights;
uniform vec2 turn;
out vec3 P;
out vec3 N;
out vec3 local;
flat out ivec2 id;
out float rise;
vec3 spin(vec3 v) { return vec3(v.x * turn.x - v.y * turn.y, v.x * turn.y + v.y * turn.x, v.z); }
void main() {
  id = ivec2(data.xy + 0.5);
  rise = data.z;
  local = position;
  P = spin(position + vec3(0.0, 0.0, heights[id.x]));
  N = spin(normal);
  gl_Position = view * vec4(P, 1.0);
}`;

/*
 * The light is a photo studio: six soft boxes in a dark blue room. Each reflection is followed to
 * the soft box it hits, so highlights are sharp and slide over the metal as they would in a real one.
 * The plates above and below a layer hide the lights behind them.
 */
export const fragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 P;
in vec3 N;
in vec3 local;
flat in ivec2 id;
in float rise;
uniform vec3 eye;
uniform vec4 heights;
uniform vec2 turn;
out vec4 color;

struct Box { vec3 center; vec3 u; vec3 v; vec2 size; vec3 light; };
const Box boxes[6] = Box[6](
  Box(vec3(-1.5000, 5.5000, 6.5000), vec3(-0.9648, -0.2631, 0.0000), vec3(0.1978, -0.7253, 0.6594), vec2(3.500, 1.100), vec3(9.2434, 9.8883, 10.7481)),
  Box(vec3(-7.0000, -2.5000, 2.6000), vec3(0.3363, -0.9417, 0.0000), vec3(0.3320, 0.1186, 0.9358), vec2(0.800, 4.000), vec3(11.8968, 12.2848, 12.9313)),
  Box(vec3(7.5000, -2.5000, 1.6000), vec3(0.3162, 0.9487, -0.0000), vec3(-0.2217, 0.0739, 0.9723), vec2(0.600, 4.000), vec3(11.1408, 12.2549, 13.9261)),
  Box(vec3(0.6000, -8.0000, 3.4000), vec3(0.9972, 0.0748, -0.0000), vec3(-0.0327, 0.4360, 0.8994), vec2(3.000, 0.500), vec3(10.9817, 11.4698, 12.2019)),
  Box(vec3(-1.5000, -7.0000, -2.2000), vec3(0.9778, -0.2095, 0.0000), vec3(-0.0290, -0.1353, 0.9904), vec2(3.500, 0.600), vec3(4.0016, 4.2290, 4.5473)),
  Box(vec3(0.0000, -1.0000, 8.0000), vec3(1.0000, -0.0000, 0.0000), vec3(0.0000, 0.9923, 0.1240), vec2(1.100, 1.100), vec3(8.8785, 9.2731, 9.8650))
);

float inside(float x, float size, float blur) { return smoothstep(size + blur, size - blur, abs(x)); }

vec3 room(vec3 d) {
  float up = d.z * 0.5 + 0.5;
  return mix(vec3(0.010, 0.014, 0.024), vec3(0.105, 0.135, 0.190), up * up);
}

/** Light that arrives at p from direction d; rough spreads the soft boxes. */
vec3 studio(vec3 p, vec3 d, float rough) {
  vec3 sum = room(d);
  for (int i = 0; i < 6; i++) {
    Box b = boxes[i];
    vec3 n = cross(b.u, b.v);
    float down = dot(d, n);
    float t = dot(b.center - p, n) / down;
    if (t <= 0.0) continue;
    vec3 h = p + d * t - b.center;
    float blur = 0.05 + rough * t * 1.25;
    vec2 at = vec2(dot(h, b.u), dot(h, b.v));
    float share = inside(at.x, b.size.x, blur) * inside(at.y, b.size.y, blur);
    vec2 keep = b.size / max(b.size, vec2(blur));
    sum += b.light * share * keep.x * keep.y;
    // Brushed metal also scatters a little light far from the reflection.
    float away = length(max(abs(at) - b.size, 0.0)) / t;
    sum += b.light * min(rough, 0.3) * 0.95 * b.size.x * b.size.y / (t * t) * exp(-away * 2.6);
  }
  // The neighbouring plates.
  int next = d.z > 0.0 ? id.x + 1 : id.x - 1;
  if (next >= 0 && next < 4) {
    float z = heights[next] + (d.z > 0.0 ? 0.0 : 0.2);
    float t = (z - p.z) / d.z;
    if (t > 0.0) {
      vec2 q = (p + d * t).xy;
      q = vec2(q.x * turn.x + q.y * turn.y, -q.x * turn.y + q.y * turn.x);
      float blur = 0.02 + rough * t;
      float hit = inside(q.x, 1.5, blur) * inside(q.y, 1.5, blur);
      sum = mix(sum, d.z > 0.0 ? vec3(0.030, 0.036, 0.050) : vec3(0.16, 0.19, 0.25), hit);
    }
  }
  return sum;
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 unspin(vec3 a) { return vec3(a.x * turn.x + a.y * turn.y, -a.x * turn.y + a.y * turn.x, a.z); }
vec3 spin(vec3 a) { return vec3(a.x * turn.x - a.y * turn.y, a.x * turn.y + a.y * turn.x, a.z); }

const vec3 METAL = vec3(0.185, 0.200, 0.232);

/** Follows a ray into a solid piece of glass: bent on the way in, mirrored inside, until it finds metal or leaves. */
vec3 glass(vec3 n, vec3 d) {
  bool cell = id.y >= 6;
  bool frosted = id.y == 7;
  vec3 half_ = cell ? vec3(0.236, 0.236, 0.135) : id.x == 0 ? vec3(1.36, 1.36, 0.06) : vec3(1.42, 1.42, 0.17);
  float corner = cell ? 0.05 : 0.30;
  vec3 center = vec3(0.0, 0.0, id.x == 0 ? 0.372 : id.x == 1 ? 0.339 : 0.295);
  if (cell) center.xy = floor((local.xy + 1.35) / 0.54) * 0.54 - 1.08;
  float rough = frosted ? 0.15 : 0.015;
  float f = 0.042 + 0.958 * pow(1.0 - clamp(dot(n, -d), 0.0, 1.0), 5.0);
  vec3 sum = studio(P, reflect(d, n), rough) * f;

  vec3 ray = unspin(refract(d, n, 0.676));
  vec3 at = clamp(local - center, -half_, half_);
  vec3 keep = vec3(1.0 - f);
  for (int i = 0; i < 3; i++) {
    vec3 reach = (sign(ray) * half_ - at) / (ray + vec3(1e-5));
    float t = min(reach.x, min(reach.y, reach.z));
    at += ray * t;
    keep *= exp(-t * (cell ? vec3(0.75, 0.42, 0.28) : vec3(0.32, 0.17, 0.10)));
    vec3 world = spin(at + center) + vec3(0.0, 0.0, heights[id.x]);
    if (reach.z <= t && ray.z < 0.0) {
      // The metal under the glass, lit through it.
      vec3 up = spin(vec3(ray.xy * 1.48, 0.0));
      up.z = sqrt(max(0.05, 1.0 - dot(up.xy, up.xy)));
      // The polished lower edge of the glass bends the light and draws its outline.
      vec2 q = abs(at.xy) - (half_.xy - corner);
      float border = corner - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
      float width = cell ? 0.030 : 0.045;
      float bevel = smoothstep(width, 0.0, border);
      vec2 outward = max(q, 0.0) + step(max(q.yx, 0.0), q) * 1e-3;
      up += spin(vec3(sign(at.xy) * normalize(outward + 1e-5), 0.0)) * bevel * 1.6;
      vec3 metal = studio(world, normalize(up), mix(0.30 + rough, 0.06, bevel)) * mix(METAL, vec3(0.30, 0.34, 0.40), bevel);
      if (id.x == 3) {
        // Spun finish: two soft rays that turn with the light, not with the plate.
        vec2 around = normalize(world.xy + 1e-4);
        float ray_ = pow(abs(dot(around, normalize(vec2(0.18, 1.0)))), 5.0);
        metal *= mix(0.72 + 0.75 * ray_, 1.0, exp(-dot(at.xy, at.xy) * 6.0) + bevel);
      }
      if (id.x == 0) {
        float groove = abs(fract((at.y + 1.125) / 0.25) - 0.5) * 0.25;
        metal *= mix(1.0, 0.12, smoothstep(0.052, 0.044, groove) * smoothstep(1.13, 1.11, abs(at.x)) * step(abs(at.y), 1.1));
      }
      return sum + metal * keep * (cell ? 1.7 : 1.25) + (frosted ? vec3(0.030, 0.038, 0.050) : vec3(0.0));
    }
    vec2 round_ = max(abs(at.xy) - (half_.xy - corner), 0.0);
    vec3 wall = reach.z <= t ? vec3(0.0, 0.0, -1.0) : vec3(-sign(at.xy) * normalize(round_ + vec2(1e-4)), 0.0);
    vec3 out_ = refract(ray, wall, 1.48);
    float leaves = dot(out_, out_) > 0.0 ? 1.0 - pow(1.0 - abs(dot(ray, wall)), 4.0) : 0.0;
    if (leaves > 0.0) sum += studio(world, spin(out_), rough + 0.02) * keep * leaves * (cell ? 0.75 : 0.5);
    keep *= 1.0 - leaves * 0.9;
    ray = reflect(ray, wall);
  }
  // What is left is light lost inside: a faint glow, stronger in the frosted cells.
  return sum + keep * (frosted ? vec3(0.17, 0.205, 0.25) : vec3(0.035, 0.045, 0.062));
}

vec3 develop(vec3 c) {
  c = pow(1.0 - exp(-c * 1.55), vec3(1.0 / 2.2));
  return mix(c, c * c * (3.0 - 2.0 * c), 0.35);
}

void main() {
  vec3 n = normalize(N);
  vec3 v = normalize(eye - P);
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 255.0;

  if (id.y == 4) {
    // The thin lid over the columns: only its reflections, on top of what is drawn behind it.
    if (dot(n, v) < 0.0) n = -n;
    float f = 0.045 + 0.955 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
    vec3 c = studio(P, reflect(-v, n), 0.012) * f;
    c += studio(P, refract(-v, n, 0.676), 0.1) * vec3(0.70, 0.83, 1.0) * (1.0 - abs(n.z)) * 0.10;
    c = develop(c);
    float a = max(0.04, max(c.r, max(c.g, c.b)));
    color = vec4(c + grain * a, a);
    return;
  }
  if (id.y >= 5) { color = vec4(develop(glass(n, -v)) + grain, 1.0); return; }
  if (id.y == 3) { color = vec4(vec3(0.50, 0.66, 1.0) + grain, 1.0); return; }
  if (id.y == 2) {
    // A slot: dark inside, with a lit lower lip.
    vec3 c = mix(vec3(0.16, 0.19, 0.25), vec3(0.004, 0.006, 0.010), smoothstep(0.02, 0.30, rise));
    color = vec4(develop(c) + grain, 1.0);
    return;
  }

  bool steel = id.y == 1;
  vec3 base = steel ? vec3(0.60, 0.63, 0.68) : METAL;
  float rough = steel ? 0.20 : 0.28;
  // Brushed finish: the grain follows the long side of each face.
  if (!steel) {
    float along = abs(n.z) > 0.7 ? local.x * 95.0 : local.z * 140.0;
    float cross_ = abs(n.z) > 0.7 ? local.y * 1.5 : (local.x + local.y) * 1.5;
    float w = fwidth(along);
    float s = mix(hash(floor(vec2(along, cross_))), 0.5, smoothstep(0.3, 1.2, w)) - 0.5;
    rough += s * 0.05;
  }
  float facing = clamp(dot(n, v), 0.0, 1.0);
  vec3 f = base + (1.0 - base) * pow(1.0 - facing, 5.0) * 0.6;
  vec3 c = studio(P, reflect(-v, n), rough) * f;
  if (steel) c *= mix(0.28, 1.0, smoothstep(0.0, 0.8, rise));
  color = vec4(develop(c) + grain, 1.0);
}`;
