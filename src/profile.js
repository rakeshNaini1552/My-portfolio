/* Puts the résumé and portfolio.js together. Every tile reads from here. */
import resume from "./resume.json";
import highlights from "./highlights.json";
import {
  bigProjects,
  certificateLinks,
  ended,
  intro,
  moreCertificates,
  moreEducation,
  moreSkills,
  newJobs
} from "./portfolio";

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/* ---------- skills ---------- */

// "Java 8/11/17/21" -> Java, "Google BigQuery" -> BigQuery, "Maven/Gradle" -> both
export function skillNames(item) {
  const name = item
    .replace(/\(.*?\)/g, "")
    .replace(/\s+v?\d[\d./+ ]*$/, "")
    .replace(/^(Apache|Google|Amazon)\s+/, "")
    .replace(/^(React|Angular|Vue)\.?js$/i, "$1")
    .replace(/^(?:AWS|Azure)\s+(?=API Gateway|Cosmos DB)/, "")
    .trim();
  return /^[A-Za-z]{3,}\/[A-Za-z]{3,}$/.test(name) ? name.split("/") : [name];
}

// Other ways a skill shows up in a sentence
const ALSO_WRITTEN = {
  AWS: "AWS|Amazon",
  Kubernetes: "Kubernetes|EKS|AKS",
  REST: "REST|RESTful",
  Hibernate: "Hibernate|JPA",
  "Spring Data JPA": "Spring Data"
};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const mentions = (text, skill) =>
  new RegExp(
    `(^|[^A-Za-z0-9])(${ALSO_WRITTEN[skill] || escape(skill)})(?![A-Za-z0-9])`
  ).test(text);

const listed = [];
const groups = resume.skills
  .filter(g => !/practice/i.test(g.group)) // ways of working, not tools
  .map(g => ({
    name: g.group,
    skills: [...(moreSkills[g.group] || []), ...g.items]
      .reduce((all, item) => all.concat(skillNames(item)), [])
      .filter(s => {
        if (!s || listed.some(l => same(l, s))) return false;
        listed.push(s);
        return true;
      })
  }));

/* ---------- jobs ---------- */

const known = company => resume.experience.some(j => same(j.company, company));
const jobs = [
  ...newJobs.filter(j => !known(j.company)),
  ...resume.experience.map(j =>
    ended[j.company]
      ? {...j, date: j.date.replace(/present|current|now/i, ended[j.company])}
      : j
  )
].map(j => {
  const text = [j.summary, ...j.points].join(" ");
  return {
    ...j,
    short: highlights.jobs[j.company] || null,
    uses: listed.filter(s => mentions(text, s))
  };
});

/* ---------- skills, sorted by whether there is something to show ---------- */

const {projects} = bigProjects;
const used = s => jobs.concat(projects).some(x => x.uses.includes(s));
const fromProjects = projects
  .reduce((all, p) => all.concat(p.uses), [])
  .filter((s, i, all) => all.indexOf(s) === i && !listed.includes(s));

const skillGroups = [
  ...groups.map(g => ({...g, skills: g.skills.filter(used)})),
  {name: "From my projects", skills: fromProjects}
].filter(g => g.skills.length);

/* ---------- the rest ---------- */

const role = resume.experience[0].role;
const firstSentence = (resume.summary.match(/^.*?[.!?](?=\s|$)/) || [""])[0];
const withoutRole = firstSentence.replace(
  new RegExp(`^${escape(role)}\\s+with\\s+`, "i"),
  ""
);

export const profile = {
  name: resume.name,
  role: role.charAt(0) + role.slice(1).toLowerCase(),
  intro:
    intro ||
    (highlights.pitch && highlights.pitch.text) ||
    withoutRole.charAt(0).toUpperCase() + withoutRole.slice(1),
  email: resume.email,
  phone: resume.phone,
  linkedin: resume.linkedin,
  github: resume.github,
  resumeFile: `${process.env.PUBLIC_URL}/${resume.file}`,
  jobs,
  skillGroups,
  otherSkills: listed.filter(s => !used(s)),
  education: [
    ...resume.education,
    ...moreEducation.filter(
      e => !resume.education.some(r => same(r.school, e.school))
    )
  ],
  certificates: [
    ...resume.certifications.map(c => ({
      ...c,
      ...certificateLinks.find(l => l.match.test(c.title))
    })),
    ...moreCertificates
  ]
};
