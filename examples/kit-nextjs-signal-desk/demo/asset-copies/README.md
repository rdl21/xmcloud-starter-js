# Signal & Desk asset reference copies

This folder keeps a copy of the demo imagery and documents for review, recovery, and reimport. Treat the copies as read-only references. Authors select and manage the working assets in Content Hub DAM or the SitecoreAI Media Library.

| Folder | Contents |
| --- | --- |
| [products](products/) | Catalog photography and the original storefront images for Relay Headphones and Anchor Dock |
| [articles](articles/) | Editorial photography for workspace guides, including the original workspace and meeting-room images |
| [campaigns](campaigns/) | Campaign imagery, including the Atlas hybrid meeting room thumbnail |
| [documents](documents/) | Printable workspace and meeting-room checklists with English and Spanish pages |
| [catalog-covers](catalog-covers/) | The commerce catalog and five product family covers |
| [branding](branding/) | The existing dashboard thumbnail, Content Hub logo, notification icon, and favicon |
| [avatars](avatars/) | Original portraits for the four fictional Auth0 demo accounts |
| [rendering-icons](rendering-icons/) | Green Page Builder tile icons for the Signal Desk rendering items. The `SignalDesk.Media` module restores these PNGs into SitecoreAI Media Library. |
| [page-template-icons](page-template-icons/) | Warm-neutral thumbnails for Page, Storefront Page, Resource Category, and Buying Guide. The `SignalDesk.Media` module restores the PNGs, and `SignalDesk.DemoContent` restores the mapped page designs. |

[asset-metadata.json](asset-metadata.json) contains English and Spanish titles, descriptions, and alt text for the seeded assets. The importer uses a shared English title when the target Title field is shared. `category` and `tags` supply descriptive search keywords. `damTags` contains a controlled set of terms such as `audio`, `desk setup`, and `hybrid work`. `articlePublicLink` provides the same public path in every sandbox for article assets. Use existing tags when they fit. [Content Hub asset metadata](https://doc.sitecore.com/ch/en/developers/cloud-dev/read-asset-metadata.html)

Each photo's `contentHubAssetId` identifies its existing asset in the original Signal & Desk sandbox. A fresh sandbox gets its own IDs, which the importer records in the checkpoint. Product records can use those IDs to reference their images.

For images, the importer uses one shared tag entity per term, with an English label from the manifest and a Spanish label from [dam-tag-labels.es-ES.json](dam-tag-labels.es-ES.json). For PDFs, the importer uses keywords in localized descriptions and the source documents carry embedded PDF keywords. Add a Spanish label to the vocabulary when introducing a new term. To fill missing tag labels on existing images, rerun with `-ExistingOnly`. Existing labels are preserved.

The image copies have the Windows read-only attribute in this workspace. Git preserves the files across checkouts. The read-only attribute is local to this checkout.

Keep uploads, approval, and asset metadata changes in Content Hub for the DAM library. Existing storefront and theme files continue to have their own source locations, recorded in the manifest. Record a new reference copy when an image is added or replaced so the demo library can be rebuilt from the repo.

### Demo avatar prompts

The built-in image generator used this shared brief for each portrait. Generate a single square photorealistic avatar headshot for a fictional workspace storefront demo profile. Use a friendly relaxed expression, clear front-facing face, and shoulder-up framing with ample headroom for circular cropping. Use natural soft studio light, restrained editorial photography, a plain opaque background, and a clear silhouette at 32 pixels. Exclude text, branding, frames, props, added graphics, and watermarks.

- **Maya** is a fictional 33-year-old woman with medium brown skin, dark natural curly hair, a warm terracotta knit, and a muted warm sage background.
- **Sofia** is a fictional 40-year-old woman with olive skin, shoulder-length dark brown hair, a blue denim shirt, and a muted powder blue background.
- **John** is a fictional 47-year-old man with dark brown skin, closely cropped hair, a clay-colored collared shirt, and a muted warm cream background.
- **Alex** is a fictional 55-year-old androgynous person with light olive skin, short brushed salt-and-pepper hair, a petrol blue blazer over a crew neck, and a muted blue-gray background.

## Batch upload to Content Hub

Run the [PowerShell launcher](../../scripts/Import-DamAssets.ps1) from the Signal & Desk app directory. It uses Node.js 22 or newer and prompts locally for the OAuth client ID and secret. Client Credentials is the default. Enter `P` for a client configured to use a Content Hub username and password. The account needs Create, Read, and Update on the assets and Read and Create on the tag entities. Enable `en-US` and `es-ES` before importing. Follow the [demo setup guide](../SETUP.md#3-seed-content-hub-dam) for a new sandbox.

```powershell
# Inspect an existing asset, including its workflow state and read/write access.
.\scripts\Import-DamAssets.ps1 -InspectAssetId 37161

# Import or complete the metadata and tags for the Relay pilot.
.\scripts\Import-DamAssets.ps1 -File 'products/relay-wireless-headphones.png'

# Import or complete the full asset batch.
.\scripts\Import-DamAssets.ps1

# Update only previously imported assets.
.\scripts\Import-DamAssets.ps1 -ExistingOnly

# Import article assets and verify public links after approval.
.\scripts\Import-DamAssets.ps1 -ArticleAssets
```

The [importer](../../scripts/import-dam-assets.mjs) reuses checkpoint IDs, the original sandbox IDs, or uniquely matching imported filenames before uploading. It fills missing English and Spanish fields, replaces the upload-generated filename title with the manifest title, preserves authored translations, and adds missing tag links alongside existing ones. It verifies the metadata and tag links after saving. Use `-ContentHubUrl` and `-Manifest` to target a different sandbox or batch. Rerun with the same manifest and checkpoint to resume. Use `-Checkpoint` to save the asset IDs and upload progress outside the temporary folder. Credentials are entered in the terminal and kept in memory.

The importer uploads files before adding metadata so Content Hub can process the images. It reads back tag links separately and retries links that are still missing. If tag verification stops the batch, it reports the asset ID and missing tag names. The next run reuses the recorded uploads.

If a newly uploaded photo is missing from **Assets** or the SitecoreAI approved-assets picker, check its lifecycle and the current user's Read permission. For this batch, use [asset 37161](https://signal-desk-dam.sitecoresandbox.cloud/api/entities/37161) in a browser tab signed in to Content Hub or run the inspection command. Approval is handled in the Content Hub asset workflow. [Content Hub asset review](https://doc.sitecore.com/ch/en/users/content-hub/asset-review.html)

The Signal & Desk import used the Standard repository. Sampled assets were in Created status and had a master file, preview, and thumbnail. **Background processes** is a personal job list. Compare the browser account with the OAuth user that created the asset, and use **Manage → Stats → Current activity** to check instance-wide processing. [Content Hub processing activity](https://doc.sitecore.com/ch/en/users/content-hub/current-activity.html)
