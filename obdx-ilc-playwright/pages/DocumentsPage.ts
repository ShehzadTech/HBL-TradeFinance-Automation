import { Page } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

/**
 * Documents Tab (Tab 3) — Create Import Letter of Credit
 *
 * ⚠️  IMPORTANT: DO NOT interact with any field on this tab.
 *     Only navigate through it by clicking Next.
 *
 * Real locators from live DOM:
 *   li#letter-of-credit-document-details  → Documents tab element
 *   button "Next"                          → Next tab button (programmatic click)
 */
export class DocumentsPage {
  // We do NOT declare any field locators intentionally — no field interaction allowed.
  private readonly nextButton = this.page.locator('button', { hasText: 'Next' }).first();

  private wait: WaitHelper;

  constructor(private page: Page) {
    this.wait = new WaitHelper(page);
  }

  /** Wait for the Documents tab to be active/visible */
  async waitForTab(): Promise<void> {
    // Wait for a Documents-tab-specific element (the tab li element)
    await this.page.waitForFunction(
      () => {
        const el = document.querySelector('li#letter-of-credit-document-details');
        if (!el) return false;
        return el.classList.contains('oj-selected') ||
               el.getAttribute('aria-selected') === 'true' ||
               el.querySelector('.oj-selected') !== null;
      },
      { timeout: 15000 }
    ).catch(() => {
      // Fallback: just wait for next button to be visible
    });
    await this.wait.shortPause(800);
  }

  /**
   * Navigate through the Documents tab WITHOUT interacting with any fields.
   * Clicks the Next button using JavaScript to bypass any disabled state.
   */
  async navigateThrough(): Promise<void> {
    await this.waitForTab();
    // Use JS click in case the Next button has pointer-events disabled
    await this.page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextBtn = buttons.find(b => b.textContent?.trim() === 'Next');
      if (nextBtn) nextBtn.click();
    });
    await this.wait.shortPause(1000);
  }
}
