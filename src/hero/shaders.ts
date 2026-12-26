export const vertex = /* glsl */ `
uniform vec2 uSize; uniform float uPad; uniform float uBend;
varying vec2 vP;
void main() {
  vec2 grow = 1.0 + 2.0 * uPad / uSize;
  vP = position.xy * grow * uSize;
  vec3 pos = vec3(position.xy * grow, sin((position.x + 0.5) * 3.14159) * uBend);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`;

export const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uMap, uGlyphs;
uniform vec4 uCell;      // offset, size
uniform vec2 uSize, uSmear, uTorch;
uniform float uFocusY, uFocus, uBlur, uPlayhead, uDone, uDim, uTime, uHover, uHoverX, uAlpha, uShade;
varying vec2 vP;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 clip(vec2 st) {
  float shape = uSize.x / uSize.y, range = min(1.0, 0.5625 / shape);
  float mid = clamp(uFocus, range * 0.5, 1.0 - range * 0.5);
  vec2 uv = clamp(vec2(st.x, mid + (st.y - 0.5) * range), 0.004, 0.996);
  return texture2D(uMap, uCell.xy + uv * uCell.zw).rgb;
}

float bracket(vec2 p, vec2 half_, float len, float t) {
  vec2 a = abs(p);
  vec2 d = half_ - a;
  float onX = step(0.0, d.y) * step(d.y, t) * step(0.0, d.x) * step(d.x, len);
  float onY = step(0.0, d.x) * step(d.x, t) * step(0.0, d.y) * step(d.y, len);
  return max(onX, onY);
}

// Running SS:FF timecode, drawn from a strip holding 0-9 and a colon.
float timecode(vec2 p, float size) {
  vec2 c = vec2(p.x / (size * 0.62), p.y / size);
  if (c.x < 0.0 || c.x >= 5.0 || c.y < 0.0 || c.y >= 1.0) return 0.0;
  float i = floor(c.x), s = mod(floor(uTime), 60.0), f = floor(fract(uTime) * 30.0);
  float g = i < 0.5 ? floor(s / 10.0) : i < 1.5 ? mod(s, 10.0) : i < 2.5 ? 10.0 : i < 3.5 ? floor(f / 10.0) : mod(f, 10.0);
  return texture2D(uGlyphs, vec2((g + fract(c.x)) / 11.0, c.y)).r;
}

void main() {
  float round_ = min(10.0, min(uSize.x, uSize.y) * 0.04);
  vec2 q = abs(vP) - uSize * 0.5 + round_;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - round_, soft = max(uBlur, 0.7);
  float alpha = (1.0 - smoothstep(-soft, soft, edge)) * uAlpha;
  if (alpha < 0.004) discard;
  vec2 st = clamp(vP / uSize + 0.5, 0.0, 1.0);

  vec3 col;
  if (uBlur > 0.8 || dot(uSmear, uSmear) > 4.0) {
    col = vec3(0.0);
    for (int i = 0; i < 10; i++) {
      float k = float(i), r = sqrt((k + 0.5) / 10.0), a = k * 2.39996;
      vec2 o = vec2(cos(a), sin(a)) * r * uBlur + uSmear * (k / 9.0 - 0.5);
      col += clip(clamp(st + o / uSize, 0.0, 1.0));
    }
    col /= 10.0;
  } else col = clip(st);

  float done = max(uDone, step(gl_FragCoord.x, uPlayhead));
  float scrub = uHover * step(st.x, uHoverX);
  done = max(done, scrub);

  // Raw: a one-ink violet print on stone paper. Ink runs darker near the playhead and the visitor's pointer.
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float tone = smoothstep(0.02, 0.95, luma);
  float lamp = 0.8 * exp(-max(0.0, gl_FragCoord.x - uPlayhead) / (0.16 * uTorch.y)) + exp(-pow(distance(gl_FragCoord.xy, vec2(uTorch.x, uFocusY)) / (0.3 * uTorch.y), 2.0));
  vec3 raw = mix(mix(vec3(0.38, 0.36, 0.96), vec3(0.13, 0.09, 0.66), min(1.0, lamp)), vec3(0.91, 0.91, 0.90), tone);
  raw += (hash(floor(vP) + fract(uTime) * 61.0) - 0.5) * 0.05;
  float u = uSize.x / 300.0, sharp = 1.0 - smoothstep(1.0, 4.0, uBlur);
  vec2 corner = uSize * 0.5 - 12.0 * u;
  float marks = bracket(vP, corner, 16.0 * u, max(1.0, 1.3 * u));
  marks = max(marks, timecode(vP - vec2(-corner.x + 8.0 * u, -corner.y + 7.0 * u), 13.0 * u));
  raw = mix(raw, vec3(0.10, 0.08, 0.42), marks * 0.8 * sharp);

  // Depth fades into the paper; unlit clips fade into ink.
  col = mix(mix(vec3(0.863, 0.859, 0.831), raw, uDim), col, done);
  col = mix(vec3(0.09, 0.086, 0.078), col, uShade);
  // Mini playhead while a visitor scrubs a raw clip.
  float line = uHover * (1.0 - smoothstep(0.8, 1.6, abs(st.x - uHoverX) * uSize.x));
  col = mix(col, vec3(0.29, 0.27, 0.95), line);
  gl_FragColor = vec4(col, alpha);
}`;
