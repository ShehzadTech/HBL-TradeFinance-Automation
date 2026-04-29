import { Page, expect } from '@playwright/test';
import { OjHelper } from '../utils/ojHelper';
import { WaitHelper } from '../utils/waitHelper';

/**
 * LC Details Tab (Tab 1) — Create Import Letter of Credit
 * URL pattern: contains "initiate-letter-of-credit"
 *
 * Real locators captured from live DOM:
 *   oj-select-one#SelectProduct8713118          → Product dropdown
 *   #DateofExpiry3481130 input                  → Date of Expiry
 *   #PlaceofExpiry2710814 input                 → Place of Expiry
 *   oj-radioset#BeneficiaryDetails7386148       → Beneficiary type radioset (Existing/New)
 *   oj-select-one#BeneficiaryName8826275        → Beneficiary Name dropdown
 *   oj-select-one#lc-amount_currency            → Currency dropdown
 *   #lc-amount_field input                      → LC Amount input (inside currency widget)
 *   #CustomerReferenceNumber8344067 input       → Customer Reference Number
 *   oj-radioset#Transferable1086972             → Type of Documentary Credit
 *   oj-radioset#LCType7704147                   → LC Type (Sight/Usance)
 *   oj-radioset#Revolving5328169                → Revolving (Yes/No)
 *   oj-radioset#CreditAvailableWith4862688      → Credit Available With
 *   #availableWithSwiftCode input               → SWIFT Code input
 *   button "Verify" (first)                     → Verify SWIFT button
 *   button "Next"                               → Next tab button
 */
export class LcDetailsPage {
  // Product
  private readonly productDropdown = this.page.locator('oj-select-one#SelectProduct8713118');

  // Amount (used directly for waitFor + scrollIntoView before ojFill)
  private readonly lcAmountInput = this.page.locator('#lc-amount_field input, input[id*="lc-amount"]').first();

  // SWIFT / Credit Available With
  private readonly swiftCodeInput = this.page.locator('#availableWithSwiftCode input');
  private readonly verifyButton   = this.page.locator('button', { hasText: 'Verify' }).first();

  // Next
  private readonly nextButton = this.page.locator('button', { hasText: 'Next' }).first();

  private oj:   OjHelper;
  private wait: WaitHelper;

  constructor(private page: Page) {
    this.oj   = new OjHelper(page);
    this.wait = new WaitHelper(page);
  }

  async waitForTab(): Promise<void> {
    await this.productDropdown.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Select product (e.g., 'ILC-INL') */
  async selectProduct(productText: string): Promise<void> {
    await this.oj.ojSelectWithSearch('oj-select-one#SelectProduct8713118', productText, productText);
    await this.wait.shortPause(600);
  }

  /** Fill date of expiry (MM/DD/YYYY) */
  async fillDateOfExpiry(date: string): Promise<void> {
    await this.wait.shortPause(300);
    await this.oj.ojFillDate('#DateofExpiry3481130 input', date);
    await this.wait.shortPause(300);
  }

  /** Fill place of expiry */
  async fillPlaceOfExpiry(place: string): Promise<void> {
    await this.wait.shortPause(300);
    await this.oj.ojFill('#PlaceofExpiry2710814 input', place);
    await this.wait.shortPause(300);
  }

  /** Select an existing beneficiary by name */
  async selectBeneficiary(name: string): Promise<void> {
    await this.wait.shortPause(300);
    await this.oj.ojSelectWithSearch('oj-select-one#BeneficiaryName8826275', name, name);
    await this.wait.shortPause(600);
  }

  /** Select currency (e.g., 'USD') */
  async selectCurrency(currency: string): Promise<void> {
    await this.oj.ojSelectWithSearch('oj-select-one#lc-amount_currency', currency, currency);
    await this.wait.shortPause(400);
  }

  /** Fill LC Amount */
  async fillLcAmount(amount: string): Promise<void> {
    await this.lcAmountInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.lcAmountInput.scrollIntoViewIfNeeded();
    await this.oj.ojFill('#lc-amount_field input, input[id*="lc-amount"]', amount);
    await this.wait.shortPause(300);
  }

  /** Fill Customer Reference Number */
  async fillCustomerReference(ref: string): Promise<void> {
    await this.oj.ojFill('#CustomerReferenceNumber8344067 input', ref);
  }

  /** Fill SWIFT code for Credit Available With and verify */
  async fillSwiftCodeAndVerify(swiftCode: string): Promise<void> {
    await this.swiftCodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.swiftCodeInput.scrollIntoViewIfNeeded();
    await this.oj.ojFill('#availableWithSwiftCode input', swiftCode);
    await this.wait.shortPause(400);
    await this.verifyButton.click();
    await this.wait.shortPause(1000);
  }

  /** Click Next to proceed to Goods & Shipment tab */
  async clickNext(): Promise<void> {
    await this.nextButton.scrollIntoViewIfNeeded();
    await this.nextButton.click();
    await this.wait.shortPause(1000);
  }

  async assertTabActive(): Promise<void> {
    await expect(this.productDropdown).toBeVisible({ timeout: 10000 });
  }

  /**
   * Fill all LC Details fields in sequence.
   */
  async fillAllDetails(data: {
    product: string;
    dateOfExpiry: string;
    placeOfExpiry: string;
    beneficiaryName: string;
    lcCurrency: string;
    lcAmount: string;
    customerReference: string;
    swiftCode: string;
  }): Promise<void> {
    await this.waitForTab();
    await this.selectProduct(data.product);
    await this.fillDateOfExpiry(data.dateOfExpiry);
    await this.fillPlaceOfExpiry(data.placeOfExpiry);
    await this.selectBeneficiary(data.beneficiaryName);
    await this.selectCurrency(data.lcCurrency);
    await this.fillLcAmount(data.lcAmount);
    await this.fillCustomerReference(data.customerReference);
    await this.fillSwiftCodeAndVerify(data.swiftCode);
    await this.clickNext();
  }
}
