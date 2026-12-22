/* Turns a résumé (.docx) into plain data. Used by readResume.js at build time.

   What it relies on, all of which the current résumé does:
   - the name is the first line, contact details follow it
   - section titles sit on their own line (Summary, Skills, Experience, ...)
   - a job starts with a line that ends in its dates: "Walmart   Sep 2025 - Present"
     followed by a line with the role and place
   - skills are lines of "Group: one, two, three" */
const {unzipSync, strFromU8} = require("fflate");

const MONTH =
  "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+\\d{4}";
const RANGE = new RegExp(
  `(${MONTH})\\s*(?:-|–|—|to)\\s*(${MONTH}|present|current|now)\\s*$`,
  "i"
);
const DATE = new RegExp(`(${MONTH})\\s*$`, "i");
const SECTIONS = {
  summary: /^(professional |career )?(summary|profile)$/i,
  skills: /^(technical |core )?(skills|skill set|skills & tools)$/i,
  certifications: /^certifications?( & .*)?$/i,
  experience: /^(work |professional )?experience$/i,
  projects: /^(personal |academic )?projects$/i,
  education: /^education$/i
};

const decode = s =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

function readDocx(bytes) {
  const files = unzipSync(new Uint8Array(bytes));
  // Word keeps a second copy of text boxes and drawings for old versions.
  const xml = strFromU8(files["word/document.xml"]).replace(
    /<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g,
    ""
  );
  const rels = files["word/_rels/document.xml.rels"]
    ? strFromU8(files["word/_rels/document.xml.rels"])
    : "";
  const links = [...rels.matchAll(/Target="(https?:[^"]+)"/g)].map(m =>
    decode(m[1])
  );
  const lines = [];
  for (const [, p] of xml.matchAll(/<w:p[ >]([\s\S]*?)<\/w:p>/g)) {
    // Tab stops are described with the same tag as tabs, so drop them first.
    const body = p.replace(/<w:tabs>[\s\S]*?<\/w:tabs>/g, "");
    const text = [
      ...body.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\b[^>]*\/>/g)
    ]
      .map(m => (m[2] ? "\t" : decode(m[1])))
      .join("");
    const bullet = /<w:numPr>/.test(p) || /^\s*[•▪◦●]/.test(text);
    const clean = text.replace(/^\s*[•▪◦●]\s*/, "").trim();
    if (clean) lines.push({text: clean, bullet});
  }
  return {lines, links};
}

const tidy = s => s.replace(/\s+/g, " ").trim();
// Columns are set apart by a tab, or in some versions by a run of spaces.
const split = s =>
  s
    .split(/\t|\s{3,}/)
    .map(tidy)
    .filter(Boolean);

