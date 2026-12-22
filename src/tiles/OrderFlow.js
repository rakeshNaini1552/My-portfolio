import React, {useEffect, useRef, useState} from "react";
import {createFlow, SERVICES} from "./flow";

const nameOf = id => (SERVICES.find(s => s.id === id) || {}).name;
const count = n => (n === 1 ? "1 order" : `${n} orders`);

function describe({kind, service, waiting, waited}) {
  if (kind === "down")
    return [`${nameOf(service)} is down`, `${count(waiting)} waiting in line`];
  if (kind === "recovering")
    return [
      `${nameOf(service)} is back`,
      `${count(waiting)} left to work through`
    ];
  if (kind === "caught-up")
    return ["All caught up", `${count(waited)} waited, none were lost`];
  return [
    "What I build, in miniature",
    "Take a service down and watch the orders recover"
  ];
}

export default function OrderFlow() {
  const root = useRef(null);
  const canvas = useRef(null);
  const flow = useRef(null);
  const [status, setStatus] = useState({
    kind: "running",
    waiting: 0,
    delivered: 0
  });
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const c = canvas.current;
    const ctx = c.getContext("2d");
    if (!ctx || !("IntersectionObserver" in window)) return undefined;
    flow.current = createFlow();
    let w = 0;
    let h = 0;
    let frame = 0;
    let before = 0;
    let shown = "";
    let last = null;

    const draw = () => {
      const css = getComputedStyle(root.current);
      const ink = css.getPropertyValue("--ink");
      const accent = css.getPropertyValue("--accent-ink");
      const y = h / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = css.getPropertyValue("--line");
      ctx.fillRect(0, y - 0.5, w, 1);
      const pay = SERVICES[1].at;
      flow.current.orders().forEach(o => {
        const len = Math.max(6, Math.min(26, w * 0.012 + o.v * w * 0.0011));
        ctx.fillStyle = o.s > pay ? accent : ink;
        ctx.fillRect((o.s / 100) * w - len / 2, y - 2, len, 4);
      });
    };
    const report = news => {
      const now = flow.current.state();
      if (news) last = {kind: "caught-up", ...news};
      else if (now.kind !== "running") last = null;
      const next = last ? {...last, delivered: now.delivered} : now;
      if (next.kind === "running") next.waiting = 0;
      const key = JSON.stringify(next);
      if (key !== shown) {
        shown = key;
        setStatus(next);
      }
    };
    const tick = t => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((t - before) / 1000 || 0, 0.05);
      before = t;
      report(flow.current.step(dt));
      draw();
    };
    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * ratio;
      c.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    fit();
    const start = () => {
      cancelAnimationFrame(frame);
      before = performance.now();
      if (!still) frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([e]) =>
      e.isIntersecting ? start() : cancelAnimationFrame(frame)
    );
    watch.observe(root.current);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, {attributeFilter: ["data-theme"]});
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      theme.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [still]);

  const busy = status.kind === "down" || status.kind === "recovering";
  const [headline, detail] = describe(status);
  return (
    <section className={`tile flow s12 is-${status.kind}`} ref={root}>
      <div className="flow-top">
        <div>
          <h2>{headline}</h2>
          <p>{detail}</p>
        </div>
        {!still && <p className="flow-count">{status.delivered} delivered</p>}
      </div>
      <p className="sr-only" role="status">
        {status.kind === "running" ? "" : headline}
      </p>
      <div className="flow-line">
        <canvas ref={canvas} aria-hidden="true" />
        {SERVICES.map(({id, name, at}) => {
          const down = status.kind === "down" && status.service === id;
          return (
            <button
              key={id}
              type="button"
              className={down ? "service is-down" : "service"}
              style={{left: `${at}%`}}
              disabled={still}
              aria-disabled={busy}
              aria-label={down ? `${name} is down` : `Take ${name} down`}
              onClick={() => !busy && flow.current && flow.current.takeDown(id)}
            >
              {name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
