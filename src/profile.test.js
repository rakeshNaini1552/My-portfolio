import {mentions, profile, skillNames} from "./profile";
import {toRange} from "./tiles/dates";

it("cleans up skill names from the résumé", () => {
  expect(skillNames("Java 8/11/17/21")).toEqual(["Java"]);
  expect(skillNames("Google BigQuery")).toEqual(["BigQuery"]);
  expect(skillNames("Maven/Gradle")).toEqual(["Maven", "Gradle"]);
  expect(skillNames("API Gateway (CXO/Gateway layer)")).toEqual([
    "API Gateway"
  ]);
});

it("finds a skill only as a whole word", () => {
  expect(mentions("Built RESTful APIs in Java 17", "REST")).toBe(true);
  expect(mentions("Wrote JavaScript", "Java")).toBe(false);
  expect(mentions("Used GitHub Actions", "Git")).toBe(false);
});

it("has dated jobs, newest first, each with a role", () => {
  expect(profile.jobs.length).toBeGreaterThan(1);
  const starts = profile.jobs.map(j => toRange(j.date).start);
  expect(starts).toEqual([...starts].sort((a, b) => b - a));
  profile.jobs.forEach(j => expect(j.role).not.toBe(""));
});

it("offers no skill button that leads nowhere", () => {
  profile.skillGroups.forEach(g => expect(g.skills.length).toBeGreaterThan(0));
});

it("keeps the phone number out of the site and the résumé it offers", () => {
  const fs = require("fs");
  const {personal} = require("../scripts/cleanResume");
  expect(personal(fs.readFileSync("public/resume.docx"))).toEqual([]);
  expect(personal(fs.readFileSync("resume/resume.docx"))).toEqual([]);
  expect(JSON.stringify(profile)).not.toMatch(
    /\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/
  );
});
