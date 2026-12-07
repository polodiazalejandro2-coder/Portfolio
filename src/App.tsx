/// <reference types="vite/client" />

import { useEffect, useRef, useState } from "react";
import { createDiskGlare, ton618FragmentSource } from "./ton618Disk";
import { createLensingTexture } from "./ton618Lensing";
import { useProjectRing } from "./useProjectRing";
import { useBadgeMotion } from "./useBadgeMotion";

const navItems = [
  ["Inicio", "inicio"],
  ["Sobre mí", "sobre-mi"],
  ["Proyectos", "proyectos"],
  ["Habilidades", "habilidades"],
];

const githubProfile = "https://github.com/polodiazalejandro2-coder";
const linkedinProfile = "https://www.linkedin.com/in/alejandro-polo-diaz-38a1273a8/";
const instagramProfile = "https://www.instagram.com/alejandropold/";
const contactEmail = "alejandropolodiaz41@gmail.com";
const contactPhone = "+34623408941";

type ProjectImage = { src: string; alt: string };

type Project = {
  title: string;
  description: string;
  tags: string[];
  type: string;
  repoUrl: string;
  resultUrl?: string;
  image: ProjectImage;
};

const projects: Project[] = [
  {
    title: "MCP Motorsport",
    description: "Web responsive sobre Fórmula 1 y rally, con secciones de pilotos, coches y contacto.",
    tags: ["HTML", "CSS", "JavaScript"],
    type: "Sitio web",
    repoUrl: `${githubProfile}/MCP_motorsport`,
    resultUrl: "https://polodiazalejandro2-coder.github.io/MCP_motorsport/",
    image: {
      src: `${import.meta.env.BASE_URL}img/mcp-motorsport-pilotos-tarjeta.webp`,
      alt: "Sección Pilotos de MCP Motorsport con retratos de Senna, Lauda y Schumacher",
    },
  },
  {
    title: "TV Howler",
    description: "Reproductor web con un televisor retro en 3D que reacciona al audio.",
    tags: ["JavaScript", "Three.js", "Howler.js"],
    type: "Audio interactivo",
    repoUrl: `${githubProfile}/TV-Music`,
    image: {
      src: `${import.meta.env.BASE_URL}img/tv-howler-televisor-retro-tarjeta.webp`,
      alt: "Televisor retro en 3D de TV Howler, con la portada de la canción en pantalla",
    },
  },
  {
    title: "Flask-CRM",
    description: "Aplicación de gestión para restaurantes desarrollada en equipo. Gestioné las ramas del repositorio con Git y realicé pruebas de funcionamiento.",
    tags: ["JavaScript", "Java", "Spring Boot", "MySQL"],
    type: "Proyecto en equipo",
    repoUrl: `${githubProfile}/Flask-CRM`,
    image: {
      src: `${import.meta.env.BASE_URL}img/flask-crm-repositorio-equipo-tarjeta.webp`,
      alt: "Página principal del repositorio del equipo Flask-CRM en GitHub con el selector de ramas",
    },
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


const badgePortrait = Object.values(import.meta.glob<string>("./assets/alejandro-polo.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}))[0];

function DeveloperBadge() {
  const stageRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<SVGGElement>(null);
  useBadgeMotion(stageRef, holderRef, cordRef);

  return (
    <div className="badge-stage" ref={stageRef}>
      <svg className="badge-lanyard" aria-hidden="true">
        <defs>
          <pattern id="strap-weave" width="6" height="4" patternUnits="userSpaceOnUse">
            <path d="m-2 0 3 2 3-2 3 2 M-2 4l3-2 3 2 3-2" fill="none" stroke="#48464a" strokeWidth=".8" />
          </pattern>
        </defs>
        <g ref={cordRef} opacity="0" fill="none" strokeLinecap="butt" strokeLinejoin="round">
          <path stroke="#454246" strokeWidth="25" />
          <path stroke="#171719" strokeWidth="23" />
          <path stroke="url(#strap-weave)" strokeWidth="21" />
        </g>
      </svg>
      <div className="badge-holder" ref={holderRef}>
        <span className="badge-clasp" aria-hidden="true" />
        <div className="badge-face">
          <img className="badge-art" src={badgePortrait ?? `${import.meta.env.BASE_URL}ton-618.webp`}
            alt={badgePortrait ? "Retrato de Alejandro Polo" : "TON 618 en la acreditación de Alejandro Polo"} draggable={false} />
          <span className="badge-sheen" aria-hidden="true" />
          <span className="badge-handle">@alejandropold</span>
        </div>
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
        <img className="ton-shader-canvas" src={`${import.meta.env.BASE_URL}ton-618.webp`} alt="" />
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


function ProjectVisual({ image }: { image: ProjectImage }) {
  return (
    <div className="project-visual">
      <img className="featured-preview" src={image.src} alt={image.alt} loading="lazy" decoding="async" />
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("inicio");
  const pageRef = useRef<HTMLElement>(null);
  const contactTitleRef = useRef<HTMLHeadingElement>(null);
  const projectSlots = [...projects, ...projects];
  const { stageRef, ringRef, frontSlot, advance } = useProjectRing(projectSlots.length);
  const activeProject = frontSlot % projects.length;

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: "instant" });
  }, []);

  useEffect(() => {
    const title = contactTitleRef.current;
    if (!title) return;
    const observer = new IntersectionObserver(([entry]) => {
      title.toggleAttribute("data-in-view", entry.isIntersecting && entry.intersectionRatio >= .6);
    }, { threshold: .6 });
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = [...navItems.map(([, id]) => id), "contacto"]
      .reverse().map((id) => document.getElementById(id));
    let frame = 0;
    const measure = () => {
      frame = 0;
      const clamp = (value: number) => Math.max(0, Math.min(1, value));
      const current = sections.find((section) => section && section.getBoundingClientRect().top <= window.innerHeight * 0.35);
      setActiveSection(current?.id ?? "inicio");
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      pageRef.current?.style.setProperty("--reading-progress", String(clamp(window.scrollY / Math.max(1, distance))));
    };
    const requestMeasure = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", requestMeasure, { passive: true });
    window.addEventListener("resize", requestMeasure);
    return () => {
      window.removeEventListener("scroll", requestMeasure);
      window.removeEventListener("resize", requestMeasure);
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
        <a className="nav-cta" href="#contacto" aria-current={activeSection === "contacto" ? "location" : undefined}>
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
        <div className="story-layout">
          <DeveloperBadge />
          <div className="story-copy">
            <div className="story-index">01 / SOBRE MÍ</div>
            <h2 id="sobre-mi-title">Mi formación,<br /><span>en la práctica.</span></h2>
            <p>
              En MCP Motorsport trabajé en una web de automovilismo. En Flask-CRM colaboré con mi equipo
              en la interfaz y el entorno de desarrollo de una aplicación para restaurantes.
            </p>
          </div>
        </div>
      </section>


      <section className="projects-section" id="proyectos" tabIndex={-1} aria-labelledby="projects-title">
        <div className="section-header">
          <h2 id="projects-title">Proyectos</h2>
          <p className="project-hint" id="project-hint">
            <span className="project-hint-mouse">Arrastra con el ratón para girar</span>
            <span className="project-hint-touch">Desliza para girar</span>
            <span className="sr-only">. Con el teclado, usa las flechas izquierda y derecha.</span>
          </p>
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          Proyecto {activeProject + 1} de {projects.length}. {projects[activeProject].title}
        </p>
        <div
          className="project-track"
          id="project-track"
          ref={stageRef}
          role="group"
          aria-label="Carrusel de proyectos"
          aria-describedby="project-hint"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            if (event.target !== event.currentTarget) event.currentTarget.focus({ preventScroll: true });
            advance(event.key === "ArrowRight" ? 1 : -1);
          }}
        >
          <div className="project-ring" ref={ringRef}>
            {projectSlots.map((project, slot) => (
              <article
                className="project-slide"
                key={slot}
                data-active={slot === frontSlot}
                inert={slot !== frontSlot}
                style={{ transform: `rotateY(${slot * 360 / projectSlots.length}deg) translateZ(var(--ring-radius))` }}
              >
                <div className="project-card collectible-card">
                  <ProjectVisual image={project.image} />
                  <div className="project-info">
                    <div className="project-heading">
                      <p className="project-topline">{project.type}</p>
                      <h3>{project.title}</h3>
                    </div>
                    <p>{project.description}</p>
                    <ul className="project-tech" aria-label="Tecnologías">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                    <div className="project-footer">
                      {project.resultUrl && <a className="card-primary" href={project.resultUrl} target="_blank" rel="noreferrer">Ver sitio</a>}
                      <a className={project.resultUrl ? undefined : "card-primary"} href={project.repoUrl} target="_blank" rel="noreferrer">Ver código</a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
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

      <footer id="contacto" tabIndex={-1} aria-labelledby="contact-title">
        <div className="footer-orb" />
        <h2 id="contact-title" ref={contactTitleRef}>
          Hablemos<span className="contact-glitch" data-text="Hablemos" aria-hidden="true" />
        </h2>
        <address className="footer-contact">
          <a className="footer-mail" href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <a className="footer-mail" href={`tel:${contactPhone}`}>+34 623 408 941</a>
          <div className="footer-profiles">
            <a href={githubProfile} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1.01 1.73 2.64 1.23 3.28.94.1-.73.39-1.23.71-1.51-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.75 10.75 0 0 1 5.63 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.7.12 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.64 5.27-5.15 5.55.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
              </svg>
            </a>
            <a href={linkedinProfile} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M5.2 3a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM3.4 8.7H7V21H3.4zM9.6 8.7h3.5v1.7h.05c.49-.92 1.69-1.96 3.47-1.96 3.72 0 4.4 2.45 4.4 5.63V21h-3.64v-6.15c0-1.47-.03-3.36-2.04-3.36-2.05 0-2.36 1.6-2.36 3.26V21H9.6z" />
              </svg>
            </a>
            <a href={instagramProfile} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.4" cy="6.6" r="1.05" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </address>
      </footer>
    </main>
  );
}
