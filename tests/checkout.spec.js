const { test } = require('./fixtures');

const PRODUCT = {
  slug: 'sauce-labs-backpack',
  name: 'Sauce Labs Backpack',
};

const CUSTOMER = {
  firstName: 'Jane',
  lastName: 'Doe',
  postalCode: '12345',
};

test.describe('Checkout', () => {
  test('completes a purchase from login to order confirmation', async ({
    loginPage,
    inventoryPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
    credentials,
  }) => {
    await loginPage.goto();
    await loginPage.login(credentials.standardUsername, credentials.standardPassword);
    await inventoryPage.expectLoaded();

    await inventoryPage.addProductToCart(PRODUCT.slug);
    await inventoryPage.expectCartCount(1);

    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectProduct(PRODUCT.name);

    await cartPage.checkout();
    await checkoutInformationPage.expectLoaded();

    await checkoutInformationPage.fillInformation(CUSTOMER);
    await checkoutInformationPage.continue();
    await checkoutOverviewPage.expectLoaded();
    await checkoutOverviewPage.expectProduct(PRODUCT.name);

    await checkoutOverviewPage.finish();
    await checkoutCompletePage.expectOrderConfirmed();
  });
});
