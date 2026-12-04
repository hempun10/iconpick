import { type ReactNode, type RefObject, useLayoutEffect } from "react";
import { continueRender, delayRender, Easing, interpolate, random, useCurrentFrame } from "remotion";

const NBSP = String.fromCharCode(160);

/** UI scenes hold each picture for 2 frames: 15 pictures a second, the stepped look of a motion-design film. */
export function useSteppedFrame() {
  const frame = useCurrentFrame();
  return frame - (frame % 2);
}

/** Letters arrive as random glyphs and settle left to right. */
export function Scramble({
  text,
  at = 0,
  out,
  className,
  per = 1.1,
  hold = 7,
}: {
  text: string;
  /** Frame the first letter arrives. */
  at?: number;
  /** Frame the text starts scrambling away. */
  out?: number;
  className?: string;
  /** Frames between letters. */
  per?: number;
  /** Frames each letter stays scrambled. */
  hold?: number;
}) {
  const frame = useSteppedFrame();
  const glyphs = "<>#$@*%^&!/+=?";
  return (
    <span className={className}>
      {[...text].map((char, i) => {
        const start = at + i * per;
        const leaving = out !== undefined && frame >= out + i * per;
        const gone = out !== undefined && frame >= out + i * per + hold;
        if (frame < start || gone || char === " ") {
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed string.
            <span key={i} className="invisible">
              {char === " " ? NBSP : char}
            </span>
          );
        }
        const settled = frame >= start + hold && !leaving;
        const glyph = glyphs[Math.floor(random(`${text}${i}${Math.floor(frame / 2)}`) * glyphs.length)];
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed string.
          <span key={i} className={settled ? undefined : "text-muted-foreground"}>
            {settled ? char : glyph}
          </span>
        );
      })}
    </span>
  );
}

/** A label with a dashed edge that slams in big and tilted, then settles. */
export function Chip({ children, at, className }: { children: ReactNode; at: number; className?: string }) {
  const frame = useSteppedFrame();
  if (frame < at) return null;
  const t = Math.min((frame - at) / 15, 1);
  const eased = Easing.out(Easing.cubic)(t);
  const scale = interpolate(eased, [0, 1], [3, 1]);
  const rotate = interpolate(eased, [0, 1], [-12, -3]);
  return (
    <div
      className={`absolute rounded-xl border-2 border-dashed border-foreground/70 bg-background px-6 py-3 text-4xl font-semibold tracking-tight text-foreground shadow-2xl ${className ?? ""}`}
      style={{ transform: `scale(${scale}) rotate(${rotate}deg)`, opacity: Math.min(t * 3, 1) }}
    >
      {children}
    </div>
  );
}

export type Waypoint = {
  /** Frame (in the scene) the cursor's tip reaches this point. */
  f: number;
  /** A CSS selector inside the scene, with "|n" for its nth match (aimed at the centre), or a point in the 1920×1080 frame. */
  at: string | [number, number];
  click?: boolean;
};

const ease = Easing.inOut(Easing.cubic);

/**
 * Drives one scene each frame: types into pickers' search fields, hovers their icons, and moves the cursor.
 * Pickers keep their own state, so every frame sets what the timeline says instead of relying on the last frame.
 */
export function useDrive(
  scene: RefObject<HTMLDivElement | null>,
  cursor: RefObject<HTMLDivElement | null>,
  timeline: {
    waypoints: Waypoint[];
    /** Per picker (by data-picker name): what its search field holds. */
    search?: Record<string, string>;
    /** Per picker: the index of the hovered icon. */
    hover?: Record<string, number | undefined>;
  },
) {
  const frame = useSteppedFrame();
  useLayoutEffect(() => {
    const id = delayRender("Drive the pickers");
    let tries = 0;
    const step = () => {
      const root = scene.current;
      const pickers = root ? [...root.querySelectorAll<HTMLElement>("[data-picker]")] : [];
      const ready = pickers.every((picker) => picker.querySelector("[iconpick-list] [iconpick-icon]"));
      if ((!root || !ready) && tries++ < 300) {
        requestAnimationFrame(step);
        return;
      }
      for (const picker of pickers) {
        const name = picker.dataset.picker ?? "";
        const input = picker.querySelector<HTMLInputElement>("input[iconpick-search]");
        const value = timeline.search?.[name] ?? "";
        if (input && input.value !== value) {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      requestAnimationFrame(() => {
        for (const picker of pickers) {
          const index = timeline.hover?.[picker.dataset.picker ?? ""];
          if (index === undefined) continue;
          const icon = picker.querySelectorAll("[iconpick-list] [iconpick-icon]")[index];
          icon?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
        }
        placeCursor(root, cursor.current, timeline.waypoints, frame);
        requestAnimationFrame(() => continueRender(id));
      });
    };
    step();
  });
}

function pointOf(root: HTMLElement, at: Waypoint["at"]): [number, number] {
  if (Array.isArray(at)) return at;
  const box = root.getBoundingClientRect();
  const scale = box.width / 1920;
  const [selector, nth = "0"] = at.split("|");
  const el = root.querySelectorAll(selector)[Number(nth)]?.getBoundingClientRect();
  if (!el) return [1920, 1080];
  return [(el.left + el.width / 2 - box.left) / scale, (el.top + el.height / 2 - box.top) / scale];
}

function placeCursor(root: HTMLElement | null, cursor: HTMLDivElement | null, waypoints: Waypoint[], frame: number) {
  if (!root || !cursor || waypoints.length === 0) return;
  let i = waypoints.findIndex((point) => point.f > frame);
  if (i === -1) i = waypoints.length;
  const before = waypoints[Math.max(i - 1, 0)];
  const after = waypoints[Math.min(i, waypoints.length - 1)];
  const [x0, y0] = pointOf(root, before.at);
  const [x1, y1] = pointOf(root, after.at);
  const t = after.f === before.f ? 1 : ease(Math.min(Math.max((frame - before.f) / (after.f - before.f), 0), 1));
  cursor.style.transform = `translate(${x0 + (x1 - x0) * t}px, ${y0 + (y1 - y0) * t}px)`;
  const click = [...waypoints].reverse().find((point) => point.click && point.f <= frame);
  const since = click ? frame - click.f : Number.POSITIVE_INFINITY;
  const arrow = cursor.querySelector<SVGElement>("svg");
  if (arrow) arrow.style.scale = since < 4 ? "0.88" : "1";
  const ring = cursor.querySelector<HTMLElement>("[data-ring]");
  if (ring) {
    const p = Math.min(since / 12, 1);
    ring.style.opacity = since <= 12 ? String(1 - p) : "0";
    ring.style.transform = `translate(-50%, -50%) scale(${0.4 + p * 1.2})`;
  }
}

/** A big arrow, readable on any background: white fill, dark outline, a soft halo. */
export function Cursor({ ref }: { ref: RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute top-0 left-0 z-50"
      style={{ transform: "translate(2200px, 1200px)" }}
    >
      <div
        data-ring=""
        className="absolute top-0 left-0 size-28 rounded-full border-4 border-white/80"
        style={{ opacity: 0 }}
      />
      <svg
        width="76"
        height="100"
        viewBox="0 0 19 25"
        className="origin-top-left -translate-x-[6px] -translate-y-[3px] drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]"
        aria-hidden="true"
      >
        <path
          d="M2 2 L2 20 L7 15.5 L10.5 23 L13.5 21.6 L10 14.3 L16.5 14.3 Z"
          fill="white"
          stroke="#0a0a0a"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
