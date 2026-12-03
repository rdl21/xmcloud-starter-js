# Signal & Desk Sitecore Connect handoff

Checkpoint from December 3, 2026. The demo uses the **Signal & Desk** project in **Sitecore Connect → Sitecore Ukraine - Trial - Europe**. The storefront is bilingual (English and Spanish), and the SitecoreAI authoring environment used for the demo is **XMCRuben**.

## Resume here

Open [Signal & Desk - Scheduled Profile Refresh](https://app.eu.workato.com/recipes/4218827). Version 3 passed its test with two steps. The scheduler is set to daily at 2:00 AM, and **Get Auth0 Management API token** successfully returned a token. The next step is to read one demo profile. The recipe has yet to import profiles into SitecoreAI.

## Recipe inventory

| Recipe | Trigger | What has been verified |
|---|---|---|
| **Signal & Desk - Support Form to GitHub Issues** | HTTP webhook `signal_desk_support_form_submitted` | A synthetic POST created [GitHub issue #8](https://github.com/rdl21/xmcloud-starter-js/issues/8) with all five mapped fields. The Forms webhook test also passed. The forms were being updated. |
| **Signal & Desk - Abandoned Cart Notification** | HTTP webhook `signal_desk_cart_abandoned` | The Optimization test sent the updated webhook request and created a GitHub issue. Storefront-triggered issue creation and GitHub email delivery still need an end-to-end rehearsal. |
| **Signal & Desk - Scheduled Profile Refresh** | Scheduler, every day at 2:00 AM | Connect successfully obtained a fresh Auth0 Management API token. Profile fetch, batch upload, and audience verification remain. |
| **Test API Endpoint** | **New API request** | Opened the API recipe builder and found the JavaScript action. Publishing and calling an API endpoint remain optional. |

## Support form to GitHub

- In **Design → Forms → Webhooks**, the receiving webhook is **Signal & Desk - Support to Connect**. It uses **Form data** and **No authentication** for the demo. Copy the URL from the Connect trigger settings when needed. The editor displays the URL in the **Workato webhook address** section.
- The action is **GitHub → Create issue**, using the existing GitHub connection for `rdl21`. Repository is `rdl21/xmcloud-starter-js` and issue title is **Signal & Desk - New support request**. Add the values from **Recipe data → Step 1 → Payload** as data pills in the issue body. The surrounding Markdown labels and line breaks are typed in **Text** mode.
- Mapping: Name `text_c10a8`, Email `text_4b6f5`, Topic `singleselect_b5a0d`, optional Product SKU `singleselect_ee780`, Message `long_text_afe67`. A sample product request used `product_support` and `SD-QUIET-01`.
- If GitHub returns `410 Gone`, check that **Settings → General → Features → Issues** is enabled for the destination repo. The first test reached Connect and failed at GitHub. Enabling Issues resolved it. With a one-shot Connect test, start **Test** again before sending another event. A webhook `200` only confirms receipt, so open the downstream action in the job.
- Both forms use the shared Signal & Desk styling and are placed after the FAQ on Support. Check that both active language versions point at Connect. Compare the Spanish payload keys with the English mapping before assuming one mapping handles both. Use one sample per language to verify issue creation and check the native form submission event in SitecoreAI **Optimization → Analytics → Forms**.

## Abandoned cart to GitHub notification

- In **Optimization → Tests & personalizations → Triggered**, open the abandoned-cart experience. Its **Custom Event** trigger matches `SIGNAL_DESK.cart_abandoned`. The **Call an API** action posts to the Connect recipe's webhook address.
- The storefront **Simulate abandoned cart** button generates a fresh `demo-cart-` number and sends it as `customData.cartId`. In the Optimization action's request body, replace the static `cartId` value with `"{{cartId}}"`. During **Test request**, map `cartId` to the event's `customData.cartId`. In Connect, use the **Cart ID** payload pill where the number should appear in the GitHub issue.
- The Connect recipe uses a JSON webhook. The intended downstream action is **GitHub → Create issue** with title **Signal & Desk - Abandoned cart**, using the existing GitHub connection. The email comes from GitHub notification preferences. For the same account creating the issue, enable email for **Your own updates**. To notify a teammate, use an `@mention` and check that they receive participating notifications by email.

```json
{"event":"SIGNAL_DESK.cart_abandoned","cartId":"{{cartId}}","locale":"es","itemCount":1,"demo":true}
```

Use **Test request** in Optimization to check the outbound POST. For the storefront rehearsal, make the triggered personalization **Live** and start the Connect recipe or put it back in **Test** mode for a single run. Click the cart button and check the event under **Optimization → Profiles → Engagement → Events**. The cart confirmation means Sitecore accepted the event. Check **Operational data** on the personalization for action execution, then inspect the Connect job, GitHub issue, and inbox.

## Scheduled profile refresh

### Working token step

- Step 1 is **New recurring event**, set to **Days → 1 → 2:00 AM**. Use **Test** as the recipe is built. Verify the configured time zone before starting the schedule.
- Step 2 is **HTTP → Send request**, named **Get Auth0 Management API token**. It uses the existing **Signal & Desk - Auth0 Token** Basic connection, with Base URL `https://dev-f4j80tou0ky44bwv.us.auth0.com/`.
- The app is **API Explorer Application**, a Machine-to-Machine app with Client ID ending in `fuov9u`. Use its Client ID as the Basic username and its Client Secret as the password, with **Client Secret (Basic)** on the Auth0 app. The storefront sign-in app is different. Workato locks the active connection fields until you click **Disconnect** on the connection page.
- Request `POST oauth/token`, with **URL encoded form** body fields `grant_type=client_credentials` and `audience=https://dev-f4j80tou0ky44bwv.us.auth0.com/api/v2/`. Response is JSON, UTF-8, with `access_token` defined as a string data pill. `token_type` and `expires_in` are optional output mappings. The first attempt used the wrong Basic username and returned `401`. Using the M2M app credentials fixed it.
- The existing local importer uses an already-issued bearer token from `AUTH0_MANAGEMENT_ACCESS_TOKEN`. That token was expired at the checkpoint. The scheduled recipe obtains a fresh token per run. Workato job masking can keep token and profile inputs and outputs out of job history where available.

### Next action to configure

| Field | Value |
|---|---|
| Action | **HTTP → Send request** |
| Request name | `Get Auth0 demo profile` |
| Connection | New **Signal & Desk - Auth0 Management API**, same Base URL, **No authentication** at the connection level |
| Method and relative path | `GET api/v2/users-by-email` |
| Query parameter | `email` = `sofia-hybrid-worker@example.com` |
| Request header | `Authorization` = `Bearer ` followed by the **access_token** pill from Step 2 |
| Response | **JSON**. Expect an array containing Sofia’s `user_id` and `user_metadata`. |

Test this read before uploading anything. The demo seed list uses the same `example.com` domain for four accounts. For the scheduled version, use the demo allowlist, keep the existing `AUTH0_DEMO_CONNECTION` identity filter if looking up by email, and require a single match per alias. Alternatively, pin the four Auth0 user IDs after confirming them. Fetch role names through `GET /api/v2/users/{encoded_user_id}/roles?per_page=100`. The existing seed script uses `business_buyer` first, then `consumer`.

### Finish the batch and verify

1. Collect `userId`, `workspace`, `birthDate`, and comma-separated `roles` for all four demo accounts. Use the exact storefront Auth0 hostname `dev-f4j80tou0ky44bwv.us.auth0.com` as the `domain` input. The opaque ID is SHA-256 of `domain:userId`, and the provider is `SignalDeskAuth0`.
2. Run a **JavaScript** action after the loop. It produces UTF-8 JSONL with `recordType: PROFILE`, `identifiers`, and only the `account_type`, `workspace`, and `age_band` extensions. Compute the MD5 on those exact UTF-8 bytes. The local transformer was checked against all four seed records. The existing script is the reference for the mapping and error checks.
3. In SitecoreAI **Profile import → Credentials**, copy the API base URL and configure the key in a separate HTTP connection using `Authorization: ApiKey <key>`. `POST /v1/batches` as **Multipart form** with file attachment `file` named `signal-desk-profiles.jsonl`, the corresponding `md5`, and `operationType=UPSERT`.
4. Use the returned `batchId` with `GET /v1/batches/{batchId}/status`. Confirm **COMPLETED** and four successful rows under **Profile import → Uploads**. Then verify that Sofia’s existing profile has an `age_band` of `40-49` and qualifies for **Franja de edad 40–49**. Start the schedule after this test passes.

## Related demo decisions

- The B2B quote remains a storefront simulation. It shows an inline confirmation, clears the cart on successful submission, and reports the custom event `SIGNAL_DESK.DEMO_QUOTE_COMPLETE`. The native Forms and Connect demo is on Support.
- The completed Page Builder checkpoint includes the selectable Signal Desk renderings and their custom green icons. See the repository’s authoring snapshot for serialized items and assets.
- For a later API demo, configure the request and response on the API trigger, add **Action in app → JavaScript** for logic, then map its outputs in **Respond to API request**. Publish the endpoint through an API collection if the workspace has API Platform access.
- For a later audience activation demo, Sitecore CDP can schedule an audience export and notify Connect when the export completes. Connect can map eligible contacts into Sitecore Send or another email provider.

## References

- [Signal & Desk setup and existing local profile import](SETUP.md#import-the-auth0-demo-profiles)
- [SitecoreAI Profile Import API](https://doc.sitecore.com/sai/en/developers/sitecoreai/profile-import/profile-import-api.html)
- [SitecoreAI triggered personalization webhook action](https://doc.sitecore.com/sai/en/users/sitecoreai/triggered-personalization/configure-a-custom-action-for-a-triggered-personalization.html)
- [GitHub email notification preferences](https://docs.github.com/en/subscriptions-and-notifications/get-started/configuring-notifications#customizing-your-email-notifications)
- [Workato JavaScript connector](https://docs.workato.com/en/connectors/javascript)
- [Sitecore CDP Audience Export](https://doc.sitecore.com/cdp/en/users/sitecore-cdp/audience-export.html)

## Connect JavaScript batch builder

In the Workato JavaScript action, define `domain` as a string and `profiles` as an array of objects. Each profile uses the string inputs `userId`, `workspace`, `birthDate`, and `roles`. Define `jsonl` and `md5` as string outputs.

<details>
<summary>Code verified locally against the existing four demo mappings</summary>

```js
const { createHash } = require("node:crypto");

exports.main = ({ domain, profiles }) => {
  if (!domain || !Array.isArray(profiles) || profiles.length === 0) {
    throw new Error("Set the storefront Auth0 domain and provide demo profiles.");
  }

  const today = new Date().toISOString().slice(0, 10);
  const seen = new Set();

  const records = profiles.map(({ userId, workspace, birthDate, roles }, index) => {
    const roleNames = (roles || "").split(",");
    const accountType = roleNames.includes("business_buyer") ? "business_buyer"
      : roleNames.includes("consumer") ? "consumer" : undefined;
    const normalizedWorkspace = (workspace || "").trim().slice(0, 32);
    const birthday = new Date(birthDate);

    if (!userId || seen.has(userId) || !accountType || !normalizedWorkspace ||
        !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Number.isNaN(birthday.getTime()) ||
        birthday.toISOString().slice(0, 10) !== birthDate || birthDate > today) {
      throw new Error(`Invalid or duplicate demo profile at row ${index + 1}.`);
    }
    seen.add(userId);

    const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
    const age = years - Number(today.slice(5) < birthDate.slice(5));
    const lower = Math.floor(age / 10) * 10;
    const id = createHash("sha256").update(`${domain}:${userId}`).digest("hex");

    return {
      recordType: "PROFILE",
      identifiers: [{ provider: "SignalDeskAuth0", id }],
      extensions: {
        account_type: accountType,
        workspace: normalizedWorkspace,
        age_band: `${lower}-${lower + 9}`,
      },
    };
  });

  const jsonl = records.map((record) => JSON.stringify(record)).join("\n") + "\n";
  return { jsonl, md5: createHash("md5").update(jsonl, "utf8").digest("hex") };
};
```

</details>
