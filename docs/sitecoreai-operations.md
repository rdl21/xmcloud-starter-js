# SitecoreAI operations for Signal & Desk

Work from the repository root. Signal & Desk is one bilingual storefront with B2C and B2B journeys. Its [Next.js app](../examples/kit-nextjs-signal-desk/README.md) and [serialization modules](../authoring/items/signal-desk) live in this repo.

## Target environment

Use the [demo authoring environment's Sites tab](https://deploy.sitecorecloud.io/projects/72fu0gOkitbwk5XAGcBNAR/cm-environments/73KND5B5OKFdPjC7rMfL5h/sites?organization=org_Q1BuAv0vXgyix6mK) for Signal & Desk unless the user identifies a different target. Developer MCP verified the new site as `signal-desk` with root `/sitecore/content/signal-desk/signal-desk`. Use the returned IDs and roots to scope further changes.

## Developer MCP and OAuth

The MCP server is named `sc-developer` and uses `https://edge-platform.sitecorecloud.io/mcp/developer`. Check the tools exposed to the current session and prefer the direct Developer MCP tools when available. The `sitecore-docs` MCP searches documentation. Scrunch has its own connection.

Run `codex mcp list` to inspect local registration. Verify access with a read-only `list_sites` call. If OAuth is missing or rejected, run `codex mcp login sc-developer`, tell the user to finish the browser sign-in when prompted, and wait for the command to report success. A successful login confirms the saved OAuth connection. A successful site listing confirms usable authoring access and lets you verify the target environment.

### Local fallback from a chat without Developer MCP tools

Use the installed Codex CLI as a JSON-RPC client bridge. Launch `codex app-server --listen stdio://` as a subprocess and keep its stdin and stdout open. Use the existing OAuth connection managed by Codex. Send one JSON message per line, wait for the response with the matching ID, and close the subprocess when finished. This sequence was used to list the demo sites from a chat that exposed only the documentation tools:

| Order | Method | Params |
| --- | --- | --- |
| 1 | `initialize` | `{"clientInfo":{"name":"sitecore-local","version":"1.0"},"capabilities":{"experimentalApi":true}}` |
| 2 | `initialized` | Notification with no request ID |
| 3 | `mcpServerStatus/list` | `{"serverName":"sc-developer","detail":"toolsAndAuthOnly"}` |
| 4 | `thread/start` | `{"cwd":"C:\\Repository\\sitecoreai-starter","ephemeral":true}` |
| 5 | `mcpServer/tool/call` | `{"threadId":"<result.thread.id>","server":"sc-developer","tool":"list_sites","arguments":{}}` |

Use the tool names and input schemas returned in step 3 for later calls. An ephemeral thread supplies a tool-call context. This workflow needs no model turn. If required, request network and local OAuth-store access through the shell tool's approval flow. Parse the returned content and report the relevant site names, IDs, or operation results. Keep credentials out of commands, logs, and the repo.

[Codex App Server protocol](https://learn.chatgpt.com/docs/app-server) · [Sitecore Developer MCP](https://doc.sitecore.com/sai/en/developers/sitecoreai/sitecore-developer-mcp-server.html)

## Marketer MCP and Brand Context

Register `sc-marketer` using the [demo MCP checklist](../examples/kit-nextjs-signal-desk/demo/SETUP.md#accounts-and-mcp-servers). If OAuth is missing, run `codex mcp login sc-marketer` and select the intended organization and tenant in the browser. Verify authoring access with `list_brand_contexts`. The local app-server sequence above also works with `sc-marketer` and the read-only Brand Context tools.

Use the [Brand Context workflow](../examples/kit-nextjs-signal-desk/demo/SETUP.md#configure-brand-context-and-the-brand-kit) for the Signal & Desk file replacements. Marketer MCP and the public Agent API expose Brand Context reads. File edits use the SitecoreAI editor and require an organization administrator or owner. [Marketer MCP tool reference](https://doc.sitecore.com/sai/en/users/sitecoreai/sitecore-marketer-mcp-server/marketer-mcp-tool-reference-and-other-information.html#tool-reference) · [Brand Context API](https://api-docs.sitecore.com/sai/agent-api/brand-contexts)

## Provisioning and content

- **Site and collection.** Use SitecoreAI Channels or the Sites API for site provisioning. The Sites API uses separate environment automation credentials. Developer MCP can discover sites and create content under an existing parent. Confirm the site exists before creating content and verify provisioning by listing the site again.
- **Authoring.** Map the requested changes to the correct site, content type, parent, and language. Re-read the resulting items after creating or updating them. Publish when requested. For Signal & Desk, author English first, then add Spanish versions.
- **Storefront.** Use the app README for rendering and delivery configuration. The shared Product Details item supplies the component layout. The storefront generates Product JSON-LD from the runtime catalog. Verify both the rendered page and the JSON-LD after changing the catalog source.

[Create a site](https://doc.sitecore.com/sai/en/users/sitecoreai/build-digital-experiences/create-and-manage-sites/create-a-site.html) · [Sites API authorization](https://api-docs.sitecore.com/sai/sites-api/section/authorization)

## Sitecore CLI and serialization

The Sitecore CLI (`dotnet sitecore`) and Developer MCP maintain separate login state. Run `dotnet sitecore env list` from the repo root and verify that the alias resolves to the intended authoring host before using it. The existing `authoring` alias may need its own reauthentication if the CLI reports an expired refresh token.

1. Before changing Signal & Desk in Sitecore or editing its local files, pull the relevant serialization modules from the verified authoring environment. For templates, renderings, and placeholders, run `dotnet sitecore ser pull -n <verified-alias> -i SignalDesk.Structure`. If local YAML has pending edits, preview the pull with `--what-if` and reconcile any overlapping changes first. Review the pulled YAML before starting work.
2. Validate the structure locally with `dotnet sitecore ser validate -i SignalDesk.Structure`.
3. Preview a scoped push with `dotnet sitecore ser push -n <verified-alias> -i SignalDesk.Structure --what-if`. Review the item paths and operations before applying the requested push.
4. For a full Signal & Desk snapshot, pull the [demo content module](../authoring/items/signal-desk/SignalDesk.DemoContent.module.json) and its dependencies with `dotnet sitecore ser pull -n <verified-alias> -i 'SignalDesk.*'`. Check the resulting YAML for page items, language versions, and the presentation and layout dependencies required for a restore.
5. Verify reproducibility by validating the modules, restoring to a clean demo environment, publishing, and checking the storefront. The structure module alone restores templates and fields. A full restore also needs the site and content snapshot, required rendering items, and the rendering host configuration.

### Restore an authoring baseline

Use the `signal-desk-authoring-baseline-2026-12-02` Git tag for the December 2, 2026 demo checkpoint. It includes the storefront code and the authoring snapshot from `SignalDesk.Structure`, `SignalDesk.DemoContent`, and `SignalDesk.Media`. Validate those modules at the baseline, then preview the push with `dotnet sitecore ser push -n <verified-alias> -i 'SignalDesk.*' --what-if` and review the proposed changes. After applying a restore, verify Home, For business, and Support in both languages before publishing.

The modules use create-and-update rules. Items created after the baseline can remain in the tenant after a push. Review those items separately when an exact reset is needed. Use the [demo setup guide](../examples/kit-nextjs-signal-desk/demo/SETUP.md) to rebuild service configuration outside these modules, including Content Hub DAM, Search, Auth0, Vercel, and the Brand Kit and Brand Context.

[Sitecore CLI serialization reference](https://doc.sitecore.com/sai/en/developers/sitecoreai/sitecore-command-line-interface/the-cli-serialization-command.html)

### Signal & Desk page approval

[`SignalDesk.Workflows`](../authoring/items/signal-desk/SignalDesk.Workflows.module.json) serializes **Signal Desk Page Approval**. The Page, Storefront Page, and Resource Category standard values reference it. Draft can move to Awaiting Approval with **Submit**. Reviewers can return the page to Draft with **Reject** or advance it to the final Approved state with **Approve**. The workflow has no automatic publish action. A separate reviewer role can restrict approval commands when the demo needs distinct author and reviewer accounts. [Sitecore workflow configuration](https://developers.sitecore.com/learn/accelerate/sitecoreai/implementation/information-architecture/workflow)

Use the [Page Builder rehearsal](../examples/kit-nextjs-signal-desk/README.md#try-page-approval) to check the command labels and verify the state changes on the unpublished fixture. For existing pages created before the default workflow was assigned, set the item workflow and the current language version's state. The Signal & Desk rollout enrolled 29 existing pages and started their 58 English and Spanish versions in Draft to preserve pending edits for review.

## Vercel production deployment

The dedicated [signal-desk Vercel project](https://vercel.com/rdl12/signal-desk) is linked to `rdl21/xmcloud-starter-js` under the RDL team (`rdl12`). It uses Next.js, Node.js 24, and `examples/kit-nextjs-signal-desk` as its project root. Vercel deploys Production from `main` and serves it at [signal-desk-zeta-olive.vercel.app](https://signal-desk-zeta-olive.vercel.app).

For Vercel access, use the official user-wide `vercel` MCP at `https://mcp.vercel.com` and verify it with `list_teams`. The local Codex app-server discovery and tool-call sequence above also works for checking whether Vercel tools are available. Verify separate CLI access with `vercel whoami`. Follow Vercel's confirmation flow for MCP changes.

- Use a separate Vercel project with its own root directory for each additional storefront in this repo.
- After merging to `main` in the fork, verify that the deployment reaches the production domain.
- Configure the Production environment from the storefront's [environment variable example](../examples/kit-nextjs-signal-desk/.env.remote.example). Set the Sitecore site name, delivery context, and public storefront origin. Use the stable project domain for Auth0's `APP_BASE_URL`, callback, and localized logout URLs. See the [demo setup guide](../examples/kit-nextjs-signal-desk/demo/SETUP.md#register-the-auth0-mcp-server) for the Auth0 variables and verification steps.
- Use the Live Context ID as the server-side `SITECORE_EDGE_CONTEXT_ID` for production delivery. Set `SITECORE_PREVIEW_CONTEXT_ID` as a server-side secret when the Vercel host serves Page Builder. Before enabling browser analytics, supply a separately scoped client Context ID in `NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID`. Keep master Context IDs out of browser bundles. [Sitecore Context IDs](https://doc.sitecore.com/portal/en/developers/sitecore-cloud-portal/context-ids.html)
- Verify the public deployment returns HTTP 404 for `/en/resources/desk-setup/workflow-approval-demo`. If the page renders, check the production delivery context before relying on the workflow to keep draft content off the public storefront.
- Before deploying the Content Hub-backed catalog, verify `CONTENT_HUB_ORIGIN`, `CONTENT_HUB_CLIENT_ID`, and `CONTENT_HUB_CLIENT_SECRET` in **signal-desk → Settings → Environment Variables** for Production. Set all three for Preview too if it should use the live catalog. Use the read-only catalog OAuth client and mark its client secret as **Secret**. Start a new deployment and check the featured Relay product in both languages against Content Hub.
- Verify the deployed Git commit, English and Spanish pages, the Sitecore-authored commerce layout, product facts and JSON-LD, Auth0 sign-in for both buyer roles, and simulated checkout over the production URL. Use the public origin for the Scrunch connection when ready.

[Vercel Git deployment documentation](https://vercel.com/docs/git) · [Vercel monorepo project roots](https://vercel.com/docs/monorepos)
