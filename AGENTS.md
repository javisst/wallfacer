# Agent Instructions

## Playwright browser repairs

- **Never run `npx playwright install`, `npx playwright install chromium`, or any other Playwright browser installation command.** It may break the existing browser extraction.
- If Playwright browser extraction fails again, use the user-provided fallback script: `~/fix-playwright.sh`.
- Do not substitute another browser installer or download browser binaries as a workaround.
