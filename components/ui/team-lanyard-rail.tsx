"use client";

import * as React from "react";

export interface LanyardLink { label: string; href: string }
export interface LanyardMember {
  id: string;
  name: string;
  role: string;
  team?: string;
  image: string;
  bio?: string;
  tags?: string[];
  links?: LanyardLink[];
  tone?: 1 | 2 | 3 | 4 | 5;
  drop?: number;
}
export interface TeamLanyardRailLabels { flip: string; back: string; show: string }
export interface TeamLanyardRailProps extends React.ComponentProps<"section"> {
  items: LanyardMember[];
  eyebrow?: string;
  heading?: string;
  caption?: string;
  action?: React.ReactNode;
  autoplay?: boolean;
  interval?: number;
  active?: number | null;
  onActiveChange?: (index: number | null) => void;
  flipped?: number | null;
  onFlippedChange?: (index: number | null) => void;
  labels?: TeamLanyardRailLabels;
}

const LABELS: TeamLanyardRailLabels = {
  flip: "Click or press Enter to flip the badge",
  back: "Click again or press Escape to turn it back",
  show: "Show",
};
const DROP = [6, 20, 0, 13, 22, 4, 16, 9];
const TONES = [
  "var(--color-chart-1,#bd8150)", "var(--color-chart-2,#4c8274)",
  "var(--color-chart-3,#577c9e)", "var(--color-chart-4,#826e9a)", "var(--color-chart-5,#907847)",
];
const EASE = "cubic-bezier(.2,.85,.3,1.16)";
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const valid = (index: number | null, count: number) =>
  Number.isInteger(index) && index !== null && index >= 0 && index < count ? index : null;
const safeLinks = (links: LanyardLink[] = []) =>
  links.filter(({ label, href }) => label.trim() && /^(?:https:\/\/[^\s]+|(?:mailto|tel):[^\s]+)$/i.test(href)).slice(0, 3);

