// @shader name("Neon tubes") tags(animated)
// @about("Bent glass tubes humming in the dark.")
struct Params {
  // @color default(#0b0a10) label("Base")
  base: vec3f,
  // @color default(#ff4b33) label("First ink")
  ink_a: vec3f,
  // @color default(#35c9e0) label("Second ink")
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
  var c = params.base;
  for (var i = 0; i < 3; i++) {
      let k = f32(i);
      let y = 0.22 * sin(p.x * (2.2 + k) + t * (0.5 + k * 0.2) + k * 2.0);
      let d = abs(p.y - y) / sqrt(1.0 + pow(0.22 * (2.2 + k) * cos(p.x * (2.2 + k) + t * (0.5 + k * 0.2) + k * 2.0), 2.0));
      let ink = mix(params.ink_a, params.ink_b, k * 0.5);
      let hum = 0.92 + 0.08 * sin(t * 40.0 + k * 9.0);
      c += ink * 0.012 / (d + 0.01) * hum + vec3f(1.0) * smoothstep(0.008, 0.003, d);
  }
  return vec4f(c, 1.0);
}
