import { test as base, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { PASSWORD, USERS } from '../data/users';

interface Pages {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /** Inventory page after a standard_user login. Use when login is only a precondition. */
  loggedInInventory: InventoryPage;
}

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  loggedInInventory: async ({ page, loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(USERS.standard, PASSWORD);
    await expect(page, 'login should land on the inventory page').toHaveURL(/inventory\.html/);
    await use(inventoryPage);
  },
});

export { expect };

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

/** Allure metadata applied at the top of every test: description, severity, feature, tags. */
export async function annotate(opts: {
  description: string;
  severity: Severity;
  feature: string;
  tags: string[];
}): Promise<void> {
  await allure.epic('Saucedemo');
  await allure.feature(opts.feature);
  await allure.severity(opts.severity);
  await allure.description(opts.description);
  for (const tag of opts.tags) await allure.tag(tag);
}

/** Labelled steps so the Allure body reads Arrange / Act / Assert instead of a flat list. */
export const arrange = <T>(title: string, body: () => Promise<T>) =>
  test.step(`Arrange: ${title}`, body);
export const act = <T>(title: string, body: () => Promise<T>) =>
  test.step(`Act: ${title}`, body);
export const verify = <T>(title: string, body: () => Promise<T>) =>
  test.step(`Assert: ${title}`, body);
