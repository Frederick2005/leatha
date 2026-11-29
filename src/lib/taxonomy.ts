/** Shared vocabulary for teachers, resources and learner interests. */
export const LEVELS = [
  "Primary",
  "Lower secondary (S1–S4)",
  "Advanced level (S5–S6)",
  "University",
  "Adult / other",
] as const;

export const EXAM_BOARDS = ["UNEB", "Cambridge", "IB", "KCSE", "Other"] as const;

export const LANGUAGES = ["English", "Luganda", "Swahili", "French", "Runyankole", "Luo"] as const;

export const RESOURCE_TYPES = [
  { value: "notes", label: "Notes" },
  { value: "past_paper", label: "Past paper" },
  { value: "textbook", label: "Textbook" },
  { value: "worksheet", label: "Worksheet" },
  { value: "slides", label: "Slides" },
  { value: "other", label: "Other" },
] as const;

export const resourceTypeLabel = (v: string) =>
  RESOURCE_TYPES.find((t) => t.value === v)?.label ?? "Resource";

export const COMMON_SUBJECTS = [
  "Mathematics",
  "English",
  "Physics",
  "Chemistry",
  "Biology",
  "Geography",
  "History",
  "Economics",
  "ICT",
  "Literature",
  "Entrepreneurship",
  "Agriculture",
];
