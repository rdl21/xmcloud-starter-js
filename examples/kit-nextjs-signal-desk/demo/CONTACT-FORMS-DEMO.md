# Contact and Support demo with Sitecore Forms and Sitecore Connect

Show how authors use SitecoreAI to present the same contact experience in English and Spanish and style it to match Signal & Desk. A submission creates a ticket through Sitecore Connect, notifies a team through a mail connector, and records engagement in SitecoreAI.

## What to show

1. Open **Support** and scroll below the FAQ, or open **Contact**. Switch the storefront from English to Spanish and show the translated labels, topic options, and submit button. Both pages reuse the form for the selected language.
2. Open **Design → Forms → Styles** and show the reusable **Signal & Desk (Code)** style. Adjust the submit button or field border in the Sitecore CSS editor, reapply the style to the two forms, and show the result in the storefront. An author can make the change without a storefront deployment. [Apply a style](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/styling-forms/apply-a-style.html)
3. Choose **Product support** and show the optional **Product** dropdown appearing. Switch to **General inquiry** to show it disappear. Return to **Product support**, select **Relay Wireless Headphones**, and submit to show the localized confirmation. Open the **Logic** tab to show how an author configures that rule. Rehearse both topics to show routing. [Add logic to a form](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/designing-forms/add-logic-to-a-form.html)
4. Open the Sitecore Connect job. Show the form payload, the mapped HTTP POST to the demo ticket system, and the returned ticket ID. Open the notification in the configured demo inbox and point out the same ticket ID. [Forms webhooks](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/edit-form-settings/work-with-webhooks.html) · [Sitecore Connect](https://doc.sitecore.com/connect/en/users/sitecore-connect/introduction-to-sitecore-connect.html)
5. Open **Optimization → Analytics → Forms** and select the English or Spanish form. Show views, interactions, submissions, and submission rate for that form. [Forms dashboard](https://doc.sitecore.com/sai/en/users/sitecoreai/get-performance-insights/forms-performance-dashboard.html)

## What happens behind the scenes

- The form submission sends its fields to the authenticated recipe webhook. The recipe maps those values to a ticket request and uses the selected topic to route the notification. The email connector includes the ticket ID returned by the HTTP action.
- SitecoreAI Forms emits native engagement events for the analytics dashboard. The submission webhook starts the recipe and carries the form values. The analytics dashboard counts the engagement.
- Show the actual ticket and delivered email alongside the job history so the audience can see the handoff between systems.

## Rehearsal status

Use one Connect webhook and one visual style for the English and Spanish forms. Attach and test the recipe webhook, activate the forms, then preview the placements in Page Builder. Check the HTTP action, email, and form analytics before presenting. [Implementation steps](SETUP.md#contact--support)
