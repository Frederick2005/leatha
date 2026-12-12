import { expect, test } from "@playwright/test";
import {
  UGANDA_SUBJECTS,
  findSubject,
  normalizeSubject,
  normalizeSubjects,
  searchSubjects,
  subjectsForLevel,
} from "../src/lib/uganda-subjects";

// Pure checks on the subjects directory (no browser needed).

test.describe("Uganda subjects directory", () => {
  test("names are unique and every subject has a level and a source", () => {
    const names = UGANDA_SUBJECTS.map((s) => s.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    for (const s of UGANDA_SUBJECTS) {
      expect(s.levels.length, s.name).toBeGreaterThan(0);
      expect(s.sources.length, s.name).toBeGreaterThan(0);
    }
  });

  test("no alias points at two different subjects", () => {
    const seen = new Map<string, string>();
    for (const s of UGANDA_SUBJECTS) {
      for (const a of [s.name, ...(s.aliases ?? [])]) {
        const k = a
          .toLowerCase()
          .replace(/&/g, "and")
          .replace(/[^a-z0-9]+/g, " ")
          .trim();
        const prev = seen.get(k);
        expect(prev && prev !== s.name ? `${a}: ${prev} vs ${s.name}` : "ok").toBe("ok");
        seen.set(k, s.name);
      }
    }
  });

  test("older stored values map onto canonical names", () => {
    expect(normalizeSubject("Computer Studies")).toBe("Information and Communication Technology");
    expect(normalizeSubject("  maths ")).toBe("Mathematics");
    expect(normalizeSubject("Literature")).toBe("Literature in English");
    expect(normalizeSubject("Entrepreneurship")).toBe("Entrepreneurship Education");
    expect(normalizeSubject("Programming")).toBe("Programming"); // unknown values survive
    expect(normalizeSubjects(["Maths", "Mathematics", "CRE"])).toEqual([
      "Mathematics",
      "Christian Religious Education",
    ]);
  });

  test("search ranks prefix matches first and respects level", () => {
    expect(searchSubjects("physics")[0].name).toBe("Physics");
    expect(searchSubjects("gp", "a_level").map((s) => s.name)).toContain("General Paper");
    expect(searchSubjects("general paper", "o_level")).toHaveLength(0);
    expect(searchSubjects("zzzz")).toHaveLength(0);
  });

  test("level lists contain the subjects the curriculum names", () => {
    const o = subjectsForLevel("o_level").map((s) => s.name);
    for (const n of ["Mathematics", "Physics", "Kiswahili", "Physical Education", "Agriculture"]) {
      expect(o).toContain(n);
    }
    const a = subjectsForLevel("a_level").map((s) => s.name);
    for (const n of ["General Paper", "Subsidiary Mathematics", "Economics", "Latin"]) {
      expect(a).toContain(n);
    }
    const p = subjectsForLevel("primary").map((s) => s.name);
    expect(p).toEqual(
      expect.arrayContaining(["English", "Mathematics", "Science", "Social Studies", "Kiswahili"]),
    );
    expect(findSubject("General Paper")?.alevelRole).toBe("subsidiary");
  });
});
