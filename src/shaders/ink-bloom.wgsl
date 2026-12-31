// @shader name("Ink bloom") tags(animated)
// @about("Drops of ink spreading through wet paper.")
struct Params {
  // @color default(#f3efe6) label("Base")
  base: vec3f,
  // @color default(#14213d) label("First ink")
  ink_a: vec3f,
  // @color default(#c4372b) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var a = 0.0;
  var b = 0.0;
  for (var i = 0; i < 5; i++) {
      let k = f32(i);
      let life = fract(t * 0.35 + k * 0.2);
      let q = (hash22(vec2f(k, floor(t * 0.35 + k * 0.2))) - 0.5) * vec2f(1.3, 0.7);
      let r = life * 0.42;
      let d = length(p - q) + 0.09 * fbm((p - q) * 7.0 + k, 5);
      let m = smoothstep(r, r * 0.55, d) * (1.0 - life) + smoothstep(0.03, 0.0, abs(d - r)) * (1.0 - life) * 0.6;
      if (i % 2 == 0) { a = max(a, m); } else { b = max(b, m); }
  }
  return vec4f(mix(mix(params.base, params.ink_a, saturate(a)), params.ink_b, saturate(b)) - 0.03 * vnoise(px * 0.7), 1.0);
}
