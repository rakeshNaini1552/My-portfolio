import resume from "./resume.json";
import highlights from "./highlights.json";
import {checkJob, checkPitch} from "../scripts/checkSummary";

const jobText = j =>
  [`${j.role} at ${j.company}, ${j.date}`, j.summary, ...j.points].join("\n");

it("shows no fact in a summary that the résumé doesn't have", () => {
  resume.experience.forEach(j => {
    const short = highlights.jobs[j.company];
    if (short) expect(checkJob(short, jobText(j))).toEqual([]);
  });
  const all = [resume.summary, ...resume.experience.map(jobText)].join("\n\n");
  if (highlights.pitch)
    expect(checkPitch(highlights.pitch.text, all)).toEqual([]);
});

it("compares figures with their units", () => {
  const wins = [
    {lead: "99%", text: "faster"},
    {lead: "50+", text: "orders a day"}
  ];
  const faults = checkJob(
    {headline: "Fast.", wins},
    "p99 latency, 50K+ orders"
  );
  expect(faults.length).toBe(2);
});

it("catches invented numbers, names and seniority", () => {
  const faults = checkJob(
    {
      headline: "Led a team that moved orders with Snowflake.",
      wins: [
        {lead: "95%", text: "less manual work"},
        {lead: "70%", text: "less manual work"}
      ]
    },
    "Reduced manual work by 70% using Kafka."
  ).join(" ");
  ["95", "Snowflake", "Led"].forEach(w => expect(faults).toContain(w));
  expect(faults).not.toContain("70");
});
