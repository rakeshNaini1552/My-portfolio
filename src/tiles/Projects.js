import React, {useEffect, useState} from "react";
import {bigProjects, openSource} from "../portfolio";
import {profile} from "../profile";
import {OutIcon} from "../components/Icons";
import Diagram from "../components/Diagram";

export function ProjectTile({project: p, skill}) {
  const dim = skill && !p.uses.includes(skill);
  return (
    <article className={`tile project s${p.span || 6} ${dim ? "is-dim" : ""}`}>
      <div className="project-head">
        <h3>{p.projectName}</h3>
        <p className="project-links">
          {p.footerLink.map(({name, url}) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {name}
              <span className="sr-only"> for {p.projectName}</span> <OutIcon />
            </a>
          ))}
        </p>
      </div>
      <p className="project-text">{p.projectDesc}</p>
      {p.diagram && <Diagram name={p.projectName} {...p.diagram} />}
    </article>
  );
}

// Repositories pinned on GitHub that aren't already on the board.
export function Pinned() {
  const [repos, setRepos] = useState([]);
  useEffect(() => {
    if (!openSource.display || typeof fetch !== "function") return;
    const shown = JSON.stringify(bigProjects.projects).toLowerCase();
    fetch(`${process.env.PUBLIC_URL}/profile.json`)
      .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(({data}) =>
        setRepos(
          data.user.pinnedItems.edges
            .map(e => e.node)
            .filter(r => r && !shown.includes(r.url.toLowerCase()))
        )
      )
      .catch(() => {}); // no profile.json: there is simply nothing to add
  }, []);
  if (!repos.length) return null;
  return (
    <section className="tile pinned s12">
      <h3>Also pinned on GitHub</h3>
      <ul>
        {repos.map(r => (
          <li key={r.id}>
            <a href={r.url} target="_blank" rel="noopener noreferrer">
              {r.name} <OutIcon />
            </a>
            {r.description && <p>{r.description}</p>}
          </li>
        ))}
      </ul>
      <a href={profile.github} target="_blank" rel="noopener noreferrer">
        Everything on GitHub <OutIcon />
      </a>
    </section>
  );
}
