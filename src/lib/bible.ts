/**
 * King James Version lookup. The text lives in /public/bible/kjv/NN.json (one file per book),
 * loaded on demand by the console only — the stage receives the verse text in its cue.
 */

export const BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah",
  "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah",
  "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum",
  "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts",
  "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
  "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews",
  "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation",
] as const;

/** Common abbreviations that a plain prefix match would get wrong or miss. */
const ALIASES: Record<string, string> = {
  ex: "Exodus", deut: "Deuteronomy", dt: "Deuteronomy", josh: "Joshua", judg: "Judges", jdg: "Judges",
  ps: "Psalms", psa: "Psalms", psalm: "Psalms", pss: "Psalms", prov: "Proverbs", pr: "Proverbs",
  eccl: "Ecclesiastes", ecc: "Ecclesiastes", qoh: "Ecclesiastes",
  song: "Song of Solomon", sos: "Song of Solomon", songofsongs: "Song of Solomon", canticles: "Song of Solomon",
  isa: "Isaiah", jer: "Jeremiah", lam: "Lamentations", ezek: "Ezekiel", eze: "Ezekiel", dan: "Daniel",
  hos: "Hosea", obad: "Obadiah", ob: "Obadiah", mic: "Micah", nah: "Nahum", hab: "Habakkuk",
  zeph: "Zephaniah", zep: "Zephaniah", hag: "Haggai", zech: "Zechariah", zec: "Zechariah", mal: "Malachi",
  mt: "Matthew", matt: "Matthew", mk: "Mark", mrk: "Mark", lk: "Luke", jn: "John", jhn: "John",
  rom: "Romans", ro: "Romans", gal: "Galatians", eph: "Ephesians", phil: "Philippians", php: "Philippians",
  col: "Colossians", tit: "Titus", phlm: "Philemon", philem: "Philemon", phm: "Philemon",
  heb: "Hebrews", jas: "James", jm: "James", jude: "Jude", jud: "Jude", rev: "Revelation", re: "Revelation",
  revelations: "Revelation",
  "1sam": "1 Samuel", "2sam": "2 Samuel", "1kgs": "1 Kings", "2kgs": "2 Kings", "1ki": "1 Kings", "2ki": "2 Kings",
  "1chr": "1 Chronicles", "2chr": "2 Chronicles", "1cor": "1 Corinthians", "2cor": "2 Corinthians",
  "1thess": "1 Thessalonians", "2thess": "2 Thessalonians", "1th": "1 Thessalonians", "2th": "2 Thessalonians",
  "1tim": "1 Timothy", "2tim": "2 Timothy", "1pet": "1 Peter", "2pet": "2 Peter", "1pt": "1 Peter", "2pt": "2 Peter",
  "1jn": "1 John", "2jn": "2 John", "3jn": "3 John",
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "1 Cor", "I Corinthians", "first corinthians", "Ps", "Psalm" → index into BOOKS (0-based), or -1. */
export function findBook(input: string): number {
  let s = input.trim().toLowerCase();
  // Leading ordinals: I / II / III / First / Second / Third / 1st / 2nd / 3rd
  s = s.replace(/^(iii|third|3rd)\s+/, "3 ").replace(/^(ii|second|2nd)\s+/, "2 ").replace(/^(i|first|1st)\s+/, "1 ");
  const key = norm(s);
  if (!key) return -1;
  if (ALIASES[key]) return BOOKS.indexOf(ALIASES[key] as (typeof BOOKS)[number]);
  const exact = BOOKS.findIndex((b) => norm(b) === key);
  if (exact >= 0) return exact;
  const matches = BOOKS.map((b, i) => [norm(b), i] as const).filter(([b]) => b.startsWith(key));
  return matches.length === 1 ? matches[0][1] : -1;
}

export interface PassageRef {
  book: number; // 0-based
  chapter: number;
  verse?: number; // missing = whole chapter
  endChapter?: number;
  endVerse?: number;
}

/**
 * Parse "John 3:16", "John 3:16-18", "Ps 23", "1 Cor 13:4–7", "Luke 2:8-3:2".
 * Returns null if the reference can't be understood.
 */
export function parseReference(input: string): PassageRef | null {
  const m = /^\s*((?:[1-3]|i{1,3}|first|second|third|1st|2nd|3rd)?\s*[a-z][a-z .]*?)\s*(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–—]\s*(\d+)(?:\s*[:.]\s*(\d+))?)?)?\s*$/i.exec(
    input,
  );
  if (!m) return null;
  const book = findBook(m[1]);
  if (book < 0) return null;
  const chapter = Number(m[2]);
  if (!m[3]) return { book, chapter };
  const verse = Number(m[3]);
  if (!m[4]) return { book, chapter, verse };
  if (m[5]) return { book, chapter, verse, endChapter: Number(m[4]), endVerse: Number(m[5]) };
  return { book, chapter, verse, endVerse: Number(m[4]) };
}

