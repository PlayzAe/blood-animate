// @shader name("Liquid metal") tags(animated)
// @about("Folded chrome with moving highlights.")
struct Params {
  // @color default(#101114) label("Base")
  base: vec3f,
  // @color default(#8d939e) label("First ink")
  ink_a: vec3f,
  // @color default(#ffffff) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 8) step(0.05) default(3) label("Scale")
  scale: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var q = p * params.scale;
  for (var i = 0; i < 4; i++) { q = q + 0.6 * vec2f(sin(q.y * 1.6 + t + f32(i)), cos(q.x * 1.6 - t)); }
  let h = 0.5 + 0.5 * sin(q.x + q.y);
  let c = mix(mix(params.base, params.ink_a, smoothstep(0.1, 0.6, h)), params.ink_b, pow(h, 9.0));
  return vec4f(c + grain(px, 0.02), 1.0);
}
