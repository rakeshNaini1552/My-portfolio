/* Takes the phone number and LinkedIn out of a résumé (.docx), leaving the rest
   of the document as it is. The site and its repository are both public, so
   this is the only version that belongs in either. Used by readResume.js. */
const {unzipSync, zipSync, strFromU8, strToU8} = require("fflate");

const PHONE =
  "(?:\\+?1[\\s.-]*)?\\(?\\b\\d{3}\\)?[\\s.-]*\\d{3}[\\s.-]*\\d{4}\\b";
const URL = "(?:https?:\\/\\/)?(?:www\\.)?linkedin\\.com[^\\s|<]*";
const BAR = "\\s*[|•·]\\s*";
// Each goes with the bar that sets it apart from what follows, or from what is before.
const withBar = what =>
  new RegExp(
    `(?:${what})\\s*[|•·]\\s*|${BAR}(?:${what})\\s*$|(?:${what})`,
    "gi"
  );
const ANYWHERE = withBar(`${URL}|${PHONE}`);
const CONTACT_LINE = withBar(`LinkedIn(?::?\\s*${URL})?|${URL}|${PHONE}`);

// Word splits a line into pieces of text, so find things in the whole line and
// then take their letters out of whichever pieces hold them.
function cleanLine(p) {
  const TEXT = /(<w:t(?: [^>]*)?>)([^<]*)(<\/w:t>)/g;
  const line = [...p.matchAll(TEXT)].map(m => m[2]).join("");
  const isContact = /@[\w-]+\.\w/.test(line);
  const gone = [...line.matchAll(isContact ? CONTACT_LINE : ANYWHERE)].map(
    m => [m.index, m.index + m[0].length]
  );
  if (!gone.length) return p;
  let at = 0;
  return p.replace(TEXT, (_, open, text, close) => {
    const kept = [...text]
      .filter((c, i) => !gone.some(([a, b]) => at + i >= a && at + i < b))
      .join("");
    at += text.length;
    const tag = /xml:space/.test(open)
      ? open
      : open.replace("<w:t", '<w:t xml:space="preserve"');
    return tag + kept + close;
  });
}

// What is still in there: [] when the file is safe to share
function personal(bytes) {
  const files = unzipSync(new Uint8Array(bytes));
  const found = new Set();
  Object.keys(files)
    .filter(f => /\.(xml|rels)$/.test(f))
    .forEach(f => {
      const xml = strFromU8(files[f]);
      if (/linkedin\.com/i.test(xml)) found.add("LinkedIn");
      if (
        !/^word\/(document|header|footer|footnotes|endnotes|comments)/.test(f)
      )
        return;
      for (const [p] of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
        const line = [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)]
          .map(m => m[1])
          .join("");
        if (new RegExp(PHONE).test(line)) found.add("phone number");
        if (/@[\w-]+\.\w/.test(line) && /linkedin/i.test(line))
          found.add("LinkedIn");
      }
    });
  return [...found];
}

function cleanResume(bytes) {
  const files = unzipSync(new Uint8Array(bytes));
  Object.keys(files).forEach(f => {
    if (
      /^word\/(document|header|footer|footnotes|endnotes|comments)[^/]*\.xml$/.test(
        f
      )
    ) {
      const rels = files[f.replace("word/", "word/_rels/") + ".rels"];
      const dead = rels
        ? [...strFromU8(rels).matchAll(/<Relationship\b[^>]*>/g)]
            .map(m => m[0])
            .filter(r => /linkedin\.com|"tel:/i.test(r))
            .map(r => r.match(/\bId="([^"]+)"/)[1])
        : [];
      let xml = strFromU8(files[f]).replace(
        /<w:p[ >][\s\S]*?<\/w:p>/g,
        cleanLine
      );
      dead.forEach(id => {
        // Drop the link itself; its text, if any is left, stays as plain text.
        xml = xml.replace(
          new RegExp(
            `<w:hyperlink\\b[^>]*r:id="${id}"[^>]*>([\\s\\S]*?)</w:hyperlink>`,
            "g"
          ),
          "$1"
        );
      });
      files[f] = strToU8(xml);
    }
    if (/\.rels$/.test(f))
      files[f] = strToU8(
        strFromU8(files[f]).replace(/<Relationship\b[^>]*\/>/g, r =>
          /linkedin\.com|"tel:/i.test(r) ? "" : r
        )
      );
  });
  return Buffer.from(zipSync(files, {level: 9}));
}

module.exports = {cleanResume, personal};
