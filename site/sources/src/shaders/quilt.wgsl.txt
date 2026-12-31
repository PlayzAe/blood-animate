// @shader name("Quilt") tags(animated)
// @about("Patchwork triangles that flip over time.")
struct Params {
  // @color default(#f4ead7) label("Base")
  base: vec3f,
  // @color default(#c9482f) label("First ink")
  ink_a: vec3f,
  // @color default(#2f5d62) label("Second ink")
  ink_b: vec3f,
  // @color default(#e6a93a) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 14) step(1) default(7) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = p * params.cells;
  let i = floor(g);
  let f = fract(g);
  let h = hash12(i + floor(t * 0.4 + hash12(i + 7.0)) * 3.0);
  let side = select(step(f.x, f.y), step(f.x + f.y, 1.0), h > 0.5);
  let ink = select(select(params.ink_c, params.ink_b, h > 0.33), params.ink_a, h > 0.66);
  let stitch = step(0.5, fract((f.x + f.y) * 9.0)) * smoothstep(0.03, 0.02, abs(min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)) - 0.07));
  return vec4f(mix(mix(params.base, ink, side), params.base * 0.75, stitch * 0.6), 1.0);
}