export interface Verse {
  chapter: number;
  verse: number;
  text: string;
}

export interface Passage {
  /** Canonical reference, e.g. "1 Corinthians 13:4–7". */
  reference: string;
  /** Book name, e.g. "1 Corinthians". */
  book: string;
  verses: Verse[];
  translation: "KJV";
}

const cache = new Map<number, Promise<string[][]>>();

function loadBook(book: number): Promise<string[][]> {
  let p = cache.get(book);
  if (!p) {
    const file = String(book + 1).padStart(2, "0");
    p = fetch(`/bible/kjv/${file}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Could not load ${BOOKS[book]}`);
        return r.json();
      })
      .then((d: { chapters: string[][] }) => d.chapters);
    p.catch(() => cache.delete(book));
    cache.set(book, p);
  }
  return p;
}

/** Name as used when citing: a single psalm is "Psalm 23", not "Psalms 23". */
const citeName = (book: string) => (book === "Psalms" ? "Psalm" : book);

function formatReference(book: number, verses: Verse[], wholeChapter: boolean): string {
  const name = citeName(BOOKS[book]);
  const first = verses[0];
  const last = verses[verses.length - 1];
  if (wholeChapter) return `${name} ${first.chapter}`;
  if (first.chapter === last.chapter) {
    return first.verse === last.verse
      ? `${name} ${first.chapter}:${first.verse}`
      : `${name} ${first.chapter}:${first.verse}–${last.verse}`;
  }
  return `${name} ${first.chapter}:${first.verse}–${last.chapter}:${last.verse}`;
}

/** Look up a reference. Throws an Error with a readable message if it can't. */
export async function lookupPassage(input: string): Promise<Passage> {
  const ref = parseReference(input);
  if (!ref) throw new Error(`Couldn't read “${input}”. Try e.g. John 3:16 or Psalm 23.`);
  const chapters = await loadBook(ref.book);
  const name = BOOKS[ref.book];
  const ch = chapters[ref.chapter - 1];
  if (!ch) throw new Error(`${name} has ${chapters.length} chapters.`);

  const verses: Verse[] = [];
  if (ref.verse === undefined) {
    ch.forEach((text, i) => verses.push({ chapter: ref.chapter, verse: i + 1, text }));
  } else {
    const endChapter = ref.endChapter ?? ref.chapter;
    const endVerse = ref.endVerse ?? ref.verse;
    if (ref.verse > ch.length) throw new Error(`${name} ${ref.chapter} has ${ch.length} verses.`);
    for (let c = ref.chapter; c <= endChapter; c++) {
      const chap = chapters[c - 1];
      if (!chap) break;
      const from = c === ref.chapter ? ref.verse : 1;
      const to = c === endChapter ? Math.min(endVerse, chap.length) : chap.length;
      for (let v = from; v <= to; v++) verses.push({ chapter: c, verse: v, text: chap[v - 1] });
    }
    if (verses.length === 0) throw new Error(`No verses found for “${input}”.`);
  }
  return {
    reference: formatReference(ref.book, verses, ref.verse === undefined),
    book: name,
    verses,
    translation: "KJV",
  };
}

/** Split a passage into screens of at most ~maxChars, breaking only between verses. */
export function splitPassage(verses: Verse[], maxChars = 320): Verse[][] {
  const parts: Verse[][] = [];
  let current: Verse[] = [];
  let length = 0;
  for (const v of verses) {
    if (current.length > 0 && length + v.text.length > maxChars) {
      parts.push(current);
      current = [];
      length = 0;
    }
    current.push(v);
    length += v.text.length;
  }
  if (current.length > 0) parts.push(current);
  return parts;
}

/** Reference for one part of a split passage, e.g. "John 3:16–18". */
export function partReference(bookName: string, verses: Verse[]): string {
  bookName = citeName(bookName);
  const first = verses[0];
  const last = verses[verses.length - 1];
  if (first.chapter === last.chapter) {
    return first.verse === last.verse
      ? `${bookName} ${first.chapter}:${first.verse}`
      : `${bookName} ${first.chapter}:${first.verse}–${last.verse}`;
  }
  return `${bookName} ${first.chapter}:${first.verse}–${last.chapter}:${last.verse}`;
}
