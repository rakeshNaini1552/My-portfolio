import React, {useEffect, useRef, useState} from "react";

/* Draws a project's architecture. It is drawn twice, across and down, and the
   stylesheet shows whichever fits the tile. */
const ACROSS = {cx: 164, cy: 84, w: 122, h: 42};
const DOWN = {cx: 122, cy: 80, w: 108, h: 40};

function route([ax, ay], [bx, by], {w, h}, flip) {
  const [x1, y1] = flip ? [ay, ax] : [ax, ay];
  const [x2, y2] = flip ? [by, bx] : [bx, by];
  const back = ([p, q]) => (flip ? [q, p] : [p, q]);
  const hw = (flip ? h : w) / 2;
  const hh = (flip ? w : h) / 2;
  const s = Math.sign(x2 - x1);
  let pts;
  if (Math.abs(x2 - x1) < 1) {
    const t = Math.sign(y2 - y1);
    pts = [
      [x1, y1 + t * hh],
      [x2, y2 - t * hh]
    ];
  } else {
    const from = x1 + s * hw;
    const to = x2 - s * hw;
    // Turn close to the start, so lines from one box share a trunk.
    const mid = from + s * Math.min(Math.abs(to - from) / 2, 21);
    pts =
      Math.abs(y2 - y1) < 1
        ? [
            [from, y1],
            [to, y2]
          ]
        : [
            [from, y1],
            [mid, y1],
            [mid, y2],
            [to, y2]
          ];
  }
  return pts.map(p => back(p).join(" ")).join(" L ");
}

function Drawing({nodes, links, size, flip, picked, onPick}) {
  const at = Object.keys(nodes).reduce((all, id) => {
    const [, c, r] = nodes[id];
    all[id] = flip
      ? [r * size.cx + size.w / 2 + 1, c * size.cy + size.h / 2 + 1]
      : [c * size.cx + size.w / 2 + 1, r * size.cy + size.h / 2 + 1];
    return all;
  }, {});
  const all = Object.values(at);
  const width = Math.max(...all.map(p => p[0])) + size.w / 2 + 1;
  const height = Math.max(...all.map(p => p[1])) + size.h / 2 + 1;
  return (
    <svg
      className={flip ? "diagram-down" : "diagram-across"}
      viewBox={`0 0 ${width} ${height}`}
      style={{maxWidth: width * 1.12}}
    >
      {links.map(([a, b, both], i) => {
        const d = `M ${route(at[a], at[b], size, flip)}`;
        return (
          <g
            key={a + b}
            className={a === picked || b === picked ? "is-on" : ""}
          >
            <path className="wire" d={d} />
            <path
              className="pulse"
              d={d}
              pathLength="100"
              style={{
                animationDelay: `${-i * 0.83}s`,
                animationDirection: both ? "alternate" : "normal"
              }}
            />
          </g>
        );
      })}
      {Object.keys(nodes).map(id => (
        <g
          key={id}
          className={`node ${id === picked ? "is-on" : ""}`}
          role="button"
          tabIndex="0"
          aria-label={nodes[id][0]}
          aria-pressed={id === picked}
          onClick={() => onPick(id === picked ? null : id)}
          onKeyDown={e => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            onPick(id === picked ? null : id);
          }}
        >
          <rect
            x={at[id][0] - size.w / 2}
            y={at[id][1] - size.h / 2}
            width={size.w}
            height={size.h}
            rx="10"
          />
          <text x={at[id][0]} y={at[id][1]} dy="0.35em">
            {nodes[id][0]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Diagram({name, nodes, links}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  const columns = Math.max(...Object.values(nodes).map(n => n[1])) + 1;
  const label = `How ${name} works: ${links
    .map(([a, b]) => `${nodes[a][0]} to ${nodes[b][0]}`)
    .join(", ")}.`;
  const node = picked && nodes[picked];
  const pick = {picked, onPick: setPicked};
  return (
    <div className="diagram-wrap">
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className={`diagram cols-${Math.ceil(columns)} ${
          seen ? "is-seen" : ""
        }`}
      >
        <Drawing nodes={nodes} links={links} size={ACROSS} {...pick} />
        <Drawing nodes={nodes} links={links} size={DOWN} flip {...pick} />
      </div>
      <div className="diagram-note" aria-live="polite">
        {node ? (
          <>
            <p>
              <strong>{node[0]}.</strong> {node[3]}
            </p>
            <p className="diagram-tech">{node[4]}</p>
          </>
        ) : (
          <p className="diagram-tech">
            Select a box to see what that part does.
          </p>
        )}
      </div>
    </div>
  );
}