function parse({lines, links}) {
  const sections = {top: []};
  let here = "top";
  lines.forEach(line => {
    const title = tidy(line.text).replace(/:$/, "");
    const found =
      !line.bullet && Object.keys(SECTIONS).find(k => SECTIONS[k].test(title));
    if (found) {
      here = found;
      sections[here] = sections[here] || [];
    } else sections[here].push(line);
  });
  const get = name => sections[name] || [];

  const [first = {text: ""}, ...rest] = sections.top;
  const head = rest.map(l => l.text).join(" | ");
  const name = tidy(first.text);
  const pick = (re, from = head) => (from.match(re) || [""])[0];

  const skills = get("skills")
    .map(({text}) => text.match(/^([^:]{2,60}):\s*(.+)$/))
    .filter(Boolean)
    .map(([, group, items]) => ({
      group: tidy(group),
      items: items
        .split(/,(?![^(]*\))/)
        .map(tidy)
        .filter(Boolean)
    }));

  const experience = [];
  let before = null; // the last plain line, in case it was a company name
  get("experience").forEach(({text, bullet}) => {
    const job = experience[experience.length - 1];
    const range = !bullet && text.match(RANGE);
    if (range) {
      let company = split(text.slice(0, range.index))[0] || "";
      if (!company && before) {
        // Company on one line, dates on the next
        company = before.text;
        if (job) job.summary = tidy(job.summary.replace(before.text, ""));
      }
      experience.push({
        company: company.replace(/\s*\(.*\)$/, ""),
        date: `${tidy(range[1])} – ${tidy(range[2])}`,
        role: "",
        place: "",
        summary: "",
        points: []
      });
    } else if (!job) return;
    else if (bullet) job.points.push(tidy(text));
    else if (!job.role) {
      [job.role = "", job.place = ""] = split(text);
      job.role = job.role.split(/\s+[–—|-]\s+/)[0];
      // "Software Engineer Chennai, India", with nothing between the two
      const glued = job.role.match(
        /^(.*\b(?:engineer|developer|analyst|consultant|intern|sdet))\s+(\S[^,]*,.+)$/i
      );
      if (glued) [, job.role, job.place] = glued;
    } else job.summary = tidy(`${job.summary} ${text}`);
    before = bullet || range ? null : {text: tidy(text)};
  });

  const education = [];
  get("education").forEach(({text}) => {
    // "School   Dec 2024" then "Degree | GPA: 3.9", in either order
    const date = (text.match(DATE) || [""])[0];
    const gpa = (text.match(/GPA:?\s*([\d.]+)/i) || [])[1] || "";
    const words = tidy(
      text
        .replace(DATE, "")
        .split("|")[0]
        .replace(/,?\s*GPA.*$/i, "")
    ).replace(/[\s,|(–-]+$/, "");
    const isSchool = /universit|college|institute|school/i.test(words);
    const isDegree =
      /master|bachelor|b\.?\s?tech|m\.?\s?s\b|doctor|diploma/i.test(words);
    let last = education[education.length - 1];
    if (!last || (isSchool && last.school) || (isDegree && last.degree)) {
      last = {school: "", degree: "", date: "", gpa: ""};
      education.push(last);
    }
    if (isSchool) last.school = words;
    else if (isDegree) last.degree = words;
    last.date = last.date || tidy(date);
    last.gpa = last.gpa || gpa;
  });

  return {
    name:
      name === name.toUpperCase()
        ? name.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase())
        : name,
    place: tidy((rest[0] ? rest[0].text : "").split("|")[0]).replace(
      /\s*\(.*\)/,
      ""
    ),
    phone: pick(/\+?\d?[\s-]*\(?\d{3}\)?[\s-]*\d{3}[\s-]*\d{4}/).trim(),
    email: pick(/[\w.+-]+@[\w-]+\.[\w.]+/),
    linkedin: links.find(l => /linkedin\.com/i.test(l)) || "",
    github: links.find(l => /github\.com/i.test(l)) || "",
    summary: tidy(
      get("summary")
        .map(l => l.text)
        .join(" ")
    ),
    skills,
    certifications: get("certifications").map(({text}) => {
      const [title, date = ""] = text.split(/:\s*/);
      return {title: tidy(title), date: tidy(date)};
    }),
    experience,
    education: education.filter(e => e.school || e.degree)
  };
}

// Says what is wrong in words, so a bad file stops the build and the live
// site keeps its last good version.
function problems(r) {
  const out = [];
  if (!r.name) out.push("no name on the first line");
  if (!r.email) out.push("no email address near the top");
  if (!r.experience.length)
    out.push(
      'no jobs found under "Experience" (each needs a line ending in dates, like "Walmart   Sep 2025 - Present")'
    );
  r.experience.forEach(j => {
    if (!j.company) out.push(`a job dated ${j.date} has no company name`);
    if (!j.role) out.push(`${j.company || j.date} has no role under it`);
  });
  if (!r.skills.length)
    out.push(
      'no skills found (each line should look like "Databases: PostgreSQL, Oracle")'
    );
  return out;
}

module.exports = {parseResume: bytes => parse(readDocx(bytes)), problems};
