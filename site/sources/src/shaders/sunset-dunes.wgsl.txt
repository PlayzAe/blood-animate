// @shader name("Sunset dunes") tags(animated)
// @about("Layered dunes under a low sun.")
struct Params {
  // @color default(#ffcf7d) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#6b1e2e) label("Second ink")
  ink_b: vec3f,
  // @color default(#2a0f1c) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.2) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(2, 7) step(0.05) default(5) label("Layers")
  layers: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var c = mix(params.ink_a, params.base, uv.y + 0.1);
  c = mix(c, vec3f(1.0, 0.95, 0.8), smoothstep(0.125, 0.12, length(p - vec2f(0.22, 0.1))));
  for (var i = 0; i < i32(params.layers); i++) {
      let k = f32(i) / params.layers;
      let y = 0.12 - k * 0.55 + 0.1 * sin(p.x * (2.0 + k * 3.0) + f32(i) * 2.3 + t * (0.3 + k)) + 0.03 * sin(p.x * 7.0 + f32(i));
      c = mix(c, mix(params.ink_b, params.ink_c, k) + params.ink_a * (1.0 - k) * 0.35, smoothstep(0.003, -0.003, p.y - y));
  }
  return vec4f(c, 1.0);
}
