import React, {useEffect, useRef, useState} from "react";
import {profile} from "../profile";
import {toRange} from "./dates";
import Logo from "../components/Logo";

const jobs = profile.jobs.map(job => ({
  ...job,
  ...toRange(job.date)
}));
// Where one job ends in the month the next begins, stop its bar there.
jobs.forEach((job, i) => {
  if (i > 0) job.end = Math.min(job.end, jobs[i - 1].start);
});
// A job in progress runs on past today, so even a new one has a readable bar.
const current = jobs.find(j => /present/i.test(j.date));
if (current) current.end = Math.max(current.end, current.start + 13);
const first = Math.min(...jobs.map(j => j.start));
const last = Math.max(...jobs.map(j => j.end));
const share = months => `${(months / (last - first)) * 100}%`;
const years = [];
for (let y = Math.ceil(first / 12); y * 12 < last; y++) years.push(y);
const inOrder = jobs.map((job, i) => ({job, i})).reverse(); // oldest first

// Open on the newest job with a story to tell, not one that has just begun.
const firstShown = Math.max(
  0,
  jobs.findIndex(j => j.short)
);

export default function Experience({skill}) {
  const [open, setOpen] = useState(firstShown);
  const tabs = useRef([]);

  // When a skill is chosen, show the most recent job that used it.
  useEffect(() => {
    if (!skill) return;
    setOpen(now => {
      if (jobs[now].uses.includes(skill)) return now;
      const match = jobs.findIndex(j => j.uses.includes(skill));
      return match < 0 ? now : match;
    });
  }, [skill]);

  const job = jobs[open];
  const lit = j => !skill || j.uses.includes(skill);
  const move = e => {
    const by = {ArrowLeft: 1, ArrowRight: -1}[e.key]; // jobs are newest first
    if (!by) return;
    e.preventDefault();
    const next = (open + by + jobs.length) % jobs.length;
    setOpen(next);
    tabs.current[next].focus();
  };

  return (
    <section
      className={`tile experience s12 ${jobs.some(lit) ? "" : "is-dim"}`}
      aria-labelledby="experience"
    >
      <div
        className="job"
        role="tabpanel"
        aria-labelledby={`job-${open}`}
        key={open}
      >
        <h3>
          <Logo company={job.company} />
          {job.company}
        </h3>
        <p className="job-role">
          {job.role} <span>{job.date}</span>
        </p>
        <p className="job-text">
          {job.short ? job.short.headline : job.summary}
        </p>
        {job.short && (
          <dl className="job-wins">
            {job.short.wins.map(w => (
              <div key={w.lead}>
                <dt>{w.lead}</dt>
                <dd>{w.text}</dd>
              </div>
            ))}
          </dl>
        )}
        {job.uses.length > 0 && (
          <p className="job-uses">{job.uses.join(", ")}</p>
        )}
      </div>
      <div className="timeline">
        <div
          role="tablist"
          aria-label="Jobs, oldest to newest"
          onKeyDown={move}
        >
          {inOrder.map(({job: j, i}) => (
            <button
              key={j.company}
              ref={el => (tabs.current[i] = el)}
              id={`job-${i}`}
              type="button"
              role="tab"
              aria-selected={open === i}
              tabIndex={open === i ? 0 : -1}
              className={`${lit(j) ? "" : "is-dim"} ${
                j === current ? "is-current" : ""
              }`}
              style={{
                left: share(j.start - first),
                width: share(j.end - j.start - 0.6)
              }}
              onClick={() => setOpen(i)}
            >
              <Logo company={j.company} />
              <span>{j.company}</span>
            </button>
          ))}
        </div>
        <div className="timeline-years" aria-hidden="true">
          {years.map(y => (
            <span key={y} style={{left: share(y * 12 - first)}}>
              {y}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
