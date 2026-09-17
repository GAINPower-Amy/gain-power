// The question set every GAIN standard solicitation shares.
// The wording is identical across standards on purpose: one standing answer
// covers all of them, which is what makes responding reusable.
export const CORE_QUESTIONS = [
  {
    question: "Describe your approach and timeline.",
    hint: "How you'd run the work, and when the key milestones land.",
  },
  {
    question: "What comparable work have you done?",
    hint: "Two or three examples, and what they achieved.",
  },
  {
    question: "Who is on the team, and what's their capacity?",
    hint: "Named leads and their availability this cycle.",
  },
  {
    question: "How do you price this work?",
    hint: "Rate structure, and the assumptions behind it.",
  },
  {
    question: "How do you handle confidentiality and compliance?",
    hint: "Data handling, reporting, and any legal constraints.",
  },
];

export function questionKey(question) {
  return String(question || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 120);
}

// An RFP's questions with stable keys, so answers line up with the library.
export function questionList(rfp) {
  return (rfp?.questions || []).map((entry) => ({ ...entry, key: questionKey(entry.question) }));
}

// The vendor's standing answers, keyed for lookup.
export function answerMap(answers = []) {
  const map = {};
  answers.forEach((entry) => {
    const key = entry.question_key || questionKey(entry.question);
    if (key) map[key] = entry.answer || "";
  });
  return map;
}