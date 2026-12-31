// @shader name("Hexagon pulse") tags(animated)
// @about("A honeycomb that lights up cell by cell.")
struct Params {
  // @color default(#131416) label("Base")
  base: vec3f,
  // @color default(#f3aa36) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.8) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 20) step(1) default(9) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = vec2f(p.x * 1.1547, p.y + p.x * 0.57735) * params.cells;
  let i = floor(q);
  let f = fract(q);
  let v = (i.x + i.y) - 3.0 * floor((i.x + i.y) / 3.0);
  let ca = step(1.0, v);
  let cb = step(2.0, v);
  let ma = step(f.xy, f.yx);
  let e = dot(ma, 1.0 - f.yx + ca * (f.x + f.y - 1.0) + cb * (f.yx - 2.0 * f.xy));
  let id = i + ca - cb * ma;
  let k = pow(0.5 + 0.5 * sin(t * 2.0 + hash12(id) * 40.0), 4.0);
  return vec4f(mix(params.base, params.ink_a, smoothstep(0.03, 0.09, e) * (0.08 + 0.92 * k)), 1.0);
}
