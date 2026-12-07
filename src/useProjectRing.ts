import { useEffect, useRef, useState } from "react";

export function useProjectRing(slotCount: number) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [frontSlot, setFrontSlot] = useState(0);
  const step = 360 / slotCount;
  const advance = useRef<(direction: number) => void>(() => {});

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring) return;
    let target = 0;
    let angle = 0;
    let wheelTimer = 0;
    let drag: { id: number; x: number; y: number; start: number; previous: number; time: number; speed: number; locked: boolean } | null = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const paint = (next: number, snap: boolean) => {
      angle = next;
      ring.toggleAttribute("data-settling", snap);
      ring.style.setProperty("--ring-turn", `${next}deg`);
      const nearest = Math.round(-next / step);
      setFrontSlot((nearest % slotCount + slotCount) % slotCount);
    };
    const settle = (next: number) => {
      clearTimeout(wheelTimer);
      wheelTimer = 0;
      target = Math.round(next / step) * step;
      paint(target, true);
    };
    const currentRotation = () => {
      const transform = new DOMMatrixReadOnly(getComputedStyle(ring).transform);
      const rotation = Math.atan2(transform.m31, transform.m11) * 180 / Math.PI;
      return rotation + 360 * Math.round((angle - rotation) / 360);
    };
    const sensitivity = () => step / Math.max(1, stage.clientWidth * .55);

    advance.current = (direction) => settle(target - direction * step);

    const startDrag = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("a, button")) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: angle,
        previous: event.clientX, time: event.timeStamp, speed: 0, locked: false };
    };
    const moveDrag = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.locked) {
        if (Math.hypot(dx, dy) < 8) return;
        if (Math.abs(dy) >= Math.abs(dx)) {
          drag = null;
          return;
        }
        clearTimeout(wheelTimer);
        wheelTimer = 0;
        drag.start = currentRotation();
        drag.locked = true;
        stage.setPointerCapture(event.pointerId);
        stage.setAttribute("data-dragging", "");
      }
      const deltaTime = event.timeStamp - drag.time;
      if (deltaTime > 0) drag.speed = (event.clientX - drag.previous) / deltaTime;
      drag.previous = event.clientX;
      drag.time = event.timeStamp;
      if (!reduced.matches) paint(drag.start + dx * sensitivity(), false);
    };
    const finishDrag = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      // Touch starts with implicit capture on the child before the stage takes over.
      if (event.type === "lostpointercapture" && event.target !== stage) return;
      const finished = drag;
      drag = null;
      stage.removeAttribute("data-dragging");
      if (!finished.locked) return;
      if (event.type !== "pointerup") {
        settle(angle);
        return;
      }
      const dx = event.clientX - finished.x;
      const momentum = !reduced.matches && event.timeStamp - finished.time < 100
        ? Math.max(-step, Math.min(step, finished.speed * 170 * sensitivity()))
        : 0;
      const movement = dx * sensitivity() + momentum;
      if (Math.abs(movement) < step * .16) settle(finished.start);
      else settle(finished.start + Math.sign(movement) * Math.max(step, Math.abs(movement)));
    };
    const wheel = (event: WheelEvent) => {
      const horizontal = event.deltaX || (event.shiftKey ? event.deltaY : 0);
      if (event.ctrlKey || drag?.locked || !horizontal || (!event.shiftKey && Math.abs(horizontal) < Math.abs(event.deltaY))) return;
      event.preventDefault();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientWidth : 1;
      if (reduced.matches) {
        if (!wheelTimer) advance.current(Math.sign(horizontal));
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => { wheelTimer = 0; }, 135);
      } else {
        const start = wheelTimer ? angle : currentRotation();
        paint(start - horizontal * scale * sensitivity(), false);
        clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => {
          wheelTimer = 0;
          settle(angle);
        }, 135);
      }
    };

    stage.addEventListener("pointerdown", startDrag);
    stage.addEventListener("pointermove", moveDrag);
    stage.addEventListener("pointerup", finishDrag);
    stage.addEventListener("pointercancel", finishDrag);
    stage.addEventListener("lostpointercapture", finishDrag);
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(wheelTimer);
      stage.removeEventListener("pointerdown", startDrag);
      stage.removeEventListener("pointermove", moveDrag);
      stage.removeEventListener("pointerup", finishDrag);
      stage.removeEventListener("pointercancel", finishDrag);
      stage.removeEventListener("lostpointercapture", finishDrag);
      stage.removeEventListener("wheel", wheel);
    };
  }, [slotCount, step]);

  return { stageRef, ringRef, frontSlot, advance: (direction: number) => advance.current(direction) };
}
