import React from "react";
import {bigProjects} from "../portfolio";
import {profile} from "../profile";

const join = names =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export default function Skills({skill, onPick}) {
  const using = list => list.filter(x => x.uses.includes(skill));
  const jobs = using(profile.jobs).map(j => j.company);
  const projects = using(bigProjects.projects).map(p => p.projectName);

  return (
    <section className="tile skills s12" id="skills">
      <div className="skills-side">
        <h2>Skills</h2>
        {skill ? (
          <div className="skills-answer">
            <p className="skills-name">{skill}</p>
            {jobs.length > 0 && (
              <p>
                <a href="#experience">At work</a>
                {join(jobs)}
              </p>
            )}
            {projects.length > 0 && (
              <p>
                <a href="#projects">In projects</a>
                {join(projects)}
              </p>
            )}
          </div>
        ) : (
          <p className="skills-hint">
            Pick one to see the jobs and projects where I used it.
          </p>
        )}
      </div>
      <div className="skills-groups">
        {profile.skillGroups.map(g => (
          <div
            className="skills-group"
            key={g.name}
            role="group"
            aria-label={g.name}
          >
            <h3>{g.name}</h3>
            <div>
              {g.skills.map(s => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={skill === s}
                  onClick={() => onPick(skill === s ? null : s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
        {profile.otherSkills.length > 0 && (
          <div className="skills-group">
            <h3>Also</h3>
            <p>{profile.otherSkills.join(", ")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
