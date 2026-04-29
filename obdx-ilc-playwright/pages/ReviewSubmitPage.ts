import { Page, expect } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

/**
 * Attachments Tab → Review Page → Confirmation Page
 *
 * Flow:
 *  1. Attachments tab: tick "I accept Terms and Conditions", then click "Submit"
 *     (no files need to be attached). Submit is silently rejected if the T&C
 *     checkbox is not ticked — the form stays on Attachments and the URL
 *     never changes to review-letter-of-credit.
 *  2. Review page (URL: review-letter-of-credit): Verify fields, click final "Submit"
 *  3. Confirmation page (URL: confirm-screen): Assert success message + status
 *
 * Real locators from live DOM:
 *   checkbox "I accept Terms and Conditions"     → Mandatory T&C tick on Attachments tab
 *   button "Submit"                              → Submit button (Attachments + Review pages)
 *   URL: review-letter-of-credit                 → Review page URL fragment
 *   URL: confirm-screen%3Bmodule%3Dapi           → Confirmation page URL fragment
 *   text "Transaction submitted for approval."   → Confirmation message
 *   text "Pending for Approval"                  → Status text
 *   DIV.oj-text-field-readonly-div               → Read-only field containers
 */
export class ReviewSubmitPage {
  private readonly submitButton = this.page.locator('button', { hasText: 'Submit' }).first();
  private readonly termsCheckbox = this.page.getByRole('checkbox', { name: 'I accept Terms and Conditions' });

  // Confirmation page selectors
  private readonly confirmationMessage = this.page.locator('text=Transaction submitted for approval.');
  private readonly pendingStatus       = this.page.locator('text=Pending for Approval').first();
  private readonly readOnlyFields      = this.page.locator('DIV.oj-text-field-readonly-div');

  private wait: WaitHelper;

  constructor(private page: Page) {
    this.wait = new WaitHelper(page);
  }

  /**
   * Tick the mandatory "I accept Terms and Conditions" checkbox on Attachments.
   * Uses a JS click on the underlying input — OJet's checkboxset doesn't always
   * commit its bound state on a plain Playwright .check(), so we trigger
   * cb.click() through evaluate() (same pattern as InstructionsPage's
   * Read Standard Instructions checkbox).
   */
  async acceptTermsAndConditions(): Promise<void> {
    await this.termsCheckbox.waitFor({ state: 'attached', timeout: 15000 });
    await this.termsCheckbox.scrollIntoViewIfNeeded();
    await this.termsCheckbox.evaluate((el) => {
      const cb = el as HTMLInputElement;
      if (!cb.checked) cb.click();
    });
    await this.wait.shortPause(400);
  }

  /** Click Submit on the Attachments tab to navigate to the Review page */
  async clickSubmitOnAttachments(): Promise<void> {
    // Mandatory: T&C must be ticked before Submit will navigate
    await this.acceptTermsAndConditions();

    await this.submitButton.waitFor({ state: 'visible', timeout: 20000 });
    await this.submitButton.scrollIntoViewIfNeeded();
    await this.submitButton.click();
    // Wait for review page to load
    await this.wait.waitForUrlFragment('review-letter-of-credit', 30000);
    await this.wait.shortPause(1500);
  }

  /** Click the final Submit on the Review page to confirm the transaction */
  async clickSubmitOnReview(): Promise<void> {
    await this.submitButton.waitFor({ state: 'visible', timeout: 20000 });
    await this.submitButton.scrollIntoViewIfNeeded();
    await this.submitButton.click();
    // Wait for confirmation page
    await this.wait.waitForUrlFragment('confirm-screen', 30000);
    await this.wait.shortPause(1500);
  }

  /** Assert the transaction was submitted successfully */
  async assertConfirmation(
    expectedMessage: string = 'Transaction submitted for approval.',
    expectedStatus: string  = 'Pending for Approval'
  ): Promise<void> {
    // Assert confirmation message
    await expect(
      this.page.locator(`text=${expectedMessage}`).first()
    ).toBeVisible({ timeout: 20000 });

    // Assert status
    await expect(
      this.page.locator(`text=${expectedStatus}`).first()
    ).toBeVisible({ timeout: 10000 });
  }

  /** Extract the reference number from the confirmation page */
  async getReferenceNumber(): Promise<string> {
    // Reference number is one of the read-only fields — usually the last one or labeled "Reference Number"
    const count = await this.readOnlyFields.count();
    for (let i = 0; i < count; i++) {
      const text = await this.readOnlyFields.nth(i).innerText();
      // Reference numbers are typically alphanumeric, 12+ chars
      if (/^[A-Z0-9]{10,}$/.test(text.trim())) {
        return text.trim();
      }
    }
    return 'REFERENCE_NOT_FOUND';
  }

  async assertOnReviewPage(): Promise<void> {
    await this.page.waitForFunction(
      () => window.location.href.includes('review-letter-of-credit'),
      { timeout: 20000 }
    );
  }

  async assertOnConfirmationPage(): Promise<void> {
    await this.page.waitForFunction(
      () => window.location.href.includes('confirm-screen'),
      { timeout: 20000 }
    );
  }
}
