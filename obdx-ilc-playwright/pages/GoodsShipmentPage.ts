import { Page, expect } from '@playwright/test';
import { OjHelper } from '../utils/ojHelper';
import { WaitHelper } from '../utils/waitHelper';

/**
 * Goods & Shipment Tab (Tab 2) — Create Import Letter of Credit
 *
 * Real locators captured from live DOM:
 *   oj-select-one#PartialShipment2681350                → Partial Shipment dropdown
 *   oj-select-one#Transshipment8893098                  → Transshipment dropdown
 *   #PlaceofTaking770471 input                          → Place of Taking (44A)
 *   #PlaceofFinalDestination7797471 input               → Place of Final Destination (44B)
 *   #ShipmentDate8869450 input                          → Latest Date of Shipment (44C/44D)
 *   #PortofLoading7310493 input                         → Port of Loading (44E)
 *   #PortofDischarge4407721 input                       → Port of Discharge (44F)
 *   button "Next"                                       → Next tab button
 *
 * Goods table row (env-stable selectors — numeric ID suffixes are session-scoped):
 *   oj-select-one[data-id*="SelectOne_Goods_Type"]      → Goods Type select
 *   [aria-label="View / Edit"]                          → Opens Description drawer
 *   oj-drawer-popup.right-drawer                        → Right-side drawer container
 *   textarea[aria-label="Description"]                  → Description textarea inside drawer
 *   oj-button.action-button-primary (in drawer)         → Drawer "Ok" button
 *   input[aria-label="Quantity"][placeholder="0"]       → Quantity input
 *   #cost_per_unit\|input                               → Cost per Unit input (stable id)
 *   #gross_amount\|input                                → Gross Amount (read-only, auto-calc)
 */
export class GoodsShipmentPage {
  // Dropdowns
  private readonly partialShipmentDropdown = this.page.locator('oj-select-one#PartialShipment2681350');
  private readonly transshipmentDropdown   = this.page.locator('oj-select-one#Transshipment8893098');

  // Text / date inputs
  private readonly placeOfTakingInput      = this.page.locator('#PlaceofTaking770471 input');
  private readonly finalDestinationInput   = this.page.locator('#PlaceofFinalDestination7797471 input');
  private readonly shipmentDateInput       = this.page.locator('#ShipmentDate8869450 input');
  private readonly portOfLoadingInput      = this.page.locator('#PortofLoading7310493 input');
  private readonly portOfDischargeInput    = this.page.locator('#PortofDischarge4407721 input');

  // Navigation
  private readonly nextButton = this.page.locator('button', { hasText: 'Next' }).first();

  private oj:   OjHelper;
  private wait: WaitHelper;

  constructor(private page: Page) {
    this.oj   = new OjHelper(page);
    this.wait = new WaitHelper(page);
  }

  async waitForTab(): Promise<void> {
    await this.partialShipmentDropdown.waitFor({ state: 'visible', timeout: 20000 });
  }

  /** Select Partial Shipment (e.g., 'Allowed') */
  async selectPartialShipment(value: string): Promise<void> {
    await this.partialShipmentDropdown.scrollIntoViewIfNeeded();
    await this.oj.ojSelectByText('oj-select-one#PartialShipment2681350', value);
    await this.wait.shortPause(400);
  }

  /** Select Transshipment (e.g., 'Allowed') */
  async selectTransshipment(value: string): Promise<void> {
    await this.transshipmentDropdown.scrollIntoViewIfNeeded();
    await this.oj.ojSelectByText('oj-select-one#Transshipment8893098', value);
    await this.wait.shortPause(400);
  }

  /** Fill Place of Taking in Charge (44A) */
  async fillPlaceOfTaking(place: string): Promise<void> {
    await this.placeOfTakingInput.scrollIntoViewIfNeeded();
    await this.oj.ojFill('#PlaceofTaking770471 input', place);
  }

  /** Fill Place of Final Destination (44B) */
  async fillFinalDestination(destination: string): Promise<void> {
    await this.finalDestinationInput.scrollIntoViewIfNeeded();
    await this.oj.ojFill('#PlaceofFinalDestination7797471 input', destination);
  }

  /** Fill Latest Date of Shipment (MM/DD/YYYY) */
  async fillShipmentDate(date: string): Promise<void> {
    await this.shipmentDateInput.scrollIntoViewIfNeeded();
    await this.oj.ojFillDate('#ShipmentDate8869450 input', date);
    await this.wait.shortPause(300);
  }

  /** Fill Port of Loading (44E) */
  async fillPortOfLoading(port: string): Promise<void> {
    await this.portOfLoadingInput.scrollIntoViewIfNeeded();
    await this.oj.ojFill('#PortofLoading7310493 input', port);
  }

  /** Fill Port of Discharge (44F) */
  async fillPortOfDischarge(port: string): Promise<void> {
    await this.portOfDischargeInput.scrollIntoViewIfNeeded();
    await this.oj.ojFill('#PortofDischarge4407721 input', port);
  }

