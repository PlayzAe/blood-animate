// @shader name("Liquid Mesh") tags(animated, liquid, gradient)
// @about("Flowing crimson-obsidian liquid mesh background for Blood pkg/shader.")
struct Params {
  // @color default(#09090b) label("Base")
  base_color: vec3f,
  // @color default(#be1835) label("Crimson")
  accent_a: vec3f,
  // @color default(#4f46e5) label("Indigo")
  accent_b: vec3f,
  // @range(0.1, 3.0) step(0.05) default(0.8)
  speed: f32,
  // @range(0.5, 4.0) step(0.1) default(1.8)
  scale: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = uv * params.scale;
  let w1 = 0.5 + 0.5 * sin(p.x * 2.1 + t + cos(p.y * 1.7 - t * 0.6));
  let w2 = 0.5 + 0.5 * cos(p.y * 2.3 - t * 0.8 + sin(p.x * 1.5 + t * 0.4));
  let c = mix(params.base_color, params.accent_a, w1 * 0.55);
  let out_c = mix(c, params.accent_b, w2 * 0.25);
  return vec4f(out_c, 1.0);
}
