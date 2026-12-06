import { useEffect, useRef, useState } from "react";
import { createDiskGlare, ton618FragmentSource } from "./ton618Disk";
import { createLensingTexture } from "./ton618Lensing";

const navItems = [
  ["Inicio", "inicio"],
  ["Sobre mí", "sobre-mi"],
  ["Proyectos", "proyectos"],
  ["Habilidades", "habilidades"],
];

type Project = {
  number: string;
  title: string;
  description: string;
  tags: string[];
  accent: string;
  type: string;
  resultUrl?: string;
};

const projects: Project[] = [
  {
    number: "00",
    title: "Portfolio de Alejandro Polo",
    description: "Portfolio interactivo con un cuásar en WebGL, un cubo de Rubik y un portátil animado.",
    tags: ["React", "TypeScript", "WebGL"],
    accent: "portfolio",
    type: "Desarrollo frontend",
    resultUrl: "#inicio",
  },
  {
    number: "01",
    title: "Atlas Finance",
    description:
      "Dashboard financiero que convierte datos complejos en decisiones claras y rápidas.",
    tags: ["React", "TypeScript", "D3.js"],
    accent: "cyan",
    type: "Producto digital",
  },
  {
    number: "02",
    title: "Nómada Studio",
    description:
      "Experiencia editorial para un estudio creativo, enfocada en dirección de arte y movimiento.",
    tags: ["UI/UX", "Framer Motion", "Figma"],
    accent: "violet",
    type: "Diseño & desarrollo",
  },
  {
    number: "03",
    title: "Pulse AI",
    description:
      "Interfaz conversacional para explorar y visualizar insights de equipos en tiempo real.",
    tags: ["Next.js", "AI", "Supabase"],
    accent: "lime",
    type: "Experimento",
  },
];

const skills = [
  ["01", "Frontend", "React, TypeScript, Next.js, Tailwind"],
  ["02", "Diseño", "Figma, UI/UX, sistemas de diseño"],
  ["03", "Movimiento", "CSS, Motion, prototipado interactivo"],
  ["04", "Herramientas", "Git, Vite, Supabase, REST APIs"],
];

