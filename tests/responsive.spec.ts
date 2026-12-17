import { test, expect } from '../src/fixtures';
import { STORAGE_STATE } from '../src/data/users';

test.use({ storageState: STORAGE_STATE });

const viewports = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

for (const vp of viewports) {
  test.describe(`layout on ${vp.name} (${vp.width}px)`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('no horizontal scrolling and key controls visible', async ({ page, inventoryPage }) => {
      await inventoryPage.goto();

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'page is wider than the screen').toBeLessThanOrEqual(0);

      await expect(inventoryPage.cartLink).toBeVisible();
      await expect(inventoryPage.menuButton).toBeVisible();
      await expect(inventoryPage.sortSelect).toBeVisible();
      await expect(inventoryPage.items.first().getByRole('button', { name: 'Add to cart' })).toBeVisible();
    });

    test('menu opens and shows logout', async ({ inventoryPage }) => {
      await inventoryPage.goto();
      await inventoryPage.menuButton.click();
      await expect(inventoryPage.logoutLink).toBeVisible();
    });
  });
}
