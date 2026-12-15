# Rebuild the Signal & Desk demo

Use this guide from a fresh checkout. Signal & Desk is one bilingual storefront with consumer and business journeys. The repo supplies the Next.js app, Sitecore serialized items, DAM imagery and metadata, and the import scripts. Each demo environment supplies its own service accounts, credentials, and delivery hostnames.

Restore the Agentic Studio demos from the [agent and workflow exports](agents/README.md).

## Accounts and MCP servers

Before provisioning, identify the user's demo accounts and target environments. If access is missing, tell the user which account or invitation they need and let them complete browser sign-in and consent. For Auth0, the person setting up the demo creates a [Free Auth0 account](https://auth0.com/signup) and development tenant or provides access to an existing demo tenant. This is the administrator account used to configure the app and seed the four storefront users later. The setup also uses an assigned SitecoreAI authoring environment, a Vercel team and project, and a Scrunch workspace for AEO reporting. Content Hub needs its own sandbox and connector credentials.

Check the tools already available in the current session and run `codex mcp list` for local registrations. Register any missing server when its integration is needed, then verify it with a read-only call.

| Server | Register in Codex | Verify |
| --- | --- | --- |
| SitecoreAI Developer | `codex mcp add sc-developer --url https://edge-platform.sitecorecloud.io/mcp/developer` | Sign in and call `list_sites` for the selected authoring environment. [Sitecore Developer MCP](https://doc.sitecore.com/sai/en/developers/sitecoreai/sitecore-developer-mcp-server.html) |
| SitecoreAI Marketer | `codex mcp add sc-marketer --url https://marketer.sitecorecloud.io/mcp/marketer-mcp-prod` | Authorize the demo organization and tenant, then call `list_brand_contexts` and check the Signal & Desk name and storefront URL. [Sitecore Marketer MCP](https://doc.sitecore.com/sai/en/users/sitecoreai/sitecore-marketer-mcp-server.html) |
| Sitecore documentation | `codex mcp add sitecore-docs --url https://sitecore.mcp.kapa.ai/` | Search for the Sitecore feature being configured. |
| Vercel | `codex mcp add vercel --url https://mcp.vercel.com` | Sign in and call `list_teams`, then confirm the target team and project. [Vercel MCP](https://vercel.com/docs/agent-resources/vercel-mcp) |
| Scrunch | `codex mcp add scrunch --url https://app.scrunchai.com/api/mcp` | Sign in and verify access to the intended brand or workspace. [Scrunch MCP](https://helpcenter.scrunchai.com/en/articles/15459657-how-to-connect-the-scrunch-mcp-to-your-ai-assistant) |
| Scrunch documentation | `codex mcp add scrunch-docs --url https://developers.scrunch.com/mcp` | Search for the Scrunch feature being configured. |
| Auth0 | Follow [Register the Auth0 MCP server](#register-the-auth0-mcp-server). | Verify the tenant and list its applications. |

For SitecoreAI and Vercel, use the [operations runbook](../../../docs/sitecoreai-operations.md) for browser authorization and for local MCP access from a chat that lacks the tool.

### Register the Auth0 MCP server

Auth0 MCP is an optional setup tool for managing the demo tenant from Codex. From PowerShell on Windows, register the server and check its configuration:

```powershell
codex mcp add auth0 -- npx.cmd -y '@auth0/auth0-mcp-server' run
codex mcp get auth0
```

On macOS or Linux, use `npx` in place of `npx.cmd`. Authorize the demo tenant with Auth0's own CLI:

```powershell
npx -y '@auth0/auth0-mcp-server' init
```

Select the demo tenant in the browser and grant the permissions needed for the setup. Auth0 stores its MCP credentials in the local system keychain. Restart Codex, then list Auth0 applications to verify access to the intended tenant. The storefront uses its own application credentials. [Auth0 MCP setup for Codex](https://github.com/auth0/auth0-mcp-server#install-the-auth0-mcp-server)

For a fresh tenant, use the MCP onboarding tool with the Next.js framework and the `Signal & Desk` application name. Check for an existing application before using onboarding, which creates a new one. Use the actual local origin for the quickstart. For both the local and stable Vercel production origins, register `/auth/callback` and the `/en` and `/es` logout URLs. In Vercel Production, set `APP_BASE_URL` to the stable production origin, set `AUTH0_DOMAIN` and `AUTH0_CLIENT_ID`, and save `AUTH0_CLIENT_SECRET` and a production-specific `AUTH0_SECRET` as sensitive variables. Redeploy and verify Universal Login on the production domain. The existing storefront already provides the SDK client, authentication routes, and locale-aware sign-in links. Complete the dashboard wizard by signing in from the storefront with a seeded demo account.

## 1. Run the storefront locally

Use Node.js 24 to match the Vercel project. From the repo root, run:

```powershell
Set-Location examples/kit-nextjs-signal-desk
npm ci
npm run dev
```

Open `/en` and `/es` on the URL printed by Next.js. The bundled storefront works with no external credentials. To connect services, copy [.env.remote.example](../.env.remote.example) to `.env.local` and fill in values for the target environment. Restart Next.js after editing the file.

## 2. Restore SitecoreAI authoring content

Use a dedicated demo authoring environment with English and Spanish (Spain). From the repo root, restore the local .NET tools and check the CLI connection. For authentication, aliases, and tenant discovery, follow the [SitecoreAI operations runbook](../../../docs/sitecoreai-operations.md).

```powershell
dotnet tool restore
dotnet sitecore env list
$demoAuthoringAlias = '<your-verified-authoring-alias>'
dotnet sitecore ser validate -i 'SignalDesk.*'
dotnet sitecore ser push -n $demoAuthoringAlias -i 'SignalDesk.*' --what-if
# Review the target and item paths before applying.
dotnet sitecore ser push -n $demoAuthoringAlias -i 'SignalDesk.*'
```

The [serialization modules](../../../authoring/items/signal-desk) restore the templates, renderings, placeholders, media, and site items. Confirm `signal-desk` is listed in Channels, with the site root at `/sitecore/content/signal-desk/signal-desk`. If the environment needs channel registration, use the [site provisioning steps](../../../docs/sitecoreai-operations.md#provisioning-and-content) for that root. Review any existing collection before creating a site with the same name. Publish the site and its required dependencies.

### Create a storefront from the site template

To install just the [Channels site template](../../../authoring/items/signal-desk/SignalDesk.SiteTemplate.module.json) and its dependencies, run these commands with the verified authoring alias:

```powershell
dotnet sitecore ser validate -i SignalDesk.Structure SignalDesk.Media SignalDesk.SiteTemplate
dotnet sitecore ser push -n $demoAuthoringAlias -i SignalDesk.Structure SignalDesk.Media SignalDesk.SiteTemplate --what-if
dotnet sitecore ser push -n $demoAuthoringAlias -i SignalDesk.Structure SignalDesk.Media SignalDesk.SiteTemplate
```

In an empty collection, open **Create channel → Web → SitecoreAI Managed Web → Custom** and select **Signal & Desk**. The template scaffolds a Home page with a site-local Storefront Hero datasource and assigns the `kit-nextjs-signal-desk` editing host. In Page builder, verify that Home opens and that the hero fields can be edited. Reopen **Add site** in that collection and check that **Signal & Desk** is offered again.

The serialized demo storefront's `SiteTemplate` field references this template so the existing **Signal Desk** collection can offer it too. If an environment already has the storefront with the previous template association, deploy the template first, then update only the `SiteTemplate` field on `/sitecore/content/signal-desk/signal-desk` to `{C7378F2A-50D9-4464-97FE-E370536206A7}`. Reopen **Add site** from the existing collection to verify the association.

In Page Builder, open Shop, Search, Cart, and Product Details under Home in both languages. Check the component areas above and below the fixed storefront UI. Product Details uses a sample product in Page Builder. Open the Featured Product from Home or a product from Shop to verify its public URL and structured data. The [commerce authoring instructions](../README.md#page-builder-demo-component-catalog) describe the shared page.

On Home, verify the Featured Product and Featured Article datasources in the Content tab in English and Spanish.

Set `NEXT_PUBLIC_DEFAULT_SITE_NAME=signal-desk` and provide the environment's Live Context ID. For Page Builder also provide the Preview Context ID and editing secret, then select **Local host** with the exact port from Next.js. Verify Home, Shop, Resources, and For business in both languages. Select **Storefront Hero** and confirm the datasource fields can be edited.

## 3. Seed Content Hub DAM

### Add Spanish before the first batch push

1. In Content Hub, open **Manage → Portal languages**. If Spanish (Spain) is missing, click **+ Portal language**, set **Name** to **Spanish (Spain)** and **Culture** to `es-ES`, then save. [Manage portal languages](https://doc.sitecore.com/ch/en/users/content-hub/manage-portal-languages.html)
2. Open **Manage → Settings → Localization → Cultures**. Confirm that both `en-US` and `es-ES` are present. Add `es-ES` and save if needed. These are the DAM content cultures used for descriptions, alt text, and tag labels. [Content Hub localization settings](https://doc.sitecore.com/ch/en/users/content-hub/settings.html)

### Configure and run the batch importer

1. In **Manage → OAuth clients**, create and enable a client for the batch. Set **Client Type** to **Client Credentials** and select the batch account under **Users**. Use the exact **Client ID** from the client record. Set or generate its **Client Secret** and store it securely. The selected account needs Create, Read, and Update on the assets and tags the batch manages. [Create a Content Hub OAuth client](https://doc.sitecore.com/ch/en/users/content-hub/create-an-oauth-client.html)
2. From the storefront directory, seed Relay first. Open it in Content Hub and switch between `en-US` and `es-ES`. Verify **Description**, **Alt text**, and readable labels under **Image analysis → Tags** in both cultures before seeding the full batch. Use a persistent checkpoint path outside the checkout. Enter the OAuth client ID and secret when prompted.

   ```powershell
   $demoDamUrl = 'https://<your-content-hub-host>'
   $demoDamCheckpoint = Join-Path $env:LOCALAPPDATA 'signal-desk-demo-dam.json'
   .\scripts\Import-DamAssets.ps1 -ContentHubUrl $demoDamUrl -Checkpoint $demoDamCheckpoint -File 'products/relay-wireless-headphones.png'
   .\scripts\Import-DamAssets.ps1 -ContentHubUrl $demoDamUrl -Checkpoint $demoDamCheckpoint
   ```

   Choose a separate checkpoint for each target sandbox. The [asset manifest and importer guide](asset-copies/README.md) describe the image library, tag vocabulary, and how to resume or repair an import. Use the IDs from the new checkpoint for any follow-on DAM reference work.
3. In Content Hub, open **Create** as the upload account or impersonate it with an authorized administrator. Submit the verified assets for review and approve them through the sandbox workflow.

### Publish article covers and worksheets

The full import includes the article photos and the two bilingual PDF worksheets. The article-only mode reruns the same import for these files and creates their public links after approval. Use a DAM OAuth account with permission to create public links.

```powershell
.\scripts\Import-DamAssets.ps1 -ContentHubUrl $demoDamUrl -Checkpoint $demoDamCheckpoint -ArticleAssets
```

If the batch reports assets waiting for approval, approve those assets in Content Hub and rerun with the same checkpoint. The article images use Preview, and PDFs use Original so they retain selectable text. The batch verifies each link anonymously against the expected media type. Set `CONTENT_HUB_ORIGIN` to resolve the cover images. For a new sandbox, replace the two worksheet URLs in the English and Spanish Buying Guide **Body** fields with the public PDF URLs created by that sandbox’s batch. Retain the anchor’s `type="application/pdf"` attribute for the download icon.

In the storefront, open **Set up a one-cable workspace** and the hybrid meeting room guide in both languages. Check that each has a localized PDF link and that it opens without a DAM session. Use [the search source setup](#configure-the-storefront-search-source) to index the worksheets.

The same batch includes the About team photo. After approval, rerun the article asset import to create the `signal-desk-team-outside-studio` public rendition. The serialized About page uses that path, and the storefront resolves it against `CONTENT_HUB_ORIGIN`. In a new DAM sandbox, reselect **Signal & Desk Team Outside the Studio** in the About page’s **Content hub** image picker in both languages to refresh the connector’s asset ID. Verify the photo and localized alt text in Preview and after publication.

### Configure the storefront search source

In SitecoreAI, go to **Content → Search sources → Create Source → Site Source**. Name it **Signal & Desk Storefront** and select **Custom URL**. Use the deployed storefront origin and confirm that its `/sitemap.xml` is detected. Select English (US) and Spanish (Spain). The sitemap lists individual product and article URLs in both languages, including products loaded by infinite scroll on Shop.

- Use the storefront sitemap as the discovery seed. It includes product and article routes and collects public DAM PDF links from published article bodies. Use **View URLs** after deploying to check that SitecoreAI discovers the links on the DAM host.
- Include the localized `/shop/<sku>/<slug>` and `/resources/<category>/<article>` URLs. Keep cart, checkout, account, search results, and the shared Product Details editor route outside the index.
- Mark Title and Description searchable. Use `main h1` for the HTML title, with `og:title` as a fallback, and the description meta tag for HTML descriptions. Add PDF metadata fallbacks for Title and Subject, respectively. If adding article body text, use `main .article-body`. If adding a thumbnail field, use `image_url` and test extraction on a product and an article.
- Add **Content type** as a filterable String mapped to JSON-LD `@type`. Products return `Product`. Add **Recommendation audiences** and **Recommendation use cases** as filterable Tag fields using the Meta Tag sources `signal-desk-recommendation-audiences` and `signal-desk-recommendation-use-cases`. The product page renders one meta element per Content Hub tag. In **Test Extraction**, check both audiences and both use cases on the Quiet microphone in each language before reindexing.
- Use one sitemap-based source and leave Anchor indexing empty when sitemap discovery accepts the DAM URLs. Mark opaque worksheet links with `type="application/pdf"` in the Buying Guide **Body**. If the crawler excludes a separate DAM hostname in the sitemap, use the named `.pdf` public links provisioned by the asset batch, with an Anchor indexing rule scoped to the DAM host and PDF links on article pages.
- Publish the source and confirm the indexing job completed. Check the source Preview for a product, Spanish article, and PDF. Verify that terms from each PDF's body are searchable if PDF full-text extraction has been configured.

Copy the source ID from its **Settings** and set `SITECORE_SEARCH_INDEX_ID` in your local environment and Vercel Production. The header modal, Recommended Products, and the full results page during migration use it with the delivery `SITECORE_EDGE_CONTEXT_ID`. Enable **Autocomplete** and **Result preview** in the source to supply suggestions and preview cards in the modal. Inspect the modal API response for `source: "sitecore"` to verify delivery. A `source: "storefront"` response means the demo fallback is serving results. If Edge returns **no search index found for config**, verify publication, the first crawl, and that the delivery context belongs to the source's environment.

Use the crawl source for storefront pages, products, and guides. The optional DAM Documents push source below supplies PDFs to the storefront. Recommended Products uses localized product URLs from the crawl source and recommendation tags from Content Hub.

[SitecoreAI Site Sources](https://doc.sitecore.com/sai/en/users/sitecoreai/search-experiences/manage-site-sources.html) · [Anchor indexing](https://doc.sitecore.com/sai/en/users/sitecoreai/search-experiences/manage-site-sources/anchor-indexing.html) · [Advanced Web Crawler PDF configuration](https://doc.sitecore.com/search/en/users/search-user-guide/index-items/configure-indexing/configure-for-pdfs.html)

#### Configure and verify Search Experience

1. Restore the Signal & Desk serialization and deploy the rendering host with Search Experience support. The snapshot places **Search Experience** in **Main** on the English and Spanish versions of **Search / Buscar** and assigns **Data → Search Experiences → Storefront Search**. The datasource starts with an empty source ID so a new environment can use its own sources. [Signal & Desk authoring runbook](../../../docs/sitecoreai-operations.md#sitecore-cli-and-serialization)
2. In the demo environment, confirm **Signal & Desk Storefront** is published and indexed in both locales. Install or enable **Search Configuration Manager** for the environment through Sitecore Portal. Confirm the tab appears when selecting **Search Experience**. [Sitecore setup](https://doc.sitecore.com/sai/en/users/sitecoreai/search-experiences/get-started-with-search-experiences.html)
3. Select the crawl source. Map **Title** to a display text field. Map **Link** to a URL field to override the indexed destination. When Link has no mapping, result cards use the source's `sc_url` or `url`. Map **Description** and **Images** to the corresponding snippet and thumbnail fields. Use **Test Extraction** to confirm the thumbnail field contains a public HTTPS URL, then publish the source and verify the field is present in indexed results. Product cards can use their DAM previews when Images Display is enabled and the mapped image is empty. Repeat the mappings for the Spanish datasource version. Publish both datasource versions and both page versions when the layout changes. Edit and Preview show the component's configuration state. Run searches on the published page. [Configure a search experience component](https://doc.sitecore.com/sai/en/users/sitecoreai/search-experiences/search-experience-components/configure-a-search-component.html)
4. On `/en/search?q=USB-C` and `/es/search?q=USB-C`, inspect the results section for `data-search-source="sitecore"` and `data-search-index` matching the selected source ID. Verify the displayed title, snippet, thumbnail, and destination. Change one mapping to a populated field with visibly different content, publish the datasource, and reload the same query. Then select a second published source with distinct results, map its fields, publish, and check that both its results and its index ID appear. These two checks use the same rendering host deployment.
5. Enable and publish **Autocomplete** on the Search Experience datasource. Type a partial term such as `desk` and choose a suggestion to submit the query. Verify the Products, Guides, and Documents filters, a query with more than 10 matches, an empty search submission, and a keyword with no matches. Confirm PDF links open their public documents and header typeahead still returns suggestions and previews. With the optional DAM Documents source configured, **All** appends its PDFs and **Documents** queries it directly. With no separate source, a configured Search Experience can show PDFs from the selected index. Verify analytics using the rehearsal below.

#### Verify search analytics

Use `NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS=true` and the analytics identifier configured for the site host. Both the full search page and the search dialog report keyword views and result clicks through the existing visitor session. With both sources available, the **All** filter reports their combined displayed results against the primary index. **Documents** reports against the DAM push index.

1. Open the Spanish storefront published view. Search for `USB-C` and click a result. Repeat in the header search dialog by waiting for the preview results and clicking one.
2. Submit a keyword such as `zzzdemoqnoresult` and confirm that the results page shows zero matches. Open an empty search to confirm that browsing the index without a keyword leaves keyword metrics alone.
3. In browser Network tools, verify successful responses for `SC_SEARCH_WIDGET_VIEW` and `SC_SEARCH_WIDGET_CLICK`. The zero-match view carries a result count of `0`. Page Builder, preview, and fallback results are excluded from these events.
4. In **Optimization → Analytics → Search**, select **Signal & Desk** and a time range that includes the tests. Check total views, total clicks, keyword performance, and null searches after Sitecore processes the events.

[SitecoreAI Search dashboard](https://doc.sitecore.com/sai/en/users/sitecoreai/get-performance-insights/search-dashboard.html)

#### Seed the DAM Documents push source

1. Create and publish a **Push source** named **Signal & Desk DAM Documents** with locales `en` and `es-ES`. Include the string fields `title`, `description`, `url`, and `mime_type`. Mark title and description searchable and MIME type filterable. Match the case of the API field names.
2. Set `SITECORE_SEARCH_DOCUMENTS_INDEX_ID` in the local app environment and Vercel Production. Set `SITECORE_SEARCH_PUSH_ENDPOINT` locally to the API Endpoint from the source's **Configuration**. Under **Content → Search Sources → Settings → Create credential**, create a Push API key and set it locally as `SITECORE_SEARCH_PUSH_API_KEY`.
3. Check [the document list](search-documents.json) for the current DAM public URLs. Update them when setting up a new DAM sandbox. From the storefront app folder, run `npm run search:seed-documents -- --dry-run` to inspect the payload, then `npm run search:seed-documents` to upsert the two PDFs in both languages. Stable IDs let you rerun the import after a metadata update.
4. Verify both locales in the push source Preview and in the storefront's **Documents** tab. **All** places pushed PDFs after the crawl results and omits duplicate crawled PDFs. Keyword search matches the title and description sent by this script.

[SitecoreAI Ingestion Service API](https://doc.sitecore.com/sai/en/developers/sitecoreai/search-experiences/ingestion-service-api.html)

### Connect the SitecoreAI authoring environment to DAM

1. In Content Hub, go to **Manage → Users → + User**. Create a dedicated connector account, enable its **Media** module, and give it access to the approved assets it needs to browse and select. Set a Content Hub password for that account using the instance's local password flow. The connection string uses the Content Hub **Username** and that password. [Manage users in Content Hub](https://doc.sitecore.com/ch/en/users/content-hub/manage-users-in-content-hub.html)
2. Go to **Manage → OAuth clients → + OAuth Client**. Give the connector client a name and a **Client ID**, then generate or set its **Client Secret**. Enable **Resource Owner Password Credentials** for the username/password connection and save the client with **Is Enabled** checked. If the form requires **Redirect Url**, supply a valid HTTPS URL for the integration. The password grant does not perform a browser redirect. Keep the OAuth client secret and the connector user's password as separate values. The batch client above uses **Client Credentials**, where the selected user supplies the permissions. [Content Hub OAuth grants](https://doc.sitecore.com/ch/en/developers/cloud-dev/authentication-1523380.html)
3. In Content Hub, open **Manage → Settings → PortalConfiguration → CORSConfiguration**. Add and save both origins:

   - `https://pages.sitecorecloud.io/` for Page Builder.
   - `https://<your-sitecoreai-authoring-host>/` for the authoring environment. Copy the hostname from **SitecoreAI Deploy → Projects → your environment → Details**.

4. In the same SitecoreAI Deploy environment, open **Variables**. Add these four variables with **Target** set to **CM**. Mark the entire connection string as **Secret**.

   | Variable | Value |
   | --- | --- |
   | `Sitecore_ConnectionStrings_DAM_dot_ContentHub` | `ClientId=<connector-client-id>;ClientSecret=<connector-client-secret>;UserName=<connector-user>;Password=<connector-password>;URI=https://<your-content-hub-host>/;` |
   | `Sitecore_ConnectionStrings_DAM_dot_SearchPage` | `https://<your-content-hub-host>/en-us/sitecore-dam-connect/approved-assets` |
   | `Sitecore_ConnectionStrings_DAM_dot_ExternalRedirectKey` | `Sitecore` |
   | `SITECORE_AppSettings_damEnabled__define` | `yes` |

5. Follow Sitecore's CSP guidance for the Content Hub and rendition hosts, then select **Options → Build and deploy** for the SitecoreAI environment. [SitecoreAI DAM connector setup](https://doc.sitecore.com/sai/en/developers/sitecoreai/sitecore-connect-for-content-hub/enabling-sitecore-cmp-and-dam-in-sitecoreai/enable-the-dam-connector-in-an-environment-deployed-to-sitecoreai.html)
6. In Page Builder, select the **Storefront Hero** Image field and pick an approved asset from the **Content hub** tab. Verify the image in Preview and after publishing. For images that should come from DAM in the demo, select the corresponding asset from the target sandbox and verify its public rendition and alt text in each locale. The current serialized storefront starts with Media Library references.

### Seed the Content Hub product catalog

From the storefront directory, run this after importing the DAM photos. Use an OAuth account that can create and read Content Hub products, product families, product categories, brands, and catalogs, and read the existing product images.

```powershell
.\scripts\Import-DamAssets.ps1 -ContentHubUrl $demoDamUrl -ProductCatalog
```

The [product seed](product-catalog.json) creates one **Signal & Desk** commerce catalog and one brand, plus 25 products, five in each family. Each family links to a matching category and the brand. Each product has a stable SKU, English and Spanish labels and a short description in both languages, and a master image linked to the existing DAM asset. The batch uploads new seed images with bilingual metadata, then links the catalog cover and each family cover as master assets. The seed verifies the category-to-family-to-product paths and reuses matching records on rerun. In Content Hub, open **Products → Commerce catalogs → Signal & Desk** and check the list. Open **Relay Wireless Headphones** to verify an example product and its image. [Content Hub product creation](https://doc.sitecore.com/ch/en/users/content-hub/add-a-product.html)

#### Create public product previews

The catalog batch creates public links for approved product master images with a generated Preview rendition. It reuses usable links and verifies anonymous image delivery. Use an OAuth identity that can create public links. The storefront uses its own read-only OAuth identity to resolve them.

Approve any newly imported product images through Content Hub, then run the links-only batch. This command also works in a sandbox where the products and images were already seeded.

```powershell
.\scripts\Import-DamAssets.ps1 -ContentHubUrl $demoDamUrl -ProductPublicLinks
```

To validate one product first, add `-ProductSku SD-TONE-01`. Check **Public links** on the asset and load its Shop card and detail page. The batch publishes the existing Preview rendition. The master file remains in DAM as the source. [Content Hub public links](https://doc.sitecore.com/ch/en/users/content-hub/create-public-links.html)

#### Localized display names

Content Hub stores a shared `ProductName` and a multilingual `ProductLabel`. In the seeded sandbox, the product entity display template uses `ProductName`, so some admin headings show the shared name. The product's **Label** and **Short description** fields show the selected culture. Product families and categories follow the same pattern with their own Name and Label fields.

Set the server-side `CONTENT_HUB_ORIGIN`, `CONTENT_HUB_CLIENT_ID`, and `CONTENT_HUB_CLIENT_SECRET` using the [environment example](../.env.remote.example). Use a read-only OAuth client with Client Credentials and access scoped to the demo catalog, products, and their public image links. Restart the rendering host and open the Relay link from Home. Verify that the description matches Content Hub in both languages. The storefront also supports the bundled Relay and Anchor fixtures for setup without Content Hub credentials. The sandbox seed carries product facts and image relationships. The [demo price seed](price-seed.json) supplies simulated USD prices by SKU for Shop and product details.

The storefront maps `en` to `en-US` and `es` to `es-ES`, uses `ProductLabel` for display, and falls back to `ProductName` when needed. `ProductNumber` is the SKU across locales. Shop resolves cards and images in batches of 12, with a category selector backed by the Content Hub category and product-family relations. Connected products use public Content Hub renditions of their master assets. Verify a Shop card and its product detail page with a public rendition and scroll past the first batch. [Content Hub product fields](https://doc.sitecore.com/ch/en/users/content-hub/add-a-product.html) · [Public renditions](https://doc.sitecore.com/ch/en/developers/cloud-dev/public-links.html)

### Configure Recommended Products

1. Maintain each SKU's audience and use-case tags in [product-catalog.json](product-catalog.json). Run `npm run dam:sync-product-tags` to write and verify the two recommendation fields on Content Hub products. The first run adds optional fields to the product schema. Run `npm run dam:sync-product-tags -- --verify` for a read-only comparison.
2. Use the existing **Signal & Desk Storefront** crawl source (`5ae38244-b65b-48e2-bb0f-e0a47e9235f3` in the demo). Check that source Preview has product detail URLs in both locales. The carousel keeps the localized product URLs and matches their SKUs to Content Hub audiences and use cases. At setup, the crawl source provided URLs and had no product-type or recommendation facet. A recrawl refreshes the product documents. Tag changes are read from Content Hub.
3. Create a **Headless personalization** named **Signal Desk Recommended Products**. Paste [recommended-products-response.js](recommended-products-response.js) into its API response configuration. Preview with request params `{"shopper":{"accountType":"consumer","workspace":"hybrid"}}` and `{"shopper":{"accountType":"business_buyer","workspace":"office"}}`. Publish the experience and copy the actual Friendly ID into **Data → Recommended Products → Profile Recommendations** in both languages. [Headless personalization](https://doc.sitecore.com/sai/en/users/sitecoreai/personalize-and-test/headless-personalization-and-abn-testing/create-a-headless-personalization.html)
4. In Page Builder, open **My account** and select **Recommended Products** below the profile details. Set **Preview audience** to **Consumer** and **Preview use cases** to **Connectivity**. Clear the use-case picker to see audience-only matches. Change to **Business buyer** and **Meeting rooms** to show a different product set. Edit mode shows sample cards when no audience is selected or when no products match. The pickers use the bilingual items in **Authoring Options → Recommendation Audiences** and **Authoring Options → Recommendation Use Cases**. Use the Content Hub tag as the item name and localize its display name.
5. On the signed-in storefront, compare Sofia's connectivity products with John's meeting-room products in both languages. The experience returns `schemaVersion: 1`, `audience`, and optional `useCases`. Remove `useCases` from the response and republish the experience to demo audience-only matches. Verify that the storefront shows the row only when it receives a valid decision and finds matching indexed products. Verify that signed-out visitors skip the row and My account redirects to sign-in.

### Seed the DAM asset collections

After the photo and product seed, run this from the storefront directory. The OAuth account needs permission to create and update collections and read the linked assets.

```powershell
.\scripts\Import-DamAssets.ps1 -ContentHubUrl $demoDamUrl -Collections
```

The [collection seed](dam-collections.json) groups existing DAM assets into **Hybrid Meeting Room Essentials** (Product) and **Focused Desk Refresh** (Campaign). The importer verifies each collection, adds missing asset links, and fills in missing covers on rerun. It preserves covers chosen by authors. In **Collections**, check the cover thumbnail beside each collection name and the five asset thumbnails inside each collection.

To demo access, open a collection's **User access** dialog and assign the intended Content Hub user or group a role such as **Reader** or **Contributor**. Their group policy must also grant read access to the relevant assets. The seed leaves sharing and user assignments to the sandbox administrator. [Share collections internally](https://doc.sitecore.com/ch/en/users/content-hub/share-collections-internally.html) · [Collection and asset permissions](https://doc.sitecore.com/ch/en/users/content-hub/user-access-and-permissions.html)

## 4. Connect the hosted storefront and demo services

The [demo stock seed](stock-seed.json) provides initial quantities by SKU for the simulated checkout. Restart the Node rendering host to reset its inventory. See the [stock demo](../README.md#demo-stock) for the checkout walkthrough and deployment behavior.

| Integration | Setup and verification |
| --- | --- |
| Vercel | Link the Git repo, set `examples/kit-nextjs-signal-desk` as the project root and `main` as the production branch. Configure environment variables, including the three `CONTENT_HUB_*` values for the live catalog. Verify the commit and both languages on the production URL. See the [Vercel runbook](../../../docs/sitecoreai-operations.md#vercel-production-deployment). |
| Auth0 | Configure the app and seed the four [demo accounts](DEMO-ACCOUNTS.md). Verify the read-only account page, simulated checkout, and business quoting. Follow the [Auth0 setup](../README.md#connect-auth0) and optionally [register Auth0 MCP](#register-the-auth0-mcp-server) for tenant administration. |
| Search, analytics, personalization, Scrunch, and Send | Follow the [integration notes](../README.md#search-personalization-analytics-and-ai-visibility) for current wiring and remaining tenant setup. DAM tags support asset discovery. Each storefront search, analytics, or AI visibility demo has its own configuration. |

When adding a demo capability, update this guide with the repo seed or script, the tenant setup still required, and a check that shows the capability is ready. Pull and commit changes to serialized Sitecore items after authoring updates. Keep credentials in the service configuration or local prompts.

### Configure Brand Context and the Brand Kit

For an existing Brand Context, verify the name and source with `list_brand_contexts`. Read the tree with `get_brand_context` and batch the file IDs with `get_brand_context_items`. Compare the file contents with the [18 Signal & Desk replacements](brand-kit/signal-desk-brand-context.md). An organization administrator or owner can save each replacement in the SitecoreAI Brand Context editor. Re-read the saved files through MCP before using the context in Agentic studio. [Edit Brand Context files](https://doc.sitecore.com/sai/en/users/sitecoreai/brand-context/view-and-edit-brand-context-files.html)

1. In **Channels → Signal & Desk → Dashboard → Settings → Site hosts**, edit the site's host. Set **Hostname** to the public storefront domain and use the same value for **Target hostname** if it is the canonical domain. For the current demo, use `signal-desk-zeta-olive.vercel.app`. The editing host is configured separately. [Manage site hosts](https://doc.sitecore.com/sai/en/users/sitecoreai/build-digital-experiences/create-and-manage-sites/manage-sites.html#manage-hosts)
2. In **Strategy → Brand context**, select the site and start analysis. With **Website URL** as the source, use the directly accessible English homepage at `/en`. Review the generated business facts and audience details. An organization administrator or owner starts the analysis. [Brand Context](https://doc.sitecore.com/sai/en/users/sitecoreai/brand-context.html)
3. In **Design → Brand kits → Signal & Desk → Knowledge**, upload the [bilingual brand guide](brand-kit/signal-desk-brand-guide.pdf) and confirm the upload. Choose **Process all changes**, select **Yes, try to populate sections**, and start processing. Once it shows **Published**, review the generated glossary and localization guidance against the [editable guide](brand-kit/signal-desk-brand-guide.md). [Manage Brand Kit sources](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/brand-kits/manage-a-brand-kit-and-its-sources.html#add-a-source-to-your-brand-kit)
4. Assign the published kit in **Channels → Signal & Desk → Dashboard → Localization → Configuration → Brand kit** and save. Verify that an English-to-Spanish translation retains the brand name and uses the approved terms. [Assign a Brand Kit](https://doc.sitecore.com/sai/en/users/sitecoreai/ai-capabilities-in-sitecoreai/assign-a-brand-kit-to-a-site.html)

### Import the Auth0 demo profiles

Seed the four [demo accounts](DEMO-ACCOUNTS.md) first. Publish optional String extensions `account_type`, `workspace`, and `age_band` in **Optimization → Profile schema**. Confirm that **Identity rules** recognizes `SignalDeskAuth0`. Use the same `AUTH0_DOMAIN` value as the storefront so each import uses the same opaque account ID as sign-in.

Run the importer from the storefront directory with Node.js 24. Set these values in its process environment.

| Variable | Value |
| --- | --- |
| `AUTH0_DOMAIN` | The storefront's Auth0 domain. |
| `AUTH0_MANAGEMENT_DOMAIN` | Optional Management API hostname if it differs from the storefront domain. |
| `AUTH0_DEMO_CONNECTION` | The Auth0 database connection where the four demo users were seeded. |
| `AUTH0_DEMO_EMAIL_DOMAIN` | Optional seed email domain. Defaults to `example.com`. |
| `AUTH0_MANAGEMENT_ACCESS_TOKEN` | A short-lived Management API token authorized to look up users by email and list their assigned roles. |
| `SITECORE_PROFILE_IMPORT_ENDPOINT` | The API endpoint shown under **Optimization → Profile import → Credentials**. Required for `--push`. |
| `SITECORE_PROFILE_IMPORT_API_KEY` | A dedicated Profile Import credential. Required for `--push`. |

```powershell
node scripts/seed-demo-profiles.mjs
node scripts/seed-demo-profiles.mjs --push
```

The first command prints the JSONL batch for review. It contains the opaque identifier, the demo display name in `contact.firstName`, and the account type, workspace, and age band extensions. The second command submits an upsert. Under **Profile import → Uploads**, find the batch ID and confirm that all four records completed successfully. Verify that an existing profile shows its demo name and sign in with that account to check identity matching. On later runs the script reads fresh Auth0 metadata and recalculates the band using the current UTC date. For a recurring refresh, supply a fresh Management API token each run, run one batch at a time, and check the final batch result. [Profile Import API](https://doc.sitecore.com/sai/en/developers/sitecoreai/profile-import/profile-import-api.html)

## Rehearse forms and business quoting

Use the [Contact Forms and Sitecore Connect presenter notes](CONTACT-FORMS-DEMO.md) and the [B2B quote presenter notes](B2B-QUOTE-DEMO.md) for the walkthrough. The steps below cover tenant setup and verification.

Use native Sitecore Forms and a Connect recipe for Contact & Support. Use the storefront quote simulation to rehearse the business buying journey and its custom analytics event.

### Contact & Support

1. In **Design → Forms**, finish the English **Contact & Support** draft. From the Forms dashboard, open its row menu, choose **Duplicate**, and name the copy **Contact & Support (ES)**. On both forms, use visible labels above the inputs and make all four fields required. Translate the copy’s labels, topic prompt and options, validation text, button, and submit messages. [Create a form](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/create-a-form.html) · [Duplicate a form](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/working-with-forms-dashboards/work-with-the-forms-dashboard.html#duplicate-a-form)

   | Field key | English | Spanish | Type |
   | --- | --- | --- | --- |
   | `name` | Name | Nombre | Short text |
   | `email` | Email | Correo electrónico | Email |
   | `topic` | Topic | Tema | Select |
   | `message` | Message | Mensaje | Long text |

   Give **Product support / Ayuda con un producto** the custom value `support` and **General inquiry / Consulta general** the value `general`. Keep these values and the field keys the same so both forms use the same recipe. [Configure select fields](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/designing-forms/work-with-field-items/configure-field-items.html)

   | Form copy | English | Spanish (Spain) |
   | --- | --- | --- |
   | Topic prompt | Choose a topic | Elige un tema |
   | Button | Send message | Enviar mensaje |
   | Success | Thanks for reaching out. We’ve received your message. | Gracias por escribirnos. Hemos recibido tu mensaje. |
   | Fail | We couldn’t send your message. Please try again. | No hemos podido enviar tu mensaje. Inténtalo de nuevo. |

   Select **Success message** in **Settings → Choose submit action**. Edit both messages at the bottom of the Design canvas. [Edit form settings](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/edit-form-settings/edit-form-settings.html)

   For the logic demo, add an optional **Select** field immediately after Topic in both forms. Set its internal **Name** to `product_sku` and its label to **Product (optional)** or **Producto (opcional)**. Use the prompt **Choose a product** or **Elige un producto** with no default selection. Add these catalog options with the same SKU as the custom value in both forms. [Catalog seed](product-catalog.json) · [Localized asset titles](asset-copies/asset-metadata.json)

   | English option | Spanish option | Custom value |
   | --- | --- | --- |
   | Relay Wireless Headphones | Auriculares inalámbricos Relay | `SD-RELAY-01` |
   | Quiet USB Microphone | Micrófono USB Quiet | `SD-QUIET-01` |
   | Atlas Video Bar | Barra de videoconferencia Atlas | `SD-ATLAS-01` |
   | Vista Webcam | Cámara web Vista | `SD-VISTA-01` |
   | Anchor USB-C Dock | Base USB-C Anchor | `SD-ANCHOR-01` |
   | Port Travel Hub | Concentrador USB-C de viaje Port | `SD-PORT-01` |
   | Folio Laptop Stand | Soporte para portátil Folio | `SD-FOLIO-01` |
   | Span Monitor Arm | Brazo para monitor Span | `SD-SPAN-01` |
   | Arc Monitor Light | Barra de luz para monitor Arc | `SD-ARC-01` |
   | Luma Desk Lamp | Lámpara de escritorio Luma | `SD-LUMA-01` |

   To import the options in bulk, select the product field and use the database icon next to **Options** (**Map this field to a data source**). Supply a public JSON URL for the form’s language that returns an array such as `[{"value":"SD-RELAY-01","label":"Relay Wireless Headphones"}]`. The import saves the returned options on the field. Reimport and save the form after changing the list. The demo can use a catalog feed for this import while the submission webhook continues to start the Connect recipe. [Import options from an external data source](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/designing-forms/work-with-field-items/prefill-fields-values.html#prefill-fields-with-external-data-source)

   In **Logic → Add logic**, set **Topic → is equal to → Product support** on the English form and **Tema → is equal to → Ayuda con un producto** on the Spanish form. Choose `support` if the picker displays custom values. Add the **Show field** action for the product selector and save. In Preview, check that it starts hidden, appears for product support, and disappears when you switch to a general inquiry. [Add logic to a form](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/designing-forms/add-logic-to-a-form.html)

2. In the demo **Sitecore Connect** workspace, choose **Create → Recipe → Trigger from a webhook** and name it **Signal & Desk Contact & Support**. Select **PUT/POST with JSON payload**, copy the trigger URL, and use a sample from **Forms → Settings → Test webhook** to verify the keys and values against the trigger schema. Add **HTTP → Send request** to POST the submission to the receiving system. Include `product_sku` when `topic` is `support` and a product was selected. Then add **Send email** through the chosen mail connector. Use inboxes configured in the recipe and include the topic, submission details, and ticket ID if the receiving system returns one. Route the two topics to the appropriate recipients, or use one controlled test inbox with topic-specific subject lines for the first rehearsal. [Create a webhook-triggered recipe](https://doc.sitecore.com/cdp/en/users/sitecore-cdp/audience-export/create-a-recipe-in-sitecore-connect.html) · [HTTP webhook trigger](https://docs.workato.com/en/connectors/workato-webhooks/config.html)
3. In **Forms → Settings → Manage webhooks**, create the HTTPS webhook for the recipe and select it in both forms. For an authenticated Connect endpoint, use API-key authentication if the workspace has **API Platform**. For a basic webhook during a sample-data rehearsal, keep the trigger URL private and use a shared header checked by the recipe before the outbound actions. Verify that requests without the expected header produce no ticket or email. Run **Test webhook** with sample values and confirm the Connect job, HTTP result, email delivery to the test inbox, and the Forms response. [Test a Forms webhook](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/edit-form-settings/work-with-webhooks.html#test-a-webhook) · [Forms custom headers](https://doc.sitecore.com/changelog/sitecoreai/28072026/add-custom-headers-to-forms-webhooks) · [Sitecore Connect API Platform](https://doc.sitecore.com/connect/en/users/sitecore-connect/api-platform.html)
4. Use **Preview** in the Forms editor to inspect the draft while the recipe is being configured. For an in-page preview, activate each form with **Save and activate** after attaching its webhook. In Page Builder, select English on **Support** and **Contact**, then add **Form** to **Main** and select **Contact & Support**. Switch each page to Spanish (Spain) and select **Contact & Support (ES)** for that version. Place the form below the FAQ on Support and in the main content on Contact. Preview all four placements before publishing. [Activate a form](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/activate-a-form.html) · [Enable the Form rendering in Page Builder](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/enable-forms-in-the-page-builder.html)
5. Apply the [shared Forms style](#style-the-contact-and-support-forms). Preview both languages on desktop and mobile. Publish the language placements when ready.
6. Set the host's analytics identifier and public Edge Context ID, and enable `NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS`. Submit a sample support request and a sample general inquiry across the two languages. Verify localized confirmations, the Connect jobs and HTTP payloads, and the delivered emails. In **Optimization → Analytics → Forms**, check views, interactions, submissions, and submission rate for each form ID. The existing SDK Form rendering records native engagement, and the submission webhook starts Connect. [Forms dashboard](https://doc.sitecore.com/sai/en/users/sitecoreai/get-performance-insights/forms-performance-dashboard.html)

#### Style the Contact and Support forms

In **Design → Forms → Styles**, click **Add style** and name it **Signal & Desk**. Choose **Edit style as CSS**, replace the editor contents with the [Signal & Desk Forms stylesheet](forms/signal-desk.css), and save. Sitecore lists the saved style as **Signal & Desk (Code)**. [Create a style](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/styling-forms/create-a-style.html)

Open each form and select **Settings → Apply style to form → Signal & Desk (Code) → Save**. Use **Push changes** for active forms. Check the style in **Preview** and on the storefront in both languages. Check keyboard focus, field errors, and the product dropdown appearing only for the support topic. Clear template copy such as “Enter text” and “Help text…” in the field settings, or replace it with localized copy that helps the visitor. Keep the section heading and spacing around the form in Page Builder. [Apply a style](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/styling-forms/apply-a-style.html) · [Edit an active form](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/working-with-forms-dashboards/work-with-the-forms-dashboard.html#edit-a-form)

To demonstrate a brand update, edit a color in the Sitecore Styles CSS editor, save the style, and reapply it to both form records. Open the storefront to show the changes in both languages without a storefront deployment. [Apply a style](https://doc.sitecore.com/sai/en/users/sitecoreai/design-components/forms/styling-forms/apply-a-style.html)

### B2B quote

1. Sign in as John or Alex and point out the briefcase badge beside the portrait. From **For business → Start a quote**, an empty cart takes the buyer to Shop. With products selected, the shortcut opens quote review. The business cart shows **Request a quote**, and the consumer cart shows **Checkout** when the items are available.
2. Add meeting-room equipment and open quote review. Check the product photos, names, quantities, estimated subtotal, and **Edit cart** link in the storefront summary. Verify the prefilled company and work email under **Project details**. Enter an optional room count and project notes, then select **Submit Quote Request**. The storefront validates the business role, form fields, and current cart. The simulated confirmation explains that a live workflow would send a confirmation email and follow up with pricing and availability. Verify that the cart is empty after success and that invalid or stale submissions preserve the current items.
3. With analytics enabled and the Sitecore browser cookie established, check `SIGNAL_DESK.DEMO_QUOTE_COMPLETE` in **Optimization → Profiles → Engagement → Events**. The accepted submission sends the language, number of product lines, and quantity total. Check that loading the review page, refreshing, submitting an invalid form, and submitting a stale cart produce zero quote conversion events. Quote details stay within the simulation.
4. Compare the personal account badge and consumer checkout, and verify the quote form in both languages. Use the [demo account guide](DEMO-ACCOUNTS.md#link-the-demo-portraits) to configure the four avatar mappings for the host.

Page Builder shows sample cart items and the storefront form for a visual preview. Submit from the storefront while signed in as a business buyer to rehearse the simulation and its analytics event.

## Demo backlog

- [ ] **Recommended Products.** Finish the [Headless experience setup](#configure-recommended-products) and verify the account carousel with Sofia and John in both languages. Rehearse an alternate datasource for a rule that uses age band or workspace affinity.
- [ ] **Brand-aware localization.** Assign a brand kit with English and Spanish terminology, preserve product names, and translate a meeting-room campaign page. Review both languages, demonstrate editor and publisher roles, and publish the approved versions. [SitecoreAI translation](https://doc.sitecore.com/sai/en/users/sitecoreai/ai-capabilities-in-sitecoreai/translation-in-sitecoreai.html)
- [ ] **DAM catalog update.** Edit a localized product label, description, or approved image in Content Hub. Verify the change on the shared product detail page after its configured cache refreshes. Restore the original value after the rehearsal.
- [ ] **Scrunch Knowledge Studio.** Use the connected DAM source to generate a knowledge document from the one-cable workspace checklist. Review and approve the document, then select it as context for a Scrunch optimization when available. Verify the recommendation and its published update on the relevant SitecoreAI page. [Knowledge Studio](https://doc.sitecore.com/sai/en/users/sitecoreai/ai-discoverability-powered-by-scrunch/knowledge-studio/manage-knowledge-documents.html)
- [ ] **Search relevance and PDF indexing.** Finish the [search source setup](#configure-the-storefront-search-source) and verify that the storefront is querying Sitecore Search. Test a SKU, a Spanish article query, and a phrase present only inside a PDF. Compare a broad query before and after a relevance adjustment.
- [ ] **Analytics, personalization, and A/B testing.** Follow the [personalization handbook](PERSONALIZATION-HANDBOOK.md) for implementation, SitecoreAI setup, and the five customer walkthroughs. Verify rule delivery and simulated conversion events before testing an audience or comparing variants.
- [ ] **Sitecore Send, if available.** Demonstrate an opt-in welcome or campaign follow-up using a test address and demo subscriber list. Keep support and contact routing in Connect. [Sitecore Send actions in Connect](https://doc.sitecore.com/connect/en/users/sitecore-connect/sitecore-send-connector/sitecore-send-actions.html)
- [ ] **MarketingIQ, if access is granted.** Turn the same meeting-room discovery opportunity into a campaign brief, localized page, and reviewed launch plan. [MarketingIQ](https://www.sitecore.com/platform/marketing-iq)