  /**
   * Fill the auto-created goods row in the "Goods and Services" table.
   *
   * Locators chosen per the OBDX 25.1 reference: data-id / aria-label / fixed
   * pipe-suffix IDs are environment-stable; numeric ID suffixes (e.g.
   * GoodsType4990836) are session-scoped and avoided.
   *
   * Flow:
   *   1. Wait for Goods Type oj-select-one to render (KO oj-bind-if guard:
   *      dropdownListLoaded.goods).
   *   2. Pick Goods Type from the dropdown.
   *   3. (Optional) Open the "View / Edit" right-drawer and fill Description,
   *      then click Ok to save and dismiss.
   *   4. Fill Quantity.
   *   5. Fill Cost per Unit.  Gross Amount = qty × cost is auto-computed by
   *      the row's costChangeHandler/quantityChangeHandler — do not set it.
   *
   * If qty × costPerUnit equals the LC amount, the "Goods total amount should
   * equal LC amount" warning won't fire on Next.
   */
  // async fillGoodsRow(data: {
  //   goodsType: string;
  //   quantity: string;
  //   costPerUnit: string;
  //   description?: string;
  // }): Promise<void> {
  //   // 1) Wait for the KO-guarded Goods Type select
  //   const goodsTypeSelect = this.page
  //     .locator('oj-select-one[data-id*="SelectOne_Goods_Type"]')
  //     .first();
  //   await goodsTypeSelect.waitFor({ state: 'visible', timeout: 20000 });
  //   await goodsTypeSelect.scrollIntoViewIfNeeded();

  //   // 2) Open and pick goods type
  //   await goodsTypeSelect.click();
  //   const option = this.page
  //     .locator('.oj-listbox-result-label, li[role="option"]')
  //     .filter({ hasText: data.goodsType })
  //     .first();
  //   await option.waitFor({ state: 'visible', timeout: 10000 });
  //   await option.click();
  //   await this.wait.shortPause(400);

  //   // 3) Optional Description via View / Edit drawer
  //   if (data.description) {
  //     await this.page.locator('[aria-label="View / Edit"]').first().click();
  //     const drawer = this.page.locator('oj-drawer-popup.right-drawer').first();
  //     await drawer.waitFor({ state: 'visible', timeout: 10000 });
  //     const descTextarea = drawer.locator('textarea[aria-label="Description"]').first();
  //     await this.oj.ojFillLocator(descTextarea, data.description);
  //     await drawer.locator('oj-button.action-button-primary').first().click();
  //     await drawer.waitFor({ state: 'hidden', timeout: 8000 });
  //   }

  //   // 4) Quantity — stable via aria-label + the OJ placeholder "0"
  //   const qtyInput = this.page
  //     .locator('input[aria-label="Quantity"][placeholder="0"]')
  //     .first();
  //   await this.oj.ojFillLocator(qtyInput, data.quantity);

  //   // 5) Cost per Unit — fully stable id "cost_per_unit|input"
  //   const costInput = this.page.locator('[id="cost_per_unit|input"]').first();
  //   await this.oj.ojFillLocator(costInput, data.costPerUnit);

  //   // Let gross_amount recompute
  //   await this.wait.shortPause(500);
  // }

  /** Dismiss the "Goods total amount should equal LC amount" warning if it appears */
  async dismissGoodsAmountWarning(): Promise<void> {
    try {
      const okBtn = this.page.locator('button', { hasText: 'OK' }).first();
      await okBtn.waitFor({ state: 'visible', timeout: 4000 });
      await okBtn.click();
    } catch {
      // Warning did not appear
    }
  }

  /** Click Next to proceed to Documents tab */
  async clickNext(): Promise<void> {
    await this.nextButton.scrollIntoViewIfNeeded();
    await this.nextButton.click();
    await this.dismissGoodsAmountWarning();
    await this.wait.shortPause(1000);
  }

  async assertTabActive(): Promise<void> {
    await expect(this.partialShipmentDropdown).toBeVisible({ timeout: 10000 });
  }

  /**
   * Fill all Goods & Shipment fields in sequence.
   */
  async fillAllDetails(data: {
    partialShipment: string;
    transshipment: string;
    placeOfTaking: string;
    finalDestination: string;
    shipmentDate: string;
    portOfLoading: string;
    portOfDischarge: string;
    goodsType: string;
    goodsQuantity: string;
    goodsCostPerUnit: string;
  }): Promise<void> {
    await this.waitForTab();
    await this.selectPartialShipment(data.partialShipment);
    await this.selectTransshipment(data.transshipment);
    await this.fillPlaceOfTaking(data.placeOfTaking);
    await this.fillFinalDestination(data.finalDestination);
    await this.fillShipmentDate(data.shipmentDate);
    await this.fillPortOfLoading(data.portOfLoading);
    await this.fillPortOfDischarge(data.portOfDischarge);
    // await this.fillGoodsRow({
    //   goodsType:   data.goodsType,
    //   quantity:    data.goodsQuantity,
    //   costPerUnit: data.goodsCostPerUnit,
    // });
    await this.clickNext();
  }
}
