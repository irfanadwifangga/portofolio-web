"use client";

import * as React from "react";
import { usePrefersReducedMotion, useMediaQuery } from "@/lib/use-mounted";
import { useTheme, useThemeColors } from "@/lib/use-theme";

const ACCENT = ["accent"] as const;

/**
 * Back to front. `scale` is the canvas resolution (a blurred layer does not
 * need full pixels), `scroll` and `pointer` set how far the layer travels.
 */
const LAYERS = [
  { blur: 6, scale: 0.35, spacing: 170, dark: 0.2, light: 0.16, scroll: 0.06, pointer: 12 },
  { blur: 3, scale: 0.5, spacing: 250, dark: 0.26, light: 0.2, scroll: 0.14, pointer: 28 },
  { blur: 0.9, scale: 1, spacing: 340, dark: 0.4, light: 0.3, scroll: 0.26, pointer: 52 }
] as const;

/** Overhang on each side so pointer movement never uncovers an edge. */
const BLEED = 40;

// Invented, code-like names. They are scenery, so they are not translated.
const SERVICES = ["client", "gateway", "orders", "payments", "worker", "queue", "database", "cache"];
const CALLS = [
  "POST /checkout", "createOrder()", "verifySignature()", "SELECT … FOR UPDATE",
  "publish(order.paid)", "grantItem()", "GET /status", "BEGIN", "COMMIT",
  "retry(3)", "invalidate(cart)", "enqueue(job)"
];
const REPLIES = ["200 OK", "201 Created", "ack", "rows: 1", "cache hit", "202 Accepted", "done"];

const pick = (list: string[], random: () => number) => list[Math.floor(random() * list.length)];

/** Seeded, so the diagram is the same on every visit and redraw. */
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

interface Message {
  from: number;
  to: number;
  y: number;
}

/**
 * Draws one tile of a made-up sequence diagram: lifelines, activation bars and
 * messages. It is decoration and describes no real system.
 */
function drawTile(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spacing: number,
  random: () => number
): Message[] {
  const count = Math.max(3, Math.round(width / spacing));
  const lanes = Array.from(
    { length: count },
    (_, i) => ((i + 0.5) * width) / count + (random() - 0.5) * 50
  );
  const messages: Message[] = [];

  ctx.font = "13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.textAlign = "center";

  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 6]);
  for (const x of lanes) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Participant heads, once per tile.
  ctx.setLineDash([]);
  lanes.forEach((x, i) => {
    const name = SERVICES[(i + Math.floor(spacing / 50)) % SERVICES.length];
    ctx.clearRect(x - 52, 124, 104, 30);
    ctx.strokeRect(x - 52, 124, 104, 30);
    ctx.fillText(name, x, 144);
  });

  for (let y = 180 + random() * 30; y < height - 30; y += 46 + random() * 46) {
    const a = Math.floor(random() * count);
    const step = 1 + Math.floor(random() * 2);
    const b = a + step < count ? a + step : a - step;
    const from = lanes[a];
    const to = lanes[b];
    const direction = to > from ? 1 : -1;
    messages.push({ from, to, y });

    // Every third message or so is a dashed reply.
    const reply = random() < 0.3;
    ctx.setLineDash(reply ? [7, 5] : []);
    ctx.beginPath();
    ctx.moveTo(from, y);
    ctx.lineTo(to, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(to, y);
    ctx.lineTo(to - 9 * direction, y - 5);
    ctx.lineTo(to - 9 * direction, y + 5);
    ctx.fill();

    // The message's name and the activation bar it opens.
    ctx.fillText(pick(reply ? REPLIES : CALLS, random), (from + to) / 2, y - 8);
    ctx.setLineDash([]);
    ctx.strokeRect(to - 5, y, 10, 22 + random() * 40);
  }

  return messages;
}

/**
 * Page-wide backdrop: three blurred layers of a sequence diagram that drift at
 * different speeds behind the content.
 *
 * Each layer is drawn and blurred once. Scrolling and pointer movement only
 * change transforms, and the message pulses are CSS animations, so there is no
 * per-frame drawing. The blur is baked in with a canvas shadow because
 * `ctx.filter` is not available in every browser.
 *
 * The diagram is tiled vertically (one viewport per tile), which lets a fixed
 * element scroll without end. Phones and reduced motion get a still picture.
 */
