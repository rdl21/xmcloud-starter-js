# Signal & Desk

A bilingual workspace and AV demo storefront with one SitecoreAI site and a shared catalog for consumers and business buyers.

Use the [demo setup guide](demo/SETUP.md) to rebuild the storefront, restore SitecoreAI content, and seed and connect Content Hub DAM in a new environment.

## Run locally

From this directory, run `npm ci` and `npm run dev`. Visit `http://localhost:3000/en` or `http://localhost:3000/es`. The bundled content works without service credentials.

- Select **New York** on the home page to preview the regional promotion.
- Search for **USB-C** to find the Anchor dock. Its setup guide also appears when the Resources content is available from Sitecore. Try **headphones** in English or **auriculares** in Spanish.
- Add Relay Wireless Headphones and the Anchor USB-C Dock to the cart, review the total, and complete the simulation.
- With Auth0 configured, sign in as a consumer or business buyer to change the homepage promotion. The business account can submit a simulated quote.

Cart quantities live in a first-party cookie. Checkout and quote submission show a confirmation without taking payments, creating orders, or storing quote details.

## Demo stock

The [stock seed](demo/stock-seed.json) contains starting quantities for every SKU in the Content Hub catalog seed. Reach Relay from the Shop and complete a demo checkout to see its starting quantity of three decrease. Adding an item to the cart leaves stock available to other shoppers. Checkout checks the complete cart and deducts stock only when every line can be fulfilled. Restart the Node process to restore the starting quantities.

Each rendering process has its own inventory. Vercel instances can show different quantities or reset independently. The current storefront exposes stock for Relay and Anchor. The remaining SKUs are seeded for the planned Content Hub product-page integration.

## Connect Auth0

Create a Regular Web Application in the demo Auth0 tenant and enable English and Spanish in Universal Login. Add `<app origin>/auth/callback` to Allowed Callback URLs and the English and Spanish storefront home URLs to Allowed Logout URLs. Use the [demo account guide](demo/DEMO-ACCOUNTS.md) to create two consumers and two business buyers in the tenant database connection. Disable public sign-ups for the seeded demo.

