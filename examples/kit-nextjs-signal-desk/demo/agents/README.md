# Signal & Desk Agentic Studio exports

| Configuration | JSON | Demo use |
| --- | --- | --- |
| Signal & Desk Page Creator | [Page Creator](signal-desk-page-creator.json) | Prompt agent for creating promotional page drafts from a short brief. This is the December 8, 2026 Sitecore export. |
| Signal & Desk - Propuesta editorial - Mejoras | [Editorial workflow](signal-desk-editorial-review.json) | Workflow for proposing a new title and summary for a selected page in English or Spanish. Includes editorial review and saves a proposal in Agentic Studio. |
| Signal & Desk – Revisor editorial | Export pending | Standalone standard agent for reviewing copy. The editorial workflow has its own generation step. |

## Restore and rehearse

In **Agentic → Agents**, open the intended agent for editing and use **Import JSON**. For the editorial workflow, import `demo/agents/signal-desk-editorial-review.json` in the workflow editor on a dedicated clone of Translation Assistant and select **Update Workflow**. Reopen the workflow and look for **Redactar titular y resumen → Revisar y aprobar la propuesta → Guardar la propuesta** before running it. If the canvas still shows **Translate Content → Save Translation**, export the clone and compare its `actions` with the editorial JSON. [Sitecore export and import instructions](https://doc.sitecore.com/sai/en/users/sitecoreai/working-with-agentic-studio/understanding-agents/export-or-import-an-agent.html)

Rehearse the editorial workflow in a new chat by attaching **Contact**, choosing only `es-ES`, and asking «Reescribe el titular y el resumen para aclarar qué consultas puede enviar un visitante». Verify the new copy, review step, and saved proposal. Applying the proposal to a CMS page is a separate action. The previous run with both languages selected advanced after a rejection and did not clearly finish.

## Page Creator in the updated Agentic Studio

The Sitecore export uses `kind: prompt-agent` and stores the Spanish instructions in `systemPrompt`. The agent uses `es-ES` by default and supports English on request. Its instructions call for validating the page template and field names, presenting a proposal for approval, creating an unpublished draft, and verifying what renders in Page Builder.

The seven selected tool groups are **Context Retrieval**, **Sites**, **Personalization**, **Brand Kits**, **Assets**, **DAM Read**, and **Insights Data**. The export also references Marketer MCP and the tenant's Signal & Desk Brand Kit. The `skills`, `mcpConnections`, and `schemas` lists are empty. The editor showed **Chat workspace files** set to **Off**.

The editor shows **CMS** unchecked. Its description covers authoring pages, components, templates, layouts, and datasources. If the agent can propose a page but cannot create the approved draft, check this tool group first. **Sitecore Page Production** is the skill to evaluate for creating and verifying a complete draft. **Sitecore CMS Rules** and **MIQ Page Construction** also match template and layout work. Verify a draft in Page Builder after changing the configuration, then export the agent again to capture the actual selections.

### Tools and skills visible on December 8, 2026

This inventory comes from the Signal & Desk tenant screenshots. Availability can vary by environment during the UI rollout. [Sitecore Agentic Studio settings](https://doc.sitecore.com/sai/en/users/sitecoreai/working-with-agentic-studio/agentic-studio-settings.html#agentic-studio-settings)

| Section | Entries shown |
| --- | --- |
| Chat workspace files | Off, Read-only, Read and write. The UI indicates that file changes require approval. |
| Standard tools | File Upload, Web Search, Structured Output, Image Generation, Convert to Space, Context Retrieval, Context Documents, Artifacts. |
| Sitecore Page Tools | CMS, Campaigns, Sites, Personalization, Jobs, Briefs, Brand Kits, Assets. |
| Gated tools | Private Catalog, Schedules, and Brand Context show Read and Write controls. The section also includes Task Delegation, Human Task Self-Service, DAM Read, Agent Execution, and Entity Search. The DAM Read description says organization access is disabled by default. |
| Insights tools | Insights Data. |

| Use | Skills shown |
| --- | --- |
| Page authoring and audits | Sitecore Page Tasks, Sitecore Page Execution, Sitecore Page Editing, Sitecore CMS Rules, Sitecore Audit Remediation, MIQ Page Construction, MIQ Post-Action Verification, Site Audit Coordination, AI Slop Page Audit, Sitecore Page Production. |
| Planning and coordination | Work Recovery and Review, Triage Onboarding, Task Triage and Coordination, Sitecore Planning, Task Dispatch Coordination, Sitecore Coordination, Decision Record, Campaign Coordination, ABM Campaign Planning, Campaign Planning. |
| Research and brand | MIQ Intelligence Brief, MIQ Content Gap Analysis, MIQ Competitive Analysis, MIQ Brand Context Assembly, MIQ Citation Diagnosis, Market Signal Response, Market Signal Verification, Business Context Grounding, Competitive Analysis. |
| Writing and data | Campaign Email Production, Blog Writing, CSV Processing, JSON-LD Generator, Text Processing, `text`, `jsonld-generator`, `csv`. |

**Campaign Planning** and **Competitive Analysis** each appear twice in the screenshots. Use the descriptions to identify the intended entry in the picker.

## Track changes

After creating or editing a custom demo agent or workflow, use **Export JSON** in the editor and save the export here under a stable filename. Record new entries and any tenant-specific dependencies in this inventory. Use Git history to track revisions.
