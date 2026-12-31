// @shader name("Flow field") tags(animated)
// @about("Fine threads following an invisible current.")
struct Params {
  // @color default(#0f1013) label("Base")
  base: vec3f,
  // @color default(#f2e6d0) label("First ink")
  ink_a: vec3f,
  // @color default(#f0532c) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 6) step(0.05) default(2.2) label("Scale")
  scale: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var q = p;
  var v = 0.0;
  for (var i = 0; i < 18; i++) { let a = gnoise(q * params.scale + t * 0.4) * 6.2831853; q += vec2f(cos(a), sin(a)) * 0.012; v += vnoise(q * 95.0); }
  v = smoothstep(0.42, 0.62, v / 18.0);
  return vec4f(mix(params.base, mix(params.ink_a, params.ink_b, smoothstep(0.1, 0.6, gnoise(p * 2.0 + 5.0 + t * 0.2) + 0.2)), v), 1.0);
}
