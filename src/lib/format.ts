export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

/** Wix photo URL at another size (the Wix image service resizes on the fly). */
export function photo(url: string, w = 600) {
  return url.replace(/\/v1\/fit\/w_\d+,h_\d+,q_\d+\//, `/v1/fit/w_${w},h_${w},q_85${url.includes(".png/") ? ",enc_auto" : ""}/`);
}

/** The part of a Wix photo address that identifies the picture itself (same picture, any size). */
export function mediaKey(url: string) { return url.split("/media/")[1]?.split("/")[0] ?? url; }

/** srcset for a Wix photo, so phones download a smaller file. */
export function photoSet(url: string, widths = [240, 360, 500]) {
  return widths.map((w) => `${photo(url, w)} ${w}w`).join(", ");
}

/** Short name for cards: the full product title stays on the product page. */
export function shortName(name: string) {
  const first = name.split(/,| for | with | - /i)[0].trim();
  const s = first.length >= 12 ? first : name;
  return s.length > 56 ? s.slice(0, 54).trimEnd() + "…" : s;
}

/** The store description arrives as paragraphs: an intro, a "Features: a | b | c" line and notes. Split it for the page. */
export function parseDesc(desc: string) {
  const paras = desc.split("\n").map((s) => s.trim()).filter(Boolean);
  let intro = "";
  const bullets: string[] = [];
  const notes: string[] = [];
  for (const p of paras) {
    if (/^features\s*:/i.test(p)) bullets.push(...p.replace(/^features\s*:/i, "").split("|").map((s) => s.trim()).filter(Boolean));
    else if (p.startsWith("•")) bullets.push(p.replace(/^•\s*/, ""));
    else if (/^(note|package includes|package|specifications?|includes)\b/i.test(p)) notes.push(p);
    else if (!intro) intro = p;
    else notes.push(p);
  }
  return { intro, bullets, notes };
}
