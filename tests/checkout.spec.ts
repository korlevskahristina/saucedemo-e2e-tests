import { test, expect } from '../src/fixtures';
import { STORAGE_STATE, CUSTOMER } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';

test.use({ storageState: STORAGE_STATE });

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('complete purchase end to end @smoke @mobile', async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    const items = [PRODUCTS.backpack, PRODUCTS.boltTShirt];

    await test.step('add products to cart', async () => {
      for (const p of items) await inventoryPage.addToCart(p.name);
      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText(items.map((p) => p.name));
    });

    await test.step('enter customer information', async () => {
      await cartPage.checkout();
      await expect(page).toHaveURL(/checkout-step-one/);
      await checkoutPage.fillInformation(CUSTOMER);
    });

    await test.step('verify the order overview and totals', async () => {
      await expect(page).toHaveURL(/checkout-step-two/);
      await expect(checkoutPage.itemNames).toHaveText(items.map((p) => p.name));

      const { subtotal, tax, total } = await checkoutPage.amounts();
      const expectedSubtotal = items.reduce((sum, p) => sum + p.price, 0);
      expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
      expect(tax).toBeCloseTo(expectedSubtotal * 0.08, 2); // SauceDemo charges 8% tax
      expect(total).toBeCloseTo(subtotal + tax, 2);
    });

    await test.step('finish and see the confirmation', async () => {
      await checkoutPage.finish();
      await expect(page).toHaveURL(/checkout-complete/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.cartBadge).toBeHidden(); // cart is emptied after the order
    });

    await test.step('return to products', async () => {
      await checkoutPage.backHomeButton.click();
      await expect(inventoryPage.title).toHaveText('Products');
    });
  });

  // Each missing field must block checkout with its own message.
  const missing = [
    { field: 'first name', info: { ...CUSTOMER, firstName: '' }, error: 'Error: First Name is required' },
    { field: 'last name', info: { ...CUSTOMER, lastName: '' }, error: 'Error: Last Name is required' },
    { field: 'postal code', info: { ...CUSTOMER, postalCode: '' }, error: 'Error: Postal Code is required' },
  ];
  for (const row of missing) {
    test(`checkout is blocked when ${row.field} is missing`, async ({ page, inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(PRODUCTS.onesie.name);
      await inventoryPage.openCart();
      await cartPage.checkout();

      await checkoutPage.fillInformation(row.info);

      await expect(checkoutPage.error).toHaveText(row.error);
      await expect(page).toHaveURL(/checkout-step-one/);
    });
  }

  test('cancel on the overview keeps the cart', async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart(PRODUCTS.onesie.name);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInformation(CUSTOMER);

    await checkoutPage.cancelButton.click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('checkout with an empty cart should not be possible', async ({ page, cartPage, checkoutPage }) => {
    test.fail(true, 'BUG-001: an order can be completed with an empty cart');
    await cartPage.goto();
    await cartPage.checkout();
    await checkoutPage.fillInformation(CUSTOMER);
    await checkoutPage.finish().catch(() => {});
    await expect(page).not.toHaveURL(/checkout-complete/, { timeout: 2_000 });
  });
});