function Portrait({ image }: { image: string }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <span className="relative block size-full overflow-hidden rounded-full bg-muted text-muted-foreground">
      <svg aria-hidden="true" viewBox="0 0 40 40" className="size-full opacity-70">
        <circle cx="20" cy="15" r="7" fill="currentColor" />
        <path d="M6 38c1.5-8 7-12 14-12s12.5 4 14 12z" fill="currentColor" />
      </svg>
      {image && !failed && (
        <img src={image} alt="" draggable={false} decoding="async" loading="lazy"
          onError={() => setFailed(true)}
          className="pointer-events-none absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}

type Gesture = {
  id: number; index: number; x: number; y: number;
  mode: "" | "slide" | "pull" | "swipe"; pointer: string;
};
type Movement = { index: number; dx: number; dy: number; mode: Gesture["mode"] };
const STATIONARY: Movement = { index: -1, dx: 0, dy: 0, mode: "" };

export function TeamLanyardRail({
  items, eyebrow, heading, caption = "Pick a badge to see more.", action, autoplay = false,
  interval = 2800, active: activeProp, onActiveChange, flipped: flippedProp, onFlippedChange,
  labels = LABELS, className, ...rest
}: TeamLanyardRailProps) {
  const uid = React.useId();
  const count = items.length;
  const stage = React.useRef<HTMLDivElement>(null);
  const buttons = React.useRef<Array<HTMLButtonElement | null>>([]);
  const gesture = React.useRef<Gesture | null>(null);
  const swallowClick = React.useRef(false);
  const pointerFocus = React.useRef(false);
  const nextFocus = React.useRef<number | null>(null);
  const [width, setWidth] = React.useState(0);
  const [innerActive, setInnerActive] = React.useState<number | null>(null);
  const [innerFlipped, setInnerFlipped] = React.useState<number | null>(null);
  const [focus, setFocus] = React.useState(0);
  const [reduced, setReduced] = React.useState(true);
  const [playing, setPlaying] = React.useState(autoplay);
  const [movement, setMovement] = React.useState<Movement>(STATIONARY);
  const [tug, setTug] = React.useState<number | null>(null);
  const tugTimer = React.useRef<number | undefined>(undefined);
  const active = valid(activeProp === undefined ? innerActive : activeProp, count);
  const flipped = valid(flippedProp === undefined ? innerFlipped : flippedProp, count);
  const carousel = width > 0 && (width - 28) / (1.17 * Math.max(1, count) + .2) < 103;
  const badgeW = carousel ? clamp(width * .34, 104, 126) : clamp((width - 24) / (1.2 * Math.max(1, count)), 104, 126);
  const badgeH = Math.round(badgeW * 96 / 62);
  const pitch = carousel ? badgeW * 1.31 : Math.min(badgeW * 1.26, (width - 28 - badgeW) / Math.max(1, count - 1));
  const center = active ?? flipped ?? clamp(focus, 0, Math.max(0, count - 1));
  const current = active ?? flipped;
  const person = current === null ? null : items[current];
  const activeLinks = flipped === null ? [] : safeLinks(items[flipped]?.links);
  const scaledDrop = (item: LanyardMember, index: number) =>
    clamp(Number.isFinite(item.drop) ? item.drop! : DROP[index % DROP.length], 0, 44) * badgeW / 126;
  const maxDrop = Math.max(0, ...items.map(scaledDrop));
  const stageHeight = 124 + badgeH + maxDrop + 56;
  const stop = () => setPlaying(false);

  const setActive = (index: number | null) => {
    if (index === active) return;
    if (activeProp === undefined) setInnerActive(index);
    onActiveChange?.(index);
  };
  const setFlipped = (index: number | null) => {
    if (index === flipped) return;
    if (flipped !== null) {
      const node = stage.current?.getRootNode() as Document | ShadowRoot | undefined;
      if (node?.activeElement instanceof Element && node.activeElement.closest("[data-lanyard-links]")) {
        buttons.current[flipped]?.focus({ preventScroll: true });
      }
    }
    if (flippedProp === undefined) setInnerFlipped(index);
    onFlippedChange?.(index);
  };
  const select = (index: number, moveFocus = false) => {
    if (!count) return;
    const bounded = clamp(index, 0, count - 1);
    if (moveFocus) nextFocus.current = bounded;
    setFocus(bounded);
    if (flipped !== null && flipped !== bounded) setFlipped(null);
    setActive(bounded);
  };

  React.useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [count]);
  React.useLayoutEffect(() => {
    if (nextFocus.current !== null) {
      buttons.current[nextFocus.current]?.focus({ preventScroll: true });
      nextFocus.current = null;
    }
  }, [focus, active]);
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  React.useEffect(() => {
    setPlaying(autoplay);
  }, [autoplay]);
  React.useEffect(() => {
    if (!playing || reduced || count === 0 || width === 0) return;
    const timer = window.setTimeout(() => {
      if (active === null) setActive(0);
      else if (flipped === null) setFlipped(active);
      else {
        setFlipped(null);
        setActive((active + 1) % count);
      }
    }, active === null ? 1000 : flipped === null ? 720 : Math.max(1200, interval));
    return () => window.clearTimeout(timer);
  });
  React.useEffect(() => () => window.clearTimeout(tugTimer.current), []);

  function activateBadge(index: number) {
    stop();
    if (flipped === index) setFlipped(null);
    else {
      setFocus(index);
      setActive(index);
      setFlipped(index);
    }
  }
  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !count) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("a")) return;
    const index = Number(target?.closest("[data-lanyard]")?.getAttribute("data-lanyard") ?? -1);
    pointerFocus.current = true;
    swallowClick.current = false;
    gesture.current = { index, id: event.pointerId, x: event.clientX, y: event.clientY, mode: "", pointer: event.pointerType };
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const pointer = gesture.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (!pointer.mode && Math.hypot(dx, dy) >= 9) {
      if (Math.abs(dx) > Math.abs(dy) * 1.15 && (carousel || pointer.index >= 0)) pointer.mode = carousel ? "swipe" : "slide";
      else if (pointer.pointer === "mouse" && pointer.index >= 0 && dy > 8 && Math.abs(dy) > Math.abs(dx)) pointer.mode = "pull";
      if (pointer.mode) {
        stop();
        swallowClick.current = true;
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* pointer may have ended */ }
      }
    }
    if (pointer.mode) {
      setMovement({ mode: pointer.mode, index: pointer.index, dx: clamp(dx, -pitch, pitch), dy: clamp(dy, 0, 49) });
    }
  }
  function finish(event: React.PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const pointer = gesture.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    gesture.current = null;
    pointerFocus.current = false;
    setMovement(STATIONARY);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!cancelled && pointer.mode === "swipe" && Math.abs(event.clientX - pointer.x) >= 34) {
      select(center + (event.clientX < pointer.x ? 1 : -1));
    }
  }
  function onKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!count) return;
    if (event.key === "Escape" && flipped !== null) {
      event.preventDefault();
      event.stopPropagation();
      setFlipped(null);
      return;
    }
    const arrow = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : undefined;
    if (arrow !== undefined || event.key === "Home" || event.key === "End") {
      if (event.target instanceof Element && event.target.closest("a")) return;
      event.preventDefault();
      stop();
      const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : center + (arrow ?? 0);
      select(next, true);
      return;
    }
    if (event.key === "ArrowDown" && event.target instanceof Element && event.target.closest("[data-badge]")) {
      event.preventDefault();
      if (reduced) return;
      stop();
      setTug(center);
      window.clearTimeout(tugTimer.current);
      tugTimer.current = window.setTimeout(() => setTug(null), 180);
    }
  }

  return (
    <section {...rest} data-slot="team-lanyard-rail" data-mode={carousel ? "carousel" : "rail"}
      data-active={active ?? ""} data-flipped={flipped ?? ""}
      className={`relative isolate w-full overflow-hidden rounded-[1.7rem] bg-background text-foreground ${className ?? ""}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse at 50% 34%,color-mix(in oklab,var(--color-chart-1,#b98e57) 16%,transparent),transparent 67%)" }} />
      {(eyebrow || heading) && (
        <header className="px-5 pt-7 text-center">
          {eyebrow && <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">{eyebrow}</p>}
          {heading && <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">{heading}</h2>}
        </header>
      )}
      <div ref={stage} data-stage role="group" aria-label={heading ?? "Team badges"}
        className="relative mt-5 w-full touch-pan-y select-none overflow-hidden"
        style={{ height: count ? stageHeight : 0 }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={(e) => finish(e, false)} onPointerCancel={(e) => finish(e, true)}
        onPointerLeave={() => { if (!gesture.current) pointerFocus.current = false; }}
        onLostPointerCapture={(event) => { if (event.target === event.currentTarget) finish(event, true); }} onKeyDown={onKey}>
        {count > 0 && <div aria-hidden="true" data-rail className="pointer-events-none absolute inset-x-4 top-[14px] z-0 h-[7px] rounded-full"
          style={{ background: "linear-gradient(#33413b,#c2c8b8 19%,#8d9b90 48%,#354139 66%,#22312a)", boxShadow: "0 7px 9px #0003" }} />}
        {items.map((item, index) => {
          const isActive = active === index;
          const isFlipped = flipped === index;
          const tone = TONES[(item.tone ?? (index % 5) + 1) - 1] ?? TONES[0];
          const strap = 63 + scaledDrop(item, index);
          const position = width / 2 + (index - (carousel ? center : (count - 1) / 2)) * pitch - badgeW / 2;
          const pull = movement.mode === "pull" && movement.index === index ? movement.dy : tug === index ? 24 : 0;
          let slide = 0;
          if (movement.mode === "swipe") slide = movement.dx;
          else if (movement.mode === "slide") {
            const distance = index - movement.index;
            if (!distance) slide = movement.dx;
            else if (Math.sign(distance) === Math.sign(movement.dx)) {
              slide = Math.sign(movement.dx) * Math.max(0, Math.abs(movement.dx) - Math.abs(distance) * badgeW * .2);
            }
          }
          const swing = reduced ? 0 : clamp(-slide * .09, -12, 12);
          const transition = movement.mode || reduced ? "none" : `transform 430ms ${EASE}`;
          const turn = isFlipped ? 180 : isActive ? 0 : index % 2 ? -9 : 9;
          const tilt = isActive || isFlipped ? 0 : index % 2 ? 1.6 : -1.6;
          const isRoving = index === center;
          return (
            <div key={item.id} data-lanyard={index}
              className="absolute left-0 top-[13px]"
              style={{ width: badgeW, height: strap + badgeH + 62, transform: `translate3d(${position + slide}px,0,0)`, transition,
                zIndex: isFlipped ? 4 : isActive || isRoving ? 3 : 2, pointerEvents: "none" }}>
              <div className="absolute inset-0 origin-top" style={{ transform: `rotate(${swing}deg)`, transition }}>
                <span aria-hidden="true" className="absolute left-1/2 top-0 h-[15px] w-[12px] -translate-x-1/2 rounded-[45%] border-2 border-[#bbc4b4] shadow-sm" />
                <span aria-hidden="true" className="absolute left-1/2 top-[11px] w-2.5 -translate-x-1/2 rounded-sm"
                  style={{ height: strap, background: `repeating-linear-gradient(135deg,#fff2 0 1px,transparent 1px 3px),linear-gradient(90deg,#0003,transparent 55%,#0004),${tone}`,
                    boxShadow: "2px 2px 4px #0004" }} />
                <span aria-hidden="true" className="absolute left-1/2 size-5 -translate-x-1/2 rounded-full border border-[#bfc6b3]/50"
                  style={{ top: 6 + strap, background: "radial-gradient(circle at 39% 29%,#849287,#50625a 49%,#27342d 70%)", boxShadow: "0 3px 5px #0005" }} />
                <span aria-hidden="true" className="absolute left-1/2 w-px -translate-x-1/2 bg-foreground/65"
                  style={{ top: 26 + strap, height: 9 + pull, transition: movement.mode || reduced ? "none" : "height 330ms ease" }} />
                <div className="absolute inset-x-0 [perspective:900px]" style={{ top: 33 + strap, height: badgeH,
                  transform: `translateY(${pull}px) rotate(${tilt}deg)`, transition }}>
                  <button ref={(node) => { buttons.current[index] = node; }} type="button"
                    data-badge={index} data-flipped={isFlipped ? "true" : "false"} data-active={isActive || undefined}
                    aria-label={`${item.name}, ${item.role}`} aria-pressed={isFlipped}
                    aria-describedby={`${uid}-caption`} tabIndex={isRoving ? 0 : -1}
                    className="pointer-events-auto absolute inset-0 cursor-pointer rounded-xl text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse" && !carousel && !gesture.current && flipped === null) {
                        stop(); select(index);
                      }
                    }}
                    onFocus={() => { if (!pointerFocus.current) { stop(); select(index); } }}
                    onClick={(event) => {
                      if (event.detail !== 0 && swallowClick.current) { swallowClick.current = false; return; }
                      stop();
                      if (event.detail !== 0 && carousel && active !== index) { select(index); return; }
                      activateBadge(index);
                    }}>
                    <span data-flip className="absolute inset-0 block [transform-style:preserve-3d]"
                      style={{ transform: `rotateY(${turn}deg)`, transition: reduced ? "none" : `transform 520ms ${EASE}` }}>
                      <span data-face="front" aria-hidden={isFlipped}
                        className="absolute inset-0 flex flex-col items-center overflow-hidden rounded-xl border border-border bg-card px-2 pb-2 text-card-foreground shadow-[0_14px_20px_-11px_#0009] [backface-visibility:hidden] [transform:translateZ(1px)]">
                        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-11"
                          style={{ background: `repeating-linear-gradient(135deg,#fff0 0 6px,#fff2 6px 7px),linear-gradient(180deg,#fff3,transparent 65%,#0003),${tone}` }} />
                        <span aria-hidden="true" className="absolute top-1.5 h-1.5 w-7 rounded-full bg-background shadow-[inset_0_1px_2px_#0008]" />
                        <span className="relative mt-5 block size-12 shrink-0 rounded-full bg-card p-[2px] shadow-sm">
                          <Portrait image={item.image} key={item.image} />
                        </span>
                        <span title={item.name} className="mt-1 line-clamp-2 w-full text-center text-[13px] leading-tight font-semibold">{item.name}</span>
                        <span className="mt-0.5 text-center text-[11px] leading-tight text-muted-foreground">{item.role}</span>
                        {item.team && <span className="mt-auto w-full border-t border-dashed border-border pt-1 text-center text-[9px] leading-tight tracking-wide text-muted-foreground">{item.team}</span>}
                      </span>
                      <span data-face="back" aria-hidden={!isFlipped}
                        className="absolute inset-0 flex flex-col overflow-hidden rounded-xl border border-border bg-card p-2 pt-6 text-card-foreground shadow-[0_14px_20px_-11px_#0009] [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(1px)]">
                        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-4"
                          style={{ background: `repeating-linear-gradient(135deg,#fff0 0 6px,#fff2 6px 7px),${tone}` }} />
                        <span className="line-clamp-2 text-xs leading-tight font-semibold">{item.name}</span>
                        <span className="mt-0.5 text-[10px] leading-tight text-muted-foreground">{item.role}</span>
                        {item.bio && <span className="mt-1.5 line-clamp-4 text-[10px] leading-tight">{item.bio}</span>}
                        {item.tags?.length ? (
                          <span className="mt-auto flex flex-wrap gap-0.5 border-t border-border pt-1">
                            {item.tags.slice(0, 3).map((tag, i) => <span key={`${tag}-${i}`} className="max-w-full truncate rounded-full bg-muted px-1 py-0.5 text-[8px] leading-none text-muted-foreground">{tag}</span>)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                  <span aria-hidden="true" className="pointer-events-none absolute -top-1 left-1/2 h-3 w-5 -translate-x-1/2 rounded-[3px]"
                    style={{ background: "linear-gradient(#c5d0c6aa,#83938b77 48%,#bac9bfaa)", boxShadow: "0 1px 3px #0004" }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {carousel && count > 1 && (
        <div role="group" aria-label={labels.show} className="-mt-6 flex flex-wrap justify-center px-4">
          {items.map((item, index) => (
            <button key={item.id} type="button" aria-label={`${labels.show} ${item.name}`}
              aria-current={center === index ? "true" : undefined} onClick={() => { stop(); select(index); }}
              className="grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span aria-hidden="true" className={`h-1.5 rounded-full ${center === index ? "w-5 bg-foreground" : "w-1.5 bg-muted-foreground"}`} />
            </button>
          ))}
        </div>
      )}
      <div className="relative flex min-h-20 flex-col items-center px-5 pb-4 text-center">
        <div id={`${uid}-caption`} aria-live="polite">
          <p className="text-sm font-medium">{person ? `${person.name} · ${person.role}` : count ? caption : "No team badges to show."}</p>
          {person && <p className="mt-1 text-xs text-muted-foreground">{current === flipped ? labels.back : labels.flip}</p>}
          {current === flipped && person?.bio && <span className="sr-only">{person.bio}</span>}
        </div>
        {activeLinks.length > 0 && (
          <div data-lanyard-links className="mt-2 flex flex-wrap justify-center gap-2">
            {activeLinks.map((link) => (
              <a key={`${link.label}:${link.href}`} href={link.href}
                onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); setFlipped(null); } }}
                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {link.label}
              </a>
            ))}
          </div>
        )}
        {action}
      </div>
    </section>
  );
}

export default TeamLanyardRail;
