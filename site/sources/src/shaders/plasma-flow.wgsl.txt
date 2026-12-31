// @shader name("Plasma flow") tags(animated)
// @about("The demo-scene classic, recoloured in seal inks.")
struct Params {
  // @color default(#1a0a0a) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#ffd27a) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.8) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(2, 14) step(1) default(7) label("Scale")
  scale: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let v = sin(p.x * params.scale + t) + sin((p.y * params.scale + t) * 0.7) + sin((p.x + p.y) * params.scale * 0.6 + t) + sin(length(p) * params.scale * 1.4 - t * 1.6);
  let k = 0.5 + 0.5 * sin(v * 1.6);
  return vec4f(mix_oklab(mix_oklab(params.base, params.ink_a, smoothstep(0.0, 0.6, k)), params.ink_b, smoothstep(0.6, 1.0, k)), 1.0);
}
