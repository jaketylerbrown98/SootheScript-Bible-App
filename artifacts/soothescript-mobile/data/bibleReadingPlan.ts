// Bible-in-a-year reading plan: Genesis 1:1 on Jan 1 → Revelation 22:21 on Dec 31
// Canonical order, 3–4 chapters per day across 365 days

export interface DailyReading {
  day: number;
  label: string;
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

const TOTAL_CHAPTERS = BOOKS.reduce((s, b) => s + b.chapters, 0);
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

export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.min(Math.floor(diff / 86400000), TOTAL_DAYS);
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
