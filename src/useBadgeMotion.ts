import { CatmullRomCurve3 } from "three/src/extras/curves/CatmullRomCurve3.js";
import { Vector3 } from "three/src/math/Vector3.js";
import { type RefObject, useLayoutEffect } from "react";

type Point = { x: number; y: number };

const claspOffset = 15;
const gravity = 1450;

function rotate(point: Point, angle: number): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}

export function useBadgeMotion(
  stageRef: RefObject<HTMLDivElement | null>,
  holderRef: RefObject<HTMLDivElement | null>,
  cordRef: RefObject<SVGGElement | null>,
) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const holder = holderRef.current;
    const cord = cordRef.current;
    const section = stage?.closest(".story");
    const copy = section?.querySelector(".story-copy");
    if (!stage || !holder || !cord || !section || !copy) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)");
    const paths = Array.from(cord.querySelectorAll("path"));
    let length = 1;
    let restY = 0;
    let anchorY = 0;
    let centerX = 0;
    let rightEdge = 0;
    let leftEdge = 0;
    let entered = false;
    let frame = 0;
    let lastTime = 0;
    let angle = 0;
    let spin = 0;
    let position: Point = { x: 0, y: 0 };
    let velocity: Point = { x: 0, y: 0 };
    let drag: { id: number; local: Point; start: Point; angle: number; time: number } | null = null;

    // Planar adaptation of React Bits Lanyard's four joints and tension-only constraints.
    const joints = Array.from({ length: 5 }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const controls = joints.map(() => new Vector3());
    const curve = new CatmullRomCurve3(controls, false, "chordal");
    const sample = new Vector3();
    let cordTime = performance.now();

    function resetCord(fold: number) {
      joints.forEach((joint, i) => {
        const t = i / 4;
        joint.x = position.x * t + fold * Math.sin(Math.PI * t);
        joint.y = position.y * t;
        joint.vx = joint.vy = 0;
        controls[i].set(joint.x, joint.y, 0);
      });
      cordTime = performance.now();
    }

    function paint() {
      const endY = anchorY + position.y;
      holder!.style.transform = `translate(${position.x}px, ${endY - restY}px) rotate(${angle}rad)`;
      const twist = Math.max(-22, Math.min(22, angle * 29 + velocity.x * .025));
      holder!.style.setProperty("--badge-twist", `${twist}deg`);
      const incidence = Math.tanh(twist / 15 + position.x / length + (length - position.y) / length * .6);
      holder!.style.setProperty("--sheen-center", `${48 + incidence * 45}%`);
      holder!.style.setProperty("--sheen-opacity", String(Math.min(.65, Math.abs(incidence) * .85)));
      const ribbonWidth = 25 * Math.cos(Math.min(1.25, Math.abs(angle) * 1.9 + Math.abs(velocity.x) / 1400));
      paths.forEach((path, i) => path.setAttribute("stroke-width", String(ribbonWidth * (1 - i * .08))));
      const now = performance.now();
      const elapsed = Math.min(.04, (now - cordTime) / 1000);
      cordTime = now;
      const steps = Math.max(1, Math.ceil(elapsed * 180));
      const dt = elapsed / steps;
      Object.assign(joints[4], position);
      for (let step = 0; step < steps; step++) {
        const previous = joints.map(({ x, y }) => ({ x, y }));
        for (const joint of joints.slice(1, 4)) {
          joint.vy += gravity * dt;
          joint.x += joint.vx * dt;
          joint.y += joint.vy * dt;
        }
        for (let pass = 0; pass < 8; pass++) {
          for (let i = 0; i < 4; i++) {
            const a = joints[i], b = joints[i + 1];
            const dx = b.x - a.x, dy = b.y - a.y;
            const distance = Math.hypot(dx, dy);
            if (distance <= length / 4) continue;
            const pull = (1 - length / (4 * distance)) / (i === 0 || i === 3 ? 1 : 2);
            if (i > 0) { a.x += dx * pull; a.y += dy * pull; }
            if (i < 3) { b.x -= dx * pull; b.y -= dy * pull; }
          }
        }
        if (dt > .0001) {
          const damping = Math.exp(-7 * dt) / dt;
          for (let i = 1; i < 4; i++) {
            joints[i].vx = (joints[i].x - previous[i].x) * damping;
            joints[i].vy = (joints[i].y - previous[i].y) * damping;
          }
        }
      }
      // Smooth the intermediate joints while pinning both visible ends precisely.
      joints.forEach(({ x, y }, i) => {
        sample.set(x, y, 0);
        const distance = Math.min(1, controls[i].distanceTo(sample) / (length / 4));
        const blend = i === 0 || i === 4 ? 1 : 1 - Math.exp(-elapsed * (10 + 40 * distance));
        controls[i].lerp(sample, blend);
      });
      let path = `M ${centerX} ${anchorY}`;
      for (let i = 1; i < 32; i++) {
        curve.getPoint(i / 32, sample);
        path += ` L ${(centerX + sample.x).toFixed(2)} ${(anchorY + sample.y).toFixed(2)}`;
      }
      path += ` L ${centerX + position.x} ${endY}`;
      paths.forEach((element) => element.setAttribute("d", path));
      cord!.setAttribute("opacity", "1");
    }

    function rest() {
      position = { x: 0, y: length };
      velocity = { x: 0, y: 0 };
      angle = 0;
      spin = 0;
      resetCord(0);
      paint();
    }

    function constrain() {
      const radius = Math.hypot(position.x, position.y);
      if (radius > length) {
        const nx = position.x / radius;
        const ny = position.y / radius;
        position = { x: nx * length, y: ny * length };
        const outward = Math.max(0, velocity.x * nx + velocity.y * ny);
        velocity.x -= outward * nx;
        velocity.y -= outward * ny;
      }
      const halfWidth = holder!.offsetWidth / 2;
      const swingWidth = Math.sin(angle) * holder!.offsetHeight;
      const minX = Math.min(0, leftEdge + halfWidth + Math.max(0, swingWidth));
      const maxX = Math.max(0, rightEdge - halfWidth + Math.min(0, swingWidth));
      const limitedX = Math.max(minX, Math.min(maxX, position.x));
      if (limitedX !== position.x) velocity.x = 0;
      position.x = limitedX;
      if (position.y < 8) velocity.y = Math.max(0, velocity.y);
      position.y = Math.max(8, position.y);
    }

    function tick(now: number) {
      frame = 0;
      const dt = Math.max(0, Math.min(.032, (now - lastTime) / 1000));
      lastTime = now;
      const damping = Math.exp(-2.2 * dt);
      velocity.x *= damping;
      velocity.y = (velocity.y + gravity * dt) * damping;
      position.x += velocity.x * dt;
      position.y += velocity.y * dt;
      constrain();
      const hangingAngle = -Math.atan2(position.x, position.y) * .65;
      spin = (spin + (hangingAngle - angle) * 55 * dt) * Math.exp(-5.4 * dt);
      angle += spin * dt;

      if (Math.abs(position.x) < 1 && Math.abs(position.y - length) < .35 &&
          Math.hypot(velocity.x, velocity.y) < 5 && Math.abs(angle) < .006 && Math.abs(spin) < .025) {
        rest();
        return;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }

    function animate() {
      cancelAnimationFrame(frame);
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function resetDrag() {
      if (!drag) return;
      const { id } = drag;
      drag = null;
      holder!.removeAttribute("data-grabbed");
      if (holder!.hasPointerCapture(id)) holder!.releasePointerCapture(id);
    }

    function measure() {
      const bounds = stage!.getBoundingClientRect();
      anchorY = section!.getBoundingClientRect().top + section!.clientTop - bounds.top;
      centerX = bounds.width / 2;
      restY = holder!.offsetTop - claspOffset;
      const nextLength = Math.max(24, restY - anchorY);
      const changed = Math.abs(nextLength - length) > .5;
      length = nextLength;
      leftEdge = 12 - (bounds.left + centerX);
      rightEdge = (desktop.matches ? copy!.getBoundingClientRect().left - 12 : bounds.right) - (bounds.left + centerX);
      if (changed || reduced.matches) {
        cancelAnimationFrame(frame);
        resetDrag();
        rest();
      }
    }

    function pointer(event: PointerEvent): Point {
      const bounds = stage!.getBoundingClientRect();
      return { x: event.clientX - bounds.left - centerX, y: event.clientY - bounds.top - anchorY };
    }

    function grab(event: PointerEvent) {
      if (!desktop.matches || reduced.matches || event.pointerType !== "mouse" || event.button !== 0 || drag) return;
      event.preventDefault();
      cancelAnimationFrame(frame);
      const point = pointer(event);
      drag = {
        id: event.pointerId,
        local: rotate({ x: point.x - position.x, y: point.y - position.y }, -angle),
        start: point,
        angle,
        time: performance.now(),
      };
      velocity = { x: 0, y: 0 };
      spin = 0;
      holder!.setAttribute("data-grabbed", "");
      holder!.setPointerCapture(event.pointerId);
    }

    function move(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      const point = pointer(event);
      const time = performance.now();
      const dt = Math.max(.008, (time - drag.time) / 1000);
      const previous = position;
      const previousAngle = angle;
      const dx = point.x - drag.start.x;
      const dy = point.y - drag.start.y;
      const local = drag.local;
      const torque = (dy * local.x - dx * (local.y - holder!.offsetHeight / 2)) / 60000;
      const desiredAngle = Math.max(-.55, Math.min(.55, drag.angle + torque));
      const claspAt = (rotation: number) => {
        const offset = rotate(local, rotation);
        return { x: point.x - offset.x, y: point.y - offset.y };
      };
      angle = desiredAngle;
      position = claspAt(angle);
      // When the cord goes taut, trade some tilt for reach before letting the grip slip.
      if (Math.hypot(position.x, position.y) > length) {
        const neutral = claspAt(0);
        if (Math.hypot(neutral.x, neutral.y) < length) {
          let fitting = 0;
          let tight = 1;
          for (let step = 0; step < 8; step++) {
            const fraction = (fitting + tight) / 2;
            const candidate = claspAt(desiredAngle * fraction);
            if (Math.hypot(candidate.x, candidate.y) <= length) fitting = fraction;
            else tight = fraction;
          }
          angle = desiredAngle * fitting;
          position = claspAt(angle);
        }
      }
      constrain();
      const weight = 1 - Math.exp(-dt * 45);
      velocity.x += ((position.x - previous.x) / dt - velocity.x) * weight;
      velocity.y += ((position.y - previous.y) / dt - velocity.y) * weight;
      spin += ((angle - previousAngle) / dt - spin) * weight;
      drag.time = time;
      paint();
    }

    function release(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      const carry = event.type === "pointerup" ? Math.exp(-(performance.now() - drag.time) / 85) : 0;
      velocity.x = Math.max(-850, Math.min(850, velocity.x * carry));
      velocity.y = Math.max(-850, Math.min(850, velocity.y * carry));
      spin = Math.max(-4, Math.min(4, spin * carry));
      resetDrag();
      animate();
    }

    function updatePreference() {
      holder!.toggleAttribute("data-draggable", desktop.matches && !reduced.matches);
      if (reduced.matches || drag) {
        cancelAnimationFrame(frame);
        resetDrag();
        rest();
      }
    }

    measure();
    updatePreference();
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    resize.observe(section);
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entered) return;
      entered = true;
      visibility.disconnect();
      if (reduced.matches || drag) return;
      position = { x: 1, y: 29 };
      velocity = { x: 62, y: 0 };
      angle = -.09;
      resetCord(length * .43);
      paint();
      animate();
    }, { threshold: .12 });
    visibility.observe(section);
    reduced.addEventListener("change", updatePreference);
    desktop.addEventListener("change", updatePreference);
    holder.addEventListener("pointerdown", grab);
    holder.addEventListener("pointermove", move);
    holder.addEventListener("pointerup", release);
    holder.addEventListener("pointercancel", release);
    holder.addEventListener("lostpointercapture", release);

    return () => {
      cancelAnimationFrame(frame);
      resetDrag();
      resize.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", updatePreference);
      desktop.removeEventListener("change", updatePreference);
      holder.removeEventListener("pointerdown", grab);
      holder.removeEventListener("pointermove", move);
      holder.removeEventListener("pointerup", release);
      holder.removeEventListener("pointercancel", release);
      holder.removeEventListener("lostpointercapture", release);
    };
  }, [stageRef, holderRef, cordRef]);
}
