const { expect } = require('@playwright/test');

class CheckoutOverviewPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.summary = page.getByTestId('checkout-summary-container');
    this.itemName = this.summary.getByTestId('inventory-item-name');
    this.finishButton = page.getByTestId('finish');
    this.totalLabel = page.getByTestId('total-label');
  }

  async finish() {
    await this.finishButton.click();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/checkout-step-two\.html/);
    await expect(this.finishButton).toBeVisible();
  }

  async expectProduct(productName) {
    await expect(this.itemName).toHaveText(productName);
  }
}

module.exports = { CheckoutOverviewPage };
