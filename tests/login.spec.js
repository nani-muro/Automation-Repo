const { test } = require('./fixtures');

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('logs in successfully with standard_user', async ({
    loginPage,
    inventoryPage,
    credentials,
  }) => {
    await loginPage.login(credentials.standardUsername, credentials.standardPassword);
    await inventoryPage.expectLoaded();
  });

  test('shows an error message with invalid credentials', async ({
    loginPage,
    credentials,
  }) => {
    await loginPage.login(credentials.invalidUsername, credentials.invalidPassword);
    await loginPage.expectInvalidCredentialsError();
  });
});
