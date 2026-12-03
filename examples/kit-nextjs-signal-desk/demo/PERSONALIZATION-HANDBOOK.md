# Signal & Desk personalization demo handbook

This is the implementation plan and presenter script. The storefront already has the bilingual Promo Row and CTA, seeded Auth0 accounts, and environment-enabled demo analytics. The rules and delivery integration in this handbook are planned. Treat each scenario as ready only after its live rehearsal passes.

## Spanish-first delivery and English parity

Present the demo in Spanish (Spain). Use English for comparison and parity checks. For campaign, affinity, signed-in targeting, and the setup assistant, use identical eligibility, signal keys, rule priority, and fallback behavior in both languages. Localize copy and destinations. Use the shared `signal-desk` analytics identifier and verify continuity in the same browser when switching languages. Configure and test both language versions wherever Page Builder stores rules or placements separately.

The Spanish market scenario runs on Recursos. The Spanish route selects the language, and `sd_spain_layout` simulates market eligibility.

## Demo scenarios and acceptance criteria

Use the URLs below once the rendering code, CMS content, and applicable rules are live on the demo host. Use separate browser profiles for each scenario so campaign and interest signals carry over only when intended.

| Scenario | Exact starting URL or sequence | Rule and signal | Personalization level | What the customer should see |
| --- | --- | --- | --- | --- |
| 1. Anonymous campaign | [Campaign Home](https://signal-desk-zeta-olive.vercel.app/es?utm_source=demo&utm_medium=referral&utm_campaign=sd_workspace_pilot). Compare with [clean Home](https://signal-desk-zeta-olive.vercel.app/es) in a fresh browser profile. | UTM campaign equals `sd_workspace_pilot`. | **Component only.** Show or hide one Call to Action. | **Planifica un espacio de trabajo piloto** appears below the Home hero and links to Para empresas. |
| 2. Spanish market | Compare [English Resources](https://signal-desk-zeta-olive.vercel.app/en/resources), [plain Recursos](https://signal-desk-zeta-olive.vercel.app/es/resources), and [Spain demo](https://signal-desk-zeta-olive.vercel.app/es/resources?utm_campaign=sd_spain_layout) in a fresh profile. | UTM campaign equals `sd_spain_layout` on the Spanish Resources page variant. | **Page variant** on Recursos. | The targeted visit shows **Guías de instalación para España**, the **Contenido personalizado** badge, and a link to a Spanish setup guide. The standard Resources Listing is available in each visit. |
| 3. Anonymous affinity | Open [Soporte](https://signal-desk-zeta-olive.vercel.app/es/support) signed out in a fresh private session. In the same tab, visit [Guía para salas de reuniones híbridas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/hybrid-meeting-rooms) and [Planifica una prueba piloto de equipamiento para salas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot). Return to Soporte. | **Top Affinity** matches when `meeting_rooms` ranks first within `workspace_topic`. | **Page variant** on Soporte. | Above the FAQs, **Planifica tu primera sala híbrida** replaces **Encuentra ayuda para tu equipo**. Point out **Contenido personalizado** and the CTA to the pilot guide. A separate clean session sees the general support CTA. |
| 4. Signed-in business buyer | In the same browser profile used for the interest demo, open [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business), sign in with a seeded business account, let the identity event complete, then return to For business. Compare with a separate seeded consumer account or a fresh profile. | A verified business account trait, `account_type=business_buyer`, on the matched profile or through a separately verified runtime input. | **Component variant** on the For business Promo Row. Use a page variant on the same page if component personalization is unavailable. | **“¿Todo listo para equipar a tu equipo?”** replaces **“Empieza con una sala piloto”**. A consumer retains the standard offer. The app still enforces permissions for demo quoting. |
| 5. Help me choose a setup | Continue in the meeting-room interest browser. Open [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business) and click **Ayúdame a elegir**. Compare with a desk-interest or clean browser. | Run a Sitecore Personalize Interactive Experience on click. Use verified interest and locale to select a localized response. | **API-driven personalization.** Sitecore returns JSON and Next.js renders the dialog. | **Planifica tu primera sala híbrida** opens with three checks and a link to the pilot guide. A desk visitor gets a one-cable checklist. No match or a failed decision opens a generic chooser. Change a checklist item in Sitecore and reopen the dialog to show the update without a deploy. |
| 6. Anonymous exploration level | Start on Recursos in a fresh private session. Browse four tracked pages in that session and return to Recursos. Follow the [local rehearsal](#optional-custom-value-rehearsal). | `signal_desk_exploration_level` returns `new`, `exploring`, or `engaged`. The promo rule matches `engaged`. | **Component swap** on Recursos. | The image-led Promo Row **Guías para preparar tu espacio de trabajo** becomes a compact Call to Action **Prepara tu espacio con una lista de comprobación** with the **Contenido personalizado** badge and a link to the pilot guide. |
| 7. Abandoned cart follow-up | Add a product, open `http://localhost:3031/es/cart`, and click **Simular carrito abandonado**. Follow the [cart rehearsal](#simulate-the-commerce-event-from-the-cart). | **Custom Event** equals `SIGNAL_DESK.cart_abandoned`. The demo button stands in for the commerce backend's abandonment check. | **Triggered personalization.** Sitecore can apply eligibility rules and send an outbound action. | Show the event in the visitor timeline and the POST in the webhook inspector once the experience is Live. Explain how a marketer can configure email follow-up and change its content without a storefront deploy. The presenter verified webhook delivery from the cart button. |

For the Spain story, say **“Imagine you’re shopping for a workspace in Spain. I’m using the Spanish experience and a demo link so we can reproduce it here.”** The locale selects language and the marker selects the market demo. A production country-based rule would use an approved geographic signal. A Spanish-language route provides no evidence of physical location.

## Visual marker for personalized demo content

Use the shared `personalized-content-label` style above the heading whenever a targeted experience displays personalized content. The dark olive pill with warm white text is identical on promo rows, tiles, calls to action, and the setup assistant dialog. Use **Contenido personalizado** in Spanish and **Personalized content** in English. Marked promos also have a thin olive leading border. Verify the label on desktop and mobile in both languages and check that it appears only on personalized content.

| Demo | Where to show the marker |
| --- | --- |
| Anonymous campaign | On the campaign Call to Action when the UTM rule displays it. |
| Spanish market | On the Spain-specific promo selected by the market rule. |
| Anonymous affinity | On the meeting-room support CTA selected by Top Affinity. |
| Signed-in business buyer | On the targeted team rollout Promo Row on Para empresas. |
| Help me choose a setup | Above the heading inside a dialog with a matched personalized response. |
| Anonymous exploration level | On the checklist Call to Action on Recursos when the Custom Value returns `engaged`. |

Use the standard styling for default promos, the generic setup chooser, and the ordinary Spanish and English layouts. For each rehearsal, verify that visitors see the marker on the matched content and that the control experience has its standard styling. In a targeted Promo Row, Promo Tile, or Call to Action datasource, fill **PromoLabel** with the localized marker. Leave it blank on the default datasource.

When adding another component type for a personalization demo, give its datasource the same optional localized **PromoLabel** field and render it with the shared badge. Editors can then mark the targeted instance in Page Builder. Use a separate datasource for the personalized variant so the label follows the content when Sitecore selects it.

## Implementation order

**Verified on localhost:3031.** The Spanish guides produced two tagged page views in one anonymous session. Sitecore Profiles showed `workspace_topic=meeting_rooms` with 2 views and a score of 1.00. This confirms tracking and affinity scoring. Rule matching and personalized rendering still need their own rehearsal.

**Rehearsal status.** The presenter confirmed #1 Anonymous campaign, #2 Spanish market, #5 Help me choose a setup, and #7 Abandoned cart follow-up. The #5 aggregate goal report still needs verification. #3 Anonymous affinity, #4 Signed-in business buyer, and #6 Anonymous exploration level are pending storefront rehearsal.

### 1. Confirm delivery and analytics in the demo environment

- [ ] **Together in SitecoreAI.** Open **Channels → Signal & Desk → Dashboard → Settings → Site hosts**, choose the demo host, then inspect **Analytics and personalization**. Confirm identifiers for English and Spanish. For this demo, use the same identifier if we want both languages included in the same tracking scope. Record the assignment. [Manage analytics and personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/build-digital-experiences/create-and-manage-sites/manage-personalization-and-analytics-for-sites.html)
- [ ] **Together in Page Builder.** Select a Promo Row and look for **Add personalization rules to component**. Check **Personalize → Create variant** in each language and **Optimization → Affinities** and **Identity rules**. Record which features are available. MCP returned the condition templates, but the earlier Home page-variant lookup returned 404. Treat that as unverified configuration. [Component personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/component-personalization.html)
- [x] **Code.** The storefront runs the Content SDK `PersonalizeProxy` for Home, Para empresas, and Recursos when demo analytics is enabled. The proxy resolves the CMS path and language, preserves Auth0's response, and uses Sitecore's selected variants to load the layout. Local smoke tests verified the default pages and Auth0 profile route. A published decision table still needs an end-to-end rehearsal. [Content SDK 2.x runtime and troubleshooting](https://doc.sitecore.com/sai/en/developers/content-sdk/20/troubleshooting-personalization-and-tracking-events.html)
- [ ] **Code and rehearsal.** Confirm the live server and browser Edge contexts, demo analytics flag, and automatic event delivery. In a normal storefront session, confirm that the first campaign page view carries the expected campaign context and that the page identifier aligns with the CMS page used by Page view and affinity rules. Test authoring previews separately. Page Builder canvas behavior alone doesn’t prove live visitor delivery. If the first request precedes browser identity or campaign initialization, measure the behavior and document the verified live sequence.
- [ ] **Ready when.** Both localized default experiences render, Auth0 works, a tracked visit appears in the available profile/event view, and a published test rule can change a live component or selected layout on the demo host.

### Configure #1 Anonymous campaign on Home

The #1 component decision table passed on Spanish Home. Keep the existing placement. For English parity, use the same ordered UTM rules on English Home and verify in a fresh browser profile. Under **Profile data → UTM Campaign**, use **Is equal to** `sd_workspace_pilot` to show the CTA, then **Is null** and **Is not null** to hide it.

### Configure #2 Spanish market on Recursos

- [x] **Draft promo.** The Spanish Resources Call to Action above Resources Listing now contains **Guías de instalación para España**, the **Contenido personalizado** badge, and **Ver la guía de salas híbridas**. Keep Resources unpublished until the default Spain promo is hidden and the targeted variant has been previewed.
- [ ] **SitecoreAI Editor.** Open Recursos in Spanish (Spain) with Shared layout off. Use the regular Resources Listing as the baseline.
- [ ] **SitecoreAI Personalize.** Create the Spanish Recursos page variant **Spain workspace guides**, with UTM campaign equal to `sd_spain_layout`. Add or configure the compact **Guías de instalación para España** promo with the **Contenido personalizado** badge and a link directly to a Spanish guide. Keep the existing listing accessible. [Create a page variant](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize/create-a-page-variant.html) · [Edit a page variant](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize/edit-a-page-variant.html)
- [ ] **Rehearse.** Compare English Resources, Spanish Recursos, and targeted Spanish Recursos. Verify that the Spain promo appears only on the targeted visit. The #6 exploration Promo Row is a separate component demo on the same page.

### Configure #3 Anonymous affinity

- [ ] **Author the default CTA.** In Spanish Soporte, add a **Call to Action** between the support intro and FAQs. Use **Encuentra ayuda para tu equipo**, summary **Consulta las guías de compatibilidad, conexiones y configuración para tu escritorio o sala de reuniones.**, and link **Ver guías de configuración** to Recursos (`/es/resources`). Leave **PromoLabel** blank on the general content item.
- [ ] **Create the page variant.** On Soporte, use the top-level **Personalize** tab and create **Soporte – interés en salas de reuniones**. Choose **Top Affinity**, set **Affinity name** to `workspace_topic` and **Affinity value** to `meeting_rooms`. The two meeting-room guides already have these tags in the demo environment. [Target with Top Affinity](https://doc.sitecore.com/sai/en/users/sitecoreai/audience-and-insights/affinities/personalize-a-page-using-affinities.html)
- [ ] **Assign a dedicated content item.** Select the call to action inside the variant and assign its own content item. Use **Planifica tu primera sala híbrida**, summary **Antes de equipar todas tus salas, prueba la cámara, el micrófono y la pantalla en una sola. La guía te ayuda a preparar la prueba y comprobar que todos puedan participar.**, and CTA **Abrir la guía de la sala piloto** to the pilot guide. Set **PromoLabel** to **Contenido personalizado**. Preview the variant and confirm the support intro and FAQs are present. [Edit a page variant](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/personalize/edit-a-page-variant.html)
- [ ] **Rehearse and verify both languages.** After deploying the storefront with Support personalization enabled and publishing the Sitecore variant, start at [Soporte on Vercel](https://signal-desk-zeta-olive.vercel.app/es/support) signed out in a fresh private session. Visit both guides in the same tab, check that the visitor profile records `workspace_topic=meeting_rooms`, then return to Soporte. A separate clean session should show the general CTA. Repeat on [English Support](https://signal-desk-zeta-olive.vercel.app/en/support) with the same rule and localized content.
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
2. **Use the value in Page Builder.** Add one image-led **Promo Row** below the guide listing on **Recursos**. Use **Guías para preparar tu espacio de trabajo** for the default. Add **Signal Desk Nivel de Exploracion** as the Custom Value input and set the rule to match `engaged`. Save the table, select the `engaged` row, and choose **Swap component → Call to Action**. Give the CTA its own datasource with the title **Prepara tu espacio con una lista de comprobación** and the link **Ver la lista de comprobación** to the meeting-room pilot guide. Give the checklist variant the [shared demo marker](#visual-marker-for-personalized-demo-content). The default covers `new`, `exploring`, and unmatched results. Reuse the same logic on English Resources with localized copy and a localized guide link. [Decision table inputs](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/decision-tables/decision-table-inputs.html)
3. **Rehearse locally.** Once the component rule is active and storefront decision delivery is verified, open the following URLs in order in one fresh private tab. Stay signed out and use clean URLs. The first visit to Recursos should show the default. Confirm the four preceding page views are recorded in the same session before revisiting Recursos. Reset with a fresh private session for the control. [Test component personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/component-personalization/test-the-component-personalization.html)

```text
http://localhost:3030/es/resources
http://localhost:3030/es/resources/meeting-rooms/hybrid-meeting-rooms
http://localhost:3030/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot
http://localhost:3030/es/support
http://localhost:3030/es/resources
```

**Presenter line.** “Al principio mostramos una introducción a las guías. Después de cuatro páginas vistas en la misma sesión, ofrecemos una lista de comprobación para ayudar al visitante a dar el siguiente paso.”

**Ready when.** The Custom Value test returns the expected category, the Page Builder test matches the rule for an engaged profile, and the anonymous storefront comparison shows the image-led Promo Row on the first visit and the compact checklist CTA in the same slot after four tracked views. Use the Custom Value test and the component rule test for an authoring walkthrough while storefront delivery is still being verified.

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

Set `ENABLE_DEMO_CART_ABANDONMENT=true` alongside `NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS=true` on the demo storefront. Add a product and open **Carrito → Simular carrito abandonado**. The button sends `SIGNAL_DESK.cart_abandoned` with a new demo cart number, language, item count, and `demo=true`. After Sitecore accepts the event, the storefront clears the cart and shows the demo cart number. A failed send keeps the items available for retry.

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

1. **Anonymous campaign.** Compare [normal Home](https://signal-desk-zeta-olive.vercel.app/es) with [campaign Home](https://signal-desk-zeta-olive.vercel.app/es?utm_source=demo&utm_medium=referral&utm_campaign=sd_workspace_pilot) in fresh browser profiles. Point to **Planifica un espacio de trabajo piloto** below the hero.
2. **Spanish market.** Open [English Resources](https://signal-desk-zeta-olive.vercel.app/en/resources), [plain Recursos](https://signal-desk-zeta-olive.vercel.app/es/resources), and then the [Spain demo](https://signal-desk-zeta-olive.vercel.app/es/resources?utm_campaign=sd_spain_layout) in a fresh browser profile. Show **Guías de instalación para España** and explain that the link simulates market eligibility.
3. **Anonymous affinity.** Start signed out on [Soporte](https://signal-desk-zeta-olive.vercel.app/es/support) in a fresh private window. In the **same tab**, visit [Guía para salas de reuniones híbridas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/hybrid-meeting-rooms) and [Planifica una prueba piloto de equipamiento para salas](https://signal-desk-zeta-olive.vercel.app/es/resources/meeting-rooms/plan-a-meeting-room-equipment-pilot). Return to Soporte and show **Planifica tu primera sala híbrida** above the FAQs. A separate clean session shows **Encuentra ayuda para tu equipo**.
4. **Sign-in.** Continue in the interest browser, sign in as the seeded business buyer, wait for the identity event, then return to [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business). Show **¿Todo listo para equipar a tu equipo?**, the recognized profile, and the simulated quote. Keep credentials out of the notes and screen share.
5. **On-demand setup assistant.** In the meeting-room interest browser, open [Para empresas](https://signal-desk-zeta-olive.vercel.app/es/business) and click **Ayúdame a elegir**. Show the three checks and the guide button. Edit a checklist item in Sitecore, then reopen the dialog and show the updated copy without redeploying.
6. **Anonymous exploration level.** In a fresh private session, show the original image-led Promo Row on Recursos. Browse until four page views are recorded in the same session, then return to Recursos. Point out that the custom value triggered a swap to the compact checklist CTA in the same slot. Follow the [local rehearsal](#optional-custom-value-rehearsal).
7. **Abandoned cart follow-up.** Add a product, open `http://localhost:3031/es/cart`, and click **Simular carrito abandonado**. With the trigger Live, show the event in Profiles and the POST in the temporary webhook inbox. Say “El botón simula el aviso del sistema de comercio. Sitecore recibe el evento y ejecuta la acción que configure el equipo de marketing.” Explain how the same trigger could send a personalized reminder when the email provider is connected.

**English parity check**

Repeat each shared scenario in English. For affinity and sign-in, switch languages in the same browser and confirm the same rule still matches. For UTM, use a fresh profile and the [same campaign on English Home](https://signal-desk-zeta-olive.vercel.app/en?utm_source=demo&utm_medium=referral&utm_campaign=sd_workspace_pilot). Check English copy and destinations. The Spain-only Recursos page variant is the intentional exception.

**If someone asks how it works**

- “The browser ID connects activity in that browser. Sign-in sends an opaque account ID, and Sitecore’s identity rule links recognized activity. Two browsers at the same IP can see different offers.”
- “The Events SDK sends the visit and identity signals. Marketer MCP helps us author or inspect the experience. Sitecore Personalize evaluates the rule.”
- “Auth0 owns the account. This demo sends selected marketing signals when the visitor signs in on the tracking-enabled demo. If we need additional CRM or profile data later, we can sync an approved subset through CDP APIs.”
- “An affinity is observed interest. An audience is who qualifies under a rule. A CDP batch segment is a saved query that refreshes on a schedule.”
- “Before the call I’ll verify which scenarios passed. If a feature is available only in preview, I’ll call that out while showing it.”
