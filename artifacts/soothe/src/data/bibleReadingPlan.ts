// Bible-in-a-year reading plan: Genesis 1:1 on Jan 1 → Revelation 22:21 on Dec 31
// Canonical order, 3–4 chapters per day across 365 days

export interface DailyReading {
  day: number; // 1–365
  label: string; // e.g. "Genesis 1–3" or "Malachi 4 · Matthew 1"
  passages: { book: string; chapters: string }[];
}

const BOOKS: { name: string; chapters: number }[] = [
  { name: "Genesis", chapters: 50 },
  { name: "Exodus", chapters: 40 },
  { name: "Leviticus", chapters: 27 },
  { name: "Numbers", chapters: 36 },
  { name: "Deuteronomy", chapters: 34 },
  { name: "Joshua", chapters: 24 },
  { name: "Judges", chapters: 21 },
  { name: "Ruth", chapters: 4 },
  { name: "1 Samuel", chapters: 31 },
  { name: "2 Samuel", chapters: 24 },
  { name: "1 Kings", chapters: 22 },
  { name: "2 Kings", chapters: 25 },
  { name: "1 Chronicles", chapters: 29 },
  { name: "2 Chronicles", chapters: 36 },
  { name: "Ezra", chapters: 10 },
  { name: "Nehemiah", chapters: 13 },
  { name: "Esther", chapters: 10 },
  { name: "Job", chapters: 42 },
  { name: "Psalms", chapters: 150 },
  { name: "Proverbs", chapters: 31 },
  { name: "Ecclesiastes", chapters: 12 },
  { name: "Song of Solomon", chapters: 8 },
  { name: "Isaiah", chapters: 66 },
  { name: "Jeremiah", chapters: 52 },
  { name: "Lamentations", chapters: 5 },
  { name: "Ezekiel", chapters: 48 },
  { name: "Daniel", chapters: 12 },
  { name: "Hosea", chapters: 14 },
  { name: "Joel", chapters: 3 },
  { name: "Amos", chapters: 9 },
  { name: "Obadiah", chapters: 1 },
  { name: "Jonah", chapters: 4 },
  { name: "Micah", chapters: 7 },
  { name: "Nahum", chapters: 3 },
  { name: "Habakkuk", chapters: 3 },
  { name: "Zephaniah", chapters: 3 },
  { name: "Haggai", chapters: 2 },
  { name: "Zechariah", chapters: 14 },
  { name: "Malachi", chapters: 4 },
  { name: "Matthew", chapters: 28 },
  { name: "Mark", chapters: 16 },
  { name: "Luke", chapters: 24 },
  { name: "John", chapters: 21 },
  { name: "Acts", chapters: 28 },
  { name: "Romans", chapters: 16 },
  { name: "1 Corinthians", chapters: 16 },
  { name: "2 Corinthians", chapters: 13 },
  { name: "Galatians", chapters: 6 },
  { name: "Ephesians", chapters: 6 },
  { name: "Philippians", chapters: 4 },
  { name: "Colossians", chapters: 4 },
  { name: "1 Thessalonians", chapters: 5 },
  { name: "2 Thessalonians", chapters: 3 },
  { name: "1 Timothy", chapters: 6 },
  { name: "2 Timothy", chapters: 4 },
  { name: "Titus", chapters: 3 },
  { name: "Philemon", chapters: 1 },
  { name: "Hebrews", chapters: 13 },
  { name: "James", chapters: 5 },
  { name: "1 Peter", chapters: 5 },
  { name: "2 Peter", chapters: 3 },
  { name: "1 John", chapters: 5 },
  { name: "2 John", chapters: 1 },
  { name: "3 John", chapters: 1 },
  { name: "Jude", chapters: 1 },
  { name: "Revelation", chapters: 22 },
];

const TOTAL_CHAPTERS = BOOKS.reduce((s, b) => s + b.chapters, 0); // 1189
const TOTAL_DAYS = 365;

function chapterIndexToRef(idx: number): { book: string; chapter: number } {
  let remaining = idx;
  for (const book of BOOKS) {
    if (remaining < book.chapters) return { book: book.name, chapter: remaining + 1 };
    remaining -= book.chapters;
  }
  return { book: "Revelation", chapter: 22 };
}

function formatPassages(startIdx: number, endIdx: number): { book: string; chapters: string }[] {
  // Group consecutive chapters by book
  const groups: { book: string; start: number; end: number }[] = [];
  for (let i = startIdx; i <= endIdx; i++) {
    const ref = chapterIndexToRef(i);
    const last = groups[groups.length - 1];
    if (last && last.book === ref.book) {
      last.end = ref.chapter;
    } else {
      groups.push({ book: ref.book, start: ref.chapter, end: ref.chapter });
    }
  }
  return groups.map((g) => ({
    book: g.book,
    chapters: g.start === g.end ? `${g.start}` : `${g.start}–${g.end}`,
  }));
}

function buildLabel(passages: { book: string; chapters: string }[]): string {
  return passages.map((p) => `${p.book} ${p.chapters}`).join(" · ");
}

// Returns 1-based day of year (1–365, clamped for leap years)
export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const day = Math.floor(diff / 86400000);
  return Math.min(day, TOTAL_DAYS);
}

export function getReadingForDay(dayOfYear: number): DailyReading {
  const d = Math.max(1, Math.min(dayOfYear, TOTAL_DAYS));
  const startIdx = Math.floor(((d - 1) * TOTAL_CHAPTERS) / TOTAL_DAYS);
  const endIdx = Math.floor((d * TOTAL_CHAPTERS) / TOTAL_DAYS) - 1;
  const passages = formatPassages(startIdx, endIdx);
  return { day: d, label: buildLabel(passages), passages };
}

export function getReadingForDate(date: Date): DailyReading {
  return getReadingForDay(getDayOfYear(date));
}

// All readings for a given month (for calendar rendering)
export function getReadingsForMonth(year: number, month: number): Map<string, DailyReading> {
  const map = new Map<string, DailyReading>();
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month - 1, d);
    const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    map.set(key, getReadingForDate(date));
  }
  return map;
}
