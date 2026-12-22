/* Keeps AI-written summaries honest. Every number and every named thing in a
   summary has to be in the résumé text it was written from, and the wording has
   to stay at the level of the job. Returns a list of what is wrong. */
// A figure with its unit, so "p99" in the résumé can't excuse a "99%" here.
const NUMBER = /(?<![A-Za-z\d.,])\d(?:[\d,.]*\d)?(?:%|K\+?|M\+?|ms|x\b|\+)?/g;
const TOO_SENIOR =
  /\b(led|lead|leading|architected|spearheaded|directed|headed|owned|managed|mentored|pioneered)\b/i;

const wordsOf = s => s.toLowerCase().match(/[a-z][a-z0-9.+#/-]*/g) || [];

function checkText(text, source) {
  const out = [];
  const numbers = source.match(NUMBER) || [];
  (text.match(NUMBER) || []).forEach(n => {
    if (!numbers.includes(n)) out.push(`"${n}" is not in the résumé`);
  });
  // Names and technologies: capitalised words that don't start a sentence.
  const known = wordsOf(source).join(" ");
  (text.match(/(?<=[a-z0-9,;:%)]\s)[A-Z][A-Za-z0-9.+#-]*/g) || []).forEach(
    w => {
      const word = w.replace(/('s|[.,])$/, "").toLowerCase();
      if (word !== "i" && !known.includes(word))
        out.push(`"${w}" is not in the résumé`);
    }
  );
  const senior = text.match(TOO_SENIOR);
  if (senior && !new RegExp(`\\b${senior[0]}\\b`, "i").test(source))
    out.push(`"${senior[0]}" claims more than the résumé does`);
  if (/[—–]/.test(text))
    out.push("no dashes, please; use a comma or full stop");
  return out;
}

function checkJob({headline, wins}, source) {
  const out = checkText(headline, source);
  if (headline.length > 130) out.push("headline is over 130 characters");
  if (wins.length < 2 || wins.length > 4) out.push("needs 2 to 4 wins");
  wins.forEach(w => {
    out.push(...checkText(`${w.lead} ${w.text}`, source));
    if (w.lead.length > 24) out.push(`"${w.lead}" is over 24 characters`);
    if (w.text.length > 80) out.push(`"${w.text}" is over 80 characters`);
  });
  return out;
}

function checkPitch(pitch, source) {
  const out = checkText(pitch, source);
  if (pitch.length > 170) out.push("pitch is over 170 characters");
  return out;
}

module.exports = {checkJob, checkPitch};
