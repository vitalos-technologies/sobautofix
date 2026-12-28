-- Vehicle sales wording (owner, 28 Dec 2026; docs/exchange/DECISIONS.md D24): a sale is complete once the buyer has checked the
-- car and paid; no refund for a change of mind, deposits included; no warranty or after-sales work in the price.
-- Replaces wording that is already published. A database without it (local, tests) stays as it is.
-- Staff can still edit every text at Admin > Selling > Settings.

update public.exchange_settings
set value = jsonb_set(value, '{policies,vehicleSalesTerms}', to_jsonb($copy$These terms apply when you buy a vehicle from SOB Auto Exchange, the vehicle sales service of SOB Autofix Limited (company number 16182532), Cumbrae, Station Road, Norton, Doncaster DN6 9HF.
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
Call us on 07469 273483 or email info@sobautofix.com.$copy$::text))
where id and coalesce(value #>> '{policies,vehicleSalesTerms}', '') <> '';

update public.exchange_settings
set value = jsonb_set(value, '{policies,reservations}', to_jsonb($copy$You can reserve a car with a £200 deposit once you have viewed it in person. You can pay by bank transfer or debit card. We do not take deposits through the website.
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
Nothing here takes away the rights the law gives you when you buy from a business.$copy$::text))
where id and coalesce(value #>> '{policies,reservations}', '') <> '';

update public.exchange_settings
set value = jsonb_set(value, '{warrantyInformation}', to_jsonb($copy$Our cars are sold without a warranty unless the listing says otherwise. The price is for the car only.
Check the car carefully before you pay. Once you have checked it and paid in full, the sale is complete, and we do not give refunds or exchanges if you change your mind. See our Vehicle sales terms for details.$copy$::text))
where id and coalesce(value ->> 'warrantyInformation', '') <> '';

update public.exchange_settings
set value = jsonb_set(value, '{afterSales}', to_jsonb($copy$The sale is complete once you have checked the car and paid in full. It does not include servicing, repairs or breakdown cover. You can book servicing and repairs with SOB Autofix at our normal prices.
If you think the car has a fault we did not tell you about, contact us straight away on 07469 273483 or info@sobautofix.com, before anyone works on it.$copy$::text))
where id and coalesce(value ->> 'afterSales', '') <> '';
