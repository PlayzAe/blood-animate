// @shader name("Crosshatch") tags(animated)
// @about("Pen strokes that build up shadow on a turning ball.")
struct Params {
  // @color default(#f4f1ea) label("Base")
  base: vec3f,
  // @color default(#22262e) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(20, 90) step(1) default(46) label("Density")
  density: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let d = length(p);
  let z = sqrt(max(0.16 - d * d, 0.0));
  let n = normalize(vec3f(p, z + 0.001));
  let l = normalize(vec3f(cos(t), 0.6, 0.7 + 0.5 * sin(t)));
  let shade_v = select(0.85 - 0.5 * smoothstep(0.35, 0.0, length((p + vec2f(cos(t) * 0.1, 0.43)) * vec2f(0.7, 3.4))), saturate(dot(n, l)), d < 0.4);
  var ink = 0.0;
  let wob = 0.12 * vnoise(p * 30.0);
  ink = max(ink, step(shade_v, 0.75) * smoothstep(0.32, 0.18, abs(fract((p.x + p.y) * params.density * 0.7 + wob) - 0.5)));
  ink = max(ink, step(shade_v, 0.45) * smoothstep(0.32, 0.18, abs(fract((p.x - p.y) * params.density * 0.7 + wob) - 0.5)));
  ink = max(ink, step(shade_v, 0.2) * smoothstep(0.32, 0.18, abs(fract(p.y * params.density + wob) - 0.5)));
  ink = max(ink, smoothstep(0.005, 0.002, abs(d - 0.4)));
  return vec4f(mix(params.base, params.ink_a, ink * 0.9), 1.0);
}
