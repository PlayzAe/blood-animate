// @shader name("Spotlight") tags(animated)
// @about("A beam that follows the pointer over a textured wall.")
struct Params {
  // @color default(#121113) label("Base")
  base: vec3f,
  // @color default(#ffe8c7) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(0.1, 0.8) step(0.05) default(0.35) label("Size")
  size: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let m = (frame.pointer - 0.5) * vec2f(frame.resolution.x / frame.resolution.y, -1.0) + 0.05 * vec2f(sin(t), cos(t * 1.3));
  let d = length((p - m) * vec2f(1.0, 1.25));
  let brick = p * vec2f(7.0, 14.0);
  let row = floor(brick.y);
  let f = fract(vec2f(brick.x + 0.5 * (row - 2.0 * floor(row * 0.5)), brick.y));
  let wall = 0.55 + 0.25 * vnoise(p * 60.0) - 0.35 * step(min(min(f.x, 1.0 - f.x) * 2.0, min(f.y, 1.0 - f.y)), 0.06) + 0.12 * hash12(vec2f(floor(brick.x + 0.5 * (row - 2.0 * floor(row * 0.5))), row));
  return vec4f(params.base + params.ink_a * wall * (smoothstep(params.size, 0.0, d) + 0.05), 1.0);
}
