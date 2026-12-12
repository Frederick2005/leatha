/**
 * Uganda subjects directory: the single place subject names live.
 *
 * Built from the National Curriculum Development Centre (NCDC) syllabus
 * listings (primary P.4–P.7, revised O-Level, A-Level 2025) and the UNEB
 * principal/subsidiary subject lists. Add or rename a subject here, not on
 * individual pages.
 *
 * Stored profile values are plain subject names (profiles.subjects is text[]),
 * so older free-text values keep working: `normalizeSubject` maps them (and
 * aliases such as "Maths" or "Computer Studies") onto the canonical name.
 */

export type SubjectLevel = "primary" | "o_level" | "a_level";

export type SubjectGroup =
  | "Mathematics"
  | "Sciences"
  | "Humanities"
  | "Languages"
  | "Religious education"
  | "Technology and practical"
  | "Arts"
  | "General";

export type SubjectSource =
  | "ncdc-primary"
  | "ncdc-olevel"
  | "ncdc-alevel"
  | "ncdc-assessment-guidelines"
  | "uneb-uace"
  | "press-2020-olevel";

export interface UgandaSubject {
  /** Canonical name, stored on profiles and resources. */
  name: string;
  group: SubjectGroup;
  levels: SubjectLevel[];
  /** Other names people use. Used for search and for matching older data. */
  aliases?: string[];
  /** A-Level only: whether UNEB treats it as principal or subsidiary. */
  alevelRole?: "principal" | "subsidiary";
  sources: SubjectSource[];
}

const P: SubjectLevel = "primary";
const O: SubjectLevel = "o_level";
const A: SubjectLevel = "a_level";

