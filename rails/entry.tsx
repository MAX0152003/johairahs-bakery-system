import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import ClothingRailHero, { type RailGarment } from "@/components/ui/product-rail-gallery";
import TeamLanyardRail, { type LanyardMember } from "@/components/ui/team-lanyard-rail";
import railCss from "@/styles/rail.css?inline";

export type RailProps =
  | { kind: "catalog"; items: RailGarment[]; heading?: string; caption?: string }
  | { kind: "team" | "profile"; items: LanyardMember[]; heading?: string; caption?: string };

const galleries = new WeakMap<HTMLElement, {root: Root; wrap: HTMLDivElement}>();

class RailHost extends HTMLElement {
  disconnectedCallback() {
    const session = galleries.get(this);
    if (!session) return;
    queueMicrotask(() => {
      if (this.isConnected || galleries.get(this) !== session) return;
      session.root.unmount();
      session.wrap.remove();
      galleries.delete(this);
    });
  }
}
if (!customElements.get("bakery-rail1015")) customElements.define("bakery-rail1015", RailHost);

class RailErrorBoundary extends React.Component<{ host: HTMLElement; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.host.removeAttribute("data-rail-ready"); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function mountRail(host: HTMLElement, props: RailProps): void {
  if (!host.isConnected || !props.items.length) return;
  let mounted = galleries.get(host);
  if (!mounted) {
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    if (!shadow.querySelector("style")) {
      const style = document.createElement("style");
      style.textContent = railCss;
      shadow.append(style);
    }
    const wrap = document.createElement("div");
    shadow.append(wrap);
    mounted = { root: createRoot(wrap), wrap };
    galleries.set(host, mounted);
  }
  mounted.root.render(<RailErrorBoundary host={host}><RailView host={host} data={props}/></RailErrorBoundary>);
}

function RailView({ host, data }: { host: HTMLElement; data: RailProps }) {
  const appearance = () => document.documentElement.dataset.j450Theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const [theme,setTheme] = React.useState(appearance);
  React.useLayoutEffect(() => {
    host.dataset.railReady = "true";
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setTheme(appearance());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-j450-theme"]});
    mq.addEventListener("change",update);
    return () => { observer.disconnect(); mq.removeEventListener("change",update); host.removeAttribute("data-rail-ready"); };
  },[host]);
  return <div className={`rail-theme${theme === "dark" ? " dark" : ""}`}>
    {data.kind === "catalog"
      ? <ClothingRailHero items={data.items} heading={data.heading} caption={data.caption} hanger="none" presentation="floating" autoplay={false}
            labels={{ front:"Front", back:"Back", close:"Close", show:"Show product" }} />
      : <TeamLanyardRail items={data.items} heading={data.heading} caption={data.caption} autoplay={false}
            labels={{ flip:"Turn the badge",back:"Turn it back",show:"Show team member" }} />}
  </div>;
}
