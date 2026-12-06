import { useEffect, useRef, useState } from "react";
import { createDiskGlare, ton618FragmentSource } from "./ton618Disk";
import { createLensingTexture } from "./ton618Lensing";

const navItems = [
  ["Inicio", "inicio"],
  ["Sobre mí", "sobre-mi"],
  ["Proyectos", "proyectos"],
  ["Habilidades", "habilidades"],
];

const githubProfile = "https://github.com/polodiazalejandro2-coder";
const contactEmail = "alejandropolodiaz41@gmail.com";
const contactPhone = "+34623408941";
const rallyCar = { title: "BMW M3 E30", image: "img/rally-car-bmw-m3.png", alt: "BMW M3 E30 de rally" };

type Project = {
  title: string;
  description: string;
  tags: string[];
  type: string;
  repoUrl: string;
  resultUrl?: string;
  image?: { src: string; alt: string };
};

const projects: Project[] = [
  {
    title: "MCP Motorsport",
    description: "Sitio de automovilismo con secciones de Fórmula 1 y rally, navegación adaptable y fichas de coches.",
    tags: ["HTML", "CSS", "JavaScript"],
    type: "Sitio web",
    repoUrl: `${githubProfile}/MCP_motorsport`,
    resultUrl: "https://polodiazalejandro2-coder.github.io/MCP_motorsport/",
    image: { src: `/${rallyCar.image}`, alt: rallyCar.alt },
  },
  {
    title: "TV-Music",
    description: "Reproductor web con lista de canciones y un televisor 3D que reacciona al audio.",
    tags: ["JavaScript", "Three.js", "Howler.js"],
    type: "Audio interactivo",
    repoUrl: `${githubProfile}/TV-Music`,
  },
  {
    title: "Flask-CRM",
    description: "Aplicación de equipo para gestionar reservas e inventario en restaurantes. Colaboré en la interfaz y el entorno de desarrollo.",
    tags: ["JavaScript", "Java", "Spring Boot", "MySQL"],
    type: "Proyecto en equipo",
    repoUrl: `${githubProfile}/Flask-CRM`,
  },
];

