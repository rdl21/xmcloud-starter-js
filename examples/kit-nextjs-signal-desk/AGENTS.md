<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Recording new conventions

When a task establishes a repeatable convention for this storefront, update this file in the same change. Record when the convention applies, which helper or workflow to reuse, and how to verify it. Put hands-on authoring steps in the [storefront README](README.md), tenant operations in the [SitecoreAI runbook](../../docs/sitecoreai-operations.md), and conventions shared by multiple starters in the [repository guidance](../../Agents.md). Link to the relevant guidance so the rule has a single source.

## Demo imagery

For new Signal & Desk demo imagery, keep a reference copy and its marketing metadata under [demo/asset-copies](demo/asset-copies/README.md). Use Content Hub DAM or the SitecoreAI Media Library for assets selected by authors. Reuse the documented DAM importer for photo batches and verify the asset IDs and metadata after import.

Use a warm-neutral thumbnail on the assigned Sitecore page design for each Page Builder template card. Keep the PNG under [page-template-icons](demo/asset-copies/page-template-icons), serialize the Media Library item and design mapping, and verify the card in **Select a page template**.

Use the [product public link batch](demo/SETUP.md#create-public-product-previews) for approved catalog master images. Publish the existing Preview rendition and confirm it works without authentication before verifying Shop.

Keep article photos and worksheets in the DAM seed manifest and reference copies. Use the [article public link batch](demo/SETUP.md#publish-article-covers-and-worksheets) for stable paths across sandboxes. Verify each PDF is publicly accessible and has selectable text in both languages.

## Rebuilding the demo

Use [demo/SETUP.md](demo/SETUP.md) as the entry point for a new environment. Update it when adding a demo integration or changing the restore sequence. Record the seed data or script, tenant-specific configuration, and a verification step. For DAM imagery, seed English and Spanish descriptions and alt text, retain the localized titles in the manifest, and reuse the controlled tag vocabulary. Verify one image in both locales and check its linked tags before running a full seed against a new sandbox.

Use the [Sitecore Connect handoff](demo/SITECORE-CONNECT-HANDOFF.md) to resume the Support and abandoned-cart recipes or the scheduled Auth0 profile refresh. Check which recipe steps passed before starting a new test.

Export every custom Agentic Studio agent and workflow used in the demo as JSON when you create or change it. Keep the exports in [demo/agents](demo/agents/README.md) and update the inventory with the import target and a rehearsal check.

Use the [page approval rehearsal](README.md#try-page-approval) to verify workflow changes. Keep the rehearsal page unpublished and use a page-owned field to exercise the workflow from Page Builder.

Start a new setup with the [accounts and MCP servers checklist](demo/SETUP.md#accounts-and-mcp-servers). Tell the user which account or tenant access is needed before setup, including the Auth0 administrator account. Verify each connection against the intended demo environment before creating resources.

For Brand Context work, follow the [Signal & Desk setup workflow](demo/SETUP.md#configure-brand-context-and-the-brand-kit). Verify the context name, source, and file contents through Marketer MCP after edits in SitecoreAI.

## Demo accounts

Keep demo account facts in [Auth0 user metadata](demo/DEMO-ACCOUNTS.md). Verify the read-only account page after a fresh sign-in. Buyer roles control access to business quoting. Configure promotional audiences in SitecoreAI from tracked behavior and approved profile traits.

Match the four demo portrait keys to tenant-scoped Auth0 subject identifiers with the [demo profile lookup](demo/DEMO-ACCOUNTS.md#link-the-demo-portraits). Keep the portrait originals in the bulk DAM manifest and verify the profile badge against the signed-in role in both languages.

Use the shared storefront identity and age-band helpers when importing Auth0 demo profiles. Follow the [profile import setup](demo/SETUP.md#import-the-auth0-demo-profiles) and verify the batch results and identity match after sign-in.

Keep fixed presentation choices in Sitecore Droplists when the storefront consumes stable string keys. Serialize the option items with the field definitions in `SignalDesk.Structure`. Keep the item names stable and localize their display names. Verify the picker and rendered result in both languages.

## Demo inventory

Keep [demo/stock-seed.json](demo/stock-seed.json) keyed by Content Hub `ProductNumber` when changing the product seed. Reuse the server-side inventory helper for availability and checkout. Verify that completed checkout deducts stock and restarting the process restores it.

Keep simulated USD prices in [demo/price-seed.json](demo/price-seed.json), keyed by the same SKU. When adding a seeded product, verify its price on Shop and on its detail page.

Store cart quantities by SKU and normalize older cart cookies on read. Verify that a DAM product can be added in either language and that simulated checkout deducts the same SKU's inventory.

Report commerce changes from successful cart server actions with the existing Sitecore browser ID. Follow the [abandoned-cart rehearsal](demo/PERSONALIZATION-HANDBOOK.md#abandoned-cart-email) and verify cart removal and checkout suppress abandonment before using an email action.

Report the quote conversion from the accepted business quote server action. Match the reviewed cart to the current cart and send only aggregate counts and locale. Verify submission and refresh using the [business quote rehearsal](demo/SETUP.md#b2b-quote).

Reuse the storefront quantity selector for product detail and cart forms. Product detail quantities start at one and account for units already in the cart. Cart quantities replace the current line count. Verify both forms against the same server-side stock and per-SKU limit.

## Commerce pages

Keep `SeoTitle`, `SeoDescription`, and `SeoKeywords` versioned on the provisioned Page and Storefront Page templates. Resource Category and Buying Guide inherit from Storefront Page. Use the [SEO authoring workflow](README.md#author-page-seo) and verify the rendered metadata in both languages after publishing.

Keep product recommendation tags in the [catalog manifest](demo/product-catalog.json) and sync them to Content Hub. Use the existing storefront crawl index to retrieve localized product links and apply the catalog tags by SKU. Follow the [recommended products setup](demo/SETUP.md#configure-recommended-products) for the Headless response contract. Verify distinct product sets with the hybrid consumer and business buyer in both locales, and confirm the account placement can be moved or removed in Page Builder.

Expose recommendation audiences and use cases as product-only HTML meta tags using the cached Content Hub product details. Keep the meta tag names in the [Search source setup](demo/SETUP.md#configure-the-storefront-search-source) aligned with the storefront. Verify that Test Extraction shows each tag separately on a product in both languages.

Use bilingual lookup items with stable Content Hub tag names for the recommendation preview pickers. Follow the [Page Builder checks](demo/SETUP.md#configure-recommended-products) to verify an audience-only preview and a narrower use-case preview. Keep the Friendly ID editable as text.

Use the shared Sitecore route for **My account**. Place **Main** above the fixed Auth0 profile details and **Footer** below them. Verify both language versions in [Page Builder](README.md#page-builder-demo-component-catalog), and check the signed-out redirect and signed-in details on the storefront.

Scope storefront element defaults to `.signal-desk-storefront` and apply button styles through storefront classes such as `.button` and `.header-icon`. Sitecore Page Builder injects toolbar buttons into the canvas document. Global button padding made their background icons appear twice. After changing base styles, select a component in Page Builder and verify in DevTools that storefront padding applies only to storefront buttons.

Register new Page Builder renderings in the site's Signal Desk category under Available Renderings and allow them in the intended placeholder settings. Keep the grouping checkbox enabled on the parent Available Renderings item. Verify that the category appears and that the rendering can be added in English and Spanish.

Use the site-relative **Data → Showcase Components** location for shared renderings. Follow the [component catalog](README.md#page-builder-demo-component-catalog) for the allowed child renderings and observable Preview behavior. Serialize new green Media Library icons with their rendering references.

On quote review, show product photos and quantities above the storefront quote simulation. Use sample products and a non-submitting form in Page Builder. Follow the [business quote rehearsal](demo/SETUP.md#b2b-quote) and verify the summary and localized confirmation in both languages.

Use the shared Storefront Promos datasource for Promo Tile, Promo Row, and Call to Action. Keep Action available in Page Builder and show the public button only when it has a destination. Verify both languages and the empty Action example on For business.

Reuse the `personalized-content-label` style for any new personalized demo component. Follow the [visual marker guidance](demo/PERSONALIZATION-HANDBOOK.md#visual-marker-for-personalized-demo-content) and verify the label in both languages on each component background.

Use the FAQ rendering in Main or Footer for a reusable question group. Keep the Support FAQ first in Main so the footer link lands before the support form. Store the localized heading under Data → FAQs and each question and rich-text answer under Data → FAQ Questions. Use the nested FAQ Questions placeholder to manage order and membership. Preview both languages and check that each public disclosure opens with the keyboard.

Keep reusable native form styling in [the Sitecore Forms stylesheet](demo/forms/signal-desk.css). Apply it through the [Sitecore Forms style workflow](demo/SETUP.md#style-the-contact-and-support-forms). Use the generated form’s shared class names and verify keyboard focus, validation, and conditional field visibility in Preview.

Use the collection-provisioned `Project/signal-desk` folders for custom rendering definitions, templates, and placeholder settings. Register the three root settings in the Signal & Desk Storefront Layout. Preserve item IDs when reorganizing presentation definitions so existing layouts and template references still resolve.

Use `readCatalogProduct` for server-side product details cached by SKU and locale. Set `CONTENT_HUB_PRODUCT_CACHE_SECONDS` on the rendering host to control revalidation. Keep availability and cart calculations outside this cache. Verify that repeat requests for the same SKU and locale reuse the cached lookup.

Use `SitePageLink` for shared navigation to CMS pages. In Page Builder Edit mode, pass the destination from `getPageBuilderNavigationLinks`, which builds an editor URL from the Sitecore item ID, site, and language. Verify that a canvas click opens the destination item in an editor tab and that Preview and public links follow localized storefront routes.

Use `getShopPage` to resolve up to 12 cards per request, with the same category filter for the first and subsequent requests. Keep search and sitemap queries lightweight. Connected products use public Content Hub master renditions. Verify pagination, category resets, and the reserved image slot for a product without a public rendition.

Use the shared server search in `src/lib/search.ts` for the modal and results page. The full results page uses 10 matches per page after applying the result type filter. An empty form submission browses the selected locale, and the modal shows up to four typeahead matches. Use `readCatalogProductImages` to fill missing product thumbnails by SKU for the visible results in a single batch. Verify a real index response using the API's `source` field and compare missing indexed thumbnails with the public DAM previews on Shop. Keep published DAM worksheet discovery in the sitemap and follow the [search setup guide](demo/SETUP.md#configure-the-storefront-search-source).

Use the Search Experience rendering in Search's Main placeholder. Read the published `search` Plugin field from the rendering datasource in the current language. Apply its source and field mappings to the full results page. When Images Display is enabled, use mapped thumbnails with the existing DAM preview for products missing a mapped image. When the manager omits the `images` mapping key, hide thumbnails entirely. Keep the environment-backed results for migration when the datasource has no source selected. Verify source and mapping changes using the [published search rehearsal](demo/SETUP.md#configure-and-verify-search-experience).

When the DAM Documents push source is configured, preserve the primary source's ranking in All results and append PDFs from the push source. Query the push source alone for the Documents filter. Seed it with `npm run search:seed-documents` using [the setup guide](demo/SETUP.md#seed-the-dam-documents-push-source).

Use the selected Search Experience source for full-page autocomplete when the published datasource enables it. Test suggestions by typing a known keyword on the storefront and choose one to submit the search. The header modal uses its own configuration.

Use `useSearchAnalytics` for indexed keyword results in the storefront. Follow the [search analytics rehearsal](demo/SETUP.md#verify-search-analytics) to check populated results, empty results, and result clicks with the existing analytics session.

Reuse the shared Sitecore Product Details page and the common `/{locale}/shop/{sku}/{display-name-slug}` path builder. Content Hub owns product facts. Store editorial product and article selections on rendering datasource items so authors can change them in the Page Builder Content tab. Verify each card resolves its reference in both languages. Use `signal-desk-header`, `signal-desk-main`, and `signal-desk-footer` for the storefront roots. Verify the editor chrome and test component insertion in Page Builder. See the [Page Builder workflow](README.md#page-builder-demo-component-catalog).
