/* Runs before every start, build and test.
   Takes the phone number and LinkedIn out of resume/resume.docx, reads it into
   src/resume.json, and puts the file where the Résumé button can open it.
   Then brings src/highlights.json, the short version of each job, up to date. */
const fs = require("fs");
const path = require("path");
const {parseResume, problems} = require("./parseResume");
const {cleanResume, personal} = require("./cleanResume");
const {summarize} = require("./summarize");
require("dotenv").config();

const at = (...p) => path.join(__dirname, "..", ...p);
const source = at("resume", "resume.docx");

if (!fs.existsSync(source)) {
  console.error("Put your résumé at resume/resume.docx, then run this again.");
  process.exit(1);
}
let file = fs.readFileSync(source);
const taken = personal(file);
if (taken.length) {
  file = cleanResume(file);
  const left = personal(file);
  if (left.length) {
    console.error(
      `resume/resume.docx still shows your ${left.join(
        " and "
      )}. Remove it in Word, then run this again.`
    );
    process.exit(1);
  }
  fs.writeFileSync(source, file); // the repository is public too
  console.log(`Removed from resume/resume.docx: ${taken.join(", ")}.`);
}
const resume = parseResume(file);
const wrong = problems(resume);
if (wrong.length) {
  console.error(
    `resume/resume.docx couldn't be read properly:\n- ${wrong.join("\n- ")}`
  );
  process.exit(1);
}
fs.writeFileSync(at("public", "resume.docx"), file);
fs.writeFileSync(
  at("src", "resume.json"),
  `${JSON.stringify({...resume, file: "resume.docx"}, null, 2)}\n`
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
