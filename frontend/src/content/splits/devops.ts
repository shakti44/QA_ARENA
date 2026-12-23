import type { Part } from "../split";

const p = (text: string) => ({ type: "p" as const, text });

/** Git: bundled lessons divided into one concept each. */
export const gitSplits: Record<string, Part[]> = {
  "core-git-commands": [
    {
      title: "Setting up Git and creating a repository", minutes: 5,
      objectives: ["Configure your name and email once", "Create a new repository or clone an existing one"],
      lead: [p("Before your first commit, Git needs to know who you are, and you need a repository: either a new one or a copy of your team's.")],
      sections: ["One-time setup", "Start or copy a repository"],
      keyPoints: ["git config --global user.name / user.email label every commit.", "git init starts a new repository; git clone copies an existing one with its history."],
      quiz: [{ q: "You join a team whose tests are on GitHub. Which command gets you a working copy?", options: ["git init", "git clone <url>", "git pull", "git push"], answer: 1, why: "clone downloads the repository and its full history." }],
    },
    {
      title: "The everyday loop: status, add, commit and diff", minutes: 8,
      objectives: ["Use status, add, commit, log and diff", "Ignore files that don't belong in the repository"],
      lead: [p("Most of your Git life is one short loop: check what changed, choose what to save, save it with a message.")],
      sections: ["The everyday loop", "See exactly what changed", ".gitignore"],
      keyPoints: ["status → add → commit is the core loop; log and diff show history and changes.", ".gitignore keeps build output, reports and secrets out."],
      quiz: [0, 1], practice: [0],
    },
    {
      title: "Working with remotes: push, pull and fetch", minutes: 5,
      objectives: ["Share commits with push", "Get teammates' work with pull and fetch"],
      sections: ["Working with the remote"],
      lead: [p("Commits live on your machine until you **push** them to the shared repository (the **remote**, usually called `origin`). Your teammates' commits arrive when you **pull**.")],
      keyPoints: ["pull before you start, push when you're done.", "fetch downloads without changing your files; pull = fetch + merge."],
      quiz: [{ q: "What does `git fetch` do?", options: ["Uploads your commits", "Downloads new commits without changing your working files", "Deletes remote branches", "Merges main into your branch"], answer: 1, why: "fetch only updates your view of the remote; pull also merges." }],
    },
  ],

  "branching-merging-and-rebasing": [
    {
      title: "Branches and merging", minutes: 8,
      objectives: ["Create and switch branches", "Merge a feature branch and read the history graph"],
      sections: ["", "Merge results", "Common branch naming"],
      keyPoints: ["Branch per feature; keep main stable.", "Merge combines histories: fast-forward or a merge commit."],
      quiz: [0],
    },
    {
      title: "Rebase vs merge", minutes: 6,
      objectives: ["Explain what rebase does", "Know when not to rebase"],
      sections: ["Rebase"],
      lead: [p("Merging isn't the only way to bring branches together. **Rebase** rewrites your branch so it looks as if you started from the latest `main`.")],
      keyPoints: ["Merge preserves history; rebase rewrites it into a straight line.", "Only rebase branches nobody else uses; push with --force-with-lease."],
      quiz: [1],
    },
  ],
};

/** CI/CD: bundled lessons divided into one concept each. */
export const ciSplits: Record<string, Part[]> = {
  "parallel-runs-reports-and-notifications": [
    {
      title: "Running tests in parallel in CI", minutes: 7,
      objectives: ["Cut suite time with parallel execution", "Know what tests need to run in parallel safely"],
      lead: [p("A two-hour suite that runs on every commit blocks the whole team. Running tests side by side is the biggest single speed-up.")],
      sections: ["Running in parallel"],
      keyPoints: ["Parallelise with xdist, TestNG/JUnit config, Playwright workers or CI sharding.", "Parallel runs require independent tests and per-thread drivers."],
      quiz: [0],
    },
    {
      title: "Test reports and notifications", minutes: 6,
      objectives: ["Produce reports people actually read", "Notify the right people without noise"],
      lead: [p("A pipeline result is only useful if someone reads it. Good reports and well-aimed notifications turn a red build into a quick fix.")],
      sections: ["Reports", "Notifications"],
      keyPoints: ["Reports need evidence, failure categories and history.", "Notify on state changes with counts and a report link."],
      quiz: [{ q: "Which notification policy causes the least noise?", options: ["Message everyone on every run", "Notify on state changes (pass→fail, fail→pass) with counts and a link", "Never notify", "Email the full log"], answer: 1, why: "State changes are what people need to act on." }],
    },
  ],
};
