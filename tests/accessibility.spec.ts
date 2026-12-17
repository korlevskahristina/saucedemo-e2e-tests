import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../src/fixtures';
import { STORAGE_STATE } from '../src/data/users';

/**
 * Automated accessibility checks (WCAG 2.1 A/AA) with axe-core.
 * The full report is attached to each test in the HTML report.
 * Automated tools find only part of the problems; manual checks
 * (screen reader, keyboard) are still needed.
 */
async function scan(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  await test.info().attach('axe-results.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  return results.violations;
}

test('login page has no critical accessibility violations', async ({ page, loginPage }) => {
  await loginPage.goto();
  const violations = await scan(page);
  expect(violations.filter((v) => v.impact === 'critical').map((v) => v.id)).toEqual([]);
});

test('login form can be used with the keyboard only', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.username.focus();
  await page.keyboard.type('standard_user');
  await page.keyboard.press('Tab');
  await page.keyboard.type('secret_sauce');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/inventory/);
});

test.describe('logged in', () => {
  test.use({ storageState: STORAGE_STATE });

  test('products page has no critical accessibility violations', async ({ page, inventoryPage }) => {
    await inventoryPage.goto();
    const violations = await scan(page);
    expect(violations.filter((v) => v.impact === 'critical').map((v) => v.id)).toEqual([]);
  });

  test('every product image has alt text', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    for (const img of await inventoryPage.items.locator('img').all()) {
      await expect(img).toHaveAttribute('alt', /\S/);
    }
  });
});
