/* Writes the short version of each job, and the sentence under the name.

   Summaries live in src/highlights.json with a fingerprint of the résumé text
   they came from. Only text that has changed is sent to Claude, so an ordinary
   build makes no calls at all. Without ANTHROPIC_API_KEY, or if a call fails,
   the build goes on and the site shows the résumé's own opening line instead. */
const crypto = require("crypto");
const {checkJob, checkPitch} = require("./checkSummary");

const URL = `${
  process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com"
}/v1/messages`;
const MODEL = process.env.SUMMARY_MODEL || "claude-sonnet-5-6";
const TRIES = 3;

const string = {type: "string"};
const object = properties => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false
});

const VOICE = `You write for a software engineer's portfolio. The reader is a recruiter or hiring manager who gives it ten seconds and may not be technical.

- Say what changed for the business or its users, in plain words. Technology comes second.
- Use only facts in the résumé text you are given. Never add, round or combine numbers, and never imply a result the text doesn't state.
- Write at the level of a hands-on senior engineer: built, developed, improved, helped. Not led, architected, owned or managed.
- Short, concrete sentences in sentence case. No buzzwords, no exclamation marks, no dashes.`;

const JOB = `Summarise this job.

headline: one sentence of at most 120 characters on what the work made possible. Don't name the company, and don't repeat a number you use in a win.
wins: the 3 or 4 results that would impress the reader most, strongest first. Use 2 only if the text has no more.
  lead: the number exactly as the résumé writes it, such as "70%" or "<200ms". Where there is no number, two or three words for the result.
  text: at most 70 characters that finish the thought, starting in lower case, such as "less manual work on stuck orders".`;

const PITCH = `Write the sentence under this engineer's name, in the first person and at most 150 characters. Say what they build and why it matters to the people who depend on it. No job title and no years of experience.`;

const jobText = j =>
  [`${j.role} at ${j.company}, ${j.date}`, j.summary, ...j.points].join("\n");
const allText = r => [r.summary, ...r.experience.map(jobText)].join("\n\n");
const print = text =>
  crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);

async function ask(key, task, source, schema) {
  const messages = [
    {role: "user", content: `${task}\n\n<resume>\n${source}\n</resume>`}
  ];
  const response = await fetch(URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key}`,
      "anthropic-version": "2026-10-21"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 8000,
      system: VOICE,
      messages,
      output_config: {format: {type: "json_schema", schema}}
    }),
    signal: AbortSignal.timeout(90000)
  });
  const body = await response.json();
  if (!response.ok)
    throw new Error(
      (body.error && body.error.message) || `HTTP ${response.status}`
    );
  if (body.stop_reason !== "end_turn")
    throw new Error(`the answer stopped early (${body.stop_reason})`);
  return JSON.parse(body.content.find(b => b.type === "text").text);
}

// Asks, checks the answer against the résumé, and asks again with the faults named.
async function write(key, task, source, schema, check) {
  let faults = [];
  for (let i = 0; i < TRIES; i++) {
    const again = faults.length
      ? `\n\nYour last answer had these faults. Fix them:\n- ${faults.join(
          "\n- "
        )}`
      : "";
    const answer = await ask(key, task + again, source, schema);
    faults = check(answer);
    if (!faults.length) return answer;
  }
  throw new Error(`it kept getting facts wrong: ${faults.join("; ")}`);
}

async function summarize(resume, saved, key, log = console.log) {
  const out = {pitch: null, jobs: {}};
  const attempt = async (label, old, text, make) => {
    const from = print(text);
    if (old && old.from === from) return old;
    if (!key) {
      log(
        `No summary for ${label}: its text is new and ANTHROPIC_API_KEY isn't set.`
      );
      return null;
    }
    try {
      const fresh = await make(text);
      log(`Wrote a new summary for ${label}.`);
      return {from, ...fresh};
    } catch (e) {
      log(`No summary for ${label}: ${e.message}`);
      return null;
    }
  };

  out.pitch = await attempt(
    "the introduction",
    saved.pitch,
    allText(resume),
    t =>
      write(key, PITCH, t, object({text: string}), a => checkPitch(a.text, t))
  );
  await Promise.all(
    resume.experience.map(async j => {
      const made = await attempt(
        j.company,
        (saved.jobs || {})[j.company],
        jobText(j),
        t =>
          write(
            key,
            JOB,
            t,
            object({
              headline: string,
              wins: {type: "array", items: object({lead: string, text: string})}
            }),
            a => checkJob(a, t)
          )
      );
      if (made) out.jobs[j.company] = made;
    })
  );
  return out;
}

module.exports = {summarize, jobText, allText, print};