const skills = [
  ["01", "Diseño de interfaces", "Figma para diseñar las pantallas antes de escribir el código."],
  ["02", "Desarrollo web", "React, TypeScript y CSS para construir las secciones de este portfolio."],
  ["03", "Gráficos", "WebGL para dibujar el disco de gas que ves en la portada."],
  ["04", "Entornos", "Docker Compose para poner en marcha los servicios de Flask-CRM."],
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
  const car = rallyCar;
  return (
    <div className="screen-stage" aria-label="Pantalla de desarrollo con código e información profesional">
      <div className="screen-halo" />
      <div className="laptop-model">
        <div className="laptop-lid">
          <div className="laptop-back" aria-hidden="true"><span>AP.</span></div>
          <div className="screen-shell">
            <div className="screen-camera" />
            <div className="ide-workspace">
              <div className="portfolio-demo" aria-label="Del HTML a la ficha de rally de MCP Motorsport">
                <div className="ide-bar" aria-hidden="true">
                  <div className="traffic-lights"><span /><span /><span /></div>
                  <span className="ide-tab">rally.html</span>
                </div>
                <a className="rally-site-link" href={project.resultUrl} target="_blank" rel="noreferrer">
                  {project.title}<ArrowUpRight size={14} />
                </a>
                <article className="preview-card car-card">
                  <img className="preview-art" src={`/${car.image}`} alt={car.alt} loading="lazy" decoding="async" />
                  <div className="preview-lines">
                    <i className="preview-tag" aria-hidden="true">&lt;article class="car-card"&gt;</i>
                    <i className="preview-tag" aria-hidden="true">{`  <img src="${car.image}"`}</i>
                    <i className="preview-tag" aria-hidden="true">{`       alt="${car.alt}">`}</i>
                    <h3 className="preview-name"><i aria-hidden="true">{"  <h3>"}</i>{car.title}<i aria-hidden="true">&lt;/h3&gt;</i></h3>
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

function ProjectVisual({ image }: { image: Project["image"] }) {
  if (!image) return null;
  return (
    <div className="project-visual project-visual--rally">
      <img className="featured-preview" src={image.src} alt={image.alt} loading="lazy" decoding="async" />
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
  const projectTrackRef = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState(0);
  const projectDrag = useRef<{ pointer: number; x: number; scroll: number; moved: boolean } | null>(null);

  const updateProjectPerspective = (track: HTMLDivElement) => {
    const center = track.scrollLeft + track.clientWidth / 2;
    const slides = Array.from(track.querySelectorAll<HTMLElement>(".project-slide"));
    let nearest = 0;
    let minDistance = Infinity;
    slides.forEach((slide, index) => {
      const distance = slide.offsetLeft + slide.offsetWidth / 2 - center;
      const turn = Math.max(-1, Math.min(1, distance / slide.offsetWidth));
      slide.style.setProperty("--card-turn", String(turn));
      slide.style.setProperty("--card-distance", String(Math.abs(turn)));
      if (Math.abs(distance) < minDistance) {
        nearest = index;
        minDistance = Math.abs(distance);
      }
    });
    setActiveProject(nearest);
    return nearest;
  };

  useEffect(() => {
    const track = projectTrackRef.current;
    if (!track) return;
    const update = () => updateProjectPerspective(track);
    const observer = new ResizeObserver(update);
    observer.observe(track);
    update();
    return () => observer.disconnect();
  }, []);

  const goToProject = (index: number) => {
    const track = projectTrackRef.current;
    const card = track?.children[index];
    if (!track || !card) return;
    const frame = track.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    track.scrollTo({ left: track.scrollLeft + box.left + (box.width - frame.width) / 2 - frame.left });
  };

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
          <p className="eyebrow">Portfolio personal</p>
          <h1>Alejandro Polo</h1>
          <p className="hero-role">Estudio informática.<br /><span>Desarrollo para la web.</span></p>
          <p className="hero-description">
            Aquí reúno mis proyectos de automovilismo, música y gestión, junto con los experimentos visuales de este portfolio.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#proyectos">
              Ver proyectos <ArrowUpRight />
            </a>
            <a className="text-link" href="#sobre-mi">Sobre mí <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div className="hero-object"><Ton618Shader /></div>
        <a className="scroll-cue" href="#sobre-mi" aria-label="Continuar a Sobre mí">
          <i />
        </a>
      </section>

      <section className="story" id="sobre-mi" tabIndex={-1} aria-labelledby="sobre-mi-title">
        <div className="story-sticky">
          <div className="story-index">01 / SOBRE MÍ</div>
          <div className="story-cube"><RubiksCube /></div>
          <div className="story-copy">
            <h2 id="sobre-mi-title">Mi formación,<br /><span>en la práctica.</span></h2>
            <p>
              En MCP Motorsport trabajé en una web de automovilismo. En Flask-CRM colaboré con mi equipo
              en la interfaz y el entorno de desarrollo de una aplicación para restaurantes.
            </p>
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
        <h2 className="profile-kicker" id="profile-title">Lo que hago</h2>
        <p className="profile-lead">Diseño y programo <span>interfaces web.</span></p>
        <div className="profile-services">
          <div><strong>Diseñar</strong><small>Antes de programar este portfolio, dibujé sus pantallas en Figma.</small></div>
          <div><strong>Dar movimiento</strong><small>El cubo de Rubik gira por capas a medida que recorres la página.</small></div>
          <div><strong>Preparar entornos</strong><small>En Flask-CRM colaboré en la configuración del entorno que usa el equipo.</small></div>
        </div>
      </article>

      <section className="projects-section" id="proyectos" tabIndex={-1} aria-labelledby="projects-title">
        <div className="section-header">
          <h2 id="projects-title">Proyectos</h2>
          <div className="project-controls" role="group" aria-label="Navegar por los proyectos">
            <button type="button" aria-label="Proyecto anterior" aria-controls="project-track" aria-disabled={activeProject === 0} onClick={() => goToProject(activeProject - 1)}>←</button>
            <span className="project-count" aria-live="polite" aria-atomic="true">
              <span className="sr-only">Proyecto </span>{activeProject + 1} / {projects.length}
            </span>
            <button type="button" aria-label="Proyecto siguiente" aria-controls="project-track" aria-disabled={activeProject === projects.length - 1} onClick={() => goToProject(activeProject + 1)}>→</button>
          </div>
        </div>
        <div
          className="project-track"
          id="project-track"
          ref={projectTrackRef}
          role="group"
          aria-label="Carrusel de proyectos"
          tabIndex={0}
          onScroll={({ currentTarget }) => updateProjectPerspective(currentTarget)}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse" || event.button !== 0 ||
                (event.target as Element).closest("a, button")) return;
            projectDrag.current = { pointer: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false };
          }}
          onPointerMove={(event) => {
            const drag = projectDrag.current;
            if (!drag || drag.pointer !== event.pointerId || event.buttons !== 1) return;
            const distance = event.clientX - drag.x;
            if (!drag.moved && Math.abs(distance) < 6) return;
            const track = event.currentTarget;
            if (!drag.moved) {
              drag.moved = true;
              track.setPointerCapture(event.pointerId);
              track.dataset.dragging = "true";
            }
            track.scrollLeft = drag.scroll - distance;
          }}
          onPointerUp={({ currentTarget: track }) => {
            const drag = projectDrag.current;
            projectDrag.current = null;
            if (!drag?.moved) return;
            delete track.dataset.dragging;
            goToProject(updateProjectPerspective(track));
          }}
          onLostPointerCapture={({ currentTarget: track }) => {
            projectDrag.current = null;
            delete track.dataset.dragging;
          }}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
            const targets: Record<string, number> = {
              ArrowLeft: activeProject - 1, ArrowRight: activeProject + 1, Home: 0, End: projects.length - 1,
            };
            const index = targets[event.key];
            if (index === undefined) return;
            event.preventDefault();
            goToProject(index);
          }}
        >
          {projects.map((project, index) => (
            <article className="project-slide" key={project.title} data-active={index === activeProject}>
              <div className="project-card collectible-card">
                <div className="project-topline">{project.type}</div>
                {project.image ? <ProjectVisual image={project.image} /> : (
                  <div className={`card-art ${index === 1 ? "card-art--audio" : "card-art--crm"}`} aria-hidden="true">
                    <div className="card-illustration"><i /><i /><i /><i /><i /></div>
                  </div>
                )}
                <div className="project-info">
                  <div className="project-heading">
                    <h3>{project.title}</h3>
                  </div>
                  <p>{project.description}</p>
                  <ul className="project-tech" aria-label="Tecnologías">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                  <div className="project-footer">
                    <a className="card-primary" href={project.resultUrl ?? project.repoUrl} target="_blank" rel="noreferrer">
                      {project.resultUrl ? "Ver sitio" : "Ver código"}
                    </a>
                    <button type="button" aria-label={`Ver detalles de ${project.title}`} onClick={() => {
                      setSelectedProject(project);
                      dialogRef.current?.showModal();
                    }}>Ver ficha</button>
                    {project.resultUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">Ver código</a>}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
        <a className="all-projects" href={githubProfile} target="_blank" rel="noreferrer">
          Mi perfil en GitHub <ArrowUpRight />
        </a>
      </section>

      <section className="skills-section" id="habilidades" tabIndex={-1} aria-labelledby="skills-title">
        <div className="skills-title">
          <h2 id="skills-title">Herramientas<br /><span>que utilizo.</span></h2>
        </div>
        <ol className="skills-list">
          {skills.map(([number, title, detail]) => (
            <li className="skill-row" key={title}>
              <span aria-hidden="true">{number}</span><h3>{title}</h3><p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer id="contacto" tabIndex={-1}>
        <div className="footer-orb" />
        <p className="eyebrow">Contacto</p>
        <h2>Trae la idea.<br /><span>Yo enciendo el reactor.</span></h2>
        <address className="footer-contact">
          <a className="footer-mail" href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <a className="footer-mail" href={`tel:${contactPhone}`}>+34 623 408 941</a>
        </address>
        <div className="footer-bottom">
          <span>© Alejandro Polo</span>
          <div className="social-links">
            <a href={githubProfile} target="_blank" rel="noreferrer" aria-label="Perfil de Alejandro Polo en GitHub"><GitHubIcon /></a>
          </div>
          <a className="back-to-top" href="#inicio">Volver arriba ↑</a>
        </div>
      </footer>
      <dialog className="project-dialog" ref={dialogRef} aria-labelledby="project-title" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className="dialog-content">
          <ProjectVisual image={selectedProject.image} />
          <form method="dialog"><button className="dialog-close" aria-label="Cerrar detalles" autoFocus>×</button></form>
          <div className="dialog-copy">
            <p className="eyebrow">{selectedProject.type}</p>
            <h2 id="project-title">{selectedProject.title}</h2>
            <p>{selectedProject.description}</p>
            <ul aria-label="Tecnologías">{selectedProject.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
            <div className="dialog-result">
              {selectedProject.resultUrl && <a href={selectedProject.resultUrl} target="_blank" rel="noreferrer">Ver sitio</a>}
              <a href={selectedProject.repoUrl} target="_blank" rel="noreferrer">Ver código</a>
            </div>
          </div>
        </div>
      </dialog>
    </main>
  );
}
