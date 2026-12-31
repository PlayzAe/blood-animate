// @shader name("Ripple pond") tags(animated)
// @about("Rings spreading from drops on still water.")
struct Params {
  // @color default(#0f3b46) label("Base")
  base: vec3f,
  // @color default(#4fb0ad) label("First ink")
  ink_a: vec3f,
  // @color default(#f0fbf5) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.8) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var h = 0.0;
  for (var i = 0; i < 6; i++) {
      let k = f32(i);
      let life = fract(t * 0.3 + k / 6.0);
      let q = (hash22(vec2f(k, floor(t * 0.3 + k / 6.0))) - 0.5) * vec2f(1.6, 0.9);
      let d = length((p - q) * vec2f(1.0, 1.5));
      h += sin((d - life * 0.7) * 70.0) * exp(-abs(d - life * 0.7) * 16.0) * (1.0 - life);
  }
  return vec4f(mix(mix(params.base, params.ink_a, uv.y * 0.7 + h * 0.4), params.ink_b, smoothstep(0.45, 1.1, h)), 1.0);
}
