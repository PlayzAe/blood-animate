// @shader name("Grid floor") tags(animated)
// @about("An endless perspective grid running to the horizon.")
struct Params {
  // @color default(#120d1a) label("Base")
  base: vec3f,
  // @color default(#ee83a1) label("First ink")
  ink_a: vec3f,
  // @color default(#f3aa36) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.8) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let y = -p.y + 0.06;
  let z = 0.25 / max(y, 0.001);
  let g = abs(fract(vec2f(p.x * z * 3.0, z * 2.0 + t)) - 0.5);
  let line = smoothstep(0.06 * min(z, 3.0), 0.0, min(g.x, g.y)) * smoothstep(0.0, 0.25, y);
  let sun = smoothstep(0.205, 0.2, length(p - vec2f(0.0, 0.2))) * step(0.35, fract(p.y * 22.0 + 0.2) + p.y * 1.4);
  return vec4f(select(mix(params.base, mix(params.ink_a, params.ink_b, (p.y - 0.0) * 2.6), sun), mix(params.base, params.ink_a, line), y > 0.0), 1.0);
}
