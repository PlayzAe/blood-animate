// @shader name("Northern lights") tags(animated)
// @about("Tall curtains of light over a dark ridge.")
struct Params {
  // @color default(#061018) label("Base")
  base: vec3f,
  // @color default(#38e08c) label("First ink")
  ink_a: vec3f,
  // @color default(#b06bd6) label("Second ink")
  ink_b: vec3f,
  // @color default(#0a0f12) label("Third ink")
  ink_c: vec3f,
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
  var c = mix(params.base, params.base * 2.2, uv.y);
  for (var i = 0; i < 4; i++) {
      let k = f32(i);
      let x = p.x * (1.4 + k * 0.4) + gnoise(vec2f(p.x * 1.5 + k * 9.0, t * 0.3)) * 1.2;
      let ray = 0.6 + 0.4 * vnoise(vec2f(x * 16.0, t * 0.8 + k));
      let base = -0.1 + 0.18 * sin(x * 2.0 + t * 0.4 + k);
      let h = p.y - base;
      c += mix(params.ink_a, params.ink_b, saturate(h * 2.6)) * ray * smoothstep(0.0, 0.05, h) * exp(-h * 5.0) * 0.4;
  }
  let ridge = -0.36 + 0.09 * fbm(vec2f(p.x * 3.0, 2.0), 5);
  return vec4f(select(c, params.ink_c, p.y < ridge), 1.0);
}
