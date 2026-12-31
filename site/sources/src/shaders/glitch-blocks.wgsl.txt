// @shader name("Glitch blocks") tags(animated)
// @about("A signal tearing into shifted bars.")
struct Params {
  // @color default(#111114) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#2fd0c8) label("Second ink")
  ink_b: vec3f,
  // @color default(#f5f5f0) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let beat = floor(t * 6.0);
  let row = floor(uv.y * 28.0);
  let off = (hash12(vec2f(row, beat)) - 0.5) * step(0.72, hash12(vec2f(row, beat + 7.0))) * 0.4;
  let x = p.x + off;
  let bar = step(0.5, fract(x * 5.0 + 0.2 * floor(uv.y * 5.0)));
  let r = step(0.5, fract((x + 0.012) * 5.0 + 0.2 * floor(uv.y * 5.0)));
  let b = step(0.5, fract((x - 0.012) * 5.0 + 0.2 * floor(uv.y * 5.0)));
  return vec4f(mix(params.base, params.ink_c, bar) + params.ink_a * (r - bar) * step(bar, r) + params.ink_b * (b - bar) * step(bar, b) - 0.08 * step(0.5, fract(px.y * 0.25)), 1.0);
}
