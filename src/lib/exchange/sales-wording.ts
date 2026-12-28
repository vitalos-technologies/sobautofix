import { createHash } from "node:crypto";
import type { ExchangePublicSettings } from "@/config/exchange";

/**
 * Vehicle sales wording asked for by the owner on 28 Dec 2026 (docs/exchange/DECISIONS.md D24).
 *
 * Staff keep their policy texts in `exchange_settings`. These four take the place of the texts that were published before
 * that date, recognised by their fingerprint. Anything staff save afterwards has another fingerprint, so it always wins.
 */
export type SalesWordingKey = "vehicleSalesTerms" | "reservations" | "warrantyInformation" | "afterSales";

export const salesWording: Record<SalesWordingKey, string> = {
  vehicleSalesTerms: `These terms apply when you buy a vehicle from SOB Auto Exchange, the vehicle sales service of SOB Autofix Limited (company number 16182532), Cumbrae, Station Road, Norton, Doncaster DN6 9HF.
Check the car before you pay
Read the listing, view the car at our workshop, take a test drive and ask us anything you want to know. You are welcome to bring someone to inspect it for you. Do not pay until you are happy with the car.
When the sale is complete
The sale is complete once you have checked the car and we have received full payment. The car then belongs to you.
No refunds or exchanges if you change your mind
We do not give refunds, take cars back or exchange them because you have changed your mind, found another car, or no longer want or need the car.
Faults you knew about
You buy the car with the faults shown on its listing, the faults we told you about, and anything your own check should have shown you. We do not give refunds or pay for repairs for those. Anything we have not checked is marked "Not confirmed".
No warranty, servicing or free repairs
The price is for the car only. Unless its listing says otherwise, it does not include a warranty, servicing, breakdown cover or a courtesy car. If you book work with our workshop later, you pay our normal prices.
Used cars
A used car is not a new car. What you can expect depends on its age, mileage and price. We are not responsible for normal wear and tear, or for damage, misuse, missed servicing, changes or other people's work after you take the car away.
Repair projects
Cars listed as repair projects need work. They are sold with the faults shown on the listing and priced to reflect them.
We sell in person only
You view the car, pay and collect it in person. We do not sell cars online or by phone, and we do not deliver.
Price and payment
The advertised price is the price you pay. We do not add admin or preparation fees. We do not take payment through the website. The car stays with us, and belongs to us, until your full payment has cleared.
Part exchange
We agree the value of your car after we inspect it. You must own it, tell us about any outstanding finance and known faults, and give us the V5C logbook. Once the sale is complete, the part exchange is final too.
If you think there is a fault we did not tell you about
Contact us straight away, stop using the car if it may not be safe, and let us inspect it before anyone works on it. We do not pay for repairs we have not agreed to.
Your legal rights
Nothing in these terms takes away the rights the law gives you when you buy from a business, including under the Consumer Rights Act 2015.
Contact
Call us on 07469 273483 or email info@sobautofix.com.`,
  reservations: `You can reserve a car with a £200 deposit once you have viewed it in person. You can pay by bank transfer or debit card. We do not take deposits through the website.
While it is reserved
We take the car off sale and hold it for you for 3 days. We hold it for longer only if we confirm that in writing.
Your deposit
Your deposit comes off the price when you buy the car.
If you change your mind
If you change your mind, or do not complete the purchase by the end of the hold, we can keep the deposit. It covers the cost of holding the car for you and turning other buyers away.
If we cannot sell you the car
If we cancel, or the car is not as we described it, we refund your deposit in full.
When the reservation ends
If you have not paid in full by the end of the hold, the reservation ends and the car goes back on sale.
Your legal rights
Nothing here takes away the rights the law gives you when you buy from a business.`,
  warrantyInformation: `Our cars are sold without a warranty unless the listing says otherwise. The price is for the car only.
Check the car carefully before you pay. Once you have checked it and paid in full, the sale is complete, and we do not give refunds or exchanges if you change your mind. See our Vehicle sales terms for details.`,
  afterSales: `The sale is complete once you have checked the car and paid in full. It does not include servicing, repairs or breakdown cover. You can book servicing and repairs with SOB Autofix at our normal prices.
If you think the car has a fault we did not tell you about, contact us straight away on 07469 273483 or info@sobautofix.com, before anyone works on it.`,
};

/** SHA-256 of each text that was published before 28 Dec 2026, spaces and line breaks evened out. */
const supersededWording: Record<SalesWordingKey, string> = {
  vehicleSalesTerms: "834c65542e96316d109eb927df8a682f360eca58ff598f7e819821afa3b732fa",
  reservations: "4f31730a52187404f7feeb6152d5253e1d7ac332e6d33950c0b54aeccaf3bc7f",
  warrantyInformation: "45175eff0490aa0d89d5d47eeaa345d4f6cd7132f82e1071c3f7f0dd699caa63",
  afterSales: "94758e326a792b43ae6f871f0a466fa436b2f16ff46eed3dce3c1602d5c3d59a",
};

export function wordingFingerprint(text: string) {
  return createHash("sha256").update(text.replace(/\s+/g, " ").trim()).digest("hex");
}

export function applySalesWording(settings: ExchangePublicSettings, superseded: Record<SalesWordingKey, string> = supersededWording): ExchangePublicSettings {
  const current = (key: SalesWordingKey, stored: string) => (wordingFingerprint(stored) === superseded[key] ? salesWording[key] : stored);
  return {
    ...settings,
    warrantyInformation: current("warrantyInformation", settings.warrantyInformation),
    afterSales: current("afterSales", settings.afterSales),
    policies: {
      ...settings.policies,
      vehicleSalesTerms: current("vehicleSalesTerms", settings.policies.vehicleSalesTerms),
      reservations: current("reservations", settings.policies.reservations),
    },
  };
}
