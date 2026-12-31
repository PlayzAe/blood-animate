// @shader name("Fire") tags(animated)
// @about("Flames licking up from the bottom edge.")
struct Params {
  // @color default(#120504) label("Base")
  base: vec3f,
  // @color default(#e8401c) label("First ink")
  ink_a: vec3f,
  // @color default(#ffcf4a) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(0.2, 1.4) step(0.05) default(0.8) label("Height")
  height: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = vec2f(p.x * 2.6, uv.y * -2.4 + 2.4);
  let n = fbm(vec2f(q.x, (1.0 - uv.y) * 2.6 - t * 1.4) + 0.35 * gnoise(vec2f(q.x * 2.0, (1.0 - uv.y) * 3.0 - t * 2.0)), 5);
  let h = (1.0 - uv.y) / params.height;
  let f = saturate(1.15 - h * 1.25 + n * 1.1);
  return vec4f(mix(mix(params.base, params.ink_a, smoothstep(0.15, 0.6, f)), params.ink_b, smoothstep(0.62, 1.0, f)), 1.0);
}
