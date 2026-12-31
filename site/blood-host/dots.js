// Draws runs of round-ended lines and dots with WebGL, one call for the whole run. Canvas 2D takes
// them one at a time, which held a few thousand dots to 30 frames a second. The result is copied
// back into the 2D canvas, so everything still stacks in Blood's own order.

const VERT = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 ink;
uniform vec3 size; out vec2 at; flat out vec4 seg; flat out float half_w; flat out vec4 tint;
void main() {
  vec2 p = a.xy, q = b.xy, d = q - p; float l = length(d); d = l > 0.0 ? d / l : vec2(1, 0);
  float r = b.z + 1.0 / size.z; vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  at = mix(p - d * r, q + d * r, c.x) + vec2(-d.y, d.x) * r * (c.y * 2.0 - 1.0);
  seg = vec4(p, q); half_w = b.z;
  float al = min(1.0, ink.a); vec3 lin = clamp(ink.rgb / max(ink.a, 1e-5), 0.0, 1.0);
  tint = vec4(mix(lin * 12.92, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, lin)) * al, al);
  gl_Position = vec4(at.x * size.z / size.x * 2.0 - 1.0, 1.0 - at.y * size.z / size.y * 2.0, 0, 1);
}`
const FRAG = `#version 300 es
precision highp float; uniform vec3 size; in vec2 at; flat in vec4 seg; flat in float half_w; flat in vec4 tint; out vec4 o;
void main() {
  vec2 d = seg.zw - seg.xy, e = at - seg.xy; float l = dot(d, d);
  float far = length(e - d * (l > 0.0 ? clamp(dot(e, d) / l, 0.0, 1.0) : 0.0));
  o = tint * min(clamp((half_w - far) * size.z + 0.5, 0.0, 1.0), min(1.0, half_w * 2.0 * size.z));
}`

let gl, size
function start() {
  const canvas = document.createElement('canvas')
  gl = canvas.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' })
  if (!gl) return
  const p = gl.createProgram()
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('Dots stay on Canvas 2D:', gl.getProgramInfoLog(p)); gl = null; return }
  gl.useProgram(p); size = gl.getUniformLocation(p, 'size')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
}

/** Paints `count` packed stroke records onto `ctx`. False means nothing was drawn and Canvas 2D must do it. */
export function paintDots(ctx, bytes, count, stride, at, scale) {
  if (gl === undefined) start()
  if (!gl || gl.isContextLost()) return false
  const { width, height } = ctx.canvas
  // Grows only, so previews of different sizes do not keep making it again.
  if (gl.canvas.width < width || gl.canvas.height < height) {
    gl.canvas.width = Math.max(gl.canvas.width, width); gl.canvas.height = Math.max(gl.canvas.height, height)
  }
  const W = gl.canvas.width, H = gl.canvas.height
  gl.viewport(0, 0, W, H); gl.uniform3f(size, W, H, scale)
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
  gl.bufferData(gl.ARRAY_BUFFER, bytes.subarray(0, count * stride), gl.STREAM_DRAW)
  for (const [i, type, off] of [[0, gl.FLOAT, at.ctrl], [1, gl.FLOAT, at.endW], [2, gl.HALF_FLOAT, at.ink]]) {
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, type, false, stride, off); gl.vertexAttribDivisor(i, 1)
  }
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(gl.canvas, 0, 0, width, height, 0, 0, width, height)
  ctx.restore()
  return true
}
