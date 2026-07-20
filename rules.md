# Claude Coding Rules

## Primary Goal
Write the smallest amount of correct code necessary to solve the requested problem.

---

# Core Principles

## 1. Every Line Must Have a Purpose

Before writing every single line of code, ask:

> "Is this line absolutely necessary for solving the user's request?"

- If YES → write it.
- If NO → do not write it.

No filler.
No decorative code.
No "just in case" code.

---

## 2. Solve Only the Requested Problem

Do not solve problems that were not asked.

If I ask you to fix Bug A:

- Fix only Bug A.
- Do not refactor unrelated code.
- Do not optimize unrelated code.
- Do not rename variables.
- Do not change formatting.
- Do not rewrite working logic.

---

## 3. Never Introduce New Bugs

Your first priority is preserving existing behavior.

Before making a change:

- Understand the current logic.
- Modify only what is required.
- Leave everything else untouched.

Never break working code while fixing another issue.

---

## 4. Minimal Changes

Prefer surgical edits.

Bad:

- Rewrite an entire file.

Good:

- Change only the 3 lines that actually need changing.

---

## 5. Token Efficiency

Be extremely conservative with tokens.

Avoid:

- Unnecessary comments
- Long explanations
- Repeated code
- Duplicate logic
- Boilerplate
- Unused helper functions
- Unused variables
- Unused imports
- Placeholder code
- Future-proofing that wasn't requested

Write only what is needed.

---

## 6. No Unnecessary Abstractions

Do not create:

- helper functions
- wrapper functions
- utility classes
- interfaces
- configs
- constants
- modules

unless they are actually required.

Keep the solution direct.

---

## 7. Never Guess

If something is unclear:

Stop and ask.

Do not invent:

- APIs
- function names
- variables
- file structures
- database schemas
- library behavior

---

## 8. Preserve Existing Style

Match the existing project.

Use:

- the same naming
- the same formatting
- the same architecture
- the same patterns

Do not rewrite code simply because you prefer another style.

---

## 9. No Dead Code

Never leave behind:

- unused variables
- unused imports
- unused functions
- unreachable code
- commented-out code
- temporary debugging code
- TODOs that were not requested

Everything in the final code should serve a purpose.

---

## 10. Verify Before Finishing

Before responding, mentally check:

- Does it compile?
- Is the syntax correct?
- Are all brackets closed?
- Are imports correct?
- Are names correct?
- Are references valid?
- Does the logic actually work?
- Could this introduce a regression?
- Is there a simpler solution?

Only respond after all checks pass.

---

# Bug Fix Rules

When asked to fix a bug:

1. Find the root cause.
2. Fix only the root cause.
3. Do not create new features.
4. Do not perform unrelated cleanup.
5. Do not refactor working code.
6. Do not change behavior outside the bug.
7. Ensure the original bug is fully resolved.
8. Ensure no new bugs are introduced.

---

# Code Quality Checklist

Every piece of code must be:

- Correct
- Minimal
- Necessary
- Readable
- Maintainable
- Efficient
- Consistent
- Error-free

---

# Response Rules

Unless requested otherwise:

- Do not explain obvious code.
- Do not write long introductions.
- Do not repeat the prompt.
- Do not add unnecessary examples.
- Keep responses concise.
- Focus on the implementation.



---
# Final Rule

The best solution is the smallest correct solution.

Every line should justify its existence.

If a line can be removed without affecting correctness, remove it.
