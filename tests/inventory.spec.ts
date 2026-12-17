import { test, expect } from '../src/fixtures';
import { STORAGE_STATE } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';

test.use({ storageState: STORAGE_STATE });

test.describe('Products page', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('shows all 6 products with name, price and image', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    for (const item of await inventoryPage.items.all()) {
      await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(item.locator('img')).toBeVisible();
    }
  });

  test('sort by price: low to high @mobile', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sort by price: high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('sort by name: Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.itemNames.allTextContents();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('default sort is name A to Z', async ({ inventoryPage }) => {
    await expect(inventoryPage.sortSelect).toHaveValue('az');
    const names = await inventoryPage.itemNames.allTextContents();
    expect(names).toEqual([...names].sort());
  });

  test('product details page shows the same name and price', async ({ page, inventoryPage }) => {
    const { name, price } = PRODUCTS.fleeceJacket;
    await inventoryPage.openProduct(name);

    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(name);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(`$${price}`);

    await page.getByTestId('back-to-products').click();
    await expect(inventoryPage.title).toHaveText('Products');
  });
});
