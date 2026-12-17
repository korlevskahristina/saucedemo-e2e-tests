import { test, expect } from '../src/fixtures';
import { USERS } from '../src/data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('valid credentials open the products page @smoke @mobile', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('wrong password shows an error', async ({ page, loginPage }) => {
    await loginPage.login(USERS.standard, 'wrong_password');

    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('locked-out user cannot log in', async ({ loginPage }) => {
    await loginPage.login(USERS.lockedOut);
    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  });

  // Data-driven: each row becomes its own test in the report.
  const validation = [
    { case: 'empty username and password', user: '', pass: '', error: 'Epic sadface: Username is required' },
    { case: 'empty password', user: USERS.standard, pass: '', error: 'Epic sadface: Password is required' },
    { case: 'empty username', user: '', pass: 'secret_sauce', error: 'Epic sadface: Username is required' },
  ];
  for (const row of validation) {
    test(`validation: ${row.case}`, async ({ loginPage }) => {
      await loginPage.login(row.user, row.pass);
      await expect(loginPage.error).toHaveText(row.error);
    });
  }

  test('username is case sensitive', async ({ loginPage }) => {
    await loginPage.login(USERS.standard.toUpperCase());
    await expect(loginPage.error).toContainText('do not match');
  });

  test('error message can be dismissed', async ({ page, loginPage }) => {
    await loginPage.login('', '');
    await expect(loginPage.error).toBeVisible();

    await page.getByTestId('error-button').click();

    await expect(loginPage.error).toBeHidden();
  });

  test('password field hides the typed text', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });
});
