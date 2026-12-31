// @shader name("Lava lamp") tags(animated)
// @about("Slow warm blobs rising and sinking.")
struct Params {
  // @color default(#2b0a3a) label("Base")
  base: vec3f,
  // @color default(#ff5a2a) label("First ink")
  ink_a: vec3f,
  // @color default(#ffd34d) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.35) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var f = 0.0;
  for (var i = 0; i < 8; i++) {
      let k = f32(i);
      let q = vec2f((hash11(k) - 0.5) * 0.9 + 0.06 * sin(t + k), 0.62 * sin(t * (0.35 + 0.3 * hash11(k + 5.0)) + k * 1.9));
      let r = 0.06 + 0.07 * hash11(k + 2.0);
      f += r * r / dot(p - q, p - q);
  }
  f += 0.03 / max(p.y + 0.56, 0.01) + 0.02 / max(0.56 - p.y, 0.01);
  return vec4f(mix(params.base * (0.6 + uv.y), mix(params.ink_a, params.ink_b, saturate(uv.y * 0.8 + 0.3 * sin(f))), smoothstep(0.95, 1.08, f)), 1.0);
}