function ArrowUpRight({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 22v-3.9c.04-1-.35-1.97-1.1-2.65 3.6-.4 7.38-1.77 7.38-8A6.25 6.25 0 0 0 19.61 3a5.8 5.8 0 0 0-.16-4S18.13-1.42 15 1.2a15.4 15.4 0 0 0-8 0C3.87-1.42 2.55-1 2.55-1A5.8 5.8 0 0 0 2.39 3 6.25 6.25 0 0 0 .72 7.48c0 6.22 3.78 7.58 7.38 7.99A3.55 3.55 0 0 0 7 18.1V22M7 19c-3 .92-3-1.5-4.2-2" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

type Axis = "X" | "Y" | "Z";
type QuarterTurn = { axis: Axis; layer: -1 | 1; direction: -1 | 1 };
type Position = Record<Axis, number>;

const solvedCubies = [-1, 0, 1].flatMap((Y) =>
  [-1, 0, 1].flatMap((X) =>
    [-1, 0, 1].map((Z) => ({ X, Y, Z })),
  ),
);
const scramble: QuarterTurn[] = [
  { axis: "X", layer: 1, direction: 1 },
  { axis: "Y", layer: -1, direction: -1 },
  { axis: "Z", layer: 1, direction: 1 },
  { axis: "X", layer: -1, direction: -1 },
  { axis: "Y", layer: -1, direction: 1 },
];
const cubeStates = scramble.reduce((states, { axis, layer, direction }) => {
  const previous = states[states.length - 1];
  states.push(previous.map(({ position, orientation }) => {
    if (position[axis] !== layer) return { position, orientation };
    const { X, Y, Z } = position;
    const rotated: Record<Axis, Position> = {
      X: { X, Y: -Z * direction, Z: Y * direction },
      Y: { X: Z * direction, Y, Z: -X * direction },
      Z: { X: -Y * direction, Y: X * direction, Z },
    };
    return {
      position: rotated[axis],
      orientation: `rotate${axis}(${direction * 90}deg) ${orientation}`,
    };
  }));
  return states;
}, [solvedCubies.map((position) => ({ position, orientation: "" }))]);

function poseCube(cubies: NodeListOf<HTMLElement>, progress: number) {
  const sequence = progress * scramble.length;
  const remaining = scramble.length - Math.floor(sequence);
  const fraction = sequence % 1;
  const eased = 1 - (1 - fraction) ** 2 * (1 + 1.45 * fraction);
  const turn = scramble[remaining - 1];
  cubeStates[remaining].forEach(({ position, orientation }, index) => {
    const { X, Y, Z } = position;
    const rotation = turn && position[turn.axis] === turn.layer
      ? `rotate${turn.axis}(${-turn.direction * eased * 90}deg) `
      : "";
    cubies[index].style.transform = `${rotation}translate3d(${X * 55}px,${Y * 55}px,${Z * 55}px) ${orientation}`;
  });
}

function RubiksCube() {
  const cubeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cube = cubeRef.current;
    const story = cube?.closest<HTMLElement>(".story");
    const panel = cube?.closest<HTMLElement>(".story-sticky");
    if (!cube || !story || !panel) return;
    const cubies = cube.querySelectorAll<HTMLElement>(".cubie");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const initialHold = 520;
    const rhythm = [
      { turn: 380, pause: 165 }, { turn: 355, pause: 140 },
      { turn: 310, pause: 105 }, { turn: 320, pause: 235 },
      { turn: 390, pause: 150 },
    ];
    const duration = rhythm.reduce((total, step) => total + step.turn + step.pause, initialHold);
    let frame = 0;
    let lastProgress = -1;
    const update = () => {
      frame = 0;
      const travel = Math.max(1, story.offsetHeight - panel.offsetHeight);
      const progress = preference.matches ? 1 : Math.max(0, Math.min(1, -story.getBoundingClientRect().top / travel));
      if (progress === lastProgress) return;
      lastProgress = progress;
      let time = Math.max(0, progress * duration - initialHold);
      let completed = 0;
      for (const { turn, pause } of rhythm) {
        completed += Math.min(1, time / turn);
        time -= turn + pause;
        if (time <= 0) break;
      }
      poseCube(cubies, completed / scramble.length);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    const observer = new ResizeObserver(requestUpdate);
    observer.observe(story);
    observer.observe(panel);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    preference.addEventListener("change", requestUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      preference.removeEventListener("change", requestUpdate);
    };
  }, []);

  return (
    <div className="cube-scene">
      <div className="cube-wrap cube-wrap--assembling" role="img" aria-label="Cubo de Rubik 3 por 3 que se resuelve con giros de caras">
        <div className="cube-aura" />
        <div className="cube-shadow" />
        <div className="cube" ref={cubeRef}>
          {solvedCubies.map(({ X, Y, Z }) => (
            <div
              className="cubie"
              style={{ transform: `translate3d(${X * 55}px,${Y * 55}px,${Z * 55}px)` }}
              key={`${X}-${Y}-${Z}`}
            >
              <span className={`cubie-face cubie-front ${Z === 1 ? "sticker-cyan" : ""}`} />
              <span className={`cubie-face cubie-back ${Z === -1 ? "sticker-blue" : ""}`} />
              <span className={`cubie-face cubie-right ${X === 1 ? "sticker-violet" : ""}`} />
              <span className={`cubie-face cubie-left ${X === -1 ? "sticker-orange" : ""}`} />
              <span className={`cubie-face cubie-top ${Y === -1 ? "sticker-lime" : ""}`} />
              <span className={`cubie-face cubie-bottom ${Y === 1 ? "sticker-red" : ""}`} />
            </div>
          ))}
        </div>
        <span className="cube-orbit cube-orbit--one" />
        <span className="cube-orbit cube-orbit--two" />
      </div>
    </div>
  );
}

function BlackHole() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seed = 618;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const matter = Array.from({ length: 1280 }, () => ({
      angle: random() * Math.PI * 2,
      radius: 0.24 + Math.pow(random(), 0.62) * 0.25,
      size: 0.25 + random() * 1.45,
      speed: 0.018 + random() * 0.028,
      offset: (random() - 0.5) * 0.022,
      temperature: random(),
    }));
    const stars = Array.from({ length: 42 }, () => ({
      x: random(),
      y: random(),
      size: 0.25 + random() * 1.1,
      alpha: 0.1 + random() * 0.55,
    }));

    const rotatePoint = (x: number, y: number, angle: number) => ({
      x: x * Math.cos(angle) - y * Math.sin(angle),
      y: x * Math.sin(angle) + y * Math.cos(angle),
    });

    const draw = (time = 0) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width !== width || rect.height !== height) {
        width = rect.width;
        height = rect.height;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.49;
      const scale = Math.min(width, height);
      const diskRotation = -0.135;
      const elapsed = reduceMotion ? 0 : time * 0.00012;

      stars.forEach((star) => {
        const distance = Math.hypot(star.x - 0.5, star.y - 0.5);
        const lens = Math.max(0, 1 - Math.abs(distance - 0.23) * 10);
        context.beginPath();
        context.fillStyle = `rgba(177,190,232,${star.alpha + lens * 0.15})`;
        context.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
        context.fill();
      });

      const ambient = context.createRadialGradient(cx, cy, scale * 0.08, cx, cy, scale * 0.49);
      ambient.addColorStop(0, "rgba(255,207,148,.16)");
      ambient.addColorStop(0.35, "rgba(111,85,171,.11)");
      ambient.addColorStop(0.72, "rgba(37,52,112,.05)");
      ambient.addColorStop(1, "rgba(3,4,10,0)");
      context.fillStyle = ambient;
      context.fillRect(0, 0, width, height);

      const drawJet = (direction: number) => {
        const gradient = context.createLinearGradient(cx, cy, cx, cy + direction * scale * 0.46);
        gradient.addColorStop(0, "rgba(164,182,255,.13)");
        gradient.addColorStop(0.35, "rgba(91,116,213,.055)");
        gradient.addColorStop(1, "rgba(49,71,156,0)");
        context.save();
        context.translate(cx, cy);
        context.rotate(0.07);
        context.beginPath();
        context.moveTo(-scale * 0.012, 0);
        context.lineTo(-scale * 0.055, direction * scale * 0.46);
        context.lineTo(scale * 0.055, direction * scale * 0.46);
        context.lineTo(scale * 0.012, 0);
        context.closePath();
        context.fillStyle = gradient;
        context.filter = "blur(8px)";
        context.fill();
        context.restore();
      };
      drawJet(-1);
      drawJet(1);
      context.filter = "none";

      const holeRadius = scale * 0.162;
      const drawMatter = (front: boolean) => {
        context.save();
        context.globalCompositeOperation = "lighter";
        matter.forEach((particle) => {
          const theta = particle.angle + elapsed * particle.speed * 42;
          if ((Math.sin(theta) > 0) !== front) return;
          const radius = particle.radius * scale;
          const localX = Math.cos(theta) * radius;
          let localY = Math.sin(theta) * radius * 0.205 + particle.offset * scale;
          if (!front && Math.abs(localX) < holeRadius * 2.25) {
            const lensPosition = localX / (holeRadius * 2.25);
            const gravitationalLift = Math.sqrt(Math.max(0, 1 - lensPosition * lensPosition));
            localY -= gravitationalLift * holeRadius * (0.72 + particle.radius * 1.7);
          }
          const point = rotatePoint(localX, localY, diskRotation);
          const doppler = Math.pow((1 - Math.cos(theta)) / 2, 1.55);
          const innerHeat = 1 - (particle.radius - 0.24) / 0.25;
          const alpha = 0.07 + doppler * 0.68 + innerHeat * 0.2;
          const red = Math.round(188 + innerHeat * 67);
          const green = Math.round(90 + innerHeat * 142 + doppler * 23);
          const blue = Math.round(48 + innerHeat * 125 + doppler * 28);
          const tangent = rotatePoint(-Math.sin(theta), Math.cos(theta) * 0.205, diskRotation);
          const streak = particle.size * (2.2 + doppler * 3.5);

          context.beginPath();
          context.moveTo(cx + point.x, cy + point.y);
          context.lineTo(cx + point.x + tangent.x * streak, cy + point.y + tangent.y * streak);
          context.strokeStyle = `rgba(${red},${green},${blue},${Math.min(alpha, 0.92)})`;
          context.lineWidth = particle.size * (front ? 1 : 0.72);
          context.stroke();
        });
        context.restore();
      };

      drawMatter(false);

      context.save();
      context.translate(cx, cy);
      context.rotate(diskRotation);
      context.globalCompositeOperation = "lighter";
      for (let ring = 0; ring < 9; ring += 1) {
        const spread = ring * holeRadius * 0.035;
        context.beginPath();
        context.ellipse(
          0,
          -holeRadius * 0.06,
          holeRadius * 1.08 + spread,
          holeRadius * 1.15 + spread * 0.7,
          0,
          Math.PI * 1.05,
          Math.PI * 1.95,
        );
        context.strokeStyle = `rgba(255,${186 + ring * 5},${105 + ring * 7},${0.32 - ring * 0.024})`;
        context.lineWidth = Math.max(0.65, scale * (0.0042 - ring * 0.00028));
        context.shadowColor = "rgba(255,183,102,.75)";
        context.shadowBlur = ring < 3 ? scale * 0.018 : scale * 0.006;
        context.stroke();
        if (ring < 6) {
          context.beginPath();
          context.ellipse(
            0,
            holeRadius * 0.04,
            holeRadius * 1.06 + spread,
            holeRadius * 1.12 + spread * 0.65,
            0,
            Math.PI * 0.05,
            Math.PI * 0.95,
          );
          context.strokeStyle = `rgba(255,${155 + ring * 8},${70 + ring * 7},${0.19 - ring * 0.022})`;
          context.lineWidth = Math.max(0.5, scale * (0.0028 - ring * 0.00025));
          context.shadowBlur = scale * 0.004;
          context.stroke();
        }
      }
      context.restore();

      const rim = context.createRadialGradient(
        cx - holeRadius * 0.18,
        cy - holeRadius * 0.14,
        holeRadius * 0.8,
        cx,
        cy,
        holeRadius * 1.18,
      );
      rim.addColorStop(0, "#000");
      rim.addColorStop(0.82, "#000");
      rim.addColorStop(0.93, "rgba(3,3,7,.98)");
      rim.addColorStop(0.965, "rgba(255,220,177,.5)");
      rim.addColorStop(1, "rgba(108,118,198,0)");
      context.beginPath();
      context.fillStyle = rim;
      context.arc(cx, cy, holeRadius * 1.2, 0, Math.PI * 2);
      context.fill();

      drawMatter(true);

      const drawForegroundRibbons = () => {
        context.save();
        context.translate(cx, cy);
        context.rotate(diskRotation);
        context.globalCompositeOperation = "lighter";
        for (let line = 0; line < 72; line += 1) {
          const normalized = (line - 35.5) / 35.5;
          const jitter = Math.sin(line * 12.73) * scale * 0.0024;
          const vertical = normalized * scale * 0.038 + jitter;
          const brightness = 1 - Math.abs(normalized) * 0.62;
          context.beginPath();
          context.moveTo(-scale * 0.485, vertical * 2.2);
          context.bezierCurveTo(
            -scale * 0.27,
            vertical * 0.72 - scale * 0.006,
            scale * 0.24,
            vertical * 0.56 + scale * 0.004,
            scale * 0.485,
            vertical * 2,
          );
          context.strokeStyle = line % 5 === 0
            ? `rgba(255,247,218,${0.2 + brightness * 0.56})`
            : `rgba(255,${150 + Math.round(brightness * 90)},${70 + Math.round(brightness * 100)},${0.08 + brightness * 0.38})`;
          context.lineWidth = scale * (0.00055 + brightness * 0.0021);
          context.shadowColor = line % 4 === 0 ? "rgba(255,233,190,.9)" : "rgba(255,139,62,.55)";
          context.shadowBlur = line % 4 === 0 ? scale * 0.011 : scale * 0.004;
          context.stroke();
        }
        context.restore();
      };
      drawForegroundRibbons();

      const hotSpot = context.createRadialGradient(
        cx + scale * 0.3,
        cy - scale * 0.035,
        0,
        cx + scale * 0.3,
        cy - scale * 0.035,
        scale * 0.15,
      );
      hotSpot.addColorStop(0, "rgba(255,250,226,.34)");
      hotSpot.addColorStop(0.35, "rgba(255,186,98,.13)");
      hotSpot.addColorStop(1, "rgba(255,180,105,0)");
      context.fillStyle = hotSpot;
      context.fillRect(0, 0, width, height);

      if (!reduceMotion) animationFrame = window.requestAnimationFrame(draw);
    };

    draw();
    const resizeObserver = new ResizeObserver(() => {
      width = 0;
      height = 0;
      if (reduceMotion) draw(performance.now());
    });
    resizeObserver.observe(canvas);
    return () => {
      resizeObserver.disconnect();
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div className="black-hole-scene" aria-label="Interpretación artística del agujero negro ultramasivo TON 618">
      <canvas className="ton-canvas" ref={canvasRef} />
      <div className="ton-crosshair ton-crosshair--left"><span>EVENT HORIZON</span></div>
      <div className="ton-crosshair ton-crosshair--right"><span>ACCRETION DISK</span></div>
      <div className="black-hole-label">
        <span>TON 618</span>
        <small>66 BILLION SOLAR MASSES</small>
      </div>
    </div>
  );
}

