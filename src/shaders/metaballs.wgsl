// @shader name("Metaballs") tags(animated)
// @about("Blobs that merge and pull apart like wax.")
struct Params {
  // @color default(#0f1a17) label("Base")
  base: vec3f,
  // @color default(#9dbb5c) label("First ink")
  ink_a: vec3f,
  // @color default(#efffc9) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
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
  for (var i = 0; i < 7; i++) {
      let k = f32(i);
      let q = vec2f(sin(t * (0.5 + k * 0.13) + k * 2.1) * 0.55, cos(t * (0.4 + k * 0.11) + k * 1.3) * 0.33);
      f += 0.012 / dot(p - q, p - q);
  }
  let e = smoothstep(0.95, 1.05, f);
  return vec4f(mix(params.base, mix(params.ink_a, params.ink_b, smoothstep(1.2, 4.0, f)), e), 1.0);
}
