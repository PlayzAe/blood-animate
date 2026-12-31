// @shader name("Radar sweep") tags(animated)
// @about("A sweeping arm that lights contacts as it passes.")
struct Params {
  // @color default(#04140f) label("Base")
  base: vec3f,
  // @color default(#35d39a) label("First ink")
  ink_a: vec3f,
  // @color default(#f3aa36) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let d = length(p);
  let a = fract(atan2(p.y, p.x) / 6.2831853 + t * 0.25);
  let rings = smoothstep(0.004, 0.0, abs(fract(d * 9.0) - 0.5) / 9.0) * 0.3 + smoothstep(0.002, 0.0, min(abs(p.x), abs(p.y))) * 0.3;
  var blip = 0.0;
  for (var i = 0; i < 6; i++) {
      let q = (hash22(vec2f(f32(i), 3.0)) - 0.5) * 0.75;
      let qa = fract(atan2(q.y, q.x) / 6.2831853 + t * 0.25);
      blip += smoothstep(0.018, 0.0, length(p - q)) * pow(1.0 - qa, 3.0);
  }
  let inside = smoothstep(0.446, 0.442, d);
  return vec4f(params.base + inside * (params.ink_a * (rings + pow(1.0 - a, 5.0) * 0.6) + params.ink_b * blip * 2.0), 1.0);
}
