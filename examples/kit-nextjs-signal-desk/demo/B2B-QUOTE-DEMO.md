# B2B – Submit Quote

## What we are showcasing

One storefront supports two buying journeys. Consumers can check out. Signed-in business buyers can turn their cart into a quote request, carrying the products and quantities they already selected into a review page with product photos, an estimated subtotal, and project details. The business can measure quote requests separately from purchases.

## How it works

A signed-in business buyer adds products and selects **Request a quote** from the cart. The storefront shows the selected items and prefills the company and work email. The buyer can add a room count or project notes before selecting **Submit Quote Request**. The storefront checks the buyer’s role, the form details, and the reviewed cart. When it accepts the request, it empties the cart and displays a simulated confirmation in the buyer’s language. The confirmation explains the next steps in a live workflow. A confirmation email would arrive, then the team would follow up with pricing and availability. When tracking is enabled, the successful simulation sends a quote conversion event to Sitecore analytics with the language and aggregate item counts.

## Presenter checklist

1. Sign in as a business buyer, point out the briefcase badge, and add meeting-room equipment to the cart. Show **Request a quote**. For a buyer with an empty cart, **For business → Start a quote** opens Shop.
2. Review the photos, exact quantities, estimated subtotal, and prefilled company and email. Add a room count or project note and submit. Show the localized confirmation and the empty cart.
3. In **Optimization → Profiles → Engagement → Events**, show `SIGNAL_DESK.DEMO_QUOTE_COMPLETE` for a successful submission. Rehearse both languages and compare with consumer checkout. [Rehearsal steps](SETUP.md#b2b-quote)
