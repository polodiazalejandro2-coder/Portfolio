const width = 1024;
const height = 256;
const maxImpact = 14;
const angleStep = (2 * Math.PI) / (height - 1);

// u = Rs/r. The independent variable is the angle swept in the ray's orbital plane.
function acceleration(u: number) {
  return 1.5 * u * u - u;
}

function sampleOrbits() {
  const pixels = new Uint8Array(width * height * 4);
  const h = angleStep / 2;
  for (let x = 0; x < width; x++) {
    const impact = (maxImpact * x) / (width - 1);
    let u = 0;
    let velocity = impact === 0 ? 0 : 1 / impact;
    let finished = impact === 0;

    for (let y = 0; y < height; y++) {
      const offset = (y * width + x) * 4;
      const packed = Math.round(u * 65535);
      pixels[offset] = packed >>> 8;
      pixels[offset + 1] = packed & 255;
      pixels[offset + 3] = 255;

      // The zero-impact radial ray reaches the horizon without sweeping an angle.
      if (impact === 0) u = 1;
      if (finished) continue;

      // Integrate with two fourth-order Runge–Kutta steps per texel.
      for (let substep = 0; substep < 2; substep++) {
        const a1 = acceleration(u);
        const v2 = velocity + 0.5 * h * a1;
        const a2 = acceleration(u + 0.5 * h * velocity);
        const v3 = velocity + 0.5 * h * a2;
        const a3 = acceleration(u + 0.5 * h * v2);
        const v4 = velocity + h * a3;
        const a4 = acceleration(u + h * v3);
        u += (h / 6) * (velocity + 2 * v2 + 2 * v3 + v4);
        velocity += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
        if (u >= 1 || u <= 0) {
          u = u >= 1 ? 1 : 0;
          finished = true;
          break;
        }
      }
    }
  }
  return pixels;
}

/** Texel centers include both limits of b/Rs = [0,14] and phi = [0,2π]. */
export function createLensingTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;
  const previous = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, sampleOrbits());
  gl.bindTexture(gl.TEXTURE_2D, previous);
  return texture;
}
