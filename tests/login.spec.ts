import { PASSWORD, USERS, MESSAGES } from '../src/data/users';
import { act, annotate, arrange, expect, test, verify } from '../src/fixtures/test';

test.describe('Login', () => {
  test('[SD_LOGIN_TC_001] Standard user logs in and sees the product list', { tag: '@smoke' }, async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await annotate({
      description: 'A valid user reaches the inventory page after logging in.',
      severity: 'blocker',
      feature: 'Login',
      tags: ['smoke', 'regression'],
    });
    await arrange('open the login page', () => loginPage.goto());
    await act('log in as standard_user', () => loginPage.login(USERS.standard, PASSWORD));
    await verify('inventory page is shown', async () => {
      await expect(page, 'URL should be the inventory page').toHaveURL(/inventory\.html/);
      await expect(inventoryPage.title, 'page title should be Products').toHaveText('Products');
    });
  });

  test('[SD_LOGIN_TC_002] Locked-out user is rejected', async ({ loginPage, page }) => {
    await annotate({
      description: 'A locked-out user cannot log in and sees the lock message.',
      severity: 'critical',
      feature: 'Login',
      tags: ['regression', 'negative'],
    });
    await arrange('open the login page', () => loginPage.goto());
    await act('log in as locked_out_user', () => loginPage.login(USERS.lockedOut, PASSWORD));
    await verify('lock message shown and user stays on login', async () => {
      await expect(loginPage.error, 'lock message').toHaveText(MESSAGES.lockedOut);
      await expect(page, 'URL should stay on the login page').not.toHaveURL(/inventory/);
    });
  });

  test('[SD_LOGIN_TC_003] Wrong password is rejected', async ({ loginPage }) => {
    await annotate({
      description: 'A valid username with a wrong password shows the mismatch message.',
      severity: 'critical',
      feature: 'Login',
      tags: ['regression', 'negative'],
    });
    await arrange('open the login page', () => loginPage.goto());
    await act('log in with a wrong password', () => loginPage.login(USERS.standard, 'wrong_password'));
    await verify('mismatch message is shown', async () => {
      await expect(loginPage.error, 'credentials mismatch message').toHaveText(
        MESSAGES.badCredentials,
      );
    });
  });

  test('[SD_LOGIN_TC_004] Empty username shows a required message', async ({ loginPage }) => {
    await annotate({
      description: 'Submitting without a username shows "Username is required".',
      severity: 'normal',
      feature: 'Login',
      tags: ['regression', 'negative', 'boundary'],
    });
    await arrange('open the login page', () => loginPage.goto());
    await act('submit with an empty username', () => loginPage.login('', PASSWORD));
    await verify('username required message', async () => {
      await expect(loginPage.error, 'username required').toHaveText(MESSAGES.usernameRequired);
    });
  });

  test('[SD_LOGIN_TC_005] Empty password shows a required message', async ({ loginPage }) => {
    await annotate({
      description: 'Submitting without a password shows "Password is required".',
      severity: 'normal',
      feature: 'Login',
      tags: ['regression', 'negative', 'boundary'],
    });
    await arrange('open the login page', () => loginPage.goto());
    await act('submit with an empty password', () => loginPage.login(USERS.standard, ''));
    await verify('password required message', async () => {
      await expect(loginPage.error, 'password required').toHaveText(MESSAGES.passwordRequired);
    });
  });

  test('[SD_LOGIN_TC_006] Inventory is not reachable without logging in', async ({
    page,
    loginPage,
  }) => {
    await annotate({
      description: 'Opening /inventory.html directly without a session redirects to login.',
      severity: 'critical',
      feature: 'Login',
      tags: ['regression', 'security'],
    });
    await act('open inventory.html directly', async () => {
      await page.goto('/inventory.html');
    });
    await verify('user is sent back to login with a message', async () => {
      await expect(page, 'URL should be the login page').toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.error, 'access message').toHaveText(MESSAGES.notLoggedIn);
    });
  });

  test('[SD_LOGIN_TC_007] Logout returns to the login page', async ({
    page,
    loggedInInventory,
    loginPage,
  }) => {
    await annotate({
      description: 'A logged-in user can log out from the burger menu.',
      severity: 'normal',
      feature: 'Login',
      tags: ['regression'],
    });
    await act('log out from the menu', () => loggedInInventory.header.logout());
    await verify('login form is shown again', async () => {
      await expect(page, 'URL should be the login page').toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.loginButton, 'login button visible').toBeVisible();
    });
  });
});
