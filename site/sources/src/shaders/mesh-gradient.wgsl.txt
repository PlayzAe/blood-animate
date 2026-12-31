// @shader name("Mesh gradient") tags(animated)
// @about("Four soft colour fields drifting through each other.")
struct Params {
  // @color default(#f0532c) label("Base")
  base: vec3f,
  // @color default(#f3aa36) label("First ink")
  ink_a: vec3f,
  // @color default(#2b4fb8) label("Second ink")
  ink_b: vec3f,
  // @color default(#0d1330) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = p + 0.25 * vec2f(gnoise(p * 1.4 + t * 0.3), gnoise(p * 1.4 - t * 0.25 + 9.0));
  var c = mix_oklab(params.ink_c, params.base, smoothstep(0.75, 0.0, length(q - vec2f(-0.45, 0.2 * sin(t)))));
  c = mix_oklab(c, params.ink_a, smoothstep(0.6, 0.0, length(q - vec2f(0.4 * cos(t * 0.7), 0.3))));
  c = mix_oklab(c, params.ink_b, smoothstep(0.7, 0.0, length(q - vec2f(0.5, -0.3 + 0.1 * cos(t)))));
  return vec4f(c, 1.0);
}
