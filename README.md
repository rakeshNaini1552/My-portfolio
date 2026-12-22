# Rakesh Naini, portfolio

A bento-grid portfolio built with React. The résumé drives it: replace one file and the site follows.

## Update the site from a new résumé

1. Save the résumé as `resume.docx`.
2. Put it in the `resume` folder, replacing the old one.
3. Run `npm run build`. This takes your phone number and LinkedIn out of the file.
4. Commit. The next build reads it and updates the name, contact details, timeline, jobs, skills, education and the file behind the Résumé button.

If the file can't be read, the build stops and says why, and the live site stays as it was.

Don't upload a résumé on github.com directly: it would be public with your number in it, and stay in the history. The site itself is always safe, because every build cleans the copy it offers. Keep your full résumé somewhere else.

### What the résumé needs to look like

- Your name on the first line, contact details on the second
- Section titles on their own line: Summary, Skills, Certifications, Experience, Education
- Each job starting with the company and its dates (`Walmart   Sep 2025 - Present`), then the role and place on the next line
- Skills as `Group: one, two, three`

## The short version of each job

Visitors see a summary of each job, not the résumé's bullet points. Claude writes it from the résumé text and `scripts/checkSummary.js` rejects any number or name that isn't in that text. The results are in `src/highlights.json`, where you can also edit the wording by hand.

A summary is only rewritten when that job's text changes. For that to happen on its own, add an API key from https://platform.claude.com to the project's environment variables on Vercel, named `ANTHROPIC_API_KEY`. Never commit the key or start its name with `REACT_APP_`, which would put it in the public page. Without a key the site still builds, and a changed job shows the résumé's own description until it has a summary.

## Everything else

`src/portfolio.js` holds what the résumé doesn't say: projects and their diagrams, certificate links, a job too new for the résumé, and end dates for jobs it still calls "Present".

Colours are at the top of `src/styles/base.scss`. The photo is `src/assets/images/portrait.webp`.

## Run it

```bash
npm install
npm start       # http://localhost:3000
npm test
npm run build
```

To show repositories pinned on GitHub, copy `env.example` to `.env` and fill it in.

## Company logos

Put the image in `src/assets/logos/` and add it to `companyLogos` in `src/portfolio.js`,
under the company name as the résumé writes it. A company without one shows its initial.
