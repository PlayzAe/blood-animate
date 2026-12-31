// @shader name("Rain on glass") tags(animated)
// @about("Drops slide down a window over city lights.")
struct Params {
  // @color default(#101820) label("Base")
  base: vec3f,
  // @color default(#f3aa36) label("First ink")
  ink_a: vec3f,
  // @color default(#7cc4f5) label("Second ink")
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
  var q = p;
  var drop = 0.0;
  for (var i = 0; i < 3; i++) {
      let s = 7.0 + f32(i) * 6.0;
      let g = vec2f(p.x * s, p.y * s * 0.5 + t * (0.5 + 0.2 * f32(i)));
      let id = floor(vec2f(g.x, g.y + hash11(floor(g.x)) * 7.0));
      let f = fract(vec2f(g.x, g.y + hash11(floor(g.x)) * 7.0)) - 0.5;
      let h = hash22(id);
      let d = length((f - (h - 0.5) * 0.5) * vec2f(1.0, 2.0));
      let m = smoothstep(0.26 * h.x, 0.1 * h.x, d);
      q += f * m * 0.5;
      drop = max(drop, m);
  }
  let b = hash22(floor(q * 5.0));
  let glow = smoothstep(0.45, 0.0, length(fract(q * 5.0) - 0.5)) * step(0.55, b.x) * smoothstep(0.35, -0.25, q.y);
  return vec4f(params.base * (1.0 + uv.y) + mix(params.ink_a, params.ink_b, b.y) * glow * (0.55 + 0.45 * drop) + drop * 0.07, 1.0);
}