export const UGANDA_SUBJECTS: UgandaSubject[] = [
  // Mathematics
  {
    name: "Mathematics",
    group: "Mathematics",
    levels: [P, O, A],
    aliases: ["Maths", "Math"],
    alevelRole: "principal",
    sources: ["ncdc-primary", "ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Subsidiary Mathematics",
    group: "Mathematics",
    levels: [A],
    aliases: ["Sub Math", "Subsidiary Maths"],
    alevelRole: "subsidiary",
    sources: ["ncdc-alevel", "uneb-uace"],
  },

  // Sciences
  {
    name: "Physics",
    group: "Sciences",
    levels: [O, A],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Chemistry",
    group: "Sciences",
    levels: [O, A],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Biology",
    group: "Sciences",
    levels: [O, A],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "General Science",
    group: "Sciences",
    levels: [O],
    aliases: ["Integrated Science"],
    sources: ["ncdc-olevel"],
  },
  {
    name: "Science",
    group: "Sciences",
    levels: [P],
    aliases: ["Primary Science"],
    sources: ["ncdc-primary"],
  },

  // Humanities
  {
    name: "History",
    group: "Humanities",
    levels: [O, A],
    aliases: ["History and Political Education", "History & Political Education"],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Geography",
    group: "Humanities",
    levels: [O, A],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Economics",
    group: "Humanities",
    levels: [A],
    alevelRole: "principal",
    sources: ["ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Social Studies",
    group: "Humanities",
    levels: [P],
    sources: ["ncdc-primary"],
  },
  {
    name: "Entrepreneurship Education",
    group: "Humanities",
    levels: [O, A],
    aliases: ["Entrepreneurship"],
    sources: ["ncdc-olevel", "ncdc-alevel", "press-2020-olevel"],
  },

  // Languages
  {
    name: "English",
    group: "Languages",
    levels: [P, O],
    aliases: ["English Language"],
    sources: ["ncdc-primary", "ncdc-olevel"],
  },
  {
    name: "Literature in English",
    group: "Languages",
    levels: [O, A],
    aliases: ["Literature", "English Literature"],
    alevelRole: "principal",
    sources: ["press-2020-olevel", "uneb-uace"],
  },
  {
    name: "General Paper",
    group: "General",
    levels: [A],
    aliases: ["GP"],
    alevelRole: "subsidiary",
    sources: ["ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Kiswahili",
    group: "Languages",
    levels: [P, O, A],
    aliases: ["Swahili"],
    sources: ["ncdc-primary", "ncdc-alevel", "press-2020-olevel"],
  },
  {
    name: "Luganda",
    group: "Languages",
    levels: [O, A],
    alevelRole: "principal",
    sources: ["uneb-uace", "press-2020-olevel"],
  },
  {
    name: "Other Local Languages",
    group: "Languages",
    levels: [O, A],
    aliases: ["Local Languages", "Runyankole", "Luo", "Lusoga", "Ateso", "Runyoro"],
    sources: ["press-2020-olevel", "ncdc-assessment-guidelines"],
  },
  {
    name: "French",
    group: "Languages",
    levels: [O, A],
    sources: ["ncdc-olevel", "ncdc-alevel"],
  },
  {
    name: "German",
    group: "Languages",
    levels: [O, A],
    sources: ["ncdc-olevel", "ncdc-alevel"],
  },
  {
    name: "Arabic",
    group: "Languages",
    levels: [O, A],
    sources: ["ncdc-olevel", "ncdc-alevel"],
  },
  {
    name: "Chinese",
    group: "Languages",
    levels: [O, A],
    aliases: ["Mandarin"],
    sources: ["ncdc-olevel", "ncdc-alevel"],
  },
  {
    name: "Latin",
    group: "Languages",
    levels: [A],
    sources: ["ncdc-alevel"],
  },

  // Religious education
  {
    name: "Christian Religious Education",
    group: "Religious education",
    levels: [O, A],
    aliases: ["CRE", "Religious Education", "Divinity"],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Islamic Religious Education",
    group: "Religious education",
    levels: [O, A],
    aliases: ["IRE", "Islamic Studies"],
    alevelRole: "principal",
    sources: ["ncdc-alevel", "uneb-uace"],
  },

  // Technology and practical
  {
    name: "Information and Communication Technology",
    group: "Technology and practical",
    levels: [O],
    aliases: ["ICT", "Computer Studies", "Computer Science", "Computing"],
    sources: ["ncdc-olevel", "press-2020-olevel"],
  },
  {
    name: "Subsidiary ICT",
    group: "Technology and practical",
    levels: [A],
    aliases: ["Subsidiary Computer Studies", "Sub ICT"],
    alevelRole: "subsidiary",
    sources: ["uneb-uace"],
  },
  {
    name: "Agriculture",
    group: "Technology and practical",
    levels: [O, A],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Technology and Design",
    group: "Technology and practical",
    levels: [O],
    aliases: ["Technology & Design"],
    sources: ["press-2020-olevel"],
  },
  {
    name: "Technical Drawing",
    group: "Technology and practical",
    levels: [A],
    aliases: ["TD"],
    alevelRole: "principal",
    sources: ["uneb-uace"],
  },
  {
    name: "Metalwork",
    group: "Technology and practical",
    levels: [A],
    aliases: ["Metal Work"],
    sources: ["ncdc-assessment-guidelines"],
  },
  {
    name: "Food and Nutrition",
    group: "Technology and practical",
    levels: [O, A],
    aliases: ["Foods and Nutrition", "Nutrition and Food Technology"],
    sources: ["ncdc-olevel", "ncdc-alevel", "press-2020-olevel"],
  },
  {
    name: "Clothing and Textiles",
    group: "Technology and practical",
    levels: [A],
    aliases: ["Clothing and Textile", "Textiles"],
    sources: ["ncdc-alevel"],
  },

  // Arts
  {
    name: "Art and Design",
    group: "Arts",
    levels: [O, A],
    aliases: ["Art", "Fine Art"],
    alevelRole: "principal",
    sources: ["ncdc-olevel", "ncdc-alevel", "uneb-uace"],
  },
  {
    name: "Performing Arts",
    group: "Arts",
    levels: [O],
    aliases: ["Music, Dance and Drama", "Drama", "Dance"],
    sources: ["press-2020-olevel"],
  },
  {
    name: "Music",
    group: "Arts",
    levels: [A],
    alevelRole: "principal",
    sources: ["ncdc-assessment-guidelines", "uneb-uace"],
  },
  {
    name: "Physical Education",
    group: "Arts",
    levels: [O],
    aliases: ["PE", "Sports"],
    sources: ["press-2020-olevel"],
  },
];

export const SUBJECT_LEVEL_LABEL: Record<SubjectLevel, string> = {
  primary: "Primary",
  o_level: "O-Level",
  a_level: "A-Level",
};

/** Short tag shown beside a subject in lists. */
export const SUBJECT_LEVEL_SHORT: Record<SubjectLevel, string> = {
  primary: "P4–P7",
  o_level: "O-Level",
  a_level: "A-Level",
};

export const SUBJECT_GROUPS: SubjectGroup[] = [
  "Mathematics",
  "Sciences",
  "Humanities",
  "Languages",
  "Religious education",
  "Technology and practical",
  "Arts",
  "General",
];

const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const byKey = new Map<string, UgandaSubject>();
for (const s of UGANDA_SUBJECTS) {
  byKey.set(fold(s.name), s);
  for (const a of s.aliases ?? []) if (!byKey.has(fold(a))) byKey.set(fold(a), s);
}

export function findSubject(name: string): UgandaSubject | undefined {
  return byKey.get(fold(name));
}

/**
 * Map any stored or typed value onto the canonical subject name. Unknown
 * values come back trimmed and unchanged, so older custom entries survive.
 */
export function normalizeSubject(name: string): string {
  const trimmed = name.trim();
  return findSubject(trimmed)?.name ?? trimmed;
}

export function normalizeSubjects(names: readonly string[]): string[] {
  return Array.from(new Set(names.map(normalizeSubject).filter(Boolean)));
}

export function subjectsForLevel(level?: SubjectLevel | "all" | null): UgandaSubject[] {
  if (!level || level === "all") return UGANDA_SUBJECTS;
  return UGANDA_SUBJECTS.filter((s) => s.levels.includes(level));
}

/** Rank subjects for a typed query: prefix of name, then word match, then alias. */
export function searchSubjects(
  query: string,
  level?: SubjectLevel | "all" | null,
  limit = 50,
): UgandaSubject[] {
  const pool = subjectsForLevel(level);
  const q = fold(query);
  if (!q) return pool.slice(0, limit);
  const scored: [number, UgandaSubject][] = [];
  for (const s of pool) {
    const n = fold(s.name);
    let score = 0;
    if (n.startsWith(q)) score = 100;
    else if (n.split(" ").some((w) => w.startsWith(q))) score = 80;
    else if (n.includes(q)) score = 60;
    else if ((s.aliases ?? []).some((a) => fold(a).startsWith(q))) score = 50;
    else if ((s.aliases ?? []).some((a) => fold(a).includes(q))) score = 30;
    if (score) scored.push([score, s]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).map(([, s]) => s);
}

/** The subjects most learners reach for first: shown as quick picks. */
export const POPULAR_SUBJECTS = [
  "Mathematics",
  "English",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Economics",
];

/** Every secondary (O-Level and A-Level) subject name, sorted. */
export const SECONDARY_SUBJECT_NAMES = UGANDA_SUBJECTS.filter(
  (s) => s.levels.includes(O) || s.levels.includes(A),
)
  .map((s) => s.name)
  .sort((a, b) => a.localeCompare(b));
