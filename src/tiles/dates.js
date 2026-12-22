/* "Sep 2025 – Present" -> months counted from year 0, end month included. */
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");

function toMonth(text, now) {
  if (/present|now|current/i.test(text)) {
    return now.getFullYear() * 12 + now.getMonth();
  }
  const [, name, year] = text.match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/i);
  return Number(year) * 12 + MONTHS.indexOf(name.toLowerCase());
}

export function toRange(text, now = new Date()) {
  const [from, to = from] = text.split(/\s+[–—-]\s+/);
  return {start: toMonth(from, now), end: toMonth(to, now) + 1};
}
