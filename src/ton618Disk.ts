// Render the direct and lensed images of the same orbiting gas disk.
export const ton618FragmentSource = `
  precision highp float;
  uniform vec2 resolution;
  uniform float time;
  uniform highp sampler2D lensing;
  uniform sampler2D glare;
  uniform bool emittingLight;

  const float TAU = 6.28318530718;
  const float RS = 0.054;
  const float INNER = 3.0;
  const float OUTER = 9.0;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
  }

  // The geodesic table stores inverse radius at angular distance phi along the ray.
  float inverseRadius(float b, float phi) {
    vec2 table = (vec2(b / 14.0, phi / TAU) * vec2(1023, 255) + 0.5) / vec2(1024, 256);
    return dot(texture2D(lensing, table).rg, vec2(256.0, 1.0) / 257.0);
  }

  vec4 diskImage(float u, float du, vec2 orbitalDir) {
    if (u <= 1.0 / OUTER || u >= 1.0 / INNER) return vec4(0);
    float r = 1.0 / u;
    float logR = log(r / INNER);
    // Orbital shear winds the gas into spirals. A wrapped angle keeps the seam invisible.
    float phase = atan(orbitalDir.y, orbitalDir.x) - time * 0.115;
    float twist = phase + 1.35 * logR + 0.27 * sin(phase + 2.3 * logR + time * 0.055);
    vec2 flow = vec2(cos(twist), sin(twist));
    vec2 spiral = flow * (2.1 + logR * 2.8);
    float eddy = noise(1.7 * spiral + vec2(logR * 3.2, logR * 4.3));
    float curl = noise(3.6 * spiral + vec2(8.7 + 6.0 * logR, -8.0 * logR) + eddy);
    float lane = logR + 0.085 * (eddy - 0.5) + 0.032 * (curl - 0.5);
    float clouds = noise(spiral * 1.8 + lane * vec2(8, 12) + eddy);
    float streak = noise(spiral * 3.1 + lane * vec2(22, -19) + vec2(curl, eddy) * 1.9);
    float thread = noise(spiral * 4.3 + lane * vec2(-53, 61) + 2.4 * vec2(streak, curl));
    float grit = noise(flow * 44.0 + lane * vec2(94, 103) + clouds * 2.8);
    float veil = noise(flow * 26.0 + lane * vec2(35, -28) + vec2(curl, streak) * 1.8);
    // Fade unresolved filaments to their mean near the optical caustic and on small screens.
    float footprint = abs(du) * r;
    streak = mix(streak, 0.5, smoothstep(0.008, 0.045, footprint));
    thread = mix(thread, 0.5, smoothstep(0.003, 0.019, footprint));
    grit = mix(grit, 0.5, smoothstep(0.002, 0.011, footprint));
    float density = 0.14 + 0.67 * clouds + 0.64 * streak + 0.38 * thread + 0.28 * grit + 0.34 * veil;
    float knots = smoothstep(0.51, 0.88, 0.55 * streak + 0.45 * thread) * (0.25 + 0.75 * curl);
    density = density * density * 0.62 + 0.65 * knots;

    float body = smoothstep(INNER, INNER + 0.52, r) * (1.0 - smoothstep(5.7, OUTER, r));
    float heat = pow(INNER * u, 2.5);
    float speed = sqrt(0.5 / (r - 1.0));
    float shift = sqrt((1.0 - u) * (1.0 - speed * speed)) / (1.0 - speed * orbitalDir.x * 0.95);
    float hot = clamp(0.09 + heat * 0.77 + (shift - 0.65) * 0.60 + (density - 1.0) * 0.20, 0.0, 1.0);
    vec3 thermal = mix(vec3(0.92, 0.17, 0.037), vec3(1.0, 0.55, 0.24), smoothstep(0.0, 0.67, hot));
    thermal = mix(thermal, vec3(1.0, 0.88, 0.68), smoothstep(0.47, 1.0, hot));
    float energy = body * heat * (0.48 + 1.85 * shift * shift) * density * 2.14;
    return vec4(thermal * energy, smoothstep(0.0, 0.42, body));
  }

  // Two blur scales model light scattered by the camera around bright gas.
  vec3 scatteredLight(vec2 uv, float size) {
    float bias = log2(size / 128.0);
    vec3 core = texture2D(glare, uv, bias + 1.2).rgb;
    vec2 offset = vec2(0.012, 0.020);
    vec3 halo = texture2D(glare, uv + offset, bias + 2.8).rgb
              + texture2D(glare, uv - offset, bias + 2.8).rgb
              + texture2D(glare, uv + vec2(offset.y, -offset.x), bias + 2.8).rgb
              + texture2D(glare, uv - vec2(offset.y, -offset.x), bias + 2.8).rgb;
    return (core * 0.43 + halo * 0.16) * vec3(1.0, 0.82, 0.70);
  }

  vec3 backgroundStars(vec2 uv, float size) {
    vec2 grid = uv * 16.0;
    vec2 cell = floor(grid);
    float seed = hash(cell + 71.2);
    vec2 center = mix(vec2(0.12), vec2(0.88), vec2(hash(cell + 8.3), hash(cell - 4.6)));
    vec2 offset = (fract(grid) - center) / 16.0;
    float spread = mix(0.00053, 0.00155, seed) * size;
    float variance = spread * spread + 0.23;
    float spot = exp(-dot(offset, offset) * size * size / variance) * spread * spread / variance;
    float aperture = 1.0 - smoothstep(0.33, 0.5, length(uv));
    return mix(vec3(0.66, 0.77, 0.95), vec3(1.0, 0.83, 0.66), hash(cell - 17.4))
      * spot * aperture * smoothstep(0.68, 0.99, seed) * 0.58;
  }

  void main() {
    float size = min(resolution.x, resolution.y);
    vec2 uv = (gl_FragCoord.xy - 0.5 * resolution) / size;
    float tilt = -0.39;
    vec2 p = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * uv;
    float radius = length(p);
    float impact = radius / RS;
    vec2 dir = p / max(radius, 0.00001);
    // First intersection of the ray's orbital plane with the inclined disk.
    float elevation = 0.198;
    float phi = atan(sin(elevation), -dir.y * cos(elevation));
    vec2 orbitalDir = vec2(dir.x * sin(phi), dir.y * sin(elevation) * sin(phi) - cos(elevation) * cos(phi));
    float pixel = 1.0 / (size * RS);
    float u = inverseRadius(impact, phi);
    vec4 front = diskImage(u, inverseRadius(impact + pixel, phi) - u, orbitalDir);
    float secondPhi = phi + TAU * 0.5;
    float u2 = inverseRadius(impact, secondPhi);
    float du2 = inverseRadius(impact + pixel, secondPhi) - u2;
    vec4 back = diskImage(u2, du2, -orbitalDir);
    if (abs(impact - 2.598) < 0.13) {
      // The secondary image narrows below a pixel near the critical orbit.
      back = 0.5 * (diskImage(inverseRadius(impact - 0.25 * pixel, secondPhi), du2, -orbitalDir)
                  + diskImage(inverseRadius(impact + 0.25 * pixel, secondPhi), du2, -orbitalDir));
    }
    vec3 light = front.rgb + (1.0 - front.a) * back.rgb * vec3(0.63, 0.52, 0.45);
    if (emittingLight) {
      gl_FragColor = vec4(1.0 - exp(-light * 0.64), 1.0);
      return;
    }

    // A soft scattering skirt around the disk falls behind the central shadow.
    float side = abs(p.x);
    float halo = exp(-abs(p.y) * 29.0 - side * 3.5) * (1.0 - smoothstep(0.38, 0.55, side));
    float shadow = 1.0 - smoothstep(2.598 - pixel, 2.598 + pixel, impact);
    light += scatteredLight(gl_FragCoord.xy / resolution, size);
    light += vec3(0.16, 0.060, 0.021) * halo * smoothstep(1.6, 3.9, impact);
    light += backgroundStars(uv, size) * (1.0 - shadow) * (1.0 - front.a) * (1.0 - back.a);
    vec3 color = 1.0 - exp(-light);
    float darkSky = 1.0 - smoothstep(2.598, 3.9, impact);
    float alpha = max(darkSky, smoothstep(0.0, 0.08, color.r));
    gl_FragColor = vec4(color, alpha);
  }
`;

// The disk's shape is stationary. A small, slowly refreshed light map is enough
// for the glow, while the actual gas remains sharp and updates on every frame.
export function createDiskGlare(gl: WebGLRenderingContext, program: WebGLProgram, lensing: WebGLTexture) {
  const size = 128;
  const texture = gl.createTexture();
  const target = gl.createFramebuffer();
  const dispose = () => {
    gl.deleteFramebuffer(target);
    gl.deleteTexture(texture);
  };
  if (!texture || !target) {
    dispose();
    return null;
  }
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!complete) {
    dispose();
    return null;
  }

  const emitting = gl.getUniformLocation(program, "emittingLight");
  const resolution = gl.getUniformLocation(program, "resolution");
  gl.uniform1i(gl.getUniformLocation(program, "glare"), 1);
  let lastUpdate = -Infinity;
  const update = (seconds: number, width: number, height: number) => {
    if (Math.abs(seconds - lastUpdate) < 0.25) return;
    lastUpdate = seconds;
    // Keep the color attachment out of the texture samplers during this pass.
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, lensing);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, size, size);
    gl.uniform2f(resolution, size, size);
    gl.uniform1i(emitting, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.uniform1i(emitting, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(resolution, width, height);
  };
  return { update, dispose };
}
