# Saucedemo Playwright Portfolio

Test automation for the public demo shop [saucedemo.com](https://www.saucedemo.com), written with
**Playwright + TypeScript** using the **Page Object Model** and **Allure** reporting.

This is a personal portfolio project. It tests a public demo site only.

## What it shows

- **19 automated tests** across login, inventory and cart/checkout, all passing on 2 consecutive runs.
- **Page Object Model** with a shared header component and fixtures. No locator lives inside a test.
- **Stable locators** taken from the live DOM: `data-test` ids through `getByTestId`, roles where it fits.
- **Smart waits only**: web-first assertions and `expect.poll`. No `waitForTimeout`, no retries to hide flakiness.
- **Traceability**: every test title carries a test case ID (`[SD_LOGIN_TC_001] ...`) that maps to a
  written manual test case in [docs/testcases](docs/testcases/README.md).
- **Allure report** with description, severity, tags, `Arrange / Act / Assert` steps, and a screenshot on every test.
- **CI** on GitHub Actions. After every push to `main` the Allure report is published to GitHub Pages:
  **[live Allure report](https://qchi2011.github.io/saucedemo-playwright-portfolio/)**.

## Project layout

```text
src/
  data/       test data, expected messages, traceable generated values
  pages/      page objects + HeaderComponent
  fixtures/   Playwright fixtures and Allure helpers
tests/        login / inventory / checkout specs
docs/testcases/   manual test cases and traceability matrix
```

## Run it

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
npm test
```

| Command | What it does |
|---|---|
| `npm test` | Run all tests headless |
| `npm run smoke` | Run only the `@smoke` tests |
| `npm run test:headed` | Run with a visible browser |
| `npm run typecheck` | TypeScript check |
| `npm run report:allure` | Build the Allure report from `allure-results` |

## Test design

Cases were designed with ISTQB techniques: use case, equivalence partitioning (sort options, bad
credentials), boundary/empty values (required fields), state transition (add/remove cart) and a
calculation check (item total + tax = total). The matrix is in
[docs/testcases/README.md](docs/testcases/README.md), including **known gaps** that are not covered.

## Notes

- The login credentials in `src/data/users.ts` are published on the Saucedemo login page itself.
  They are public demo data, not secrets. A real project must read credentials from environment variables.
- Saucedemo is a third-party site and can change. If a locator or message changes, the test should
  fail and be reported, not quietly adjusted.
- Retries are off on purpose, so a flaky test shows up instead of being masked.

## License

MIT
