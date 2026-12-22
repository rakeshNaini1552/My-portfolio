import React, {useEffect, useState} from "react";
import {useLocalStorage} from "./hooks/useLocalStorage";
import {bigProjects} from "./portfolio";
import Header from "./components/Header";
import SkillBar from "./components/SkillBar";
import {Intro, Photo, Resume, Elsewhere} from "./tiles/Intro";
import OrderFlow from "./tiles/OrderFlow";
import Experience from "./tiles/Experience";
import {Learning, Certificate, OtherCertificates} from "./tiles/Learning";
import Skills from "./tiles/Skills";
import {ProjectTile, Pinned} from "./tiles/Projects";
import Contact from "./tiles/Contact";

const Title = ({id, children}) => (
  <h2 className="board-title" id={id}>
    {children}
  </h2>
);

export default function App() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const [isDark, setIsDark] = useLocalStorage("isDark", prefersDark);
  const [skill, setSkill] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <>
      <Header isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} />
      <main className="board" id="top">
        <Intro />
        <Photo />
        <div className="stackup s3">
          <Resume />
          <Elsewhere />
        </div>
        <OrderFlow />

        <Title id="experience">Experience</Title>
        <Experience skill={skill} />

        <Title id="skills">Skills</Title>
        <Skills skill={skill} onPick={setSkill} />

        <Title id="education">Education and certifications</Title>
        <Certificate />
        <Learning />
        <OtherCertificates />

        {bigProjects.display && (
          <>
            <Title id="projects">{bigProjects.title}</Title>
            {bigProjects.projects.map(p => (
              <ProjectTile key={p.projectName} project={p} skill={skill} />
            ))}
            <Pinned />
          </>
        )}

        <Title id="contact">Contact</Title>
        <Contact />
      </main>
      <SkillBar skill={skill} onClear={() => setSkill(null)} />
    </>
  );
}
