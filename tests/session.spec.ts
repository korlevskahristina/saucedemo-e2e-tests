import { test, expect } from '../src/fixtures';
import { STORAGE_STATE } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';

test.describe('Session', () => {
  test('protected page redirects to login when not logged in', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await expect(page).toHaveURL(/saucedemo\.com\/?$/);
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });

  test.describe('when logged in', () => {
    test.use({ storageState: STORAGE_STATE });

    test('session survives a page reload', async ({ page, inventoryPage }) => {
      await inventoryPage.goto();
      await page.reload();
      await expect(inventoryPage.title).toHaveText('Products');
    });

    test('cart content survives a reload and opening a new tab', async ({ context, page, inventoryPage }) => {
      await inventoryPage.goto();
      await inventoryPage.addToCart(PRODUCTS.backpack.name);
      await page.reload();
      await expect(inventoryPage.cartBadge).toHaveText('1');

      const secondTab = await context.newPage();
      await secondTab.goto('/inventory.html');
      await expect(secondTab.getByTestId('shopping-cart-badge')).toHaveText('1');
    });

    test('logout ends the session', async ({ page, inventoryPage }) => {
      await inventoryPage.goto();
      await inventoryPage.logout();
      await expect(page.getByTestId('login-button')).toBeVisible();

      // Back button / direct URL must not show the shop again.
      await page.goto('/inventory.html');
      await expect(page.getByTestId('error')).toContainText('when you are logged in');
    });
  });
});
