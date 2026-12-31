// @shader name("Lightning") tags(animated)
// @about("A bolt forking down through storm cloud.")
struct Params {
  // @color default(#10131f) label("Base")
  base: vec3f,
  // @color default(#4a5682) label("First ink")
  ink_a: vec3f,
  // @color default(#eaf0ff) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.9) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let n = fbm(p * 2.5 + t * 0.15, 5);
  let beat = floor(t * 1.3);
  let life = fract(t * 1.3);
  let flash = exp(-life * 5.0) * step(0.35, hash11(beat));
  let x = p.x - (hash11(beat + 3.0) - 0.5) * 0.8 + 0.28 * gnoise(vec2f(p.y * 3.0, beat * 7.0)) + 0.07 * gnoise(vec2f(p.y * 13.0, beat * 3.0));
  let fork = p.x - (hash11(beat + 3.0) - 0.5) * 0.8 + 0.5 * p.y + 0.12 * gnoise(vec2f(p.y * 9.0, beat));
  return vec4f(mix(params.base, params.ink_a, saturate(n + 0.45 + flash * 0.6) * (0.4 + uv.y * -0.2 + 0.3)) + params.ink_b * flash * (0.005 / (abs(x) + 0.004) + 0.002 / (abs(fork) + 0.004) * step(p.y, 0.05)), 1.0);
}
