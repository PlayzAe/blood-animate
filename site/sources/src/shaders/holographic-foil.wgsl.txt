// @shader name("Holographic foil") tags(animated)
// @about("A trading-card foil that shifts with the pointer.")
struct Params {
  // @color default(#dfe3ea) label("Base")
  base: vec3f,
  // @color default(#ffffff) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 10) step(0.05) default(4) label("Bands")
  bands: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let m = (frame.pointer - 0.5) * 2.0;
  let w = dot(p, vec2f(0.8, 0.6)) * params.bands + 0.35 * gnoise(p * 4.0) + m.x * 0.8 - m.y * 0.5 + t * 0.3;
  let rain = palette(w, vec3f(0.62), vec3f(0.38), vec3f(1.0), vec3f(0.0, 0.33, 0.67));
  let sp = step(0.985, hash12(floor(px / 3.0))) * (0.5 + 0.5 * sin(w * 20.0 + hash12(floor(px / 3.0)) * 50.0));
  return vec4f(mix(params.base, rain, 0.62) + params.ink_a * (pow(0.5 + 0.5 * sin(w * 6.28), 12.0) * 0.35 + sp * 0.6), 1.0);
}