function Ton618Shader() {
  const shaderCanvasRef = useRef<HTMLCanvasElement>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const canvas = shaderCanvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) {
      setUnavailable(true);
      return;
    }

    const vertexSource = `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, ton618FragmentSource);
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      setUnavailable(true);
      return;
    }
    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setUnavailable(true);
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setUnavailable(true);
      return;
    }
    gl.useProgram(program);

    const lensing = createLensingTexture(gl);
    const glare = lensing && createDiskGlare(gl, program, lensing);
    const buffer = gl.createBuffer();
    if (!lensing || !glare || !buffer) {
      gl.deleteBuffer(buffer);
      glare?.dispose();
      gl.deleteTexture(lensing);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setUnavailable(true);
      return;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, lensing);
    gl.uniform1i(gl.getUniformLocation(program, "lensing"), 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution");
    const time = gl.getUniformLocation(program, "time");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let elapsed = 0;
    let lastDraw: number | undefined;

    const draw = (seconds: number) => {
      gl.uniform1f(time, seconds);
      glare.update(seconds, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, 800 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      draw(motionPreference.matches ? 2.4 : elapsed);
    };
    const animate = (now: number) => {
      frame = window.requestAnimationFrame(animate);
      const delta = lastDraw === undefined ? 0 : now - lastDraw;
      if (lastDraw !== undefined && delta < 32) return;
      lastDraw = now;
      elapsed += Math.min(delta, 80) / 1000;
      draw(elapsed);
    };
    const syncPlayback = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      lastDraw = undefined;
      if (motionPreference.matches) draw(2.4);
      else if (visible && !document.hidden) frame = window.requestAnimationFrame(animate);
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    const resizeObserver = new ResizeObserver(resize);

    const showStillFrame = () => setUnavailable(true);
    canvas.addEventListener("webglcontextlost", showStillFrame);
    resize();
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    motionPreference.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      canvas.removeEventListener("webglcontextlost", showStillFrame);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      motionPreference.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      if (frame) window.cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      glare.dispose();
      gl.deleteTexture(lensing);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [unavailable]);

  return (
    <div
      className={`black-hole-scene ton-shader-scene${unavailable ? " ton-shader-scene--static" : ""}`}
      role="img"
      aria-label="TON 618, con un disco de gas inclinado cuya luz se curva alrededor de la sombra central"
    >
      {unavailable ? (
        <img className="ton-shader-canvas" src="/ton-618.webp" alt="" />
      ) : (
        <canvas ref={shaderCanvasRef} className="ton-shader-canvas" aria-hidden="true" />
      )}
      <div className="black-hole-label">
        <span>TON 618</span>
        <small>66 BILLION SOLAR MASSES</small>
      </div>
    </div>
  );
}

function LaptopScreen() {
  const project = projects[0];
  return (
    <div className="screen-stage" aria-label="Pantalla de desarrollo con código e información profesional">
      <div className="screen-halo" />
      <div className="laptop-model">
        <div className="laptop-lid">
          <div className="laptop-back" aria-hidden="true"><span>AP.</span></div>
          <div className="screen-shell">
            <div className="screen-camera" />
            <div className="ide-workspace">
              <div className="portfolio-demo" aria-label="Del HTML a la tarjeta del proyecto destacado">
                <div className="ide-bar" aria-hidden="true">
                  <div className="traffic-lights"><span /><span /><span /></div>
                  <span className="ide-tab">index.html</span>
                </div>
                <article className="preview-card">
                  <img className="preview-art" src="/portfolio-preview.webp" alt="" />
                  <div className="preview-lines">
                    <i className="preview-tag" aria-hidden="true">&lt;article&gt;</i>
                    <h3 className="preview-name"><i aria-hidden="true">&lt;h3&gt;</i>{project.title}<i aria-hidden="true">&lt;/h3&gt;</i></h3>
                    <div className="preview-action"><i aria-hidden="true">{`<a href="${project.resultUrl}">`}</i><a href={project.resultUrl}>Ver resultado</a><i aria-hidden="true">&lt;/a&gt;</i></div>
                    <i className="preview-tag" aria-hidden="true">&lt;/article&gt;</i>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </div>
        <div className="laptop-base" aria-hidden="true">
          <div className="laptop-keys">{Array.from({ length: 60 }, (_, key) => <span key={key} />)}</div>
          <div className="laptop-trackpad" />
        </div>
        <div className="screen-lip" aria-hidden="true" />
      </div>
    </div>
  );
}

function ProjectVisual({ accent, number }: { accent: string; number: string }) {
  if (accent === "portfolio") return <img className="featured-preview" src="/portfolio-preview.webp" alt="Portada del portfolio de Alejandro Polo con TON 618" />;
  return (
    <div className={`project-visual project-visual--${accent}`} aria-hidden="true">
      <span className="visual-grid" />
      {number === "01" && (
        <div className="chart">
          <i /><i /><i /><i /><i /><i />
        </div>
      )}
      {number === "02" && (
        <div className="editorial-mark">
          <span>N</span><i>STUDIO / 24</i>
        </div>
      )}
      {number === "03" && (
        <div className="pulse-mark">
          <i /><i /><i />
        </div>
      )}
      <span className="visual-index">{number}</span>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("inicio");
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number]>(projects[0]);
  const pageRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const transitionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sections = [...navItems.map(([, id]) => id), "contacto"]
      .reverse().map((id) => document.getElementById(id));
    const transition = transitionRef.current;
    const preview = transition?.querySelector<HTMLElement>(".portfolio-demo");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const clamp = (value: number) => Math.max(0, Math.min(1, value));
      const current = sections.find((section) => section && section.getBoundingClientRect().top <= window.innerHeight * 0.35);
      setActiveSection(current?.id ?? "inicio");
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      pageRef.current?.style.setProperty("--reading-progress", String(clamp(window.scrollY / Math.max(1, distance))));
      if (!transition) return;
      const travel = Math.max(1, transition.offsetHeight - window.innerHeight);
      const top = transition.getBoundingClientRect().top;
      const approach = clamp(1 - top / (window.innerHeight * .65));
      const progress = clamp(-top / travel);
      const opening = clamp(progress / .27);
      const lidAngle = -88 + 23 * approach + 81 * (1 - (1 - opening) ** 3);
      transition.style.setProperty("--lid-angle", `${lidAngle}deg`);
      transition.style.setProperty("--screen-light", String(clamp((progress - .27) / .09)));
      transition.style.setProperty("--profile-mix", String(clamp((progress - .59) / .15)));
      if (preview) {
        preview.toggleAttribute("data-finished", progress >= .74);
        preview.inert = progress < .74;
      }
      transition.style.setProperty("--stage-progress", String(progress));
    };
    const requestMeasure = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", requestMeasure, { passive: true });
    window.addEventListener("resize", requestMeasure);
    motionPreference.addEventListener("change", requestMeasure);
    return () => {
      window.removeEventListener("scroll", requestMeasure);
      window.removeEventListener("resize", requestMeasure);
      motionPreference.removeEventListener("change", requestMeasure);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main ref={pageRef}>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <nav className={activeSection === "inicio" ? "nav" : "nav nav--scrolled"} aria-label="Navegación principal" onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          event.currentTarget.querySelector<HTMLButtonElement>(".menu-button")?.focus();
        }
      }}>
        <a className="logo" href="#inicio" aria-label="Ir al inicio" onClick={() => setMenuOpen(false)}>
          <span>A</span>P<span>.</span>
        </a>
        <button
          type="button"
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          <span /><span />
        </button>
        <div id="main-navigation" className={menuOpen ? "nav-links nav-links--open" : "nav-links"}>
          {navItems.map(([label, id]) => (
            <a key={id} href={`#${id}`} aria-current={id === activeSection ? "location" : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a className="mobile-contact" href="#contacto" aria-current={activeSection === "contacto" ? "location" : undefined} onClick={() => setMenuOpen(false)}>Hablemos <ArrowUpRight size={14} /></a>
        </div>
        <a className="nav-cta" href="#contacto">
          Hablemos <ArrowUpRight size={16} />
        </a>
      </nav>

      <section className="hero" id="inicio" tabIndex={-1}>
        <div className="hero-noise" />
        <div className="hero-copy" id="contenido" tabIndex={-1}>
          <p className="eyebrow"><span /> Disponible para nuevos retos</p>
          <h1>Alejandro Polo</h1>
          <p className="hero-role">Desarrollador frontend<br />y diseñador digital <span>en formación.</span></p>
          <p className="hero-description">
            Diseño ideas. Resuelvo lo complejo. Convierto problemas en experiencias claras, útiles y memorables.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#proyectos">
              Ver proyectos <ArrowUpRight />
            </a>
            <a className="text-link" href="#sobre-mi">Sobre mí <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div className="hero-object"><Ton618Shader /></div>
        <div className="hero-meta">
          <span>PORTFOLIO / 2025</span>
          <span>SCROLL PARA EXPLORAR</span>
        </div>
        <a className="scroll-cue" href="#sobre-mi" aria-label="Continuar a Sobre mí">
          <i />
        </a>
      </section>

      <section className="story" id="sobre-mi" tabIndex={-1}>
        <div className="story-sticky">
          <div className="story-index">01 / SOBRE MÍ</div>
          <div className="story-cube"><RubiksCube /></div>
          <div className="story-copy">
            <p className="eyebrow">PIEZA A PIEZA</p>
            <h2>La complejidad no me asusta.<br /><span>Me invita a mirar mejor.</span></h2>
            <p>
              Estudio desarrollo y diseño porque me fascina el punto donde la lógica
              se encuentra con la creatividad. Desarmo cada reto, entiendo sus piezas
              y construyo una solución que se siente inevitable.
            </p>
            <div className="stat-row">
              <div><strong>2+</strong><span>Años creando</span></div>
              <div><strong>12</strong><span>Proyectos lanzados</span></div>
              <div><strong>∞</strong><span>Curiosidad</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="transition-section" aria-labelledby="development-title" ref={transitionRef}>
        <div className="transition-sticky">
          <div className="transition-copy">
            <h2 id="development-title">De la idea al código</h2>
            <a className="transition-skip text-link" href="#lo-que-hago">Ir a «Lo que hago» <span aria-hidden="true">↓</span></a>
          </div>
          <LaptopScreen />
          <div className="transition-progress" aria-hidden="true"><span /></div>
        </div>
      </section>

              <article className="services-profile" id="lo-que-hago" tabIndex={-1} aria-labelledby="profile-title">
                <h3 className="profile-kicker" id="profile-title">Lo que hago</h3>
                <p className="profile-lead">Convierto ideas en productos <span>digitales.</span></p>
                <p className="profile-copy">
                  Diseño y desarrollo interfaces donde cada decisión tiene una razón:
                  claras para las personas, sólidas por dentro y memorables por fuera.
                </p>
                <div className="profile-services">
                  <div><span>01</span><strong>Frontend Development</strong><small>React · TypeScript · Next.js</small></div>
                  <div><span>02</span><strong>Product Design</strong><small>UI/UX · Prototipos · Sistemas</small></div>
                  <div><span>03</span><strong>Creative Motion</strong><small>Interacción · Storytelling · 3D</small></div>
                </div>
                <div className="profile-status"><i /> Disponible para colaborar</div>
              </article>

      <section className="projects-section" id="proyectos" tabIndex={-1}>
        <div className="section-header">
          <div>
            <h2>Proyectos <span>seleccionados</span></h2>
          </div>
          <p>Una selección de productos digitales, interfaces y experimentos donde estrategia, diseño y código trabajan juntos.</p>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <article className={project.accent === "portfolio" ? "project-card featured-project" : "project-card"} key={project.title}>
              <ProjectVisual accent={project.accent} number={project.number} />
              <div className="project-info">
                <div className="project-topline">
                  <span>{project.type}</span>
                </div>
                <div className="project-heading">
                  <h3>{project.title}</h3>
                  {project.resultUrl && <a className="project-result" href={project.resultUrl}>Ver resultado <ArrowUpRight size={15} /></a>}
                </div>
                <p>{project.description}</p>
                <ul className="project-tech" aria-label="Tecnologías">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                <div className="project-footer">
                  <button type="button" aria-label={`Ver detalles de ${project.title}`} onClick={() => {
                    setSelectedProject(project);
                    dialogRef.current?.showModal();
                  }}>Ver ficha <ArrowUpRight size={15} /></button>
                  {!project.resultUrl && <span>Resultado sin enlace</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
        <a className="all-projects" href="https://github.com/" target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight />
        </a>
      </section>

      <section className="skills-section" id="habilidades" tabIndex={-1}>
        <div className="skills-title">
          <p className="eyebrow">03 / HERRAMIENTAS</p>
          <h2>Lo que uso para<br /><span>hacer que suceda.</span></h2>
        </div>
        <div className="skills-list">
          {skills.map(([number, title, detail]) => (
            <div className="skill-row" key={title}>
              <span>{number}</span><h3>{title}</h3><p>{detail}</p><ArrowUpRight />
            </div>
          ))}
        </div>
      </section>

      <footer id="contacto" tabIndex={-1}>
        <div className="footer-orb" />
        <p className="eyebrow">¿TIENES UNA IDEA?</p>
        <h2>Hagamos algo<br /><span>increíble.</span></h2>
        <a className="footer-mail" href="mailto:hola@alejandropolo.dev">hola@alejandropolo.dev <ArrowUpRight size={28} /></a>
        <div className="footer-bottom">
          <span>© 2025 Alejandro Polo — Diseñado y desarrollado con intención.</span>
          <div className="social-links">
            <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a>
            <a href="https://linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
          </div>
          <a className="back-to-top" href="#inicio">Volver arriba ↑</a>
        </div>
      </footer>
      <dialog className="project-dialog" ref={dialogRef} aria-labelledby="project-title" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className="dialog-content">
          <ProjectVisual accent={selectedProject.accent} number={selectedProject.number} />
          <form method="dialog"><button className="dialog-close" aria-label="Cerrar detalles" autoFocus>×</button></form>
          <div className="dialog-copy">
            <p className="eyebrow">{selectedProject.type}</p>
            <h2 id="project-title">{selectedProject.title}</h2>
            <p>{selectedProject.description}</p>
            <ul aria-label="Tecnologías">{selectedProject.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
            <p className="dialog-result">{selectedProject.resultUrl
              ? <a href={selectedProject.resultUrl}>Ver resultado ↗</a>
              : "Resultado sin enlace"}</p>
          </div>
        </div>
      </dialog>
    </main>
  );
}
