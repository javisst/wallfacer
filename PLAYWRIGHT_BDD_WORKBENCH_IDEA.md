# Playwright BDD Inspector / Gherkin Workbench — Project Idea

> **Status:** Idea only. This is a proposed new project and is not implemented in Wallfacer.

## Purpose

Create a new, reusable project for visually inspecting Playwright-BDD tests. The workbench should show Gherkin scenarios while Playwright executes them, highlight the current `Given`, `When`, `Then`, and `And` steps, and support both slow manual verification and fast automatic test runs.

## Problem

Playwright Inspector and Trace Viewer are useful for debugging, but they do not provide the exact integrated experience requested here:

- Display the original Gherkin feature and scenario text.
- Highlight the exact step currently being executed.
- Keep the Gherkin view synchronized with browser actions.
- Allow slow manual verification and fast automatic execution.
- Make failures and scenario-outline examples easy to inspect.

## Requirements

1. **Gherkin loading:** Load `.feature` files and preserve feature, scenario, step, and scenario-outline example information.
2. **Step mapping:** Map Gherkin steps to Playwright-BDD generated tests and step definitions.
3. **Live highlighting:** Highlight the current `Given`, `When`, `Then`, and `And` statement while the test runs.
4. **Browser synchronization:** Show the browser test execution alongside the Gherkin text, including relevant element or screenshot context where available.
5. **Slow/manual mode:** Support pause, resume, and step-through behavior for manual verification.
6. **Fast/automatic mode:** Run selected features or scenarios without manual delays.
7. **Test selection:** Allow selecting a feature, scenario, or scenario-outline example.
8. **Results:** Show pass, fail, and skip status, plus error messages and useful diagnostics.
9. **Reusability:** Support other projects by configuring feature and step-definition paths rather than hard-coding Wallfacer.

## Validation plan

1. Create a sample Gherkin feature with multiple steps and a scenario outline.
2. Run slow/manual mode and verify that the highlighted step advances with each browser action.
3. Verify pause, resume, and step-through controls.
4. Run fast/automatic mode and verify that selected scenarios complete with the same results as Playwright.
5. Verify that a failing test highlights the failing step and displays the error.
6. Verify scenario-outline example selection and step mapping.
7. Verify reuse with another project by changing the feature and step-definition paths.
8. After implementation, run the project’s lint, typecheck, build, and full Playwright/Gherkin suite.

For this repository, the existing validation commands are:

```bash
npm run lint
npm run check
npm run build
npx playwright test
```

## Non-goals for the initial idea

- No backend is required.
- Do not change Wallfacer game mechanics as part of this idea.
- Do not replace Playwright Inspector or Trace Viewer; the workbench should complement them.
