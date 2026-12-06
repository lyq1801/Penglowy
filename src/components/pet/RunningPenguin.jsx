import { useEffect, useRef, useState } from "react";
import { Penguin } from "@/components/Penguin";
import { useFinance } from "@/lib/useFinance";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";

// The mascot wanders the page calmly. She only chases the mouse when you tap
// her — tap her again (a little pet) and she stops and waddles off. All
// movement is gentle: slow top speed, soft acceleration, a small hop.
//
// Movement is driven by a requestAnimationFrame loop with steering force
// towards the target, so the penguin glides, overshoots slightly and settles
// — no teleporting, no stiff sticker slide.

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
    petted: 0,
    lastFrame: 0,
  });
  const [, setTick] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const s = state.current;
    s.x = window.innerWidth * 0.2;
    s.y = window.innerHeight * 0.6;

    const onMove = (event) => {
      s.mouse.x = event.clientX;
      s.mouse.y = event.clientY;
    };

    const pickWanderTarget = () => {
      // Aim for a random spot in the lower half of the viewport, away from
      // the very edges, so it feels like strolling around the room.
      const margin = 90;
      s.targetX = margin + Math.random() * Math.max(1, window.innerWidth - margin * 2);
      s.targetY = window.innerHeight * (0.45 + Math.random() * 0.5);
    };

    const pickSleepSpot = () => {
      // Naps happen near the bottom of the page, like she wandered off to a
      // cozy corner before dozing off.
      const margin = 110;
      s.targetX = margin + Math.random() * Math.max(1, window.innerWidth - margin * 2);
      s.targetY = window.innerHeight - 70;
    };

    const nextMode = () => {
      const now = performance.now();
      if (Math.random() < 0.3) {
        // Walk to a bottom-edge spot first, then doze off there on arrival.
        s.mode = WANDER;
        pickSleepSpot();
        s.sleepPending = true;
        s.modeUntil = now + 6000;
      } else {
        s.mode = WANDER;
        s.modeUntil = now + 2600 + Math.random() * 3800;
        pickWanderTarget();
      }
    };

    nextMode();

    let raf = 0;
    const step = (now) => {
      const dt = Math.min(0.05, (now - (s.lastFrame || now)) / 1000);
      s.lastFrame = now;

      // Mode bookkeeping — chasing lasts a while, then settles on its own.
      if (s.mode !== CHASE && now > s.modeUntil) nextMode();
      if (s.mode === WANDER && Math.hypot(s.targetX - s.x, s.targetY - s.y) < 26) {
        if (s.sleepPending) {
          // Arrived at the cozy bottom spot: doze off here.
          s.sleepPending = false;
          s.mode = REST;
          s.modeUntil = now + 1400 + Math.random() * 2200;
        } else if (Math.random() < 0.35) {
          pickSleepSpot();
          s.sleepPending = true;
          s.mode = WANDER;
          s.modeUntil = now + 6000;
        } else {
          pickWanderTarget();
        }
      }

      // Steering: accelerate towards the target, capped speed, friction.
      const chasing = s.mode === CHASE;
      const tx = chasing ? s.mouse.x : s.targetX;
      const ty = chasing ? Math.max(80, s.mouse.y) : s.targetY;
      const dx = tx - s.x;
      const dy = ty - s.y;
      const dist = Math.hypot(dx, dy) || 1;

      // Calm speeds: a stroll when wandering, a cheerful trot when invited.
      const maxSpeed = chasing ? 110 : 60;
      const desiredVx = (dx / dist) * maxSpeed * Math.min(1, dist / 140);
      const desiredVy = (dy / dist) * maxSpeed * Math.min(1, dist / 140);
      const accel = chasing ? 260 : 180;
      s.vx += (desiredVx - s.vx) * Math.min(1, accel * dt * 0.01);
      s.vy += (desiredVy - s.vy) * Math.min(1, accel * dt * 0.01);
      // Friction so she glides rather than stops dead.
      s.vx *= Math.pow(0.5, dt);
      s.vy *= Math.pow(0.5, dt);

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
      if (Math.abs(s.vx) > 10) s.facing = s.vx > 0 ? 1 : -1;

      // Hop: only while actually moving, tiny and cute.
      const speed = Math.hypot(s.vx, s.vy);
      if (speed > 16) {
        s.hopPhase += dt * (chasing ? 8 : 6);
        s.hop = Math.abs(Math.sin(s.hopPhase)) * 4;
      } else {
        s.hop = Math.max(0, s.hop - dt * 24);
        s.hopPhase = 0;
      }

      // Push the state to the DOM once per frame.
      el.style.transform = `translate3d(${(s.x - 40).toFixed(1)}px, ${(s.y - 52 + -s.hop).toFixed(1)}px, 0) scaleX(${s.facing})`;
      el.dataset.mode = s.mode;
      el.dataset.petted = String(s.petted);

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

  // Tapping the penguin toggles follow-me mode. The runner loop reads the
  // mode straight off the shared state ref, so no re-render is needed.
  const pet = () => {
    const s = state.current;
    s.petted += 1;
    const now = performance.now();
    if (s.mode === CHASE) {
      s.mode = REST;
      s.modeUntil = now + 1400;
    } else {
      s.mode = CHASE;
      // Stay with you until petted again; settle after 20s on her own.
      s.modeUntil = now + 20000;
    }
    setTick((value) => value + 1);
  };

  const s = state.current;
  const resting = s.mode === REST;
  const chasing = s.mode === CHASE;

  return (
    <button
      ref={ref}
      type="button"
      onClick={pet}
      aria-label={chasing ? `${petName} is following you — tap to say goodbye` : `Pet ${petName} — she will follow your cursor`}
      className="pointer-events-auto fixed left-0 top-0 z-40 hidden h-24 w-20 cursor-pointer select-none lg:block"
      data-mode={s.mode}
      title={chasing ? "Tap to let her wander" : "Tap and she will follow your cursor"}
    >
      {chasing && (
        <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-card/95 px-2 py-0.5 text-[11px] font-bold text-foreground/80 shadow-sm">
          ♥
        </span>
      )}
      {resting && !chasing && (
        <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-card/95 px-2 py-0.5 text-[11px] font-bold text-muted-foreground shadow-sm">
          zzz
        </span>
      )}
      <Penguin
        outfit={outfit}
        variant={variant}
        stage={stage}
        className="h-20 w-20 drop-shadow-md"
        title={`${petName} exploring the page`}
      />
    </button>
  );
}

export default RunningPenguin;
