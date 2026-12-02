# Signal & Desk personalization demo handbook

This is the implementation plan and presenter script. The storefront already has the bilingual Promo Row and CTA, seeded Auth0 accounts, and environment-enabled demo analytics. The rules and delivery integration in this handbook are planned. Treat each scenario as ready only after its live rehearsal passes.

## Spanish-first delivery and English parity

Present the demo in Spanish (Spain). Use English for comparison and parity checks. For campaign, affinity, signed-in targeting, and the setup assistant, use identical eligibility, signal keys, rule priority, and fallback behavior in both languages. Localize copy and destinations. Use the shared `signal-desk` analytics identifier and verify continuity in the same browser when switching languages. Configure and test both language versions wherever Page Builder stores rules or placements separately.

The Spain-market walkthrough is the deliberate exception. Only Spanish Home uses the rearranged layout and the `sd_spain_layout` market variant. A Spanish locale expresses language preference. The market-demo marker simulates qualification.

## Demo scenarios and acceptance criteria

Use the URLs below once the rendering code, CMS content, and applicable rules are live on the demo host. Use separate browser profiles for each scenario so campaign and interest signals carry over only when intended.

| Scenario | Exact starting URL or sequence | Rule and signal | Personalization level | What the customer should see |
| --- | --- | --- | --- | --- |
| 1. Anonymous campaign | [Campaign Home](https://signal-desk-zeta-olive.vercel.app/es?utm_source=demo&utm_medium=referral&utm_campaign=sd_workspace_pilot). Compare with [clean Home](https://signal-desk-zeta-olive.vercel.app/es) in a separate fresh profile. | UTM campaign equals `sd_workspace_pilot`. | **Component only.** Show or hide one Call to Action. | A compact campaign banner immediately below the hero says **“Planifica un espacio de trabajo piloto”** and links to For business. Both visitors keep the regular one-cable promo, featured gear, and guides. The clean visit has no campaign banner. |
| 2. Spanish market walkthrough | [Spanish control](https://signal-desk-zeta-olive.vercel.app/es), switch to [English Home](https://signal-desk-zeta-olive.vercel.app/en), then [Spanish market demo](https://signal-desk-zeta-olive.vercel.app/es?utm_campaign=sd_spain_layout) in a fresh profile. | Spanish Home language version plus an explicit market-demo marker. Configure **UTM campaign = `sd_spain_layout`** on the Spanish page variant. | **Page variant** on Spanish Home, plus a localized layout where needed. | Spanish Home leads with **Lecturas recomendadas** ahead of **Equipo destacado** where the rearranged layout is configured. The matched Spain variant adds or substitutes a visible **“Guías de instalación para España”** promo near the top and offers **“Ver guías en español”**. Compare Spanish control and variant to isolate the rule-driven difference. |
| 3. Anonymous meeting-room interest | Open [clean Home](https://signal-desk-zeta-olive.vercel.app/es). In the same private tab, open [Guía para salas de reuniones híbridas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/hybrid-meeting-rooms) and [Planifica una prueba piloto de equipamiento para salas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot), then [return to Home](https://signal-desk-zeta-olive.vercel.app/es). | **Top Affinity** for `workspace_topic=meeting_rooms`. Use the documented Page view condition as a rehearsal fallback if the tenant cannot run affinities. | **Page variant** that swaps the datasource of the regular Home Promo Row. | **“Planifica tu sala de reuniones híbrida”** replaces **“Prepara un escritorio con un solo cable”**. Its CTA opens the hybrid meeting-room guide. A fresh profile at the same IP sees the default row. |
| 4. Recognized business buyer | In the same browser profile used for the interest demo, open [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business), sign in with a seeded business account, let the identity event complete, then return to For business. Compare with a separate seeded consumer account or a fresh profile. | A verified business account trait, `account_type=business_buyer`, on the matched profile or through a separately verified runtime input. | **Component variant** on the For business Promo Row. Use a page variant on the same page if component personalization is unavailable. | **“¿Todo listo para equipar a tu equipo?”** replaces **“Empieza con una sala piloto”**. A consumer retains the standard offer. The app still enforces permissions for demo quoting. |
| 5. Ayúdame a elegir | Continue in the meeting-room interest browser. Open [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business) and click **Ayúdame a elegir**. Compare with a desk-interest or clean browser. | Run a Sitecore Personalize Interactive Experience on click. Use verified interest and locale to select a localized response. | **API-driven personalization.** Sitecore returns JSON and Next.js renders the dialog. | **Planifica tu primera sala híbrida** opens with three checks and a link to the pilot guide. A desk visitor gets a one-cable checklist. No match or a failed decision opens a generic chooser. Change a checklist item in Sitecore and reopen the dialog to show the update without a deploy. |
| 6. Anonymous exploration level | Start on Recursos in a fresh private session. Browse four tracked pages in that session and return to Recursos. Follow the [local rehearsal](#optional-custom-value-rehearsal). | `signal_desk_exploration_level` returns `new`, `exploring`, or `engaged`. The promo rule matches `engaged`. | **Component variant** on a Recursos Promo Row. | **Guías para preparar tu espacio de trabajo** becomes **Prepara tu espacio con una lista de comprobación**. |
| 7. Abandoned cart follow-up | Add a product, open `http://localhost:3031/es/cart`, and click **Simular carrito abandonado**. Follow the [cart rehearsal](#simulate-the-commerce-event-from-the-cart). | **Custom Event** equals `SIGNAL_DESK.cart_abandoned`. The demo button stands in for the commerce backend's abandonment check. | **Triggered personalization.** Sitecore can apply eligibility rules and send an outbound action. | Show the event in the visitor timeline and the POST in the webhook inspector once the experience is Live. Explain how a marketer can configure email follow-up and change its content without a storefront deploy. Webhook delivery from the button still needs verification. |

For the Spain story, say **“Imagine you’re shopping for a workspace in Spain. I’m using the Spanish experience and a demo link so we can reproduce it here.”** The locale selects language and the marker selects the market demo. A production country-based rule would use an approved geographic signal. A Spanish-language route provides no evidence of physical location.

## Visual marker for personalized demo content

Use the shared `personalized-content-label` style above the heading whenever a targeted experience displays personalized content. The dark olive pill with warm white text is identical on promo rows, tiles, calls to action, and the setup assistant dialog. Use **Contenido personalizado** in Spanish and **Personalized content** in English. Marked promos also have a thin olive leading border. Verify the label on desktop and mobile in both languages and check that it appears only on personalized content.

| Demo | Where to show the marker |
| --- | --- |
| Anonymous campaign | On the campaign Call to Action when the UTM rule displays it. |
| Spanish market | On the Spain-specific promo selected by the market rule. |
| Anonymous affinity | On the meeting-room Promo Row selected by Top Affinity. |
| Signed-in business buyer | On the targeted team rollout Promo Row on Para empresas. |
| Help me choose a setup | Above the heading inside a dialog with a matched personalized response. |
| Anonymous exploration level | On the checklist Promo Row on Recursos when the Custom Value returns `engaged`. |

Use the standard styling for default promos, the generic setup chooser, and the ordinary Spanish and English layouts. For each rehearsal, verify that visitors see the marker on the matched content and that the control experience has its standard styling. In a targeted Promo Row, Promo Tile, or Call to Action datasource, fill **PromoLabel** with the localized marker. Leave it blank on the default datasource.

When adding another component type for a personalization demo, give its datasource the same optional localized **PromoLabel** field and render it with the shared badge. Editors can then mark the targeted instance in Page Builder. Use a separate datasource for the personalized variant so the label follows the content when Sitecore selects it.

## Implementation order

**Verified on localhost:3031.** The Spanish guides produced two tagged page views in one anonymous session. Sitecore Profiles showed `workspace_topic=meeting_rooms` with 2 views and a score of 1.00. This confirms tracking and affinity scoring. Rule matching and personalized rendering still need their own rehearsal.

**Next in order.** Configure and verify **Anonymous campaign** first. Then continue with **Spanish market walkthrough**, **Anonymous meeting-room interest**, **Recognized business buyer**, and **Anonymous exploration level**. The **Ayúdame a elegir** dialog already worked against the published headless experience in a local browser. Its aggregate goal report and the **Abandoned cart follow-up** delivery from the cart button still need verification.

### 1. Confirm delivery and analytics in the demo environment

- [ ] **Together in SitecoreAI.** Open **Channels → Signal & Desk → Dashboard → Settings → Site hosts**, choose the demo host, then inspect **Analytics and personalization**. Confirm identifiers for English and Spanish. For this demo, use the same identifier if we want both languages included in the same tracking scope. Record the assignment. [Manage analytics and personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/build-digital-experiences/create-and-manage-sites/manage-personalization-and-analytics-for-sites.html)
- [ ] **Together in Page Builder.** Select a Promo Row and look for **Add personalization rules to component**. Check **Personalize → Create variant** in each language and **Optimization → Affinities** and **Identity rules**. Record which features are available. MCP returned the condition templates, but the earlier Home page-variant lookup returned 404. Treat that as unverified configuration. [Component personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/component-personalization.html)
- [x] **Code.** The storefront runs the Content SDK `PersonalizeProxy` for Home, Para empresas, and Recursos when demo analytics is enabled. The proxy resolves the CMS path and language, preserves Auth0's response, and uses Sitecore's selected variants to load the layout. Local smoke tests verified the default pages and Auth0 profile route. A published decision table still needs an end-to-end rehearsal. [Content SDK 2.x runtime and troubleshooting](https://doc.sitecore.com/sai/en/developers/content-sdk/20/troubleshooting-personalization-and-tracking-events.html)
- [ ] **Code and rehearsal.** Confirm the live server and browser Edge contexts, demo analytics flag, and automatic event delivery. In a normal storefront session, confirm that the first campaign page view carries the expected campaign context and that the page identifier aligns with the CMS page used by Page view and affinity rules. Test authoring previews separately. Page Builder canvas behavior alone doesn’t prove live visitor delivery. If the first request precedes browser identity or campaign initialization, measure the behavior and document the verified live sequence.
- [ ] **Ready when.** Both localized default experiences render, Auth0 works, a tracked visit appears in the available profile/event view, and a published test rule can change a live component or selected layout on the demo host.

### 2. Build the anonymous UTM component rule

Spanish Home has **Call to Action** instance `0f54a6e6-28da-4d3b-91cb-8f1779f928fe` between the hero and the one-cable Promo Row. It uses **Home Campaign Pilot Workspace**. The current live Spanish page shows the banner on both the clean and campaign URLs. The campaign decision rule and English placement are pending.

- [ ] **SitecoreAI Editor.** On Spanish Home first, then English Home, place a compact **Call to Action** directly below the hero and before the one-cable row. Create a campaign datasource for it with title **Planifica un espacio de trabajo piloto**, summary **Empieza con un puesto o una sala. Comprueba la compatibilidad del equipo antes de ampliar la configuración.**, and an internal Action link to **Para empresas** with link text **Ver equipamiento para equipos**. Select the target using the Action field's Browse button. Use the equivalent title, summary, and link in English. Set `PromoTone` to `paper` and use the shared olive demo marker. This gives the campaign banner a lighter background above the olive one-cable row.
- [ ] **Component decision table.** Select the campaign CTA in Page Builder and choose **Add personalization rules to component**. Add **UTM value** for campaign equal to `sd_workspace_pilot` and configure the matching CTA variant with the campaign content. Use **Hide component** for the empty and nonmatching campaign cases. Give the original CTA an empty datasource so the SDK fallback also renders no banner. Keep the campaign datasource on the matching variant and rehearse matching, blank, and different campaigns before starting personalization. Use a fresh browser profile for each test. [Decision table rules](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/decision-tables/decision-table-rules.html) · [Decision table outputs](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/decision-tables/decision-table-outputs.html)
- [ ] **Fallback.** If live decision tables are unavailable, demonstrate component show/hide in the Sitecore test UI if available, or use a UTM page variant that changes only this placement and label it as a page variant. A storefront query-string demo is a separate option only if we explicitly want to illustrate app-driven targeting.
- [ ] **Ready when.** Capture the matched rule and a live browser comparison showing the campaign row only for the matching visit.

### 3. Build the Spanish layout and Spain page variant

- [ ] **SitecoreAI Editor.** Open Spanish Home with **Shared layout off**. Use **Layers** to move the Good reads / Lecturas recomendadas tile group ahead of the Featured gear / Equipo destacado group in the Spanish layout. Keep child tiles with their parent. Confirm English retains its original order. This is a language-specific layout and can be demonstrated with the plain Spanish URL. Confirm the exact localized section labels on the canvas before rehearsal. [Move and reorder components](https://doc.sitecore.com/sai/en/users/sitecoreai/build-pages/adding-components-to-a-page/swap-move-and-reorder-components-in-a-page.html)
- [ ] **SitecoreAI Personalize.** Create Spanish Home page variant **Spain workspace guides**, audience **Spain market demo**, with UTM campaign matching `sd_spain_layout`. Create a Spanish datasource with heading **Guías de instalación para España**, body **“Consulta las guías y listas de comprobación en español para preparar tu escritorio o sala de reuniones.”**, and CTA **Ver guías en español** to Recursos. Use the variant’s supported add or visibility controls if available. Otherwise assign the Spain datasource to the near-top Promo Row or replace that component with a CTA, and hide an optional lower promo to demonstrate multiple page-level changes. Assign a separate datasource to avoid changing the default while inline editing. [Create a page variant](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize/create-a-page-variant.html) · [Edit a page variant](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize/edit-a-page-variant.html)
- [ ] **Verify the distinction.** Test whether the tenant allows moving or adding components inside this personalization variant itself. If it does, move the guide group above featured gear and add the Spain promo in the targeted variant. If it only supports datasource swaps, hide, and replacement, use the localized layout for order and the page variant for content or visibility. State which operation produced each live difference.
- [ ] **Ready when.** Show English versus Spanish layout, then plain Spanish versus the Spain-targeted variant using separate fresh sessions.

### 4. Build anonymous interest targeting

- [ ] **SitecoreAI Optimization → Affinities.** Assign affinity name `workspace_topic` and value `meeting_rooms` to the two named meeting-room guides. Optionally assign `workspace_topic=desk_setup` to the one-cable guide for a control. In Spanish Home Personalize first, then English Home, create **Meeting-room interest** with **Top Affinity** matching the name and value above. Swap only the regular one-cable row to datasource **Home Interest – Meeting Rooms**, Spanish title **Planifica tu sala de reuniones híbrida** and CTA **Leer la guía para salas híbridas**, with the equivalent English copy and link. [Set up affinities](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/affinities/set-up-affinities-for-a-site.html) · [Target with Top Affinity](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/affinities/personalize-a-page-using-affinities.html)
- [ ] **Verify bilingual affinities.** Verify that both language versions of the tagged guides contribute to the same affinity value and that the Home variant matches both.
- [ ] **Rehearse.** Open clean Home in a fresh private session and navigate to both guides in the same tab. Allow their page views and near-real-time affinity updates to arrive, then go back to Home. Inspect the visitor profile or decision result if it stays on default. Check the language, tracking scope, CMS page mapping, and event delivery before changing the rule. For fallback, target a successful **Page view** of the hybrid meeting-room guide during the current visit and call it page-view-based targeting.
- [ ] **Ready when.** A clean anonymous profile and a trained anonymous profile in the same network see different Home promos. Absence of a UTM continues to permit default behavior until the interest rule matches.
- [ ] **Reusable custom condition.** After Top Affinity works, create **Meeting-room interest above threshold** in **Optimization → Targeting conditions → Custom**. Start with a test threshold of `0.60` for `workspace_topic=meeting_rooms`. A missing score should evaluate to false. Test against the trained and clean profiles before publishing. Use the same condition in either language. Keep the campaign rule on the built-in **UTM value** condition. [Custom conditions](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/personalize/create-a-custom-condition.html) · [Affinity and custom conditions](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/affinities/personalize-a-page-using-affinities.html)

#### Optional Custom Value rehearsal

In **Optimization → Custom values**, open **Signal Desk Nivel de Exploracion**. The original friendly ID was `signal_desk_exploration_level`. Confirm it in Sitecore if you need to reference the value by ID. Replace the starter script with the code below. In the right-hand **Overview** pane, set **Return type** to **String** and enter the description **Clasifica la exploración de la sesión según las páginas vistas.** The script reads visitor context directly and needs no parameters.

```javascript
(function () {
  const views = profile?.traits?.session?.stats?.eventTypeCount?.pageView ?? 0;
  if (views >= 4) return 'engaged';
  if (views >= 2) return 'exploring';
  return 'new';
})()
```

1. **Test the calculation.** Click **Save → Test → Load profile**. Use the profile or client ID of tracked visitors. In **Context**, check `traits.session.stats.eventTypeCount.pageView`. Click **Run test** and check **Response** for `new` at zero or one, `exploring` at two or three, and `engaged` at four or more. Sofia's saved test context had `traits.session: {}` and two closed sessions with four views apiece. That context returns `new` because the rule reads the current session count. To exercise `engaged`, keep the test visitor's browser session active, verify the count in **Context**, and reload the profile before running the test. Publish once the expected results are verified. [Test and publish a Custom Value](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/decision-tables/decision-table-inputs/manage-custom-values.html)
2. **Use the value in Page Builder.** Add one **Promo Row** above the guide listing on **Recursos**. Use **Guías para preparar tu espacio de trabajo** for the default. Add the published Custom Value as a decision table input. Set the rule to match `engaged` and switch the row to **Prepara tu espacio con una lista de comprobación**, with **Ver la lista de comprobación** linking to the meeting-room pilot guide. Give the checklist variant the [shared demo marker](#visual-marker-for-personalized-demo-content). The default covers `new`, `exploring`, and unmatched results. Reuse the same logic on English Resources with localized copy and a localized guide link. [Decision table inputs](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/decision-tables/decision-table-inputs.html)
3. **Rehearse locally.** Once the component rule is active and storefront decision delivery is verified, open the following URLs in order in one fresh private tab. Stay signed out and use clean URLs. The first visit to Recursos should show the default. Confirm the four preceding page views are recorded in the same session before revisiting Recursos. Reset with a fresh private session for the control. [Test component personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/test-the-component-personalization.html)

```text
http://localhost:3030/es/resources
http://localhost:3030/es/resources/meeting-rooms/hybrid-meeting-rooms
http://localhost:3030/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot
http://localhost:3030/es/support
http://localhost:3030/es/resources
```

**Presenter line.** “Al principio mostramos una introducción a las guías. Después de cuatro páginas vistas en la misma sesión, ofrecemos una lista de comprobación para ayudar al visitante a dar el siguiente paso.”

**Ready when.** The Custom Value test returns the expected category, the Page Builder test matches the rule for an engaged profile, and the anonymous storefront comparison shows the two Promo Row versions. Use the Custom Value test and the component rule test for an authoring walkthrough while storefront delivery is still being verified.

### 5. Link sign-in and personalize For business

- [ ] **SitecoreAI → Optimization → Profile schema → extensions.** Add optional String fields `account_type`, `workspace`, and `age_band`. Save each and select **Publish Schema**. Use `consumer` or `business_buyer` for account type and `home_office`, `hybrid`, `office`, or `multi_site` for workspace. For `age_band`, enter the description **Age range in completed years, recalculated on each Auth0 profile sync** and example `30-39`. Publishing makes the fields available for audience conditions. The profile import fills them in. [Extend the profile data model](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/profiles/extend-the-profile-data-model.html)
- [ ] **Code.** On sign-in in a tracking-enabled demo environment, send an `IDENTITY` event using the same browser tracking context as the anonymous page views. Keep `SignalDeskAuth0` as provider and the stable opaque account ID as identifier. Add approved demo trait `account_type` mapped to `business_buyer` or `consumer`, and use `workspace` only where it serves a rule. Keep account details in Auth0 and enforce quote access in the storefront. Send identity when login or relevant traits change, using a scoped deduplication key. Test sign-out and account switching. Use separate browser profiles for different accounts during the demo.
- [ ] **Together in SitecoreAI.** Verify the provider in **Optimization → Identity rules**. An organization admin or owner should check for an existing exact match. If a new rule is needed, follow Sitecore’s Support case and reindex instructions. Find the recognized profile and confirm that the earlier guide activity and the new identity are associated as expected. [Identity resolution](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/identity-resolution/identity-resolution.html) · [Manage identity rules](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/identity-resolution/manage-identity-rules.html)
- [ ] **Seed and refresh profiles.** Use the [Auth0 profile import setup](SETUP.md#import-the-auth0-demo-profiles) to preview the four profiles and submit the first batch. Check that a test sign-in uses the same `SignalDeskAuth0` identifier as its import record. The script derives `age_band` from completed years each time it runs. Sitecore stores the band from the latest successful import. A recurring job can rerun the same upsert with a fresh Auth0 token and check the batch results. The exact birthday stays in Auth0.
- [ ] **Optional audience demo.** In **Optimization → Audiences**, create **Franja de edad 40–49** using the profile attribute `age_band` equals `40-49`. Compare Sofia with Maya, who are both consumers in the seed data. Sofia should qualify and Maya should serve as the control based on the seeded dates as of December 2026. The rule uses the same band in Spanish and English. [Extend the profile data model](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/profiles/extend-the-profile-data-model.html)
- [ ] **Verify matching.** Use one identity rule for the demo, named **Signal Desk Auth0**, with identifier provider `SignalDeskAuth0`. Confirm an existing test account gets `UPDATED`, retains its existing browser history, and exposes the imported fields for targeting. A valid unmatched imported account can be `CREATED` and matched on later sign-in. Show that normal page events use the browser context and that the identity event provides the account link. If the offer must appear on the first server response after login, verify a supported live decision input separately.
- [ ] **SitecoreAI rule.** On For business Promo Row, add **Recognized business buyer** with the verified `account_type=business_buyer` input and assign **For Business – Team Rollout**. Use **¿Todo listo para equipar a tu equipo?** in Spanish and **Ready to plan your team rollout?** in English. Link to the pilot guide or the verified in-page quote entry if available. Keep the default **Start with one pilot room** for consumers and anonymous visitors. For the live sequence, wait for the browser identity event after sign-in and revisit the page so the server evaluates the recognized profile.
- [ ] **Ready when.** Verify both control and business sessions, inspect the profile, and show the selected content and the simulated quote path. If the environment only supports app-owned targeting for this trait, present that honestly and keep the Sitecore identity and profile inspection as its own proof.

### 6. Build the on-demand setup assistant

- [ ] **SitecoreAI.** In **Optimization → Tests & personalizations → Headless**, create a headless personalization named **Signal Desk Setup Assistant**. Copy its generated Friendly ID. In **API response → Configure**, paste [setup-assistant-response.js](setup-assistant-response.js) and save. Its JavaScript reads the scores for `workspace_topic` and returns the localized checklist and link when either `meeting_rooms` or `desk_setup` ranks first. An empty response leaves visitors with the generic chooser. [Configure a headless response](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/headless-personalization-and-abn-testing/configure-the-api-response-of-a-headless-experience.html)
- [ ] **Preview and publish.** Use **Preview API** with the meeting-room profile and request params `{"locale":"es"}`. Repeat with `en` and a clean profile. Verify the desk branch with a visitor who has trained on the one-cable guide after assigning it `workspace_topic=desk_setup`. Publish and copy the Headless personalization's **Friendly ID** into `NEXT_PUBLIC_SITECORE_PERSONALIZE_SETUP_ASSISTANT_FRIENDLY_ID` in the demo's local environment and in Vercel. The storefront uses the existing public Edge context and analytics flag. Start the local server again after setting the variable and verify before deploying. [Run a headless experience](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/headless-personalization-and-abn-testing/run-a-headless-experience.html)

```json
{
  "schemaVersion": 1,
  "action": "open_setup_assistant",
  "variantKey": "meeting_room_interest",
  "locale": "en",
  "content": {
    "title": "Plan your first hybrid room",
    "intro": "Start with one room and test it before repeating the setup.",
    "checklist": [
      "Confirm the room layout and number of seats.",
      "Check the host computer’s audio and video connections.",
      "Run a test call with someone joining remotely."
    ],
    "primaryCta": {
      "label": "Open the meeting-room pilot guide",
      "href": "/en/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot"
    }
  }
}
```

- [x] **Next.js.** The storefront sends page views as visitors browse. When they click **Ayúdame a elegir** on Para empresas or **Help me choose** on For business, the storefront calls the Headless REST endpoint with the Events SDK's browser ID and the current locale. Reusing the browser ID keeps the decision and goal event in the same session, including after sign-in. React validates the response and renders the returned title, intro, checklist, and localized article link. The same contract can support a page-load trigger.
- [ ] **Fallback and measurement.** Open a generic Desk or Meeting room chooser if tracking is disabled, there is no match, a timeout, or an invalid response. Track dialog opens with `SIGNAL_DESK.setup_assistant_open` and guide CTA clicks with `SIGNAL_DESK.setup_assistant_guide_click`. Both events carry the variant key. In the experience, set the Custom goal to **Increase → Per session**, match **Equals** against the exact guide-click event name, and use **20%** as a demo target. Test close, keyboard interaction, and both languages.
- [ ] **Ready when.** Demonstrate the meeting-room response, desk or clean-browser control, and fallback. Edit a checklist item in Sitecore, reopen the dialog, and show the updated copy without an app redeployment.

## Abandoned-cart email

The storefront sends standard Sitecore commerce events from the cart server actions when demo analytics is enabled. Adding a product or changing its quantity sends `ADD` with the SKU as the stable cart-line ID and the current quantity. Removing a product clears the tracked cart and sends the remaining lines. Successful simulated checkout sends the purchased lines, `CONFIRM`, and `CHECKOUT` with the order reference. The events use the same browser ID as the page views. [Sitecore cart abandonment](https://doc.sitecore.com/personalize/en/developers/api/stream-api/direct-http-requests-reference/cart-abandonment.html)

The XMCRuben **Triggered** screen offers **Form** and **Custom Event**. The separate Sitecore Personalize experience builder documents a built-in **Abandoned Cart** trigger that evaluates the tracked cart when the session closes. Confirm access to that builder for Sitecore-only detection. For the XMCRuben screen, use **Custom Event → Equals → `SIGNAL_DESK.cart_abandoned`** once a commerce backend can emit it. The emitter needs a cart record that survives browser closure and a delayed check that confirms the cart still has items and checkout has not succeeded. The storefront currently stores its cart in a browser cookie, so this emitter is pending. [Built-in triggers](https://doc.sitecore.com/personalize/en/users/sitecore-personalize/introduction-to-experiences/introduction-to-triggered-experiences-in-sitecore-personalize/create-a-trigger-for-a-triggered-experience.html) · [SitecoreAI trigger options](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/triggered-personalization/select-a-trigger-for-the-personalization.html)

Configure an email provider and sender in Sitecore. Use an identified demo profile with an inbox you control. For a Spanish rehearsal, use subject **Tu cesta de Signal & Desk sigue aquí**, body **Todavía tienes productos en tu cesta. Si quieres continuar, vuelve a Signal & Desk.**, and CTA **Volver a la cesta** pointing to the Spanish storefront cart. Add a product, end activity, and wait for the Sitecore session to close. Verify one reminder. Repeat in fresh sessions after removing the last item and after completing checkout, and verify neither session sends a reminder. [Configure the email action](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/triggered-personalization/configure-an-email-action-for-a-triggered-personalization.html)

### Rehearse the webhook in Draft

In **Triggered action → Call an API**, name the action **Signal & Desk demo webhook**. Choose **POST**, paste a temporary HTTPS URL from a request inspector, and select **No authentication** for that temporary endpoint. Use a static synthetic body:

```json
{
  "event": "SIGNAL_DESK.cart_abandoned",
  "cartId": "demo-cart-001",
  "locale": "es",
  "itemCount": 1,
  "demo": true
}
```

Use **Test request** and confirm that the inspector receives the POST and body. Keep the experience in Draft. The test exercises outbound delivery. The custom trigger can run automatically in Live once the commerce backend emits the matching event after the delayed cart check. Use synthetic values in the request inspector. [Test a Sitecore custom action](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/triggered-personalization/configure-a-custom-action-for-a-triggered-personalization.html)

### Simulate the commerce event from the cart

Set `ENABLE_DEMO_CART_ABANDONMENT=true` alongside `NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS=true` on the demo storefront. Add a product and open **Carrito → Simular carrito abandonado**. The button sends `SIGNAL_DESK.cart_abandoned` with the cart reference, language, item count, and `demo=true`. The cart stays available for checkout.

To rehearse the full event-to-webhook flow, publish the Custom Event experience with the temporary test webhook configured. Verify the incoming custom event in **Optimization → Profiles → Engagement → Events** and the POST in the webhook inspector. A storefront success message means Sitecore accepted the event. Check the webhook separately for action delivery.

## What links anonymous and logged-in activity

The SDK assigns a **browser/client identifier** and retains it in first-party browser storage when enabled. Anonymous activity can build an interest history under that identifier. On sign-in, the identity event is associated with that browser context and includes the stable Auth0-derived account identifier. With the provider rule active, Sitecore can associate or merge the existing anonymous activity with the recognized profile. Verify the result in the actual tenant. The IP address can contribute to location targeting. It does not establish account identity or connect two people’s activity. Two profiles sharing one IP can have different affinities. Clearing site data or opening a fresh browser profile gives you a new anonymous context. On a second device, sign-in with the same approved identifier gives Sitecore a basis for recognizing the same account. [Browser ID](https://doc.sitecore.com/cdp/en/developers/api/browser-id.html) · [SitecoreAI identity rules](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/identity-resolution/identity-rules.html)

Marketer MCP can inspect conditions and help create page variants or assign content. The storefront sends page views and identity through the Events SDK. A profile-backfill job would send data through CDP APIs. A CDP batch segment can help later with analysis or activation, but its nightly processing makes it a poor fit for this live rehearsal. [Marketer MCP personalization tools](https://doc.sitecore.com/sai/en/users/sitecoreai/sitecore-marketer-mcp-server/marketer-mcp-tool-reference-and-other-information.html#personalization) · [CDP batch segmentation](https://doc.sitecore.com/cdp/en/users/sitecore-cdp/introduction-to-batch-segmentation.html)

## Measurement and evidence

- [ ] Capture for each rehearsal the URL, active language, scenario, control result, matched rule or variant, observed CTA destination, and evidence location. Keep test client/profile identifiers internal.
- [ ] Verify actual event receipt and a downstream guide view or simulated quote completion. If the report lacks exposure or CTA data, add a deduplicated exposure/click event using stable scenario, variant, component, and destination keys. Validate supported event attribution before using it in the customer walkthrough.
- [ ] Keep this as a demonstration of working targeting and measurement. If we later run an A/B test with real traffic, define eligibility, exposure, conversion, and the reporting window before interpreting results.

## Copy into OneNote

**Signal & Desk demo order**

1. **Anonymous campaign.** Compare [normal Home](https://signal-desk-zeta-olive.vercel.app/es) with [campaign Home](https://signal-desk-zeta-olive.vercel.app/es?utm_source=demo&utm_medium=referral&utm_campaign=sd_workspace_pilot) in clean browser profiles. Point to **Planifica un espacio de trabajo piloto** directly below the hero. Say “Esta promoción aparece solo para las visitas de esta campaña.”
2. **Spanish market.** Start on [Spanish Home](https://signal-desk-zeta-olive.vercel.app/es), switch to [English Home](https://signal-desk-zeta-olive.vercel.app/en), then open the [Spain demo](https://signal-desk-zeta-olive.vercel.app/es?utm_campaign=sd_spain_layout). Show the guide group’s position and **Guías de instalación para España**. Say “Uso la versión en español y un enlace de demostración para simular la experiencia del mercado español.” Point out which change is localized and which is rule-driven.
3. **Interest.** Start signed out on [Home](https://signal-desk-zeta-olive.vercel.app/es) in a fresh private window. In the **same browser**, visit [Guía para salas de reuniones híbridas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/hybrid-meeting-rooms) and [Meeting-room pilot](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot). Return to Home and show **Planifica tu sala de reuniones híbrida**. A separate fresh profile is the control.
4. **Sign-in.** Continue in the interest browser, sign in as the seeded business buyer, wait for the identity event, then return to [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business). Show **¿Todo listo para equipar a tu equipo?**, the recognized profile, and the simulated quote. Keep credentials out of the notes and screen share.
5. **On-demand setup assistant.** In the meeting-room interest browser, open [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business) and click **Ayúdame a elegir**. Show the three checks and the guide button. Edit a checklist item in Sitecore, then reopen the dialog and show the updated copy without redeploying.
6. **Anonymous exploration level.** In a fresh session, browse four tracked pages and return to Recursos. Show how the custom value selects the checklist promo. Follow the [local rehearsal](#optional-custom-value-rehearsal).
7. **Abandoned cart follow-up.** Add a product, open `http://localhost:3031/es/cart`, and click **Simular carrito abandonado**. With the trigger Live, show the event in Profiles and the POST in the temporary webhook inbox. Say “El botón simula el aviso del sistema de comercio. Sitecore recibe el evento y ejecuta la acción que configure el equipo de marketing.” Explain how the same trigger could send a personalized reminder when the email provider is connected.

**English parity check**

Repeat each shared scenario in English. For affinity and sign-in, switch languages in the same browser and confirm the same rule still matches. For UTM, use a fresh profile and the [same campaign on English Home](https://signal-desk-zeta-olive.vercel.app/en?utm_source=demo&utm_medium=referral&utm_campaign=sd_workspace_pilot). Check English copy and destinations. The Spain-only layout and market variant are the intentional exception.

**If someone asks how it works**

- “The browser ID connects activity in that browser. Sign-in sends an opaque account ID, and Sitecore’s identity rule links recognized activity. Two browsers at the same IP can see different offers.”
- “The Events SDK sends the visit and identity signals. Marketer MCP helps us author or inspect the experience. Sitecore Personalize evaluates the rule.”
- “Auth0 owns the account. This demo sends selected marketing signals when the visitor signs in on the tracking-enabled demo. If we need additional CRM or profile data later, we can sync an approved subset through CDP APIs.”
- “An affinity is observed interest. An audience is who qualifies under a rule. A CDP batch segment is a saved query that refreshes on a schedule.”
- “Before the call I’ll verify which scenarios passed. If a feature is available only in preview, I’ll call that out while showing it.”
