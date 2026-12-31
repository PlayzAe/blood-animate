// @shader name("Oil slick") tags(animated)
// @about("Thin-film colours swirling on dark water.")
struct Params {
  // @color default(#0a0b10) label("Base")
  base: vec3f,
  // @color default(#ffffff) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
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
  let n = fbm(p * params.scale + fbm(p * params.scale * 0.8 + t * 0.4, 5) * 1.6, 5);
  let k = n * 3.2 + t * 0.2;
  let film = palette(k, vec3f(0.5, 0.45, 0.5), vec3f(0.5, 0.45, 0.45), vec3f(1.0, 1.0, 0.9), vec3f(0.05, 0.3, 0.58));
  return vec4f(mix(params.base, film, 0.25 + 0.75 * smoothstep(-0.4, 0.5, n)) * 0.85 + params.ink_a * pow(saturate(n + 0.25), 6.0), 1.0);
}
