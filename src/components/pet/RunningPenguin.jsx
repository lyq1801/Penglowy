import { useEffect, useRef, useState } from "react";
import { Penguin } from "@/components/Penguin";
import { useFinance } from "@/lib/useFinance";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";

// The mascot wanders the page and, every so often, gets excited and chases
// the mouse for a few seconds. It runs physically: velocity with friction,
// a bobbing hop while moving, and it flips to face its direction of travel.
//
// Movement is driven by a requestAnimationFrame loop with steering force
// towards the target, so the penguin accelerates, overshoots slightly and
// skids to a stop — no teleporting, no stiff sticker glide.

const WANDER = "wander";
const CHASE = "chase";
const REST = "rest";

export function RunningPenguin() {
  const { profile } = useFinance();
  const outfit = outfitIds(profile?.equipped);
  const stage = petStage(profile?.pet_level || 1).id;
  const variant = profile?.pet_variant || "classic";
  const petName = profile?.pet_name || "Mochi";

  const ref = useRef(null);
  const state = useRef({
    x: 120,
    y: 300,
    vx: 0,
    vy: 0,
    facing: 1,
    hop: 0,
    hopPhase: 0,
    mode: WANDER,
    modeUntil: 0,
    targetX: 120,
    targetY: 300,
    mouse: { x: -999, y: -999 },
    freshMouse: false,
    lastFrame: 0,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const s = state.current;
    s.x = window.innerWidth * 0.2;
    s.y = window.innerHeight * 0.6;

    const onMove = (event) => {
      s.mouse.x = event.clientX;
      s.mouse.y = event.clientY;
      s.freshMouse = true;
    };

    const pickWanderTarget = () => {
      // Aim for a random spot in the lower half of the viewport, away from
      // the very edges, so it feels like strolling around the room.
      const margin = 90;
      s.targetX = margin + Math.random() * Math.max(1, window.innerWidth - margin * 2);
      s.targetY = window.innerHeight * (0.45 + Math.random() * 0.5);
    };

    const nextMode = () => {
      const now = performance.now();
      // After every wander stretch there is a chance of a mouse chase, if the
      // mouse is actually on the page. Otherwise stroll again, or take a nap.
      if (s.freshMouse && Math.random() < 0.65) {
        s.mode = CHASE;
        s.modeUntil = now + 2400 + Math.random() * 2600;
      } else if (Math.random() < 0.3) {
        s.mode = REST;
        s.modeUntil = now + 1200 + Math.random() * 2200;
      } else {
        s.mode = WANDER;
        s.modeUntil = now + 2200 + Math.random() * 3200;
        pickWanderTarget();
      }
    };

    nextMode();

    let raf = 0;
    const step = (now) => {
      const dt = Math.min(0.05, (now - (s.lastFrame || now)) / 1000);
      s.lastFrame = now;

      // Mode bookkeeping
      if (now > s.modeUntil) nextMode();
      if (s.mode === CHASE && !(s.mouse.x > -500)) s.mode = WANDER;
      if (s.mode === WANDER && Math.hypot(s.targetX - s.x, s.targetY - s.y) < 26) {
        if (Math.random() < 0.35) {
          s.mode = REST;
          s.modeUntil = now + 900 + Math.random() * 1600;
        } else {
          pickWanderTarget();
        }
      }

      // Steering: accelerate towards the target, capped speed, friction.
      const tx = s.mode === CHASE ? s.mouse.x : s.targetX;
      const ty = s.mode === CHASE ? Math.max(80, s.mouse.y) : s.targetY;
      const dx = tx - s.x;
      const dy = ty - s.y;
      const dist = Math.hypot(dx, dy) || 1;

      const maxSpeed = s.mode === CHASE ? 340 : 120;
      const desiredVx = (dx / dist) * maxSpeed * Math.min(1, dist / 120);
      const desiredVy = (dy / dist) * maxSpeed * Math.min(1, dist / 120);
      const accel = s.mode === CHASE ? 900 : 320;
      s.vx += (desiredVx - s.vx) * Math.min(1, accel * dt * 0.01);
      s.vy += (desiredVy - s.vy) * Math.min(1, accel * dt * 0.01);
      // Friction so it skids rather than stops dead.
      s.vx *= Math.pow(0.6, dt);
      s.vy *= Math.pow(0.6, dt);

      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Keep inside the viewport.
      const padX = 56;
      const padTop = 70;
      const padBottom = 30;
      if (s.x < padX) { s.x = padX; s.vx = Math.abs(s.vx) * 0.4; }
      if (s.x > window.innerWidth - padX) { s.x = window.innerWidth - padX; s.vx = -Math.abs(s.vx) * 0.4; }
      if (s.y < padTop) { s.y = padTop; s.vy = Math.abs(s.vy) * 0.4; }
      if (s.y > window.innerHeight - padBottom) { s.y = window.innerHeight - padBottom; s.vy = -Math.abs(s.vy) * 0.4; }

      // Facing follows horizontal motion, with a small dead zone so it does
      // not jitter when nearly still.
      if (Math.abs(s.vx) > 14) s.facing = s.vx > 0 ? 1 : -1;

      // Hop: only while actually moving, stronger when chasing.
      const speed = Math.hypot(s.vx, s.vy);
      if (speed > 24) {
        s.hopPhase += dt * (s.mode === CHASE ? 15 : 9);
        s.hop = Math.abs(Math.sin(s.hopPhase)) * (s.mode === CHASE ? 10 : 5);
      } else {
        s.hop = Math.max(0, s.hop - dt * 30);
        s.hopPhase = 0;
      }

      // Push the state to the DOM once per frame.
      el.style.transform = `translate3d(${(s.x - 40).toFixed(1)}px, ${(s.y - 52 + -s.hop).toFixed(1)}px, 0) scaleX(${s.facing})`;
      el.dataset.mode = s.mode;

      // Nudge React only for the sleepy/happy bubble, at most ~4x per second.
      setTick((value) => (value + 1) % 4 === 0 ? value + 4 : value + 0);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    window.addEventListener("pointermove", onMove, { passive: true });
    const onResize = () => {
      s.x = Math.min(s.x, window.innerWidth - 60);
      s.y = Math.min(s.y, window.innerHeight - 40);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const s = state.current;
  const resting = s.mode === REST;
  const chasing = s.mode === CHASE;

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed left-0 top-0 z-40 hidden h-24 w-20 select-none lg:block"
      aria-hidden="true"
      data-mode={s.mode}
    >
      {resting && (
        <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-card/95 px-2 py-0.5 text-[11px] font-bold text-muted-foreground shadow-sm">
          zzz
        </span>
      )}
      {chasing && !resting && tick % 8 === 0 && (
        <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-card/95 px-2 py-0.5 text-[11px] font-bold text-foreground/80 shadow-sm">
          !
        </span>
      )}
      <Penguin
        outfit={outfit}
        variant={variant}
        stage={stage}
        className="h-20 w-20 drop-shadow-md"
        title={`${petName} exploring the page`}
      />
    </div>
  );
}

export default RunningPenguin;
