const { expect } = require('@playwright/test');
const { Header } = require('./Header');

class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.header = new Header(page);
    this.title = this.header.title;
    this.cartContents = page.getByTestId('cart-contents-container');
    // inventory-item-name is reused on inventory, cart and overview.
    // Scope it to the cart container so the locator stays unique.
    this.itemName = this.cartContents.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/cart\.html/);
    await expect(this.title).toHaveText('Your Cart');
  }

  async expectProduct(productName) {
    await expect(this.itemName).toHaveText(productName);
  }
}

module.exports = { CartPage };
