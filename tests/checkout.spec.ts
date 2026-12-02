import { MESSAGES, PRODUCTS, buildCheckoutInfo } from '../src/data/users';
import { parseMoney } from '../src/pages/CheckoutPage';
import { act, annotate, arrange, expect, test, verify } from '../src/fixtures/test';

test.describe('Cart and checkout', () => {
  test('[SD_CHK_TC_001] Cart lists exactly the products that were added', async ({
    page,
    loggedInInventory,
    cartPage,
  }) => {
    await annotate({
      description: 'Two added products appear in the cart and no others.',
      severity: 'critical',
      feature: 'Cart',
      tags: ['regression'],
    });
    await arrange('add backpack and bike light', async () => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.addToCart(PRODUCTS.bikeLight);
    });
    await act('open the cart', () => loggedInInventory.header.openCart());
    await verify('cart shows the two products', async () => {
      await expect(page, 'URL should be the cart').toHaveURL(/cart\.html/);
      await expect(cartPage.itemNames, 'cart contents').toHaveText([
        PRODUCTS.backpack,
        PRODUCTS.bikeLight,
      ]);
    });
  });

  test('[SD_CHK_TC_002] Checkout without first name shows a required message', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await annotate({
      description: 'Leaving first name empty blocks the checkout information step.',
      severity: 'normal',
      feature: 'Checkout',
      tags: ['regression', 'negative'],
    });
    await arrange('add a product and start checkout', async () => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();
    });
    await act('continue with only last name and postal code', async () => {
      await checkoutPage.fillInformation({ lastName: 'user', postalCode: '70000' });
      await checkoutPage.continue();
    });
    await verify('first name required message', async () => {
      await expect(checkoutPage.error, 'first name required').toHaveText(
        MESSAGES.firstNameRequired,
      );
    });
  });

  test('[SD_CHK_TC_003] Checkout without last name shows a required message', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await annotate({
      description: 'Leaving last name empty blocks the checkout information step.',
      severity: 'normal',
      feature: 'Checkout',
      tags: ['regression', 'negative'],
    });
    await arrange('add a product and start checkout', async () => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();
    });
    await act('continue with only first name and postal code', async () => {
      await checkoutPage.fillInformation({ firstName: 'auto', postalCode: '70000' });
      await checkoutPage.continue();
    });
    await verify('last name required message', async () => {
      await expect(checkoutPage.error, 'last name required').toHaveText(
        MESSAGES.lastNameRequired,
      );
    });
  });

  test('[SD_CHK_TC_004] Checkout without postal code shows a required message', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await annotate({
      description: 'Leaving postal code empty blocks the checkout information step.',
      severity: 'normal',
      feature: 'Checkout',
      tags: ['regression', 'negative'],
    });
    await arrange('add a product and start checkout', async () => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();
    });
    await act('continue with only first and last name', async () => {
      await checkoutPage.fillInformation({ firstName: 'auto', lastName: 'user' });
      await checkoutPage.continue();
    });
    await verify('postal code required message', async () => {
      await expect(checkoutPage.error, 'postal code required').toHaveText(
        MESSAGES.postalCodeRequired,
      );
    });
  });

  test('[SD_CHK_TC_005] Order summary: item total plus tax equals total', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await annotate({
      description: 'On the overview step, item total + tax must equal the displayed total.',
      severity: 'critical',
      feature: 'Checkout',
      tags: ['regression'],
    });
    await arrange('add two products and reach the overview step', async () => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.addToCart(PRODUCTS.bikeLight);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();
      await checkoutPage.fillInformation(buildCheckoutInfo('sd_chk_005'));
      await checkoutPage.continue();
    });
    await verify('summary arithmetic is consistent', async () => {
      await expect(checkoutPage.total, 'total label is shown').toBeVisible();
      const subtotal = parseMoney(await checkoutPage.subtotal.innerText());
      const tax = parseMoney(await checkoutPage.tax.innerText());
      const total = parseMoney(await checkoutPage.total.innerText());
      // Backpack 29.99 + Bike Light 9.99 on the live site.
      expect(subtotal, 'item total of backpack + bike light').toBeCloseTo(39.98, 2);
      expect(subtotal + tax, 'item total + tax').toBeCloseTo(total, 2);
    });
  });

  test('[SD_CHK_TC_006] Completing an order shows the confirmation and empties the cart', { tag: '@smoke' }, async ({
    page,
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await annotate({
      description: 'A full purchase ends on the thank-you page and the cart badge is cleared.',
      severity: 'blocker',
      feature: 'Checkout',
      tags: ['smoke', 'regression', 'e2e'],
    });
    await arrange('add a product and reach the overview step', async () => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();
      await checkoutPage.fillInformation(buildCheckoutInfo('sd_chk_006'));
      await checkoutPage.continue();
    });
    await act('finish the order', () => checkoutPage.finish());
    await verify('confirmation is shown and the cart is empty', async () => {
      await expect(page, 'URL should be the complete page').toHaveURL(/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader, 'thank-you header').toHaveText(
        MESSAGES.orderThanks,
      );
      await checkoutPage.backToProducts.click();
      await expect(loggedInInventory.header.cartBadge, 'cart badge after order').toHaveCount(0);
    });
  });
});
