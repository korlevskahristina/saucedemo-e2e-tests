import { test, expect } from '../src/fixtures';
import { STORAGE_STATE } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';

test.use({ storageState: STORAGE_STATE });

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('add a product to the cart @smoke @mobile', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name);

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.item(PRODUCTS.backpack.name).getByRole('button', { name: 'Remove' })).toBeVisible();

    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack.name]);
    await expect(cartPage.quantityOf(PRODUCTS.backpack.name)).toHaveText('1');
  });

  test('badge counts every product added', async ({ inventoryPage }) => {
    await expect(inventoryPage.cartBadge).toBeHidden(); // empty cart: no badge
    const names = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.onesie].map((p) => p.name);
    for (const [i, name] of names.entries()) {
      await inventoryPage.addToCart(name);
      await expect(inventoryPage.cartBadge).toHaveText(String(i + 1));
    }
  });

  test('remove a product from the products page', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.addToCart(PRODUCTS.bikeLight.name);

    await inventoryPage.removeFromCart(PRODUCTS.backpack.name);

    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('remove a product on the cart page', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.addToCart(PRODUCTS.onesie.name);
    await inventoryPage.openCart();

    await cartPage.remove(PRODUCTS.backpack.name);

    await expect(cartPage.itemNames).toHaveText([PRODUCTS.onesie.name]);
    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('removing the last product leaves an empty cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.onesie.name);
    await inventoryPage.openCart();
    await cartPage.remove(PRODUCTS.onesie.name);

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.cartBadge).toBeHidden();
  });

  test('continue shopping returns to the products page', async ({ page, inventoryPage, cartPage }) => {
    await inventoryPage.openCart();
    await cartPage.continueShoppingButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('reset app state empties the cart', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.resetAppState();
    await expect(inventoryPage.cartBadge).toBeHidden();
  });
});
