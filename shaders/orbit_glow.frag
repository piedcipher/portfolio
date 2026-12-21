#include <flutter/runtime_effect.glsl>

uniform vec2 uSize;
uniform float uTime;
out vec4 fragColor;

void main() {
  vec2 p = (FlutterFragCoord().xy - uSize * 0.5) / uSize.y;
  float radius = length(p);
  float glow = exp(-radius * 6.0) * (0.25 + 0.05 * sin(uTime));
  fragColor = vec4(vec3(0.35, 0.65, 1.0) * glow, glow);
}
