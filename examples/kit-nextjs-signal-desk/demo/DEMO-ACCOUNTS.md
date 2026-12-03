# Signal & Desk demo accounts

The [account manifest](demo-accounts.json) holds four synthetic profiles. Use the aliases below with `@example.com` for demo sign-in. Store passwords in the demo team's password manager. Use an email domain you control if you want to demo email delivery.

| Account | Auth0 email | Role | Profile and demo journey |
| --- | --- | --- | --- |
| Maya | `maya-home-office@example.com` | Consumer | Brooklyn, home office, audio and ergonomics. View Relay headphones and complete simulated checkout. |
| Sofia | `sofia-hybrid-worker@example.com` | Consumer | Madrid, hybrid workspace, connectivity and lighting. Open the Spanish storefront and browse docks or desk lighting. |
| John | `john-meeting-rooms@example.com` | Business buyer | Chicago, one office, team of 24. Browse Meeting Rooms, open a buying guide, and view the Atlas Video Bar. |
| Alex | `alex-procurement@example.com` | Business buyer | Barcelona, multiple offices, team of 160. Browse meeting-room equipment and request a simulated quote for three rooms. |

## Provision in Auth0

1. In the demo tenant, create the four users in the Auth0-hosted database connection using the manifest email aliases and display names. Keep the connection restricted to seeded demo sign-ins.
2. Assign each user the listed Auth0 role and save its `user_metadata` object from the manifest in **User Metadata**. The business role grants quote access.
3. Deploy and attach the [Post Login Action](../README.md#connect-auth0) to pass the profile to the storefront at sign-in. Open **My account** and confirm the fields in both languages. Sign out and back in after changing metadata.

## Link the demo portraits

From the storefront directory, load the same Auth0 domain used by the rendering host and run the lookup with a Management API token that can read users in the seeded database connection.

```powershell
node --env-file=.env --env-file=.env.local scripts/seed-demo-profiles.mjs --avatars
```

Set `SIGNAL_DESK_DEMO_AVATARS` to the returned value in the rendering host environment and restart or redeploy the app. The lookup resolves each seeded email alias in the intended connection and maps its Auth0 subject through the same tenant-scoped hash used by the storefront. The storefront selects the portrait by that identifier and reads the account badge from the signed-in role.

The [portrait originals](asset-copies/avatars/) are in the [bulk DAM manifest](asset-copies/asset-metadata.json). Their titles are **Signal & Desk Demo Avatar — Maya**, **Sofia**, **John**, and **Alex**. The header uses the 128 px [storefront WebP copies](../public/images/avatars/). The sandbox's existing public links support a verified 320 px image with `?t=w320` for a larger profile portrait. For DAM-hosted header images, publish the **Thumbnail** rendition or create a resized public link from the same master. Verify each chosen link with an anonymous GET before switching the storefront asset URL. [Content Hub public links](https://doc.sitecore.com/ch/en/users/content-hub/create-public-links.html) · [Apply transformations](https://doc.sitecore.com/ch/en/users/content-hub/apply-transformations.html)

The demo sandbox has verified public 200 × 200 Thumbnail links for all four portraits. [Maya](https://signal-desk-dam.sitecoresandbox.cloud/api/public/content/signal-desk-maya-avatar-thumbnail) · [Sofia](https://signal-desk-dam.sitecoresandbox.cloud/api/public/content/signal-desk-sofia-avatar-thumbnail) · [John](https://signal-desk-dam.sitecoresandbox.cloud/api/public/content/signal-desk-john-avatar-thumbnail) · [Alex](https://signal-desk-dam.sitecoresandbox.cloud/api/public/content/signal-desk-alex-avatar-thumbnail)

Sign in to each account and verify the circular portrait and its localized account type in the menu. Maya and Sofia show the personal account badge, and John and Alex show the business account badge.

## Run the demo

Use separate browser profiles for the four accounts. Open **My account** to show the seeded date of birth, calculated age, location, preferred language, workspace, and interests. Business accounts also show company and team size.

With demo analytics enabled, opt in and follow one of the journeys above. The storefront identifies signed-in visitors with an opaque ID and sends broad profile traits including country, language, workspace, and a derived age band. Look for `SIGNAL_DESK:RESOURCE_CATEGORY_VIEW` and `SIGNAL_DESK:ARTICLE_VIEW` with the resource path, or `SIGNAL_DESK:PRODUCT_VIEW` with the product SKU. Confirm these events in the demo tenant before configuring an audience.

Start with the same authored homepage for every shopper. In SitecoreAI, create a variant for people who recently visited Meeting Rooms. Add an age condition if the sandbox exposes the profile trait to the audience rule.
