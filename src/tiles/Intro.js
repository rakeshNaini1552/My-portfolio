import React from "react";
import {showOpenToWork} from "../portfolio";
import {profile} from "../profile";
import {OutIcon} from "../components/Icons";
import {useCopy} from "../components/useCopy";
import portrait from "../assets/images/portrait.webp";

export const Intro = () => (
  <section className="tile intro s6">
    <div>
      <h1>{profile.name}</h1>
      <p className="intro-role">{profile.role}</p>
    </div>
    <p className="intro-line">{profile.intro}</p>
  </section>
);

export const Photo = () => (
  <div className="tile photo s3">
    <img src={portrait} alt={profile.name} width="740" height="900" />
  </div>
);

export const Resume = () => (
  <a
    className="tile resume"
    href={profile.resumeFile}
    target="_blank"
    rel="noopener noreferrer"
  >
    <span>
      {showOpenToWork ? "Open to new opportunities" : "My full work history"}
    </span>
    <strong>
      Résumé <OutIcon />
    </strong>
  </a>
);

export function Elsewhere() {
  const [message, copy] = useCopy(profile.email);
  return (
    <nav className="tile elsewhere" aria-label="Find me elsewhere">
      <a href={profile.github} target="_blank" rel="noopener noreferrer">
        GitHub <OutIcon />
      </a>
      {profile.linkedin && (
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn <OutIcon />
        </a>
      )}
      <button type="button" onClick={copy}>
        <span aria-live="polite">{message || "Copy email address"}</span>
      </button>
    </nav>
  );
}
