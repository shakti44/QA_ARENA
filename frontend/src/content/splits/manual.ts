import type { Part } from "../split";

const p = (text: string) => ({ type: "p" as const, text });

/** How bundled Manual Testing lessons divide into one-concept lessons. */
export const manualSplits: Record<string, Part[]> = {
  "qa-qc-and-testing-plus-the-requirement-documents-testers-read": [
    {
      title: "QA vs QC vs testing", minutes: 5,
      objectives: ["Tell quality assurance, quality control and testing apart"],
      sections: [""],
      keyPoints: ["QA improves the process (prevention).", "QC checks the product (detection).", "Testing is one activity inside QC."],
      quiz: [0, { q: "Which is quality control rather than quality assurance?", options: ["Defining a coding standard", "Running test cases on a build", "Training the team on reviews", "Improving the release process"], answer: 1, why: "QC inspects the product; the others improve the process." }],
    },
    {
      title: "Requirement documents: BRD, SRS and user stories", minutes: 7,
      objectives: ["Know what a BRD, SRS/FRS and user story each contain", "Review a requirement for testability"],
      lead: [p("Every test traces back to a requirement. Before you can test well, you need to know where requirements live and how to judge whether one is good enough to test.")],
      sections: ["The requirement documents you'll meet", "Reviewing a requirement for testability"],
      keyPoints: ["BRD = why (business need); SRS/FRS = what the system must do; user stories carry acceptance criteria.", "Review every requirement for clarity, completeness, consistency, testability and traceability."],
      quiz: [1, 2],
    },
  ],

  "use-case-and-pairwise-testing": [
    {
      title: "Use case testing", minutes: 6,
      objectives: ["Derive tests from a use case's main and alternate flows"],
      sections: ["Use case testing"],
      keyPoints: ["A use case = an actor reaching a goal: main success scenario plus alternate and exception flows.", "Write at least one test per flow, then sharpen with boundaries."],
      quiz: [0, { q: "In a use case, what is the “main success scenario”?", options: ["The most common error", "The normal path where the actor reaches the goal", "The admin's view", "The longest flow"], answer: 1, why: "It's the happy path; alternate and exception flows branch off it." }],
    },
    {
      title: "Pairwise testing", minutes: 6,
      objectives: ["Explain pairwise (all-pairs) testing and why it works", "Cut a large combination matrix down to a practical set"],
      sections: ["Pairwise (all-pairs) testing"],
      keyPoints: ["Pairwise testing covers every pair of parameter values with far fewer runs than all combinations.", "Most combination bugs involve just two parameters.", "Generate pairwise sets with a tool and add known risky combinations by hand."],
      quiz: [1, 2],
    },
  ],
};
