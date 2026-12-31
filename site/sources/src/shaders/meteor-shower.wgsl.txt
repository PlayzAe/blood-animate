// @shader name("Meteor shower") tags(animated)
// @about("Streaks falling across a still night.")
struct Params {
  // @color default(#070b18) label("Base")
  base: vec3f,
  // @color default(#dfe9ff) label("First ink")
  ink_a: vec3f,
  // @color default(#f3aa36) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = rot2(p, 0.7);
  var c = params.base + params.ink_a * step(0.997, hash12(floor(px / 3.0))) * 0.6;
  for (var i = 0; i < 7; i++) {
      let k = f32(i);
      let lane = hash11(k * 7.3) * 1.6 - 0.8;
      let head = fract(t * (0.25 + hash11(k) * 0.3) + hash11(k + 4.0)) * 3.0 - 1.5;
      let dx = head - q.x;
      let s = step(0.0, dx) * exp(-dx * 5.0) * smoothstep(0.004, 0.0, abs(q.y - lane));
      c += mix(params.ink_a, params.ink_b, dx) * s;
  }
  return vec4f(c, 1.0);
}
