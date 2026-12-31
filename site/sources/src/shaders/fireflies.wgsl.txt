// @shader name("Fireflies") tags(animated)
// @about("Warm points blinking over tall grass.")
struct Params {
  // @color default(#07120f) label("Base")
  base: vec3f,
  // @color default(#18382a) label("First ink")
  ink_a: vec3f,
  // @color default(#ffe27a) label("Second ink")
  ink_b: vec3f,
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
  var c = mix(params.ink_a, params.base, saturate(uv.y * 0.4 + 0.7 - p.y));
  for (var i = 0; i < 16; i++) {
      let k = f32(i);
      let q = vec2f((hash11(k) - 0.5) * 1.6 + 0.12 * sin(t * 0.7 + k * 2.0), (hash11(k + 9.0) - 0.45) * 0.8 + 0.08 * cos(t * 0.9 + k));
      let b = pow(0.5 + 0.5 * sin(t * (1.0 + hash11(k + 4.0)) * 2.0 + k * 5.0), 3.0);
      c += params.ink_b * b * 0.0009 / (dot(p - q, p - q) + 0.0006);
  }
  let blade = fract(p.x * 26.0 + 0.4 * sin(t + p.x * 4.0) * (p.y + 0.5));
  let h = -0.5 + 0.28 * hash11(floor(p.x * 26.0 + 0.4 * sin(t + p.x * 4.0) * (p.y + 0.5)));
  return vec4f(select(c, params.base * 0.6, p.y < h - abs(blade - 0.5) * 0.25), 1.0);
}