export function FlowBackdrop() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const colors = useThemeColors(ACCENT);
  const reducedMotion = usePrefersReducedMotion();
  const desktop = useMediaQuery("(min-width: 768px) and (pointer: fine)");
  const [viewport, setViewport] = React.useState("");

  // Redraw on a width change or a real height change, not when a mobile
  // browser's toolbar slides in and out.
  React.useEffect(() => {
    let width = 0;
    let height = 0;
    let timer: ReturnType<typeof setTimeout>;
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === width && Math.abs(h - height) < 160) return;
      width = w;
      height = h;
      setViewport(`${w}x${h}`);
    };
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    };
    measure();
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || !theme || !colors || !viewport) return;
    const [vw, vh] = viewport.split("x").map(Number);
    const width = vw + BLEED * 2;
    // Taller than the viewport so a toolbar sliding away shows no gap.
    const tile = vh + 160;
    const moving = desktop && !reducedMotion;

    const layers = LAYERS.map((layer, index) => {
      const outer = document.createElement("div");
      outer.style.cssText = `position:absolute;top:${-BLEED}px;left:${-BLEED}px;width:${width}px;transition:transform .6s ease-out`;
      const inner = document.createElement("div");
      inner.style.cssText = `position:relative;height:${tile * 2}px`;
      outer.append(inner);
      root.append(outer);

      const w = Math.round(width * layer.scale);
      const h = Math.round(tile * layer.scale);
      const sharp = document.createElement("canvas");
      sharp.width = w;
      sharp.height = h;
      const source = sharp.getContext("2d")!;
      source.scale(layer.scale, layer.scale);
      source.strokeStyle = source.fillStyle = colors.accent;
      const messages = drawTile(source, width, tile, layer.spacing, seeded(11 + index * 97));

      // Narrow screens put body text right over the labels, so dim them there.
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h * 2;
      canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;opacity:${layer[theme] * (vw < 768 ? 0.55 : 1)}`;
      const ctx = canvas.getContext("2d")!;
      // Only the shadow lands on the canvas: the sharp copy is drawn off to
      // the side and its blurred shadow is offset back into place.
      ctx.shadowColor = colors.accent;
      ctx.shadowBlur = layer.blur * 2 * layer.scale;
      ctx.shadowOffsetX = w * 2;
      ctx.drawImage(sharp, -w * 2, 0);
      ctx.drawImage(sharp, -w * 2, h);
      inner.append(canvas);

      if (index === LAYERS.length - 1 && !reducedMotion && desktop) {
        messages.forEach(({ from, to, y }, i) => {
          if (i % 2) return;
          for (const offset of [0, tile]) {
            const pulse = document.createElement("span");
            pulse.className = "flow-pulse";
            pulse.style.left = `${from}px`;
            pulse.style.top = `${y + offset}px`;
            pulse.style.setProperty("--travel", `${to - from}px`);
            pulse.style.animationDelay = `${-i * 0.9}s`;
            inner.append(pulse);
          }
        });
      }

      return { ...layer, outer, inner };
    });

    let frame = 0;
    const scroll = () => {
      frame = 0;
      for (const layer of layers) {
        const y = (window.scrollY * layer.scroll) % tile;
        layer.inner.style.transform = `translate3d(0,${-y}px,0)`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(scroll);
    };
    const onPointer = (event: PointerEvent) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      for (const layer of layers) {
        layer.outer.style.transform = `translate3d(${-x * layer.pointer}px,${-y * layer.pointer}px,0)`;
      }
    };

    if (moving) {
      scroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      root.replaceChildren();
    };
  }, [theme, colors, viewport, desktop, reducedMotion]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div ref={rootRef} className="absolute inset-0" />
      {/* Keeps the section rail legible where it sits over the diagram. */}
      <div className="absolute inset-y-0 left-0 hidden w-80 bg-gradient-to-r from-background from-40% to-transparent min-[1560px]:block" />
    </div>
  );
}
