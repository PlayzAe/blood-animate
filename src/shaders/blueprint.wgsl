// @shader name("Blueprint") tags(animated)
// @about("A drafting grid with a part turning on it.")
struct Params {
  // @color default(#123a7a) label("Base")
  base: vec3f,
  // @color default(#e8f0ff) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let m = abs(fract(p * 10.0 + 0.5) - 0.5) / 10.0;
  let n = abs(fract(p * 50.0 + 0.5) - 0.5) / 50.0;
  var ink = smoothstep(0.0016, 0.0, min(m.x, m.y)) * 0.35 + smoothstep(0.0012, 0.0, min(n.x, n.y)) * 0.12;
  let q = rot2(p, t * 0.5);
  let d = length(q);
  let teeth = 0.27 + 0.025 * smoothstep(-0.25, 0.25, sin(atan2(q.y, q.x) * 14.0));
  ink += smoothstep(0.004, 0.0015, abs(d - teeth)) + smoothstep(0.004, 0.0015, abs(d - 0.09)) + smoothstep(0.003, 0.001, abs(d - 0.2)) * step(0.5, fract(atan2(p.y, p.x) * 9.0)) * 0.7;
  ink += smoothstep(0.002, 0.0, min(abs(p.x), abs(p.y))) * step(0.3, fract((p.x + p.y) * 12.0)) * 0.5;
  return vec4f(mix(params.base, params.ink_a, saturate(ink)) - 0.03 * vnoise(p * 9.0), 1.0);
}
