/* Runs before every start, build and test.
   Reads resume/resume.docx into src/resume.json and puts the file itself where
   the Résumé button can open it. If resume/resume.pdf exists, the button opens
   that instead; the text always comes from the .docx.
   Then brings src/highlights.json, the short version of each job, up to date. */
const fs = require("fs");
const path = require("path");
const {parseResume, problems} = require("./parseResume");
const {summarize} = require("./summarize");
require("dotenv").config();

const at = (...p) => path.join(__dirname, "..", ...p);
const source = at("resume", "resume.docx");

if (!fs.existsSync(source)) {
  console.error("Put your résumé at resume/resume.docx, then run this again.");
  process.exit(1);
}
const resume = parseResume(fs.readFileSync(source));
const wrong = problems(resume);
if (wrong.length) {
  console.error(
    `resume/resume.docx couldn't be read properly:\n- ${wrong.join("\n- ")}`
  );
  process.exit(1);
}
const kind = fs.existsSync(at("resume", "resume.pdf")) ? "pdf" : "docx";
["pdf", "docx"].forEach(k =>
  fs.rmSync(at("public", `resume.${k}`), {force: true})
);
fs.copyFileSync(at("resume", `resume.${kind}`), at("public", `resume.${kind}`));
fs.writeFileSync(
  at("src", "resume.json"),
  `${JSON.stringify({...resume, file: `resume.${kind}`}, null, 2)}\n`
);
console.log(
  `Résumé read: ${resume.experience.length} jobs, ${resume.skills.length} skill groups, ${resume.education.length} degree(s).`
);

const summaries = at("src", "highlights.json");
const saved = fs.existsSync(summaries)
  ? JSON.parse(fs.readFileSync(summaries, "utf8"))
  : {};
summarize(resume, saved, process.env.ANTHROPIC_API_KEY).then(next => {
  const text = `${JSON.stringify(next, null, 2)}\n`;
  if (JSON.stringify(saved) !== JSON.stringify(next))
    fs.writeFileSync(summaries, text);
});
