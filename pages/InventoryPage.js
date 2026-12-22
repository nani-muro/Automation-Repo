const { expect } = require('@playwright/test');
const { Header } = require('./Header');

class InventoryPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.header = new Header(page);
    this.title = this.header.title;
    this.inventoryList = page.getByTestId('inventory-list');
  }

  addToCartButton(productSlug) {
    return this.page.getByTestId(`add-to-cart-${productSlug}`);
  }

  async addProductToCart(productSlug) {
    await this.addToCartButton(productSlug).click();
  }

  async openCart() {
    await this.header.openCart();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/inventory\.html/);
    await expect(this.title).toHaveText('Products');
    await expect(this.inventoryList).toBeVisible();
  }

  async expectCartCount(count) {
    await expect(this.header.cartBadge).toHaveText(String(count));
  }
}

module.exports = { InventoryPage };
