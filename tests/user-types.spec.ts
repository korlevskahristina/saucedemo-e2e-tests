import { test, expect } from '../src/fixtures';
import { USERS, CUSTOMER } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';

/**
 * SauceDemo has special users with built-in bugs. These tests show how the
 * same checks catch them. Known bugs are marked with test.fail() and listed in BUGS.md.
 */
test.describe('Different user types', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('performance_glitch_user can log in, but slowly', async ({ page, loginPage, inventoryPage }) => {
    const start = Date.now();
    await loginPage.login(USERS.performanceGlitch);
    await expect(inventoryPage.title).toHaveText('Products', { timeout: 15_000 });
    const seconds = (Date.now() - start) / 1000;

    test.info().annotations.push({ type: 'login time', description: `${seconds.toFixed(1)} s` });
    await expect(page).toHaveURL(/inventory/);
  });

  test('problem_user: every product should have its own image', async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'BUG-002: problem_user sees the same image for every product');
    await loginPage.login(USERS.problem);
    const sources = await inventoryPage.items.locator('img').evaluateAll((imgs) =>
      imgs.map((i) => (i as HTMLImageElement).src),
    );
    expect(new Set(sources).size).toBe(sources.length);
  });

  test('problem_user: last name field should keep what is typed', async ({ loginPage, inventoryPage, cartPage, checkoutPage }) => {
    test.fail(true, 'BUG-003: problem_user cannot type a last name at checkout');
    await loginPage.login(USERS.problem);
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.lastName.fill(CUSTOMER.lastName);
    await expect(checkoutPage.lastName).toHaveValue(CUSTOMER.lastName);
  });

  test('error_user: order can be finished', async ({ page, loginPage, inventoryPage, cartPage, checkoutPage }) => {
    test.fail(true, 'BUG-004: error_user cannot finish the order');
    await loginPage.login(USERS.error);
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInformation(CUSTOMER);
    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete/, { timeout: 5_000 });
  });
});
