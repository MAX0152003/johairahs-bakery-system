"use client";

import * as React from "react";

export type GarmentKind = "tee" | "knit" | "hoodie" | "shirt" | "jacket" | "coat";
export interface RailGarment {
  id: string;
  name: string;
  description?: string;
  kind?: GarmentKind;
  color?: string;
  trim?: string;
  image?: string;
  backImage?: string;
  sideImage?: string;
  tag?: string;
  details?: string[];
  galleryTone?: string;
}
export interface ClothingRailHeroLabels { front: string; back: string; close: string; show: string }
export interface ClothingRailHeroProps extends React.ComponentProps<"section"> {
  items: RailGarment[];
  eyebrow?: string;
  heading?: string;
  caption?: string;
  action?: React.ReactNode;
  autoplay?: boolean;
  interval?: number;
  hanger?: "wood" | "matte" | "none";
  presentation?: "rail" | "floating";
  labels?: ClothingRailHeroLabels;
  onOpenChange?: (index: number | null) => void;
}

const DEFAULT_LABELS = { front: "Front", back: "Back", close: "Close", show: "Show" };
const REST = -52;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));
type Hook = NonNullable<ClothingRailHeroProps["hanger"]>;
type Body = { x: number; vx: number; a: number; va: number; swing: number; vs: number };
type Gesture = { id: number; x: number; y: number; previousX: number; previousTime: number; velocity: number; offset: number; index: number; dragging: boolean | null };
const FALLBACK_FABRIC: Record<GarmentKind, [number, number]> = {
  tee: [122, 230], knit: [205, 235], hoodie: [210, 240], shirt: [211, 247], jacket: [218, 242], coat: [243, 292],
};
const H = "M100 38V7c0-5 4-8 8-8s7 3 7 7";
const W = "M39 60Q71 42 100 38q29 4 61 22";

function ProductArt({ item, src, hanger, back = false }: { item: RailGarment; src?: string; hanger: Hook; back?: boolean }) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);
  const uid = React.useId().replace(/[^a-z0-9-]/gi, "");
  const [cuff, hem] = FALLBACK_FABRIC[item.kind ?? "tee"];
  const collar = back ? "M78 55Q100 49 122 55" : "M78 55Q100 81 122 55";
  return <>
    {hanger !== "none" && <svg aria-hidden="true" viewBox="0 0 200 310" className="pointer-events-none absolute inset-0 size-full overflow-visible">
      <defs><linearGradient id={uid}><stop stopColor="#595c60"/><stop offset=".42" stopColor="#f4f3ea"/><stop offset="1" stopColor="#6b7073"/></linearGradient></defs>
      <path d={H} fill="none" stroke={`url(#${uid})`} strokeWidth="3" strokeLinecap="round"/>
      <path d={W} fill="none" stroke={hanger === "wood" ? "#9f6944" : "#515559"} strokeWidth="8" strokeLinecap="round"/>
      <path d={W} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5"/>
    </svg>}
    {src && !failed ? <img key={src} alt="" src={src} onError={() => setFailed(true)} draggable={false} decoding="async"
      className={`pointer-events-none absolute inset-x-0 bottom-0 w-full select-none object-contain ${hanger === "none" ? "h-full" : "h-[83%]"}`}
      style={{ filter: "drop-shadow(0 12px 11px rgb(0 0 0 /.3))" }} />
      : !src && item.kind ? <svg aria-hidden="true" viewBox="0 0 200 310" className="pointer-events-none absolute inset-0 size-full">
        <path d={`${collar}l37 13 23 ${cuff - 68}-26 11-12-27v${hem - cuff + 15}q-44 7-88 0v-${hem - cuff + 15}l-12 27-26-11 23-${cuff - 68}Z`}
          fill={item.color ?? "#998f81"} stroke={item.trim ?? "#766a59"} strokeWidth="2" strokeLinejoin="round"/>
        <path d={collar} stroke={item.trim ?? "#766a59"} fill="none" strokeWidth="5"/>
      </svg> : <span aria-hidden="true" className="absolute inset-x-[22%] inset-y-[18%] grid place-items-center rounded-xl border border-dashed border-border bg-muted text-xs text-muted-foreground">No photo</span>}
  </>;
}

