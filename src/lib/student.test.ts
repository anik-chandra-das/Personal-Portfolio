import { test } from "node:test";
import assert from "node:assert/strict";
import { academicLine, atAGlance, availableTimelineFilters, groupSkills, matchesTimelineFilter } from "./student";

test("academicLine joins department, university and semester", () => {
  assert.equal(
    academicLine({ department: "CSE", university: "Uttara University", currentSemester: "7th semester", role: "x" }),
    "CSE student · Uttara University · 7th semester",
  );
});

test("academicLine falls back to role and skips empty parts", () => {
  assert.equal(academicLine({ department: "", university: null, currentSemester: null, role: "Full-Stack Developer" }), "Full-Stack Developer");
  assert.equal(academicLine({ department: null, university: "Uttara University", currentSemester: "  ", role: "CSE Student" }), "CSE Student · Uttara University");
});

test("academicLine doesn't repeat 'student' when the department already says it", () => {
  assert.equal(academicLine({ department: "CSE Student", university: "Uttara University", currentSemester: null, role: "x" }), "CSE Student · Uttara University");
  assert.equal(academicLine({ department: "cse students", university: null, currentSemester: null, role: "x" }), "cse students");
});

test("atAGlance hides CGPA unless showCgpa is on", () => {
  const base = { degree: "B.Sc. in CSE", cgpa: "3.70 / 4.00", location: "Dhaka" };
  assert.ok(!atAGlance({ ...base, showCgpa: false }).some((r) => r.label === "CGPA"));
  assert.deepEqual(
    atAGlance({ ...base, showCgpa: true }).find((r) => r.label === "CGPA"),
    { label: "CGPA", value: "3.70 / 4.00" },
  );
});

test("atAGlance skips empty values", () => {
  assert.deepEqual(atAGlance({ degree: null, expectedGraduation: "", cgpa: null, showCgpa: true, location: null }), []);
});

test("availableTimelineFilters only lists non-empty groups", () => {
  assert.deepEqual(availableTimelineFilters(["EDUCATION", "AWARD"]), ["ALL", "EDUCATION", "RECOGNITION"]);
  assert.deepEqual(availableTimelineFilters([]), ["ALL"]);
});

test("matchesTimelineFilter", () => {
  assert.equal(matchesTimelineFilter("CERTIFICATION", "RECOGNITION"), true);
  assert.equal(matchesTimelineFilter("WORK", "EDUCATION"), false);
  assert.equal(matchesTimelineFilter("ACTIVITY", "ALL"), true);
});

test("groupSkills splits by category and level, preserving order", () => {
  assert.deepEqual(
    groupSkills([
      { name: "React", category: "Frontend", level: "COMFORTABLE" },
      { name: "Rust", category: "Backend", level: "LEARNING" },
      { name: "Next.js", category: "Frontend", level: "LEARNING" },
    ]),
    [
      { category: "Frontend", comfortable: ["React"], learning: ["Next.js"] },
      { category: "Backend", comfortable: [], learning: ["Rust"] },
    ],
  );
});
