// @shader name("Snowfall") tags(animated)
// @about("Three depths of snow over a blue dusk.")
struct Params {
  // @color default(#1b2b4a) label("Base")
  base: vec3f,
  // @color default(#6d86b5) label("First ink")
  ink_a: vec3f,
  // @color default(#ffffff) label("Second ink")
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
  var c = mix(params.ink_a, params.base, uv.y * 0.0 + 1.0 - uv.y);
  for (var i = 0; i < 5; i++) {
      let s = 5.0 + f32(i) * 4.0;
      let g = vec2f(p.x * s + sin(t * 0.7 + p.y * 3.0 + f32(i)) * 0.4, p.y * s + t * (3.0 - f32(i) * 0.3));
      let h = hash22(floor(g) + f32(i) * 13.0);
      let d = length(fract(g) - 0.25 - h * 0.5);
      c += params.ink_b * smoothstep(0.13 * h.x + 0.03, 0.0, d) * (0.85 - f32(i) * 0.12);
  }
  return vec4f(c + params.ink_b * smoothstep(-0.36, -0.46, p.y + 0.03 * sin(p.x * 5.0)) * 0.85, 1.0);
}
