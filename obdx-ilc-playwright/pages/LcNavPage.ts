import { Page, expect } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

/**
 * LC Navigation / Listing Page — OBDX 25.1
 * URL pattern: contains "lc-nav-bar"
 *
 * Real locators from live DOM:
 *   tab "Click here for By Template"   → By Template tab
 *   button "Create LC"                 → Create LC button (dark/primary)
 */
export class LcNavPage {
  private readonly createLcButton = this.page.locator('button', { hasText: 'Create LC' }).first();

  private wait: WaitHelper;

  constructor(private page: Page) {
    this.wait = new WaitHelper(page);
  }

  async waitForPage(): Promise<void> {
    await this.createLcButton.waitFor({ state: 'visible', timeout: 20000 });
  }

  async clickCreateLC(): Promise<void> {
    await this.createLcButton.click();
    // Wait for the LC creation form to load
    await this.wait.waitForUrlFragment('initiate-letter-of-credit', 30000);
    await this.wait.shortPause(1000);
  }

  async assertOnLcNavPage(): Promise<void> {
    await expect(this.createLcButton).toBeVisible({ timeout: 15000 });
  }
}
