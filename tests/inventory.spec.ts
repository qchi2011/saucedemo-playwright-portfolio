import { CATALOG_SIZE, PRODUCTS } from '../src/data/users';
import { act, annotate, arrange, expect, test, verify } from '../src/fixtures/test';

/** Converts price texts like "$29.99" to numbers, so order is asserted numerically. */
function readPrices(texts: string[]): number[] {
  return texts.map((t) => Number(t.replace('$', '')));
}

test.describe('Inventory', () => {
  test('[SD_INV_TC_001] Product list shows all six products', { tag: '@smoke' }, async ({ loggedInInventory }) => {
    await annotate({
      description: 'After login the catalog shows the full list of products.',
      severity: 'critical',
      feature: 'Inventory',
      tags: ['smoke', 'regression'],
    });
    // Login is done by the loggedInInventory fixture, so this test starts at the Assert step.
    await verify('six products are listed', async () => {
      await expect(loggedInInventory.items, 'catalog size').toHaveCount(CATALOG_SIZE);
    });
  });

  test('[SD_INV_TC_002] Sort by name Z to A reverses the order', async ({ loggedInInventory }) => {
    await annotate({
      description: 'Choosing "Name (Z to A)" sorts products by name in descending order.',
      severity: 'normal',
      feature: 'Inventory',
      tags: ['regression'],
    });
    await act('sort by name Z to A', () => loggedInInventory.sortBy('za'));
    await verify('names are in descending order', async () => {
      await expect
        .poll(
          async () => {
            const names = await loggedInInventory.itemNames.allInnerTexts();
            return names.join('|') === [...names].sort().reverse().join('|');
          },
          { message: 'names should be sorted Z to A' },
        )
        .toBe(true);
    });
  });

  test('[SD_INV_TC_003] Sort by price low to high orders prices ascending', async ({
    loggedInInventory,
  }) => {
    await annotate({
      description: 'Choosing "Price (low to high)" sorts products by price ascending.',
      severity: 'normal',
      feature: 'Inventory',
      tags: ['regression'],
    });
    await act('sort by price low to high', () => loggedInInventory.sortBy('lohi'));
    await verify('prices are ascending', async () => {
      await expect
        .poll(
          async () => {
            const prices = readPrices(await loggedInInventory.itemPrices.allInnerTexts());
            return prices.join(',') === [...prices].sort((a, b) => a - b).join(',');
          },
          { message: 'prices should be sorted low to high' },
        )
        .toBe(true);
    });
  });

  test('[SD_INV_TC_004] Sort by price high to low orders prices descending', async ({
    loggedInInventory,
  }) => {
    await annotate({
      description: 'Choosing "Price (high to low)" sorts products by price descending.',
      severity: 'normal',
      feature: 'Inventory',
      tags: ['regression'],
    });
    await act('sort by price high to low', () => loggedInInventory.sortBy('hilo'));
    await verify('prices are descending', async () => {
      await expect
        .poll(
          async () => {
            const prices = readPrices(await loggedInInventory.itemPrices.allInnerTexts());
            return prices.join(',') === [...prices].sort((a, b) => b - a).join(',');
          },
          { message: 'prices should be sorted high to low' },
        )
        .toBe(true);
    });
  });

  test('[SD_INV_TC_005] Adding a product updates the cart badge and button', { tag: '@smoke' }, async ({
    loggedInInventory,
  }) => {
    await annotate({
      description: 'Adding one product shows badge 1 and turns Add to cart into Remove.',
      severity: 'critical',
      feature: 'Cart',
      tags: ['smoke', 'regression'],
    });
    await act('add the backpack', () => loggedInInventory.addToCart(PRODUCTS.backpack));
    await verify('badge is 1 and the button is Remove', async () => {
      await expect(loggedInInventory.header.cartBadge, 'cart badge').toHaveText('1');
      await expect(loggedInInventory.removeButton(PRODUCTS.backpack), 'remove button').toBeVisible();
    });
  });

  test('[SD_INV_TC_006] Removing a product clears the cart badge', async ({
    loggedInInventory,
  }) => {
    await annotate({
      description: 'Removing the only product in the cart hides the badge.',
      severity: 'normal',
      feature: 'Cart',
      tags: ['regression'],
    });
    await arrange('add the backpack', () => loggedInInventory.addToCart(PRODUCTS.backpack));
    await act('remove the backpack', () => loggedInInventory.removeFromCart(PRODUCTS.backpack));
    await verify('badge is gone and Add to cart is back', async () => {
      await expect(loggedInInventory.header.cartBadge, 'cart badge').toHaveCount(0);
      await expect(loggedInInventory.addButton(PRODUCTS.backpack), 'add button').toBeVisible();
    });
  });
});
