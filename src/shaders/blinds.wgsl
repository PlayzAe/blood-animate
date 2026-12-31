// @shader name("Sunlight through blinds") tags(animated)
// @about("Bars of afternoon light crossing a wall.")
struct Params {
  // @color default(#3a2a2a) label("Base")
  base: vec3f,
  // @color default(#ffd9a0) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.15) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 20) step(1) default(10) label("Slats")
  slats: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = rot2(p, 0.22 + 0.05 * sin(t));
  let edge = 0.012 + 0.05 * saturate(q.x + 0.5);
  let s = abs(fract(q.y * params.slats * 0.8) - 0.5);
  let win = smoothstep(edge * 3.0, 0.0, abs(q.x) - 0.42) * smoothstep(edge * 3.0, 0.0, abs(q.y) - 0.34);
  let frame_v = 1.0 - smoothstep(0.02, 0.0, abs(q.x) - 0.008);
  let leaf = smoothstep(0.1, 0.35, gnoise(q * 3.4 + vec2f(sin(t * 3.0) * 0.15, 0.0)) + 0.2);
  return vec4f(mix(params.base, params.ink_a, smoothstep(0.5, 0.5 - edge * 6.0, s + 0.12) * win * frame_v * (0.45 + 0.55 * leaf) * 0.9 + 0.08) + grain(px, 0.03), 1.0);
}
