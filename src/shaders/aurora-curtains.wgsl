// @shader name("Aurora Curtains") tags(animated, shader, ambient)
// @about("Soft glowing aurora light curtains drifting over warm ink.")
struct Params {
  // @color default(#0c0b0a) label("Ink")
  bg: vec3f,
  // @color default(#f0532c) label("Seal")
  glow_a: vec3f,
  // @color default(#6f8fe6) label("Indigo")
  glow_b: vec3f,
  // @range(0.1, 2.5) step(0.05) default(0.6)
  speed: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let wave = sin(uv.x * 5.0 + t) * 0.14 + cos(uv.x * 2.7 - t * 0.7) * 0.08;
  let band = 1.0 - smoothstep(0.0, 0.42, abs(uv.y - (0.45 + wave)));
  let col = mix(params.bg, params.glow_a, band * 0.65);
  let out_c = mix(col, params.glow_b, band * (1.0 - uv.x) * 0.38);
  return vec4f(out_c, 1.0);
}