const styles: Record<string, React.CSSProperties> = {
  room: {
    background: "radial-gradient(ellipse at 52% 24%,color-mix(in oklab,var(--color-foreground) 12%,transparent),transparent 66%), var(--color-background)",
    border: "1px solid var(--color-border)",
  },
  rail: {
    background: "linear-gradient(180deg,#69635d 4%,#f9ebd3 26%,#a4927c 53%,#3f3933 82%,#6e6151)",
    boxShadow: "0 4px 9px #18160e37",
  },
  sheet: { border: "1px solid var(--color-border)", maxHeight: "calc(100dvh - 2rem)", width: "min(48rem,calc(100% - 2rem))", overscrollBehavior: "contain" },
};
function visibleMode(width: number, count: number, floating: boolean) {
  const mobile = count > 1 && (width < 650 || width / count < 102);
  const box = floating ? clamp(width * .66, 164, 262) : mobile ? clamp(width * .5, 105, 218) : clamp(width / Math.max(2.3, count * .77), 92, 245);
  return { mobile, box };
}

export function ClothingRailHero({
  items, eyebrow, heading, caption, action, autoplay = false, interval = 2600, hanger = "wood", presentation = "rail",
  labels = DEFAULT_LABELS, onOpenChange, className = "", ...rest
}: ClothingRailHeroProps) {
  const floating = presentation === "floating";
  const displayHanger = floating ? "none" : hanger;
  const id = React.useId();
  const stage = React.useRef<HTMLDivElement>(null);
  const nodes = React.useRef<Array<HTMLButtonElement | null>>([]);
  const bodies = React.useRef<Body[]>([]);
  const frame = React.useRef(0);
  const gesture = React.useRef<Gesture | null>(null);
  const suppressClick = React.useRef(false);
  const [width, setWidth] = React.useState(0);
  const [active, setActive] = React.useState(0);
  const [opened, setOpened] = React.useState<string | null>(null);
  const [isBack, setBack] = React.useState(false);
  const [reduced, setReduced] = React.useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = React.useState(false);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const close = React.useRef<HTMLButtonElement>(null);
  const lift = React.useRef<HTMLDivElement>(null);
  const from = React.useRef<DOMRect | null>(null);
  const restore = React.useRef("");
  const count = items.length;
  const { mobile, box } = visibleMode(width || 390, count, floating);
  const activeIndex = clamp(active, 0, Math.max(0, count - 1));
  const hero = items[activeIndex];
  const item = items.find((p) => p.id === opened);
  const hasBack = !!item && (!!item.backImage || !item.image && !!item.kind);
  const metrics = React.useRef({ width, mobile, box, activeIndex, reduced, count, floating });
  metrics.current = { width, mobile, box, activeIndex, reduced, count, floating };

  React.useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    if (!observer) window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  React.useEffect(() => { setPaused(false); }, [autoplay]);
  React.useEffect(() => {
    if (!autoplay || paused || reduced || item || count < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((index) => (index + 1) % count);
    }, Math.max(1200, Number.isFinite(interval) ? interval : 2600));
    return () => window.clearInterval(timer);
  }, [autoplay, paused, reduced, item, count, interval]);

  const draw = React.useCallback(function run(now: number, prev: number) {
    frame.current = 0;
    const m = metrics.current;
    if (!m.width) return;
    const g = gesture.current;
    const focus = m.activeIndex;
    const layer = bodies.current;
    const basePitch = m.floating ? Math.min(m.box * .83, m.width * .38) : m.mobile ? m.box * .75 : Math.min(m.box * .77, m.width / Math.max(m.count, 1));
    const dt = clamp((now - prev) / 1000, .006, .033);
    let pending = false;
    for (let i = 0; i < m.count; i++) {
      const position = m.width / 2 + (i - (m.mobile || m.floating ? focus : (m.count - 1) / 2)) * basePitch;
      const offset = g?.dragging ? g.offset * (m.mobile ? .68 : i === g.index ? .65 : .24 * Math.exp(-Math.abs(i - g.index) * .58)) : 0;
      const target = m.mobile || m.floating ? position + offset : clamp(position + offset, m.box * .22, m.width - m.box * .22);
      const turn = i === focus ? 0 : m.floating ? (i < focus ? -17 : 17) : REST;
      const b = layer[i] ??= { x: target, vx: 0, a: turn, va: 0, swing: 0, vs: 0 };
      if (m.reduced) { b.x = target; b.vx = 0; b.va = 0; b.swing = 0; b.vs = 0; b.a = turn; }
      else {
        const before = b.vx;
        b.vx += (-124 * (b.x - target) - 20 * b.vx) * dt;
        b.x += b.vx * dt;
        b.va += (-152 * (b.a - turn) - 19 * b.va) * dt;
        b.a += b.va * dt;
        b.vs += (-30 * b.swing - 3.6 * b.vs - clamp((b.vx - before) / dt, -5000, 5000) * .005) * dt;
        b.swing = clamp(b.swing + b.vs * dt, -14, 14);
        pending ||= Math.abs(b.x - target) > .18 || Math.abs(b.vx) > .35 || Math.abs(b.a - turn) > .15 || Math.abs(b.va) > .35 || Math.abs(b.swing) > .08 || Math.abs(b.vs) > .1;
      }
      const node = nodes.current[i];
      if (node) {
        node.style.transform = `translate3d(${b.x - m.box / 2}px,0,0)`;
        node.style.setProperty("--rail-sway", `${b.swing.toFixed(2)}deg`);
        node.style.setProperty("--rail-turn", `${b.a.toFixed(2)}deg`);
        node.style.setProperty("--rail-side", itemOpacity(b.a));
      }
    }
    if (pending || g?.dragging && !m.reduced) frame.current = requestAnimationFrame((t) => run(t, now));
  }, []);
  function itemOpacity(angle: number) { return String(clamp((Math.abs(angle) - 20) / 25, 0, 1)); }
  const kick = React.useCallback(() => {
    if (!frame.current) {
      const now = performance.now();
      frame.current = requestAnimationFrame((t) => draw(t, now));
    }
  }, [draw]);
  React.useLayoutEffect(() => {
    bodies.current.length = count;
    kick();
  }, [count, width, activeIndex, box, reduced, kick]);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const select = (index: number, focus = false) => {
    if (!count) return;
    const next = clamp(index, 0, count - 1);
    setPaused(true);
    setActive(next);
    if (focus) nodes.current[next]?.focus({ preventScroll: true });
  };
  const show = (index: number) => {
    const p = items[index];
    if (!p) return;
    select(index);
    restore.current = p.id;
    from.current = nodes.current[index]?.querySelector("[data-rail-product]")?.getBoundingClientRect() ?? null;
    setBack(false);
    setOpened(p.id);
    onOpenChange?.(index);
  };
  const dismiss = () => {
    setOpened(null);
    onOpenChange?.(null);
    const index = items.findIndex((p) => p.id === restore.current);
    requestAnimationFrame(() => nodes.current[index]?.focus({ preventScroll: true }));
  };
  React.useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal || !item) return;
    if (!modal.open) modal.showModal();
    close.current?.focus({ preventScroll: true });
    const origin = from.current;
    const art = lift.current;
    if (origin && art && !reduced && origin.width > 0) {
      const to = art.getBoundingClientRect();
      if (to.width > 0) {
        const x = origin.x + origin.width / 2 - to.x - to.width / 2;
        const y = origin.y + origin.height / 2 - to.y - to.height / 2;
        art.animate([{ transform: `translate(${x}px,${y}px) scale(${origin.width / to.width})` },
          { transform: `translate(${x * .38}px,${y * .38 - 28}px) scale(.92)`, offset: .54 },
          { transform: "translate(0,0) scale(1)" }], { duration: 500, easing: "cubic-bezier(.22,.85,.3,1)" });
      }
    }
  }, [item, reduced]);
  React.useEffect(() => {
    if (opened && !item) { setOpened(null); onOpenChange?.(null); }
  }, [opened, item, onOpenChange]);

  const down = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    const el = event.target as HTMLElement;
    const button = el.closest<HTMLButtonElement>("[data-garment]");
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, previousX: event.clientX, previousTime: performance.now(), velocity: 0, offset: 0, index: button ? Number(button.dataset.garment) : activeIndex, dragging: null };
  };
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = gesture.current;
    if (!p || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x, dy = event.clientY - p.y;
    if (p.dragging === null && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      p.dragging = Math.abs(dx) > Math.abs(dy) * 1.15;
      if (p.dragging) { suppressClick.current = true; setPaused(true); event.currentTarget.setPointerCapture(event.pointerId); }
    }
    if (!p.dragging) return;
    const now = performance.now();
    p.velocity = p.velocity * .5 + (event.clientX - p.previousX) / Math.max(1, now - p.previousTime) * .5;
    p.previousX = event.clientX;
    p.previousTime = now;
    p.offset = clamp(dx, -box * .8, box * .8);
    kick();
  };
  const finish = (event: React.PointerEvent<HTMLDivElement>, cancel = false) => {
    const p = gesture.current;
    if (!p || p.id !== event.pointerId) return;
    gesture.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (p.dragging) {
      const dx = event.clientX - p.x;
      if (!cancel && (Math.abs(dx) > 38 || Math.abs(p.velocity) > .44)) select(activeIndex + (dx < 0 ? 1 : -1));
      kick();
    }
  };
  return <section {...rest} data-slot="clothing-rail-hero" data-mode={mobile ? "carousel" : "rail"}
    data-active={hero ? activeIndex : ""} data-presentation={presentation} data-gallery-tone={floating ? hero?.galleryTone : undefined} aria-roledescription={floating ? "product gallery" : "product rail"}
    className={`relative isolate w-full overflow-hidden rounded-3xl bg-background text-foreground ${className}`} style={{ ...styles.room, ...(floating ? {border:0} : {}), ...rest.style }}>
    {(heading || eyebrow) && <header className="px-5 pb-3 pt-5 text-center sm:px-8 sm:pt-7">
      {eyebrow && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>}
      {heading && <h2 className="m-0 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{heading}</h2>}
    </header>}
    <div ref={stage} data-stage role="group" aria-label={heading ?? (floating ? "Featured products" : "Product rail")} className="relative w-full touch-pan-y select-none"
      style={{ height: count ? Math.round(box * (floating ? .98 : 1.13) + 35) : "auto", overflow: "clip" }}
      onPointerDown={down} onPointerMove={move} onPointerUp={(e) => finish(e)} onPointerCancel={(e) => finish(e, true)}
      onLostPointerCapture={(e) => { if (e.target === e.currentTarget) finish(e, true); }}
      onKeyDown={(event) => {
        if (!count || !["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
        event.preventDefault();
        select(event.key === "Home" ? 0 : event.key === "End" ? count - 1 : activeIndex + (event.key === "ArrowRight" ? 1 : -1), true);
      }}>
      {count > 0 && !floating && <div aria-hidden="true" data-rail className="pointer-events-none absolute inset-x-3 top-3 h-[7px] rounded-full" style={styles.rail}/>}
      {items.map((entry, i) => {
        const initialX = mobile || floating ? 50 : (i + .5) / count * 100;
        const front = i === activeIndex;
        return <button key={entry.id} ref={(el) => { nodes.current[i] = el; }} type="button" aria-label={entry.name}
          aria-describedby={`${id}-caption`} aria-pressed={front} tabIndex={front ? 0 : -1} data-garment={i} data-gallery-distance={floating ? Math.abs(i-activeIndex) : undefined} data-front={front || undefined}
          className="absolute left-0 top-4 cursor-pointer rounded-xl border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          style={{ width: box, height: box * 1.12, zIndex: front ? 20 : 10, transform: `translate3d(${(width || 390) * initialX / 100 - box / 2}px,0,0)` }}
          onPointerEnter={(event) => { if (event.pointerType === "mouse" && !mobile && !gesture.current) select(i); }}
          onFocus={() => { if (!gesture.current) select(i); }}
          onClick={(event) => {
            if (suppressClick.current) { suppressClick.current = false; return; }
            if (event.detail !== 0 && mobile && i !== activeIndex) select(i);
            else show(i);
          }}>
          <span className={`pointer-events-none absolute inset-0 ${floating ? "origin-center" : "origin-top"}`} style={{ transform: floating ? "none" : "rotate(var(--rail-sway,0deg))" }}>
            {floating && <span aria-hidden="true" data-floating-shadow className="absolute bottom-[10%] left-[22%] right-[22%] h-[9%]"
              style={{borderRadius:"50%",background:"radial-gradient(ellipse,var(--gallery-shadow1026,#2f251b4d),transparent 72%)",opacity:front ? .9 : .32}}/>}
            {!floating && hanger === "none" && <span aria-hidden="true" className="absolute left-1/2 top-0 h-5 w-px -translate-x-1/2 bg-foreground/40" />}
            <span data-rail-product data-floating-product={floating || undefined} className={`absolute inset-x-0 ${floating ? "inset-y-[12%] transition-[translate,scale,opacity] duration-[420ms] ease-out motion-reduce:transition-none" : "bottom-2 top-3"}`} style={{
              transform: "perspective(950px) rotateY(var(--rail-turn,0deg))",
              translate: floating ? (front ? "0 -12px" : "0 1px") : undefined,
              scale: floating ? (front ? "1.12" : ".7") : undefined,
              opacity: floating ? (front ? 1 : .76) : undefined,
            }}>
              <ProductArt item={entry} src={entry.image} hanger={displayHanger}/>
            </span>
            {!floating && front && entry.tag && <span aria-hidden="true" className="absolute right-[9%] top-4 grid justify-items-center text-[11px] font-semibold leading-none text-foreground tabular-nums" style={{ transform: "rotate(calc(-8deg - var(--rail-sway,0deg) / 2))" }}>
              <span className="h-3 w-px bg-muted-foreground/70" />
              <span className="whitespace-nowrap rounded-[3px] border border-border bg-card px-1.5 py-1 shadow-sm">{entry.tag}</span>
            </span>}
            {!floating && entry.sideImage && <span aria-hidden="true" className="absolute inset-x-[19%] bottom-2 top-3"
              style={{ opacity: "var(--rail-side,0)", transform: "perspective(950px) rotateY(-14deg)" }}>
              <ProductArt item={entry} src={entry.sideImage} hanger={displayHanger}/>
            </span>}
          </span>
        </button>;
      })}
    </div>
    {mobile && count > 1 && <div role="group" aria-label={labels.show} className="flex flex-wrap justify-center">
      {items.map((entry, index) => <button key={entry.id} type="button" aria-label={`${labels.show} ${entry.name}`} aria-current={activeIndex === index}
        onClick={() => select(index)} className="grid h-10 w-10 place-items-center rounded-full border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-ring">
        <span aria-hidden="true" className={`block h-1.5 rounded-full ${activeIndex === index ? "w-5 bg-foreground" : "w-1.5 bg-muted-foreground/60"}`}/>
      </button>)}
    </div>}
    <div className="px-5 pb-6 pt-1 text-center">
      <div id={`${id}-caption`} data-gallery-caption={floating || undefined} aria-live={autoplay && !paused ? "off" : "polite"} className="mx-auto grid min-h-16 max-w-[44ch] content-start gap-1">
        <p data-gallery-name={floating || undefined} className="m-0 text-balance text-base font-semibold">{hero?.name ?? caption ?? "No products to show."}</p>
        {hero?.tag && <p data-gallery-price={floating || undefined} className="m-0 text-base font-semibold tabular-nums">{hero.tag}</p>}
        {hero?.description && <p className="m-0 text-sm leading-relaxed text-muted-foreground">{hero.description}</p>}
      </div>
      {action}
      {autoplay && !reduced && count > 1 && <button type="button" onClick={() => setPaused(!paused)}
        className="mt-3 min-h-10 rounded-full border border-border bg-card px-4 text-sm focus-visible:outline-2 focus-visible:outline-ring">
        {paused ? "Resume rotation" : "Pause rotation"}
      </button>}
    </div>
    {item && <dialog ref={dialog} data-gallery-detail={floating || undefined} data-gallery-tone={floating ? item.galleryTone : undefined} onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
      onKeyDown={(event) => {
        if (hasBack && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault(); setBack((old) => !old); return;
        }
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        const root = event.currentTarget.getRootNode() as Document | ShadowRoot;
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && root.activeElement === first && last) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && root.activeElement === last && first) { event.preventDefault(); first.focus(); }
      }}
      aria-labelledby={`${id}-detail`}
      className="m-auto max-w-none overflow-auto rounded-3xl bg-card p-5 text-card-foreground shadow-2xl backdrop:bg-black/65 sm:p-7"
      style={styles.sheet}>
      <div className="grid gap-3">
        <button ref={close} type="button" onClick={dismiss}
          className="min-h-11 justify-self-end rounded-full border border-border bg-background px-4 text-sm focus-visible:outline-2 focus-visible:outline-ring">{labels.close}</button>
        <div className="grid items-center gap-5 sm:grid-cols-[1fr_1fr]">
          <div ref={lift} data-gallery-detail-art={floating || undefined} aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-60">
            <div className="absolute inset-0 transition-transform duration-500 motion-reduce:transition-none [transform-style:preserve-3d]" style={{ transform: `perspective(1000px) rotateY(${isBack ? 180 : 0}deg)` }}>
              <div className="absolute inset-0 [backface-visibility:hidden]"><ProductArt item={item} src={item.image} hanger={displayHanger}/></div>
              {hasBack && <div className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: "rotateY(180deg)" }}>
                <ProductArt item={item} src={item.backImage} hanger={displayHanger} back/>
              </div>}
            </div>
          </div>
          <div className="grid gap-2">
            <h3 id={`${id}-detail`} className="m-0 text-balance text-xl font-semibold sm:text-2xl">{item.name}</h3>
            {item.tag && <p className="m-0 text-lg font-bold tabular-nums">{item.tag}</p>}
            {item.description && <p className="m-0 text-sm text-muted-foreground">{item.description}</p>}
            {!!item.details?.length && <ul className="m-0 flex flex-wrap gap-2 p-0 text-sm">{item.details.map((detail, i) =>
              <li key={`${detail}-${i}`} className="list-none rounded-full border border-border px-3 py-1">{detail}</li>)}</ul>}
            {hasBack && <div role="group" aria-label={`${labels.front} / ${labels.back}`} className="flex gap-2">
              {[false, true].map((side) => <button key={String(side)} type="button" aria-pressed={isBack === side} onClick={() => setBack(side)}
                className={`min-h-11 rounded-full border border-border px-4 text-sm focus-visible:outline-2 focus-visible:outline-ring ${isBack === side ? "bg-foreground text-background" : "bg-background"}`}>
                {side ? labels.back : labels.front}
              </button>)}
            </div>}
          </div>
        </div>
      </div>
    </dialog>}
  </section>;
}

export default ClothingRailHero;
