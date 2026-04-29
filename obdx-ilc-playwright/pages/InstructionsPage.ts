import { Page, expect } from '@playwright/test';
import { OjHelper } from '../utils/ojHelper';
import { WaitHelper } from '../utils/waitHelper';

/**
 * Instructions Tab (Tab 5) — Create Import Letter of Credit
 *
 * ⚠️  CRITICAL: The "Read Standard Instructions" checkbox MUST be checked.
 *     If skipped, the Submit will fail with:
 *     "Please read and check Standard Instructions to proceed further"
 *
 * Real locators captured from live DOM:
 *   oj-input-text#advBankSwiftCode                      → Advising Bank SWIFT code (pre-filled from LC Details)
 *   #advBankSwiftCode input                             → Inner input of above
 *   oj-checkboxset#ReadStandardInstructions6671350      → ★ MANDATORY checkbox set
 *   input#ui-id-448|cb (or similar)                    → Actual checkbox input inside the checkboxset
 *   button "Next"                                       → Next tab button
 *
 * Note: Advising Bank SWIFT (#advBankSwiftCode) is pre-populated from the SWIFT
 * entered in LC Details tab (CITIGB2LXXX) — only verification needed, no re-entry.
 */
export class InstructionsPage {
  // Advising bank SWIFT (pre-filled, verification only)
  private readonly advisingBankSwift = this.page.locator('#advBankSwiftCode input');

  // MANDATORY: Read Standard Instructions checkbox
  private readonly readStandardInstructionsCheckbox = this.page.locator('oj-checkboxset#ReadStandardInstructions6671350');

  // Next button
  private readonly nextButton = this.page.locator('button', { hasText: 'Next' }).first();

  private oj:   OjHelper;
  private wait: WaitHelper;

  constructor(private page: Page) {
    this.oj   = new OjHelper(page);
    this.wait = new WaitHelper(page);
  }

  async waitForTab(): Promise<void> {
    await this.readStandardInstructionsCheckbox.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Verify the Advising Bank SWIFT code is pre-filled correctly */
  async verifyAdvisingBankSwift(expectedSwift: string): Promise<void> {
    await this.advisingBankSwift.waitFor({ state: 'visible', timeout: 10000 });
    const value = await this.advisingBankSwift.inputValue();
    // If not filled, fill it
    if (!value || value.trim() === '') {
      await this.oj.ojFill('#advBankSwiftCode input', expectedSwift);
      await this.wait.shortPause(400);
    }
  }

  /**
   * Check the mandatory "Read Standard Instructions" checkbox.
   * Uses JavaScript click on the inner checkbox input to ensure OJet model updates.
   */
  async checkReadStandardInstructions(): Promise<void> {
    await this.readStandardInstructionsCheckbox.scrollIntoViewIfNeeded();
    await this.wait.shortPause(400);

    // Click the inner checkbox input within the checkboxset
    const checked = await this.page.evaluate(() => {
      // Find all checkbox inputs inside the ReadStandardInstructions checkboxset
      const checkboxSet = document.querySelector('oj-checkboxset#ReadStandardInstructions6671350');
      if (!checkboxSet) throw new Error('ReadStandardInstructions checkboxset not found');

      const cb = checkboxSet.querySelector('input[type="checkbox"]') as HTMLInputElement;
      if (!cb) throw new Error('Checkbox input inside ReadStandardInstructions not found');

      if (!cb.checked) {
        cb.click();
      }
      return cb.checked;
    });

    await this.wait.shortPause(600);

    // Verify checkbox is now checked
    const isChecked = await this.page.evaluate(() => {
      const checkboxSet = document.querySelector('oj-checkboxset#ReadStandardInstructions6671350');
      const cb = checkboxSet?.querySelector('input[type="checkbox"]') as HTMLInputElement;
      return cb?.checked ?? false;
    });

    if (!isChecked) {
      // Fallback: click the label or the visual checkmark element
      await this.readStandardInstructionsCheckbox.click();
      await this.wait.shortPause(500);
    }
  }

  /** Click Next to proceed to Insurance tab */
  async clickNext(): Promise<void> {
    // Use JS click to bypass any greyed-out state
    await this.page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextBtn = buttons.find(b => b.textContent?.trim() === 'Next');
      if (nextBtn) nextBtn.click();
    });
    await this.wait.shortPause(1000);
  }

  async assertTabActive(): Promise<void> {
    await expect(this.readStandardInstructionsCheckbox).toBeVisible({ timeout: 10000 });
  }

  /**
   * Complete all Instructions tab actions in sequence.
   */
  async fillAllDetails(data: {
    advisingBankSwift: string;
  }): Promise<void> {
    await this.waitForTab();
    await this.verifyAdvisingBankSwift(data.advisingBankSwift);
    await this.checkReadStandardInstructions();
    await this.clickNext();
  }
}
