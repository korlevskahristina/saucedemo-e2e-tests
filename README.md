# SauceDemo E2E Tests

[![Tests](https://github.com/korlevskahristina/saucedemo-e2e-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/korlevskahristina/saucedemo-e2e-tests/actions/workflows/tests.yml)

End-to-end UI tests for an online shop ([SauceDemo](https://www.saucedemo.com)): login, product list,
cart and the full checkout, on desktop and mobile.

**50 tests** · Playwright · TypeScript · Page Object Model · axe-core accessibility · GitHub Actions

## What is tested

| Area | Scenarios |
|------|-----------|
| Login | valid login, wrong password, locked-out user, required-field messages, case-sensitive username, dismiss error, password field masked |
| Products | all products shown with name/price/image, sort by price (low→high, high→low), sort by name, default sort, product detail page |
| Cart | add product, badge count, remove from list and from cart, empty cart, continue shopping, reset app state |
| Checkout | **full purchase journey** with order total and 8% tax check, missing first name / last name / postal code, cancel, empty-cart order |
| User types | `performance_glitch_user` (login time recorded), `problem_user` and `error_user` (built-in bugs caught) |
| Session | protected pages redirect to login, session survives reload, cart shared across tabs, logout really ends the session |
| Responsive | phone, tablet and desktop widths: no horizontal scroll, key controls visible, menu works. Main journeys also run on a Pixel 7 profile |
| Accessibility | axe-core WCAG 2.1 A/AA scan (no critical issues), keyboard-only login, image alt text |

## Bugs found

See [BUGS.md](BUGS.md) for full reports. Each bug has a `test.fail()` test, so the suite stays green while the bug exists and
fails once it is fixed.

| ID | Bug | Severity |
|----|-----|----------|
| BUG-001 | An order can be completed with an empty cart | High |
| BUG-002 | `problem_user` sees the same image for every product | Medium |
| BUG-003 | `problem_user` cannot type a last name at checkout | High |
| BUG-004 | `error_user` cannot finish an order | Critical |

## How it's built

```
src/
  pages/       Page Objects: LoginPage, InventoryPage, CartPage, CheckoutPage (+ BasePage for header/menu)
  data/        test users and products
  fixtures.ts  gives every test its page objects
tests/
  auth.setup.ts  logs in once and saves the session; other tests start logged in (faster)
  *.spec.ts      one file per feature
```

- **Page Object Model:** locators and actions live in page classes; tests only describe behaviour.
- **Stable locators:** `data-test` attributes and roles, no CSS chains or XPath.
- **No fixed waits:** Playwright's auto-waiting assertions (`toHaveText`, `toBeVisible`, …).
- **Saved login session** (`storageState`) instead of logging in through the UI in every test.
- **`test.step`** groups the checkout journey into readable steps in the report.
- **Failure evidence:** screenshot, video and trace are kept for every failed test.

## Run it

Needs Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
npm test              # desktop + mobile
npm run test:smoke    # only @smoke tests
npm run test:headed   # watch the browser
npm run test:ui       # Playwright UI mode
npm run report        # open the HTML report
```

## CI

[GitHub Actions](.github/workflows/tests.yml) runs on every push, pull request and every night: install → type check →
desktop tests → mobile tests. HTML reports are uploaded as artifacts, and screenshots, videos and traces of failed tests too.
