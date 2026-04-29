import { Page, expect } from '@playwright/test';
import { OjHelper } from '../utils/ojHelper';
import { WaitHelper } from '../utils/waitHelper';

/**
 * Linkages / Collateral Tab (Tab 4) — Create Import Letter of Credit
 *
 * In this OBDX 25.1 build, clicking "Click here to add Collateral Linkage"
 * inserts an editable row directly into the table (rather than opening a
 * separate inline form). All row inputs are targeted by accessible name,
 * since the row cells have no stable IDs.
 *
 * Real locators captured from live DOM:
 *   link "Click here to add Collateral Linkage"        → Add collateral row link (aria-label)
 *   combobox "Select Account"                          → Account selector in row
 *   textbox "Contribution Amount for Collateral"       → Contribution amount input in row
 *   textbox "Contribution Percentage"                  → Auto-calculated, read-only-ish
 *   button "Next"                                      → Next tab button
 */
export class LinkagesPage {
  // "Click here to add Collateral Linkage" link.
  // The link's visible text is "Add Account"; its accessible name (aria-label)
  // is "Click here to add Collateral Linkage". Match by accessible name to
  // disambiguate from the second "Add Account" link below for deposits.
  private readonly addCollateralLink = this.page.getByRole('link', { name: 'Click here to add Collateral Linkage' }).first();

  // Account number input (inside the add-row form)
  private readonly accountNumberInput = this.page.locator('input[id*="account-input"]').first();

  // Contribution amount input — lives in the editable goods-table-style row
  // added by clicking "Click here to add Collateral Linkage". Targeted by
  // accessible name because the row cells have no stable IDs in this build
  // (legacy id="amount-check" no longer exists).
  private readonly contributionAmountInput = this.page.getByRole('textbox', { name: 'Contribution Amount for Collateral' }).first();

  // Collateral table
  private readonly collateralTable = this.page.locator('oj-table#CollateralLinkages401204');

  // Next button
  private readonly nextButton = this.page.locator('button', { hasText: 'Next' }).first();

  private oj:   OjHelper;
  private wait: WaitHelper;

  constructor(private page: Page) {
    this.oj   = new OjHelper(page);
    this.wait = new WaitHelper(page);
  }

  async waitForTab(): Promise<void> {
    await this.addCollateralLink.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Click the "Click here to add Collateral Linkage" link */
  async clickAddCollateralLink(): Promise<void> {
    await this.addCollateralLink.scrollIntoViewIfNeeded();
    await this.addCollateralLink.click();
    await this.wait.shortPause(800);
  }

  /** Type the account number — the field auto-suggests 'AT30008010036' for corpmaker2 */
  async fillAccountNumber(accountNumber: string): Promise<void> {
    await this.accountNumberInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.accountNumberInput.scrollIntoViewIfNeeded();
    await this.accountNumberInput.fill(accountNumber);
    await this.wait.shortPause(600);
    // Select first suggestion if a dropdown appears
    try {
      const suggestion = this.page.locator('.oj-listbox-result, li[role="option"]').first();
      await suggestion.waitFor({ state: 'visible', timeout: 3000 });
      await suggestion.click();
    } catch {
      // No suggestion dropdown — value already filled
    }
  }

  /** Fill the contribution amount in the collateral row */
  async fillContributionAmount(amount: string): Promise<void> {
    await this.oj.ojFillLocator(this.contributionAmountInput, amount);
    // Allow the Contribution Percentage column to auto-recompute
    await this.wait.shortPause(400);
  }

  /** Assert collateral row was added to the table */
  async assertCollateralAdded(): Promise<void> {
    await expect(this.collateralTable).toBeVisible({ timeout: 10000 });
  }

  /** Click Next to proceed to Instructions tab */
  async clickNext(): Promise<void> {
    await this.nextButton.scrollIntoViewIfNeeded();
    await this.nextButton.click();
    await this.wait.shortPause(1000);
  }

  async assertTabActive(): Promise<void> {
    await expect(this.addCollateralLink).toBeVisible({ timeout: 10000 });
  }

  /**
   * Add collateral and fill all Linkages details in sequence.
   */
  async fillAllDetails(data: {
    collateralAccountNumber: string;
    collateralContributionAmount: string;
  }): Promise<void> {
    await this.waitForTab();
    await this.clickAddCollateralLink();
    await this.fillAccountNumber(data.collateralAccountNumber);
    await this.fillContributionAmount(data.collateralContributionAmount);
    await this.clickNext();
  }
}
