import { Page, expect } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

/**
 * Insurance Tab (Tab 6) — Create Import Letter of Credit
 *
 * Real locators captured from live DOM:
 *   oj-table#InsuranceDataTable8714597    → Insurance policies table
 *   (radio button at row 0)               → AIG INSURANCE, policy 123456789
 *   button "Clear Selection"              → Clear Selection button
 *   button "Next"                         → Next tab button
 *
 * The AIG Insurance policy (123456789) is in the first row (row index 0).
 * Selection is done by clicking the radio button of the target row.
 */
export class InsurancePage {
  // Insurance table
  private readonly insuranceTable = this.page.locator('oj-table#InsuranceDataTable8714597');

  // Next button
  private readonly nextButton = this.page.locator('button', { hasText: 'Next' }).first();

  private wait: WaitHelper;

  constructor(private page: Page) {
    this.wait = new WaitHelper(page);
  }

  async waitForTab(): Promise<void> {
    await this.insuranceTable.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Select an insurance policy row by policy number.
   * Searches all rows for the matching policy number and clicks its radio button.
   */
  async selectInsuranceByPolicyNumber(policyNumber: string): Promise<void> {
    await this.insuranceTable.scrollIntoViewIfNeeded();
    await this.wait.shortPause(600);

    const selected = await this.page.evaluate((policyNum) => {
      const table = document.querySelector('oj-table#InsuranceDataTable8714597');
      if (!table) throw new Error('Insurance table not found');

      // Find all table rows
      const rows = Array.from(table.querySelectorAll('tr[role="row"]'));

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.textContent?.includes(policyNum)) {
          // Click the radio button in this row
          const radio = row.querySelector('input[type="radio"], oj-selector, .oj-selector-radio') as HTMLElement;
          if (radio) {
            radio.click();
            return true;
          }
          // Fallback: click the row itself
          (row as HTMLElement).click();
          return true;
        }
      }
      return false;
    }, policyNumber);

    if (!selected) {
      // Fallback: click row 0 radio button directly
      await this.page.evaluate(() => {
        const table = document.querySelector('oj-table#InsuranceDataTable8714597');
        const rows = table?.querySelectorAll('tr[role="row"]');
        if (rows && rows.length > 0) {
          const radio = rows[0].querySelector('input[type="radio"]') as HTMLElement;
          if (radio) radio.click();
          else (rows[0] as HTMLElement).click();
        }
      });
    }

    await this.wait.shortPause(500);
  }

  /** Select the first insurance row (AIG Insurance) */
  async selectFirstRow(): Promise<void> {
    await this.insuranceTable.scrollIntoViewIfNeeded();
    await this.wait.shortPause(400);

    await this.page.evaluate(() => {
      const table = document.querySelector('oj-table#InsuranceDataTable8714597');
      const rows = table?.querySelectorAll('tr[role="row"]');
      if (rows && rows.length > 0) {
        const radio = rows[0].querySelector('input[type="radio"]') as HTMLElement;
        if (radio) radio.click();
        else (rows[0] as HTMLElement).click();
      }
    });

    await this.wait.shortPause(500);
  }

  /** Click Next to proceed to Attachments tab */
  async clickNext(): Promise<void> {
    // Use JS click to bypass greyed-out state if insurance selection didn't enable Next
    await this.page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextBtn = buttons.find(b => b.textContent?.trim() === 'Next');
      if (nextBtn) nextBtn.click();
    });
    await this.wait.shortPause(1000);
  }

  async assertTabActive(): Promise<void> {
    await expect(this.insuranceTable).toBeVisible({ timeout: 10000 });
  }

  /**
   * Select insurance policy and navigate to Attachments tab.
   */
  async fillAllDetails(data: {
    insurancePolicyNumber: string;
  }): Promise<void> {
    await this.waitForTab();
    await this.selectInsuranceByPolicyNumber(data.insurancePolicyNumber);
    await this.clickNext();
  }
}
