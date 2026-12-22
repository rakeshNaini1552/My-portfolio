import React from "react";
import {MoonIcon, SunIcon} from "./Icons";
import {bigProjects} from "../portfolio";
import {profile} from "../profile";

const LINKS = [
  {id: "experience", label: "Experience", show: true},
  {id: "skills", label: "Skills", show: true},
  {id: "education", label: "Education", show: true},
  {id: "projects", label: "Projects", show: bigProjects.display},
  {id: "contact", label: "Contact", show: true}
].filter(l => l.show);

export default function Header({isDark, onToggleTheme}) {
  return (
    <header className="header">
      <a
        className="header-home"
        href="#top"
        aria-label={`${profile.name}, back to top`}
      >
        {profile.name
          .split(" ")
          .map(w => w[0])
          .join("")}
      </a>
      <nav aria-label="Sections">
        {LINKS.map(({id, label}) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className="round"
        onClick={onToggleTheme}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  );
}
