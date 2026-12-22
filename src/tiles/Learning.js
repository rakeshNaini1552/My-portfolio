import React from "react";
import {profile} from "../profile";
import {OutIcon} from "../components/Icons";

const main = profile.certificates.find(c => c.image);
const rest = profile.certificates.filter(c => c !== main);

export const Learning = () => (
  <div className="stackup learning s4">
    {profile.education.map(e => (
      <section className="tile degree" key={e.school}>
        <div>
          <h3>{e.degree}</h3>
          <p>{e.school}</p>
        </div>
        <p className="degree-foot">
          {e.date && <span>{e.date}</span>}
          {e.gpa && <span>GPA {e.gpa}</span>}
        </p>
      </section>
    ))}
  </div>
);

export const Certificate = () =>
  main ? (
    <a
      className="tile certificate s4"
      href={main.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <img src={main.image} alt="" width="180" height="180" />
      <h3>{main.title}</h3>
      <span>
        {main.date ? `Earned ${main.date}` : "See the badge"} <OutIcon />
      </span>
    </a>
  ) : null;

export function OtherCertificates() {
  if (!rest.length) return null;
  const tiles = rest.map(c => {
    const Tag = c.url ? "a" : "div";
    const link = c.url
      ? {href: c.url, target: "_blank", rel: "noopener noreferrer"}
      : {};
    return (
      <Tag className="tile simulation" key={c.title} {...link}>
        <h3>{c.title}</h3>
        <p>{c.text || c.date}</p>
        {c.url && (
          <span>
            See the certificate <OutIcon />
          </span>
        )}
      </Tag>
    );
  });
  return <div className="stackup s4">{tiles}</div>;
}
