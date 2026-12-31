// @shader name("Dot Orbit") tags(animated, shader, geometric)
// @about("Minimal orbiting dot field inspired by paper-design/shaders.")
struct Params {
  // @color default(#0c0b0a) label("Background")
  bg: vec3f,
  // @color default(#efe9e1) label("Dots")
  fg: vec3f,
  // @range(4.0, 24.0) step(1.0) default(12.0)
  density: f32,
  // @range(0.1, 3.0) step(0.05) default(1.0)
  speed: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let g = fract(uv * params.density) - vec2f(0.5, 0.5);
  let cell = floor(uv * params.density);
  let t = frame.time * params.speed + cell.x * 0.4 + cell.y * 0.6;
  let o = vec2f(cos(t), sin(t)) * 0.18;
  let d = length(g - o);
  let dot = 1.0 - smoothstep(0.08, 0.13, d);
  return vec4f(mix(params.bg, params.fg, dot * 0.85), 1.0);
}