Create a Post Login Action from [auth0-post-login.cjs](demo/auth0-post-login.cjs). Set `SIGNAL_DESK_CLIENT_ID` to the Regular Web Application's Client ID and `SIGNAL_DESK_CONNECTION` to the demo database connection name in the Action's **Secrets** panel. Deploy and attach the Action to the Login flow. On a fresh sign-in, open **My account** to verify the profile and account type. [Auth0 custom claims](https://auth0.com/docs/secure/tokens/json-web-tokens/create-custom-claims)

Use the Auth0 settings in [.env.remote.example](.env.remote.example). Save the client secret and a randomly generated 32-byte session secret in local environment configuration and the deployment's secret store. Use distinct browser profiles for the accounts when recording the CDP journeys.

## SitecoreAI authoring and serialization

The [structure module](../../authoring/items/signal-desk/SignalDesk.Structure.module.json) contains the reusable Storefront Page, Buying Guide, Resource Category, and Storefront Home templates. The repo's existing `sitecore.json` discovers the module.

From the repo root, validate with `dotnet sitecore ser validate -i SignalDesk.Structure`. After confirming the dedicated demo environment, preview the template push with `dotnet sitecore ser push -n <environment> -i SignalDesk.Structure --what-if`.

The demo tenant has a dedicated `signal-desk` site in the Signal Desk collection. The serialized content includes Home, Shop, Resources, For business, Support, About, Search, Cart, and Product Details. The app reads page titles, summaries, SEO and image fields, article body copy, and the authored homepage hero. Public `/es` URLs request `es-ES` in Sitecore.

In Content Editor, add a **Resource Category** under **Home → Resources**, then add **Buying Guide** items under the category. Set the title, summary, body, image, and SEO fields, add the Spanish version, and publish the relevant items. The storefront discovers these items for the resource listing, article routes, search, and sitemap. An article URL uses the Sitecore category and article slugs, for example `/en/resources/desk-setup/one-cable-workspace`. Use the same slugs for the English and Spanish versions. Keep the Sitecore category item ID as the identifier if you use the category for personalization or analytics.

### Author page SEO

In Content Editor, open the page's **SEO** section and set `SeoTitle`, `SeoDescription`, and `SeoKeywords` in each language version. Use a unique title, a description of what visitors will find, and a short comma-separated list of search phrases that match the page. The storefront uses those values for HTML metadata. Public pages also get social sharing tags and localized canonical and alternate links. Product URLs use the localized catalog title and description, plus the product name and SKU as keywords.

Follow the page approval workflow before publishing. On the published English and Spanish URLs, inspect the HTML for the title, description, keywords, canonical URL, and `hreflang` links. Check that search, cart, checkout, quote, and the signed-in account page return `noindex`. The sitemap only lists public storefront content.

Set a category's **Image** field in each language to show artwork on its Resources card and category page. Use Media Library assets or select a DAM asset after the connector is configured.

The seeded Buying Guides use **DamCover** and **DamCoverAlt** for their cover image. In Page Builder, add PDF links directly in the article’s **Body** rich text. Select the link text and paste the public Content Hub URL. Links ending in `.pdf` display a download icon. For an opaque DAM URL, add `type="application/pdf"` to the anchor in the rich-text HTML editor to display the same icon. The [demo setup guide](demo/SETUP.md#publish-article-covers-and-worksheets) covers creating and verifying public links.

On **About**, edit the title, summary, and team photo on the page item. Select the approved **Signal & Desk Team Outside the Studio** asset through the **Content hub** image picker in both languages. Edit the company story through its three **Article Section** components. The Header and Footer placeholders accept additional components above and below the About content.

On **Support** and **Contact**, add the activated **Contact & Support** Sitecore Form to **Main** for English and **Contact & Support (ES)** for Spanish (Spain). On Support, insert **Signal Desk → Rich Text Block** between the FAQ and the form, then create a datasource. In its **Text** field, choose Heading 2 for **Still need help?** or **¿Necesitas más ayuda?**. Configure the rendering host's public `NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID` before testing the form. Follow the [Contact & Support setup](demo/SETUP.md#contact--support) for styling, analytics, and Sitecore Connect. On **Locations**, the Header and Footer placeholders surround the map and Main accepts components above it.

**Header**, **Main**, and **Footer** accept the standard **Navigation**, **Link List**, **Page Content**, **Promo**, **Rich Text**, **Title**, **Container**, **Column Splitter**, and **Row Splitter** components. Their rendering IDs come from the site's existing Page Content, Navigation, and Page Structure groups. When setting up a fresh environment, restore the updated `SignalDesk.Structure` placeholder rules alongside the storefront component map.

The **Signal Desk** group uses green icons from **Media Library → Project → signal-desk → signal-desk → Storefront → Rendering Icons**. Restore `SignalDesk.Media` along with the structure and demo content modules so Page Builder can resolve the icon references.

On **Request a quote**, the storefront supplies the cart summary and the form under **Project details**. Page Builder previews the layout with sample products and a non-submitting form. Rehearse a simulated submission and its analytics event as a signed-in buyer on the storefront. [B2B quote rehearsal](demo/SETUP.md#b2b-quote)

Set `NEXT_PUBLIC_DEFAULT_SITE_NAME=signal-desk` and use the Live Context ID for `SITECORE_EDGE_CONTEXT_ID`. The [media module](../../authoring/items/signal-desk/SignalDesk.Media.module.json) carries the demo Media Library images. For authorable content, select an approved DAM asset that supplies an HTTPS URL in the Image field.

For local Page Builder, put the environment's Preview Context ID in `SITECORE_PREVIEW_CONTEXT_ID` and configure `SITECORE_EDITING_SECRET` from SitecoreAI Deploy. Run `npm run dev` and select **Local host** with the exact URL printed by Next.js. On **Home**, select **Storefront Hero** to edit its eyebrow, heading, summary, image, and **CtaLink** General Link. Set both the link text and destination in **CtaLink** for the active language. On **Resources**, select **Resources Listing** or select a category card field to edit the underlying category. About uses an **Article Section** for its body. Support has an authorable main placeholder for the future Sitecore form. The Storefront Layout registers Main, Header, and Footer under **Layout → Placeholder Settings → Project → signal-desk**. Use **Preview** to follow links as a visitor.

### Try page approval

Open **Workflow Approval Demo** under **Home → Resources → Desk setup** in Page Builder and use English. The demo page starts in **Draft** and has **Never publish** enabled. Edit its summary, then select **Actions → Submit**, enter a comment, and confirm. The page moves to **Awaiting Approval**. Select **Reject** to return it to Draft, or **Approve** to complete the workflow. For a regular page, publishing is a separate action after approval. [Page Builder workflow actions](https://doc.sitecore.com/sai/en/users/sitecoreai/build-pages/publishing-pages-and-referenced-items/move-an-item-through-the-workflow.html)

Use a page field such as **Summary** for this rehearsal. Shared component datasources are separate content items and need their own workflow assignment when they require approval. See the [tenant workflow setup](../../docs/sitecoreai-operations.md#signal--desk-page-approval).

In Page Builder **Edit** mode, click **Shop** or **Resources** in the header to open that Sitecore item in another editor tab. Repeat in Spanish to check the destination language, and use **Preview** to verify the localized storefront links.

For the DAM picker test, select the hero's Image field and choose an approved Content Hub asset. Content Hub remains the place to edit asset metadata, run approvals, and manage product records.

### Page Builder demo component catalog

For **Search / Buscar**, select **Search Experience** in **Main** and open **Search Configuration**. Select a source and map **Title**, **Description**, **Images**, and **Link** on the **Storefront Search** datasource in each language. Keep the component type set to **Search**. Publish the datasource, then test the results on the public storefront. Follow the [Search Experience setup and rehearsal](demo/SETUP.md#configure-and-verify-search-experience).

Open **Home → My account** in Sitecore. Edit the page title and summary under **Page content**. Use **Main** above the profile details and **Footer** below them to add, move, or remove components. The signed-in storefront reads profile details from Auth0, and Page Builder shows the editable areas and page copy.

**Recommended Products** starts in **Footer**. In its Content tab, select a datasource from **Data → Recommended Products** and paste the **Headless Personalize Friendly ID**. Edit the **Heading** and optional **Subheading** on the canvas or in the Content tab. Pick a **Preview audience** and optionally one or more **Preview use cases** to try different matches in Page Builder. The signed-in storefront uses the experience's response. See the [setup and verification steps](demo/SETUP.md#configure-recommended-products).

Use **Rich Text Block** for an editable heading or a mix of text, lists, and links. In the datasource dialog, select **Data → Rich Text Blocks**, then create a **Rich Text Block** item. Set the heading level in the **Text** field toolbar. For other live edits, use **Call to Action** to demonstrate changing the destination and **Promo Tile** to demonstrate replacing an image and updating copy.

The reusable components below are available in the **Signal Desk** group. Select or create their datasources in **Data → Showcase Components**. The datasource location resolves from the current site, so a second site with the same folder can reuse the rendering definitions and supply its own content. The green icons are serialized in `SignalDesk.Media` with the other Page Builder icons.

| Component | Authoring workflow |
|---|---|
| **Page Section** | Add an optional heading and introduction. Drop existing components into **Section Content**. Use **Accent background** and **Narrow width** when the section needs additional separation. |
| **Content Tabs** | Add **Tab Panel** items to **Tab Items**, name the tabs, and drop content into each panel. The editor displays the panels in order for editing. In Preview, use the tab labels or the arrow, Home, and End keys to switch panels. |
| **Metrics Strip** | Add **Metric** items under **Metric Items** and fill in the value, label, and optional context for each. |
| **Comparison Table** | Name the options, then add **Comparison Row** items with one value for each option. Fill in the third option heading to show the third option column. |
| **Testimonial** | Add a quote with an optional name and context. Combine multiple testimonials inside a Page Section. |
| **Logo Strip** | Add **Logo** items, give each a name for its accessible label, and choose an image and optional link. |
| **Announcement Banner** | Add a title, message, and optional CTA. Enable **Allow dismissal** to let visitors close it for the current page view. |

For a cross-site rehearsal, add Page Section, Content Tabs, and Metrics Strip to **For business** in both languages. Verify the icon picker, empty drop zones, and runtime tabs in Page Builder. Use the same component types with a separate stylesheet and site datasources when assembling a second demo.

Open **Shop**, **Search**, **Cart**, or **Product Details** under Home in Page Builder. Add components above or below the fixed storefront UI. Product Details shows a sample Relay product in the editor. Components on that page are shared across product URLs.

On Home, select **Featured Product** and open **Content**. Select or create a Featured Product content item and set **Product SKU** to a Content Hub value such as `SD-RELAY-01`. The homepage starts with Relay in both languages. The storefront matches the SKU to `ProductNumber` within the Signal & Desk catalog and uses the localized product label to build `/{locale}/shop/{sku}/{display-name-slug}`.

Select **Featured Article** and open **Content** to choose a Buying Guide under Resources. The card follows the selected article's title, image, and URL in the current language.

Add **Tiles Container** to Main or Footer and select a datasource from **Data → Tile Sections**. Edit its heading and optional subheading in **Content**. Its **Tile Items** placeholder accepts Featured Product and Featured Article. Home starts with two sections in each language. **Featured gear** contains Relay and Anchor, and **Good reads** contains four guides. The grid stacks on mobile.

Authors enter the SKU in the current template. A Marketplace custom field can provide a searchable Content Hub product selector and save the SKU and display name on the datasource item. [Page Builder custom fields](https://doc.sitecore.com/mp/en/developers/marketplace/page-builder-custom-fields.html)

Use the commerce placeholders or the main placeholder on Home, Resources, resource categories, articles, or For business to add these components.

| Component | What authors can build |
| --- | --- |
| **Promo Tile** | An image, headline, summary, and call to action for a product or service. |
| **Promo Row** | A side-by-side image, heading, rich-text body, and optional CTA. On the datasource in Content mode, choose **PromoImageSide** (Left or Right) and **PromoTone** (Default, Paper, Olive, or Ink). New promo datasources preselect Right and Default. Default uses the rendering's own background. Use a separate datasource for each personalized offer. |
| **Call to Action** | A compact heading, summary, and optional link. Choose **PromoTone** on the datasource to select the background. An empty Action remains editable and has no public button. |
| **Promo Grid** | A responsive multi-column display. Add Promo Tiles to its nested placeholder. |
| **Promo Carousel** | A swipeable row with navigation buttons. Add Promo Tiles to its nested placeholder. |
| **Article Section** | An article block with a heading, optional image, and rich text for paragraphs, lists, and links. |
| **FAQ** | Add the container to Main or Footer and select its heading datasource from **Data → FAQs**. Its **FAQ Questions** placeholder accepts individual **FAQ Question** components. Select or create each question under **Data → FAQ Questions** and edit its question and rich-text answer in each language. Support starts with three bilingual questions in Main. Place the support form below the FAQ when it is ready. The site footer links to the FAQ in each language. |

In the datasource picker, choose a sample from **Data → Storefront Promos** or **Data → Article Sections**. The examples include desk gear, meeting-room services, a link to Resources, and a USB-C checklist, each with English and Spanish content.

For business has a bilingual Promo Row, a grid with two Promo Tiles, and a Call to Action. One grid tile has an empty Action for checking the editor-only link prompt. To test personalization, use the Promo Row as the component to vary and select a different localized promo datasource for the audience variant. Set **PromoLabel** on the targeted datasource for the localized demo marker. For DAM photography, enter the Content Hub public link alias in **DamCover** and localized alt text in **DamCoverAlt**.

The [demo content module](../../authoring/items/signal-desk/SignalDesk.DemoContent.module.json) captures the collection and its site subtree. Pull the structure and content modules with `dotnet sitecore ser pull -n <environment> -i 'SignalDesk.*'`. Commit the resulting YAML and verify a restore in a clean demo environment.

## Search, personalization, analytics, and AI visibility

- **Sitecore Search.** Configure a locale-aware content widget with the product and guide URLs. Supply its Search REST endpoint, widget ID, and server-side API key. The demo uses local matching if Search is unavailable. The current filters separate products from guides in the results.
- **Personalization.** Define audiences and variants in SitecoreAI. Start with a resource or product browsing journey, then verify which traits and events the sandbox exposes before authoring a condition. [SitecoreAI custom conditions](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/personalize/create-a-custom-condition.html)
- **Analytics and CDP.** Configure the public Edge context and enable demo analytics. When the demo flag is enabled, page views, resource and product events, and demo conversions send automatically outside editor and preview modes. The signed-in identity includes an opaque Auth0-derived identifier and broad profile traits. Birth dates, email addresses, and company names stay in the account profile.
- **Scrunch.** Set the public site origin to generate canonical URLs, language alternates, and a sitemap. Connect the corresponding Scrunch brand to the SitecoreAI tenant when the public hostname is available. A starter prompt is “What equipment do I need for a six-person hybrid meeting room?”
- **Send.** Configure a demo contact list and localized welcome automation in the demo tenant. Add the cart reminder after connecting Send's subscriber identity and cart tracking.

## Photography

The bundled WebP files were made from built-in ImageGen output using these prompts.

- **Workspace** — Photorealistic natural editorial ecommerce hero, 3:2 landscape, premium contemporary workspace and AV catalog. Rich walnut desktop, refined graphite over-ear headphones on a stand in the near foreground, ultrawide monitor with muted olive abstract wallpaper, compact keyboard, dark olive wall, large side window with late afternoon sunshine, gently dramatic shadows, realistic matte materials, restrained art direction for a high-end design retailer. Composition fills the entire image, no lettering, logos, or watermarks.
- **Relay** — Product mockup, one square photorealistic premium ecommerce product photograph of fictional graphite over-ear headphones with a slim padded headband, rounded rectangular ear cups and fine matte texture. Front three-quarter tabletop view, warm gray limestone plinth, light olive-gray seamless studio backdrop, soft side shadows, understated industrial design, no lettering or logo.
- **Anchor** — Photorealistic square ecommerce product photograph of a fictional graphite USB-C desktop dock. One compact horizontal matte charcoal aluminum rectangular dock with softly rounded corners, a few realistic USB-C and USB-A ports along the face, resting on a warm gray limestone plinth. Warm olive-gray seamless studio backdrop and soft directional shadows. Refined industrial design, front three-quarter camera angle, premium workspace catalog art direction. No text, brands, cables, hands or watermarks.
- **Meeting room** — Photorealistic landscape editorial photograph for a premium workspace equipment storefront category card. A small contemporary six-seat hybrid meeting room, warm walnut conference table, matte charcoal chairs, a tabletop conference microphone in the foreground and a wall-mounted display with a compact video bar. Warm daylight through a side window, muted olive wall and understated graphite materials, natural light, straight architectural composition, calm and polished. No people, logos, text, watermarks or lettering. Frame the central table, microphone, and screen so they remain visible in a wide crop.
